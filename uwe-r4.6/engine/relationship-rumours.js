// RGS R5.1 evidence and rumour domain.
// Rumours are claims about facts, never authoritative world truth. Knowledge is
// granted only to explicitly named characters; transmission is never automatic.
const RGS_RUMOUR_STATES = Object.freeze(['active', 'withdrawn', 'discredited', 'resolved']);
const RGS_EVIDENCE_TYPES = Object.freeze(['document', 'testimony', 'physical', 'record', 'observation', 'inference', 'other']);

function rgsRecordEvidence(S, input = {}, options = {}) {
  const r = rgsEnsureState(S);
  if (!r) return { ok: false, reason: 'invalid_state' };
  const id = String(input.id || `rgs_evidence_${rgsCreateEventId()}`).trim().slice(0, 180);
  const eventId = String(options.eventId || input.eventId || `evt_${id}`).slice(0, 180);
  if (r.eventJournal.some(event => event.id === eventId)) return { ok: true, duplicate: true, eventId, evidence: r.evidenceById[id] || null };
  if (!id || r.evidenceById[id]) return { ok: false, reason: r.evidenceById[id] ? 'evidence_id_conflict' : 'invalid_evidence_id' };
  const factId = String(input.factId || '').trim().slice(0, 180);
  const description = String(input.description || '').trim().slice(0, 1200);
  if (!factId || !description) return { ok: false, reason: 'fact_and_description_required' };
  const type = String(input.type || 'other').toLowerCase();
  if (!RGS_EVIDENCE_TYPES.includes(type)) return { ok: false, reason: 'invalid_evidence_type' };
  const source = input.sourceCharacterId ? rgsResolveCharacterId(S, input.sourceCharacterId) : { ok: true, id: '' };
  if (!source.ok) return { ok: false, reason: `source_${source.reason}` };
  const actor = options.actorCharacterId || input.recordedByCharacterId || source.id || '';
  const actorResolved = actor ? rgsResolveCharacterId(S, actor) : { ok: true, id: '' };
  if (!actorResolved.ok) return { ok: false, reason: `actor_${actorResolved.reason}` };
  const evidence = {
    id, factId, type, description,
    sourceCharacterId: source.id,
    reliability: Math.max(0, Math.min(100, Number(input.reliability ?? 50) || 0)),
    authenticity: ['unverified', 'authentic', 'forged', 'contested', 'unknown'].includes(String(input.authenticity || '').toLowerCase()) ? String(input.authenticity).toLowerCase() : 'unverified',
    secrecy: ['public', 'private', 'secret', 'unknown'].includes(String(input.secrecy || 'private').toLowerCase()) ? String(input.secrecy || 'private').toLowerCase() : 'private',
    provenance: String(input.provenance || '').slice(0, 800),
    observedAt: String(input.observedAt ?? options.timestamp ?? S.t ?? 0).slice(0, 100),
    recordedAt: String(options.timestamp ?? S.t ?? 0).slice(0, 100),
    recordedByCharacterId: actorResolved.id,
    custodianCharacterId: actorResolved.id,
    accessCharacterIds: Array.isArray(input.accessCharacterIds) ? [...new Set(input.accessCharacterIds.map(String))].slice(0, 100) : [],
    tags: Array.isArray(input.tags) ? [...new Set(input.tags.slice(0, 20).map(x => String(x).slice(0, 60)))] : []
  };
  r.evidenceById[id] = evidence;
  const event = rgsAppendDomainEvent(S, { id: eventId, type: 'relationship.evidence.recorded', timestamp: options.timestamp ?? S.t ?? 0, actorCharacterId: actorResolved.id, payload: { evidenceId: id, factId, type }, visibility: evidence.secrecy === 'public' ? 'public' : evidence.secrecy === 'secret' ? 'secret' : 'private' });
  return { ok: true, evidence, eventId, revision: event.revision };
}

