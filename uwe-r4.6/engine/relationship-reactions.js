// RGS R6.1-R6.3 — knowledge-gated NPC reaction intents and bounded hybrid simulation.
// Reactions are intentions only: they never mutate canonical relationship/genealogy facts.
const RGS_REACTION_STATES = Object.freeze(['queued', 'considered', 'dismissed', 'acted', 'expired']);
const RGS_REACTION_KNOWLEDGE_STATES = Object.freeze(['known', 'believed', 'suspected', 'disputed']);

function rgsRegisterReactionRule(S, input = {}) {
  const r = rgsEnsureState(S);
  if (!r || !input.id || !input.eventTypes?.length || !input.reactionType) return { ok: false, reason: 'invalid_reaction_rule' };
  const id = String(input.id).trim().slice(0, 180);
  const character = input.characterId ? rgsResolveCharacterId(S, input.characterId) : { ok: true, id: '*' };
  if (!character.ok) return { ok: false, reason: 'invalid_rule_character' };
  const rule = {
    id, characterId: character.id,
    eventTypes: [...new Set(input.eventTypes.map(x => String(x).slice(0, 80)))].slice(0, 40),
    reactionType: String(input.reactionType).slice(0, 80),
    factId: String(input.factId || '').slice(0, 180),
    priority: Math.max(0, Math.min(1000, Math.floor(Number(input.priority) || 0))),
    requiredKnowledgeStates: (Array.isArray(input.requiredKnowledgeStates) ? input.requiredKnowledgeStates : ['known', 'believed', 'suspected']).filter(x => RGS_REACTION_KNOWLEDGE_STATES.includes(x)),
    minConfidence: Math.max(0, Math.min(100, Number(input.minConfidence ?? 0) || 0)),
    enabled: input.enabled !== false,
    cooldown: Math.max(0, Math.floor(Number(input.cooldown) || 0)),
    profileWeights: input.profileWeights && typeof input.profileWeights === 'object' ? { traits: { ...(input.profileWeights.traits || {}) }, motivations: { ...(input.profileWeights.motivations || {}) }, temperaments: { ...(input.profileWeights.temperaments || {}) } } : { traits: {}, motivations: {}, temperaments: {} },
    minProfileFit: Math.max(-100, Math.min(100, Number(input.minProfileFit ?? -100) || 0)),
    createdAt: String(input.createdAt ?? S.t ?? 0).slice(0, 100)
  };
  if (!rule.requiredKnowledgeStates.length) return { ok: false, reason: 'knowledge_state_required' };
  const prior = r.reactionRulesById[id];
  if (prior && JSON.stringify(prior) === JSON.stringify(rule)) return { ok: true, duplicate: true, rule: prior };
  r.reactionRulesById[id] = rule; r.revision += 1;
  return { ok: true, rule, revision: r.revision };
}

function rgsReactionProfileToken(value) {
  if (value && typeof value === 'object') return String(value.id || value.name || '').trim().toLowerCase();
  return String(value || '').trim().toLowerCase();
}
function rgsGetCharacterReactionProfile(S, characterId) {
  const dossier = S?.npcRecords?.[characterId];
  if (dossier?.characterProfile && typeof dossier.characterProfile === 'object') return dossier.characterProfile;
  const party = [...(Array.isArray(S?.party?.playerControlled) ? S.party.playerControlled : []), ...(Array.isArray(S?.party?.companions) ? S.party.companions : [])];
  const member = party.find(x => x?.id === characterId || x?.entityId === characterId);
  return member || null;
}
function rgsScoreReactionProfile(S, characterId, rule) {
  const profile = rgsGetCharacterReactionProfile(S, characterId);
  if (!profile) return { score: 0, matched: { traits: [], motivations: [], temperaments: [] }, profileAvailable: false };
  const personality = profile.personality && typeof profile.personality === 'object' ? profile.personality : {};
  const tokens = {
    traits: (Array.isArray(personality.traits) ? personality.traits : []).map(rgsReactionProfileToken).filter(Boolean),
    motivations: (Array.isArray(profile.motivations) ? profile.motivations : []).map(rgsReactionProfileToken).filter(Boolean),
    temperaments: [rgsReactionProfileToken(personality.temperament || profile.temperament)].filter(Boolean)
  };
  const matched = { traits: [], motivations: [], temperaments: [] };
  let score = 0;
  for (const category of Object.keys(tokens)) for (const token of tokens[category]) {
    const weights = rule.profileWeights?.[category] || {};
    const key = Object.keys(weights).find(x => x.toLowerCase() === token);
    if (key) { score += Math.max(-50, Math.min(50, Number(weights[key]) || 0)); matched[category].push(key); }
  }
  return { score: Math.max(-100, Math.min(100, score)), matched, profileAvailable: true };
}

