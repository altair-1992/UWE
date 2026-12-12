// RGS R4.2 — event-sourced reproductive, gestation, birth and adoption records.
// These records describe events and roles; they do not infer parentage from partnership.
const RGS_REPRODUCTION_MECHANISMS = Object.freeze(['natural', 'assisted', 'supernatural', 'artificial', 'setting_defined', 'unknown']);
const RGS_PREGNANCY_STATUSES = Object.freeze(['active', 'completed', 'loss', 'terminated', 'stillbirth', 'transferred', 'unknown', 'disputed']);
const RGS_CONCEPTION_STATUSES = Object.freeze(['attempted', 'confirmed', 'unsuccessful', 'unknown', 'disputed']);

function rgsEnsureReproductionState(S) {
  const r = rgsEnsureState(S);
  if (!r) return null;
  for (const key of ['conceptionsById', 'pregnanciesById', 'birthsById', 'adoptionsById']) {
    if (!r[key] || typeof r[key] !== 'object' || Array.isArray(r[key])) r[key] = {};
  }
  return r;
}

function rgsReproductionId(prefix, input, options = {}) {
  return rgsCleanText(input?.id || `${prefix}_${options.eventId || rgsCreateEventId()}`, 180);
}

function rgsResolveParticipantList(S, values, field, required = false) {
  if (!Array.isArray(values)) return required ? { ok: false, reason: `${field}_required` } : { ok: true, ids: [] };
  const ids = [];
  for (const value of values) {
    const rawId = typeof value === 'string' ? value : value?.characterId;
    const resolved = rgsResolveCharacterId(S, rawId);
    if (!resolved.ok) return { ok: false, reason: `${field}_${resolved.reason}`, characterId: rawId || '' };
    if (!ids.includes(resolved.id)) ids.push(resolved.id);
  }
  if (required && !ids.length) return { ok: false, reason: `${field}_required` };
  return { ok: true, ids };
}

function rgsAppendReproductiveEvent(S, type, eventId, timestamp, actorCharacterId, payload, visibility = 'private') {
  const r = rgsEnsureReproductionState(S);
  if (r.eventJournal.some(event => event.id === eventId)) return { ok: true, duplicate: true, eventId };
  r.eventJournal.push({
    id: eventId, type, timestamp: String(timestamp ?? S.t ?? 0).slice(0, 100),
    actorCharacterId: String(actorCharacterId || 'character:protagonist').slice(0, 180),
    payload: { ...payload }, visibility: ['public', 'private', 'secret'].includes(visibility) ? visibility : 'private', processed: true
  });
  r.revision += 1;
  return { ok: true, eventId, revision: r.revision };
}

function rgsCreateConception(S, input = {}, options = {}) {
  const r = rgsEnsureReproductionState(S);
  if (!r) return { ok: false, reason: 'invalid_state' };
  const id = rgsReproductionId('rgs_conception', input, options);
  const eventId = rgsCleanText(options.eventId || input.eventId || `evt_${id}`, 180);
  if (r.eventJournal.some(event => event.id === eventId)) return { ok: true, duplicate: true, eventId, conception: r.conceptionsById[id] || null };
  if (r.conceptionsById[id]) return { ok: false, reason: 'conception_id_conflict' };
  const participants = rgsResolveParticipantList(S, input.participantCharacterIds || [], 'participants');
  const contributors = rgsResolveParticipantList(S, input.geneticContributorIds || [], 'genetic_contributors');
  if (!participants.ok || !contributors.ok) return { ok: false, reason: (!participants.ok ? participants : contributors).reason };
  const status = String(input.status || 'unknown').toLowerCase();
  const mechanism = String(input.mechanism || 'unknown').toLowerCase();
  if (!RGS_CONCEPTION_STATUSES.includes(status)) return { ok: false, reason: 'invalid_conception_status' };
  if (!RGS_REPRODUCTION_MECHANISMS.includes(mechanism)) return { ok: false, reason: 'invalid_reproduction_mechanism' };
  const record = {
    id, status, mechanism, participantCharacterIds: participants.ids,
    geneticContributorIds: contributors.ids,
    pregnancyId: rgsCleanText(input.pregnancyId, 180),
    worldTime: rgsCleanText(input.worldTime ?? S.t ?? 0, 100),
    visibility: ['public', 'private', 'secret', 'unknown'].includes(input.visibility) ? input.visibility : 'private',
    evidence: Array.isArray(input.evidence) ? input.evidence.slice(0, 30).map(x => rgsCleanText(x, 300)) : [],
    notes: rgsCleanText(input.notes, 1200), originEventId: eventId
  };
  r.conceptionsById[id] = record;
  rgsAppendReproductiveEvent(S, 'reproduction.conception.recorded', eventId, options.timestamp ?? record.worldTime, options.actorCharacterId, { conceptionId: id, status, mechanism }, options.visibility || 'private');
  return { ok: true, conception: record, eventId, revision: r.revision };
}

