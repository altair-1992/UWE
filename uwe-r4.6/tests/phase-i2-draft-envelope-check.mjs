import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
const source = fs.readFileSync(new URL('../data/creation-draft.js', import.meta.url), 'utf8');
const context = { console, Date, Math, JSON };
vm.createContext(context);
vm.runInContext(source, context);
const call = (name, ...args) => context[name](...args);
const payload = { presetId: 'high_fantasy', name: 'Ari', worldComposition: { modifiers: ['ancient_ruins'] } };
let env = call('createCreationDraftEnvelope', payload, { now: '2026-12-10T00:00:00.000Z', draftId: 'draft:test' });
assert.equal(env.schemaVersion, 2);
assert.deepEqual(Array.from(call('validateCreationDraftEnvelope', env)), []);
env = call('reviseCreationDraftEnvelope', env, { mode: 'custom', activeStage: 'modifiers' }, { now: '2026-12-10T00:01:00.000Z' });
assert.equal(env.revision, 1);
const saved = call('createCreationDraftCheckpoint', env, 'Before edits', { now: '2026-12-10T00:02:00.000Z' });
const edited = call('reviseCreationDraftEnvelope', saved.envelope, { payload: { name: 'Changed' } }, { now: '2026-12-10T00:03:00.000Z' });
const restored = call('restoreCreationDraftCheckpoint', edited, saved.checkpoint.checkpointId, { now: '2026-12-10T00:04:00.000Z' });
assert.equal(restored.payload.name, 'Ari');
assert.equal(restored.revision, edited.revision + 1);
const template = call('createCampaignCreationTemplate', restored, { name: 'My world' });
const fresh = call('instantiateCampaignCreationTemplate', template);
assert.notEqual(fresh.draftId, restored.draftId);
fresh.payload.name = 'Mutated';
assert.equal(template.payload.name, 'Ari');
const state = {};
const draft = { name: 'Shared' };
const wrapped = call('syncCreationDraftEnvelope', state, draft, 'basic');
assert.equal(wrapped.payload, draft);
call('syncCreationDraftEnvelope', state, draft, 'advanced');
assert.equal(state._creationDraftEnvelope.mode, 'custom');
assert.equal(state._creationDraftEnvelope.payload, draft);
assert.throws(() => call('reviseCreationDraftEnvelope', env, { mode: 'invalid' }), /Invalid creation mode/);
assert.throws(() => call('instantiateCampaignCreationTemplate', { schema: 'bad' }), /invalid or unsupported/);

const basePayload = { name: 'Ari', age: 24, origin: { town: 'North', mentor: 'Mira' }, tags: ['one'] };
const changedPayload = { name: 'Ari', age: 25, origin: { town: 'South', mentor: 'Mira' }, tags: ['one'] };
const changes = call('diffCreationDraftPayload', basePayload, changedPayload);
assert.deepEqual(Array.from(changes, item => item.path), ['age', 'origin.town']);
const proposal = call('createCreationDraftProposal', call('createCreationDraftEnvelope', basePayload), { ...basePayload, age: 26, origin: { town: 'East', mentor: 'Mira' } }, { label: 'AI edit' });
const local = call('reviseCreationDraftEnvelope', call('createCreationDraftEnvelope', basePayload), { payload: { ...basePayload, age: 25, origin: { town: 'North', mentor: 'Mira' }, profession: 'Cartographer' } });
const rebase = call('rebaseCreationDraftProposalOntoEnvelope', local, proposal);
assert.deepEqual(Array.from(rebase.applied), ['origin.town']);
assert.equal(rebase.payload.age, 25);
assert.equal(rebase.payload.origin.town, 'East');
assert.equal(rebase.payload.profession, 'Cartographer');
assert.equal(rebase.envelope.payload.age, 25);
assert.equal(rebase.envelope.payload.origin.town, 'North');
assert.equal(rebase.conflicts.length, 1);
assert.equal(rebase.envelope.payload.profession, 'Cartographer');
const safeProposal = call('createCreationDraftProposal', call('createCreationDraftEnvelope', basePayload), { ...basePayload, origin: { town: 'East', mentor: 'Mira' } });
const safeRebase = call('rebaseCreationDraftProposalOntoEnvelope', local, safeProposal);
assert.equal(safeRebase.conflicts.length, 0);
assert.equal(safeRebase.envelope.payload.origin.town, 'East');
assert.equal(safeRebase.envelope.payload.profession, 'Cartographer');

