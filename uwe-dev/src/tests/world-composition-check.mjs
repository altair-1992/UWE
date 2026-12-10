import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';

const source = fs.readFileSync(new URL('../engine/world-composition.js', import.meta.url), 'utf8');
const context = {};
vm.createContext(context);
vm.runInContext(source, context);
const resolve = context.resolveUweWorldComposition;
const registries = vm.runInContext('[UWE_WORLD_FOUNDATIONS,UWE_WORLD_MODIFIERS,UWE_STORY_PREMISES,UWE_CHARACTER_ARCHETYPES,UWE_NARRATIVE_STYLES,UWE_PROGRESSION_FRAMEWORKS]', context);
assert.equal(Object.keys(registries[0]).length, 12);
assert.equal(Object.keys(registries[1]).length, 102, 'modifier library has 102 curated built-in entries');
for (const modifier of Object.values(registries[1])) assert.ok(modifier.categoryGroup, `${modifier.id} missing category group`);
for (const registry of registries.slice(1)) {
  for (const option of Object.values(registry)) for (const key of ['type','compatibleWorlds','conflictsWith','requires','overrides','addsMechanics','ruleDirectives','creationFields']) assert.ok(key in option, `${option.id} missing ${key}`);
}

const validCases = [
  ['Modern Cultivation + Academy', {worldId:'cultivation',modifiers:['modern_cultivation','academy']}],
  ['High Fantasy + Regression', {worldId:'high_fantasy',premises:['regression']}],
  ['Sci-Fi + Post-Apocalyptic modifier', {worldId:'scifi',modifiers:['post_collapse']}],
  ['Urban Fantasy + Hidden Academy', {worldId:'urban_fantasy',modifiers:['hidden_supernatural','hidden_academy']}],
  ['Tower Trials + Shounen', {worldId:'tower_trials',narrativeStyles:['shounen']}],
  ['Low Fantasy + Time Loop', {worldId:'low_fantasy',premises:['time_loop']}],
  ['Cultivation with realm, sword mastery and reputation', {worldId:'cultivation',progression:{primary:'cultivation_realm',secondary:'martial_mastery',social:'social_reputation'}}]
];
for (const [name, selection] of validCases) {
  const result = resolve(selection);
  assert.equal(result.valid, true, `${name}: ${JSON.stringify(result.issues)}`);
  if (selection.modifiers?.length) assert.ok(result.rules.length > 0, `${name}: modifiers must contribute rule directives`);
}

const invalidCases = [
  {worldId:'urban_fantasy',modifiers:['hidden_academy']},
  {worldId:'high_fantasy',modifiers:['high_magic','low_magic']},
  {worldId:'low_fantasy',progression:{primary:'social_reputation'}},
  {worldId:'cultivation',progression:{primary:'cultivation_realm',secondary:'cultivation_realm'}}
];
for (const selection of invalidCases) assert.equal(resolve(selection).valid, false, JSON.stringify(selection));
const guidedCrossFoundation = resolve({worldId:'cultivation',modifiers:['cybernetics']});
assert.equal(guidedCrossFoundation.valid,true,'guided compatibility should allow unusual but non-contradictory combinations');
assert.ok(guidedCrossFoundation.warnings.some(x=>x.code==='guided_compatibility'));
vm.runInContext("UWE_WORLD_MODIFIERS.cybernetics.compatibilityMode = 'blocked'",context);
assert.equal(resolve({worldId:'cultivation',modifiers:['cybernetics']}).valid,false,'explicitly blocked combinations remain errors');
vm.runInContext("delete UWE_WORLD_MODIFIERS.cybernetics.compatibilityMode",context);

const conflict = resolve({worldId:'low_fantasy',modifiers:['high_magic','magic_absent']});
assert.ok(conflict.issues.some(x => x.code === 'option_conflict'));
vm.runInContext("UWE_WORLD_MODIFIERS.magic_absent.overrides = ['high_magic']", context);
const explicitOverride = resolve({worldId:'low_fantasy',modifiers:['high_magic','magic_absent']});
assert.equal(explicitOverride.valid, true, 'explicit overrides should resolve a declared conflict');
vm.runInContext("UWE_WORLD_MODIFIERS.magic_absent.overrides = []", context);
const narrative = resolve({worldId:'high_fantasy',narrativeStyles:['epic_adventure','mystery'],narrativeControls:{sceneDetail:88,proseDensity:72,unsafe:-10,invalid:'x'}});
assert.equal(narrative.valid,true);
assert.deepEqual(JSON.parse(JSON.stringify(narrative.selection.narrativeStyles)),['epic_adventure','mystery']);
assert.equal(narrative.selection.narrativeControls.sceneDetail,88);
assert.equal(narrative.selection.narrativeControls.unsafe,0);
assert.equal('invalid' in narrative.selection.narrativeControls,false);
const unknown = resolve({worldId:'not_a_world'});
assert.ok(unknown.issues.some(x => x.code === 'unknown_world'));

const premiseScenario = resolve({worldId:'cultivation',modifiers:['academy'],premises:['academy_life'],startingScenario:'academy_arrival'});
assert.equal(premiseScenario.valid, true, JSON.stringify(premiseScenario.issues));
assert.ok(premiseScenario.mechanics.includes('academic_calendar'));
assert.ok(premiseScenario.mechanics.includes('academy_opening'));
const missingScenarioRequirement = resolve({worldId:'urban_fantasy',startingScenario:'academy_arrival'});
assert.equal(missingScenarioRequirement.valid, false, 'academy arrival requires the academy modifier');
assert.ok(missingScenarioRequirement.issues.some(x=>x.code==='missing_requirement'));
const unknownScenario = resolve({worldId:'custom',startingScenario:'not_a_scenario'});
assert.ok(unknownScenario.issues.some(x=>x.code==='unknown_starting_scenario'));
assert.ok(Object.keys(vm.runInContext('UWE_STARTING_SCENARIOS', context)).length >= 40);


console.log(`World composition checks passed: ${validCases.length} valid combinations, ${invalidCases.length + 2} invalid/conflict cases, guided compatibility warnings, plus premise and starting-scenario validation.`);
