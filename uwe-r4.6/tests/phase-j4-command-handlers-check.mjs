import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const read=file=>fs.readFileSync(path.join(root,file),'utf8');
const context={
  console,JSON,Math,Number,String,Object,Array,Set,Map,structuredClone,
  clone:value=>value===undefined?undefined:structuredClone(value),
  awardXP:(S,delta)=>{S.char.xp=(S.char.xp||0)+delta;return delta;},
  applyResourceDelta:(S,id,delta)=>{if(!Object.prototype.hasOwnProperty.call(S.char.res,id))return null;S.char.res[id]+=delta;return delta;},
  applyAttributeDelta:(S,id,delta)=>{if(!Object.prototype.hasOwnProperty.call(S.char.attrs,id))return null;S.char.attrs[id]+=delta;return delta;},
  registerAtlasPlace:(S,raw)=>{if(!raw.name)return null;const id='place:'+raw.name.toLowerCase().replace(/[^a-z0-9]+/g,'-');S.atlas.places[id]={id,name:raw.name,parentId:raw.parentId||''};if(raw.visited)S.atlas.currentPlaceId=id;return S.atlas.places[id];},
  rgsCreateRelationship:(S,raw,options)=>{const id=raw.id;S.rgs.relationshipsById[id]={...raw,eventId:options.eventId,timestamp:options.timestamp};return {ok:true,relationship:S.rgs.relationshipsById[id]};},
  rgsUpdateRelationship:(S,id,changes,options)=>{if(!S.rgs.relationshipsById[id])return {ok:false,reason:'relationship_not_found'};Object.assign(S.rgs.relationshipsById[id],changes,{lastEventId:options.eventId});return {ok:true};},
  rgsApplySocialEffects:(S,input,options)=>{const pairId=input.fromCharacterId+'|'+input.toCharacterId;const journalId=pairId+'|'+input.sourceEventId;if(S.rgs.socialEffectJournal[journalId])return {ok:true,duplicate:true,dynamics:S.rgs.socialDynamicsById[pairId]};const dynamics=S.rgs.socialDynamicsById[pairId]||(S.rgs.socialDynamicsById[pairId]={id:pairId,fromCharacterId:input.fromCharacterId,toCharacterId:input.toCharacterId,affectionDelta:0,trustDelta:0,respectDelta:0,resentmentDelta:0,fearDelta:0});for(const [key,value] of Object.entries(input.effects))dynamics[key]=Math.max(-100,Math.min(100,dynamics[key]+value));dynamics.updatedAt=String(options.timestamp);S.rgs.socialEffectJournal[journalId]={id:journalId,sourceEventId:input.sourceEventId};return {ok:true,dynamics};},
  rgsCreateParentage:(S,raw,options)=>{if(raw.parentCharacterId===raw.childCharacterId)return {ok:false,reason:'self_parentage'};if(S.rgs.parentageById[raw.id])return {ok:false,reason:'duplicate_parentage'};S.rgs.parentageById[raw.id]={...raw,geneticContribution:raw.geneticContribution===true,eventId:options.eventId};return {ok:true,parentage:S.rgs.parentageById[raw.id]};},
  recordUweSkillPractice:(S,skill,options)=>{if(!S.progressionState)S.progressionState={events:[]};const track={id:'track:'+skill.id,level:2};S.progressionState.events.push({id:'generated',type:'practice',metadata:{skillId:skill.id}});return {track,advanced:true};},
  addMilestone:(S,title,detail)=>{if(!Array.isArray(S.char.milestones))S.char.milestones=[];if(!S.char.milestones.some(x=>x.title===title))S.char.milestones.push({title,detail,clock:'Year 1'});},
  normalizeStyleState:S=>{if(!S.style)S.style={};if(!Array.isArray(S.style.names))S.style.names=[];return S;},
  CHEAT_DEFAULT_STAGES:['Dormant','Awakening','Mastery'],
  BOND_TYPES:['wife','girlfriend','concubine','mistress','lover','spouse','ally','friend','mentor','rival','enemy','acquaintance'],
  ROMANTIC_BOND_ROLES:new Set(['wife','girlfriend','concubine','mistress','lover','spouse']),
  stableNameSlug:(value,fallback='item')=>String(value||'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')||fallback,
  formatClock:()=> 'Year 1',
  syncSpouseRecord:(S,id,name,title)=>{if(!S.family)S.family={spouses:[]};if(!S.family.spouses.some(x=>x.entityId===id))S.family.spouses.push({entityId:id,name,title});},
  ensureFamilyTie:()=> 'npc:kin'
};
vm.createContext(context);
vm.runInContext(read('engine/campaign-events.js'),context,{filename:'campaign-events.js'});
vm.runInContext(read('engine/campaign-command-handlers.js')+'\nglobalThis.__commands={queueCampaignEvent,processCampaignEvent};',context,{filename:'campaign-command-handlers.js'});
const api=context.__commands;
const state=()=>({
  t:50,char:{id:'character:protagonist',xp:10,tension:20,res:{stamina:50},attrs:{strength:10},loc:'Old Town',cheat:{stage:'Dormant',stages:['Dormant','Awakening','Mastery']}},style:{names:[]},
  economy:{marketMood:'stable',assets:[]},inventory:{items:[],techniques:[]},
  atlas:{places:{},routes:[],currentPlaceId:''},
  rgs:{relationshipsById:{},parentageById:{},socialDynamicsById:{},socialEffectJournal:{}},progressionState:{events:[]},campaignEvents:{schemaVersion:1,revision:0,pending:[],history:[]}
});
const world=state();
const operations=[
  {type:'character.xp_award',payload:{delta:15}},
  {type:'character.resource_delta',payload:{resourceId:'stamina',delta:-5}},
  {type:'character.attribute_delta',payload:{attributeId:'strength',delta:2}},
  {type:'character.tension_delta',payload:{delta:10}},
  {type:'atlas.place_register',payload:{name:'Greyhaven',parentName:'North March',visited:true,setCurrent:true}},
  {type:'inventory.item_add',payload:{id:'item:compass',name:'Wayfarer Compass',category:'Tool',quantity:1}},
  {type:'inventory.technique_add',payload:{id:'technique:trail-sense',name:'Trail Sense',rank:'Adept',mastery:30}},
  {type:'economy.market_mood',payload:{mood:'volatile'}},
  {type:'economy.asset_add',payload:{id:'asset:mill',name:'Old Mill',type:'property',value:500,incomePerCycle:10,upkeepPerCycle:2}},
  {type:'relationship.create',payload:{id:'relationship:ally',fromCharacterId:'character:protagonist',toCharacterId:'npc:ilyra',type:'trusted_ally',status:'active',visibility:'private'}},
  {type:'relationship.update',payload:{relationshipId:'relationship:ally',changes:{trust:75,notes:'Proven ally'}}},
  {type:'relationship.social_effect',payload:{fromCharacterId:'character:protagonist',toCharacterId:'npc:ilyra',effects:{affectionDelta:3,trustDelta:4}}},
  {type:'relationship.parentage_create',payload:{id:'parentage:heir',parentCharacterId:'character:protagonist',childCharacterId:'npc:heir',type:'legal',legalRecognition:'recognised',inheritanceEligible:true}},
  {type:'progression.skill_practice',payload:{skillId:'skill:tracking',skillName:'Tracking',amount:5}},
  {type:'character.milestone_add',payload:{title:'First Crossing',detail:'Crossed the northern pass'}},
  {type:'character.cheat_stage_advance',payload:{stage:'Awakening'}},
  {type:'style.name_add',payload:{name:'Greyhaven'}},
  {type:'relationship.bond_upsert',payload:{name:'Ilyra Venn',role:'ally',affectionDelta:4,trustDelta:6,note:'Trusted scout',family:{name:'Tarin Venn',relation:'sibling'}}},
  {type:'relationship.bond_upsert',payload:{name:'Selene Ardent',role:'spouse'}},
  {type:'family.child_add',payload:{name:'Ari Venn',age:4,aptitude:'Awakening'}}
];
const queued=api.queueCampaignEvent(world,{id:'event:gameplay-turn-50',type:'gameplay.patch',minute:50,actorId:'character:protagonist',participantIds:['character:protagonist'],visibility:'private',consequence:{type:'gameplay.patch.batch',payload:{operations}}});
assert.equal(queued.ok,true);
const applied=api.processCampaignEvent(world,'event:gameplay-turn-50');
assert.equal(applied.ok,true);
assert.equal(world.char.xp,25);
assert.equal(world.char.res.stamina,45);
assert.equal(world.char.attrs.strength,12);
assert.equal(world.char.tension,30);
assert.equal(world.char.loc,'Greyhaven');
assert.equal(world.atlas.currentPlaceId,'place:greyhaven');
assert.equal(world.atlas.places['place:greyhaven'].parentId,'place:north-march');
assert.equal(world.inventory.items[0].id,'item:compass');
assert.equal(world.inventory.items[0].qty,1);
assert.equal(world.inventory.techniques[0].id,'technique:trail-sense');
assert.equal(world.inventory.techniques[0].kind,'Art');
assert.equal(world.inventory.techniques[0].powerBonus,8);
assert.equal(world.economy.marketMood,'volatile');
assert.equal(world.economy.assets[0].incomePerCycle,10);
assert.equal(world.rgs.relationshipsById['relationship:ally'].eventId,'event:gameplay-turn-50:op:9');
assert.equal(world.rgs.relationshipsById['relationship:ally'].notes,'Proven ally');
assert.equal(world.rgs.socialDynamicsById['character:protagonist|npc:ilyra'].affectionDelta,3);
assert.equal(world.rgs.socialDynamicsById['character:protagonist|npc:ilyra'].trustDelta,4);
assert.equal(world.rgs.relationshipsById['relationship:ally'].lastEventId,'event:gameplay-turn-50:op:10');
assert.equal(world.rgs.parentageById['parentage:heir'].eventId,'event:gameplay-turn-50:op:12');
assert.equal(world.progressionState.events[0].id,'event:gameplay-turn-50:op:13:progression');
assert.equal(world.char.milestones[0].title,'First Crossing');
assert.equal(world.char.cheat.stage,'Awakening');
assert.deepEqual(world.style.names,['Greyhaven']);
assert.equal(world.rel['npc:ilyra-venn'].role,'ally');
assert.equal(world.rel['npc:ilyra-venn'].affection,59);
assert.equal(world.rel['npc:ilyra-venn'].trust,61);
assert.equal(world.rgs.relationshipsById['bond_ilyra-venn'].type,'ally');
assert.equal(world.rgs.socialDynamicsById['character:protagonist|npc:ilyra-venn'].trustDelta,6);
assert.equal(world.entityWriteOutbox.length,3);
assert.equal(world.rgs.relationshipsById['bond_selene-ardent'].type,'spouse');
assert.equal(world.family.spouses[0].entityId,'npc:selene-ardent');
assert.equal(world.family.children[0].entityId,'npc:ari-venn');
assert.equal(world.family.children[0].age,4);
assert.equal(world.rgs.parentageById['family_parentage_ari-venn'].type,'social');
assert.equal(world.rgs.parentageById['family_parentage_ari-venn'].geneticContribution,false);
assert.equal(world.entityWriteOutbox.length,3);
assert.equal(world.campaignEvents.history[0].status,'applied');
assert.equal(api.processCampaignEvent(world,'event:gameplay-turn-50').duplicate,true);
assert.equal(world.char.xp,25,'replaying the same batch must not repeat character effects');
assert.equal(world.rgs.socialDynamicsById['character:protagonist|npc:ilyra-venn'].trustDelta,6,'replay must not repeat social effects');
assert.equal(world.family.children.length,1,'replay must not duplicate children');
assert.equal(world.entityWriteOutbox.length,3,'replay must not duplicate outbox entries');

