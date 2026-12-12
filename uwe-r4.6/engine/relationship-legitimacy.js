// RGS R4.4 — legitimacy is a contextual legal/social/dynastic assessment.
// It is a versioned projection over canonical parentage and partnership facts;
// it never mutates biological parentage or inheritance eligibility.
const RGS_LEGITIMACY_STATUSES = Object.freeze(['legitimate', 'illegitimate', 'unrecognised', 'contested', 'unknown']);
const RGS_RECOGNITION_STATES = Object.freeze(['recognised', 'unrecognised', 'contested', 'unknown']);

function rgsLegitimacyText(value, max = 240) {
  return value === null || value === undefined || typeof value === 'object' ? '' : String(value).trim().slice(0, max);
}

function rgsLegitimacyCompareTime(left, right) {
  const a = String(left || ''), b = String(right || '');
  if (!a || !b) return null;
  if (/^-?\d+(?:\.\d+)?$/.test(a) && /^-?\d+(?:\.\d+)?$/.test(b)) return Number(a) < Number(b) ? -1 : Number(a) > Number(b) ? 1 : 0;
  if (/^\d{4}-\d\d-\d\d(?:T.*)?$/.test(a) && /^\d{4}-\d\d-\d\d(?:T.*)?$/.test(b)) return a < b ? -1 : a > b ? 1 : 0;
  const ma = a.match(/^([a-z][a-z_-]*)[-_ ](\d+)$/i), mb = b.match(/^([a-z][a-z_-]*)[-_ ](\d+)$/i);
  if (ma && mb && ma[1].toLowerCase() === mb[1].toLowerCase()) return Number(ma[2]) < Number(mb[2]) ? -1 : Number(ma[2]) > Number(mb[2]) ? 1 : 0;
  return null;
}

function rgsLegitimacyRecordInForceAt(record, at) {
  const status = String(record.status || 'active');
  if (!at) return status === 'active';
  const from = String(record.validFrom || record.start || record.createdAt || '');
  const to = String(record.validTo || record.end || '');
  // Only compare recognised numeric, ISO or same-prefix numbered campaign clocks.
  // Unordered world-time labels are preserved but not guessed.
  const fromOrder = from ? rgsLegitimacyCompareTime(from, at) : null;
  if (fromOrder !== null && fromOrder > 0) return false;
  if (['ended', 'annulled'].includes(status)) {
    const endOrder = to ? rgsLegitimacyCompareTime(to, at) : null;
    if (endOrder === null || endOrder < 0) return false;
  } else if (!['active', 'disputed'].includes(status)) return false;
  return true;
}

function rgsBuildLegitimacyFacts(S, input = {}) {
  const r = rgsEnsureState(S);
  const child = rgsResolveCharacterId(S, input.childCharacterId);
  if (!r || !child.ok) return { ok: false, reason: child.reason || 'invalid_state' };
  const assessedAt = rgsLegitimacyText(input.assessedAt ?? S.t ?? '', 100);
  const parentage = Object.values(r.parentageById || {})
    .filter(edge => edge.childCharacterId === child.id && rgsLegitimacyRecordInForceAt(edge, assessedAt))
    .map(edge => ({
      id: edge.id, parentCharacterId: edge.parentCharacterId, type: edge.type, status: edge.status || 'active',
      legalRecognition: RGS_RECOGNITION_STATES.includes(edge.legalRecognition) ? edge.legalRecognition : 'unknown',
      socialRecognition: RGS_RECOGNITION_STATES.includes(edge.socialRecognition) ? edge.socialRecognition : 'unknown',
      certainty: edge.certainty || 'unknown', secrecy: edge.secrecy?.level || 'unknown'
    })).sort((a, b) => a.id.localeCompare(b.id));
  const parentageClaims = Object.values(r.parentageClaimsById || {})
    .filter(claim => claim.childCharacterId === child.id && claim.state === 'disputed')
    .map(claim => ({ id: claim.id, parentCharacterId: claim.parentCharacterId || '', type: claim.type, state: claim.state, certainty: claim.certainty || 'unknown', source: claim.source || '', evidence: Array.isArray(claim.evidence) ? claim.evidence.slice(0, 30) : [] }))
    .sort((a, b) => a.id.localeCompare(b.id));
  const parentIds = [...new Set(parentage.map(edge => edge.parentCharacterId))];
  const partnerships = Object.values(r.relationshipsById || {})
    .filter(rel => parentIds.includes(rel.fromCharacterId) && parentIds.includes(rel.toCharacterId)
      && rel.partnership && rgsLegitimacyRecordInForceAt(rel, assessedAt))
    .map(rel => ({ id: rel.id, fromCharacterId: rel.fromCharacterId, toCharacterId: rel.toCharacterId,
      kind: rel.partnership.kind || 'romantic', status: rel.partnership.status || 'unknown', inForceAtAssessment: true,
      currentRelationshipStatus: rel.status || 'active', legalRecognition: rel.partnership.legalRecognition || 'unknown', culturalRecognition: rel.partnership.culturalRecognition || 'unknown' }))
    .sort((a, b) => a.id.localeCompare(b.id));
  const recognizedParentageCount = parentage.filter(edge => edge.status === 'active' && (edge.legalRecognition === 'recognised' || edge.socialRecognition === 'recognised')).length;
  const disputedParentageCount = parentage.filter(edge => edge.status === 'disputed' || edge.certainty === 'disputed').length + parentageClaims.length;
  return { ok: true, facts: { childCharacterId: child.id, assessedAt, parentage, parentageClaims, partnerships,
    parentageTypes: [...new Set(parentage.map(edge => edge.type))].sort(),
    recognizedParentageCount, disputedParentageCount } };
}

