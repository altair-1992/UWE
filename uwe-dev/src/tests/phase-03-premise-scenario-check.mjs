import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const context = { localStorage: { data:new Map(), getItem(k){return this.data.get(k)||null;}, setItem(k,v){this.data.set(k,v);} } };
vm.createContext(context);
vm.runInContext(fs.readFileSync(new URL('../engine/world-composition.js', import.meta.url), 'utf8'), context);
const api = vm.runInContext(`({UWE_STORY_PREMISES,UWE_STARTING_SCENARIOS,UWE_PREMISE_INTERACTIONS,resolveUweWorldComposition})`, context);

assert.ok(Object.keys(api.UWE_STORY_PREMISES).length >= 45, 'expanded categorized story premise catalogue is registered');
assert.ok(Object.keys(api.UWE_STARTING_SCENARIOS).length >= 40, 'expanded categorized starting scenario catalogue is registered');
for (const item of Object.values(api.UWE_STORY_PREMISES)) {
  assert.ok(item.id && item.name && item.description, 'premises have stable identity and description');
  assert.ok(item.type === 'story_premise');
}

let result = api.resolveUweWorldComposition({
  worldId:'cultivation', modifiers:['academy'], premises:['academy_life'], startingScenario:'academy_arrival'
});
assert.equal(result.valid, true, JSON.stringify(result.issues));
assert.ok(result.mechanics.includes('academic_calendar'));
assert.ok(result.mechanics.includes('academy_opening'));

result = api.resolveUweWorldComposition({ worldId:'cultivation', premises:['academy_life'], startingScenario:'academy_arrival' });
assert.equal(result.valid, false, 'academy premise/scenario require the academy world modifier');
assert.ok(result.issues.some(x=>x.code==='missing_requirement' && x.requiredId==='academy'));

result = api.resolveUweWorldComposition({ worldId:'cultivation', premises:['regression','time_loop'], startingScenario:'regression_return' });
assert.equal(result.valid, true, 'temporal premises can coexist with explicit guidance');
assert.ok(result.warnings.some(x=>x.code==='premise_interaction'));
assert.ok(result.compatibilityNotes.some(x=>x.includes('Regression + Time Loop')));

result = api.resolveUweWorldComposition({ worldId:'urban_fantasy', premises:['isekai_summoning'], startingScenario:'shipwreck' });
assert.equal(result.valid, true, 'unusual starting scenarios follow guided compatibility');
assert.ok(result.warnings.some(x=>x.code==='guided_starting_scenario'));

result = api.resolveUweWorldComposition({ worldId:'cultivation', premises:['war'], startingScenario:'war_front' });
assert.equal(result.valid, true);
assert.ok(result.mechanics.includes('active_conflict_opening'));

result = api.resolveUweWorldComposition({ worldId:'cultivation', premises:['mystery'], startingScenario:'investigation' });
assert.equal(result.valid, true);
assert.ok(result.mechanics.includes('investigation_opening'));

result = api.resolveUweWorldComposition({ worldId:'cultivation', premises:['unknown_premise'] });
assert.equal(result.valid, false);
assert.ok(result.issues.some(x=>x.code==='unknown_premise'));

api.UWE_STARTING_SCENARIOS.shipwreck.compatibilityMode = 'blocked';
result = api.resolveUweWorldComposition({ worldId:'urban_fantasy', startingScenario:'shipwreck' });
assert.equal(result.valid, false, 'only explicitly blocked scenarios become hard errors');
assert.ok(result.issues.some(x=>x.code==='blocked_starting_scenario'));

console.log('PASS Phase 03 premise and scenario registry, prerequisites, guided compatibility, temporal clarification and mechanic composition');