const rollback=state();
const failed=api.queueCampaignEvent(rollback,{id:'event:atomic-failure',type:'gameplay.patch',minute:50,consequence:{type:'gameplay.patch.batch',payload:{operations:[
  {type:'character.xp_award',payload:{delta:20}},
  {type:'relationship.bond_upsert',payload:{name:'Rollback NPC',role:'ally',trustDelta:10}},
  {type:'character.resource_delta',payload:{resourceId:'unknown',delta:5}}
]}}});
assert.equal(failed.ok,true);
const rejected=api.processCampaignEvent(rollback,'event:atomic-failure');
assert.equal(rejected.reason,'operation_rejected');
assert.equal(rollback.char.xp,10,'a failed later operation rolls back earlier candidate mutations');
assert.equal(rollback.char.res.stamina,50);
assert.equal(rollback.rel,undefined,'a later rejection rolls back bond compatibility projections');
assert.equal(rollback.entityWriteOutbox,undefined,'a later rejection rolls back pending entity writes');
assert.equal(rollback.campaignEvents.history[0].status,'rejected');

const unknown=state();
api.queueCampaignEvent(unknown,{id:'event:unknown-operation',type:'gameplay.patch',minute:50,consequence:{type:'gameplay.patch.batch',payload:{operations:[{type:'unknown.domain.change',payload:{}}]}}});
assert.equal(api.processCampaignEvent(unknown,'event:unknown-operation').reason,'unknown_operation');
assert.equal(unknown.char.xp,10);

const conflict=state();
api.queueCampaignEvent(conflict,{id:'event:item-conflict',type:'gameplay.patch',minute:50,consequence:{type:'gameplay.patch.batch',payload:{operations:[
  {type:'inventory.item_add',payload:{id:'item:same',name:'First Item'}},
  {type:'inventory.item_add',payload:{id:'item:same',name:'Different Item'}}
]}}});
assert.equal(api.processCampaignEvent(conflict,'event:item-conflict').reason,'operation_rejected');
assert.equal(conflict.inventory.items.length,0,'item identity conflicts roll back the complete batch');
console.log('PASS J4 typed character, location, inventory, economy, relationship update/social effects, parentage and progression handlers');
console.log('PASS J4 mixed command batches commit atomically and replay exactly once');
console.log('PASS J4 unknown operations and conflicting IDs fail closed without partial state mutation');

assert.ok(read('main.js').includes('//@include engine/campaign-command-handlers.js'),'typed domain handlers are included in the standalone build');