function rgsGetReactionKnowledge(S, characterId, event, rule, input = {}) {
  const factId = String(input.factId || rule.factId || event.payload?.factId || '');
  if (!factId) return { ok: false, reason: 'event_fact_reference_missing' };
  const knowledge = rgsGetKnowledge(S, characterId, factId);
  if (!knowledge) return { ok: false, reason: 'character_unaware' };
  if (!rule.requiredKnowledgeStates.includes(knowledge.state)) return { ok: false, reason: 'knowledge_state_not_eligible' };
  if (Number(knowledge.confidence || 0) < rule.minConfidence) return { ok: false, reason: 'knowledge_confidence_too_low' };
  return { ok: true, knowledge, factId };
}

function rgsEvaluateReactionEvent(S, input = {}, options = {}) {
  const r = rgsEnsureState(S), eventId = String(input.eventId || '').trim();
  const event = r?.eventJournal?.find(item => item.id === eventId);
  if (!event) return { ok: false, reason: 'event_not_found' };
  const candidatesRaw = input.characterIds || [...(event.payload?.participantCharacterIds || []), ...(event.payload?.witnessedCharacterIds || [])];
  if (!Array.isArray(candidatesRaw) || !candidatesRaw.length) return { ok: true, reactions: [], skipped: [{ reason: 'no_explicit_candidates' }] };
  const candidates = [];
  for (const raw of candidatesRaw) { const x = rgsResolveCharacterId(S, raw); if (x.ok && !candidates.includes(x.id)) candidates.push(x.id); }
  const rules = Object.values(r.reactionRulesById).filter(rule => rule.enabled && rule.eventTypes.includes(event.type)).sort((a,b) => b.priority-a.priority || a.id.localeCompare(b.id));
  const created = [], skipped = [];
  const maxCreated = Math.max(1, Math.min(1000, Math.floor(Number(input.maxReactions) || 1000)));
  for (const characterId of candidates) for (const rule of rules) {
    if (created.length >= maxCreated) break;
    if (rule.characterId !== '*' && rule.characterId !== characterId) continue;
    if (rule.cooldown > 0) {
      const last = Object.values(r.reactionsById).filter(x => x.characterId === characterId && x.ruleId === rule.id && x.status === 'acted').sort((a,b) => (b.executedCycle || 0) - (a.executedCycle || 0))[0];
      if (last && r.socialSimulation.cycles - Number(last.executedCycle || 0) < rule.cooldown) { skipped.push({ characterId, ruleId: rule.id, reason: 'rule_cooldown_active' }); continue; }
    }
    const id = `rgs_reaction:${event.id}:${characterId}:${rule.id}`;
    if (r.reactionsById[id]) continue;
    const gate = rgsGetReactionKnowledge(S, characterId, event, rule, input);
    if (!gate.ok) { skipped.push({ characterId, ruleId: rule.id, reason: gate.reason }); continue; }
    const profileFit = rgsScoreReactionProfile(S, characterId, rule);
    if (profileFit.score < rule.minProfileFit) { skipped.push({ characterId, ruleId: rule.id, reason: 'profile_fit_below_threshold', profileFit: profileFit.score }); continue; }
    const reaction = { id, sourceEventId: event.id, characterId, ruleId: rule.id, reactionType: rule.reactionType, priority: rule.priority, profileFit: profileFit.score, profileMatches: profileFit.matched, profileAvailable: profileFit.profileAvailable, decisionScore: rule.priority + profileFit.score, knowledgeFactId: gate.factId, knowledgeState: gate.knowledge.state, knowledgeConfidence: gate.knowledge.confidence, status: 'queued', createdAt: String(options.timestamp ?? S.t ?? event.timestamp).slice(0,100), expiresAt: String(input.expiresAt || '').slice(0,100), intent: input.intent && typeof input.intent === 'object' ? { ...input.intent } : {} };
    r.reactionsById[id] = reaction; created.push(reaction);
  }
  if (created.length) r.revision += 1;
  return { ok: true, reactions: created, skipped, revision: r.revision };
}

