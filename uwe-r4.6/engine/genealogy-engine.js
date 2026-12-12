// RGS R0 genealogy domain service. Parentage is direct canonical truth; kinship
// (ancestors, descendants, siblings and cousins) is derived at query time.
const RGS_PARENTAGE_TYPES = Object.freeze(['biological', 'gestational', 'adoptive', 'legal', 'social', 'foster', 'guardian', 'step']);

function rgsNormalizeParentage(raw, id, S) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  const parent = rgsResolveCharacterId(S, raw.parentCharacterId ?? raw.parentId);
  const child = rgsResolveCharacterId(S, raw.childCharacterId ?? raw.childId);
  if (!parent.ok || !child.ok || parent.id === child.id) return null;
  const type = String(raw.type || 'biological').toLowerCase();
  if (!RGS_PARENTAGE_TYPES.includes(type)) return null;
  const status = ['active', 'ended', 'disputed', 'unknown'].includes(String(raw.status || 'active').toLowerCase()) ? String(raw.status || 'active').toLowerCase() : 'active';
  return {
    id: String(raw.id || id || '').slice(0, 180), parentCharacterId: parent.id, childCharacterId: child.id,
    type, status, geneticContribution: raw.geneticContribution === true,
    gestationalParent: raw.gestationalParent === true,
    legalRecognition: ['recognised', 'unrecognised', 'contested', 'unknown'].includes(raw.legalRecognition) ? raw.legalRecognition : 'unknown',
    socialRecognition: ['recognised', 'unrecognised', 'contested', 'unknown'].includes(raw.socialRecognition) ? raw.socialRecognition : 'unknown',
    secrecy: { level: ['public', 'private', 'secret', 'unknown'].includes(String(raw.secrecy?.level || '').toLowerCase()) ? String(raw.secrecy.level).toLowerCase() : 'public', reason: String(raw.secrecy?.reason || '').slice(0, 240) },
    legitimacy: ['legitimate', 'illegitimate', 'unrecognised', 'not_applicable', 'unknown'].includes(raw.legitimacy) ? raw.legitimacy : 'unknown',
    inheritanceEligible: raw.inheritanceEligible === true,
    certainty: ['confirmed', 'probable', 'suspected', 'disputed', 'unknown'].includes(raw.certainty) ? raw.certainty : 'confirmed',
    originEventId: String(raw.originEventId || '').slice(0, 180), notes: String(raw.notes || '').slice(0, 1200),
    source: String(raw.source || '').slice(0, 500),
    evidence: Array.isArray(raw.evidence) ? raw.evidence.slice(0, 30).map(item => String(item).slice(0, 300)) : [],
    evidenceIds: Array.isArray(raw.evidenceIds) ? [...new Set(raw.evidenceIds.map(String))].slice(0, 50) : [],
    assertedByCharacterId: String(raw.assertedByCharacterId || '').slice(0, 180),
    validFrom: String(raw.validFrom ?? raw.createdAt ?? '').slice(0, 100),
    validTo: String(raw.validTo || '').slice(0, 100),
    supersedesParentageId: String(raw.supersedesParentageId || '').slice(0, 180),
    correctionReason: String(raw.correctionReason || '').slice(0, 500),
    createdAt: String(raw.createdAt || '').slice(0, 100), updatedAt: String(raw.updatedAt || '').slice(0, 100)
  };
}

function rgsParentageWouldCycle(S, parentId, childId, ignoreId = '') {
  const r = rgsEnsureState(S);
  const adjacency = new Map();
  for (const edge of Object.values(r.parentageById)) {
    if (edge.id === ignoreId || edge.status !== 'active') continue;
    if (!adjacency.has(edge.parentCharacterId)) adjacency.set(edge.parentCharacterId, []);
    adjacency.get(edge.parentCharacterId).push(edge.childCharacterId);
  }
  // Adding parent -> child is cyclic when child already reaches parent.
  const stack = [childId], seen = new Set();
  while (stack.length) {
    const current = stack.pop();
    if (current === parentId) return true;
    if (seen.has(current)) continue;
    seen.add(current);
    stack.push(...(adjacency.get(current) || []));
  }
  return false;
}

function rgsCreateParentage(S, input, options = {}) {
  const r = rgsEnsureState(S);
  if (!r) return { ok: false, reason: 'invalid_state' };
  const id = String(input?.id || `rgs_parentage_${rgsCreateEventId()}`).slice(0, 180);
  const edge = rgsNormalizeParentage({ ...input, id, createdAt: String(options.timestamp ?? S.t ?? 0) }, id, S);
  if (!edge) return { ok: false, reason: 'invalid_parentage' };
  if (r.parentageById[id]) return { ok: false, reason: 'parentage_id_conflict' };
  const duplicate = Object.values(r.parentageById).find(x => x.status === 'active' && x.parentCharacterId === edge.parentCharacterId && x.childCharacterId === edge.childCharacterId && x.type === edge.type);
  if (duplicate) return { ok: false, reason: 'duplicate_parentage', parentageId: duplicate.id };
  if (rgsParentageWouldCycle(S, edge.parentCharacterId, edge.childCharacterId)) return { ok: false, reason: 'genealogy_cycle' };
  const eventId = options.eventId || rgsCreateEventId();
  if (r.eventJournal.some(x => x.id === eventId)) return { ok: true, duplicate: true, eventId };
  edge.originEventId = eventId;
  r.parentageById[id] = edge;
  r.eventJournal.push({ id: eventId, type: 'genealogy.parentage.created', timestamp: edge.createdAt, actorCharacterId: String(options.actorCharacterId || 'character:protagonist'), payload: { parentageId: id }, visibility: options.visibility || 'private', processed: true });
  r.revision += 1; r.projectionMetadata.genealogyRevision = r.revision;
  if (typeof rgsRefreshLegacyProjection === 'function') rgsRefreshLegacyProjection(S);
  return { ok: true, parentage: edge, eventId, revision: r.revision };
}


