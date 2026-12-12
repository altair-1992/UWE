import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const rgsModules=[
 'engine/relationship-schema.js','engine/relationship-events.js','engine/relationship-graph.js',
 'engine/genealogy-engine.js','engine/relationship-kinship.js','engine/relationship-knowledge.js',
 'engine/relationship-reproduction.js','engine/relationship-culture.js','engine/relationship-legitimacy.js',
 'engine/relationship-dynasty.js'
];
const rgsSource=rgsModules.map(file=>fs.readFileSync(path.join(root,file),'utf8')).join('\n');
const storageSource=fs.readFileSync(path.join(root,'core/storage.js'),'utf8');
const stateSource=fs.readFileSync(path.join(root,'engine/state.js'),'utf8');

function makeLocalStorage(seed=new Map()){
 const data=seed;
 return {get length(){return data.size;},key:i=>[...data.keys()][i]??null,
  getItem:k=>data.has(String(k))?data.get(String(k)):null,
  setItem:(k,v)=>data.set(String(k),String(v)),removeItem:k=>data.delete(String(k)),
  clear:()=>data.clear(),_data:data};
}
function storageHarness(backend,localStorage){
 const context={localStorage,app:{cfg:{storageBackend:backend}},clone:v=>JSON.parse(JSON.stringify(v)),
  scrubPlaceholderData:v=>v,normalizeCodexRecord:v=>v,notify:()=>{},console,Date,Map,Set,Promise,JSON,String,Array,Object,Number,Error};
 vm.createContext(context);
 vm.runInContext(storageSource+'\n;globalThis.storageApi={put,get,del,all,memStore,getStorageSystem};',context);
 return context.storageApi;
}
function makeRgsApi(){
 const context={Date,Math,String,Number,Object,Array,Set,Map,WeakMap,JSON};
 vm.createContext(context);
 vm.runInContext(rgsSource+'\n;globalThis.rgsApi={rgsNormalizeState,rgsCreateRelationship,rgsCreateParentage,rgsUpdateRelationship,rgsEndRelationship,rgsGetKinshipBetween};',context);
 return context.rgsApi;
}
function campaign(){
 const S={t:100,char:{name:'Ari'},rel:{},npcRecords:{'npc:bela':{id:'npc:bela',name:'Bela'},'npc:child':{id:'npc:child',name:'Cato'}},
 party:{playerControlled:[],companions:[]}};
 makeRgsApi().rgsNormalizeState(S);
 return S;
}
async function exerciseBackend(backend){
 const shared=makeLocalStorage();
 const writer=storageHarness(backend,shared);
 const api=makeRgsApi();
 const S=campaign();
 const created=api.rgsCreateRelationship(S,{id:'r7-11-friendship',fromCharacterId:'character:protagonist',toCharacterId:'npc:bela',type:'friend',notes:'Met during the opening journey.'},{eventId:'r7-11-event-create',timestamp:100});
 assert.equal(created.ok,true,'canonical relationship creation succeeds');
 const parent=api.rgsCreateParentage(S,{id:'r7-11-parentage',parentCharacterId:'character:protagonist',childCharacterId:'npc:child',type:'biological',certainty:'confirmed'},{eventId:'r7-11-event-parent',timestamp:101});
 assert.equal(parent.ok,true,'canonical parentage creation succeeds');
 assert.ok(api.rgsGetKinshipBetween(S,'character:protagonist','npc:child').relations.some(x=>x.code==='child'));
 const beforeRevision=S.rgs.revision;
 await writer.put('kv',{k:'state',v:S});
 assert.ok(shared.getItem('uwe15_kv_state'),'campaign state written to durable backend');
 assert.equal(JSON.parse(shared.getItem('uwe15_kv_state')).v.rgs.relationshipsById['r7-11-friendship'].id,'r7-11-friendship');

 // New application/storage context: no in-memory Map is shared with the writer.
 const reader=storageHarness(backend,makeLocalStorage(shared._data));
 const stored=await reader.get('kv','state');
 assert.ok(stored?.v,'new storage context reads saved campaign');
 const restored=JSON.parse(JSON.stringify(stored.v));
 api.rgsNormalizeState(restored,{migrateLegacy:false});
 assert.equal(restored.rgs.relationshipsById['r7-11-friendship'].toCharacterId,'npc:bela');
 assert.equal(restored.rgs.parentageById['r7-11-parentage'].parentCharacterId,'character:protagonist');
 assert.equal(restored.rgs.parentageById['r7-11-parentage'].childCharacterId,'npc:child');
 assert.equal(restored.rgs.revision,beforeRevision,'RGS revision survives reload');
 assert.equal(restored.rgs.eventJournal.filter(e=>e.id==='r7-11-event-create').length,1,'event journal survives without duplicate events');
 assert.equal(api.rgsGetKinshipBetween(restored,'character:protagonist','npc:child').relations.some(x=>x.code==='child'),true,'kinship is re-derived after reload');

 // Mutate after reload, persist again, and confirm a third fresh context sees it.
 assert.equal(api.rgsUpdateRelationship(restored,'r7-11-friendship',{notes:'Updated after reload.'},{eventId:'r7-11-event-update',timestamp:120}).ok,true);
 await reader.put('kv',{k:'state',v:restored});
 const finalReader=storageHarness(backend,makeLocalStorage(shared._data));
 const finalRecord=await finalReader.get('kv','state');
 const finalState=JSON.parse(JSON.stringify(finalRecord.v));
 api.rgsNormalizeState(finalState,{migrateLegacy:false});
 assert.equal(finalState.rgs.relationshipsById['r7-11-friendship'].notes,'Updated after reload.');
 assert.equal(finalState.rgs.eventJournal.filter(e=>e.id==='r7-11-event-update').length,1);
 return {backend,relationshipCount:Object.keys(finalState.rgs.relationshipsById).length,parentageCount:Object.keys(finalState.rgs.parentageById).length,revision:finalState.rgs.revision};
}

const local=await exerciseBackend('localstorage');
console.log('PASS R7.11 LocalStorage save -> fresh-context reload -> normalize -> edit -> save -> second reload.');
const fallback=await exerciseBackend('indexeddb');
console.log('PASS R7.11 IndexedDB-unavailable fallback save/reload using credential-free LocalStorage mirror.');
assert.equal(local.relationshipCount,1);
assert.equal(fallback.parentageCount,1);

// Explicit IndexedDB-only mode must fail rather than falsely report a durable save
// when IndexedDB is absent; it must not silently fall back to LocalStorage.
{
 const shared=makeLocalStorage();
 const strict=storageHarness('indexeddb_only',shared);
 await assert.rejects(()=>strict.put('kv',{k:'state',v:{rgs:{relationshipsById:{}}}}),/IndexedDB is unavailable/);
 assert.equal(shared.getItem('uwe15_kv_state'),null);
 console.log('PASS R7.11 IndexedDB-only unavailable mode fails closed without a misleading LocalStorage save.');
}
console.log('PASS RGS R7.11 persistence/reload regression checks.');