function rgsRecordEvidenceDiscovery(S, input = {}, options = {}) {
  const r = rgsEnsureState(S), evidenceId = String(input.evidenceId || '').trim();
  const evidence = r?.evidenceById?.[evidenceId];
  if (!evidence) return { ok: false, reason: 'evidence_not_found' };
  const recipients = Array.isArray(input.characterIds) ? input.characterIds : [];
  if (!recipients.length) return { ok: false, reason: 'recipients_required' };
  const resolved = [];
  for (const raw of recipients) {
    const owner = rgsResolveCharacterId(S, raw);
    if (!owner.ok) return { ok: false, reason: `recipient_${owner.reason}` };
    if (evidence.secrecy !== 'public' && evidence.custodianCharacterId && owner.id !== evidence.custodianCharacterId && !(evidence.accessCharacterIds || []).includes(owner.id)) return { ok: false, reason: 'evidence_access_not_authorized' };
    if (!resolved.includes(owner.id)) resolved.push(owner.id);
  }
  const eventId = String(options.eventId || input.eventId || rgsCreateEventId()).slice(0, 180);
  if (r.eventJournal.some(event => event.id === eventId)) return { ok: true, duplicate: true, eventId };
  const records = [];
  for (const characterId of resolved) {
    const result = rgsSetKnowledge(S, { characterId, factId: `evidence:${evidenceId}`, state: 'known', confidence: 100, source: input.source || 'direct_evidence_discovery', evidence: [evidence.description], discoveredAt: options.timestamp ?? S.t ?? 0 }, { timestamp: options.timestamp ?? S.t ?? 0 });
    if (!result.ok) return result;
    records.push(result.record);
  }
  const event = rgsAppendDomainEvent(S, { id: eventId, type: 'relationship.evidence.discovered', timestamp: options.timestamp ?? S.t ?? 0, actorCharacterId: options.actorCharacterId || '', payload: { evidenceId, factId: evidence.factId, characterIds: resolved }, visibility: 'private' });
  return { ok: true, records, eventId, revision: event.revision };
}

function rgsCreateRumour(S, input = {}, options = {}) {
  const r = rgsEnsureState(S);
  if (!r) return { ok: false, reason: 'invalid_state' };
  const id = String(input.id || `rgs_rumour_${rgsCreateEventId()}`).trim().slice(0, 180);
  const eventId = String(options.eventId || input.eventId || `evt_${id}`).slice(0, 180);
  if (r.eventJournal.some(event => event.id === eventId)) return { ok: true, duplicate: true, eventId, rumour: r.rumoursById[id] || null };
  if (!id || r.rumoursById[id]) return { ok: false, reason: r.rumoursById[id] ? 'rumour_id_conflict' : 'invalid_rumour_id' };
  const factId = String(input.factId || '').trim().slice(0, 180);
  const claim = String(input.claim || input.text || '').trim().slice(0, 1200);
  if (!factId || !claim) return { ok: false, reason: 'fact_and_claim_required' };
  const creator = rgsResolveCharacterId(S, input.createdByCharacterId || options.actorCharacterId);
  if (!creator.ok) return { ok: false, reason: `creator_${creator.reason}` };
  const origin = input.originCharacterId ? rgsResolveCharacterId(S, input.originCharacterId) : { ok: true, id: '' };
  if (!origin.ok) return { ok: false, reason: `origin_${origin.reason}` };
  const evidenceIds = Array.isArray(input.evidenceIds) ? [...new Set(input.evidenceIds.map(x => String(x).slice(0, 180)))].slice(0, 30) : [];
  if (evidenceIds.some(evidenceId => !r.evidenceById[evidenceId] || r.evidenceById[evidenceId].factId !== factId)) return { ok: false, reason: 'invalid_or_mismatched_evidence' };
  const recipients = [creator.id];
  for (const raw of (Array.isArray(input.characterIds) ? input.characterIds : [])) {
    const recipient = rgsResolveCharacterId(S, raw);
    if (!recipient.ok) return { ok: false, reason: `recipient_${recipient.reason}` };
    if (!recipients.includes(recipient.id)) recipients.push(recipient.id);
  }
  const rumour = {
    id, factId, claim, createdByCharacterId: creator.id, originCharacterId: origin.id,
    sourceEventId: String(input.sourceEventId || '').slice(0, 180), correctionOfRumourId: String(input.correctionOfRumourId || '').slice(0, 180),
    contradictedByRumourIds: [], correctedByRumourId: '', retractedByCharacterId: '',
    evidenceIds, credibility: Math.max(0, Math.min(100, Number(input.credibility ?? 30) || 0)),
    status: 'active', secrecy: ['public', 'private', 'secret'].includes(String(input.secrecy || 'private').toLowerCase()) ? String(input.secrecy || 'private').toLowerCase() : 'private',
    createdAt: String(options.timestamp ?? S.t ?? 0).slice(0, 100), updatedAt: String(options.timestamp ?? S.t ?? 0).slice(0, 100),
    transmissionCount: 0, transmissions: []
  };
  r.rumoursById[id] = rumour;
  for (const characterId of recipients) {
    const known = rgsSetKnowledge(S, { characterId, factId: `rumour:${id}`, state: 'known', confidence: 100, source: 'rumour_origin', evidence: [claim], discoveredAt: rumour.createdAt }, { timestamp: rumour.createdAt });
    if (!known.ok) { delete r.rumoursById[id]; return known; }
  }
  const event = rgsAppendDomainEvent(S, { id: eventId, type: 'relationship.rumour.created', timestamp: rumour.createdAt, actorCharacterId: creator.id, payload: { rumourId: id, factId, characterIds: recipients }, visibility: rumour.secrecy });
  return { ok: true, rumour, recipients, eventId, revision: event.revision };
}

