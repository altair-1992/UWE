// RGS R0 house and inheritance records. These are canonical dynasty facts/claims;
// succession resolution is deliberately separate from parentage and recognition.
function rgsUpsertHouse(S, input, options = {}) {
  const r = rgsEnsureState(S), id = String(input?.id || '').trim().slice(0, 180), name = String(input?.name || '').trim().slice(0, 160);
  if (!r || !id || !name) return { ok: false, reason: 'invalid_house' };
  const eventId=String(options.eventId||input.eventId||'').slice(0,180);
  if(eventId&&r.eventJournal.some(event=>event.id===eventId))return {ok:true,duplicate:true,eventId,house:r.housesById[id]||null};
  const prior = r.housesById[id] || {};
  r.housesById[id] = { ...prior, id, name, houseType: String(input.houseType || prior.houseType || 'house').slice(0, 60), motto: String(input.motto ?? prior.motto ?? '').slice(0, 300), seat: String(input.seat ?? prior.seat ?? '').slice(0, 180), foundedAt: String(input.foundedAt ?? prior.foundedAt ?? '').slice(0, 100), successionPolicy: input.successionPolicy && typeof input.successionPolicy === 'object' ? JSON.parse(JSON.stringify(input.successionPolicy)) : (prior.successionPolicy || null), notes: String(input.notes ?? prior.notes ?? '').slice(0, 1200) };
  if(eventId)r.eventJournal.push({id:eventId,type:'dynasty.house.upserted',timestamp:String(options.timestamp??S.t??0),actorCharacterId:String(options.actorCharacterId||''),payload:{houseId:id,name},visibility:'private',processed:true});
  r.revision += 1;
  return { ok: true, house: r.housesById[id], eventId, revision: r.revision };
}
function rgsCreateInheritanceClaim(S, input) {
  const r = rgsEnsureState(S), claimant = rgsResolveCharacterId(S, input?.claimantCharacterId);
  const subject = rgsResolveCharacterId(S, input?.subjectCharacterId);
  const id = String(input?.id || '').trim().slice(0, 180);
  if (!r || !id || !claimant.ok || !subject.ok) return { ok: false, reason: 'invalid_inheritance_claim' };
  const houseId = String(input.houseId || '').slice(0, 180);
  if (houseId && !r.housesById[houseId]) return { ok: false, reason: 'house_not_found' };
  const titleId = String(input.titleId || '').slice(0, 180);
  if (titleId && (!r.successionTitlesById[titleId] || r.successionTitlesById[titleId].houseId !== houseId)) return { ok: false, reason: 'title_not_found_or_house_mismatch' };
  const eventId = String(input.eventId || `evt_inheritance_claim_${id}`).slice(0, 180);
  if (r.eventJournal.some(event => event.id === eventId)) return { ok: true, duplicate: true, eventId, claim: r.inheritanceClaimsById[id] || null };
  if (r.inheritanceClaimsById[id]) return { ok: false, reason: 'claim_id_conflict' };
  const claim = { id, claimantCharacterId: claimant.id, subjectCharacterId: subject.id, houseId, titleId, basis: String(input.basis || 'unspecified').slice(0, 120), status: ['active', 'contested', 'accepted', 'rejected', 'resolved', 'withdrawn'].includes(input.status) ? input.status : 'active', priority: input.priority !== null && input.priority !== undefined && Number.isFinite(Number(input.priority)) ? Number(input.priority) : null, designated: input.designated === true, disqualified: input.disqualified === true, evidence: Array.isArray(input.evidence) ? input.evidence.slice(0, 30).map(x => String(x).slice(0, 300)) : [], createdAt: String(input.createdAt ?? S.t ?? 0).slice(0, 100), notes: String(input.notes || '').slice(0, 1200), history: [] };
  r.inheritanceClaimsById[id] = claim;
  r.eventJournal.push({ id: eventId, type: 'dynasty.inheritance.claim.created', timestamp: claim.createdAt, actorCharacterId: String(input.assertedByCharacterId || ''), payload: { claimId: id, claimantCharacterId: claimant.id, subjectCharacterId: subject.id, houseId, titleId: claim.titleId }, visibility: 'private', processed: true });
  r.revision += 1;
  return { ok: true, claim, eventId, revision: r.revision };
}

