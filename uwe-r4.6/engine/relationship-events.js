// RGS R0 durable event journal helpers. The bounded world-simulation feed is a
// presentation/activity stream, never the source of truth for relationship history.
function rgsAppendDomainEvent(S, input) {
  const r = rgsEnsureState(S);
  if (!r || !input || typeof input !== 'object') return { ok: false, reason: 'invalid_event' };
  const id = String(input.id || rgsCreateEventId()).slice(0, 180);
  const existing = r.eventJournal.find(event => event.id === id);
  if (existing) return { ok: true, duplicate: true, event: existing };
  const event = {
    id, type: String(input.type || 'relationship.unknown').slice(0, 80),
    timestamp: String(input.timestamp ?? S.t ?? 0).slice(0, 100),
    actorCharacterId: String(input.actorCharacterId || '').slice(0, 180),
    payload: input.payload && typeof input.payload === 'object' && !Array.isArray(input.payload) ? { ...input.payload } : {},
    visibility: ['public', 'private', 'secret'].includes(input.visibility) ? input.visibility : 'private',
    processed: input.processed === true
  };
  r.eventJournal.push(event); r.revision += 1;
  return { ok: true, event, revision: r.revision };
}
function rgsQueueDomainEvent(S, input) {
  const r = rgsEnsureState(S);
  if (!r || !input || typeof input !== 'object') return { ok: false, reason: 'invalid_event' };
  const id = String(input.id || rgsCreateEventId()).slice(0, 180);
  if (r.eventJournal.some(x => x.id === id) || r.pendingEvents.some(x => x.id === id)) return { ok: true, duplicate: true, eventId: id };
  r.pendingEvents.push({ id, type: String(input.type || '').slice(0, 80), timestamp: String(input.timestamp ?? S.t ?? 0).slice(0, 100), payload: input.payload && typeof input.payload === 'object' ? { ...input.payload } : {}, visibility: ['public', 'private', 'secret'].includes(input.visibility) ? input.visibility : 'private' });
  return { ok: true, eventId: id, pending: r.pendingEvents.length };
}
function rgsMarkDomainEventProcessed(S, eventId, result = {}) {
  const r = rgsEnsureState(S), id = String(eventId || '');
  if (!r) return { ok: false, reason: 'invalid_state' };
  const index = r.pendingEvents.findIndex(x => x.id === id);
  if (index < 0) return { ok: false, reason: 'pending_event_not_found' };
  const [pending] = r.pendingEvents.splice(index, 1);
  return rgsAppendDomainEvent(S, { ...pending, processed: true, payload: { ...pending.payload, processingResult: result } });
}
