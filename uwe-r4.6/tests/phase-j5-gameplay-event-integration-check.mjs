import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const read=file=>fs.readFileSync(path.join(root,file),'utf8');
const context={console,JSON,Math,Number,String,Object,Array,Set,Map,WeakSet,structuredClone,
  clone:value=>value===undefined?undefined:structuredClone(value)};
vm.createContext(context);
vm.runInContext(read('engine/campaign-events.js')+`
globalThis.__j5={
  queueCampaignEvent,processCampaignEvent,processDueCampaignEvents,
  validateCampaignEventPayload,projectCampaignEventsForViewer,
  registerCampaignEventHandler
};`,context,{filename:'campaign-events.js'});
const api=context.__j5;
const makeState=()=>({t:10,n:1,char:{id:'character:protagonist',xp:0},
  campaignEvents:{schemaVersion:1,revision:0,pending:[],history:[]}});
const validPayload={targetId:'npc:scout',effects:{trustDelta:2},tags:['social','scene']};
assert.equal(api.validateCampaignEventPayload(validPayload).ok,true,'bounded JSON payloads are accepted');
assert.equal(api.validateCampaignEventPayload({value:()=>{}}).reason,'payload_non_json_value');
assert.equal(api.validateCampaignEventPayload({value:NaN}).reason,'payload_non_finite_number');
assert.equal(api.validateCampaignEventPayload({value:'x'.repeat(12001)}).reason,'payload_string_limit');
assert.equal(api.validateCampaignEventPayload({items:Array(251).fill('x')}).reason,'payload_array_limit');
const cyclic={};cyclic.self=cyclic;
assert.equal(api.validateCampaignEventPayload(cyclic).reason,'payload_cycle_or_shared_reference');
const unsafe=JSON.parse('{"__proto__":{"polluted":true}}');
assert.equal(api.validateCampaignEventPayload(unsafe).reason,'payload_unsafe_key');
let deep={leaf:true};for(let i=0;i<14;i++)deep={child:deep};
assert.equal(api.validateCampaignEventPayload(deep).reason,'payload_depth_limit');

const state=makeState();
api.registerCampaignEventHandler('j5.test_effect',(candidate,event)=>{
  candidate.char.xp+=event.consequence.payload.amount;
  return {ok:true,applied:true,delta:event.consequence.payload.amount};
});
const queued=api.queueCampaignEvent(state,{id:'j5:event:001',type:'gameplay.action',minute:10,
  actorId:'character:protagonist',participantIds:['character:protagonist'],visibility:'private',
  consequence:{type:'j5.test_effect',payload:{amount:7,targetId:'npc:scout'}}});
assert.equal(queued.ok,true);
assert.equal(api.processCampaignEvent(state,'j5:event:001').ok,true);
assert.equal(state.char.xp,7);
assert.equal(state.campaignEvents.history[0].status,'applied');
assert.equal(api.processCampaignEvent(state,'j5:event:001').duplicate,true);
assert.equal(state.char.xp,7,'replayed gameplay event must not apply twice');

for(const [id,payload] of [
  ['function',{bad:()=>true}],
  ['oversize',{bad:'z'.repeat(12001)}],
  ['unsafe',unsafe],
  ['deep',deep]
]){
  const result=api.queueCampaignEvent(state,{id:'j5:invalid:'+id,type:'gameplay.action',minute:10,
    consequence:{type:'j5.test_effect',payload}});
  assert.equal(result.reason,'invalid_consequence_payload',id+' payload must be rejected before enqueue');
}
assert.equal(state.campaignEvents.pending.length,0,'invalid payloads never enter the event queue');

const future=makeState();
api.queueCampaignEvent(future,{id:'j5:event:future',type:'world.action',minute:20,
  consequence:{type:'j5.test_effect',payload:{amount:3}}});
assert.equal(api.processDueCampaignEvents(future).processed,0);
future.t=20;
assert.equal(api.processDueCampaignEvents(future).processed,1);
assert.equal(future.char.xp,3);