function rgsTransmitRumour(S, input = {}, options = {}) {
  const r = rgsEnsureState(S), rumourId = String(input.rumourId || '').trim();
  const rumour = r?.rumoursById?.[rumourId];
  if (!rumour || rumour.status !== 'active') return { ok: false, reason: 'active_rumour_not_found' };
  const sender = rgsResolveCharacterId(S, input.senderCharacterId);
  if (!sender.ok) return { ok: false, reason: `sender_${sender.reason}` };
  const senderKnowledge = rgsGetKnowledge(S, sender.id, `rumour:${rumourId}`);
  if (!senderKnowledge || !['known', 'believed', 'suspected', 'disputed'].includes(senderKnowledge.state)) return { ok: false, reason: 'sender_unaware_of_rumour' };
  const rawRecipients = Array.isArray(input.recipientCharacterIds) ? input.recipientCharacterIds : [];
  if (!rawRecipients.length) return { ok: false, reason: 'recipients_required' };
  const recipients = [];
  for (const raw of rawRecipients) {
    const recipient = rgsResolveCharacterId(S, raw);
    if (!recipient.ok) return { ok: false, reason: `recipient_${recipient.reason}` };
    if (recipient.id !== sender.id && !recipients.includes(recipient.id)) recipients.push(recipient.id);
  }
  if (!recipients.length) return { ok: false, reason: 'distinct_recipients_required' };
  const state = String(input.recipientState || 'suspected').toLowerCase();
  if (!['known', 'believed', 'suspected', 'disputed'].includes(state)) return { ok: false, reason: 'invalid_recipient_state' };
  const eventId = String(options.eventId || input.eventId || rgsCreateEventId()).slice(0, 180);
  if (r.eventJournal.some(event => event.id === eventId)) return { ok: true, duplicate: true, eventId };
  const timestamp = String(options.timestamp ?? S.t ?? 0).slice(0, 100), records = [];
  const channels = { face_to_face: 1, private_message: 0.98, letter: 0.9, intermediary: 0.78, public_gossip: 0.62 };
  const channel = Object.prototype.hasOwnProperty.call(channels, input.channel) ? input.channel : 'face_to_face';
  const fidelity = Math.max(0, Math.min(1, Number(input.fidelity ?? channels[channel])));
  const transmissionConfidence = Math.max(0, Math.min(100, Number(input.confidence ?? Math.round(rumour.credibility * fidelity)) || 0));
  const variantText = String(input.variantText || rumour.claim).trim().slice(0, 1200);
  const informationLoss = Array.isArray(input.informationLoss) ? [...new Set(input.informationLoss.map(x => String(x).slice(0, 100)))].slice(0, 20) : [];
  for (const characterId of recipients) {
    const prior = rgsGetKnowledge(S, characterId, `rumour:${rumourId}`);
    const result = rgsSetKnowledge(S, { characterId, factId: `rumour:${rumourId}`, state, confidence: transmissionConfidence, source: `transmitted_by:${sender.id}:${channel}`, evidence: [variantText], discoveredAt: timestamp }, { timestamp });
    if (!result.ok) return result;
    records.push({ ...result.record, wasKnown: !!prior, variantText, channel, fidelity });
  }
  const transmission = { eventId, senderCharacterId: sender.id, recipientCharacterIds: recipients, timestamp, recipientState: state, confidence: transmissionConfidence, channel, fidelity, variantText, informationLoss, parentTransmissionId: String(input.parentTransmissionId || '').slice(0,180) };
  rumour.transmissions.push(transmission); rumour.transmissions = rumour.transmissions.slice(-200);
  rumour.transmissionCount += recipients.length; rumour.updatedAt = timestamp;
  const event = rgsAppendDomainEvent(S, { id: eventId, type: 'relationship.rumour.transmitted', timestamp, actorCharacterId: sender.id, payload: { rumourId, recipientCharacterIds: recipients, recipientState: state, channel, fidelity, informationLoss }, visibility: rumour.secrecy });
  return { ok: true, rumour, records, eventId, revision: event.revision };
}

