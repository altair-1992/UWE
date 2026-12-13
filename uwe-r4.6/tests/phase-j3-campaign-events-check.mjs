import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const read=file=>fs.readFileSync(path.join(root,file),'utf8');
const context={console,JSON,Math,Number,String,Object,Array,Set,Map,structuredClone,
  cl:(value,min,max)=>Math.max(min,Math.min(max,value)),
  clone:value=>value===undefined?undefined:structuredClone(value)};
vm.createContext(context);
vm.runInContext(read('engine/state.js'),context,{filename:'state.js'});
vm.runInContext(read('engine/campaign-state-contract.js'),context,{filename:'campaign-state-contract.js'});
vm.runInContext(read('engine/world-sim.js')+'\nglobalThis.__world={findWorldEventCauses};',context,{filename:'world-sim.js'});
vm.runInContext(read('engine/campaign-events.js')+'\nglobalThis.__events={normalizeCampaignEventState,normalizeCampaignEventRecord,queueCampaignEvent,processCampaignEvent,projectCampaignEventsForViewer,validateCampaignEventPreconditions,processDueCampaignEvents};',context,{filename:'campaign-events.js'});
const api=context.__events;
const contract=vm.runInContext('validateUweCampaignStateContract',context);
const makeState=()=>({
  campaignStateVersion:1,t:50,n:1,
  worldConfig:{calendar:{minutesPerDay:1440,daysPerYear:365,startYear:1000}},
  char:{id:'character:protagonist',name:'Mira'},
  party:{playerControlled:[],companions:[]},
  rel:{npc1:{name:'Tamsin'}},npcRecords:{npc1:{id:'npc1',name:'Tamsin'}},
  rgs:{schemaVersion:4,relationshipsById:{},eventJournal:[]},
  worldSim:{lastSimulatedMinute:40,totalTicks:1,factions:{guild:{id:'guild',name:'Northwatch'}},settlements:{}},
  inventory:{items:[],techniques:[]},economy:{assets:[]},atlas:{places:{},routes:[]},
  campaignEvents:{schemaVersion:1,revision:0,pending:[],history:[]}
});
const state=makeState();
api.queueCampaignEvent(state,{id:'event:prior',type:'story.beat',minute:40,visibility:'public',consequence:{type:'test.noop'}});
api.processCampaignEvent(state,'event:prior',{'test.noop':()=>({ok:true})});
assert.equal(state.campaignEvents.history[0].status,'applied');
const input={id:'event:join-guild',type:'faction.membership',minute:50,actorId:'character:protagonist',participantIds:['npc1','npc1'],visibility:'private',visibleToCharacterIds:['character:protagonist'],causeEventIds:['event:prior','event:prior'],preconditions:[{type:'entity_exists',entityType:'faction',entityId:'guild'},{type:'entity_exists',entityType:'npc',entityId:'npc1'}],consequence:{type:'test.increment',payload:{by:2}}};
const queued=api.queueCampaignEvent(state,input);
assert.equal(queued.ok,true);
assert.equal(queued.event.participantIds.length,1);
assert.deepEqual(Array.from(queued.event.causeEventIds),['event:prior']);
assert.equal(api.queueCampaignEvent(state,input).duplicate,true);
assert.equal(state.campaignEvents.pending.length,1);
assert.equal(api.queueCampaignEvent(state,{...input,id:'event:self-cause',causeEventIds:['event:self-cause']}).reason,'self_causation');
assert.equal(api.queueCampaignEvent(state,{...input,id:'event:unknown-cause',causeEventIds:['event:missing']}).reason,'invalid_cause_event');
const handler={ 'test.increment':(candidate,event)=>{candidate.counter=(candidate.counter||0)+event.consequence.payload.by;return {ok:true,value:candidate.counter};} };
const applied=api.processCampaignEvent(state,'event:join-guild',handler);
assert.equal(applied.ok,true);
assert.equal(state.counter,2);
assert.equal(state.campaignEvents.pending.length,0);
assert.equal(state.campaignEvents.history[0].status,'applied');
assert.equal(api.processCampaignEvent(state,'event:join-guild',handler).duplicate,true);
assert.equal(state.counter,2,'duplicate application must not repeat consequences');