function rgsUpdateInheritanceClaim(S, claimId, changes = {}, options = {}) {
  const r = rgsEnsureState(S), id = String(claimId || ''), existing = r?.inheritanceClaimsById?.[id];
  if (!r || !existing) return { ok: false, reason: 'inheritance_claim_not_found' };
  const eventId = String(options.eventId || changes.eventId || `evt_inheritance_claim_update_${id}_${r.revision + 1}`).slice(0, 180);
  if (r.eventJournal.some(event => event.id === eventId)) return { ok: true, duplicate: true, eventId, claim: existing };
  const next = { ...existing };
  if (changes.status !== undefined) {
    if (!['active', 'contested', 'accepted', 'rejected', 'resolved', 'withdrawn'].includes(changes.status)) return { ok: false, reason: 'invalid_claim_status' };
    next.status = changes.status;
  }
  if (changes.disqualified !== undefined) next.disqualified = changes.disqualified === true;
  if (changes.designated !== undefined) next.designated = changes.designated === true;
  if (changes.priority !== undefined) next.priority = changes.priority === null ? null : (Number.isFinite(Number(changes.priority)) ? Number(changes.priority) : null);
  if (changes.basis !== undefined) next.basis = rgsSuccessionText(changes.basis, 120);
  if (changes.evidence !== undefined) next.evidence = Array.isArray(changes.evidence) ? changes.evidence.slice(0,30).map(x => rgsSuccessionText(x,300)) : [];
  if (changes.notes !== undefined) next.notes = rgsSuccessionText(changes.notes,1200);
  const timestamp = String(options.timestamp ?? S.t ?? 0);
  next.history = [...(Array.isArray(existing.history) ? existing.history : []), { eventId, timestamp, previous: { status: existing.status, disqualified: existing.disqualified === true, designated: existing.designated === true, priority: existing.priority ?? null }, next: { status: next.status, disqualified: next.disqualified === true, designated: next.designated === true, priority: next.priority ?? null }, reason: rgsSuccessionText(changes.reason,800) }].slice(-200);
  next.updatedAt = timestamp;
  r.inheritanceClaimsById[id] = next;
  r.eventJournal.push({ id: eventId, type: 'dynasty.inheritance.claim.updated', timestamp, actorCharacterId: String(options.actorCharacterId || ''), payload: { claimId: id, status: next.status, disqualified: next.disqualified, designated: next.designated, reason: rgsSuccessionText(changes.reason,800) }, visibility: 'private', processed: true });
  r.revision += 1;
  return { ok: true, claim: next, eventId, revision: r.revision };
}

