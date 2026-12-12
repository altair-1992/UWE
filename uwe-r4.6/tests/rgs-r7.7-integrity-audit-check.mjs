import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const source=fs.readFileSync(path.join(root,'engine/relationship-audit.js'),'utf8');
const main=fs.readFileSync(path.join(root,'main.js'),'utf8');
const dossier=fs.readFileSync(path.join(root,'app/character-relationship-dossier.js'),'utf8');
const chars=new Set(['character:protagonist','npc:a','npc:b']);
const context={
 rgsResolveCharacterId:(_S,id)=>chars.has(id)?{ok:true,id}:{ok:false,reason:'unknown_character_id'},
 rgsRelationshipKey:x=>[x.type,x.subtype,x.fromCharacterId,x.toCharacterId].join('|')
};
const audit=new Function('rgsResolveCharacterId','rgsRelationshipKey',source+';return rgsRunIntegrityAudit;') (context.rgsResolveCharacterId,context.rgsRelationshipKey);
const base=()=>({t:10,rgs:{
 revision:7,
 relationshipsById:{},
 parentageById:{},
 parentageClaimsById:{},
 knowledgeById:{},
 evidenceById:{},
 rumoursById:{},
 housesById:{},
 inheritanceClaimsById:{},
 successionTitlesById:{},
 successionAssessmentsById:{},
 successionRulingsById:{},
 eventJournal:[],
 pendingEvents:[]
}});
let S=base();
let result=audit(S);
assert.equal(result.ok,true);
assert.equal(result.summary.errors,0);
assert.equal(S.rgs.revision,7,'audit does not mutate campaign revision');
S=base();
S.rgs.relationshipsById.r1={id:'r1',type:'friend',subtype:'',fromCharacterId:'npc:a',toCharacterId:'npc:b',status:'active'};
S.rgs.relationshipsById.r2={id:'r2',type:'friend',subtype:'',fromCharacterId:'npc:a',toCharacterId:'npc:b',status:'active'};
S.rgs.parentageById.p1={id:'p1',parentCharacterId:'npc:a',childCharacterId:'npc:b',type:'biological',status:'active',evidenceIds:[]};
S.rgs.parentageById.p2={id:'p2',parentCharacterId:'npc:b',childCharacterId:'npc:a',type:'biological',status:'active',evidenceIds:[]};
S.rgs.knowledgeById.k1={id:'k1',characterId:'npc:missing',factId:'fact:x'};
S.rgs.eventJournal=[{id:'evt:dup',type:'test',actorCharacterId:'npc:a'},{id:'evt:dup',type:'test',actorCharacterId:'npc:a'}];
result=audit(S);
const codes=new Set(result.findings.map(x=>x.code));
for(const code of ['duplicate_active_relationship','parentage_cycle','knowledge_character_missing','duplicate_event_id'])assert.ok(codes.has(code),code+' should be reported');
assert.equal(S.rgs.parentageById.p1.status,'active','audit does not mutate parentage');
assert.ok(main.includes('//@include engine/relationship-audit.js'));
assert.ok(main.includes('//@include app/rgs-integrity-audit-panel.js'));
assert.ok(dossier.includes('this.openRgsIntegrityAudit(id)'));
console.log('RGS R7.7 integrity audit checks: PASS');