function rgsLegitimacyRuleMatches(rule, context, facts) {
  const when = rule.when && typeof rule.when === 'object' ? rule.when : {};
  const equalIfSet = (key, value) => !when[key] || String(when[key]) === String(value || '');
  if (!equalIfSet('jurisdiction', context.jurisdiction) || !equalIfSet('cultureId', context.cultureId) || !equalIfSet('houseId', context.houseId)) return false;
  if (Array.isArray(when.parentageTypesAny) && when.parentageTypesAny.length && !when.parentageTypesAny.some(type => facts.parentageTypes.includes(type))) return false;
  if (Array.isArray(when.parentageTypesAll) && !when.parentageTypesAll.every(type => facts.parentageTypes.includes(type))) return false;
  if (Number.isFinite(Number(when.minimumRecognisedParentageCount)) && facts.recognizedParentageCount < Number(when.minimumRecognisedParentageCount)) return false;
  if (when.requireAnyParentage === true && !facts.parentage.length) return false;
  if (when.hasDisputedParentage === true && !facts.disputedParentageCount) return false;
  if (when.requireRecognisedPartnership === true && !facts.partnerships.some(p => p.inForceAtAssessment && ['active', 'separated'].includes(p.status) && (p.legalRecognition === 'recognised' || p.culturalRecognition === 'recognised'))) return false;
  if (Array.isArray(when.partnershipKindsAny) && when.partnershipKindsAny.length && !facts.partnerships.some(p => p.inForceAtAssessment && ['active', 'separated'].includes(p.status) && when.partnershipKindsAny.includes(p.kind))) return false;
  return true;
}

function rgsNormalizeLegitimacyAssessment(raw, id, S) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  const child = rgsResolveCharacterId(S, raw.childCharacterId);
  if (!child.ok || !RGS_LEGITIMACY_STATUSES.includes(raw.status)) return null;
  const context = raw.context && typeof raw.context === 'object' ? raw.context : {};
  return {
    id: rgsLegitimacyText(raw.id || id, 180), childCharacterId: child.id, status: raw.status,
    context: { jurisdiction: rgsLegitimacyText(context.jurisdiction, 180), cultureId: rgsLegitimacyText(context.cultureId, 180), houseId: rgsLegitimacyText(context.houseId, 180), assessedAt: rgsLegitimacyText(context.assessedAt, 100) },
    policy: { id: rgsLegitimacyText(raw.policy?.id, 180), version: rgsLegitimacyText(raw.policy?.version, 80) },
    matchedRuleId: rgsLegitimacyText(raw.matchedRuleId, 180), reasons: Array.isArray(raw.reasons) ? raw.reasons.slice(0, 50).map(x => rgsLegitimacyText(x, 500)) : [],
    factsSnapshot: raw.factsSnapshot && typeof raw.factsSnapshot === 'object' ? JSON.parse(JSON.stringify(raw.factsSnapshot)) : {},
    supersedesAssessmentId: rgsLegitimacyText(raw.supersedesAssessmentId, 180),
    createdAt: rgsLegitimacyText(raw.createdAt, 100), originEventId: rgsLegitimacyText(raw.originEventId, 180)
  };
}