function rgsCanCharacterSeeSocialSource(S, viewerCharacterId, sourceEventId) {
  const viewer = rgsResolveCharacterId(S, viewerCharacterId);
  if (!viewer.ok || !sourceEventId) return false;
  const r = rgsEnsureState(S);
  let event = (r.eventJournal || []).find(item => item.id === sourceEventId);
  if (!event && String(sourceEventId).startsWith('reaction:')) {
    const reaction = r.reactionsById?.[String(sourceEventId).slice('reaction:'.length)];
    event = reaction && (r.eventJournal || []).find(item => item.id === reaction.sourceEventId);
  }
  if (!event) return false;
  if (event.visibility === 'public') return true;
  const payload = event.payload || {};
  const involved = event.actorCharacterId === viewer.id ||
    ['characterId','subjectCharacterId','ownerCharacterId','fromCharacterId','toCharacterId','parentCharacterId','childCharacterId'].some(key => payload[key] === viewer.id) ||
    ['characterIds','participantCharacterIds','witnessedCharacterIds','recipientCharacterIds'].some(key => Array.isArray(payload[key]) && payload[key].includes(viewer.id));
  if (event.visibility === 'private' && involved) return true;
  const factId = payload.factId || payload.relationshipFactId || payload.parentageFactId ||
    (payload.relationshipId ? `relationship:${payload.relationshipId}` : '') ||
    (payload.parentageId ? `parentage:${payload.parentageId}` : '');
  return [factId,event.id,`event:${event.id}`].filter(Boolean).some(id => {
    const knowledge = rgsGetKnowledge(S, viewer.id, id);
    return !!knowledge && ['known','believed','suspected'].includes(knowledge.state);
  });
}
function rgsListReactions(S, filters = {}) {
  const r = rgsEnsureState(S); if (!r) return [];
  return Object.values(r.reactionsById).filter(x =>
    (!filters.characterId || x.characterId === filters.characterId) &&
    (!filters.status || x.status === filters.status) &&
    (!filters.sourceEventId || x.sourceEventId === filters.sourceEventId) &&
    (!filters.viewerCharacterId || rgsCanCharacterSeeSocialSource(S, filters.viewerCharacterId, x.sourceEventId))
  ).sort((a,b) => (b.decisionScore ?? b.priority)-(a.decisionScore ?? a.priority) || String(a.createdAt || '').localeCompare(String(b.createdAt || '')));
}

function rgsUpdateReactionStatus(S, reactionId, status, options = {}) {
  const r = rgsEnsureState(S), item = r?.reactionsById?.[String(reactionId || '')];
  if (!item) return { ok: false, reason: 'reaction_not_found' };
  if (!RGS_REACTION_STATES.includes(status)) return { ok: false, reason: 'invalid_reaction_status' };
  if (item.status === status) return { ok: true, duplicate: true, reaction: item };
  item.status = status; item.updatedAt = String(options.timestamp ?? S.t ?? 0).slice(0,100);
  if (options.outcome) item.outcome = String(options.outcome).slice(0,800);
  r.revision += 1;
  return { ok: true, reaction: item, revision: r.revision };
}