assert.deepEqual(Array.from(context.__world.findWorldEventCauses({history:[{id:'legacy-world-id',campaignEventId:'event:canonical-cause',actor:'Mira',location:'Greyhaven'}]},{actor:'Mira'})),['event:canonical-cause']);
assert.deepEqual(Array.from(context.__world.findWorldEventCauses({history:[{id:'legacy-world-id',actor:'Mira',location:'Greyhaven'}]},{actor:'Mira'})),['legacy-world-id']);
const worldState=makeState();
worldState.worldSim.events=[{id:'proposal-1',minute:50,actor:'Night Watcher',location:'Greyhaven',summary:'The guild recruits a new scout.',canonStatus:'unconfirmed',consequence:{type:'faction_membership',factionId:'guild',npcId:'npc1',action:'join'},causeEventIds:[]}];
const worldQueued=api.queueCampaignEvent(worldState,{id:'world:proposal-1',type:'world_sim.confirmed',minute:50,visibility:'public',consequence:{type:'world_sim',payload:{type:'faction_membership',factionId:'guild',npcId:'npc1',action:'join'}}});
assert.equal(worldQueued.ok,true);
const worldApplied=api.processCampaignEvent(worldState,'world:proposal-1');
assert.equal(worldApplied.ok,true);
assert.deepEqual(Array.from(worldState.worldSim.factions.guild.members),['npc1']);
assert.equal(worldState.worldSim.npcProfiles.npc1.faction,'Northwatch');
assert.equal(worldState.worldSim.events[0].canonStatus,'confirmed');
assert.equal(worldState.worldSim.events[0].campaignEventId,'world:proposal-1');
assert.equal(worldState.worldSim.events[0].consequenceApplied,true);
assert.equal(worldState.worldSim.history[0].campaignEventId,'world:proposal-1');

assert.equal(api.processCampaignEvent(worldState,'world:proposal-1').duplicate,true);
assert.deepEqual(Array.from(worldState.worldSim.factions.guild.members),['npc1'],'world consequences must apply exactly once');
const scheduledWorld=makeState();
scheduledWorld.worldSim.events=[{id:'proposal-future',minute:60,actor:'Night Watcher',location:'Greyhaven',summary:'A patrol is dispatched.',canonStatus:'unconfirmed',consequence:{type:'faction_membership',factionId:'guild',npcId:'npc1',action:'join'},causeEventIds:[]}];
api.queueCampaignEvent(scheduledWorld,{id:'world:proposal-future',type:'world_sim.confirmed',minute:60,visibility:'public',consequence:{type:'world_sim',payload:{type:'faction_membership',factionId:'guild',npcId:'npc1',action:'join'}}});
assert.equal(api.processDueCampaignEvents(scheduledWorld).processed,0);
assert.equal(scheduledWorld.worldSim.events[0].canonStatus,'unconfirmed');
scheduledWorld.t=60;
assert.equal(api.processDueCampaignEvents(scheduledWorld).processed,1);
assert.equal(scheduledWorld.worldSim.events[0].canonStatus,'confirmed');
assert.equal(scheduledWorld.worldSim.history[0].campaignEventId,'world:proposal-future');

const stateBeforeProjection=structuredClone(state);
const visible=api.projectCampaignEventsForViewer(state,'character:protagonist');
assert.equal(JSON.stringify(state),JSON.stringify(stateBeforeProjection),'viewer-safe event projection must be read-only');
assert.equal(visible.length,2,'viewer sees the public cause and private event');
assert.equal(api.projectCampaignEventsForViewer(state,'character:outsider').length,1,'outsider sees only the public cause');
const publicState=makeState();
api.queueCampaignEvent(publicState,{id:'event:public',type:'notice',minute:0,visibility:'public',consequence:{type:'noop'}});
assert.equal(api.projectCampaignEventsForViewer(publicState,null).length,1);
api.queueCampaignEvent(publicState,{id:'event:secret',type:'secret.notice',minute:0,visibility:'secret',visibleToCharacterIds:['character:spy'],consequence:{type:'noop'}});
assert.equal(api.projectCampaignEventsForViewer(publicState,'character:outsider').length,1);
assert.equal(api.projectCampaignEventsForViewer(publicState,'character:spy').length,2);
const malformedProjection=api.projectCampaignEventsForViewer({campaignEvents:{history:[{id:'public-old',visibility:'public'},{id:'private-old',visibility:'private'}],pending:[]}},'character:outsider');
assert.equal(malformedProjection.length,1,'legacy malformed private records fail closed without breaking public history');

const failedPrecondition=makeState();
api.queueCampaignEvent(failedPrecondition,{id:'event:missing',type:'test',minute:50,preconditions:[{type:'entity_exists',entityType:'npc',entityId:'missing'}],consequence:{type:'test.increment',payload:{by:9}}});
const rejected=api.processCampaignEvent(failedPrecondition,'event:missing',handler);
assert.equal(rejected.reason,'precondition_failed');
assert.equal(failedPrecondition.counter,undefined);
assert.equal(failedPrecondition.campaignEvents.history[0].status,'rejected');

const failedHandler=makeState();
api.queueCampaignEvent(failedHandler,{id:'event:reject',type:'test',minute:50,consequence:{type:'test.reject'}});
const rejectResult=api.processCampaignEvent(failedHandler,'event:reject',{'test.reject':candidate=>{candidate.counter=999;return {ok:false,reason:'domain_rejected'};}});
assert.equal(rejectResult.reason,'domain_rejected');
assert.equal(failedHandler.counter,undefined,'rejected handler mutations must roll back');
assert.equal(failedHandler.campaignEvents.history[0].status,'rejected');

