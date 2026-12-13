// J3: canonical cross-domain campaign event lifecycle.
// Relationship-domain events remain in S.rgs; this journal coordinates validated
// campaign events across domains without creating a second campaign-state root.
const UWE_CAMPAIGN_EVENT_SCHEMA_VERSION = 1;
const UWE_CAMPAIGN_EVENT_LIMITS = Object.freeze({pending:500,history:1000,participants:32,causes:16,preconditions:24});

function campaignEventText(value,max=180) {
  if(value===null||value===undefined||typeof value==='object')return '';
  return String(value).trim().slice(0,max);
}
function campaignEventIds(values,limit=32) {
  return Array.isArray(values)?[...new Set(values.map(value=>campaignEventText(value,180)).filter(Boolean))].slice(0,limit):[];
}
// J5: keep event payloads bounded and JSON-data-only before they enter the
// canonical campaign queue. This is validation, not a second event model.
const UWE_CAMPAIGN_EVENT_PAYLOAD_LIMITS = Object.freeze({depth:12,nodes:5000,array:250,keys:250,string:12000,serialized:65536});
function validateCampaignEventPayload(payload) {
  const limits=UWE_CAMPAIGN_EVENT_PAYLOAD_LIMITS,errors=[];
  if(!payload||typeof payload!=='object'||Array.isArray(payload))return {ok:false,reason:'payload_must_be_object',errors:['payload_must_be_object']};
  const seen=new Set(),stack=[{value:payload,depth:0}];let nodes=0;
  while(stack.length){
    const current=stack.pop(),value=current.value,depth=current.depth;
    nodes+=1;
    if(nodes>limits.nodes){errors.push('payload_node_limit');break;}
    if(depth>limits.depth){errors.push('payload_depth_limit');break;}
    if(value===null||typeof value==='boolean')continue;
    if(typeof value==='string'){if(value.length>limits.string)errors.push('payload_string_limit');continue;}
    if(typeof value==='number'){if(!Number.isFinite(value))errors.push('payload_non_finite_number');continue;}
    if(typeof value!=='object'){errors.push('payload_non_json_value');continue;}
    if(seen.has(value)){errors.push('payload_cycle_or_shared_reference');continue;}
    seen.add(value);
    if(!Array.isArray(value)){
      const prototype=Object.getPrototypeOf(value);
      // Accept plain objects from other realms (e.g. test VM contexts) while
      // rejecting class instances and custom-prototype objects.
      if(prototype!==null&&Object.getPrototypeOf(prototype)!==null){errors.push('payload_non_plain_object');continue;}
    }
    const keys=Object.keys(value);
    if(Array.isArray(value)){
      if(value.length>limits.array)errors.push('payload_array_limit');
      for(let index=0;index<value.length;index++){
        if(!Object.prototype.hasOwnProperty.call(value,index)){errors.push('payload_sparse_array');continue;}
        stack.push({value:value[index],depth:depth+1});
      }
    }else{
      if(keys.length>limits.keys)errors.push('payload_key_limit');
      for(const key of keys){
        if(key.length>180)errors.push('payload_key_length');
        if(key==='__proto__'||key==='prototype'||key==='constructor'){errors.push('payload_unsafe_key');continue;}
        stack.push({value:value[key],depth:depth+1});
      }
    }
    if(errors.length>=8)break;
  }
  if(!errors.length){
    try{if(JSON.stringify(payload).length>limits.serialized)errors.push('payload_serialized_size_limit');}
    catch{errors.push('payload_not_serializable');}
  }
  return {ok:errors.length===0,reason:errors[0]||'',errors};
}
function normalizeCampaignEventRecord(raw,defaults={}) {
  if(!raw||typeof raw!=='object'||Array.isArray(raw))return null;
  const id=campaignEventText(raw.id,180),type=campaignEventText(raw.type,100);
  const minute=Number(raw.minute??raw.createdMinute??defaults.minute??0);
  const consequence=raw.consequence&&typeof raw.consequence==='object'&&!Array.isArray(raw.consequence)?raw.consequence:null;
  if(!id||!type||!Number.isFinite(minute)||minute<0||!consequence||!campaignEventText(consequence.type,100))return null;
  const payload=consequence.payload===undefined?{}:consequence.payload;
  if(!validateCampaignEventPayload(payload).ok)return null;
  const status=['pending','applied','rejected'].includes(raw.status)?raw.status:(defaults.status||'pending');
  const visibility=['public','private','secret'].includes(raw.visibility)?raw.visibility:'private';
  const createdMinute=Number(raw.createdMinute??minute),appliedMinute=raw.appliedMinute===null||raw.appliedMinute===undefined?null:Number(raw.appliedMinute);
  return {
    id,type,minute:Math.floor(minute),createdMinute:Number.isFinite(createdMinute)&&createdMinute>=0?Math.floor(createdMinute):Math.floor(minute),
    actorId:campaignEventText(raw.actorId,180),participantIds:campaignEventIds(raw.participantIds,UWE_CAMPAIGN_EVENT_LIMITS.participants),
    visibility,visibleToCharacterIds:campaignEventIds(raw.visibleToCharacterIds,UWE_CAMPAIGN_EVENT_LIMITS.participants),
    causeEventIds:campaignEventIds(raw.causeEventIds,UWE_CAMPAIGN_EVENT_LIMITS.causes).filter(causeId=>causeId!==id),
    preconditions:Array.isArray(raw.preconditions)?raw.preconditions.slice(0,UWE_CAMPAIGN_EVENT_LIMITS.preconditions).filter(item=>item&&typeof item==='object'&&!Array.isArray(item)).map(item=>({...item})):[],
    consequence:{...consequence,type:campaignEventText(consequence.type,100),payload:consequence.payload&&typeof consequence.payload==='object'&&!Array.isArray(consequence.payload)?{...consequence.payload}:{}},
    status,appliedMinute:Number.isFinite(appliedMinute)&&appliedMinute>=0?Math.floor(appliedMinute):null,
    outcome:raw.outcome&&typeof raw.outcome==='object'&&!Array.isArray(raw.outcome)?{...raw.outcome}:null,
    rejectionReason:campaignEventText(raw.rejectionReason,240)
  };
}
function normalizeCampaignEventState(S) {
  if(!S||typeof S!=='object'||Array.isArray(S))return null;
  if(!S.campaignEvents||typeof S.campaignEvents!=='object'||Array.isArray(S.campaignEvents))S.campaignEvents={};
  const state=S.campaignEvents,rawVersion=state.schemaVersion===undefined?0:Number(state.schemaVersion);
  if(!Number.isInteger(rawVersion)||rawVersion<0)throw new Error('Campaign event schema version must be a non-negative integer.');
  if(rawVersion>UWE_CAMPAIGN_EVENT_SCHEMA_VERSION)throw new Error(`Campaign event schema version ${rawVersion} is newer than this runtime supports.`);
  state.schemaVersion=UWE_CAMPAIGN_EVENT_SCHEMA_VERSION;
  state.revision=Math.max(0,Math.floor(Number(state.revision)||0));
  const pending=Array.isArray(state.pending)?state.pending:[];
  const history=Array.isArray(state.history)?state.history:[];
  const seen=new Set();
  const normalizedPending=pending.map(raw=>normalizeCampaignEventRecord(raw,{minute:S.t,status:'pending'})).filter(event=>{
    if(!event||event.status!=='pending'||seen.has(event.id))return false;
    seen.add(event.id);return true;
  });
  if(normalizedPending.length>UWE_CAMPAIGN_EVENT_LIMITS.pending)throw new Error('Pending campaign event queue exceeds supported capacity.');
  state.pending=normalizedPending;
  state.history=history.map(raw=>normalizeCampaignEventRecord(raw,{minute:S.t,status:'applied'})).filter(event=>{
    if(!event||event.status==='pending'||seen.has(event.id))return false;
    seen.add(event.id);return true;
  }).slice(-UWE_CAMPAIGN_EVENT_LIMITS.history);
  return state;
}
function validateCampaignEventPreconditions(S,event) {
  const failures=[];
  for(const condition of event?.preconditions||[]){
    const type=campaignEventText(condition?.type,80),id=campaignEventText(condition?.entityId||condition?.id,180);
    let ok=false;
    if(type==='clock_at_or_after')ok=Number(S?.t)>=Number(condition.minute);
    else if(type==='entity_exists'){
      const kind=campaignEventText(condition.entityType,40);
      if(kind==='character')ok=id==='character:protagonist'?!!S?.char:!!(S?.party?.playerControlled||[]).some(x=>x?.id===id)||!!(S?.party?.companions||[]).some(x=>x?.id===id)||!!S?.npcRecords?.[id]||!!S?.rel?.[id];
      else if(kind==='npc')ok=!!S?.npcRecords?.[id]||!!S?.rel?.[id];
      else if(kind==='faction')ok=!!S?.worldSim?.factions?.[id];
      else if(kind==='settlement')ok=!!S?.worldSim?.settlements?.[id];
      else if(kind==='place')ok=!!S?.atlas?.places?.[id];
      else ok=false;
    }else if(type==='relationship_exists')ok=!!S?.rgs?.relationshipsById?.[id];
    else if(type==='event_applied')ok=!!S?.campaignEvents?.history?.some(item=>item.id===id&&item.status==='applied');
    if(!ok)failures.push({type:type||'unknown',id,reason:'precondition_failed'});
  }
  return {ok:failures.length===0,failures};
}
function validateCampaignEventCausality(S,event) {
  const history=Array.isArray(S?.campaignEvents?.history)?S.campaignEvents.history:[];
  const failures=[];
  for(const causeId of event?.causeEventIds||[]){
    if(causeId===event.id){failures.push({causeId,reason:'self_causation'});continue;}
    const cause=history.find(item=>item.id===causeId);
    if(!cause||cause.status!=='applied'){failures.push({causeId,reason:'cause_not_applied'});continue;}
    if(Number(cause.minute)>Number(event.minute))failures.push({causeId,reason:'cause_after_event'});
  }
  return {ok:failures.length===0,failures};
}
function queueCampaignEvent(S,input) {
  const state=normalizeCampaignEventState(S);
  if(!state||!input||typeof input!=='object')return {ok:false,reason:'invalid_event'};
  const id=campaignEventText(input.id,180);
  if(!id)return {ok:false,reason:'missing_stable_event_id'};
  const rawPayload=input.consequence?.payload===undefined?{}:input.consequence?.payload;
  const payloadCheck=validateCampaignEventPayload(rawPayload);
  if(!payloadCheck.ok)return {ok:false,reason:'invalid_consequence_payload',details:payloadCheck.errors};
  if(Array.isArray(input.causeEventIds)&&input.causeEventIds.some(causeId=>campaignEventText(causeId,180)===id))return {ok:false,reason:'self_causation'};
  const existing=state.pending.find(event=>event.id===id)||state.history.find(event=>event.id===id);
  if(existing)return {ok:true,duplicate:true,eventId:id,status:existing.status};
  if(state.pending.length>=UWE_CAMPAIGN_EVENT_LIMITS.pending)return {ok:false,reason:'pending_event_limit_reached'};
  const event=normalizeCampaignEventRecord(input,{minute:S.t,status:'pending'});
  if(!event||event.status!=='pending')return {ok:false,reason:'invalid_event_shape'};
  if(event.causeEventIds.some(causeId=>causeId===id))return {ok:false,reason:'self_causation'};
  const causality=validateCampaignEventCausality(S,event);
  if(!causality.ok)return {ok:false,reason:'invalid_cause_event',failures:causality.failures};
  state.pending.push(event);
  state.revision+=1;
  return {ok:true,event,revision:state.revision};
}
function registerCampaignEventHandler(type,handler) {
  const key=campaignEventText(type,100);
  if(!key||typeof handler!=='function')return false;
  UWE_CAMPAIGN_EVENT_HANDLERS[key]=handler;
  return true;
}
const UWE_CAMPAIGN_EVENT_HANDLERS = Object.create(null);
function processCampaignEvent(S,eventId,handlers=UWE_CAMPAIGN_EVENT_HANDLERS) {
  const state=normalizeCampaignEventState(S),id=campaignEventText(eventId,180);
  if(!state||!id)return {ok:false,reason:'invalid_event_id'};
  const prior=state.history.find(event=>event.id===id);
  if(prior)return {ok:prior.status==='applied',duplicate:true,status:prior.status,event:prior,reason:prior.status==='rejected'?prior.rejectionReason:undefined};
  const index=state.pending.findIndex(event=>event.id===id);
  if(index<0)return {ok:false,reason:'pending_event_not_found'};
  const pending=state.pending[index];
  if(Number(pending.minute)>Math.max(0,Number(S.t)||0))return {ok:false,reason:'event_not_due',event:pending};
  const preflight=validateCampaignEventPreconditions(S,pending);
  const reject=(reason,details={})=>{
    const rejected={...pending,status:'rejected',appliedMinute:null,rejectionReason:reason,outcome:details};
    state.pending.splice(index,1);state.history.push(rejected);state.history=state.history.slice(-UWE_CAMPAIGN_EVENT_LIMITS.history);state.revision+=1;
    return {ok:false,reason,event:rejected,...details};
  };
  if(!preflight.ok)return reject('precondition_failed',{failures:preflight.failures});
  const handler=handlers?.[pending.consequence.type];
  if(typeof handler!=='function')return reject('handler_not_found',{consequenceType:pending.consequence.type});
  const candidate=typeof clone==='function'?clone(S):JSON.parse(JSON.stringify(S));
  try{
    const result=handler(candidate,typeof clone==='function'?clone(pending):JSON.parse(JSON.stringify(pending)));
    if(result===false||result?.ok===false)return reject(result?.reason||'consequence_rejected',{handlerResult:result?.data||null});
    const candidateEvents=normalizeCampaignEventState(candidate);
    const candidateIndex=candidateEvents.pending.findIndex(event=>event.id===id);
    if(candidateIndex<0)return {ok:false,reason:'handler_removed_pending_event'};
    const [applied]=candidateEvents.pending.splice(candidateIndex,1);
    const completed={...applied,status:'applied',appliedMinute:Math.max(0,Math.floor(Number(candidate.t)||0)),outcome:result&&typeof result==='object'?{...result}:null,rejectionReason:''};
    candidateEvents.history.push(completed);candidateEvents.history=candidateEvents.history.slice(-UWE_CAMPAIGN_EVENT_LIMITS.history);candidateEvents.revision+=1;
    for(const key of Object.keys(S))delete S[key];
    Object.assign(S,candidate);
    return {ok:true,event:completed,result};
  }catch(error){
    return {ok:false,reason:'handler_error',message:campaignEventText(error?.message||error,240)};
  }
}
function processDueCampaignEvents(S,handlers=UWE_CAMPAIGN_EVENT_HANDLERS,limit=50) {
  const state=normalizeCampaignEventState(S),now=Math.max(0,Number(S?.t)||0),max=Math.max(1,Math.min(200,Math.floor(Number(limit)||50)));
  const due=state.pending.filter(event=>Number(event.minute)<=now).sort((a,b)=>{const minuteOrder=Number(a.minute)-Number(b.minute);if(minuteOrder)return minuteOrder;const left=String(a.id),right=String(b.id);return left<right?-1:left>right?1:0;}).slice(0,max);
  const results=due.map(event=>processCampaignEvent(S,event.id,handlers));
  return {
    processed:results.filter(result=>result.ok&&!result.duplicate).length,
    rejected:results.filter(result=>result.status==='rejected'||(!result.ok&&!['event_not_due','handler_error','pending_event_not_found'].includes(result.reason))).length,
    attempted:results.length,
    deferred:Math.max(0,(S.campaignEvents?.pending||[]).length),
    nextMinute:(S.campaignEvents?.pending||[]).length?(S.campaignEvents.pending.reduce((min,event)=>Math.min(min,Number(event.minute)||0),Infinity)):null
  };
}
function projectCampaignEventsForViewer(S,viewerCharacterId) {
  const viewer=campaignEventText(viewerCharacterId,180),state=S?.campaignEvents;
  if(!state||typeof state!=='object'||Array.isArray(state))return [];
  const history=Array.isArray(state.history)?state.history:[],pending=Array.isArray(state.pending)?state.pending:[];
  return [...history,...pending].filter(event=>{
    if(!event||typeof event!=='object')return false;
    if(event.visibility==='public')return true;
    const participants=Array.isArray(event.participantIds)?event.participantIds:[];
    const grants=Array.isArray(event.visibleToCharacterIds)?event.visibleToCharacterIds:[];
    if(event.visibility==='private')return !!viewer&&(event.actorId===viewer||participants.includes(viewer)||grants.includes(viewer));
    return !!viewer&&grants.includes(viewer);
  }).map(event=>typeof clone==='function'?clone(event):JSON.parse(JSON.stringify(event)));
}