// R6.3: bounded event-driven processing plus optional explicit scheduled evaluations.
// Cursor advances over journal entries; maxEvents and maxReactions bound each call.
function rgsRunSocialSimulationCycle(S, options = {}) {
  const r = rgsEnsureState(S); if (!r) return { ok: false, reason: 'invalid_state' };
  const maxEvents = Math.max(1, Math.min(500, Math.floor(Number(options.maxEvents) || 40)));
  const maxReactions = Math.max(1, Math.min(1000, Math.floor(Number(options.maxReactions) || 100)));
  const start = Math.min(r.socialSimulation.eventCursor, r.eventJournal.length);
  const end = Math.min(r.eventJournal.length, start + maxEvents);
  const created = [], skipped = [];
  let processedThrough = start;
  for (let i = start; i < end && created.length < maxReactions; i++) {
    const event = r.eventJournal[i];
    const candidates = options.characterIdsByEvent?.[event.id] || [...(event.payload?.participantCharacterIds || []), ...(event.payload?.witnessedCharacterIds || [])];
    const result = rgsEvaluateReactionEvent(S, { eventId: event.id, characterIds: candidates, maxReactions: maxReactions-created.length }, { timestamp: options.timestamp });
    if (result.ok) { created.push(...result.reactions); skipped.push(...result.skipped); }
    if (event.type === 'relationship.npc_reaction.executed') { const cascade = rgsApplySocialCascadeForEvent(S, event, { maxObservers: options.maxCascadeObservers, timestamp: options.timestamp }); if (cascade.ok) skipped.push(...cascade.skipped); }
    // If the cap was reached, retry this event next cycle so remaining candidates/rules are not lost.
    if (created.length >= maxReactions) { processedThrough = i; break; }
    processedThrough = i + 1;
  }
  r.socialSimulation.eventCursor = processedThrough;
  r.socialSimulation.lastCycleAt = String(options.timestamp ?? S.t ?? 0).slice(0,100);
  r.socialSimulation.cycles += 1;
  // Scheduled checks are opt-in and bounded; they still require existing character knowledge.
  const scheduled = Array.isArray(options.scheduledEvaluations) ? options.scheduledEvaluations.slice(0, Math.max(0, maxReactions-created.length)) : [];
  for (const item of scheduled) {
    const result = rgsEvaluateReactionEvent(S, { ...item, maxReactions: maxReactions-created.length }, { timestamp: options.timestamp });
    if (result.ok) { created.push(...result.reactions.slice(0, maxReactions-created.length)); skipped.push(...result.skipped); }
  }
  return { ok: true, processedEvents: processedThrough-start, cursor: r.socialSimulation.eventCursor, reactionsCreated: created.length, reactions: created, skipped, cycles: r.socialSimulation.cycles };
}


