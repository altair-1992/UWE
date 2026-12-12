import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const read=p=>fs.readFileSync(path.join(root,p),'utf8');
function harness(){
  const entries=new Map();
  const localStorage={
    get length(){return entries.size;},
    key(i){return [...entries.keys()][i]??null;},
    getItem(k){return entries.get(String(k))??null;},
    setItem(k,v){entries.set(String(k),String(v));},
    removeItem(k){entries.delete(String(k));}
  };
  const context={
    localStorage,app:{cfg:{storageBackend:'localstorage'},state:{char:{name:'Old'}},profile:{theme:'old'},undoStack:[{id:'old'}]},
    clone:v=>v===undefined?undefined:structuredClone(v),scrubPlaceholderData:v=>v,
    normalizeCodexRecord:v=>v,normalizeState:v=>structuredClone(v),normalizeSystemPrompts:v=>v,
    ensureStyleRules:()=>{},sanitizeCampaignState:()=>{},notify:()=>{},console,
    Date,Map,Set,Promise,JSON,String,Array,Object,Number,Error,Math,structuredClone
  };
  vm.createContext(context);
  vm.runInContext(read('core/storage.js'),context,{filename:'core/storage.js'});
  vm.runInContext(read('app/save-io.js'),context,{filename:'app/save-io.js'});
  const app=context.app;
  app.saveUndoHistory=async()=>{};
  app.applyAppearance=()=>{};
  app.paint=()=>{};
  let failNextSave=true;
  app.save=async function(){
    if(failNextSave){failNextSave=false;throw new Error('simulated post-import save failure');}
    await context.put('kv',{k:'state',v:this.state});
  };
  return {context,app,localStorage,entries};
}

const {context,app,localStorage}=harness();
await context.put('kv',{k:'state',v:{char:{name:'Old'}}});
await context.put('turns',{id:'old-turn',text:'keep old'});
await context.put('ents',{id:'old-entity',name:'keep entity'});
await context.put('codex',{id:'old-codex',name:'keep codex'});
const incoming={
  state:{char:{name:'Imported'}},
  turns:[{id:'new-turn',text:'new'}],
  ents:[{id:'new-entity',name:'new'}],
  codex:[{id:'new-codex',name:'new'}],
  cfg:{key:'MUST-NOT-IMPORT',prov:'untrusted-provider'},
  profile:{theme:'new'}
};
await assert.rejects(
  app.importJSON({size:JSON.stringify(incoming).length,text:async()=>JSON.stringify(incoming)}),
  /simulated post-import save failure/
);
for(const store of ['turns','ents','codex']){
  const rows=await context.all(store);
  assert.deepEqual(Array.from(rows,x=>x.id),[`old-${store==='turns'?'turn':store==='ents'?'entity':'codex'}`],`${store} records restored after failure`);
}
assert.equal(app.state.char.name,'Old','in-memory campaign state restored');
assert.equal(app.cfg.key,undefined,'untrusted credential never imported');
assert.equal(app.cfg.prov,undefined,'provider routing never imported');
assert.equal(app.profile.theme,'old','profile restored after failed import');
const state=await context.get('kv','state');
assert.equal(state.v.char.name,'Old','persisted state record restored');
assert.equal((await context.all('turns')).some(x=>x.id==='new-turn'),false);
console.log('PASS I4 executable campaign import rollback: all campaign stores, persisted state, in-memory state, profile and provider settings restored after a simulated post-write failure');


// A clean import commits the new campaign but still refuses provider secrets/routing from the file.
const validImport={
  state:{char:{name:'Committed Campaign'}},
  turns:[{id:'committed-turn',text:'committed'}],
  ents:[{id:'committed-entity',name:'committed'}],
  codex:[{id:'committed-codex',name:'committed'}],
  cfg:{key:'UNTRUSTED-KEY',prov:'untrusted-provider',model:'untrusted-model',fontSize:18},
  profile:{theme:'new'}
};
await app.importJSON({size:JSON.stringify(validImport).length,text:async()=>JSON.stringify(validImport)});
assert.equal(app.state.char.name,'Committed Campaign');
assert.deepEqual(Array.from(await context.all('turns'),x=>x.id),['committed-turn']);
assert.deepEqual(Array.from(await context.all('ents'),x=>x.id),['committed-entity']);
assert.deepEqual(Array.from(await context.all('codex'),x=>x.id),['committed-codex']);
assert.equal(app.cfg.key,undefined);
assert.equal(app.cfg.prov,undefined);
assert.equal(app.cfg.model,undefined);
assert.equal(app.cfg.fontSize,18,'safe non-provider configuration remains importable');
assert.equal(app.profile.theme,'new');
assert.equal((await context.get('kv','state')).v.char.name,'Committed Campaign');
console.log('PASS I4 executable campaign import success: campaign replacement commits, safe preferences import, and provider credentials/routing remain excluded');

const revisionBeforeStaleImport = await context.get('kv', 'campaignRevision');
const campaignBeforeStaleImport = (await context.get('kv', 'state')).v.char.name;
const staleTurnIds = Array.from(await context.all('turns'), row => row.id);
app._campaignRevision = Math.max(0, Number(revisionBeforeStaleImport?.v) || 0) - 1;
const staleIncoming = { state:{char:{name:'Must Not Replace'}}, turns:[{id:'stale-import-turn'}], ents:[], codex:[] };
await assert.rejects(
  app.importJSON({size:JSON.stringify(staleIncoming).length,text:async()=>JSON.stringify(staleIncoming)}),
  error => error?.code === 'UWE_SAVE_CONFLICT'
);
assert.equal((await context.get('kv','state')).v.char.name,campaignBeforeStaleImport,'stale import leaves persisted state unchanged');
assert.deepEqual(Array.from(await context.all('turns'),row=>row.id),staleTurnIds,'stale import leaves turns unchanged');
assert.equal((await context.get('kv','campaignRevision')).v,revisionBeforeStaleImport.v,'stale import does not advance revision');
console.log('PASS I4 stale import preflight: a stale LocalStorage-backed tab is rejected before campaign records are modified');