function rgsCreatePregnancy(S, input = {}, options = {}) {
  const r = rgsEnsureReproductionState(S);
  if (!r) return { ok: false, reason: 'invalid_state' };
  const id = rgsReproductionId('rgs_pregnancy', input, options);
  const eventId = rgsCleanText(options.eventId || input.eventId || `evt_${id}`, 180);
  if (r.eventJournal.some(event => event.id === eventId)) return { ok: true, duplicate: true, eventId, pregnancy: r.pregnanciesById[id] || null };
  if (r.pregnanciesById[id]) return { ok: false, reason: 'pregnancy_id_conflict' };
  const gestator = rgsResolveCharacterId(S, input.gestationalParentCharacterId);
  if (!gestator.ok) return { ok: false, reason: `gestational_parent_${gestator.reason}` };
  const contributors = rgsResolveParticipantList(S, input.geneticContributorIds || [], 'genetic_contributors');
  const intended = rgsResolveParticipantList(S, input.intendedParentCharacterIds || [], 'intended_parents');
  const legal = rgsResolveParticipantList(S, input.legalParentCharacterIds || [], 'legal_parents');
  if (!contributors.ok || !intended.ok || !legal.ok) return { ok: false, reason: (!contributors.ok ? contributors : !intended.ok ? intended : legal).reason };
  const conceptionId = rgsCleanText(input.conceptionId, 180);
  if (conceptionId && !r.conceptionsById[conceptionId]) return { ok: false, reason: 'conception_not_found' };
  const mechanism = String(input.mechanism || r.conceptionsById[conceptionId]?.mechanism || 'unknown').toLowerCase();
  if (!RGS_REPRODUCTION_MECHANISMS.includes(mechanism)) return { ok: false, reason: 'invalid_reproduction_mechanism' };
  const status = String(input.status || 'active').toLowerCase();
  if (!RGS_PREGNANCY_STATUSES.includes(status)) return { ok: false, reason: 'invalid_pregnancy_status' };
  const record = {
    id, conceptionId, gestationalParentCharacterId: gestator.id,
    geneticContributorIds: contributors.ids, intendedParentCharacterIds: intended.ids, legalParentCharacterIds: legal.ids,
    mechanism, status, startedAt: rgsCleanText(input.startedAt ?? S.t ?? 0, 100), expectedOutcomeAt: rgsCleanText(input.expectedOutcomeAt, 100),
    gestationGroupId: rgsCleanText(input.gestationGroupId, 180), plurality: Math.max(1, Math.min(20, Math.floor(Number(input.plurality) || 1))),
    endedAt: '', visibility: ['public', 'private', 'secret', 'unknown'].includes(input.visibility) ? input.visibility : 'private',
    evidence: Array.isArray(input.evidence) ? input.evidence.slice(0, 30).map(x => rgsCleanText(x, 300)) : [],
    notes: rgsCleanText(input.notes, 1200), originEventId: eventId
  };
  r.pregnanciesById[id] = record;
  if (conceptionId) r.conceptionsById[conceptionId] = { ...r.conceptionsById[conceptionId], pregnancyId: id, status: r.conceptionsById[conceptionId].status === 'attempted' ? 'confirmed' : r.conceptionsById[conceptionId].status };
  rgsAppendReproductiveEvent(S, 'reproduction.pregnancy.created', eventId, options.timestamp ?? record.startedAt, options.actorCharacterId, { pregnancyId: id, conceptionId, gestationalParentCharacterId: gestator.id, status }, options.visibility || 'private');
  return { ok: true, pregnancy: record, eventId, revision: r.revision };
}

