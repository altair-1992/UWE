import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const source=fs.readFileSync(path.join(root,'app/rgs-relationship-manager.js'),'utf8');
const main=fs.readFileSync(path.join(root,'main.js'),'utf8');

class Node {
  constructor(tag){this.tag=tag;this.children=[];this.style={};this.attributes={};this.listeners={};this.value='';this.type='';this.className='';this._text='';this.removed=false;}
  setAttribute(k,v){this.attributes[k]=v;}
  addEventListener(k,fn){this.listeners[k]=fn;}
  append(...items){for(const item of items){this.children.push(item);if(this.tag==='select'&&item.tag==='option'&&(item.selected||!this.value))this.value=item.value;}}
  focus(){}
  scrollIntoView(){}
  remove(){this.removed=true;}
  async click(){return this.listeners.click?.({currentTarget:this,target:this});}
  set textContent(v){this._text=String(v);this.children=[];}
  get textContent(){return this._text+this.children.map(x=>x.textContent||'').join(' ');}
}
const document={body:new Node('body'),createElement:tag=>new Node(tag)};
const state={
 t:42,char:{name:'Ari'},
 party:{playerControlled:[{id:'character:protagonist',identity:{name:'Ari'}}],companions:[{id:'npc:friend',identity:{name:'Bela'}}]},
 npcRecords:{},rgs:{relationshipsById:{},parentageById:{},eventJournal:[],revision:0}
};
let saveCount=0,failSave=false;
const notices=[];
const calls=[];
const app={state,async save(){saveCount++;if(failSave)throw new Error('storage quota exceeded');}};
app.commitRgsMutation=(type,payload)=>{
 if(type==='relationship.create')return createRelationship(app.state,payload);
 if(type==='relationship.update')return updateRelationship(app.state,payload.relationshipId,payload.changes);
 if(type==='relationship.end')return endRelationship(app.state,payload.relationshipId);
 if(type==='parentage.create')return createParentage(app.state,payload);
 if(type==='parentage.update')return updateParentage(app.state,payload.parentageId,payload.changes);
 if(type==='parentage.end')return endParentage(app.state,payload.parentageId);
 return {ok:false,reason:'unsupported'};
};
const clone=value=>structuredClone(value);
const notify=(...args)=>notices.push(args);
const resolve=(_s,id)=>['character:protagonist','npc:friend'].includes(id)?{ok:true,id}:{ok:false,reason:'missing'};
const name=(_s,id)=>id==='character:protagonist'?'Ari':'Bela';
const mutate=(kind,store,id,input)=> (S,...args)=>{
 calls.push(kind);
 const record={id,...(input?args[0]:{})};
 if(kind.startsWith('create'))store[id]=record;
 else if(kind.startsWith('update'))store[id]={...store[id],...args[1]};
 else if(kind.startsWith('end'))store[id]={...store[id],status:'ended'};
 return {ok:true};
};
const createRelationship=(S,input)=>{S.rgs.relationshipsById.rel1={id:'rel1',...input,status:'active',secrecy:{level:'public'},publicRecognition:{status:'recognised'}};calls.push('createRelationship');return{ok:true};};
const updateRelationship=(S,id,changes)=>{S.rgs.relationshipsById[id]={...S.rgs.relationshipsById[id],...changes};calls.push('updateRelationship');return{ok:true};};
const endRelationship=(S,id)=>{S.rgs.relationshipsById[id].status='ended';calls.push('endRelationship');return{ok:true};};
const createParentage=(S,input)=>{S.rgs.parentageById.parent1={id:'parent1',...input,status:'active',secrecy:{level:'public'}};calls.push('createParentage');return{ok:true};};
const updateParentage=(S,id,changes)=>{S.rgs.parentageById[id]={...S.rgs.parentageById[id],...changes};calls.push('updateParentage');return{ok:true};};
const endParentage=(S,id)=>{S.rgs.parentageById[id].status='ended';calls.push('endParentage');return{ok:true};};
new Function('app','document','notify','clone','confirm','rgsEnsureState','rgsResolveCharacterId','rgsDossierCharacterName','rgsCreateRelationship','rgsUpdateRelationship','rgsEndRelationship','rgsCreateParentage','rgsUpdateParentage','rgsEndParentage',source)(
 app,document,notify,clone,()=>true,S=>S.rgs,resolve,name,createRelationship,updateRelationship,endRelationship,createParentage,updateParentage,endParentage
);
app.commitRgsMutation=(type,payload)=>{
 if(type==='relationship.create')return createRelationship(app.state,payload);
 if(type==='relationship.update')return updateRelationship(app.state,payload.relationshipId,payload.changes);
 if(type==='relationship.end')return endRelationship(app.state,payload.relationshipId);
 if(type==='parentage.create')return createParentage(app.state,payload);
 if(type==='parentage.update')return updateParentage(app.state,payload.parentageId,payload.changes);
 if(type==='parentage.end')return endParentage(app.state,payload.parentageId);
 return {ok:false,reason:'unsupported'};
};
function findButton(node,label){
 if(node.removed)return null;
 if(node.tag==='button'&&node.textContent===label)return node;
 for(const child of node.children){const hit=findButton(child,label);if(hit)return hit;}
 return null;
}
async function click(label){
 const button=[...document.body.children].reverse().map(node=>findButton(node,label)).find(Boolean);
 assert.ok(button,`button exists: ${label}`);
 await button.click();
}
function activeCount(store){return Object.keys(store).length;}

app.openRgsRelationshipManager('character:protagonist');
await click('Create relationship');
assert.equal(saveCount,1,'relationship creation awaits campaign save');
assert.equal(calls.at(-1),'createRelationship');
assert.ok(state.rgs.relationshipsById.rel1,'relationship is retained after successful save');

await click('Edit');
await click('Save relationship changes');
assert.equal(saveCount,2,'relationship update awaits campaign save');
assert.equal(calls.at(-1),'updateRelationship');

await click('End');
assert.equal(saveCount,3,'relationship end awaits campaign save');
assert.equal(state.rgs.relationshipsById.rel1.status,'ended');

await click('Create parentage');
assert.equal(saveCount,4,'parentage creation awaits campaign save');
assert.ok(state.rgs.parentageById.parent1);

await click('Edit notes / visibility');
await click('Save parentage changes');
assert.equal(saveCount,5,'parentage update awaits campaign save');

await click('End');
assert.equal(saveCount,6,'parentage end awaits campaign save');
assert.equal(state.rgs.parentageById.parent1.status,'ended');

// Failed durable writes must roll the in-memory campaign back and must not
// display a success state or close the active editor.
failSave=true;
const before=JSON.stringify(app.state);
await click('Create relationship');
assert.equal(JSON.stringify(app.state),before,'failed save restores complete pre-edit campaign state');
assert.ok(notices.some(x=>String(x[0]).includes('unsaved change was rolled back')),'failed save reports rollback');
assert.equal(activeCount(app.state.rgs.relationshipsById),1,'failed relationship creation leaves no unsaved record');

assert.ok(source.includes('commitRgsMutation(mutationType,payload,focusId'),'manager routes edits through campaign transactions');
assert.ok(source.includes('await this.save()'),'manager persists successful RGS operations');
assert.ok(source.includes('this.state=snapshot'),'manager rolls back failed persistence');
assert.ok(main.includes('//@include app/rgs-relationship-manager.js'),'manager is included in application bundle');
console.log('PASS RGS R7.10 relationship manager persistence and rollback acceptance.');