const thrownHandler=makeState();
api.queueCampaignEvent(thrownHandler,{id:'event:throw',type:'test',minute:50,consequence:{type:'test.throw'}});
const thrown=api.processCampaignEvent(thrownHandler,'event:throw',{'test.throw':candidate=>{candidate.counter=777;throw new Error('test failure');}});
assert.equal(thrown.reason,'handler_error');
assert.equal(thrownHandler.counter,undefined,'thrown handler mutations must roll back');
assert.equal(thrownHandler.campaignEvents.pending.length,1,'unexpected handler errors leave the event retryable');

const normalized=makeState();
normalized.campaignEvents={schemaVersion:0,revision:0,pending:[
  {id:'duplicate',type:'test',minute:1,status:'pending',consequence:{type:'test.increment'}},
  {id:'duplicate',type:'test',minute:2,status:'pending',consequence:{type:'test.increment'}}
],history:[]};
api.normalizeCampaignEventState(normalized);
assert.equal(normalized.campaignEvents.schemaVersion,1);
assert.equal(normalized.campaignEvents.pending.length,1,'normalization deduplicates stable IDs');
assert.throws(()=>api.normalizeCampaignEventState({campaignEvents:{schemaVersion:2}}),/newer than this runtime supports/);
assert.throws(()=>api.normalizeCampaignEventState({campaignEvents:{schemaVersion:1.5}}),/must be a non-negative integer/);
const fullQueue=makeState();
fullQueue.campaignEvents.pending=Array.from({length:500},(_,i)=>({id:'event:pending-'+i,type:'queued',minute:i,status:'pending',consequence:{type:'test.noop'}}));
assert.equal(api.queueCampaignEvent(fullQueue,{id:'event:overflow',type:'queued',minute:501,consequence:{type:'test.noop'}}).reason,'pending_event_limit_reached');
assert.equal(fullQueue.campaignEvents.pending.length,500,'queue capacity never silently evicts a pending event');
const oversizedQueue=makeState();
oversizedQueue.campaignEvents.pending=Array.from({length:501},(_,i)=>({id:'event:overflow-'+i,type:'queued',minute:i,status:'pending',consequence:{type:'test.noop'}}));
assert.throws(()=>api.normalizeCampaignEventState(oversizedQueue),/exceeds supported capacity/,'oversized persisted queues fail rather than lose pending events');
const unknownHandlerState=makeState();
api.queueCampaignEvent(unknownHandlerState,{id:'event:unknown-handler',type:'unknown',minute:50,consequence:{type:'not.registered'}});
const unknownHandler=api.processCampaignEvent(unknownHandlerState,'event:unknown-handler');
assert.equal(unknownHandler.reason,'handler_not_found');
const unknownDuplicate=api.processCampaignEvent(unknownHandlerState,'event:unknown-handler');
assert.equal(unknownDuplicate.ok,false);
assert.equal(unknownDuplicate.status,'rejected');

const persistenceState=makeState();
api.queueCampaignEvent(persistenceState,{id:'event:persist-cause',type:'story.beat',minute:40,visibility:'public',consequence:{type:'test.noop'}});
api.processCampaignEvent(persistenceState,'event:persist-cause',{'test.noop':()=>({ok:true})});
api.queueCampaignEvent(persistenceState,{id:'event:persist-pending',type:'story.pending',minute:55,actorId:'character:protagonist',participantIds:['npc1'],visibility:'secret',visibleToCharacterIds:['character:spy'],causeEventIds:['event:persist-cause'],consequence:{type:'test.increment',payload:{by:1}}});
const persisted=JSON.parse(JSON.stringify(persistenceState));
api.normalizeCampaignEventState(persisted);
assert.equal(persisted.campaignEvents.history[0].id,'event:persist-cause');
assert.equal(persisted.campaignEvents.history[0].status,'applied');
assert.equal(persisted.campaignEvents.pending[0].id,'event:persist-pending');
assert.equal(persisted.campaignEvents.pending[0].visibility,'secret');
assert.equal(persisted.campaignEvents.pending[0].causeEventIds[0],'event:persist-cause');
assert.equal(persisted.campaignEvents.revision,persistenceState.campaignEvents.revision);
assert.equal(contract(persisted).valid,true,'campaign event queue and history survive JSON save/load normalization');
const incrementHandler={'test.increment':(candidate,event)=>{candidate.counter=(candidate.counter||0)+event.consequence.payload.by;return {ok:true,value:candidate.counter};}};
const futureBatch=api.processDueCampaignEvents(persisted,incrementHandler);
assert.equal(futureBatch.attempted,0);
assert.equal(futureBatch.deferred,1,'future events remain queued until their campaign minute');
persisted.t=55;
const dueBatch=api.processDueCampaignEvents(persisted,incrementHandler);
assert.equal(dueBatch.processed,1);
assert.equal(persisted.counter,1);
assert.equal(api.processCampaignEvent(persisted,'event:persist-pending',{'test.increment':()=>{throw new Error('must not replay');}}).duplicate,true);
assert.equal(persisted.counter,1,'applied events remain idempotent after save/load replay');