function rgsUpdateParentage(S, parentageId, changes = {}, options = {}) {
  const r = rgsEnsureState(S), id = String(parentageId || '');
  const eventId = options.eventId || rgsCreateEventId();
  const existing = r?.parentageById?.[id];
  if (r?.eventJournal?.some(event => event.id === eventId)) return { ok: true, duplicate: true, eventId, parentage: existing || null };
  if (!existing || existing.status !== 'active') return { ok: false, reason: 'parentage_not_found' };
  const merged = rgsNormalizeParentage({ ...existing, ...changes, id, parentCharacterId: existing.parentCharacterId, childCharacterId: existing.childCharacterId, updatedAt: String(options.timestamp ?? S.t ?? 0) }, id, S);
  if (!merged) return { ok: false, reason: 'invalid_parentage_update' };
  if (rgsParentageWouldCycle(S, merged.parentCharacterId, merged.childCharacterId, id)) return { ok: false, reason: 'genealogy_cycle' };
  r.parentageById[id] = merged;
  r.eventJournal.push({ id: eventId, type: 'genealogy.parentage.updated', timestamp: merged.updatedAt, actorCharacterId: String(options.actorCharacterId || 'character:protagonist'), payload: { parentageId: id, changes: { ...changes } }, visibility: options.visibility || 'private', processed: true });
  r.revision += 1; r.projectionMetadata.genealogyRevision = r.revision;
  if (typeof rgsRefreshLegacyProjection === 'function') rgsRefreshLegacyProjection(S);
  return { ok: true, parentage: merged, eventId, revision: r.revision };
}

function rgsEndParentage(S, parentageId, options = {}) {
  const r = rgsEnsureState(S), id = String(parentageId || '');
  const eventId = options.eventId || rgsCreateEventId();
  const existing = r?.parentageById?.[id];
  if (r?.eventJournal?.some(event => event.id === eventId)) return { ok: true, duplicate: true, eventId, parentage: existing || null };
  if (!existing || existing.status !== 'active') return { ok: false, reason: 'parentage_not_found' };
  const timestamp = String(options.timestamp ?? S.t ?? 0);
  r.parentageById[id] = { ...existing, status: 'ended', updatedAt: timestamp };
  r.eventJournal.push({ id: eventId, type: 'genealogy.parentage.ended', timestamp, actorCharacterId: String(options.actorCharacterId || 'character:protagonist'), payload: { parentageId: id }, visibility: options.visibility || 'private', processed: true });
  r.revision += 1; r.projectionMetadata.genealogyRevision = r.revision;
  if (typeof rgsRefreshLegacyProjection === 'function') rgsRefreshLegacyProjection(S);
  return { ok: true, parentage: r.parentageById[id], eventId, revision: r.revision };
}


// RGS R4.3 — uncertain assertions are claims, not genealogy edges. Only accepted
// parentage assertions participate in ancestry projections.
const RGS_PARENTAGE_CLAIM_STATES = Object.freeze(['proposed', 'disputed', 'accepted', 'rejected', 'unknown']);

function rgsParentageEvent(S, eventId, type, timestamp, payload, options = {}) {
  const r = rgsEnsureState(S);
  if (r.eventJournal.some(event => event.id === eventId)) return { ok: true, duplicate: true, eventId };
  r.eventJournal.push({ id: eventId, type, timestamp: String(timestamp ?? S.t ?? 0).slice(0, 100), actorCharacterId: String(options.actorCharacterId || 'character:protagonist').slice(0, 180), payload: { ...payload }, visibility: ['public', 'private', 'secret'].includes(options.visibility) ? options.visibility : 'private', processed: true });
  r.revision += 1;
  r.projectionMetadata.genealogyRevision = r.revision;
  if (typeof rgsRefreshLegacyProjection === 'function') rgsRefreshLegacyProjection(S);
  return { ok: true, eventId, revision: r.revision };
}

