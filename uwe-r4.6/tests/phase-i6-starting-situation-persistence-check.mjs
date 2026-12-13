import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const context=vm.createContext({
  clone:value=>value===undefined?undefined:structuredClone(value),
  cl:(value,min,max)=>Math.max(min,Math.min(max,value)),
  console,structuredClone,Date,Map,Set,Array,Object,String,Number,Math,JSON
});
vm.runInContext(fs.readFileSync(path.join(root,'engine/character-system.js'),'utf8'),context,{filename:'character-system.vm.js'});
vm.runInContext(fs.readFileSync(path.join(root,'data/creation-draft.js'),'utf8'),context,{filename:'creation-draft.vm.js'});

const raw={
  presetId:'blank',variantId:'Standard',name:'Mira Vale',
  originName:'Frontier-born',factionName:'Northwatch Guild',factionRank:'Senior',factionStance:'Trusted',
  region:'North March',place:'Greyhaven',realmDanger:'High',
  houseName:'Vale House',houseRank:'Founding Line',startingSpouse:'Alex Rowan',
  startingBondName:'Tamsin Ashford',startingBondRole:'Mentor',
  startingItem:'Wayfarer Compass',startingTechnique:'Trail Sense',startingAsset:'Greyhaven Trading Post',
  openingNotes:'Begin at dawn beside the north gate.',
  characterAffiliations:[{id:'aff-1',name:'Northwatch Guild',type:'Guild',role:'Senior Scout',status:'Member',loyalty:'Strong',notes:'Oath-bound.'}],
  protagonistRelationships:[{id:'rel-1',targetCharacterId:'character:companion-1',name:'',type:'Trusted Ally',disposition:'Warm',trustLevel:82,description:'Shared expedition.'}],
  companions:[{id:'character:companion-1',control:'ai',identity:{name:'Tamsin Ashford',age:27,gender:'Woman'}}],
  additionalPlayerCharacters:[{id:'character:player-2',control:'player',identity:{name:'Rhea Vale',age:24,gender:'Woman'}}],
  characterResources:{entries:[
    {id:'resource:coins',name:'Silver Crowns',kind:'currency',category:'Currency',amount:'125',quantity:125},
    {id:'resource:estate',name:'Old Mill',kind:'asset',category:'Property',value:'500',income:10,upkeep:2,quantity:1}
  ],notes:'Inherited expedition supplies.'},
  worldComposition:{startingScenario:'frontier_arrival',openingEvent:'sealed_letter',customStartingScenarioText:'A winter caravan arrives.',customOpeningEventText:'A sealed letter is delivered.',modifiers:['academy'],premises:['academy_life']},
  extras:{origin_detail:'Raised near the old road'}
};
const first=vm.runInContext(`normalizeCreationDraft(${JSON.stringify(raw)},{id:'blank'})`,context);
const second=vm.runInContext(`normalizeCreationDraft(${JSON.stringify(first)},{id:'blank'})`,context);
const keys=['originName','factionName','factionRank','factionStance','region','place','realmDanger','houseName','houseRank','startingSpouse','startingBondName','startingBondRole','startingItem','startingTechnique','startingAsset','openingNotes'];
for(const key of keys) assert.equal(second[key],raw[key],`legacy starting field ${key} survives normalization`);
for(const key of ['characterAffiliations','protagonistRelationships','characterResources','worldComposition','extras']){
  assert.deepEqual(JSON.parse(JSON.stringify(second[key])),JSON.parse(JSON.stringify(first[key])),`${key} survives a second normalization pass`);
}
assert.equal(second.companions[0].id,'character:companion-1');
assert.equal(second.companions[0].control,'ai');
assert.equal(second.companions[0].identity.name,'Tamsin Ashford');
assert.equal(second.additionalPlayerCharacters[0].id,'character:player-2');
assert.equal(second.additionalPlayerCharacters[0].control,'player');
assert.equal(second.additionalPlayerCharacters[0].identity.name,'Rhea Vale');
assert.equal(second.characterResources.entries.length,2);
assert.equal(second.worldComposition.openingEvent,'sealed_letter');
console.log('PASS I6.5 all legacy and structured starting-context fields survive repeated CreationDraft normalization');
console.log('PASS I6.5 affiliation, party, resource and opening-situation records remain canonical and draft-backed');

