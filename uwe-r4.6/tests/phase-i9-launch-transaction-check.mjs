import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const main=fs.readFileSync(path.join(root,'main.js'),'utf8');
const start=main.indexOf('async function launchCampaignFromDraft(');
const end=main.indexOf('// The main preset a world config came from',start);
assert.ok(start>=0&&end>start,'launch function source boundaries exist');
const source=main.slice(start,end)+'\nglobalThis.launchCampaignFromDraft=launchCampaignFromDraft;';

function makeContext(overrides={}){
  const {appOverrides={},...toolOverrides}=overrides;
  const events=[];
  let state={campaign:'previous'},undo=[{id:'undo-before'}];
  const app={
    setupMode:'basic',_campaignLaunchPending:false,
    get state(){return state;},set state(value){events.push('state:'+value.campaign);state=value;},
    get undoStack(){return undo;},set undoStack(value){events.push('undo:'+value.length);undo=value;},
    saveUndoHistory:async()=>{events.push('saveUndo');},
    applyAppearance:()=>events.push('appearance'),
    save:async()=>events.push('save'),
    play:async()=>events.push('play')
  };
  Object.assign(app,appOverrides);
  const context={
    app,events,clone:value=>value===undefined?undefined:structuredClone(value),
    persistCurrentCreationDraft:async(draft,mode,quiet)=>{events.push('persistDraft:'+mode);},
    buildCampaignCandidateFromDraft:(draft,preset,mode)=>{events.push('buildCandidate');return {preset,freshState:{campaign:'new'},candidateEntities:[],beginPrompt:'Start'};},
    all:async store=>{events.push('read:'+store);return [];},
    replaceCampaignRecords:async(records,state)=>{events.push('replaceRecords');return {previous:true};},
    restoreCampaignRecords:async snapshot=>{events.push('restoreRecords');},
    ...toolOverrides
  };
  vm.createContext(context);vm.runInContext(source,context);
  return {context,app,events,getState:()=>state,getUndo:()=>undo};
}
const preset={id:'world'};
const success=makeContext();
await success.context.launchCampaignFromDraft({name:'Mira'},preset);
assert.equal(success.getState().campaign,'new');
assert.ok(success.events.indexOf('persistDraft:guided')<success.events.indexOf('buildCandidate'));
assert.ok(success.events.indexOf('replaceRecords')<success.events.indexOf('state:new'));
assert.ok(success.events.indexOf('state:new')<success.events.indexOf('saveUndo'));
assert.ok(success.events.includes('play'));
assert.equal(success.app._campaignLaunchPending,false);

let saveCalls=0;let persistedDraft=null;
const rollback=makeContext({
  persistCurrentCreationDraft:async draft=>{persistedDraft=structuredClone(draft);rollback.events.push('persistDraft:guided');},
  appOverrides:{saveUndoHistory:async()=>{saveCalls++;rollback.events.push('saveUndo');if(saveCalls===1)throw new Error('simulated post-commit save failure');}},
  replaceCampaignRecords:async()=>{rollback.events.push('replaceRecords');return {previous:true};}
});
await assert.rejects(rollback.context.launchCampaignFromDraft({name:'Mira'},preset),/previous campaign was restored/);
assert.equal(rollback.getState().campaign,'previous');
assert.deepEqual(persistedDraft,{name:'Mira'},'draft remains durably recoverable after campaign rollback');
assert.ok(rollback.events.indexOf('persistDraft:guided')<rollback.events.indexOf('buildCandidate'));
assert.deepEqual(rollback.getUndo(),[{id:'undo-before'}]);
assert.ok(rollback.events.includes('restoreRecords'));
assert.ok(!rollback.events.includes('play'));
assert.equal(rollback.app._campaignLaunchPending,false);

let releaseReplace;
let enteredReplace;
const replaceEntered=new Promise(resolve=>{enteredReplace=resolve;});
const holdReplace=new Promise(resolve=>{releaseReplace=resolve;});
let persistCount=0;
const duplicate=makeContext({
  persistCurrentCreationDraft:async(draft,mode)=>{persistCount++;duplicate.events.push('persistDraft:'+mode);},
  replaceCampaignRecords:async()=>{duplicate.events.push('replaceRecords');enteredReplace();await holdReplace;return {previous:true};}
});
const first=duplicate.context.launchCampaignFromDraft({name:'Mira'},preset);
await replaceEntered;
const second=await duplicate.context.launchCampaignFromDraft({name:'Mira'},preset);
assert.equal(second,undefined);
assert.equal(persistCount,1,'second launch does not persist or commit a duplicate draft');
releaseReplace();
await first;
assert.equal(duplicate.getState().campaign,'new');
assert.equal(duplicate.app._campaignLaunchPending,false);
console.log('PASS I9.4 launch persists the latest draft and commits durable records before in-memory state');
console.log('PASS I9.4 post-commit failure restores previous campaign records, state and undo history');
console.log('PASS I9.4 duplicate launch requests are ignored while the first launch is pending');