function rgsCreateParentageClaim(S, input = {}, options = {}) {
  const r = rgsEnsureState(S);
  if (!r) return { ok: false, reason: 'invalid_state' };
  const id = String(input.id || `rgs_parentage_claim_${rgsCreateEventId()}`).slice(0, 180);
  const eventId = String(options.eventId || input.eventId || `evt_${id}`).slice(0, 180);
  if (r.eventJournal.some(event => event.id === eventId)) return { ok: true, duplicate: true, eventId, claim: r.parentageClaimsById[id] || null };
  if (r.parentageClaimsById[id]) return { ok: false, reason: 'parentage_claim_id_conflict' };
  const child = rgsResolveCharacterId(S, input.childCharacterId);
  const parent = input.parentCharacterId ? rgsResolveCharacterId(S, input.parentCharacterId) : { ok: true, id: '' };
  if (!child.ok || !parent.ok) return { ok: false, reason: !child.ok ? `child_${child.reason}` : `parent_${parent.reason}` };
  if (parent.id && parent.id === child.id) return { ok: false, reason: 'self_parentage' };
  const type = String(input.type || 'biological').toLowerCase();
  if (!RGS_PARENTAGE_TYPES.includes(type)) return { ok: false, reason: 'invalid_parentage_type' };
  const state = String(input.state || 'proposed').toLowerCase();
  if (!RGS_PARENTAGE_CLAIM_STATES.includes(state)) return { ok: false, reason: 'invalid_parentage_claim_state' };
  const timestamp = String(options.timestamp ?? S.t ?? 0);
  const evidenceIds = Array.isArray(input.evidenceIds) ? [...new Set(input.evidenceIds.map(String))].slice(0, 50) : [];
  const evidenceStore = r.evidenceById || {};
  if (evidenceIds.some(evidenceId => !evidenceStore[evidenceId])) return { ok: false, reason: 'parentage_claim_evidence_not_found' };
  if (evidenceIds.some(evidenceId => evidenceStore[evidenceId].factId !== `parentage:${child.id}` && evidenceStore[evidenceId].factId !== `parentage-claim:${id}` && evidenceStore[evidenceId].factId !== `parentage:${parent.id}:${child.id}`)) return { ok: false, reason: 'parentage_claim_evidence_fact_mismatch' };
  const assertedBy = input.assertedByCharacterId ? rgsResolveCharacterId(S, input.assertedByCharacterId) : { ok: true, id: '' };
  if (!assertedBy.ok) return { ok: false, reason: `assertor_${assertedBy.reason}` };
  const claim = {
    id, kind: input.kind === 'dispute' ? 'dispute' : 'claim',
    childCharacterId: child.id, parentCharacterId: parent.id,
    type, state,
    certainty: ['confirmed', 'probable', 'suspected', 'disputed', 'unknown'].includes(input.certainty) ? input.certainty : 'unknown',
    assertedByCharacterId: assertedBy.id,
    source: String(input.source || '').slice(0, 500),
    evidence: Array.isArray(input.evidence) ? input.evidence.slice(0, 30).map(item => String(item).slice(0, 300)) : [],
    evidenceIds,
    targetParentageId: String(input.targetParentageId || '').slice(0, 180),
    supersedesParentageId: String(input.supersedesParentageId || '').slice(0, 180),
    correctionReason: String(input.correctionReason || '').slice(0, 500),
    jurisdiction: String(input.jurisdiction || '').slice(0, 180),
    createdAt: timestamp, updatedAt: timestamp, originEventId: eventId
  };
  r.parentageClaimsById[id] = claim;
  const result = rgsParentageEvent(S, eventId, claim.kind === 'dispute' ? 'genealogy.parentage.disputed' : 'genealogy.parentage.claimed', timestamp, { claimId: id, childCharacterId: child.id, parentCharacterId: parent.id, type, state }, options);
  return { ok: true, claim, eventId, revision: result.revision };
}

function rgsDisputeParentage(S, parentageId, input = {}, options = {}) {
  const r = rgsEnsureState(S), id = String(parentageId || '');
  const edge = r?.parentageById?.[id];
  if (!edge || !['active', 'disputed'].includes(edge.status)) return { ok: false, reason: 'parentage_not_found' };
  const claimId = String(input.id || `rgs_parentage_dispute_${rgsCreateEventId()}`).slice(0, 180);
  const claim = rgsCreateParentageClaim(S, {
    ...input, id: claimId, kind: 'dispute', state: 'disputed',
    childCharacterId: edge.childCharacterId,
    parentCharacterId: input.alternativeParentCharacterId || edge.parentCharacterId,
    type: input.type || edge.type, targetParentageId: id,
    certainty: 'disputed'
  }, options);
  if (!claim.ok || claim.duplicate) return claim;
  const timestamp = String(options.timestamp ?? S.t ?? 0);
  r.parentageById[id] = { ...edge, status: 'disputed', updatedAt: timestamp };
  r.projectionMetadata.genealogyRevision = r.revision;
  if (typeof rgsRefreshLegacyProjection === 'function') rgsRefreshLegacyProjection(S);
  return { ...claim, disputedParentage: r.parentageById[id] };
}