function rgsUpdatePregnancyOutcome(S, pregnancyId, status, options = {}) {
  const r = rgsEnsureReproductionState(S), id = rgsCleanText(pregnancyId, 180);
  if (!r) return { ok: false, reason: 'invalid_state' };
  const eventId = rgsCleanText(options.eventId || rgsCreateEventId(), 180);
  if (r.eventJournal.some(event => event.id === eventId)) return { ok: true, duplicate: true, eventId, pregnancy: r.pregnanciesById[id] || null };
  const existing = r.pregnanciesById[id];
  if (!existing) return { ok: false, reason: 'pregnancy_not_found' };
  const next = String(status || '').toLowerCase();
  if (!RGS_PREGNANCY_STATUSES.includes(next) || next === 'active') return { ok: false, reason: 'invalid_pregnancy_outcome' };
  if (existing.status !== 'active' && existing.status !== 'unknown' && existing.status !== 'disputed') return { ok: false, reason: 'pregnancy_already_resolved' };
  const timestamp = String(options.timestamp ?? S.t ?? 0);
  r.pregnanciesById[id] = { ...existing, status: next, endedAt: timestamp, outcomeNotes: rgsCleanText(options.notes, 1200) };
  rgsAppendReproductiveEvent(S, 'reproduction.pregnancy.outcome_recorded', eventId, timestamp, options.actorCharacterId, { pregnancyId: id, status: next }, options.visibility || 'private');
  return { ok: true, pregnancy: r.pregnanciesById[id], eventId, revision: r.revision };
}

