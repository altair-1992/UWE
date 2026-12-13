import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const files=['engine/world-composition.js','data/creation-draft.js'];
const source=files.map(file=>fs.readFileSync(path.join(root,file),'utf8'));
const raw={presetId:'high_fantasy',name:'Mira Vale',worldComposition:{narrativeStyles:['cinematic'],narrativeControls:{sceneDetail:80},narrativePreferences:{
  perspective:'third_person',tense:'past',viewpoint:'protagonist_limited',dialogueStyle:'natural',playerAgency:'strict',
  content:{violence:'offscreen',romance:'fade_to_black',horror:'atmospheric',language:'clean'},
  avoidThemes:['animal cruelty','graphic torture'],notes:'Keep graphic material off-screen.'
}}};
const context={console,Date,Math,JSON,structuredClone,clone:value=>value===undefined?undefined:structuredClone(value),cl:(value,min,max)=>Math.max(min,Math.min(max,value))};
vm.createContext(context);for(const file of source)vm.runInContext(file,context);
const normalized=vm.runInContext(`normalizeCreationDraft(${JSON.stringify(raw)},{id:'high_fantasy'})`,context);
const envelope=context.createCreationDraftEnvelope(normalized,{draftId:'draft:i8-narrative',now:'2026-12-13T00:00:00.000Z'});
const checkpoint=context.createCreationDraftCheckpoint(envelope,'Narrative preferences baseline',{now:'2026-12-13T00:01:00.000Z'});
const edited=context.reviseCreationDraftEnvelope(checkpoint.envelope,{payload:{...checkpoint.envelope.payload,name:'Edited Mira'}},{now:'2026-12-13T00:02:00.000Z'});
const restored=context.restoreCreationDraftCheckpoint(edited,checkpoint.checkpoint.checkpointId,{now:'2026-12-13T00:03:00.000Z'});
assert.equal(restored.payload.worldComposition.narrativePreferences.perspective,'third_person');
assert.deepEqual(JSON.parse(JSON.stringify(restored.payload.worldComposition.narrativePreferences.avoidThemes)),['animal cruelty','graphic torture']);
const template=context.createCampaignCreationTemplate(restored,{name:'Narrative Preferences',templateId:'template:i8-narrative'});
const imported=context.instantiateCampaignCreationTemplate(JSON.parse(JSON.stringify(template)));
assert.equal(imported.payload.worldComposition.narrativePreferences.playerAgency,'strict');
assert.equal(imported.payload.worldComposition.narrativePreferences.content.romance,'fade_to_black');
const kv=new Map();
const storage={console,Date,Math,JSON,structuredClone,put:async(store,record)=>kv.set(record.k,JSON.parse(JSON.stringify(record))),get:async(store,key)=>kv.has(key)?JSON.parse(JSON.stringify(kv.get(key))):undefined,all:async()=>[...kv.values()].map(row=>JSON.parse(JSON.stringify(row))),del:async(store,key)=>kv.delete(key)};
vm.createContext(storage);for(const file of source)vm.runInContext(file,storage);
await storage.persistCreationDraftEnvelope(restored);await storage.persistCampaignCreationTemplate(template);
const fresh={console,Date,Math,JSON,structuredClone,put:storage.put,get:storage.get,all:storage.all,del:storage.del};
vm.createContext(fresh);for(const file of source)vm.runInContext(file,fresh);
const reload=await fresh.loadCreationDraftEnvelope(restored.draftId);
const templateReload=await fresh.loadCampaignCreationTemplate('template:i8-narrative');
assert.equal(reload.payload.worldComposition.narrativePreferences.viewpoint,'protagonist_limited');
assert.equal(reload.payload.worldComposition.narrativePreferences.content.violence,'offscreen');
assert.equal(templateReload.payload.worldComposition.narrativePreferences.notes,raw.worldComposition.narrativePreferences.notes);
console.log('PASS I8.6 narrative preferences survive checkpoint restore, JSON template import and durable draft reload');
