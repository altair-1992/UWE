import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const source = fs.readFileSync(path.join(root, 'app/rgs-relationship-manager.js'), 'utf8');
const main = fs.readFileSync(path.join(root, 'main.js'), 'utf8');
const dossier = fs.readFileSync(path.join(root, 'app/character-relationship-dossier.js'), 'utf8');

class Node {
  constructor(tag) { this.tag=tag; this.children=[]; this.style={}; this.attributes={}; this.listeners={}; this.value=''; this.type=''; this.className=''; this._text=''; }
  setAttribute(k,v){this.attributes[k]=v;}
  addEventListener(k,fn){this.listeners[k]=fn;}
  append(...items){for(const item of items){this.children.push(item);if(this.tag==='select'&&item.tag==='option'){if(item.selected||!this.value)this.value=item.value;}}}
  focus(){}
  scrollIntoView(){}
  remove(){this.removed=true;}
  click(){this.listeners.click?.({currentTarget:this,target:this});}
  set textContent(v){this._text=String(v);this.children=[];}
  get textContent(){return this._text+this.children.map(x=>x.textContent||'').join(' ');}
}
const document={body:new Node('body'),createElement:tag=>new Node(tag)};
const S={
  t:42,
  party:{playerControlled:[{id:'character:protagonist',identity:{name:'Ari'}}],companions:[{id:'npc:friend',identity:{name:'Bela'}}]},
  npcRecords:{},
  rgs:{relationshipsById:{},parentageById:{},eventJournal:[],revision:0}
};
const calls=[];
const app={state:S,async save(){return true;}};
const context={
  app,
  clone:value=>structuredClone(value),
  document,
  notify(){},
  rgsEnsureState:state=>state.rgs,
  rgsResolveCharacterId:(state,id)=>[...state.party.playerControlled,...state.party.companions].some(x=>x.id===id)?{ok:true,id}:{ok:false,reason:'missing'},
  rgsDossierCharacterName:(_state,id)=>id==='character:protagonist'?'Ari':'Bela',
  rgsCreateRelationship:(state,input,options)=>{calls.push({kind:'createRelationship',input,options});state.rgs.relationshipsById.rel1={id:'rel1',...input,status:'active'};return{ok:true};},
  rgsUpdateRelationship:(state,id,changes,options)=>{calls.push({kind:'updateRelationship',id,changes,options});return{ok:true};},
  rgsEndRelationship:(state,id,options)=>{calls.push({kind:'endRelationship',id,options});return{ok:true};},
  rgsCreateParentage:(state,input,options)=>{calls.push({kind:'createParentage',input,options});state.rgs.parentageById.parent1={id:'parent1',...input,status:'active'};return{ok:true};},
  rgsUpdateParentage:(state,id,changes,options)=>{calls.push({kind:'updateParentage',id,changes,options});return{ok:true};},
  rgsEndParentage:(state,id,options)=>{calls.push({kind:'endParentage',id,options});return{ok:true};}
};
app.commitRgsMutation=(type,payload,actorId)=>{
 const options={actorCharacterId:actorId};
 if(type==='relationship.create')return context.rgsCreateRelationship(S,payload,options);
 if(type==='parentage.create')return context.rgsCreateParentage(S,payload,options);
 if(type==='relationship.update')return context.rgsUpdateRelationship(S,payload.relationshipId,payload.changes,options);
 if(type==='relationship.end')return context.rgsEndRelationship(S,payload.relationshipId,options);
 if(type==='parentage.update')return context.rgsUpdateParentage(S,payload.parentageId,payload.changes,options);
 if(type==='parentage.end')return context.rgsEndParentage(S,payload.parentageId,options);
 return {ok:false};
};
new Function(...Object.keys(context),source)(...Object.values(context));
app.commitRgsMutation=(type,payload,actorId)=>{
 const options={actorCharacterId:actorId};
 if(type==='relationship.create')return context.rgsCreateRelationship(S,payload,options);
 if(type==='parentage.create')return context.rgsCreateParentage(S,payload,options);
 if(type==='relationship.update')return context.rgsUpdateRelationship(S,payload.relationshipId,payload.changes,options);
 if(type==='relationship.end')return context.rgsEndRelationship(S,payload.relationshipId,options);
 if(type==='parentage.update')return context.rgsUpdateParentage(S,payload.parentageId,payload.changes,options);
 if(type==='parentage.end')return context.rgsEndParentage(S,payload.parentageId,options);
 return {ok:false};
};
app.openRgsRelationshipManager('character:protagonist');
function findButton(root,label){if(root.tag==='button'&&root.textContent===label)return root;for(const child of root.children){const hit=findButton(child,label);if(hit)return hit;}return null;}
let button=findButton(document.body,'Create relationship');
assert.ok(button,'create relationship action is rendered');
button.click();
assert.equal(calls.at(-1).kind,'createRelationship');
assert.equal(calls.at(-1).input.fromCharacterId,'character:protagonist');
assert.equal(calls.at(-1).input.toCharacterId,'npc:friend');
assert.equal(calls.at(-1).options.actorCharacterId,'character:protagonist');

button=findButton(document.body,'Create parentage');
assert.ok(button,'create parentage action is rendered');
button.click();
assert.equal(calls.at(-1).kind,'createParentage');
assert.equal(calls.at(-1).input.parentCharacterId,'character:protagonist');
assert.equal(calls.at(-1).input.childCharacterId,'npc:friend');

assert.ok(main.includes('//@include app/rgs-relationship-manager.js'),'manager is included in application bundle');
assert.ok(dossier.includes("this.openRgsRelationshipManager(id)"),'character dossier opens the manager');
console.log('RGS R7.5 relationship manager integration check: PASS');