// R6.8 — social cascades require explicit knowledge of the reaction itself.
function rgsRegisterSocialCascadeRule(S, input = {}) {
  const r = rgsEnsureState(S);
  if (!r || !input.id || !Array.isArray(input.eventTypes) || !input.eventTypes.length) return { ok: false, reason: 'invalid_cascade_rule' };
  const dimensions = ['affectionDelta', 'trustDelta', 'respectDelta', 'resentmentDelta', 'fearDelta'];
  const effects = {};
  for (const key of dimensions) if (Number(input.effects?.[key])) effects[key] = Math.max(-20, Math.min(20, Number(input.effects[key])));
  if (!Object.keys(effects).length) return { ok: false, reason: 'cascade_effect_required' };
  const rule = { id: String(input.id).slice(0, 180), eventTypes: [...new Set(input.eventTypes.map(x => String(x).slice(0, 80)))].slice(0, 20), requiredKnowledgeStates: (Array.isArray(input.requiredKnowledgeStates) ? input.requiredKnowledgeStates : ['known']).filter(x => RGS_REACTION_KNOWLEDGE_STATES.includes(x)), minConfidence: Math.max(0, Math.min(100, Number(input.minConfidence) || 0)), effects, enabled: input.enabled !== false };
  if (!rule.requiredKnowledgeStates.length) return { ok: false, reason: 'cascade_knowledge_state_required' };
  r.socialCascadeRulesById ||= {}; r.socialCascadeRulesById[rule.id] = rule; r.revision += 1;
  return { ok: true, rule, revision: r.revision };
}
function rgsApplySocialCascadeForEvent(S, event, options = {}) {
  const r = rgsEnsureState(S);
  if (!r || !event || event.type !== 'relationship.npc_reaction.executed') return { ok: true, cascades: [], skipped: [] };
  const reaction = r.reactionsById?.[event.payload?.reactionId];
  if (!reaction) return { ok: false, reason: 'reaction_record_missing' };
  const factId = String(event.payload?.reactionFactId || `reaction:${reaction.id}`);
  const linked = typeof rgsListRelationships === 'function' ? rgsListRelationships(S, { characterId: reaction.characterId, status: 'active', includeSecret: false }) : [];
  const observers = new Set([...(Array.isArray(options.observerCharacterIds) ? options.observerCharacterIds : []), ...linked.map(edge => edge.fromCharacterId === reaction.characterId ? edge.toCharacterId : edge.fromCharacterId)]);
  const rules = Object.values(r.socialCascadeRulesById || {}).filter(rule => rule.enabled && rule.eventTypes.includes(event.type));
  const cascades = [], skipped = [];
  const cap = Math.max(1, Math.min(100, Math.floor(Number(options.maxObservers) || 30)));
  for (const observerId of [...observers].slice(0, cap)) {
    if (observerId === reaction.characterId) continue;
    const knowledge = rgsGetKnowledge(S, observerId, factId);
    if (!knowledge) { skipped.push({ observerId, reason: 'observer_unaware_of_reaction' }); continue; }
    for (const rule of rules) {
      if (!rule.requiredKnowledgeStates.includes(knowledge.state) || Number(knowledge.confidence || 0) < rule.minConfidence) { skipped.push({ observerId, ruleId: rule.id, reason: 'observer_knowledge_ineligible' }); continue; }
      const result = rgsApplySocialEffects(S, { fromCharacterId: observerId, toCharacterId: reaction.characterId, sourceEventId: `cascade:${event.id}:${rule.id}`, effects: rule.effects }, { timestamp: options.timestamp ?? event.timestamp });
      if (result.ok) cascades.push({ observerId, ruleId: rule.id, result });
      else skipped.push({ observerId, ruleId: rule.id, reason: result.reason });
    }
  }
  return { ok: true, cascades, skipped };
}