function rgsCorrectParentage(S, parentageId, correction = {}, options = {}) {
  const r = rgsEnsureState(S), oldId = String(parentageId || '');
  const existing = r?.parentageById?.[oldId];
  if (!existing || !['active', 'disputed'].includes(existing.status)) return { ok: false, reason: 'parentage_not_correctable' };
  const parent = rgsResolveCharacterId(S, correction.parentCharacterId);
  if (!parent.ok) return { ok: false, reason: `parent_${parent.reason}` };
  if (parent.id === existing.childCharacterId) return { ok: false, reason: 'self_parentage' };
  const type = String(correction.type || existing.type).toLowerCase();
  if (!RGS_PARENTAGE_TYPES.includes(type)) return { ok: false, reason: 'invalid_parentage_type' };
  const newId = String(correction.id || `rgs_parentage_correction_${rgsCreateEventId()}`).slice(0, 180);
  const eventId = String(options.eventId || correction.eventId || `evt_${newId}`).slice(0, 180);
  if (r.eventJournal.some(event => event.id === eventId)) return { ok: true, duplicate: true, eventId, parentage: r.parentageById[newId] || null };
  if (r.parentageById[newId]) return { ok: false, reason: 'parentage_id_conflict' };
  const timestamp = String(options.timestamp ?? S.t ?? 0);
  const next = rgsNormalizeParentage({
    ...existing, ...correction, id: newId, parentCharacterId: parent.id,
    childCharacterId: existing.childCharacterId, type, status: 'active',
    supersedesParentageId: oldId, correctionReason: correction.reason || correction.correctionReason || 'Parentage correction',
    evidence: Array.isArray(correction.evidence) ? correction.evidence : existing.evidence,
    source: correction.source || existing.source,
    createdAt: timestamp, validFrom: correction.validFrom ?? timestamp, validTo: '', updatedAt: timestamp
  }, newId, S);
  if (!next) return { ok: false, reason: 'invalid_corrected_parentage' };
  if (Object.values(r.parentageById).some(edge => edge.id !== oldId && edge.status === 'active' && edge.parentCharacterId === next.parentCharacterId && edge.childCharacterId === next.childCharacterId && edge.type === next.type)) return { ok: false, reason: 'duplicate_parentage' };
  if (rgsParentageWouldCycle(S, next.parentCharacterId, next.childCharacterId, oldId)) return { ok: false, reason: 'genealogy_cycle' };
  // Commit only after the replacement edge has passed all validation.
  r.parentageById[oldId] = { ...existing, status: 'ended', validTo: timestamp, updatedAt: timestamp, correctionReason: next.correctionReason };
  next.originEventId = eventId;
  r.parentageById[newId] = next;
  for (const claim of Object.values(r.parentageClaimsById || {})) {
    if (claim.targetParentageId !== oldId || claim.state !== 'disputed') continue;
    claim.state = claim.parentCharacterId === next.parentCharacterId && claim.type === next.type ? 'accepted' : 'rejected';
    claim.createdParentageId = newId;
    claim.updatedAt = timestamp;
    claim.resolutionReason = next.correctionReason;
  }
  const result = rgsParentageEvent(S, eventId, 'genealogy.parentage.corrected', timestamp, { previousParentageId: oldId, replacementParentageId: newId, childCharacterId: next.childCharacterId, parentCharacterId: next.parentCharacterId, reason: next.correctionReason }, options);
  return { ok: true, previous: r.parentageById[oldId], parentage: next, eventId, revision: result.revision };
}

function rgsResolveParentageClaim(S, claimId, decision, options = {}) {
  const r = rgsEnsureState(S), id = String(claimId || ''), claim = r?.parentageClaimsById?.[id];
  if (!claim) return { ok: false, reason: 'parentage_claim_not_found' };
  const choice = String(decision || '').toLowerCase();
  if (!['accept', 'reject', 'leave_unknown'].includes(choice)) return { ok: false, reason: 'invalid_parentage_claim_decision' };
  const eventId = String(options.eventId || rgsCreateEventId()).slice(0, 180);
  if (r.eventJournal.some(event => event.id === eventId)) return { ok: true, duplicate: true, eventId, claim };
  const timestamp = String(options.timestamp ?? S.t ?? 0);
  if (choice === 'accept') {
    if (!claim.parentCharacterId) return { ok: false, reason: 'unknown_parent_identity' };
    const result = rgsCreateParentage(S, {
      id: options.parentageId || `rgs_parentage_from_claim_${id}`,
      parentCharacterId: claim.parentCharacterId, childCharacterId: claim.childCharacterId,
      type: claim.type, certainty: claim.certainty === 'unknown' ? 'probable' : claim.certainty, evidenceIds: claim.evidenceIds || [],
      source: claim.source, evidence: claim.evidence, assertedByCharacterId: claim.assertedByCharacterId,
      validFrom: claim.createdAt, notes: `Accepted parentage claim ${id}`
    }, { eventId: `${eventId}:edge`, timestamp, actorCharacterId: options.actorCharacterId, visibility: options.visibility });
    if (!result.ok) return result;
    claim.createdParentageId = result.parentage?.id || result.parentageId || '';
  }
  claim.state = choice === 'accept' ? 'accepted' : choice === 'reject' ? 'rejected' : 'unknown';
  claim.updatedAt = timestamp;
  claim.resolutionReason = String(options.reason || '').slice(0, 500);
  const journal = rgsParentageEvent(S, eventId, 'genealogy.parentage.claim_resolved', timestamp, { claimId: id, decision: choice, parentageId: claim.createdParentageId || '' }, options);
  return { ok: true, claim, parentage: claim.createdParentageId ? r.parentageById[claim.createdParentageId] : null, eventId, revision: journal.revision };
}