function rgsUpdateRumourStatus(S, rumourId, status, options = {}) {
  const r = rgsEnsureState(S), rumour = r?.rumoursById?.[String(rumourId || '')];
  const next = String(status || '').toLowerCase();
  if (!rumour) return { ok: false, reason: 'rumour_not_found' };
  if (!RGS_RUMOUR_STATES.includes(next)) return { ok: false, reason: 'invalid_rumour_status' };
  const eventId = String(options.eventId || rgsCreateEventId()).slice(0, 180);
  if (r.eventJournal.some(event => event.id === eventId)) return { ok: true, duplicate: true, eventId, rumour };
  const prior = rumour.status, timestamp = String(options.timestamp ?? S.t ?? 0).slice(0, 100);
  rumour.status = next; rumour.updatedAt = timestamp;
  rumour.resolutionNote = String(options.reason || '').slice(0, 800);
  const event = rgsAppendDomainEvent(S, { id: eventId, type: 'relationship.rumour.status_changed', timestamp, actorCharacterId: options.actorCharacterId || '', payload: { rumourId: rumour.id, previousStatus: prior, status: next, reason: rumour.resolutionNote }, visibility: rumour.secrecy });
  return { ok: true, rumour, eventId, revision: event.revision };
}

// R5.2 — custody-aware evidence sharing. Public evidence is readable by all;
// private/secret evidence is disclosed only by its custodian or a delegated custodian.
function rgsShareEvidence(S, input = {}, options = {}) {
  const r = rgsEnsureState(S), evidenceId = String(input.evidenceId || '').trim();
  const evidence = r?.evidenceById?.[evidenceId];
  if (!evidence) return { ok: false, reason: 'evidence_not_found' };
  const actor = rgsResolveCharacterId(S, input.actorCharacterId || options.actorCharacterId);
  if (!actor.ok) return { ok: false, reason: `actor_${actor.reason}` };
  if (evidence.secrecy !== 'public' && evidence.custodianCharacterId !== actor.id && !(evidence.accessCharacterIds || []).includes(actor.id)) return { ok: false, reason: 'evidence_sharing_not_authorized' };
  const recipients = Array.isArray(input.characterIds) ? input.characterIds : [];
  if (!recipients.length) return { ok: false, reason: 'recipients_required' };
  const resolved = [];
  for (const raw of recipients) {
    const recipient = rgsResolveCharacterId(S, raw);
    if (!recipient.ok) return { ok: false, reason: `recipient_${recipient.reason}` };
    if (!resolved.includes(recipient.id)) resolved.push(recipient.id);
  }
  const eventId = String(options.eventId || input.eventId || rgsCreateEventId()).slice(0, 180);
  if (r.eventJournal.some(event => event.id === eventId)) return { ok: true, duplicate: true, eventId };
  evidence.accessCharacterIds = [...new Set([...(evidence.accessCharacterIds || []), ...resolved])].slice(0, 100);
  const discovered = rgsRecordEvidenceDiscovery(S, { evidenceId, characterIds: resolved, source: `shared_by:${actor.id}` }, { eventId: `${eventId}:discovery`, timestamp: options.timestamp ?? S.t ?? 0, actorCharacterId: actor.id });
  if (!discovered.ok) return discovered;
  const event = rgsAppendDomainEvent(S, { id: eventId, type: 'relationship.evidence.shared', timestamp: options.timestamp ?? S.t ?? 0, actorCharacterId: actor.id, payload: { evidenceId, characterIds: resolved }, visibility: evidence.secrecy === 'public' ? 'public' : evidence.secrecy });
  return { ok: true, evidence, records: discovered.records, eventId, revision: event.revision };
}

