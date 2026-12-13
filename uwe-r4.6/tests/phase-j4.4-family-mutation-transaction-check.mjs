import fs from 'node:fs';import path from 'node:path';import vm from 'node:vm';import assert from 'node:assert/strict';import {fileURLToPath} from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..'),handlers={},calls=[];
const context={console,JSON,Math,Number,String,Object,Array,Set,Map,globalThis:null,
 registerCampaignEventHandler:(type,fn)=>handlers[type]=fn,
 rgsCreateRelationship:(S,p,o)=>{calls.push(['relationship.create',p,o]);return {ok:true,relationship:{id:p.id||'rel-1'}};},
 rgsCreatePartnership:(S,p,o)=>{calls.push(['relationship.partnership.create',p,o]);return {ok:true,relationship:{id:p.id||'partnership-1'}};},
 rgsUpdateRelationship:(S,id,changes,o)=>{calls.push(['relationship.update',id,changes,o]);return {ok:true};},
 rgsEndRelationship:(S,id,o)=>{calls.push(['relationship.end',id,o]);return {ok:true};},
 rgsChangePartnershipStatus:(S,id,status,o)=>{calls.push(['partnership.status',id,status,o]);return {ok:true};},
 rgsCreateParentage:(S,p,o)=>{calls.push(['parentage.create',p,o]);return {ok:true,parentage:{id:p.id||'parentage-1'}};},
 rgsCreateParentageClaim:(S,p,o)=>{calls.push(['parentage.claim',p,o]);return {ok:true,claim:{id:p.id||'claim-1'}};},
 rgsDisputeParentage:(S,id,p,o)=>{calls.push(['parentage.dispute',id,p,o]);return {ok:true,claim:{id:p.id||'dispute-1'}};},
 rgsCorrectParentage:(S,id,p,o)=>{calls.push(['parentage.correct',id,p,o]);return {ok:true,parentage:{id:p.id||'replacement-1'}};},
 rgsUpdateParentage:(S,id,p,o)=>{calls.push(['parentage.update',id,p,o]);return {ok:true};},
 rgsEndParentage:(S,id,o)=>{calls.push(['parentage.end',id,o]);return {ok:true};}
};context.globalThis=context;
vm.createContext(context);vm.runInContext(fs.readFileSync(path.join(root,'engine/campaign-command-handlers.js'),'utf8'),context);
const S={t:77};
const invoke=(type,payload,id)=>handlers['gameplay.manual_social_mutation'](S,{id,minute:77,actorId:'character:protagonist',consequence:{payload:{type,payload}}});
for(const [type,payload] of [
 ['parentage.create',{parentCharacterId:'npc:a',childCharacterId:'npc:b',type:'biological',source:'birth record'}],
 ['parentage.claim',{childCharacterId:'npc:b',parentCharacterId:'npc:a',state:'proposed',evidence:['archive']}],
 ['parentage.dispute',{parentageId:'edge-1',alternativeParentCharacterId:'npc:c',source:'test'}],
 ['parentage.correct',{parentageId:'edge-1',parentCharacterId:'npc:c',type:'biological',reason:'new evidence'}],
 ['parentage.update',{parentageId:'edge-1',changes:{notes:'revised'}}],
 ['parentage.end',{parentageId:'edge-1'}],
 ['relationship.end',{relationshipId:'rel-1'}],
 ['relationship.partnership_status',{relationshipId:'part-1',status:'annulled'}],
 ['relationship.create',{fromCharacterId:'npc:a',toCharacterId:'npc:b',type:'friend',notes:'friend'}],
 ['relationship.update',{relationshipId:'rel-1',changes:{notes:'updated'}}]
]){
 const result=invoke(type,payload,'evt-'+type);
 assert.equal(result.ok,true, type+' should be applied');
}
assert.equal(calls.length,10);
assert.equal(invoke('parentage.correct',{parentageId:'x',parentCharacterId:'npc:b',reason:''},'bad').ok,false);
assert.equal(invoke('relationship.partnership_status',{relationshipId:'x',status:'invalid'},'bad2').ok,false);
console.log('PASS J4.4 family/social mutation transaction coverage: parentage create/claim/dispute/correct/update/end, relationship create/update/end and partnership status are routed through the campaign event handler.');