const kv=new Map();
const storageContext={
  console,Date,Math,JSON,structuredClone,
  put:async(store,record)=>{if(store!=='kv')throw new Error('unexpected store');kv.set(record.k,JSON.parse(JSON.stringify(record)));},
  get:async(store,key)=>kv.has(key)?JSON.parse(JSON.stringify(kv.get(key))):undefined,
  all:async store=>[...kv.values()].map(value=>JSON.parse(JSON.stringify(value))),
  del:async(store,key)=>kv.delete(key)
};
vm.createContext(storageContext);
vm.runInContext(fs.readFileSync(path.join(root,'data/creation-draft.js'),'utf8'),storageContext);
const envelope=storageContext.createCreationDraftEnvelope(raw,{draftId:'draft:i6-starting-situation',now:'2026-12-13T00:00:00.000Z'});
const checkpointed=storageContext.createCreationDraftCheckpoint(envelope,'I6 starting context baseline',{now:'2026-12-13T00:01:00.000Z'});
assert.deepEqual(Array.from(storageContext.validateCreationDraftEnvelope(checkpointed.envelope)),[]);
const edited=storageContext.reviseCreationDraftEnvelope(checkpointed.envelope,{payload:{...checkpointed.envelope.payload,name:'Edited Mira'}},{now:'2026-12-13T00:02:00.000Z'});
const restoredEnvelope=storageContext.restoreCreationDraftCheckpoint(edited,checkpointed.checkpoint.checkpointId,{now:'2026-12-13T00:03:00.000Z'});
assert.equal(restoredEnvelope.payload.name,raw.name);
assert.equal(restoredEnvelope.payload.characterAffiliations[0].name,'Northwatch Guild');
assert.equal(restoredEnvelope.payload.companions[0].identity.name,'Tamsin Ashford');
assert.equal(restoredEnvelope.payload.characterResources.entries[1].name,'Old Mill');
const template=storageContext.createCampaignCreationTemplate(restoredEnvelope,{name:'I6 Starting Context',templateId:'template:i6-starting-context'});
const importedTemplate=storageContext.instantiateCampaignCreationTemplate(JSON.parse(JSON.stringify(template)));
assert.equal(importedTemplate.payload.factionName,raw.factionName);
assert.equal(importedTemplate.payload.protagonistRelationships[0].targetCharacterId,'character:companion-1');
assert.equal(importedTemplate.payload.worldComposition.customStartingScenarioText,raw.worldComposition.customStartingScenarioText);
await storageContext.persistCreationDraftEnvelope(restoredEnvelope);
await storageContext.persistCreationDraftEnvelope(checkpointed.envelope);
await storageContext.persistCampaignCreationTemplate(template);
const freshContext={console,Date,Math,JSON,structuredClone,put:storageContext.put,get:storageContext.get,all:storageContext.all,del:storageContext.del};
vm.createContext(freshContext);
vm.runInContext(fs.readFileSync(path.join(root,'data/creation-draft.js'),'utf8'),freshContext);
const reloadedEnvelope=await freshContext.loadCreationDraftEnvelope(restoredEnvelope.draftId);
const reloadedTemplate=await freshContext.loadCampaignCreationTemplate('template:i6-starting-context');
assert.equal(reloadedEnvelope.payload.startingAsset,raw.startingAsset);
assert.equal(reloadedEnvelope.payload.characterAffiliations[0].role,'Senior Scout');
assert.equal(reloadedEnvelope.payload.characterResources.entries[0].amount,'125');
assert.equal(reloadedTemplate.payload.startingTechnique,raw.startingTechnique);
console.log('PASS I6.5 starting context survives checkpoint restore, JSON template export/import and fresh-context durable reload');
