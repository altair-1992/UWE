import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const source=fs.readFileSync(path.join(root,'app/rgs-knowledge-evidence-manager.js'),'utf8');
const main=fs.readFileSync(path.join(root,'main.js'),'utf8');
const dossier=fs.readFileSync(path.join(root,'app/character-relationship-dossier.js'),'utf8');
class Node{
 constructor(tag){this.tag=tag;this.children=[];this.style={};this.attributes={};this.listeners={};this.value='';this.type='';this.className='';this._text='';}
 setAttribute(k,v){this.attributes[k]=v;} addEventListener(k,fn){this.listeners[k]=fn;}
 append(...items){for(const item of items){this.children.push(item);if(this.tag==='select'&&item.tag==='option'&&(item.selected||!this.value))this.value=item.value;}}
 focus(){} remove(){this.removed=true;} click(){this.listeners.click?.({target:this,currentTarget:this});}
 set textContent(v){this._text=String(v);this.children=[];} get textContent(){return this._text+this.children.map(x=>x.textContent||'').join(' ');}
}
const document={body:new Node('body'),createElement:tag=>new Node(tag)};
const S={t:10,party:{playerControlled:[{id:'character:protagonist',identity:{name:'Ari'}}],companions:[{id:'npc:friend',identity:{name:'Bela'}}]},npcRecords:{},rgs:{knowledgeById:{'character:protagonist|parentage:knownParentage':{characterId:'character:protagonist',factId:'parentage:knownParentage',state:'known'}},evidenceById:{publicEvidence:{id:'publicEvidence',factId:'fact:public',type:'record',authenticity:'authentic',reliability:90,secrecy:'public',description:'Public archive'},hiddenEvidence:{id:'hiddenEvidence',factId:'fact:hidden',type:'document',authenticity:'unverified',reliability:40,secrecy:'secret',custodianCharacterId:'npc:friend',description:'Hidden sealed letter'}},parentageClaimsById:{ownClaim:{id:'ownClaim',kind:'claim',childCharacterId:'character:protagonist',parentCharacterId:'npc:friend',type:'biological',state:'proposed',assertedByCharacterId:'character:protagonist'},hiddenClaim:{id:'hiddenClaim',kind:'claim',childCharacterId:'npc:friend',parentCharacterId:'character:protagonist',type:'biological',state:'proposed',assertedByCharacterId:'npc:friend'}},parentageById:{hiddenParentage:{id:'hiddenParentage',status:'active',parentCharacterId:'character:protagonist',childCharacterId:'npc:friend'},knownParentage:{id:'knownParentage',status:'active',parentCharacterId:'character:protagonist',childCharacterId:'npc:friend'}},rumoursById:{},eventJournal:[]}};
const calls=[];
const context={
 app:{state:S},document,notify(){},clone:value=>structuredClone(value),
 rgsEnsureState:s=>s.rgs,
 rgsResolveCharacterId:(s,id)=>[...s.party.playerControlled,...s.party.companions].some(x=>x.id===id)?{ok:true,id}:{ok:false,reason:'unknown'},
 rgsDossierCharacterName:(_s,id)=>id,
 rgsSetKnowledge:(s,input,options)=>{calls.push({kind:'knowledge',input,options});return{ok:true};},
 rgsGetKnowledge:(s,id,factId)=>factId?(s.rgs.knowledgeById?.[`${id}|${factId}`]||null):Object.values(s.rgs.knowledgeById||{}).filter(x=>x.characterId===id),
 rgsListRumours:()=>[],
 rgsRecordEvidence:(s,input,options)=>{calls.push({kind:'evidence',input,options});return{ok:true};},
 rgsShareEvidence:(s,input,options)=>{calls.push({kind:'shareEvidence',input,options});return{ok:true};},
 rgsCreateParentageClaim:(s,input,options)=>{calls.push({kind:'parentageClaim',input,options});return{ok:true};},
 rgsDisputeParentage:(s,id,input,options)=>{calls.push({kind:'disputeParentage',id,input,options});return{ok:true};},
 rgsResolveParentageClaim:(s,id,decision,options)=>{calls.push({kind:'resolveClaim',id,decision,options});return{ok:true};},
 rgsRecordParentageDiscovery:(s,input,options)=>{calls.push({kind:'parentageDiscovery',input,options});return{ok:true};},
 rgsCreateRumour:(s,input,options)=>{calls.push({kind:'rumour',input,options});return{ok:true};},
 rgsTransmitRumour:(s,input,options)=>{calls.push({kind:'transmit',input,options});return{ok:true};},
 rgsUpdateRumourStatus:(s,id,status,options)=>{calls.push({kind:'rumourStatus',id,status,options});return{ok:true};},
 rgsCorrectRumour:(s,input,options)=>{calls.push({kind:'correctRumour',input,options});return{ok:true};},
 rgsRetractRumour:(s,input,options)=>{calls.push({kind:'retractRumour',input,options});return{ok:true};}
};
context.app.asyncSave = true;
context.app.save = async()=>true;
context.app.commitRgsMutation=(type,payload,actorId)=>{
 const options={actorCharacterId:actorId,timestamp:S.t};
 const map={
  'knowledge.set':()=>context.rgsSetKnowledge(S,payload,options),
  'evidence.record':()=>context.rgsRecordEvidence(S,payload,options),
  'evidence.share':()=>context.rgsShareEvidence(S,payload,options),
  'parentage.claim':()=>context.rgsCreateParentageClaim(S,payload,options),
  'parentage.dispute':()=>context.rgsDisputeParentage(S,payload.parentageId,payload,options),
  'parentage.claim_resolve':()=>context.rgsResolveParentageClaim(S,payload.claimId,payload.decision,options),
  'parentage.discovery':()=>context.rgsRecordParentageDiscovery(S,payload,options),
  'rumour.create':()=>context.rgsCreateRumour(S,payload,options),
  'rumour.transmit':()=>context.rgsTransmitRumour(S,payload,options),
  'rumour.status':()=>context.rgsUpdateRumourStatus(S,payload.rumourId,payload.status,options),
  'rumour.correct':()=>context.rgsCorrectRumour(S,payload,options),
  'rumour.retract':()=>context.rgsRetractRumour(S,payload,options)
 };
 return map[type]?.()||{ok:false};
};
new Function(...Object.keys(context),source)(...Object.values(context));
context.app.openRgsKnowledgeEvidenceManager('character:protagonist');
function find(root,label){if(root.tag==='button'&&root.textContent===label)return root;for(const x of root.children){const found=find(x,label);if(found)return found;}return null;}
let b=find(document.body,'Save character knowledge');assert.ok(b);b.click();
assert.equal(calls.at(-1).kind,'knowledge');assert.equal(calls.at(-1).input.characterId,'character:protagonist');
b=find(document.body,'Record evidence');assert.ok(b);b.click();
assert.equal(calls.at(-1).kind,'evidence');assert.equal(calls.at(-1).options.actorCharacterId,'character:protagonist');
b=find(document.body,'Create parentage claim');assert.ok(b);b.click();
assert.equal(calls.at(-1).kind,'parentageClaim');assert.equal(calls.at(-1).input.assertedByCharacterId,'character:protagonist');
b=find(document.body,'Create rumour');assert.ok(b);b.click();
assert.equal(calls.at(-1).kind,'rumour');assert.equal(calls.at(-1).input.createdByCharacterId,'character:protagonist');
assert.ok(!document.body.children[0].textContent.includes('hiddenEvidence'),'inaccessible secret evidence is not listed');
assert.ok(document.body.children[0].textContent.includes('publicEvidence'),'public evidence is listed');
assert.ok(document.body.children[0].textContent.includes('ownClaim'),'character-authored claim is listed');
assert.ok(!document.body.children[0].textContent.includes('hiddenClaim'),'another character claim is not listed without knowledge');
assert.ok(!document.body.children[0].textContent.includes('hiddenParentage'),'being named as a parent does not reveal a hidden parentage record');
assert.ok(document.body.children[0].textContent.includes('knownParentage'),'explicitly known parentage remains available for review');
assert.ok(main.includes('//@include app/rgs-knowledge-evidence-manager.js'));
assert.ok(dossier.includes('this.openRgsKnowledgeEvidenceManager(id)'));
console.log('RGS R8.3 parentage projection knowledge-boundary check: PASS');