// R5.3 — advisory evidence assessment. It never determines world truth or mutates genealogy.
function rgsAssessEvidence(S, input = {}, options = {}) {
  const r = rgsEnsureState(S), factId = String(input.factId || '').trim();
  if (!factId) return { ok: false, reason: 'fact_id_required' };
  const viewer = input.characterId ? rgsResolveCharacterId(S, input.characterId) : null;
  if (input.characterId && !viewer?.ok) return { ok: false, reason: 'viewer_unknown' };
  const canView = item => !viewer || item.secrecy === 'public' || item.custodianCharacterId === viewer.id || (item.accessCharacterIds || []).includes(viewer.id) || !!rgsGetKnowledge(S, viewer.id, `evidence:${item.id}`);
  const ids = Array.isArray(input.evidenceIds) ? [...new Set(input.evidenceIds.map(String))].slice(0, 100) : Object.values(r.evidenceById).filter(item => item.factId === factId && canView(item)).map(item => item.id);
  const evidence = ids.map(id => r.evidenceById[id]).filter(item => item && item.factId === factId && canView(item));
  if (ids.length && evidence.length !== ids.length) return { ok: false, reason: 'invalid_or_mismatched_evidence' };
  const authentic = evidence.filter(item => item.authenticity === 'authentic').length;
  const forged = evidence.filter(item => item.authenticity === 'forged').length;
  const contested = evidence.filter(item => item.authenticity === 'contested').length;
  const independentSources = new Set(evidence.map(item => item.sourceCharacterId || item.recordedByCharacterId || item.id)).size;
  const reliability = evidence.length ? Math.round(evidence.reduce((sum, item) => sum + Number(item.reliability || 0), 0) / evidence.length) : null;
  const assessment = { id: String(input.id || `rgs_evidence_assessment_${rgsCreateEventId()}`).slice(0,180), factId, evidenceIds: evidence.map(item => item.id), evidenceCount: evidence.length, authenticCount: authentic, forgedCount: forged, contestedCount: contested, independentSourceCount: independentSources, meanReliability: reliability, contradictions: Array.isArray(input.contradictions) ? input.contradictions.slice(0,30).map(x => String(x).slice(0,500)) : [], limitations: ['Assessment is advisory, not a determination of world truth.', 'Reliability and authenticity are separate dimensions.', 'Corroboration depends on source independence and may be incomplete.'], assessedAt: String(options.timestamp ?? S.t ?? 0).slice(0,100) };
  assessment.signal = !evidence.length ? 'insufficient_evidence' : forged === evidence.length ? 'forgery_concern' : contested || assessment.contradictions.length ? 'contested_evidence' : authentic && independentSources > 1 ? 'corroborated_evidence' : 'unresolved_evidence';
  return { ok: true, assessment };
}

