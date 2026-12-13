import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const context={console,Date,Math,JSON,structuredClone,clone:value=>value===undefined?undefined:structuredClone(value),cl:(value,min,max)=>Math.max(min,Math.min(max,value))};
vm.createContext(context);
for(const file of ['engine/character-system.js','data/cheat-library.js','engine/world-composition.js','data/preset-creation-schema.js','engine/creation-extension-system.js','data/creation-draft.js']){
  vm.runInContext(fs.readFileSync(path.join(root,file),'utf8'),context,{filename:file});
}
const validate=draft=>vm.runInContext(`validateUweSpecialAdvantageSelection(${JSON.stringify(draft)},{id:'high_fantasy'})`,context);
const registry=vm.runInContext('UWE_SPECIAL_ADVANTAGES',context);
registry.test_requires={id:'test_requires',name:'Required Pair',category:'unique',compatibleWorlds:'*',requires:['legacy_cheat_cl0'],conflictsWith:[],growthStages:['Dormant','Awakened'],effects:[]};
registry.test_conflict_a={id:'test_conflict_a',name:'Conflict A',category:'unique',compatibleWorlds:'*',requires:[],conflictsWith:['test_conflict_b'],growthStages:[],effects:[]};
registry.test_conflict_b={id:'test_conflict_b',name:'Conflict B',category:'unique',compatibleWorlds:'*',requires:[],conflictsWith:[],growthStages:[],effects:[]};

const missing=validate({specialAdvantages:[{id:'adv-required',definitionId:'test_requires',name:'Required Pair'}]});
assert.ok(Array.from(missing).some(issue=>issue.code==='advantages.requirement'&&issue.level==='error'));
const satisfied=validate({specialAdvantages:[
  {id:'adv-required',definitionId:'test_requires',name:'Required Pair'},
  {id:'adv-system',definitionId:'legacy_cheat_cl0',name:'System'}
]});
assert.deepEqual(Array.from(satisfied),[]);
const conflicts=validate({specialAdvantages:[
  {id:'adv-a',definitionId:'test_conflict_a',name:'Conflict A'},
  {id:'adv-b',definitionId:'test_conflict_b',name:'Conflict B'}
]});
assert.ok(Array.from(conflicts).some(issue=>issue.code==='advantages.conflict'));
const unknown=validate({specialAdvantages:[{id:'adv-unknown',definitionId:'missing_definition',name:'Missing'}]});
assert.ok(Array.from(unknown).some(issue=>issue.code==='advantages.unknown_definition'));
const duplicates=validate({specialAdvantages:[
  {id:'same',definitionId:'legacy_cheat_cl0',name:'System'},
  {id:'same',definitionId:'legacy_cheat_cl1',name:'Check-in'},
  {id:'third',definitionId:'legacy_cheat_cl0',name:'Duplicate System'}
]});
assert.ok(Array.from(duplicates).some(issue=>issue.code==='advantages.duplicate_id'));
assert.ok(Array.from(duplicates).some(issue=>issue.code==='advantages.duplicate_definition'));
const invalidStage=validate({specialAdvantages:[{id:'adv-stage',definitionId:'legacy_cheat_cl0',name:'System',startingStage:'Impossible'}]});
assert.ok(Array.from(invalidStage).some(issue=>issue.code==='advantages.stage'));
const custom={id:'custom_soul_brand',name:'Soul Brand',category:'spiritual',description:'A bounded custom definition.',compatibleWorlds:['high_fantasy'],growthStages:['Dormant','Awakened'],requires:[],conflictsWith:[],costs:[{resourceId:'mana',amount:5}],creationFields:[{id:'soul_brand_mark',label:'Soul Brand Mark',type:'text',group:'metaphysical',visibility:'recommended'}]};
const customValid=validate({worldFoundationId:'high_fantasy',specialAdvantages:[{id:'adv-custom',definitionId:custom.id,name:custom.name,customDefinition:custom,startingStage:'Dormant'}]});
assert.deepEqual(Array.from(customValid),[]);
const customBad=validate({specialAdvantages:[{id:'adv-custom',definitionId:custom.id,name:custom.name,customDefinition:{...custom,costs:[{resourceId:'mana',amount:-5}]}}]});
assert.ok(Array.from(customBad).some(issue=>issue.code==='advantages.custom_definition'));
const worldWarning=validate({worldFoundationId:'low_fantasy',specialAdvantages:[{id:'adv-custom',definitionId:custom.id,name:custom.name,customDefinition:custom}]});
assert.ok(Array.from(worldWarning).some(issue=>issue.code==='advantages.world_compatibility'&&issue.level==='warning'));
const selected=vm.runInContext(`getUweAdaptiveCreationSelection({worldFoundationId:'high_fantasy',specialAdvantages:[{definitionId:'custom_soul_brand',customDefinition:${JSON.stringify({id:'custom_soul_brand',name:'Soul Brand',category:'spiritual',creationFields:[{id:'soul_brand_mark',label:'Soul Brand Mark',type:'text',group:'metaphysical',visibility:'recommended'}]})}}],cheat:{enabled:true,advantageId:'legacy_cheat_cl0'}},{id:'high_fantasy'})`,context);
assert.deepEqual(Array.from(selected.advantageIds),['custom_soul_brand','legacy_cheat_cl0']);
const customAdaptive=vm.runInContext(`resolveUweAdaptiveCreationFields(${JSON.stringify({worldId:'high_fantasy',advantageIds:selected.advantageIds,customAdvantageDefinitions:selected.customAdvantageDefinitions})})`,context);
assert.ok(customAdaptive.fields.some(field=>field.id==='soul_brand_mark'&&field.source==='custom_advantage'));
const draftIssues=vm.runInContext(`validateCreationDraft({age:18,specialAdvantages:[{id:'adv-required',definitionId:'test_requires',name:'Required Pair'}]},{id:'high_fantasy'})`,context);
assert.ok(Array.from(draftIssues).some(issue=>issue.code==='advantages.requirement'),'campaign draft validation enforces missing advantage prerequisites');
console.log('PASS I7.3 required advantages, conflicts, duplicate IDs and invalid stages are blocked');
console.log('PASS I7.3 custom definitions and structured cost metadata are validated; foundation mismatch is a warning');
console.log('PASS I7.3 adaptive fields resolve from multiple structured advantages, embedded custom definitions and legacy cheat IDs');
console.log('PASS I7.3 validateCreationDraft enforces advantage rules before campaign launch');