const conflict = call('rebaseCreationDraftProposal', basePayload, { ...basePayload, age: 25 }, { ...basePayload, age: 26 });
assert.equal(conflict.conflicts.length, 1);
assert.equal(conflict.conflicts[0].path, 'age');
assert.equal(conflict.payload.age, 25);
const resolvedConflict = call('resolveCreationDraftProposalConflicts', conflict, { age: 'proposed' });
assert.equal(resolvedConflict.payload.age, 26);
assert.deepEqual(Array.from(resolvedConflict.decisions, item => item.choice), ['proposed']);
const keptConflict = call('resolveCreationDraftProposalConflicts', conflict, { age: 'local' });
assert.equal(keptConflict.payload.age, 25);
const nestedConflict = call('rebaseCreationDraftProposal', basePayload,
  { ...basePayload, origin: { town: 'Local', mentor: 'Mira' } },
  { ...basePayload, origin: { town: 'Proposed', mentor: 'Mira' } });
const resolvedNested = call('resolveCreationDraftProposalConflicts', nestedConflict, { 'origin.town': 'proposed' });
assert.equal(resolvedNested.payload.origin.town, 'Proposed');


const kv = new Map();
const storageContext = {
  console, Date, Math, JSON,
  put: async (store, record) => { if (store !== 'kv') throw new Error('unexpected store'); kv.set(record.k, JSON.parse(JSON.stringify(record))); },
  get: async (store, key) => kv.get(key) ? JSON.parse(JSON.stringify(kv.get(key))) : undefined,
  all: async store => [...kv.values()].map(value => JSON.parse(JSON.stringify(value))),
  del: async (store, key) => kv.delete(key)
};
vm.createContext(storageContext);
vm.runInContext(source, storageContext);
const persisted = await storageContext.persistCreationDraftEnvelope(env);
assert.equal(persisted.draftId, env.draftId);
const reloaded = await storageContext.loadCreationDraftEnvelope(env.draftId);
assert.equal(reloaded.payload.name, env.payload.name);
const restartedContext = {
  console, Date, Math, JSON,
  put: storageContext.put, get: storageContext.get, all: storageContext.all, del: storageContext.del
};
vm.createContext(restartedContext);
vm.runInContext(source, restartedContext);
const afterRestart = await restartedContext.loadCreationDraftEnvelope(env.draftId);
assert.equal(afterRestart.payload.name, env.payload.name);
const recoverable = restartedContext.findRecoverableCreationDraftEnvelopes(
  [afterRestart, call('createCreationDraftEnvelope', { worldName: 'Older draft' }, { draftId: 'draft:older', now: '2026-12-01T00:00:00.000Z' })],
  'draft:current', 5);
assert.equal(recoverable[0].draftId, env.draftId);
assert.equal(recoverable.length, 2);
assert.equal(restartedContext.findRecoverableCreationDraftEnvelopes(recoverable, env.draftId, 5).length, 1);
const savedCheckpoint = await storageContext.saveCreationDraftCheckpoint(reloaded, 'Before next edit');
assert.equal(savedCheckpoint.envelope.checkpoints.length, reloaded.checkpoints.length + 1);
assert.equal((await storageContext.loadCreationDraftEnvelope(env.draftId)).checkpoints.length, 1);
const templateToSave = storageContext.createCampaignCreationTemplate(reloaded, { name: 'Persistent template', templateId: 'template:test' });
await storageContext.persistCampaignCreationTemplate(templateToSave);
assert.equal((await storageContext.loadCampaignCreationTemplate('template:test')).name, 'Persistent template');
assert.equal((await storageContext.listCampaignCreationTemplates()).length, 1);
assert.equal((await storageContext.listCreationDraftEnvelopes()).length, 1);
await storageContext.deleteCampaignCreationTemplate('template:test');
await storageContext.deleteCreationDraftEnvelope(env.draftId);
assert.equal(await storageContext.loadCampaignCreationTemplate('template:test'), null);
assert.equal(await storageContext.loadCreationDraftEnvelope(env.draftId), null);
console.log('Phase I2 envelope lifecycle and durable storage: PASS');