function rgsRecordParentageDiscovery(S, input = {}, options = {}) {
  const recipients = Array.isArray(input.characterIds) ? input.characterIds : [];
  const factId = String(input.factId || (input.parentageId ? `parentage:${input.parentageId}` : input.claimId ? `parentage-claim:${input.claimId}` : '')).slice(0, 180);
  if (!factId || !recipients.length) return { ok: false, reason: 'fact_and_recipients_required' };
  const resolved = [];
  for (const rawId of recipients) {
    const owner = rgsResolveCharacterId(S, rawId);
    if (!owner.ok) return { ok: false, reason: `recipient_${owner.reason}` };
    if (!resolved.includes(owner.id)) resolved.push(owner.id);
  }
  const r = rgsEnsureState(S);
  const evidenceIds = Array.isArray(input.evidenceIds) ? [...new Set(input.evidenceIds.map(String))].slice(0, 50) : [];
  if (evidenceIds.some(id => !r.evidenceById?.[id])) return { ok: false, reason: 'discovery_evidence_not_found' };
  const claimId = factId.startsWith('parentage-claim:') ? factId.slice('parentage-claim:'.length) : '';
  const claim = claimId ? r.parentageClaimsById?.[claimId] : null;
  const edgeId = factId.startsWith('parentage:') ? factId.slice('parentage:'.length) : '';
  const edge = edgeId ? r.parentageById?.[edgeId] : null;
  const childIdentity = edgeId && !edge ? rgsResolveCharacterId(S, edgeId) : null;
  const childId = claim?.childCharacterId || edge?.childCharacterId || (childIdentity?.ok ? childIdentity.id : '');
  const parentId = claim?.parentCharacterId || edge?.parentCharacterId || '';
  if ((claimId && !claim) || (edgeId && !edge && !childIdentity?.ok)) return { ok: false, reason: 'parentage_fact_not_found' };
  const matchesFact = evidence => evidence.factId === factId ||
    (!!childId && evidence.factId === `parentage:${childId}`) ||
    (!!parentId && !!childId && evidence.factId === `parentage:${parentId}:${childId}`);
  if (evidenceIds.some(id => !matchesFact(r.evidenceById[id]))) return { ok: false, reason: 'discovery_evidence_fact_mismatch' };
  const evidence = evidenceIds.map(id => r.evidenceById[id]);
  for (const characterId of resolved) {
    if (evidence.some(item => item.secrecy !== 'public' && item.custodianCharacterId !== characterId && !(item.accessCharacterIds || []).includes(characterId) && !rgsGetKnowledge(S, characterId, `evidence:${item.id}`))) {
      return { ok: false, reason: 'discovery_evidence_access_not_authorized' };
    }
  }
  const evidenceDescriptions = evidence.map(item => item.description);
  const state = String(input.state || 'known').toLowerCase();
  if (!RGS_KNOWLEDGE_STATES.includes(state)) return { ok: false, reason: 'invalid_knowledge_state' };
  const eventId = String(options.eventId || input.eventId || rgsCreateEventId()).slice(0, 180);
  if (r.eventJournal.some(event => event.id === eventId)) return { ok: true, duplicate: true, eventId };
  const timestamp = String(options.timestamp ?? S.t ?? 0);
  const records = [];
  for (const characterId of resolved) {
    const result = rgsSetKnowledge(S, { characterId, factId, state, confidence: input.confidence ?? (state === 'known' ? 100 : 50), source: input.source || 'parentage_discovery', evidence: [...(Array.isArray(input.evidence) ? input.evidence : []), ...evidenceDescriptions], discoveredAt: timestamp }, { timestamp });
    if (!result.ok) return result;
    records.push(result.record);
  }
  const journal = rgsParentageEvent(S, eventId, 'genealogy.parentage.discovered', timestamp, { factId, characterIds: resolved, state, evidenceIds, evidence: [...(Array.isArray(input.evidence) ? input.evidence : []), ...evidenceDescriptions] }, options);
  return { ok: true, records, eventId, revision: journal.revision };
}

function rgsGetAncestors(S, characterId, options = {}) {
  const resolved = rgsResolveCharacterId(S, characterId);
  if (!resolved.ok) return [];
  const r = rgsEnsureState(S), result = [], visited = new Set([resolved.id]);
  const maxDepth = Math.max(1, Math.min(100, Number(options.maxDepth) || 32));
  let frontier = [{ id: resolved.id, generation: 0 }];
  while (frontier.length) {
    const next = [];
    for (const node of frontier) {
      if (node.generation >= maxDepth) continue;
      for (const edge of Object.values(r.parentageById)) {
      if (edge.status !== 'active' || (!options.includeSecret && edge.secrecy?.level === 'secret') || edge.childCharacterId !== node.id || (options.types && !options.types.includes(edge.type))) continue;
      if (visited.has(edge.parentCharacterId)) continue;
      visited.add(edge.parentCharacterId);
      const item = { characterId: edge.parentCharacterId, generation: node.generation + 1, viaParentageId: edge.id, type: edge.type };
      result.push(item); next.push({ id: edge.parentCharacterId, generation: item.generation });
      }
    }
    frontier = next;
  }
  return result;
}

