import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const source=fs.readFileSync(path.join(root,'data/creation-draft.js'),'utf8');
const raw={
  presetId:'high_fantasy',name:'Mira Vale',age:24,
  cheat:{enabled:true,advantageId:'legacy_cheat_cl0',presetId:'legacy_cheat_cl0',name:'Legacy System',full:'Unrestricted legacy canon.'},
  secretInheritance:{enabled:true,name:'First Star Legacy',history:'Independent ancestral history.'},
  specialAdvantages:[{id:'adv-soul-brand',definitionId:'custom_soul_brand',name:'Soul Brand',category:'spiritual',startingStage:'Dormant',notes:'Hidden mark',overrides:{restriction:'Requires consent'},customDefinition:{id:'custom_soul_brand',name:'Soul Brand',category:'spiritual',description:'Embedded custom definition.'}}],
  adaptiveCreationAnswers:{soul_brand_mark:'Silver crescent',magical_affinity:['Arcane','Light']}
};
const context={console,Date,Math,JSON,structuredClone,clone:value=>value===undefined?undefined:structuredClone(value),cl:(value,min,max)=>Math.max(min,Math.min(max,value))};
vm.createContext(context);vm.runInContext(source,context);
const normalized=vm.runInContext(`normalizeCreationDraft(${JSON.stringify(raw)},{id:'high_fantasy'})`,context);
const envelope=context.createCreationDraftEnvelope(normalized,{draftId:'draft:i7-special-advantages',now:'2026-12-13T00:00:00.000Z'});
const checkpoint=context.createCreationDraftCheckpoint(envelope,'Before advantage edits',{now:'2026-12-13T00:01:00.000Z'});
const edited=context.reviseCreationDraftEnvelope(checkpoint.envelope,{payload:{...checkpoint.envelope.payload,name:'Edited Mira'}},{now:'2026-12-13T00:02:00.000Z'});
const restored=context.restoreCreationDraftCheckpoint(edited,checkpoint.checkpoint.checkpointId,{now:'2026-12-13T00:03:00.000Z'});
assert.equal(restored.payload.specialAdvantages[0].definitionId,'custom_soul_brand');
assert.equal(restored.payload.cheat.full,raw.cheat.full);
assert.equal(restored.payload.secretInheritance.name,raw.secretInheritance.name);
const template=context.createCampaignCreationTemplate(restored,{name:'Special Advantage Template',templateId:'template:i7-advantages'});
const imported=context.instantiateCampaignCreationTemplate(JSON.parse(JSON.stringify(template)));
assert.equal(imported.payload.specialAdvantages[0].customDefinition.description,'Embedded custom definition.');
assert.equal(imported.payload.adaptiveCreationAnswers.soul_brand_mark,'Silver crescent');
const kv=new Map();
const storage={
  console,Date,Math,JSON,structuredClone,
  put:async(store,record)=>kv.set(record.k,JSON.parse(JSON.stringify(record))),
  get:async(store,key)=>kv.has(key)?JSON.parse(JSON.stringify(kv.get(key))):undefined,
  all:async()=>[...kv.values()].map(row=>JSON.parse(JSON.stringify(row))),
  del:async(store,key)=>kv.delete(key)
};
vm.createContext(storage);vm.runInContext(source,storage);
await storage.persistCreationDraftEnvelope(restored);
await storage.persistCampaignCreationTemplate(template);
const fresh={console,Date,Math,JSON,structuredClone,put:storage.put,get:storage.get,all:storage.all,del:storage.del};
vm.createContext(fresh);vm.runInContext(source,fresh);
const reload=await fresh.loadCreationDraftEnvelope(restored.draftId);
const templateReload=await fresh.loadCampaignCreationTemplate('template:i7-advantages');
assert.equal(reload.payload.specialAdvantages[0].definitionId,'custom_soul_brand');
assert.equal(reload.payload.specialAdvantages[0].overrides.restriction,'Requires consent');
assert.equal(templateReload.payload.specialAdvantages[0].name,'Soul Brand');
assert.equal(reload.payload.cheat.full,raw.cheat.full);
assert.equal(reload.payload.secretInheritance.name,raw.secretInheritance.name);
console.log('PASS I7.5 structured advantages, legacy cheat and Secret Inheritance survive checkpoint, template import and durable draft reload');
