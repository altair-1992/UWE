import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const read=p=>fs.readFileSync(path.join(root,p),'utf8');

function makeHarness(){
  const entries=new Map();
  const localStorage={
    get length(){return entries.size;},
    key(i){return [...entries.keys()][i]??null;},
    getItem(k){return entries.get(String(k))??null;},
    setItem(k,v){entries.set(String(k),String(v));},
    removeItem(k){entries.delete(String(k));}
  };
  const capture={blob:null,anchor:null};
  class CapturedBlob { constructor(parts,options){this.parts=parts;this.type=options?.type||'';capture.blob=this;} }
  const context={
    localStorage,
    Blob:CapturedBlob,
    document:{createElement:()=>{capture.anchor={clicked:false,click(){this.clicked=true;}};return capture.anchor;}},
    URL:{createObjectURL:()=> 'blob:uwe-test',revokeObjectURL:()=>{}},
    setTimeout:()=>0,
    app:{cfg:{storageBackend:'localstorage'},state:{char:{name:'Existing campaign'}},profile:{theme:'existing'},undoStack:[]},
    clone:v=>v===undefined?undefined:structuredClone(v),
    scrubPlaceholderData:v=>v,
    normalizeCodexRecord:v=>v,
    normalizeState:v=>structuredClone(v),
    normalizeSystemPrompts:v=>v,
    ensureStyleRules:()=>{},
    sanitizeCampaignState:()=>{},
    notify:()=>{},
    console,Date,Map,Set,Promise,JSON,String,Array,Object,Number,Error,Math,structuredClone
  };
  vm.createContext(context);
  vm.runInContext(read('core/storage.js'),context,{filename:'core/storage.js'});
  vm.runInContext(read('app/save-io.js'),context,{filename:'app/save-io.js'});
  const app=context.app;
  app.saveUndoHistory=async()=>{};
  app.applyAppearance=()=>{};
  app.paint=()=>{};
  app.save=async function(){await context.put('kv',{k:'state',v:this.state});};
  return {context,app,capture};
}
const {context,app,capture}=makeHarness();

// Contract fixture A: pre-dataSchema envelope shape. This is deliberately a
// compatibility fixture, not a claim that it came from a user's historical file.
const legacy={
  version:'1.9d',
  state:{
    t:84,
    char:{id:'player',name:'Ari Vale',age:29,loc:'North Reach',xp:725,stage:3},
    family:{houseName:'Vale',spouses:[{entityId:'npc:sera',name:'Sera Vale'}],children:[{entityId:'npc:orin',name:'Orin Vale'}]},
    npcRecords:{'npc:sera':{id:'npc:sera',name:'Sera Vale',role:'spouse'},'npc:orin':{id:'npc:orin',name:'Orin Vale',role:'child'}},
    socialLinks:[{id:'spouse-1',fromId:'character:protagonist',toId:'npc:sera',type:'spouse',notes:'Publicly acknowledged'}],
    relationshipGraph:{version:1,edges:[{from:'player',to:'npc:sera',kind:'partner'}]},
    atlas:{currentPlaceId:'place:north-reach',places:{'place:north-reach':{id:'place:north-reach',name:'North Reach',visited:true}}},
    progression:{level:7,experience:725,unspentPoints:2},
    customCampaignField:{source:'legacy',payload:{keep:true}}
  },
  cfg:{fontSize:17,key:'must-not-import',prov:'must-not-import'},
  profile:{theme:'sepia',customProfileField:'preserve'},
  turns:[{id:1,text:'The caravan arrives.'},{id:2,text:'Sera reveals the letter.'}]
};
await app.importJSON({size:JSON.stringify(legacy).length,text:async()=>JSON.stringify(legacy)});
assert.equal(app.state.char.name,'Ari Vale');
assert.equal(app.state.t,84);
assert.equal(app.state.family.spouses[0].name,'Sera Vale');
assert.equal(app.state.family.children[0].entityId,'npc:orin');
assert.equal(app.state.npcRecords['npc:sera'].role,'spouse');
assert.equal(app.state.socialLinks[0].id,'spouse-1');
assert.equal(app.state.relationshipGraph.edges[0].kind,'partner');
assert.equal(app.state.atlas.currentPlaceId,'place:north-reach');
assert.equal(app.state.progression.unspentPoints,2);
assert.deepEqual(app.state.customCampaignField,{source:'legacy',payload:{keep:true}});
assert.deepEqual(Array.from(await context.all('turns'),x=>x.id),[1,2]);
assert.equal((await context.all('ents')).length,0,'omitted optional entity store normalizes to empty');
assert.equal((await context.all('codex')).length,0,'omitted optional codex store normalizes to empty');
assert.equal(app.cfg.fontSize,17);
assert.equal(app.cfg.key,undefined);
assert.equal(app.cfg.prov,undefined);
assert.equal(app.profile.customProfileField,'preserve');
console.log('PASS legacy-envelope import contract: character, relationship, family, progression, atlas, custom state and turn history preserved; absent stores accepted; provider secrets excluded');