function rgsRecordBirth(S, input = {}, options = {}) {
  const r = rgsEnsureReproductionState(S);
  if (!r) return { ok: false, reason: 'invalid_state' };
  const id = rgsReproductionId('rgs_birth', input, options);
  const eventId = rgsCleanText(options.eventId || input.eventId || `evt_${id}`, 180);
  if (r.eventJournal.some(event => event.id === eventId)) return { ok: true, duplicate: true, eventId, birth: r.birthsById[id] || null };
  if (r.birthsById[id]) return { ok: false, reason: 'birth_id_conflict' };
  const outcome = ['live_birth', 'stillbirth', 'unknown'].includes(input.outcome) ? input.outcome : 'live_birth';
  const childRawId = rgsCleanText(input.childCharacterId, 180);
  const child = childRawId ? rgsResolveCharacterId(S, childRawId) : { ok: false, reason: 'missing_id' };
  if (outcome === 'live_birth' && !child.ok) return { ok: false, reason: `child_${child.reason}` };
  if (childRawId && !child.ok) return { ok: false, reason: `child_${child.reason}` };
  const pregnancyId = rgsCleanText(input.pregnancyId, 180);
  const pregnancy = pregnancyId ? r.pregnanciesById[pregnancyId] : null;
  if (pregnancyId && !pregnancy) return { ok: false, reason: 'pregnancy_not_found' };
  const assertions = Array.isArray(input.parentageAssertions) ? input.parentageAssertions.slice() : [];
  if (!assertions.length && pregnancy && child.ok) {
    for (const parentId of pregnancy.geneticContributorIds || []) assertions.push({ parentCharacterId: parentId, type: 'biological', geneticContribution: true, certainty: 'confirmed' });
    assertions.push({ parentCharacterId: pregnancy.gestationalParentCharacterId, type: 'gestational', gestationalParent: true, certainty: 'confirmed' });
    for (const parentId of pregnancy.legalParentCharacterIds || []) assertions.push({ parentCharacterId: parentId, type: 'legal', legalRecognition: 'recognised', certainty: 'confirmed' });
  }
  const prepared = [];
  if (!child.ok && assertions.length) return { ok: false, reason: 'parentage_requires_child_character' };
  for (const assertion of assertions) {
    const parent = rgsResolveCharacterId(S, assertion?.parentCharacterId);
    if (!parent.ok) return { ok: false, reason: `parent_${parent.reason}` };
    const type = String(assertion.type || '').toLowerCase();
    if (!['biological', 'gestational', 'legal', 'adoptive', 'foster', 'social', 'step'].includes(type)) return { ok: false, reason: 'invalid_parentage_assertion_type' };
    prepared.push({ parentCharacterId: parent.id, childCharacterId: child.id, type, geneticContribution: assertion.geneticContribution === true, gestationalParent: type === 'gestational' || assertion.gestationalParent === true, legalRecognition: assertion.legalRecognition || 'unknown', socialRecognition: assertion.socialRecognition || 'unknown', certainty: assertion.certainty || 'confirmed', secrecy: assertion.secrecy || { level: input.visibility || 'private' }, notes: assertion.notes || '' });
  }
  // Validate every proposed edge before mutating state, so a bad assertion cannot leave a partial birth.
  const proposedKeys = new Set();
  for (let index = 0; index < prepared.length; index++) {
    const edge = prepared[index];
    const proposedId = `rgs_birth_parentage_${id}_${index + 1}`;
    const key = `${edge.parentCharacterId}|${edge.childCharacterId}|${edge.type}`;
    if (r.parentageById[proposedId]) return { ok: false, reason: 'parentage_id_conflict' };
    if (proposedKeys.has(key)) return { ok: false, reason: 'duplicate_parentage' };
    proposedKeys.add(key);
    if (edge.parentCharacterId === child.id) return { ok: false, reason: 'self_parentage' };
    if (rgsParentageWouldCycle(S, edge.parentCharacterId, edge.childCharacterId)) return { ok: false, reason: 'genealogy_cycle' };
    if (Object.values(r.parentageById).some(existing => existing.status === 'active' && existing.parentCharacterId === edge.parentCharacterId && existing.childCharacterId === edge.childCharacterId && existing.type === edge.type)) return { ok: false, reason: 'duplicate_parentage' };
  }
  const record = {
    id, childCharacterId: child.ok ? child.id : '', pregnancyId, bornAt: rgsCleanText(input.bornAt ?? S.t ?? 0, 100),
    outcome,
    multipleBirthGroupId: rgsCleanText(input.multipleBirthGroupId, 180),
    mechanism: pregnancy?.mechanism || String(input.mechanism || 'unknown'),
    visibility: ['public', 'private', 'secret', 'unknown'].includes(input.visibility) ? input.visibility : 'private',
    evidence: Array.isArray(input.evidence) ? input.evidence.slice(0, 30).map(x => rgsCleanText(x, 300)) : [],
    parentageIds: [], originEventId: eventId
  };
  for (const edge of prepared) {
    const parentageId = `rgs_birth_parentage_${id}_${record.parentageIds.length + 1}`;
    const result = rgsCreateParentage(S, { ...edge, id: parentageId, createdAt: record.bornAt }, { eventId: `${eventId}:parentage:${record.parentageIds.length + 1}`, timestamp: record.bornAt, visibility: input.visibility || 'private' });
    if (!result.ok) return { ok: false, reason: `parentage_creation_${result.reason}` };
    record.parentageIds.push(parentageId);
  }
  r.birthsById[id] = record;
  if (pregnancy && pregnancy.status === 'active') r.pregnanciesById[pregnancyId] = { ...pregnancy, status: record.outcome === 'live_birth' ? 'completed' : record.outcome === 'stillbirth' ? 'stillbirth' : 'unknown', endedAt: record.bornAt };
  rgsAppendReproductiveEvent(S, 'reproduction.birth.recorded', eventId, record.bornAt, options.actorCharacterId, { birthId: id, childCharacterId: child.id, pregnancyId, parentageIds: record.parentageIds, outcome: record.outcome }, options.visibility || 'private');
  if (typeof rgsRefreshLegacyProjection === 'function') rgsRefreshLegacyProjection(S);
  return { ok: true, birth: record, eventId, revision: r.revision };
}