function rgsAssessLegitimacy(S, input = {}, policy = {}, options = {}) {
  const r = rgsEnsureState(S);
  if (!r) return { ok: false, reason: 'invalid_state' };
  const built = rgsBuildLegitimacyFacts(S, input);
  if (!built.ok) return built;
  const context = { jurisdiction: rgsLegitimacyText(input.jurisdiction, 180), cultureId: rgsLegitimacyText(input.cultureId, 180), houseId: rgsLegitimacyText(input.houseId, 180), assessedAt: built.facts.assessedAt };
  const rules = Array.isArray(policy.legitimacyRules) ? policy.legitimacyRules.slice() : [];
  rules.sort((a, b) => (Number(b?.priority) || 0) - (Number(a?.priority) || 0) || String(a?.id || '').localeCompare(String(b?.id || '')));
  const matched = rules.find(rule => rule && RGS_LEGITIMACY_STATUSES.includes(rule.status) && rgsLegitimacyRuleMatches(rule, context, built.facts));
  const status = matched?.status || (RGS_LEGITIMACY_STATUSES.includes(policy.defaultLegitimacyStatus) ? policy.defaultLegitimacyStatus : 'unknown');
  const reasons = matched && Array.isArray(matched.reasons) && matched.reasons.length
    ? matched.reasons.map(x => rgsLegitimacyText(x, 500))
    : [matched ? `Matched rule ${matched.id || '(unnamed)'}.` : 'No applicable legitimacy rule; outcome remains unknown.'];
  if (!built.facts.parentage.length) reasons.push('No active established parentage assertions were available to this assessment.');
  if (built.facts.disputedParentageCount) reasons.push('One or more active parentage assertions are marked disputed; this assessment does not resolve them.');
  const id = rgsLegitimacyText(input.id || `rgs_legitimacy_${rgsCreateEventId()}`, 180);
  const eventId = rgsLegitimacyText(options.eventId || input.eventId || `evt_${id}`, 180);
  if (r.eventJournal.some(event => event.id === eventId)) return { ok: true, duplicate: true, eventId, assessment: r.legitimacyAssessmentsById[id] || null };
  if (r.legitimacyAssessmentsById[id]) return { ok: false, reason: 'legitimacy_assessment_id_conflict' };
  const record = rgsNormalizeLegitimacyAssessment({ id, childCharacterId: built.facts.childCharacterId, status, context,
    policy: { id: policy.id || '', version: policy.version || '' }, matchedRuleId: matched?.id || '', reasons,
    factsSnapshot: built.facts, supersedesAssessmentId: input.supersedesAssessmentId || '', createdAt: String(options.timestamp ?? input.assessedAt ?? S.t ?? 0), originEventId: eventId }, id, S);
  if (!record) return { ok: false, reason: 'invalid_legitimacy_assessment' };
  r.legitimacyAssessmentsById[id] = record;
  r.eventJournal.push({ id: eventId, type: 'genealogy.legitimacy.assessed', timestamp: record.createdAt,
    actorCharacterId: rgsLegitimacyText(options.actorCharacterId || 'character:protagonist', 180),
    payload: { assessmentId: id, childCharacterId: record.childCharacterId, status, jurisdiction: context.jurisdiction, cultureId: context.cultureId, houseId: context.houseId, policyId: record.policy.id, policyVersion: record.policy.version },
    visibility: ['public', 'private', 'secret'].includes(options.visibility) ? options.visibility : 'private', processed: true });
  r.revision += 1;
  return { ok: true, assessment: record, eventId, revision: r.revision };
}

function rgsGetLegitimacyAssessment(S, assessmentId) {
  const r = rgsEnsureState(S);
  return r?.legitimacyAssessmentsById?.[String(assessmentId || '')] || null;
}

