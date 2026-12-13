import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const context={console,Date,Math,JSON,structuredClone,clone:value=>value===undefined?undefined:structuredClone(value),cl:(value,min,max)=>Math.max(min,Math.min(max,value))};
vm.createContext(context);
vm.runInContext(fs.readFileSync(path.join(root,'engine/character-system.js'),'utf8'),context);
vm.runInContext(fs.readFileSync(path.join(root,'data/creation-draft.js'),'utf8'),context);

const raw={
  presetId:'high_fantasy',
  cheat:{enabled:true,advantageId:'legacy_cheat_cl0',presetId:'legacy_cheat_cl0',name:'Old System',full:'Legacy custom canon remains intact.'},
  secretInheritance:{enabled:true,name:'First Star Legacy',history:'Independent ancestral history.'},
  specialAdvantages:[
    {id:'adv-system',definitionId:'legacy_cheat_cl0',name:'Game-Style System Interface',category:'system',startingStage:'Tutorial',notes:'Personalized interface',overrides:{capabilities:'Status and quests'}},
    {id:'adv-custom',definitionId:'custom_soul_brand',name:'Soul Brand',category:'spiritual',startingStage:'Dormant',customDefinition:{id:'custom_soul_brand',name:'Soul Brand',category:'spiritual',description:'A bounded custom definition.'},overrides:{restrictions:'Requires consent'}}
  ],
  adaptiveCreationAnswers:{magical_affinity:['Arcane','Light'],heritage:'Star-born'}
};
const first=vm.runInContext(`normalizeCreationDraft(${JSON.stringify(raw)},{id:'high_fantasy'})`,context);
const second=vm.runInContext(`normalizeCreationDraft(${JSON.stringify(first)},{id:'high_fantasy'})`,context);
assert.equal(first.specialAdvantages.length,2);
assert.equal(first.specialAdvantages[0].definitionId,'legacy_cheat_cl0');
assert.equal(first.specialAdvantages[0].startingStage,'Tutorial');
assert.equal(first.specialAdvantages[1].customDefinition.id,'custom_soul_brand');
assert.deepEqual(JSON.parse(JSON.stringify(second.specialAdvantages)),JSON.parse(JSON.stringify(first.specialAdvantages)));
assert.equal(second.cheat.full,raw.cheat.full,'legacy cheat canon remains preserved');
assert.equal(second.secretInheritance.name,raw.secretInheritance.name,'secret inheritance remains separate');
assert.deepEqual(JSON.parse(JSON.stringify(second.adaptiveCreationAnswers)),JSON.parse(JSON.stringify(first.adaptiveCreationAnswers)));
const capped=vm.runInContext(`normalizeCreationDraft({specialAdvantages:Array.from({length:35},(_,i)=>({definitionId:'adv_'+i,name:'Advantage '+i}))},{id:'blank'})`,context);
assert.equal(capped.specialAdvantages.length,30,'special advantage collection is bounded');
console.log('PASS I7.2 canonical structured special advantage records normalize and survive repeated draft normalization');
console.log('PASS I7.2 legacy cheat, independent secret inheritance and adaptive answers remain preserved');
console.log('PASS I7.2 selected advantage collection is bounded to 30 records');