// R5.5 — create a rumour from a recorded event, never from an unverified event-shaped object.
// The creator must be the event actor or an explicitly recorded witness/participant.
function rgsGenerateRumourFromEvent(S, input = {}, options = {}) {
  const r = rgsEnsureState(S), sourceEventId = String(input.sourceEventId || '').trim();
  if (!r || !sourceEventId) return { ok: false, reason: 'source_event_required' };
  const sourceEvent = r.eventJournal.find(event => event.id === sourceEventId);
  if (!sourceEvent) return { ok: false, reason: 'source_event_not_found' };
  const allowedTypes = Array.isArray(input.allowedEventTypes) ? input.allowedEventTypes : ['relationship.partnership.created', 'relationship.partnership.ended', 'genealogy.parentage.created', 'genealogy.parentage.claim_resolved', 'relationship.event.witnessed'];
  if (!allowedTypes.includes(sourceEvent.type)) return { ok: false, reason: 'event_type_not_eligible' };
  const creator = rgsResolveCharacterId(S, input.createdByCharacterId || options.actorCharacterId);
  if (!creator.ok) return { ok: false, reason: `creator_${creator.reason}` };
  const witnesses = [...new Set([...(Array.isArray(sourceEvent.payload?.witnessedCharacterIds) ? sourceEvent.payload.witnessedCharacterIds : []), ...(Array.isArray(sourceEvent.payload?.participantCharacterIds) ? sourceEvent.payload.participantCharacterIds : [])].map(String))];
  if (sourceEvent.actorCharacterId !== creator.id && !witnesses.includes(creator.id)) return { ok: false, reason: 'creator_not_event_witness' };
  if (sourceEvent.visibility === 'secret' && sourceEvent.actorCharacterId !== creator.id && !witnesses.includes(creator.id)) return { ok: false, reason: 'secret_event_not_known' };
  const factId = String(input.factId || sourceEvent.payload?.factId || '').trim();
  const claim = String(input.claim || '').trim();
  if (!factId || !claim) return { ok: false, reason: 'fact_and_claim_required' };
  const recipients = Array.isArray(input.recipientCharacterIds) ? input.recipientCharacterIds : [creator.id];
  const id = String(input.id || `rumour:event:${sourceEventId}:${creator.id}`).slice(0,180);
  return rgsCreateRumour(S, { id, factId, claim, createdByCharacterId: creator.id, originCharacterId: creator.id, sourceEventId, characterIds: recipients, credibility: input.credibility ?? 35, secrecy: input.secrecy || sourceEvent.visibility, evidenceIds: input.evidenceIds || [] }, { ...options, eventId: options.eventId || input.eventId || `evt:${id}` });
}

// R5.6 — transmission records retain a versioned message and its information loss.
// No automatic text mutation occurs: callers must provide variantText when distortion is intended.
function rgsGetRumourTransmission(S, rumourId, transmissionEventId) {
  const rumour = rgsGetRumour(S, rumourId);
  return rumour?.transmissions?.find(item => item.eventId === String(transmissionEventId)) || null;
}

// R5.7 — record contradictions without choosing which account is true.
function rgsRecordRumourContradiction(S, input = {}, options = {}) {
  const r = rgsEnsureState(S), first = r?.rumoursById?.[String(input.rumourId || '')], second = r?.rumoursById?.[String(input.contradictingRumourId || '')];
  if (!first || !second) return { ok: false, reason: 'rumour_not_found' };
  if (first.id === second.id || first.factId !== second.factId) return { ok: false, reason: 'rumours_do_not_share_fact' };
  const eventId = String(options.eventId || input.eventId || rgsCreateEventId()).slice(0,180);
  if (r.eventJournal.some(event => event.id === eventId)) return { ok: true, duplicate: true, eventId };
  first.contradictedByRumourIds = [...new Set([...(first.contradictedByRumourIds || []), second.id])].slice(0,100);
  second.contradictedByRumourIds = [...new Set([...(second.contradictedByRumourIds || []), first.id])].slice(0,100);
  const note = String(input.reason || '').slice(0,800);
  const event = rgsAppendDomainEvent(S, { id: eventId, type: 'relationship.rumour.contradicted', timestamp: options.timestamp ?? S.t ?? 0, actorCharacterId: options.actorCharacterId || '', payload: { rumourId: first.id, contradictingRumourId: second.id, reason: note }, visibility: first.secrecy === 'secret' || second.secrecy === 'secret' ? 'secret' : 'private' });
  return { ok: true, rumours: [first, second], eventId, revision: event.revision };
}