// Contract fixture B: current exported envelope, including all campaign stores.
const current={
  version:'2.8',dataSchema:'uwe-campaign-2.8',exportedAt:'2026-12-12T00:00:00.000Z',
  state:{
    t:132,char:{id:'player',name:'Mira Thorn',age:34,xp:1400},
    socialLinks:[{id:'kin-1',fromId:'character:protagonist',toId:'npc:ilyra',type:'sibling'}],
    npcRecords:{'npc:ilyra':{id:'npc:ilyra',name:'Ilyra Thorn'}},
    family:{houseName:'Thorn',children:[]},
    campaignFlags:{chapter3:true,secretRoute:'open'},
    campaignEvents:{
      schemaVersion:1,revision:4,
      pending:[{id:'event:pending-save',type:'campaign.test',minute:133,createdMinute:132,actorId:'character:protagonist',participantIds:['npc:ilyra'],visibility:'secret',visibleToCharacterIds:['character:spy'],causeEventIds:['event:applied-save'],preconditions:[],consequence:{type:'test.noop',payload:{retain:true}},status:'pending',appliedMinute:null,outcome:null,rejectionReason:''}],
      history:[{id:'event:applied-save',type:'campaign.test',minute:100,createdMinute:100,actorId:'character:protagonist',participantIds:[],visibility:'public',visibleToCharacterIds:[],causeEventIds:[],preconditions:[],consequence:{type:'test.noop',payload:{}},status:'applied',appliedMinute:120,outcome:{ok:true},rejectionReason:''}]
    }
  },
  cfg:{fontSize:19,key:'bad',url:'https://attacker.invalid',model:'bad-model',prov:'bad-provider'},
  profile:{theme:'midnight',fontFamily:'serif'},
  turns:[{id:10,text:'Chapter one'},{id:11,text:'Chapter two'}],
  ents:[{id:'npc:ilyra',name:'Ilyra Thorn',kind:'character'}],
  codex:[{id:'codex:thorn',title:'House Thorn',body:'A long-standing family.'}]
};
await app.importJSON({size:JSON.stringify(current).length,text:async()=>JSON.stringify(current)});
assert.equal(app.state.char.name,'Mira Thorn');
assert.equal(app.state.socialLinks[0].type,'sibling');
assert.equal(app.state.campaignFlags.secretRoute,'open');
assert.equal(app.state.campaignEvents.pending[0].id,'event:pending-save');
assert.equal(app.state.campaignEvents.history[0].status,'applied');
await app.exportJSON();
assert.ok(capture.blob,'campaign export creates a JSON payload');
const exported=JSON.parse(capture.blob.parts[0]);
assert.equal(exported.state.campaignEvents.schemaVersion,1);
assert.equal(exported.state.campaignEvents.pending[0].id,'event:pending-save');
assert.equal(exported.state.campaignEvents.pending[0].visibility,'secret');
assert.equal(exported.state.campaignEvents.history[0].id,'event:applied-save');
assert.equal(exported.state.campaignEvents.history[0].appliedMinute,120);
assert.equal(capture.anchor.clicked,true);
const exportedText=JSON.stringify(exported);
await app.importJSON({size:exportedText.length,text:async()=>exportedText});
assert.equal(app.state.campaignEvents.pending[0].id,'event:pending-save');
assert.equal(app.state.campaignEvents.history[0].appliedMinute,120);
assert.deepEqual(Array.from(await context.all('turns'),x=>x.id),[10,11]);
assert.equal((await context.all('ents'))[0].id,'npc:ilyra');
assert.equal((await context.all('codex'))[0].id,'codex:thorn');
assert.equal(app.cfg.fontSize,19);
for(const key of ['key','url','model','prov']) assert.equal(app.cfg[key],undefined, `untrusted ${key} is never imported`);
assert.equal(app.profile.theme,'midnight');
console.log('PASS current-envelope import contract: campaign state, relationship graph, turns, entities, codex and safe preferences restored; provider settings excluded');