// R6.4 — execute an NPC intent only through a caller-supplied domain validator.
function rgsEnsureSocialDevelopmentState(S) {
  const r = rgsEnsureState(S);
  for (const key of ['emotionalStateByCharacterId','emotionalEffectJournal','socialDynamicsById','socialEffectJournal']) {
    if (!r[key] || typeof r[key] !== 'object' || Array.isArray(r[key])) r[key] = {};
  }
  return r;
}
function rgsIsPlayerControlledCharacter(S, characterId) {
  if (characterId === 'character:protagonist' || characterId === 'player' || characterId === 'protagonist') return true;
  return (Array.isArray(S?.party?.playerControlled) ? S.party.playerControlled : []).some(x => x?.id === characterId || x?.entityId === characterId);
}
function rgsExecuteReaction(S, reactionId, options = {}) {
  const r = rgsEnsureSocialDevelopmentState(S), reaction = r?.reactionsById?.[String(reactionId || '')];
  if (!reaction) return { ok: false, reason: 'reaction_not_found' };
  if (reaction.status !== 'queued' && reaction.status !== 'considered') return { ok: false, reason: 'reaction_not_executable' };
  if (rgsIsPlayerControlledCharacter(S, reaction.characterId)) return { ok: false, reason: 'player_controlled_actor' };
  const event = r.eventJournal.find(x => x.id === reaction.sourceEventId);
  if (!event) return { ok: false, reason: 'source_event_missing' };
  const knowledge = rgsGetKnowledge(S, reaction.characterId, reaction.knowledgeFactId), rule = r.reactionRulesById[reaction.ruleId];
  if (!knowledge || !rule || !rule.requiredKnowledgeStates.includes(knowledge.state) || Number(knowledge.confidence || 0) < rule.minConfidence) return { ok: false, reason: 'reaction_knowledge_no_longer_valid' };
  if (reaction.expiresAt && options.now !== undefined && Number.isFinite(Number(reaction.expiresAt)) && Number(options.now) > Number(reaction.expiresAt)) {
    rgsUpdateReactionStatus(S, reaction.id, 'expired', { timestamp: options.timestamp });
    return { ok: false, reason: 'reaction_expired' };
  }
  if (typeof options.executeAction !== 'function') return { ok: false, reason: 'validated_action_executor_required' };
  const proposal = Object.freeze({ reactionId: reaction.id, characterId: reaction.characterId, reactionType: reaction.reactionType, intent: Object.freeze({ ...(reaction.intent || {}) }), sourceEventId: reaction.sourceEventId, knowledge: Object.freeze({ factId: reaction.knowledgeFactId, state: knowledge.state, confidence: knowledge.confidence }) });
  let outcome;
  try { outcome = options.executeAction(proposal); } catch (error) { return { ok: false, reason: 'action_executor_failed', error: String(error?.message || error).slice(0, 300) }; }
  if (!outcome || outcome.ok !== true) return { ok: false, reason: 'action_rejected', outcome: outcome || null };
  const validation = rgsValidateReactionConsequenceInput(S, reaction, outcome);
  if (!validation.ok) return { ok: false, reason: 'invalid_reaction_consequences', details: validation };
  const timestamp = String(options.timestamp ?? S.t ?? 0).slice(0, 100);
  reaction.status = 'acted'; reaction.executedAt = timestamp; reaction.executedCycle = r.socialSimulation.cycles;
  reaction.actionEventId = String(outcome.eventId || '').slice(0, 180);
  reaction.outcome = String(outcome.summary || 'Validated NPC action executed.').slice(0, 800);
  r.revision += 1;
  const eventResult = rgsAppendDomainEvent(S, { id: options.eventId || `rgs_reaction_executed:${reaction.id}`, type: 'relationship.npc_reaction.executed', timestamp, actorCharacterId: reaction.characterId, payload: { reactionId: reaction.id, sourceEventId: reaction.sourceEventId, reactionType: reaction.reactionType, actionEventId: reaction.actionEventId, reactionFactId: `reaction:${reaction.id}` }, visibility: 'private' });
  if (!eventResult.ok) return { ok: false, reason: 'reaction_execution_event_failed', reaction };
  const consequences = (outcome.emotionalEffects || outcome.socialEffects) ? rgsApplyReactionConsequences(S, reaction.id, outcome, { timestamp }) : { ok: true, skipped: true };
  if (!consequences.ok) return { ok: false, reason: 'reaction_consequences_failed_after_execution', reaction, event: eventResult.event, outcome, consequences };
  return { ok: true, reaction, event: eventResult.event, outcome, consequences };
}