// A correction is a new linked rumour; the original wording and transmission history remain intact.
function rgsCorrectRumour(S, input = {}, options = {}) {
  const r = rgsEnsureState(S), original = r?.rumoursById?.[String(input.rumourId || '')];
  if (!original) return { ok: false, reason: 'rumour_not_found' };
  const creator = rgsResolveCharacterId(S, input.createdByCharacterId || options.actorCharacterId);
  if (!creator.ok) return { ok: false, reason: `creator_${creator.reason}` };
  if (!rgsGetKnowledge(S, creator.id, `rumour:${original.id}`)) return { ok: false, reason: 'creator_unaware_of_original_rumour' };
  const correctionEventId = String(options.eventId || input.eventId || rgsCreateEventId()).slice(0,180);
  const correctionId = String(input.id || `correction:${original.id}:${correctionEventId}`).slice(0,180);
  const created = rgsCreateRumour(S, { id: correctionId, factId: original.factId, claim: String(input.correctedClaim || '').trim(), createdByCharacterId: creator.id, originCharacterId: creator.id, correctionOfRumourId: original.id, characterIds: input.recipientCharacterIds || [creator.id], credibility: input.credibility ?? 70, secrecy: input.secrecy || original.secrecy, evidenceIds: input.evidenceIds || [] }, { ...options, eventId: options.createEventId || `${correctionEventId}:created` });
  if (!created.ok) return created;
  original.correctedByRumourId = correctionId;
  const eventId = correctionEventId;
  const event = rgsAppendDomainEvent(S, { id: eventId, type: 'relationship.rumour.corrected', timestamp: options.timestamp ?? S.t ?? 0, actorCharacterId: creator.id, payload: { rumourId: original.id, correctionRumourId: correctionId, discreditOriginal: input.discreditOriginal === true }, visibility: original.secrecy });
  if (input.discreditOriginal === true) rgsUpdateRumourStatus(S, original.id, 'discredited', { eventId: `${eventId}:status`, timestamp: options.timestamp ?? S.t ?? 0, actorCharacterId: creator.id, reason: `Corrected by ${correctionId}` });
  return { ok: true, original, correction: created.rumour, eventId, revision: event.revision };
}

function rgsRetractRumour(S, input = {}, options = {}) {
  const rumour = rgsGetRumour(S, input.rumourId);
  if (!rumour) return { ok: false, reason: 'rumour_not_found' };
  const actor = rgsResolveCharacterId(S, input.actorCharacterId || options.actorCharacterId);
  if (!actor.ok) return { ok: false, reason: `actor_${actor.reason}` };
  if (!rgsGetKnowledge(S, actor.id, `rumour:${rumour.id}`)) return { ok: false, reason: 'actor_unaware_of_rumour' };
  const result = rgsUpdateRumourStatus(S, rumour.id, 'withdrawn', { ...options, eventId: options.eventId || input.eventId, actorCharacterId: actor.id, reason: input.reason || 'Retracted by an informed character.' });
  if (result.ok && !result.duplicate) rumour.retractedByCharacterId = actor.id;
  return result;
}

function rgsGetRumour(S, rumourId) {
  const r = rgsEnsureState(S);
  return r?.rumoursById?.[String(rumourId || '')] || null;
}

function rgsListRumours(S, options = {}) {
  const r = rgsEnsureState(S);
  if (!r) return [];
  const character = options.characterId ? rgsResolveCharacterId(S, options.characterId) : null;
  if (options.characterId && !character?.ok) return [];
  return Object.values(r.rumoursById).filter(item => {
    if (options.status && options.status !== 'all' && item.status !== options.status) return false;
    if (options.factId && item.factId !== options.factId) return false;
    if (options.includeSecret !== true && item.secrecy === 'secret') return false;
    // A character-scoped projection must always respect that character's
    // knowledge. includeSecret is an internal visibility override, not a
    // licence to reveal secrets to a character who has never learned them.
    if (character && !rgsGetKnowledge(S, character.id, `rumour:${item.id}`)) return false;
    return true;
  }).sort((a, b) => String(a.createdAt).localeCompare(String(b.createdAt)) || a.id.localeCompare(b.id));
}
