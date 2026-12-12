// RGS R0 character-specific knowledge. World truth is never inferred from what
// an NPC knows; records are scoped to a character and a stable fact reference.
const RGS_KNOWLEDGE_STATES = Object.freeze(['known', 'suspected', 'believed', 'unaware', 'disputed']);
function rgsSetKnowledge(S, input, options = {}) {
  const r = rgsEnsureState(S), owner = rgsResolveCharacterId(S, input?.characterId);
  if (!r || !owner.ok) return { ok: false, reason: 'invalid_character' };
  const factId = String(input.factId || '').trim().slice(0, 180);
  const state = String(input.state || 'known').toLowerCase();
  if (!factId || !RGS_KNOWLEDGE_STATES.includes(state)) return { ok: false, reason: 'invalid_knowledge_record' };
  const id = `${owner.id}|${factId}`;
  const prior = r.knowledgeById[id] || {};
  r.knowledgeById[id] = { id, characterId: owner.id, factId, state, confidence: Math.max(0, Math.min(100, Number(input.confidence ?? (state === 'known' ? 100 : 50)) || 0)), discoveredAt: String(input.discoveredAt ?? S.t ?? 0).slice(0, 100), source: String(input.source || '').slice(0, 500), evidence: Array.isArray(input.evidence) ? input.evidence.slice(0, 30).map(x => String(x).slice(0, 300)) : prior.evidence || [], updatedAt: String(options.timestamp ?? S.t ?? 0).slice(0, 100) };
  r.revision += 1;
  return { ok: true, record: r.knowledgeById[id], revision: r.revision };
}
function rgsGetKnowledge(S, characterId, factId) {
  const owner = rgsResolveCharacterId(S, characterId);
  if (!owner.ok) return null;
  const r = rgsEnsureState(S);
  return factId ? (r.knowledgeById[`${owner.id}|${String(factId)}`] || null) : Object.values(r.knowledgeById).filter(x => x.characterId === owner.id);
}
