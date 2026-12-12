import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const read=file=>fs.readFileSync(path.join(root,file),'utf8');
const schema=read('engine/relationship-schema.js');
const auditSource=read('engine/relationship-audit.js');
const panelSource=read('app/rgs-integrity-audit-panel.js');
const main=read('main.js');
const dossier=read('app/character-relationship-dossier.js');
const context={Date,Math,String,Number,Object,Array,Set,Map,WeakMap,JSON};
const api=new Function('context',`
 const rgsCleanText=(value,max=1200)=>value===null||value===undefined||typeof value==='object'?'':String(value).trim().slice(0,max);
 ${schema}
 ${auditSource}
 return {rgsEmptyState,rgsResolveCharacterId,rgsRunIntegrityAudit};
`)(context);

const S={t:100,char:{name:'Ari'},party:{playerControlled:[{id:'character:protagonist'}],companions:[{id:'npc:a'},{id:'npc:b'}]},npcRecords:{},rel:{}};
S.rgs=api.rgsEmptyState();
const before=JSON.stringify(S);
let result=api.rgsRunIntegrityAudit(S);
assert.equal(result.ok,true,'fresh canonical RGS state must pass');
assert.equal(JSON.stringify(S),before,'audit must not mutate campaign state');

S.rgs.relationshipsById.one={id:'one',type:'friend',fromCharacterId:'npc:a',toCharacterId:'npc:b',status:'active'};
S.rgs.relationshipsById.two={id:'two',type:'friend',fromCharacterId:'npc:a',toCharacterId:'npc:b',status:'active'};
S.rgs.parentageById.p1={id:'p1',parentCharacterId:'npc:a',childCharacterId:'npc:b',type:'biological',status:'active',evidenceIds:[]};
S.rgs.parentageById.p2={id:'p2',parentCharacterId:'npc:b',childCharacterId:'npc:a',type:'biological',status:'active',evidenceIds:[]};
S.rgs.knowledgeById.k1={id:'k1',characterId:'npc:unknown',factId:'fact:hidden'};
S.rgs.evidenceById.e1={id:'e1',factId:'fact:x',recordedByCharacterId:'npc:unknown'};
S.rgs.rumoursById.rm1={id:'rm1',factId:'fact:x',claim:'A claim',createdByCharacterId:'npc:unknown',evidenceIds:['missing']};
S.rgs.eventJournal=[{id:'duplicate'},{id:'duplicate'}];
result=api.rgsRunIntegrityAudit(S);
const codes=new Set(result.findings.map(x=>x.code));
for(const code of ['duplicate_active_relationship','parentage_cycle','knowledge_character_missing','evidence_recorder_missing','rumour_creator_missing','rumour_evidence_missing','duplicate_event_id'])assert.ok(codes.has(code),'audit must report '+code);
assert.equal(result.ok,false,'blocking integrity errors must fail audit');

const missing={t:0,char:{name:'Ari'},party:{playerControlled:[],companions:[]},npcRecords:{},rgs:{relationshipsById:{}}};
result=api.rgsRunIntegrityAudit(missing);
assert.equal(result.ok,false,'malformed RGS stores must be reported');

class Node{
 constructor(tag){this.tag=tag;this.children=[];this.style={};this.listeners={};this.attributes={};this.text='';this.className='';this.type='';}
 setAttribute(k,v){this.attributes[k]=v;}
 addEventListener(k,fn){this.listeners[k]=fn;}
 append(...nodes){this.children.push(...nodes);}
 focus(){}
 remove(){this.removed=true;}
 set textContent(v){this.text=String(v);this.children=[];}
 get textContent(){return this.text+this.children.map(x=>x.textContent).join(' ');}
}
const document={body:new Node('body'),createElement:tag=>new Node(tag)};
const app={state:S};
new Function('app','document','notify','rgsRunIntegrityAudit',panelSource)(app,document,()=>{},api.rgsRunIntegrityAudit);
app.openRgsIntegrityAudit('character:protagonist');
assert.equal(document.body.children.length,1,'audit action must render a dialog');
assert.ok(document.body.textContent.includes('RGS Integration & Consistency Audit'));
assert.ok(document.body.textContent.includes('Integrity errors found'));
assert.ok(document.body.textContent.includes('Read-only audit'));
assert.ok(main.includes('//@include engine/relationship-audit.js'));
assert.ok(main.includes('//@include app/rgs-integrity-audit-panel.js'));
assert.ok(dossier.includes("textContent='RGS Integrity Audit'"));
assert.ok(dossier.includes('this.openRgsIntegrityAudit(id)'));
console.log('RGS R7.8 integration/audit acceptance: PASS');
