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
    createdAt: String(input.createdAt ?? S.t ?? 0).slice(0, 100)
  };
  if (!rule.requiredKnowledgeStates.length) return { ok: false, reason: 'knowledge_state_required' };
  const prior = r.reactionRulesById[id];
  if (prior && JSON.stringify(prior) === JSON.stringify(rule)) return { ok: true, duplicate: true, rule: prior };
  r.reactionRulesById[id] = rule; r.revision += 1;
  return { ok: true, rule, revision: r.revision };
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
    const id = `rgs_reaction:${event.id}:${characterId}:${rule.id}`;
    if (r.reactionsById[id]) continue;
    const gate = rgsGetReactionKnowledge(S, characterId, event, rule, input);
    if (!gate.ok) { skipped.push({ characterId, ruleId: rule.id, reason: gate.reason }); continue; }
    const reaction = { id, sourceEventId: event.id, characterId, ruleId: rule.id, reactionType: rule.reactionType, priority: rule.priority, knowledgeFactId: gate.factId, knowledgeState: gate.knowledge.state, knowledgeConfidence: gate.knowledge.confidence, status: 'queued', createdAt: String(options.timestamp ?? S.t ?? event.timestamp).slice(0,100), expiresAt: String(input.expiresAt || '').slice(0,100), intent: input.intent && typeof input.intent === 'object' ? { ...input.intent } : {} };
    r.reactionsById[id] = reaction; created.push(reaction);
  }
  if (created.length) r.revision += 1;
  return { ok: true, reactions: created, skipped, revision: r.revision };
}

function rgsListReactions(S, filters = {}) {
  const r = rgsEnsureState(S); if (!r) return [];
  return Object.values(r.reactionsById).filter(x => (!filters.characterId || x.characterId === filters.characterId) && (!filters.status || x.status === filters.status) && (!filters.sourceEventId || x.sourceEventId === filters.sourceEventId)).sort((a,b) => b.priority-a.priority || a.createdAt.localeCompare(b.createdAt));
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