function rgsRecordAdoption(S, input = {}, options = {}) {
  const r = rgsEnsureReproductionState(S);
  if (!r) return { ok: false, reason: 'invalid_state' };
  const id = rgsReproductionId('rgs_adoption', input, options);
  const eventId = rgsCleanText(options.eventId || input.eventId || `evt_${id}`, 180);
  if (r.eventJournal.some(event => event.id === eventId)) return { ok: true, duplicate: true, eventId, adoption: r.adoptionsById[id] || null };
  if (r.adoptionsById[id]) return { ok: false, reason: 'adoption_id_conflict' };
  const child = rgsResolveCharacterId(S, input.childCharacterId);
  if (!child.ok) return { ok: false, reason: `child_${child.reason}` };
  const parents = rgsResolveParticipantList(S, input.adoptiveParentCharacterIds || [], 'adoptive_parents', true);
  if (!parents.ok) return { ok: false, reason: parents.reason };
  const effectiveAt = rgsCleanText(input.effectiveAt ?? S.t ?? 0, 100);
  for (let index = 0; index < parents.ids.length; index++) {
    const parentId = parents.ids[index];
    if (r.parentageById[`rgs_adoption_parentage_${id}_${index + 1}`]) return { ok: false, reason: 'parentage_id_conflict' };
    if (parentId === child.id) return { ok: false, reason: 'self_parentage' };
    if (rgsParentageWouldCycle(S, parentId, child.id)) return { ok: false, reason: 'genealogy_cycle' };
    if (Object.values(r.parentageById).some(edge => edge.status === 'active' && edge.parentCharacterId === parentId && edge.childCharacterId === child.id && edge.type === 'adoptive')) return { ok: false, reason: 'duplicate_parentage' };
  }
  const record = { id, childCharacterId: child.id, adoptiveParentCharacterIds: parents.ids, effectiveAt, status: 'recognised', jurisdiction: rgsCleanText(input.jurisdiction, 180), visibility: ['public', 'private', 'secret', 'unknown'].includes(input.visibility) ? input.visibility : 'private', evidence: Array.isArray(input.evidence) ? input.evidence.slice(0, 30).map(x => rgsCleanText(x, 300)) : [], parentageIds: [], originEventId: eventId };
  for (const parentId of parents.ids) {
    const parentageId = `rgs_adoption_parentage_${id}_${record.parentageIds.length + 1}`;
    const result = rgsCreateParentage(S, { id: parentageId, parentCharacterId: parentId, childCharacterId: child.id, type: 'adoptive', legalRecognition: 'recognised', socialRecognition: 'recognised', certainty: 'confirmed', secrecy: { level: record.visibility }, notes: `Adoption record ${id}` }, { eventId: `${eventId}:parentage:${record.parentageIds.length + 1}`, timestamp: effectiveAt, visibility: input.visibility || 'private' });
    if (!result.ok) return { ok: false, reason: `parentage_creation_${result.reason}` };
    record.parentageIds.push(parentageId);
  }
  r.adoptionsById[id] = record;
  rgsAppendReproductiveEvent(S, 'reproduction.adoption.recorded', eventId, effectiveAt, options.actorCharacterId, { adoptionId: id, childCharacterId: child.id, adoptiveParentCharacterIds: parents.ids, parentageIds: record.parentageIds }, options.visibility || 'private');
  return { ok: true, adoption: record, eventId, revision: r.revision };
}

function rgsSetReproductiveKnowledge(S, factId, characterIds, input = {}, options = {}) {
  const recipients = rgsResolveParticipantList(S, characterIds, 'knowledge_recipients', true);
  if (!recipients.ok) return recipients;
  const results = [];
  for (const characterId of recipients.ids) {
    const result = rgsSetKnowledge(S, { characterId, factId, state: input.state || 'known', confidence: input.confidence ?? 100, source: input.source || 'reproductive_event', evidence: input.evidence || [], discoveredAt: options.timestamp ?? S.t ?? 0 }, { timestamp: options.timestamp ?? S.t ?? 0 });
    if (!result.ok) return result;
    results.push(result.record);
  }
  return { ok: true, records: results };
}