// RGS R4.5 — succession policy evaluation is a separate, explainable layer.
// No result changes title ownership until an explicit ruling is recorded.
const RGS_SUCCESSION_OUTCOMES = Object.freeze(['eligible', 'ineligible', 'contested', 'unknown']);
const RGS_SUCCESSION_ASSESSMENT_OUTCOMES = Object.freeze(['provisional_successor', 'contested', 'unknown', 'no_claims', 'no_eligible_claimant']);
function rgsSuccessionText(value, max = 300) {
  return value === null || value === undefined || typeof value === 'object' ? '' : String(value).trim().slice(0, max);
}
function rgsNormalizeSuccessionRecords(S) {
  const r = rgsEnsureState(S);
  if (!r) return null;
  const titles = {};
  for (const [id, raw] of Object.entries(r.successionTitlesById || {})) {
    if (!raw || typeof raw !== 'object') continue;
    const houseId = rgsSuccessionText(raw.houseId, 180);
    const holder = raw.currentHolderCharacterId ? rgsResolveCharacterId(S, raw.currentHolderCharacterId) : { ok: true, id: '' };
    titles[id] = { ...raw, id: rgsSuccessionText(raw.id || id, 180), houseId,
      name: rgsSuccessionText(raw.name, 180), titleType: rgsSuccessionText(raw.titleType || 'title', 60),
      currentHolderCharacterId: holder.ok ? holder.id : rgsSuccessionText(raw.currentHolderCharacterId, 180),
      integrity: (!houseId || !r.housesById[houseId]) ? 'unresolved_house' : (!holder.ok ? 'unresolved_holder' : 'valid'),
      status: ['active', 'vacant', 'abolished', 'disputed'].includes(raw.status) ? raw.status : 'active',
      history: Array.isArray(raw.history) ? raw.history.slice(-200) : [] };
  }
  r.successionTitlesById = titles;
  const assessments = {};
  for (const [id, raw] of Object.entries(r.successionAssessmentsById || {})) {
    if (!raw || !Array.isArray(raw.candidates)) continue;
    const subject = rgsResolveCharacterId(S, raw.subjectCharacterId);
    if (!RGS_SUCCESSION_ASSESSMENT_OUTCOMES.includes(raw.outcome)) continue;
    const candidates = raw.candidates.map(item => {
      const claimant = rgsResolveCharacterId(S, item.claimantCharacterId);
      return { ...item, claimantCharacterId: claimant.ok ? claimant.id : rgsSuccessionText(item.claimantCharacterId, 180), integrity: claimant.ok ? 'valid' : 'unresolved_claimant' };
    });
    assessments[id] = { ...raw, id: rgsSuccessionText(raw.id || id, 180), subjectCharacterId: subject.ok ? subject.id : rgsSuccessionText(raw.subjectCharacterId, 180), integrity: subject.ok ? 'valid' : 'unresolved_subject', candidates };
  }
  r.successionAssessmentsById = assessments;
  const rulings = {};
  for (const [id, raw] of Object.entries(r.successionRulingsById || {})) {
    if (!raw || typeof raw !== 'object') continue;
    const successor = raw.successorCharacterId ? rgsResolveCharacterId(S, raw.successorCharacterId) : { ok: true, id: '' };
    rulings[id] = { ...raw, id: rgsSuccessionText(raw.id || id, 180), successorCharacterId: successor.ok ? successor.id : rgsSuccessionText(raw.successorCharacterId, 180), integrity: successor.ok ? 'valid' : 'unresolved_successor' };
  }
  r.successionRulingsById = rulings;
  return r;
}
function rgsUpsertSuccessionTitle(S, input = {}, options = {}) {
  const r = rgsEnsureState(S), id = rgsSuccessionText(input.id, 180), houseId = rgsSuccessionText(input.houseId, 180);
  const eventId=rgsSuccessionText(options.eventId||input.eventId,180);
  if(eventId&&r?.eventJournal?.some(event=>event.id===eventId))return {ok:true,duplicate:true,eventId,title:r.successionTitlesById[id]||null};
  if (!r || !id || !houseId || !r.housesById[houseId]) return { ok: false, reason: 'invalid_title_or_house' };
  const holder = input.currentHolderCharacterId ? rgsResolveCharacterId(S, input.currentHolderCharacterId) : { ok: true, id: '' };
  if (!holder.ok) return { ok: false, reason: 'invalid_title_holder' };
  const prior = r.successionTitlesById[id] || {};
  const title = { ...prior, id, houseId, name: rgsSuccessionText(input.name || prior.name, 180), titleType: rgsSuccessionText(input.titleType || prior.titleType || 'title', 60), currentHolderCharacterId: holder.id || prior.currentHolderCharacterId || '', status: ['active', 'vacant', 'abolished', 'disputed'].includes(input.status) ? input.status : (prior.status || 'active'), successionPolicy: input.successionPolicy && typeof input.successionPolicy === 'object' ? JSON.parse(JSON.stringify(input.successionPolicy)) : (prior.successionPolicy || null), history: Array.isArray(prior.history) ? prior.history : [], updatedAt: String(options.timestamp ?? S.t ?? 0) };
  if (!title.name) return { ok: false, reason: 'title_name_required' };
  r.successionTitlesById[id] = title;
  if(eventId)r.eventJournal.push({id:eventId,type:'dynasty.title.upserted',timestamp:String(options.timestamp??S.t??0),actorCharacterId:String(options.actorCharacterId||''),payload:{titleId:id,houseId,name:title.name},visibility:'private',processed:true});
  r.revision += 1;
  return { ok: true, title, eventId, revision: r.revision };
}
function rgsGetSuccessionRelationship(S, claimantId, subjectId) {
  if (claimantId === subjectId) return { relationshipClass: 'incumbent', generation: 0, parentageTypes: [] };
  const r = rgsEnsureState(S);
  const findPath = (startId, targetId) => {
    const queue = [{ id: startId, depth: 0, types: [], path: [startId] }];
    let bestDepth = Infinity, bestTypes = new Set(), examined = 0;
    while (queue.length && examined < 5000) {
      const node = queue.shift(); examined++;
      if (node.id === targetId) {
        if (node.depth < bestDepth) { bestDepth = node.depth; bestTypes = new Set(node.types); }
        else if (node.depth === bestDepth) node.types.forEach(type => bestTypes.add(type));
        continue;
      }
      if (node.depth >= 32 || node.depth >= bestDepth) continue;
      for (const edge of Object.values(r.parentageById)) {
        if (edge.status !== 'active' || edge.childCharacterId !== node.id || node.path.includes(edge.parentCharacterId)) continue;
        queue.push({ id: edge.parentCharacterId, depth: node.depth + 1, types: [...node.types, edge.type], path: [...node.path, edge.parentCharacterId] });
      }
    }
    return Number.isFinite(bestDepth) ? { depth: bestDepth, types: [...bestTypes] } : null;
  };
  const descendant = findPath(claimantId, subjectId);
  if (descendant) return { relationshipClass: descendant.depth === 1 ? 'child' : 'descendant', generation: descendant.depth, parentageTypes: [...new Set(descendant.types)].sort() };
  const ascendant = findPath(subjectId, claimantId);
  if (ascendant) return { relationshipClass: ascendant.depth === 1 ? 'parent' : 'ancestor', generation: ascendant.depth, parentageTypes: [...new Set(ascendant.types)].sort() };
  const claimantParents = new Set(Object.values(r.parentageById).filter(edge => edge.status === 'active' && edge.childCharacterId === claimantId).map(edge => edge.parentCharacterId));
  const shared = Object.values(r.parentageById).filter(edge => edge.status === 'active' && edge.childCharacterId === subjectId && claimantParents.has(edge.parentCharacterId));
  if (shared.length) return { relationshipClass: 'sibling', generation: 1, parentageTypes: [...new Set(shared.map(edge => edge.type))].sort() };
  const partner = Object.values(r.relationshipsById).some(edge => edge.status === 'active' && ['spouse', 'romantic'].includes(edge.type) && ((edge.fromCharacterId === claimantId && edge.toCharacterId === subjectId) || (edge.toCharacterId === claimantId && edge.fromCharacterId === subjectId)));
  if (partner) return { relationshipClass: 'partner', generation: 0, parentageTypes: [] };
  return { relationshipClass: 'other', generation: null, parentageTypes: [] };
}
function rgsSuccessionRuleMatches(rule, context, candidate) {
  const when = rule?.when && typeof rule.when === 'object' ? rule.when : {};
  if (Array.isArray(when.relationshipClassesAny) && when.relationshipClassesAny.length && !when.relationshipClassesAny.includes(candidate.relationship.relationshipClass)) return false;
  if (Array.isArray(when.parentageTypesAny) && when.parentageTypesAny.length && !when.parentageTypesAny.some(type => candidate.relationship.parentageTypes.includes(type))) return false;
  if (Array.isArray(when.claimBasisAny) && when.claimBasisAny.length && !when.claimBasisAny.includes(candidate.claim.basis)) return false;
  if (when.requireDesignated === true && !candidate.claim.designated) return false;
  if (when.requireLegitimacyStatusesAny && (!candidate.legitimacy || !when.requireLegitimacyStatusesAny.includes(candidate.legitimacy.status))) return false;
  if (when.excludeIfDisqualified === true && candidate.claim.disqualified) return false;
  if (when.houseId && when.houseId !== context.houseId) return false;
  if (when.titleId && when.titleId !== context.titleId) return false;
  return true;
}
function rgsAssessSuccession(S, input = {}, policy = {}, options = {}) {
  const r = rgsEnsureState(S), subject = rgsResolveCharacterId(S, input.subjectCharacterId);
  if (!r || !subject.ok) return { ok: false, reason: subject.reason || 'invalid_state' };
  const houseId = rgsSuccessionText(input.houseId, 180), titleId = rgsSuccessionText(input.titleId, 180);
  const house = r.housesById[houseId], title = titleId ? r.successionTitlesById[titleId] : null;
  if (!house || (titleId && (!title || title.houseId !== houseId))) return { ok: false, reason: 'house_or_title_not_found' };
  const activePolicy = policy && Object.keys(policy).length ? policy : (title?.successionPolicy || house.successionPolicy || {});
  const claims = Object.values(r.inheritanceClaimsById).filter(claim => claim.subjectCharacterId === subject.id && claim.houseId === houseId && (!titleId || claim.titleId === titleId) && !['rejected', 'withdrawn'].includes(claim.status));
  const rules = Array.isArray(activePolicy.successionRules) ? activePolicy.successionRules.slice().sort((a,b) => (Number(b?.priority)||0)-(Number(a?.priority)||0) || String(a?.id||'').localeCompare(String(b?.id||''))) : [];
  const candidates = claims.map(claim => {
    const relationship = rgsGetSuccessionRelationship(S, claim.claimantCharacterId, subject.id);
    const legitimacy = typeof rgsGetLatestLegitimacyAssessment === 'function' ? rgsGetLatestLegitimacyAssessment(S, claim.claimantCharacterId, { jurisdiction: input.jurisdiction || '', houseId }) : null;
    const candidate = { claim, relationship, legitimacy };
    let matched = null, outcome = 'unknown', reasons = [];
    if (claim.disqualified) { outcome = 'ineligible'; reasons.push('The claim is explicitly marked disqualified.'); }
    else if (claim.status === 'contested') { outcome = 'contested'; reasons.push('The inheritance claim is contested and requires adjudication.'); }
    else {
      matched = rules.find(rule => rule && ['eligible','ineligible','contested','unknown'].includes(rule.outcome) && rgsSuccessionRuleMatches(rule, { houseId, titleId }, candidate));
      if (matched) { outcome = matched.outcome; reasons = Array.isArray(matched.reasons) && matched.reasons.length ? matched.reasons.map(x => rgsSuccessionText(x,500)) : [`Matched succession rule ${matched.id || '(unnamed)'}.`]; }
      else reasons.push('No applicable succession rule; eligibility remains unknown.');
    }
    const precedence = claim.priority !== null && claim.priority !== undefined && Number.isFinite(Number(claim.priority)) ? Number(claim.priority) : (matched?.successionRank !== null && matched?.successionRank !== undefined && Number.isFinite(Number(matched.successionRank)) ? Number(matched.successionRank) : 0);
    return { claimId: claim.id, claimantCharacterId: claim.claimantCharacterId, claimStatus: claim.status, basis: claim.basis, relationship, legitimacy: legitimacy ? { id: legitimacy.id, status: legitimacy.status, policy: legitimacy.policy } : null, outcome, matchedRuleId: matched?.id || '', rulePriority: matched ? Number(matched.priority)||0 : null, precedence, reasons };
  });
  const eligible = candidates.filter(item => item.outcome === 'eligible').sort((a,b) => (b.precedence ?? 0)-(a.precedence ?? 0) || a.claimantCharacterId.localeCompare(b.claimantCharacterId));
  const topPrecedence = eligible.length ? eligible[0].precedence : null;
  const top = eligible.filter(item => item.precedence === topPrecedence);
  let outcome = 'no_claims', provisionalSuccessorCharacterId = '';
  if (candidates.length) {
    if (candidates.some(item => item.outcome === 'contested')) outcome = 'contested';
    else if (candidates.some(item => item.outcome === 'unknown')) outcome = 'unknown';
    else if (top.length === 1) { outcome = 'provisional_successor'; provisionalSuccessorCharacterId = top[0].claimantCharacterId; }
    else if (top.length > 1) outcome = 'contested';
    else outcome = 'no_eligible_claimant';
  }
  const id = rgsSuccessionText(input.id || `rgs_succession_${rgsCreateEventId()}`, 180), eventId = rgsSuccessionText(options.eventId || input.eventId || `evt_${id}`, 180);
  if (r.eventJournal.some(event => event.id === eventId)) return { ok: true, duplicate: true, eventId, assessment: r.successionAssessmentsById[id] || null };
  if (r.successionAssessmentsById[id]) return { ok: false, reason: 'succession_assessment_id_conflict' };
  const assessment = { id, houseId, titleId, subjectCharacterId: subject.id, outcome, provisionalSuccessorCharacterId,
    policy: { id: rgsSuccessionText(activePolicy.id,180), version: rgsSuccessionText(activePolicy.version,80) },
    context: { jurisdiction: rgsSuccessionText(input.jurisdiction,180), cultureId: rgsSuccessionText(input.cultureId,180), assessedAt: String(input.assessedAt ?? S.t ?? 0) },
    candidates, createdAt: String(options.timestamp ?? S.t ?? 0), originEventId: eventId };
  r.successionAssessmentsById[id] = assessment;
  r.eventJournal.push({ id: eventId, type: 'dynasty.succession.assessed', timestamp: assessment.createdAt, actorCharacterId: String(options.actorCharacterId || ''), payload: { assessmentId: id, houseId, titleId, subjectCharacterId: subject.id, outcome, provisionalSuccessorCharacterId }, visibility: 'private', processed: true });
  r.revision += 1;
  return { ok: true, assessment, eventId, revision: r.revision };
}
function rgsRecordSuccessionRuling(S, input = {}, options = {}) {
  const r = rgsEnsureState(S), id = rgsSuccessionText(input.id,180), assessment = r?.successionAssessmentsById?.[input.assessmentId];
  if (!r || !id || !assessment) return { ok: false, reason: 'succession_assessment_not_found' };
  if (r.successionRulingsById[id]) return { ok: false, reason: 'succession_ruling_id_conflict' };
  const title = assessment.titleId ? r.successionTitlesById[assessment.titleId] : null;
  if (assessment.titleId && !title) return { ok: false, reason: 'succession_title_not_found' };
  const successor = input.successorCharacterId ? rgsResolveCharacterId(S, input.successorCharacterId) : { ok: true, id: '' };
  if (!successor.ok) return { ok: false, reason: 'invalid_successor' };
  if (successor.id && !assessment.candidates.some(candidate => candidate.claimantCharacterId === successor.id)) return { ok: false, reason: 'successor_has_no_assessed_claim' };
  const eventId = rgsSuccessionText(options.eventId || input.eventId || `evt_succession_ruling_${id}`,180);
  if (r.eventJournal.some(event => event.id === eventId)) return { ok: true, duplicate: true, eventId, ruling: r.successionRulingsById[id] || null };
  const ruling = { id, assessmentId: assessment.id, houseId: assessment.houseId, titleId: assessment.titleId, subjectCharacterId: assessment.subjectCharacterId,
    successorCharacterId: successor.id, decision: rgsSuccessionText(input.decision || (successor.id ? 'appointed' : 'vacant'),80), authority: rgsSuccessionText(input.authority,240), reason: rgsSuccessionText(input.reason,1000), evidence: Array.isArray(input.evidence) ? input.evidence.slice(0,30).map(x => rgsSuccessionText(x,300)) : [], effectiveAt: String(input.effectiveAt ?? S.t ?? 0), createdAt: String(options.timestamp ?? S.t ?? 0), originEventId: eventId };
  if (title) {
    title.history.push({ previousHolderCharacterId: title.currentHolderCharacterId || '', successorCharacterId: successor.id, effectiveAt: ruling.effectiveAt, rulingId: id });
    title.currentHolderCharacterId = successor.id; title.status = successor.id ? 'active' : 'vacant';
  }
  r.successionRulingsById[id] = ruling;
  r.eventJournal.push({ id: eventId, type: 'dynasty.succession.ruled', timestamp: ruling.createdAt, actorCharacterId: String(options.actorCharacterId || ''), payload: { rulingId: id, assessmentId: assessment.id, titleId: assessment.titleId, successorCharacterId: successor.id, decision: ruling.decision }, visibility: 'public', processed: true });
  r.revision += 1;
  return { ok: true, ruling, title, eventId, revision: r.revision };
}