function rgsGetDescendants(S, characterId, options = {}) {
  const resolved = rgsResolveCharacterId(S, characterId);
  if (!resolved.ok) return [];
  const r = rgsEnsureState(S), result = [], visited = new Set([resolved.id]);
  const maxDepth = Math.max(1, Math.min(100, Number(options.maxDepth) || 32));
  let frontier = [{ id: resolved.id, generation: 0 }];
  while (frontier.length) {
    const next = [];
    for (const node of frontier) {
      if (node.generation >= maxDepth) continue;
      for (const edge of Object.values(r.parentageById)) {
      if (edge.status !== 'active' || (!options.includeSecret && edge.secrecy?.level === 'secret') || edge.parentCharacterId !== node.id || (options.types && !options.types.includes(edge.type))) continue;
      if (visited.has(edge.childCharacterId)) continue;
      visited.add(edge.childCharacterId);
      const item = { characterId: edge.childCharacterId, generation: node.generation + 1, viaParentageId: edge.id, type: edge.type };
      result.push(item); next.push({ id: edge.childCharacterId, generation: item.generation });
      }
    }
    frontier = next;
  }
  return result;
}

function rgsGetSiblings(S, characterId, options = {}) {
  const resolved = rgsResolveCharacterId(S, characterId);
  if (!resolved.ok) return [];
  const index = rgsGetGenealogyIndex(S, options), parentIds = new Set((index.parentsByChild.get(resolved.id) || []).map(edge => edge.parentCharacterId));
  const matches = new Map();
  for (const parentId of parentIds) for (const edge of index.childrenByParent.get(parentId) || []) {
    if (edge.childCharacterId === resolved.id) continue;
    const current = matches.get(edge.childCharacterId) || { characterId: edge.childCharacterId, sharedParentIds: [] };
    if (!current.sharedParentIds.includes(parentId)) current.sharedParentIds.push(parentId);
    matches.set(edge.childCharacterId, current);
  }
  // Explicitly declared sibling links are valid relationship facts even when
  // the campaign has not established the underlying parentage. Parentage-derived
  // full/half status takes precedence whenever shared-parent evidence exists.
  for (const edge of Object.values(rgsEnsureState(S)?.relationshipsById || {})) {
    if (edge?.status !== 'active' || edge.type !== 'sibling' || (!options.includeSecret && edge.secrecy?.level === 'secret')) continue;
    const otherId = edge.fromCharacterId === resolved.id ? edge.toCharacterId : edge.toCharacterId === resolved.id ? edge.fromCharacterId : '';
    if (!otherId) continue;
    if (!matches.has(otherId)) matches.set(otherId, { characterId:otherId, sharedParentIds:[], declared:true, declaredSubtype:edge.subtype || 'sibling' });
    else { const current=matches.get(otherId); current.declared=true; current.declaredSubtype=edge.subtype || current.declaredSubtype || 'sibling'; }
  }
  return [...matches.values()].map(item => {
    const candidateParents = new Set((index.parentsByChild.get(item.characterId) || []).map(edge => edge.parentCharacterId));
    const hasParentEvidence = parentIds.size > 0 && candidateParents.size > 0 && item.sharedParentIds.length > 0;
    const full = hasParentEvidence && candidateParents.size === parentIds.size && item.sharedParentIds.length === parentIds.size;
    const kind = hasParentEvidence ? (full ? 'full' : 'half') : (item.declared ? (item.declaredSubtype === 'half_sibling' ? 'declared_half' : 'declared') : 'half');
    return { ...item, sharedParentCount: item.sharedParentIds.length, kind };
  }).filter(x => options.includeHalf !== false || ['full','declared'].includes(x.kind));
}

function rgsNormalizeDomainRecords(S) {
  const r = rgsEnsureState(S);
  if (!r) return null;
  const cleanParentage = {};
  for (const [id, raw] of Object.entries(r.parentageById)) {
    const edge = rgsNormalizeParentage(raw, id, S);
    if (!edge || cleanParentage[edge.id]) continue;
    cleanParentage[edge.id] = edge;
  }
  // Keep the first valid acyclic path in stable key order; malformed imported
  // cycles are omitted from the derived graph rather than poisoning every query.
  r.parentageById = {};
  for (const edge of Object.values(cleanParentage).sort((a, b) => a.id.localeCompare(b.id))) {
    if (!rgsParentageWouldCycle(S, edge.parentCharacterId, edge.childCharacterId)) r.parentageById[edge.id] = edge;
  }
  const knowledge = {};
  for (const [id, raw] of Object.entries(r.knowledgeById)) {
    const owner = rgsResolveCharacterId(S, raw?.characterId);
    const factId = String(raw?.factId || '').slice(0, 180);
    if (!owner.ok || !factId || !RGS_KNOWLEDGE_STATES.includes(String(raw?.state || ''))) continue;
    knowledge[id] = { ...raw, id, characterId: owner.id, factId, confidence: Math.max(0, Math.min(100, Number(raw.confidence) || 0)), evidence: Array.isArray(raw.evidence) ? raw.evidence.slice(0, 30) : [] };
  }
  r.knowledgeById = knowledge;
  const claims = {};
  for (const [id, raw] of Object.entries(r.parentageClaimsById || {})) {
    const child = rgsResolveCharacterId(S, raw?.childCharacterId);
    const parent = raw?.parentCharacterId ? rgsResolveCharacterId(S, raw.parentCharacterId) : { ok: true, id: '' };
    const type = String(raw?.type || 'biological').toLowerCase();
    const state = String(raw?.state || 'proposed').toLowerCase();
    if (!child.ok || !parent.ok || (parent.id && parent.id === child.id) || !RGS_PARENTAGE_TYPES.includes(type) || !RGS_PARENTAGE_CLAIM_STATES.includes(state)) continue;
    claims[id] = { ...raw, id, childCharacterId: child.id, parentCharacterId: parent.id, type, state,
      certainty: ['confirmed','probable','suspected','disputed','unknown'].includes(raw.certainty) ? raw.certainty : 'unknown',
      evidence: Array.isArray(raw.evidence) ? raw.evidence.slice(0, 30).map(item => String(item).slice(0, 300)) : [], evidenceIds: Array.isArray(raw.evidenceIds) ? [...new Set(raw.evidenceIds.map(String))].slice(0,50) : [] };
  }
  r.parentageClaimsById = claims;
  for (const [id, raw] of Object.entries(r.housesById)) {
    if (!raw || typeof raw !== 'object') { delete r.housesById[id]; continue; }
    raw.id = String(raw.id || id); raw.name = String(raw.name || '').slice(0, 160);
    if (!raw.name) delete r.housesById[id];
  }
  for (const [id, raw] of Object.entries(r.inheritanceClaimsById)) {
    const claimant = rgsResolveCharacterId(S, raw?.claimantCharacterId), subject = rgsResolveCharacterId(S, raw?.subjectCharacterId);
    if (!claimant.ok || !subject.ok) { delete r.inheritanceClaimsById[id]; continue; }
    raw.id = String(raw.id || id); raw.claimantCharacterId = claimant.id; raw.subjectCharacterId = subject.id;
  }
  const legitimacy = {};
  for (const [id, raw] of Object.entries(r.legitimacyAssessmentsById || {})) {
    const assessment = typeof rgsNormalizeLegitimacyAssessment === 'function' ? rgsNormalizeLegitimacyAssessment(raw, id, S) : null;
    if (assessment && !legitimacy[assessment.id]) legitimacy[assessment.id] = assessment;
  }
  r.legitimacyAssessmentsById = legitimacy;
  if (typeof rgsNormalizeSuccessionRecords === 'function') rgsNormalizeSuccessionRecords(S);
  return r;
}