// Malformed optional stores must be rejected before replacing the active campaign.
const before=app.state.char.name;
const malformed={state:{char:{name:'Should not replace'}} ,turns:{not:'an array'}};
await assert.rejects(app.importJSON({size:JSON.stringify(malformed).length,text:async()=>JSON.stringify(malformed)}),/Invalid turns data/);
assert.equal(app.state.char.name,before,'invalid import leaves active in-memory campaign unchanged');
assert.equal((await context.get('kv','state')).v.char.name,before,'invalid import leaves persisted campaign unchanged');
console.log('PASS import preflight contract: malformed store rejected before campaign mutation');


// Increment 22: adversarial historical-envelope boundaries. Each campaign store is
// independently validated before any active state or persisted row is replaced.
const stableName=app.state.char.name;
const stableTurns=Array.from(await context.all('turns'),row=>row.id);
const stableEntities=Array.from(await context.all('ents'),row=>row.id);
const stableCodex=Array.from(await context.all('codex'),row=>row.id);
for (const store of ['turns','ents','codex']) {
  const invalid={state:{char:{name:'Must not commit'}}};
  invalid[store]=[{id:'duplicate',value:1},{id:'duplicate',value:2}];
  await assert.rejects(
    app.importJSON({size:JSON.stringify(invalid).length,text:async()=>JSON.stringify(invalid)}),
    new RegExp('Duplicate record ID in '+store)
  );
  assert.equal(app.state.char.name,stableName,store+' duplicate IDs must not replace active state');
  assert.deepEqual(Array.from(await context.all('turns'),row=>row.id),stableTurns);
  assert.deepEqual(Array.from(await context.all('ents'),row=>row.id),stableEntities);
  assert.deepEqual(Array.from(await context.all('codex'),row=>row.id),stableCodex);
}
for (const store of ['turns','ents','codex']) {
  const invalid={state:{char:{name:'Must not commit'}}};
  invalid[store]=[{id:'   ',value:1}];
  await assert.rejects(
    app.importJSON({size:JSON.stringify(invalid).length,text:async()=>JSON.stringify(invalid)}),
    new RegExp('Invalid record in '+store)
  );
  assert.equal(app.state.char.name,stableName,store+' invalid row must not replace active state');
}
await assert.rejects(
  app.importJSON({size:2,text:async()=>'{]'}),
  SyntaxError
);
assert.equal(app.state.char.name,stableName,'unparseable JSON must not replace active state');
console.log('PASS I4 Increment 22 adversarial envelope corpus: duplicate IDs and malformed rows independently rejected in turns/entities/codex; malformed JSON rejected; all pre-existing campaign stores remain unchanged');


// Increment 23: a failure after the campaign-store replacement must restore the
// complete prior campaign, including all three record stores and persisted state.
const rollbackSnapshot={
  name:app.state.char.name,
  state:await context.get('kv','state'),
  turns:Array.from(await context.all('turns'),row=>row.id),
  ents:Array.from(await context.all('ents'),row=>row.id),
  codex:Array.from(await context.all('codex'),row=>row.id)
};
let failNextSave=true;
app.save=async function(){
  if(failNextSave){failNextSave=false;throw new Error('simulated post-replacement save failure');}
  await context.put('kv',{k:'state',v:this.state});
};
const replacement={
  state:{char:{name:'Replacement campaign'}},
  turns:[{id:901,text:'replacement turn'}],
  ents:[{id:'replacement-entity',name:'Replacement'}],
  codex:[{id:'replacement-entry',title:'Replacement'}]
};
await assert.rejects(
  app.importJSON({size:JSON.stringify(replacement).length,text:async()=>JSON.stringify(replacement)}),
  /simulated post-replacement save failure/
);
assert.equal(app.state.char.name,rollbackSnapshot.name,'failed post-write import restores active state');
assert.equal((await context.get('kv','state')).v.char.name,rollbackSnapshot.name,'failed post-write import restores persisted state');
assert.deepEqual(Array.from(await context.all('turns'),row=>row.id),rollbackSnapshot.turns,'failed import restores turn history');
assert.deepEqual(Array.from(await context.all('ents'),row=>row.id),rollbackSnapshot.ents,'failed import restores entity records');
assert.deepEqual(Array.from(await context.all('codex'),row=>row.id),rollbackSnapshot.codex,'failed import restores codex records');
console.log('PASS I4 Increment 23 rollback contract: simulated failure after campaign-store replacement restores in-memory and persisted state plus turns/entities/codex');