function rgsRecordReproductiveDiscovery(S, input = {}, options = {}) {
  const r = rgsEnsureReproductionState(S);
  if (!r) return { ok: false, reason: 'invalid_state' };
  const factId = rgsCleanText(input.factId, 180);
  if (!factId) return { ok: false, reason: 'fact_id_required' };
  const recipients = rgsResolveParticipantList(S, input.characterIds || [], 'knowledge_recipients', true);
  if (!recipients.ok) return recipients;
  const state = String(input.state || 'known').toLowerCase();
  if (!RGS_KNOWLEDGE_STATES.includes(state)) return { ok: false, reason: 'invalid_knowledge_state' };
  const eventId = rgsCleanText(options.eventId || input.eventId || rgsCreateEventId(), 180);
  if (r.eventJournal.some(event => event.id === eventId)) return { ok: true, duplicate: true, eventId };
  const timestamp = options.timestamp ?? S.t ?? 0;
  const evidence = Array.isArray(input.evidence) ? input.evidence.slice(0, 30).map(x => rgsCleanText(x, 300)) : [];
  const records = [];
  for (const characterId of recipients.ids) {
    const result = rgsSetKnowledge(S, { characterId, factId, state, confidence: input.confidence ?? (state === 'known' ? 100 : 50), source: input.source || 'reproductive_discovery', evidence, discoveredAt: timestamp }, { timestamp });
    if (!result.ok) return result;
    records.push(result.record);
  }
  rgsAppendReproductiveEvent(S, 'reproduction.fact.discovered', eventId, timestamp, options.actorCharacterId, { factId, characterIds: recipients.ids, state, evidence }, options.visibility || 'private');
  return { ok: true, records, eventId, revision: r.revision };
}

function rgsNormalizeReproductionState(S) {
  const r = rgsEnsureReproductionState(S);
  if (!r) return null;
  const cleanRecords = (source, key) => {
    const clean = {};
    for (const [id, raw] of Object.entries(r[source])) {
      if (!raw || typeof raw !== 'object' || String(raw.id || id) !== id) continue;
      clean[id] = { ...raw, id };
    }
    r[source] = clean;
  };
  cleanRecords('conceptionsById'); cleanRecords('pregnanciesById'); cleanRecords('birthsById'); cleanRecords('adoptionsById');
  for (const [id, conception] of Object.entries(r.conceptionsById)) {
    const participants = rgsResolveParticipantList(S, conception.participantCharacterIds || [], 'participants');
    const contributors = rgsResolveParticipantList(S, conception.geneticContributorIds || [], 'genetic_contributors');
    if (!RGS_CONCEPTION_STATUSES.includes(conception.status) || !RGS_REPRODUCTION_MECHANISMS.includes(conception.mechanism) || !participants.ok || !contributors.ok) delete r.conceptionsById[id];
    else { conception.participantCharacterIds = participants.ids; conception.geneticContributorIds = contributors.ids; }
  }
  for (const [id, pregnancy] of Object.entries(r.pregnanciesById)) {
    const gestator = rgsResolveCharacterId(S, pregnancy.gestationalParentCharacterId);
    const contributors = rgsResolveParticipantList(S, pregnancy.geneticContributorIds || [], 'genetic_contributors');
    const intended = rgsResolveParticipantList(S, pregnancy.intendedParentCharacterIds || [], 'intended_parents');
    const legal = rgsResolveParticipantList(S, pregnancy.legalParentCharacterIds || [], 'legal_parents');
    if (!gestator.ok || !RGS_PREGNANCY_STATUSES.includes(pregnancy.status) || !RGS_REPRODUCTION_MECHANISMS.includes(pregnancy.mechanism) || !contributors.ok || !intended.ok || !legal.ok) delete r.pregnanciesById[id];
    else { pregnancy.gestationalParentCharacterId = gestator.id; pregnancy.geneticContributorIds = contributors.ids; pregnancy.intendedParentCharacterIds = intended.ids; pregnancy.legalParentCharacterIds = legal.ids; }
  }
  for (const [id, birth] of Object.entries(r.birthsById)) {
    if (birth.childCharacterId) { const child = rgsResolveCharacterId(S, birth.childCharacterId); if (!child.ok) delete r.birthsById[id]; else birth.childCharacterId = child.id; }
    else if (!['stillbirth', 'unknown'].includes(birth.outcome)) delete r.birthsById[id];
  }
  for (const [id, adoption] of Object.entries(r.adoptionsById)) {
    const child = rgsResolveCharacterId(S, adoption.childCharacterId);
    const parents = rgsResolveParticipantList(S, adoption.adoptiveParentCharacterIds || [], 'adoptive_parents', true);
    if (!child.ok || !parents.ok) delete r.adoptionsById[id];
    else { adoption.childCharacterId = child.id; adoption.adoptiveParentCharacterIds = parents.ids; }
  }
  return r;
}