// RGS R2 — rebuildable genealogy projections. Canonical truth remains the
// direct parentage/spouse records above; this index is held outside campaign
// state and rebuilt whenever the genealogy revision changes (including after
// loading a save into a new runtime).
const RGS_GENEALOGY_INDEX_CACHE = new WeakMap();

function rgsGetGenealogyIndex(S, options = {}) {
  const r = rgsEnsureState(S);
  if (!r) return { revision: -1, parentsByChild: new Map(), childrenByParent: new Map(), spousesByCharacter: new Map() };
  const revision = `${Number(r.projectionMetadata?.genealogyRevision) || 0}:${Number(r.projectionMetadata?.relationshipRevision) || 0}`;
  const includeSecret = options.includeSecret === true;
  const cacheKey = `${revision}:secret=${includeSecret ? 1 : 0}`;
  const cached = RGS_GENEALOGY_INDEX_CACHE.get(S);
  if (cached?.revision === cacheKey) return cached;
  const index = { revision: cacheKey, parentsByChild: new Map(), childrenByParent: new Map(), spousesByCharacter: new Map() };
  const add = (map, key, value) => { if (!map.has(key)) map.set(key, []); map.get(key).push(value); };
  for (const edge of Object.values(r.parentageById || {})) {
    if (edge?.status !== 'active' || (!includeSecret && edge.secrecy?.level === 'secret')) continue;
    add(index.parentsByChild, edge.childCharacterId, edge);
    add(index.childrenByParent, edge.parentCharacterId, edge);
  }
  for (const edge of Object.values(r.relationshipsById || {})) {
    if (edge?.status !== 'active' || edge.type !== 'spouse' || (!includeSecret && edge.secrecy?.level === 'secret')) continue;
    add(index.spousesByCharacter, edge.fromCharacterId, edge.toCharacterId);
    add(index.spousesByCharacter, edge.toCharacterId, edge.fromCharacterId);
  }
  RGS_GENEALOGY_INDEX_CACHE.set(S, index);
  return index;
}

function rgsGetCousins(S, characterId, options = {}) {
  const resolved = rgsResolveCharacterId(S, characterId);
  if (!resolved.ok) return [];
  const index = rgsGetGenealogyIndex(S, options), ownId = resolved.id;
  const ownParents = index.parentsByChild.get(ownId) || [];
  const ownSiblings = new Set(rgsGetSiblings(S, ownId, options).map(item => item.characterId));
  const result = new Map();
  for (const parentEdge of ownParents) {
    const parentId = parentEdge.parentCharacterId;
    const grandparentEdges = index.parentsByChild.get(parentId) || [];
    for (const grandparentEdge of grandparentEdges) {
      const auntUncleEdges = index.childrenByParent.get(grandparentEdge.parentCharacterId) || [];
      for (const auntUncleEdge of auntUncleEdges) {
        const auntUncleId = auntUncleEdge.childCharacterId;
        if (auntUncleId === parentId || auntUncleId === ownId || ownSiblings.has(auntUncleId)) continue;
        for (const cousinEdge of index.childrenByParent.get(auntUncleId) || []) {
          const cousinId = cousinEdge.childCharacterId;
          if (cousinId === ownId || ownSiblings.has(cousinId)) continue;
          const item = result.get(cousinId) || { characterId: cousinId, viaParentCharacterIds: [], sharedGrandparentIds: [] };
          if (!item.viaParentCharacterIds.includes(parentId)) item.viaParentCharacterIds.push(parentId);
          if (!item.sharedGrandparentIds.includes(grandparentEdge.parentCharacterId)) item.sharedGrandparentIds.push(grandparentEdge.parentCharacterId);
          result.set(cousinId, item);
        }
      }
    }
  }
  // A declared cousin link is a direct social/family fact; include it without
  // inventing missing grandparent or parent records.
  for (const edge of Object.values(rgsEnsureState(S)?.relationshipsById || {})) {
    if (edge?.status !== 'active' || edge.type !== 'family' || edge.subtype !== 'cousin' || (!options.includeSecret && edge.secrecy?.level === 'secret')) continue;
    const cousinId = edge.fromCharacterId === ownId ? edge.toCharacterId : edge.toCharacterId === ownId ? edge.fromCharacterId : '';
    if (cousinId && cousinId !== ownId && !result.has(cousinId)) result.set(cousinId, { characterId:cousinId, viaParentCharacterIds:[], sharedGrandparentIds:[], declared:true });
  }
  return [...result.values()];
}