const rollback=makeState();
api.registerCampaignEventHandler('j5.test_reject',(candidate)=>{candidate.char.xp=999;return {ok:false,reason:'domain_rejected'};});
api.queueCampaignEvent(rollback,{id:'j5:event:reject',type:'gameplay.action',minute:10,
  consequence:{type:'j5.test_reject',payload:{}}});
assert.equal(api.processCampaignEvent(rollback,'j5:event:reject').reason,'domain_rejected');
assert.equal(rollback.char.xp,0,'rejected handler mutations must not leak from candidate state');

const visibility=makeState();
api.queueCampaignEvent(visibility,{id:'j5:event:private',type:'social.event',minute:10,
  actorId:'character:protagonist',participantIds:['npc:scout'],visibility:'private',
  consequence:{type:'j5.test_effect',payload:{amount:1}}});
assert.equal(api.projectCampaignEventsForViewer(visibility,'npc:scout').length,1);
assert.equal(api.projectCampaignEventsForViewer(visibility,'npc:outsider').length,0);

// Post-turn progression uses the canonical event processor, not direct turn mutations.
vm.runInContext(`
globalThis.__j5Calls=[];
function trainTechniques(S,input,log){S.char.techniquePractice=(S.char.techniquePractice||0)+1;log.push('technique-trained');}
function recordUweGameplaySkillPractice(S,input,log){S.char.skillPractice=(S.char.skillPractice||0)+1;return [{type:'stage_advanced',description:'Skill advanced'}];}
function checkPromotion(S,log){S.char.promotionChecks=(S.char.promotionChecks||0)+1;}
`,context);
vm.runInContext(read('engine/campaign-command-handlers.js'),context,{filename:'campaign-command-handlers.js'});
const progressionState=makeState();
api.queueCampaignEvent(progressionState,{id:'j5:post-turn:001',type:'gameplay.post_turn.progression',minute:10,
  actorId:'character:protagonist',visibility:'private',
  consequence:{type:'gameplay.post_turn.progression',payload:{input:'train sword',allowPractice:true}}});
assert.equal(api.processCampaignEvent(progressionState,'j5:post-turn:001').ok,true);
assert.equal(progressionState.char.techniquePractice,1);
assert.equal(progressionState.char.skillPractice,1);
assert.equal(progressionState.char.promotionChecks,1);
assert.equal(api.processCampaignEvent(progressionState,'j5:post-turn:001').duplicate,true);
assert.equal(progressionState.char.techniquePractice,1,'post-turn progression replay must not double-apply');
const turnSource=read('app/turns.js');
assert.ok(turnSource.includes("queueCampaignEvent(this.state"),'post-turn progression must be queued');
assert.ok(turnSource.includes('processCampaignEvent(this.state, progressionEventId)'),'post-turn progression must use canonical dispatch');
assert.ok(!turnSource.includes('trainTechniques(this.state'),'turn flow must not directly mutate technique mastery');
assert.ok(!turnSource.includes('recordUweGameplaySkillPractice(this.state'),'turn flow must not directly mutate skill progression');
assert.ok(!turnSource.includes('checkPromotion(this.state'),'turn flow must not directly advance stages');

// Structured player-action intent validation: stable IDs only; never create missing targets.
const actionState=makeState();
actionState.rel={'npc:scout':{name:'Scout',role:'ally'}};
actionState.npcRecords={'npc:scout':{id:'npc:scout',name:'Scout',status:'Active'}};
actionState.party={companions:[{id:'companion:guard',name:'Guard'}]};
actionState.inventory={items:[{id:'item:rope',name:'Rope'}],techniques:[]};
const actionBefore=JSON.stringify(actionState);
api.queueCampaignEvent(actionState,{id:'j5:action:valid',type:'gameplay.player_action',minute:10,
  actorId:'character:protagonist',participantIds:['character:protagonist'],visibility:'private',
  consequence:{type:'gameplay.player_action.validate',payload:{intent:{actionType:'talk',actorId:'character:protagonist',targetIds:['npc:scout']}}}});
