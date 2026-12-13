import fs from 'node:fs';import path from 'node:path';import vm from 'node:vm';import assert from 'node:assert/strict';import {fileURLToPath} from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..'),handlers={},calls=[];
const names=['rgsSetKnowledge','rgsRecordEvidence','rgsShareEvidence','rgsCreateParentageClaim','rgsDisputeParentage','rgsResolveParentageClaim','rgsRecordParentageDiscovery','rgsCreateRumour','rgsTransmitRumour','rgsUpdateRumourStatus','rgsCorrectRumour','rgsRetractRumour'];
const context={console,JSON,Math,Number,String,Object,Array,Set,Map,registerCampaignEventHandler:(t,f)=>handlers[t]=f,
 rgsCreateRelationship:(S,p,o)=>{calls.push(['relationship.create',p,o]);return {ok:true,relationship:{id:p.id}};},
 rgsCreatePartnership:(S,p,o)=>{calls.push(['partnership.create',p,o]);return {ok:true,relationship:{id:p.id}};},
 rgsUpdateRelationship:(S,id,p,o)=>{calls.push(['relationship.update',id,p,o]);return {ok:true};},
 rgsEndRelationship:(S,id,o)=>{calls.push(['relationship.end',id,o]);return {ok:true};},
 rgsChangePartnershipStatus:(S,id,status,o)=>{calls.push(['partnership.status',id,status,o]);return {ok:true};},
 rgsCreateParentage:(S,p,o)=>{calls.push(['parentage.create',p,o]);return {ok:true,parentage:{id:p.id}};},
 rgsUpdateParentage:(S,id,p,o)=>{calls.push(['parentage.update',id,p,o]);return {ok:true};},
 rgsEndParentage:(S,id,o)=>{calls.push(['parentage.end',id,o]);return {ok:true};},
 rgsUpsertHouse:(S,p,o)=>{calls.push(['house',p,o]);return {ok:true,house:{id:p.id}};},
 rgsUpsertSuccessionTitle:(S,p,o)=>{calls.push(['title',p,o]);return {ok:true,title:{id:p.id}};},
 rgsCreateInheritanceClaim:(S,p)=>{calls.push(['inheritance',p]);return {ok:true,claim:{id:p.id}};},
 rgsAssessSuccession:(S,p,policy,o)=>{calls.push(['assessment',p,policy,o]);return {ok:true,assessment:{id:'assessment-1'}};}
};
for(const name of names)context[name]=(...args)=>{calls.push([name,...args]);return {ok:true,record:{id:'record'},evidence:{id:'evidence'},rumour:{id:'rumour'},claim:{id:'claim'}};};
vm.createContext(context);vm.runInContext(fs.readFileSync(path.join(root,'engine/campaign-command-handlers.js'),'utf8'),context);
const S={t:90};
const cases=[
 ['relationship.create',{fromCharacterId:'npc:a',toCharacterId:'npc:b',type:'friend',subtype:'childhood'}],
 ['relationship.update',{relationshipId:'rel-1',changes:{notes:'edited',subtype:'trusted'}}],
 ['relationship.update_partnership',{relationshipId:'part-1',changes:{notes:'edited',subtype:'trusted'},status:'annulled'}],
 ['relationship.end',{relationshipId:'rel-1'}],
 ['relationship.partnership_status',{relationshipId:'part-1',status:'annulled'}],
 ['parentage.create',{parentCharacterId:'npc:a',childCharacterId:'npc:b',type:'social'}],
 ['parentage.update',{parentageId:'parent-1',changes:{notes:'updated',certainty:'probable'}}],
 ['parentage.end',{parentageId:'parent-1'}],
 ['knowledge.set',{characterId:'npc:a',factId:'fact:a',state:'known'}],
 ['evidence.record',{factId:'fact:a',description:'signed record'}],
 ['evidence.share',{evidenceId:'ev-1',actorCharacterId:'npc:a',characterIds:['npc:b']}],
 ['parentage.claim',{childCharacterId:'npc:b',parentCharacterId:'npc:a',state:'proposed'}],
 ['parentage.dispute',{parentageId:'edge-1',alternativeParentCharacterId:'npc:c'}],
 ['parentage.claim_resolve',{claimId:'claim-1',decision:'accept',reason:'verified'}],
 ['parentage.discovery',{factId:'parentage:edge-1',characterIds:['npc:a']}],
 ['rumour.create',{factId:'fact:a',claim:'A rumour',createdByCharacterId:'npc:a',characterIds:['npc:a']}],
 ['rumour.transmit',{rumourId:'rumour-1',senderCharacterId:'npc:a',recipientCharacterIds:['npc:b']}],
 ['rumour.status',{rumourId:'rumour-1',status:'resolved'}],
 ['rumour.correct',{rumourId:'rumour-1',createdByCharacterId:'npc:a',correctedClaim:'Correction'}],
 ['rumour.retract',{rumourId:'rumour-1',actorCharacterId:'npc:a',reason:'withdrawn'}]
];
for(const [type,payload] of cases){const out=handlers['gameplay.manual_rgs_mutation'](S,{id:'evt-'+type,minute:90,actorId:'character:protagonist',consequence:{payload:{type,payload}}});assert.equal(out.ok,true,type+' should route to its RGS operation');}
assert.equal(calls.length,cases.length+1,'composite partnership update applies details and lifecycle as two domain journal operations');
for(const [type,payload] of [
 ['house.upsert',{id:'house-a',name:'House A'}],
 ['title.upsert',{id:'title-a',houseId:'house-a',name:'Crown'}],
 ['inheritance.claim_create',{id:'claim-a',claimantCharacterId:'npc:a',subjectCharacterId:'npc:b',houseId:'house-a'}],
 ['succession.assess',{houseId:'house-a',subjectCharacterId:'npc:b',policy:{id:'default'}}]
]){
 const out=handlers['gameplay.manual_rgs_mutation'](S,{id:'evt-'+type,minute:90,actorId:'character:protagonist',consequence:{payload:{type,payload}}});
 assert.equal(out.ok,true,type+' should route to its dynasty operation');
}

assert.equal(handlers['gameplay.manual_rgs_mutation'](S,{id:'bad',consequence:{payload:{type:'arbitrary.raw_write',payload:{}}}}).ok,false);
const rel=fs.readFileSync(path.join(root,'app/rgs-relationship-manager.js'),'utf8');
const kem=fs.readFileSync(path.join(root,'app/rgs-knowledge-evidence-manager.js'),'utf8');
const dynasty=fs.readFileSync(path.join(root,'app/dynasty-management.js'),'utf8');
assert.ok(rel.includes('commitRgsMutation(mutationType,payload,focusId'));
assert.ok(!/rgs(?:Create|Update|End)Relationship\(S/.test(rel));
assert.ok(!/rgs(?:Create|Update|End)Parentage\(S/.test(rel));
assert.ok(kem.includes("run('knowledge.set'"));
assert.ok(!/run\(rgs(?:SetKnowledge|RecordEvidence|ShareEvidence|CreateRumour|TransmitRumour)/.test(kem));
assert.ok(dynasty.includes("commitMutation('inheritance.claim_create'"));
assert.ok(!/rgs(?:UpsertHouse|UpsertSuccessionTitle|CreateInheritanceClaim|AssessSuccession)\(S/.test(dynasty));
console.log('PASS J4.4 RGS admin mutation contracts: knowledge, evidence, parentage claim/dispute/resolution/discovery, rumours and admin UI writes are campaign-transaction routed.');