const orderedEvents=makeState();
for(const id of ['event:z','event:a'])api.queueCampaignEvent(orderedEvents,{id,type:'ordered',minute:50,consequence:{type:'test.order',payload:{}}});
const orderHandler={'test.order':(candidate,event)=>{candidate.order=[...(candidate.order||[]),event.id];return {ok:true};}};
const orderedBatch=api.processDueCampaignEvents(orderedEvents,orderHandler,1);
assert.equal(orderedBatch.processed,1);
assert.deepEqual(Array.from(orderedEvents.order),['event:a'],'due event batches are ordered deterministically by minute and ID');
assert.equal(orderedBatch.deferred,1);
const remainingBatch=api.processDueCampaignEvents(orderedEvents,orderHandler,1);
assert.equal(remainingBatch.processed,1);
assert.deepEqual(Array.from(orderedEvents.order),['event:a','event:z']);

const invalidState=makeState();
invalidState.campaignEvents.history=[{id:'dup',type:'x',minute:1,status:'applied'}];
invalidState.campaignEvents.pending=[{id:'dup',type:'x',minute:1,status:'pending'}];
const validation=contract(invalidState);
assert.equal(validation.valid,false);
assert.ok(Array.from(validation.issues).some(issue=>issue.code==='campaign_state.event_duplicate'));
const before=structuredClone(state);
const validContract=contract(state);
assert.equal(validContract.valid,true);
assert.equal(JSON.stringify(state),JSON.stringify(before),'campaign event contract validation must be read-only');
const paintSource=read('app/paint.js');
assert.ok(paintSource.includes('queueCampaignEvent(S, {'),'world-event confirmation queues a canonical campaign event');
assert.ok(paintSource.includes('processCampaignEvent(S, campaignEventId)'),'world-event confirmation uses the idempotent event processor');
assert.ok(paintSource.includes("projectCampaignEventsForViewer(S, 'character:protagonist')"),'World UI uses the viewer-safe campaign event projection');
assert.ok(paintSource.includes('Only events visible to the protagonist are listed here.'),'World UI labels viewer-filtered event visibility');
assert.ok(paintSource.includes('event.consequence?.type'),'World UI renders event consequence type without exposing raw payloads');
assert.ok(paintSource.includes('savedEvent.campaignCauseEventIds = campaignCauseEventIds'),'World UI retains validated campaign cause IDs on the chronicle entry');
assert.ok(read('engine/world-sim.js').includes('campaignEventId: String(event.campaignEventId || \'\')'),'World chronicle stores the canonical campaign event ID');
assert.ok(paintSource.includes('const savedEvent = updatedSim.events.find'),'world-event confirmation refreshes its record after candidate-state commit');
assert.ok(paintSource.includes("const retryable = ['handler_error','invalid_cause_event','invalid_event_shape','missing_stable_event_id','event_not_due','pending_event_limit_reached'].includes(processed.reason)"),'transient or malformed confirmations remain retryable');
assert.ok(paintSource.includes('consequenceOutcome.applied !== false'),'world chronicle records the handler outcome, not merely event confirmation');
assert.ok(paintSource.includes('consequenceOutcome.consequenceError'),'world UI surfaces consequence handler rejection reasons');
assert.ok(!paintSource.includes('e.consequenceApplied = applyWorldSimConsequence(S, e)'),'UI no longer applies world consequences outside the event transaction');
assert.ok(read('main.js').includes('//@include engine/campaign-events.js'),'campaign event engine is part of the standalone build');
assert.ok(read('engine/state.js').includes('normalizeCampaignEventState(s)'),'campaign event state is normalized with the canonical aggregate');
assert.ok(read('app/prompt-and-patch.js').includes('processDueCampaignEvents(S)'),'due campaign events are processed after gameplay turns advance the canonical clock');
console.log('PASS J3 campaign event queue: stable IDs, duplicate suppression, validated causal references and visibility projections');
console.log('PASS J3 consequence application: preconditions, idempotency, world-simulation handler and applied/rejected history');
console.log('PASS J3 consequence isolation: rejected or throwing handlers cannot leak partial mutations');
console.log('PASS J3 canonical event state contract validates lifecycle collections without mutating state');
console.log('PASS J3 pending and applied events survive campaign aggregate save/load normalization');