const validAction=api.processCampaignEvent(actionState,'j5:action:valid');
assert.equal(validAction.ok,true,'valid structured player action should pass');
assert.equal(validAction.result.validated,true);
assert.deepEqual(JSON.parse(JSON.stringify(validAction.result.intent)),{actionType:'talk',actorId:'character:protagonist',targetIds:['npc:scout']});
assert.equal(JSON.stringify({...actionState,campaignEvents:undefined}),JSON.stringify({...JSON.parse(actionBefore),campaignEvents:undefined}),
  'intent validation must not mutate gameplay state');
for(const [id,intent,reason] of [
  ['actor',{actionType:'talk',actorId:'npc:unknown',targetIds:['npc:scout']},'unknown_actor'],
  ['target',{actionType:'talk',actorId:'character:protagonist',targetIds:['npc:missing']},'unknown_target'],
  ['kind',{actionType:'delete_campaign',actorId:'character:protagonist',targetIds:[]},'unsupported_action_type'],
  ['required',{actionType:'attack',actorId:'character:protagonist',targetIds:[]},'target_required']
]){
  const eventId='j5:action:'+id;
  api.queueCampaignEvent(actionState,{id:eventId,type:'gameplay.player_action',minute:10,
    actorId:'character:protagonist',visibility:'private',
    consequence:{type:'gameplay.player_action.validate',payload:{intent}}});
  const rejected=api.processCampaignEvent(actionState,eventId);
  assert.equal(rejected.ok,false,id+' intent must be rejected');
  assert.equal(rejected.reason,reason,id+' rejection reason');
}
const turnSourceForIntent=read('app/turns.js');
assert.ok(turnSourceForIntent.includes('opts.actionIntent !== undefined'),'turn flow accepts explicit structured player intent');
assert.ok(turnSourceForIntent.includes('gameplay.player_action.validate'),'turn flow validates intent through the canonical event engine');
assert.ok(turnSourceForIntent.includes('if (!checkedAction.ok || !checkedAction.result?.validated)'),'rejected player intent aborts before narration');

const patchSource=read('app/prompt-and-patch.js');
assert.ok(patchSource.includes("consequence:{type:'gameplay.patch.batch',payload:{operations:patchOperations}}"),
  'AI gameplay proposals must be wrapped in the typed atomic batch');
assert.ok(patchSource.includes('processCampaignEvent(S,patchEventId)'),
  'AI gameplay batch must be applied through the canonical campaign event processor');
assert.ok(patchSource.includes('processDueCampaignEvents(S)'),
  'scheduled gameplay/world events must be processed through the canonical due-event processor');
assert.ok(patchSource.includes('The proposed gameplay changes were rejected by the rules engine'),
  'rejected gameplay proposals must be visibly marked as unapplied in the returned narration');
assert.ok(patchSource.includes('Treat any claimed item, resource, attribute, location, relationship or progression changes from that proposal as unconfirmed.'),
  'narration must not present rejected patch effects as established campaign facts');
const commandSource=read('engine/campaign-command-handlers.js');
assert.ok(commandSource.includes("registerCampaignEventHandler('gameplay.patch.batch'"),
  'typed gameplay batch handler must be registered');

// UI producer audit: the current Story composer exposes free-text input and
// string-only suggestion chips, not typed action/target selections. Keep these
// paths narration-compatible; do not infer stable entity IDs from prose.
const paintSource=read('app/paint.js');
assert.ok(paintSource.includes('deriveDynamicSuggestions(S, turns, ents).map(s => s.action)'),
  'current suggestion producer exposes action prose, not structured entity references');
assert.ok(paintSource.includes('this.play(val);'),
  'free-text composer remains a free-text turn producer');
assert.ok(!paintSource.includes('actionIntent:'),
  'UI must not fabricate a structured intent without an explicit typed selection source');

console.log('PASS J5 bounded JSON-only gameplay event payload contract');
console.log('PASS J5 deterministic dispatch, duplicate replay, due scheduling and rollback');
console.log('PASS J5 atomic post-turn progression dispatch and replay idempotency');
console.log('PASS J5 structured player action actor/target validation and safe rejection');
console.log('PASS J5 private event projection and AI/player gameplay transaction integration contracts');