function rgsLegitimacyAssessmentKnownTo(S, viewerId, assessment) {
  const r = rgsEnsureState(S);
  if (!r || !viewerId || !assessment) return false;
  const factId = `legitimacy-assessment:${assessment.id}`;
  const knowledge = typeof rgsGetKnowledge === 'function' ? rgsGetKnowledge(S, viewerId, factId) : null;
  if (knowledge?.state === 'unaware') return false;
  if (knowledge && ['known','believed','suspected','disputed'].includes(knowledge.state)) return true;
  const event = (r.eventJournal || []).find(item => item.id === assessment.originEventId);
  if (!event) return false;
  if (event.visibility === 'public') return true;
  if (event.visibility === 'private') {
    const payload = event.payload || {};
    return event.actorCharacterId === viewerId || payload.childCharacterId === viewerId ||
      (Array.isArray(payload.participantCharacterIds) && payload.participantCharacterIds.includes(viewerId));
  }
  return false;
}
function rgsGetLegitimacyAssessmentForViewer(S, assessmentId, viewerCharacterId) {
  const record = rgsGetLegitimacyAssessment(S, assessmentId);
  if (!record || !rgsLegitimacyAssessmentKnownTo(S, viewerCharacterId, record)) return null;
  const r = rgsEnsureState(S), facts = record.factsSnapshot || {};
  const visibleParentage = (facts.parentage || []).filter(edge => {
    const current = r.parentageById?.[edge.id] || edge;
    const level = String(current.secrecy?.level || edge.secrecy || 'public').toLowerCase();
    if (level === 'public') return true;
    if (level === 'secret') return false;
    return current.parentCharacterId === viewerCharacterId || current.childCharacterId === viewerCharacterId;
  });
  const visibleParentageIds = new Set(visibleParentage.map(edge => edge.id));
  const visibleClaims = (facts.parentageClaims || []).filter(claim => {
    const knowledge = typeof rgsGetKnowledge === 'function' ? rgsGetKnowledge(S, viewerCharacterId, `parentage-claim:${claim.id}`) : null;
    if (knowledge?.state === 'unaware') return false;
    return !!knowledge && ['known','believed','suspected','disputed'].includes(knowledge.state);
  });
  const visiblePartnerships = (facts.partnerships || []).filter(partnership => {
    const parentIds = visibleParentage.filter(edge => edge.parentCharacterId).map(edge => edge.parentCharacterId);
    return parentIds.includes(partnership.fromCharacterId) && parentIds.includes(partnership.toCharacterId);
  });
  const hiddenFacts = visibleParentage.length !== (facts.parentage || []).length ||
    visibleClaims.length !== (facts.parentageClaims || []).length ||
    visiblePartnerships.length !== (facts.partnerships || []).length;
  const snapshot = { ...facts, parentage: visibleParentage, parentageClaims: visibleClaims, partnerships: visiblePartnerships,
    parentageTypes: [...new Set(visibleParentage.map(edge => edge.type))].sort(),
    recognizedParentageCount: visibleParentage.filter(edge => edge.status === 'active' && (edge.legalRecognition === 'recognised' || edge.socialRecognition === 'recognised')).length,
    disputedParentageCount: visibleParentage.filter(edge => edge.status === 'disputed' || edge.certainty === 'disputed').length + visibleClaims.length };
  if (!hiddenFacts) return { ...record, factsSnapshot: snapshot };
  return { ...record, status: 'unknown', matchedRuleId: '', reasons: ['Some underlying parentage or partnership facts are not known to this character; the full legitimacy outcome is withheld.'], factsSnapshot: snapshot, partiallyRedacted: true };
}
function rgsGetLatestLegitimacyAssessment(S, childCharacterId, context = {}) {
  const r = rgsEnsureState(S), child = rgsResolveCharacterId(S, childCharacterId);
  if (!child.ok) return null;
  const matches = Object.values(r.legitimacyAssessmentsById || {}).filter(item => item.childCharacterId === child.id
    && (!context.jurisdiction || item.context.jurisdiction === context.jurisdiction)
    && (!context.cultureId || item.context.cultureId === context.cultureId)
    && (!context.houseId || item.context.houseId === context.houseId));
  return matches.length ? matches[matches.length - 1] : null;
}
