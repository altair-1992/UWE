import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const context={localStorage:{data:new Map(),getItem(k){return this.data.get(k)||null;},setItem(k,v){this.data.set(k,v);}}};
vm.createContext(context);
vm.runInContext(fs.readFileSync(path.join(root,'engine/world-composition.js'),'utf8'),context);
const api=vm.runInContext('({UWE_STORY_PREMISES,UWE_CAMPAIGN_OBJECTIVES,UWE_STARTING_SCENARIOS,UWE_OPENING_EVENTS,resolveUweWorldComposition})',context);
assert.ok(Object.keys(api.UWE_STORY_PREMISES).length>=45,'premise library expanded');
assert.ok(Object.keys(api.UWE_CAMPAIGN_OBJECTIVES).length>=30,'objective library exists');
assert.ok(Object.keys(api.UWE_STARTING_SCENARIOS).length>=40,'starting scenario library expanded');
assert.ok(Object.keys(api.UWE_OPENING_EVENTS).length>=25,'opening event library exists');
for(const registry of [api.UWE_STORY_PREMISES,api.UWE_CAMPAIGN_OBJECTIVES,api.UWE_STARTING_SCENARIOS,api.UWE_OPENING_EVENTS]){
  const ids=new Set();
  for(const item of Object.values(registry)){
    assert.ok(item.id&&item.name&&item.description,'every item has id, name and description');
    assert.equal(ids.has(item.id),false,`duplicate id ${item.id}`); ids.add(item.id);
    assert.ok(item.category,'every item is categorized');
  }
}
let result=api.resolveUweWorldComposition({worldId:'cultivation',premises:['reincarnation','rise_to_power'],objectives:['build_sect','discover_truth'],startingScenario:'sect_disciple',openingEvent:'mentor_disappears'});
assert.equal(result.valid,true,JSON.stringify(result.issues));
assert.ok(result.mechanics.includes('objective_build_sect'));
assert.ok(result.mechanics.includes('event_mentor_disappears'));
assert.deepEqual(Array.from(result.selection.objectives),['build_sect','discover_truth']);
result=api.resolveUweWorldComposition({worldId:'custom',objectives:['not_a_real_objective']});
assert.equal(result.valid,false);
assert.ok(result.issues.some(x=>x.code==='unknown_objective'));
result=api.resolveUweWorldComposition({worldId:'custom',openingEvent:'not_a_real_event'});
assert.equal(result.valid,false);
assert.ok(result.issues.some(x=>x.code==='unknown_opening_event'));
const main=fs.readFileSync(path.join(root,'main.js'),'utf8');
const campaign=fs.readFileSync(path.join(root,'engine/campaign-creation.js'),'utf8');
const build=fs.readFileSync(path.join(root,'build.mjs'),'utf8');
const css=fs.readFileSync(path.join(root,'styles.css'),'utf8');
assert.ok(main.includes('renderCampaignObjectivePicker')&&main.includes('renderOpeningEventPicker'));
assert.ok(main.includes('scenarioSearch')&&main.includes('scenarioCategory')&&main.includes('scenarioSort'),'starting scenarios provide search, category filtering and sorting');
assert.ok(main.includes('CAMPAIGN OBJECTIVES')&&main.includes('OPENING EVENT'));
assert.ok(campaign.includes('customPremiseText')&&campaign.includes('customObjectiveText')&&campaign.includes('customStartingScenarioText')&&campaign.includes('customOpeningEventText'),'campaign snapshot preserves custom story components');
assert.ok(main.includes('Custom story premise')&&main.includes('Custom starting situation')&&main.includes('Custom opening event'),'all four story components accept custom text');
assert.ok(campaign.includes('Campaign objectives (first is primary)'),'AI launch prompt receives objective hierarchy');
assert.ok(build.includes('UWE-v2.0-beta2-phase-H5.6l-content-integration.html'),'current build output identifies the H5.5 final reconciliation build');
assert.ok(css.includes('.uwe-story-card-grid')&&css.includes('@media(max-width:720px)'));
console.log('PASS Phase 03 expanded premises, objectives, scenarios and opening events; stable IDs, categories, resolver, campaign persistence, prompt integration and phase output naming');
