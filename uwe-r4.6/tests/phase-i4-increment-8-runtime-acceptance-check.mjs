import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const main = fs.readFileSync(path.join(root, 'main.js'), 'utf8');
const launchStart = main.indexOf('async function launchCampaignFromDraft(');
const launchEnd = main.indexOf('// The main preset a world config came from', launchStart);
assert.ok(launchStart >= 0 && launchEnd > launchStart, 'actual launch function can be isolated');
const launchSource = main.slice(launchStart, launchEnd);

function launchHarness({ failSave = false, failRestore = false } = {}) {
  const calls = [];
  const previousState = { id: 'old-campaign', worldConfig: { id: 'old-world' }, marker: 'old' };
  const previousUndo = [{ id: 'undo-old' }];
  const context = {
    app: {
      state: structuredClone(previousState), undoStack: structuredClone(previousUndo),
      async saveUndoHistory() { calls.push('saveUndoHistory'); },
      applyAppearance() { calls.push('applyAppearance'); },
      async save() { calls.push('save'); if (failSave) throw new Error('simulated save failure'); },
      async play(prompt) { calls.push(`play:${prompt}`); }
    },
    clone: value => value === undefined ? undefined : structuredClone(value),
    buildCampaignCandidateFromDraft: () => ({ preset: { id: 'new-world' }, freshState: { id: 'new-campaign', worldConfig: { id: 'new-world' } }, candidateEntities: [{ id: 'npc-new' }], beginPrompt: 'begin-new' }),
    getWorld: state => state.worldConfig,
    all: async store => { calls.push(`all:${store}`); return [{ id: 'codex-existing' }]; },
    replaceCampaignRecords: async (records, state) => { calls.push('replace'); assert.deepEqual(JSON.parse(JSON.stringify(records.codex)), [{ id: 'codex-existing' }]); assert.equal(state.id, 'new-campaign'); return { turns: [{ id: 'turn-old' }], ents: [{ id: 'npc-old' }], codex: [{ id: 'codex-existing' }], state: previousState }; },
    restoreCampaignRecords: async snapshot => { calls.push('restore'); assert.equal(snapshot.turns[0].id, 'turn-old'); if (failRestore) throw new Error('simulated rollback failure'); },
    Promise, Error, String
  };
  vm.createContext(context);
  vm.runInContext(`${launchSource}\nglobalThis.__launch = launchCampaignFromDraft;`, context);
  return { run: () => context.__launch({}), context, calls, previousState, previousUndo };
}

// Successful launch: persistence and UI state commit before gameplay begins.
{
  const h = launchHarness();
  await h.run();
  assert.equal(h.context.app.state.id, 'new-campaign');
  assert.deepEqual(JSON.parse(JSON.stringify(h.context.app.undoStack)), []);
  assert.ok(h.calls.indexOf('replace') < h.calls.indexOf('save'));
  assert.ok(h.calls.indexOf('save') < h.calls.findIndex(x => x.startsWith('play:')));
  assert.ok(h.calls.includes('play:begin-new'));
}

// Failure after campaign records have committed must restore records, state and undo history.
{
  const h = launchHarness({ failSave: true });
  await assert.rejects(h.run(), /previous campaign was restored/);
  assert.equal(h.context.app.state.id, 'old-campaign');
  assert.deepEqual(JSON.parse(JSON.stringify(h.context.app.undoStack)), h.previousUndo);
  assert.ok(h.calls.includes('restore'));
  assert.ok(!h.calls.some(x => x.startsWith('play:')));
}

// If record rollback itself fails, the error must explicitly warn that recovery is incomplete.
{
  const h = launchHarness({ failSave: true, failRestore: true });
  await assert.rejects(h.run(), /rollback was incomplete.*simulated rollback failure/);
  assert.equal(h.context.app.state.id, 'old-campaign', 'in-memory state is restored even when persistent rollback fails');
  assert.ok(!h.calls.some(x => x.startsWith('play:')));
}

// Execute the actual AI proposal allowlist and apply function from main.js.
const proposalStart = main.indexOf('    const CREATION_PROPOSAL_FIELDS = [');
const proposalEnd = main.indexOf('\n    function openCreationReview()', proposalStart);
assert.ok(proposalStart >= 0 && proposalEnd > proposalStart, 'actual proposal apply function can be isolated');
const proposalSource = main.slice(proposalStart, proposalEnd);
const draftDataSource = fs.readFileSync(path.join(root, 'data/creation-draft.js'), 'utf8');
const proposalDraft = { name: 'Ari', age: 27, characterBackgroundDetails: { familyHistory: 'Preserve this' }, worldName: 'Manual world name', presetLabel: 'Old genre', worldRules: 'Old rules', worldPremise: 'Old description' };
const proposalContext = {
  app: {
    state: { worldConfig: { id: 'world-old', name: 'Old', genre: 'Old genre', defaultRules: 'Old rules', description: 'Old description', calendar: { year: 1 } }, _setupDraft: proposalDraft },
    setupMode: 'ai',
    _creationProposal: { preset: { id: 'world-ai', name: 'AI name', genre: 'AI genre', defaultRules: 'AI rules', description: 'AI description', calendar: { year: 99 } }, baseDraftPayload: structuredClone(proposalDraft), baseRevision: 0, selected: { name: true, genre: false, defaultRules: true, description: false, calendar: false }, conflictChoices: {} },
    applyAppearance() {}, paint() {}
  },
  clone: value => value === undefined ? undefined : structuredClone(value),
  getWorld: state => state.worldConfig,
  ensureSetupDraft: state => state._setupDraft,
  persistCurrentCreationDraft: async () => true,
  notify() {}, String, Date, Math, JSON
};
vm.createContext(proposalContext);
vm.runInContext(draftDataSource, proposalContext);
proposalContext.app.state._creationDraftEnvelope = proposalContext.createCreationDraftEnvelope(proposalDraft, { mode: 'ai_assisted' });
vm.runInContext(`${proposalSource}\\nglobalThis.__applyProposal = applyCreationProposal;`, proposalContext);
proposalContext.__applyProposal();
assert.equal(proposalContext.app.state.worldConfig.name, 'AI name');
assert.equal(proposalContext.app.state.worldConfig.genre, 'Old genre', 'unchecked proposal field remains unchanged');
assert.equal(proposalContext.app.state.worldConfig.defaultRules, 'AI rules');
assert.equal(proposalContext.app.state.worldConfig.description, 'Old description');
assert.deepEqual(JSON.parse(JSON.stringify(proposalContext.app.state.worldConfig.calendar)), { year: 1 });
assert.equal(proposalContext.app.state._setupDraft.name, 'Ari', 'protagonist identity is not overwritten by world proposal');
assert.equal(proposalContext.app.state._setupDraft.characterBackgroundDetails.familyHistory, 'Preserve this');
assert.equal(proposalContext.app.state._setupDraft.worldName, 'AI name', 'accepted world-name field updates its matching draft value');
assert.equal(proposalContext.app._creationProposal, null, 'accepted proposal is cleared');

console.log('PASS I4 Increment 8: successful launch commits before play; post-commit failure restores records/state/undo; rollback failure is surfaced; AI proposal allowlist preserves unchecked world fields and protagonist details.');
