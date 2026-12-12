import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const context = { console, JSON, Math, Number, String, Array, Object, Set, Map, Date };
vm.createContext(context);
vm.runInContext(
  fs.readFileSync(path.join(root, 'engine/relationship-schema.js'), 'utf8') + '\n' +
  fs.readFileSync(path.join(root, 'engine/relationship-events.js'), 'utf8') + `
    globalThis.__api = {
      ensure: rgsEnsureState,
      append: rgsAppendDomainEvent,
      queue: rgsQueueDomainEvent,
      markProcessed: rgsMarkDomainEventProcessed
    };
  `,
  context,
  { filename: 'rgs-event-journal.js' }
);
const api = context.__api;
const state = { t: 420, char: { name: 'Player' }, rel: {} };
const journal = api.ensure(state);
assert.ok(Array.isArray(journal.eventJournal));
assert.ok(Array.isArray(journal.pendingEvents));

// Pending event IDs are stable and duplicate queue attempts cannot fork work.
const queuedInput = {
  id: 'i5-provenance-queued-1',
  type: 'relationship.secret_revelation',
  timestamp: 'Year 2, Day 4',
  visibility: 'secret',
  payload: { subjectId: 'npc-a', evidenceId: 'evidence-7', source: 'witness-report' }
};
const queued = api.queue(state, queuedInput);
assert.equal(queued.ok, true);
assert.equal(queued.pending, 1);
assert.equal(api.queue(state, queuedInput).duplicate, true);
assert.equal(journal.pendingEvents.length, 1);
assert.equal(journal.eventJournal.length, 0);

// Processing transfers the exact provenance into the durable journal and
// records the processing result without exposing a secret event as public.
const processed = api.markProcessed(state, queuedInput.id, { accepted: true, rule: 'evidence-threshold' });
assert.equal(processed.ok, true);
assert.equal(journal.pendingEvents.length, 0);
assert.equal(journal.eventJournal.length, 1);
const event = journal.eventJournal[0];
assert.equal(event.id, queuedInput.id);
assert.equal(event.type, queuedInput.type);
assert.equal(event.timestamp, queuedInput.timestamp);
assert.equal(event.visibility, 'secret');
assert.equal(event.processed, true);
assert.equal(event.payload.subjectId, 'npc-a');
assert.equal(event.payload.evidenceId, 'evidence-7');
assert.deepEqual(JSON.parse(JSON.stringify(event.payload.processingResult)), { accepted: true, rule: 'evidence-threshold' });
assert.equal(api.append(state, { ...queuedInput, processed: true }).duplicate, true);
assert.equal(journal.eventJournal.length, 1, 're-appending the same event ID is idempotent');

// Invalid or missing events cannot corrupt the durable journal.
assert.equal(api.append(null, queuedInput).ok, false);
assert.equal(api.markProcessed(state, 'missing-event').reason, 'pending_event_not_found');
assert.equal(journal.eventJournal.length, 1);
console.log('PASS I5.4 relationship event continuity: queued provenance, secret visibility, processing, duplicate suppression and durable journal behavior');