const RGS_EMOTION_DIMENSIONS = Object.freeze(['stress','anger','fear','grief','joy','hope']);
const RGS_SOCIAL_DIMENSIONS = Object.freeze(['affectionDelta','trustDelta','respectDelta','resentmentDelta','fearDelta']);
function rgsClampSocialValue(value) { return Math.max(0, Math.min(100, Number(value) || 0)); }
function rgsApplyEmotionalEffects(S, input = {}, options = {}) {
  const r = rgsEnsureSocialDevelopmentState(S), owner = rgsResolveCharacterId(S, input.characterId);
  if (!owner.ok) return { ok: false, reason: 'invalid_character' };
  const sourceEventId = String(input.sourceEventId || options.eventId || '').slice(0,180);
  if (!sourceEventId) return { ok: false, reason: 'source_event_required' };
  const id = `${owner.id}|${sourceEventId}`;
  if (r.emotionalEffectJournal[id]) return { ok: true, duplicate: true, state: r.emotionalStateByCharacterId[owner.id] || null };
  const effects = input.effects && typeof input.effects === 'object' ? input.effects : {}, clean = {};
  for (const [key, raw] of Object.entries(effects)) if (RGS_EMOTION_DIMENSIONS.includes(key)) {
    const delta = Math.max(-25, Math.min(25, Number(raw) || 0)); if (delta) clean[key] = delta;
  }
  if (!Object.keys(clean).length) return { ok: false, reason: 'valid_emotional_effect_required' };
  const state = r.emotionalStateByCharacterId[owner.id] || { characterId: owner.id, stress:0, anger:0, fear:0, grief:0, joy:0, hope:0, updatedAt:'' };
  for (const [key,delta] of Object.entries(clean)) state[key] = rgsClampSocialValue(state[key] + delta);
  state.updatedAt = String(options.timestamp ?? S.t ?? 0).slice(0,100);
  r.emotionalStateByCharacterId[owner.id] = state;
  r.emotionalEffectJournal[id] = { id, characterId:owner.id, sourceEventId, effects:clean, timestamp:state.updatedAt };
  r.revision += 1;
  return { ok:true, state, effects:clean, revision:r.revision };
}
function rgsGetEmotionalState(S, characterId, options = {}) {
  const owner = rgsResolveCharacterId(S, characterId);
  if (!owner.ok) return null;
  const r = rgsEnsureSocialDevelopmentState(S);
  if (!options.viewerCharacterId) return r.emotionalStateByCharacterId[owner.id] || null;
  const history = Object.values(r.emotionalEffectJournal || {}).filter(item =>
    item.characterId === owner.id && rgsCanCharacterSeeSocialSource(S, options.viewerCharacterId, item.sourceEventId)
  ).sort((a,b) => String(a.timestamp || '').localeCompare(String(b.timestamp || '')));
  if (!history.length) return null;
  const state = { characterId:owner.id, stress:0, anger:0, fear:0, grief:0, joy:0, hope:0, updatedAt:'' };
  for (const item of history) {
    for (const [key,delta] of Object.entries(item.effects || {})) if (RGS_EMOTION_DIMENSIONS.includes(key)) state[key] = rgsClampSocialValue(state[key] + (Number(delta) || 0));
    state.updatedAt = String(item.timestamp || state.updatedAt);
  }
  return state;
}
function rgsApplySocialEffects(S, input = {}, options = {}) {
  const r = rgsEnsureSocialDevelopmentState(S), from = rgsResolveCharacterId(S,input.fromCharacterId), to = rgsResolveCharacterId(S,input.toCharacterId);
  if (!from.ok || !to.ok || from.id === to.id) return { ok:false, reason:'invalid_social_pair' };
  const sourceEventId = String(input.sourceEventId || options.eventId || '').slice(0,180);
  if (!sourceEventId) return { ok:false, reason:'source_event_required' };
  const pairId = `${from.id}|${to.id}`, journalId = `${pairId}|${sourceEventId}`;
  if (r.socialEffectJournal[journalId]) return { ok:true, duplicate:true, dynamics:r.socialDynamicsById[pairId] };
  const effects = input.effects && typeof input.effects === 'object' ? input.effects : {}, clean = {};
  for (const [key,raw] of Object.entries(effects)) if (RGS_SOCIAL_DIMENSIONS.includes(key)) {
    const delta = Math.max(-20,Math.min(20,Number(raw)||0)); if (delta) clean[key] = delta;
  }
  if (!Object.keys(clean).length) return { ok:false, reason:'valid_social_effect_required' };
  const dynamics = r.socialDynamicsById[pairId] || { id:pairId,fromCharacterId:from.id,toCharacterId:to.id,affectionDelta:0,trustDelta:0,respectDelta:0,resentmentDelta:0,fearDelta:0,updatedAt:'' };
  for (const [key,delta] of Object.entries(clean)) dynamics[key] = Math.max(-100,Math.min(100,Number(dynamics[key])+delta||delta));
  dynamics.updatedAt = String(options.timestamp ?? S.t ?? 0).slice(0,100);
  r.socialDynamicsById[pairId] = dynamics;
  r.socialEffectJournal[journalId] = { id:journalId,sourceEventId,fromCharacterId:from.id,toCharacterId:to.id,effects:clean,timestamp:dynamics.updatedAt };
  r.revision += 1;
  return { ok:true,dynamics,effects:clean,revision:r.revision };
}
function rgsGetSocialDynamics(S, fromCharacterId, toCharacterId, options = {}) {
  const from = rgsResolveCharacterId(S,fromCharacterId), to = rgsResolveCharacterId(S,toCharacterId);
  if (!from.ok || !to.ok) return null;
  const r = rgsEnsureSocialDevelopmentState(S), pairId = `${from.id}|${to.id}`;
  if (!options.viewerCharacterId) return r.socialDynamicsById[pairId] || null;
  const history = Object.values(r.socialEffectJournal || {}).filter(item =>
    item.fromCharacterId === from.id && item.toCharacterId === to.id &&
    rgsCanCharacterSeeSocialSource(S, options.viewerCharacterId, item.sourceEventId)
  ).sort((a,b) => String(a.timestamp || '').localeCompare(String(b.timestamp || '')));
  if (!history.length) return null;
  const dynamics = { id:pairId, fromCharacterId:from.id, toCharacterId:to.id, affectionDelta:0, trustDelta:0, respectDelta:0, resentmentDelta:0, fearDelta:0, updatedAt:'' };
  for (const item of history) {
    for (const [key,delta] of Object.entries(item.effects || {})) if (RGS_SOCIAL_DIMENSIONS.includes(key)) dynamics[key] = Math.max(-100,Math.min(100,dynamics[key] + (Number(delta) || 0)));
    dynamics.updatedAt = String(item.timestamp || dynamics.updatedAt);
  }
  return dynamics;
}
function rgsValidateReactionConsequenceInput(S, reaction, outcome = {}) {
  if (outcome.emotionalEffects && !Object.entries(outcome.emotionalEffects).some(([key,value]) => RGS_EMOTION_DIMENSIONS.includes(key) && Number(value)!==0)) return {ok:false,reason:'valid_emotional_effect_required'};
  for (const effect of (Array.isArray(outcome.socialEffects)?outcome.socialEffects.slice(0,10):[])) {
    const from=rgsResolveCharacterId(S,effect?.fromCharacterId),to=rgsResolveCharacterId(S,effect?.toCharacterId);
    if (!from.ok || !to.ok || from.id===to.id || !Object.entries(effect?.effects||{}).some(([key,value])=>RGS_SOCIAL_DIMENSIONS.includes(key)&&Number(value)!==0)) return {ok:false,reason:'invalid_social_effect'};
  }
  return {ok:true};
}
function rgsApplyReactionConsequences(S, reactionId, outcome = {}, options = {}) {
  const r=rgsEnsureSocialDevelopmentState(S), reaction=r.reactionsById[String(reactionId||'')];
  if (!reaction || reaction.status!=='acted') return {ok:false,reason:'executed_reaction_required'};
  const validation=rgsValidateReactionConsequenceInput(S,reaction,outcome); if (!validation.ok) return validation;
  const sourceEventId=`reaction:${reaction.id}`;
  const emotional=outcome.emotionalEffects?rgsApplyEmotionalEffects(S,{characterId:reaction.characterId,sourceEventId,effects:outcome.emotionalEffects},options):{ok:true,skipped:true};
  if (!emotional.ok) return emotional;
  const social=[];
  for (const effect of (Array.isArray(outcome.socialEffects)?outcome.socialEffects.slice(0,10):[])) {
    const result=rgsApplySocialEffects(S,{...effect,sourceEventId},options); if (!result.ok) return result; social.push(result);
  }
  return {ok:true,emotional,social};
}