if(typeof applyWorldSimConsequence==='function'){
  registerCampaignEventHandler('world_sim',(S,event)=>{
    const consequence=event?.consequence?.payload;
    const hasConsequence=!!(consequence&&typeof consequence==='object'&&campaignEventText(consequence.type,100));
    const applied=hasConsequence?!!applyWorldSimConsequence(S,{...event,consequence}):false;
    if(typeof normalizeWorldSimulation==='function'&&typeof recordWorldChronicle==='function'){
      const sim=normalizeWorldSimulation(S),sourceId=String(event.id||'').replace(/^world:/,'');
      const feedEvent=sim.events.find(item=>item.id===sourceId);
      if(feedEvent){
        feedEvent.canonStatus='confirmed';feedEvent.confirmedAt=Math.max(0,Number(S.t)||Number(event.minute)||0);
        feedEvent.consequenceApplied=applied;feedEvent.consequenceError=applied||!hasConsequence?'': 'world_consequence_rejected';
        feedEvent.campaignEventId=String(event.id||'');
        feedEvent.campaignCauseEventIds=Array.isArray(event.causeEventIds)?event.causeEventIds.slice(0,16):[];
        recordWorldChronicle(sim,feedEvent);
      }
    }
    return {ok:true,applied,consequenceError:applied||!hasConsequence?'':'world_consequence_rejected'};
  });
}