function rgsGetStepRelations(S, characterId, options = {}) {
  const resolved = rgsResolveCharacterId(S, characterId);
  if (!resolved.ok) return { stepParents: [], stepChildren: [], stepSiblings: [] };
  const index = rgsGetGenealogyIndex(S, options), id = resolved.id;
  const parents = new Set((index.parentsByChild.get(id) || []).map(edge => edge.parentCharacterId));
  const children = new Set((index.childrenByParent.get(id) || []).map(edge => edge.childCharacterId));
  const siblings = new Set(rgsGetSiblings(S, id, options).map(item => item.characterId));
  const stepParents = new Set(), stepChildren = new Set(), stepSiblings = new Set();
  for (const parentId of parents) for (const spouseId of index.spousesByCharacter.get(parentId) || []) {
    if (!parents.has(spouseId) && spouseId !== id) stepParents.add(spouseId);
    for (const edge of index.childrenByParent.get(spouseId) || []) if (edge.childCharacterId !== id && !siblings.has(edge.childCharacterId)) stepSiblings.add(edge.childCharacterId);
  }
  // A stepchild is a child of the focal character's spouse who is not
  // already a child of the focal character. A child's spouse is an in-law,
  // not a stepchild (that relationship is handled by rgsGetInLaws).
  for (const spouseId of index.spousesByCharacter.get(id) || []) {
    for (const edge of index.childrenByParent.get(spouseId) || []) {
      if (!children.has(edge.childCharacterId) && edge.childCharacterId !== id) stepChildren.add(edge.childCharacterId);
    }
  }
  return { stepParents: [...stepParents], stepChildren: [...stepChildren], stepSiblings: [...stepSiblings] };
}

function rgsGetInLaws(S, characterId, options = {}) {
  const resolved = rgsResolveCharacterId(S, characterId);
  if (!resolved.ok) return { spouseFamily: [], siblingInLaws: [], childInLaws: [] };
  const index = rgsGetGenealogyIndex(S, options), id = resolved.id;
  const spouseFamily = new Set(), siblingInLaws = new Set(), childInLaws = new Set();
  for (const spouseId of index.spousesByCharacter.get(id) || []) {
    for (const edge of index.parentsByChild.get(spouseId) || []) spouseFamily.add(edge.parentCharacterId);
    for (const edge of index.childrenByParent.get(spouseId) || []) spouseFamily.add(edge.childCharacterId);
    for (const sibling of rgsGetSiblings(S, spouseId, options)) spouseFamily.add(sibling.characterId);
  }
  for (const sibling of rgsGetSiblings(S, id, options)) for (const spouseId of index.spousesByCharacter.get(sibling.characterId) || []) siblingInLaws.add(spouseId);
  for (const childId of index.childrenByParent.get(id) || []) for (const spouseId of index.spousesByCharacter.get(childId.childCharacterId) || []) childInLaws.add(spouseId);
  spouseFamily.delete(id); siblingInLaws.delete(id); childInLaws.delete(id);
  return { spouseFamily: [...spouseFamily], siblingInLaws: [...siblingInLaws], childInLaws: [...childInLaws] };
}

function rgsGetKinshipSummary(S, characterId) {
  const resolved = rgsResolveCharacterId(S, characterId);
  if (!resolved.ok) return null;
  return {
    characterId: resolved.id,
    parents: (rgsGetGenealogyIndex(S).parentsByChild.get(resolved.id) || []).map(edge => ({ characterId: edge.parentCharacterId, type: edge.type, parentageId: edge.id })),
    children: (rgsGetGenealogyIndex(S).childrenByParent.get(resolved.id) || []).map(edge => ({ characterId: edge.childCharacterId, type: edge.type, parentageId: edge.id })),
    siblings: rgsGetSiblings(S, resolved.id),
    ancestors: rgsGetAncestors(S, resolved.id),
    descendants: rgsGetDescendants(S, resolved.id),
    cousins: rgsGetCousins(S, resolved.id),
    step: rgsGetStepRelations(S, resolved.id),
    inLaws: rgsGetInLaws(S, resolved.id)
  };
}
