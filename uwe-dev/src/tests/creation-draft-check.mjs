import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const context = vm.createContext({
  clone: value => structuredClone(value),
  cl: (value, min, max) => Math.max(min, Math.min(max, value))
});
vm.runInContext(fs.readFileSync(path.join(root, 'data/creation-draft.js'), 'utf8'), context);

const result = vm.runInContext(`(() => {
  const preset = { id: 'test_world', calendar: { startYear: 500 }, progression: { stages: [{name:'One'},{name:'Two'}] } };
  const raw = {
    variantId: 'Variant A', name: '  Hero  ', age: '27', startYear: '900', resourceMult: 9,
    xpMult: 0.1, startingStageIdx: 8, startingTension: -5,
    extras: { role: 'Scout' }, importedLore: [{ id: 'l1', content: 'canon' }],
    customExtension: { keep: true }, adaptiveCreationAnswers: { realm: 'Foundation Establishment', affinities: ['Fire', 'Water'], active: true }, autoAtlasRoutes: false
  };
  const draft = normalizeCreationDraft(raw, preset);
  return {
    draft,
    valid: validateCreationDraft(draft, preset),
    invalid: validateCreationDraft({ age: 0, extras: [] }, preset)
  };
})()`, context);

assert.equal(result.draft.draftVersion, 1);
assert.equal(result.draft.presetId, 'test_world');
assert.equal(result.draft.name, '  Hero  ');
assert.equal(result.draft.age, 27);
assert.equal(result.draft.startYear, 900);
assert.equal(result.draft.resourceMult, 5);
assert.equal(result.draft.xpMult, 0.2);
assert.equal(result.draft.startingStageIdx, 1);
assert.equal(result.draft.startingTension, 0);
assert.deepEqual(result.draft.customExtension, { keep: true });
assert.equal(result.draft.adaptiveCreationAnswers.realm, 'Foundation Establishment');
assert.deepEqual(Array.from(result.draft.adaptiveCreationAnswers.affinities), ['Fire', 'Water']);
assert.equal(result.draft.adaptiveCreationAnswers.active, true);
assert.equal(result.draft.extras.role, 'Scout');
assert.equal(result.draft.autoAtlasRoutes, false);
assert.deepEqual(Array.from(result.valid), []);
assert.ok(Array.from(result.invalid).some(x => x.code === 'protagonist.age'));
assert.ok(Array.from(result.invalid).some(x => x.code === 'draft.extras'));

const main = fs.readFileSync(path.join(root, 'main.js'), 'utf8');
const builder = fs.readFileSync(path.join(root, 'engine/campaign-creation.js'), 'utf8');
assert.ok(main.includes('//@include data/creation-draft.js'));
assert.ok(main.includes('S._setupDraft = normalizeCreationDraft(S._setupDraft, preset)'));
assert.ok(builder.includes('const draftIssues = validateCreationDraft(draft, preset)'));
assert.ok(main.includes('buildCampaignCandidateFromDraft('));
console.log('PASS shared creation draft normalization, bounds, extension preservation and validation');
console.log('PASS wizard and campaign launch use the shared draft contract');
