// J4: domain command handlers composed through the canonical campaign event transaction.
function campaignCommandText(value,max=180) {
  if(value===null||value===undefined||typeof value==='object')return '';
  return String(value).trim().slice(0,max);
}
function campaignCommandNumber(value,min,max) {
  const number=Number(value);
  return Number.isFinite(number)?Math.max(min,Math.min(max,number)):null;
}
function validateCampaignPlayerActionIntent(S,raw) {
  const fail=reason=>({ok:false,reason});
  if(!raw||typeof raw!=='object'||Array.isArray(raw))return fail('invalid_action_intent');
  const actionType=campaignCommandText(raw.actionType,40).toLowerCase();
  const allowed=new Set(['move','travel','talk','interact','attack','defend','use_ability','use_item','train','craft','investigate','observe','rest']);
  if(!allowed.has(actionType))return fail('unsupported_action_type');
  const actorId=campaignCommandText(raw.actorId,180)||'character:protagonist';
  const protagonistId=campaignCommandText(S?.char?.id,180)||'character:protagonist';
  const companions=Array.isArray(S?.party?.companions)?S.party.companions:[];
  const actorExists=actorId==='character:protagonist'||actorId===protagonistId||
    companions.some(item=>[item?.id,item?.characterId,item?.entityId].some(id=>String(id||'')===actorId));
  if(!actorExists)return fail('unknown_actor');
  const rawTargets=raw.targetIds===undefined?[]:raw.targetIds;
  if(!Array.isArray(rawTargets)||rawTargets.length>8)return fail('invalid_target_list');
  const targetIds=[];
  for(const value of rawTargets){
    const id=campaignCommandText(value,180);
    if(!id||targetIds.includes(id))return fail('invalid_target_id');
    const exists=!!(S?.rel&&Object.prototype.hasOwnProperty.call(S.rel,id))||
      !!(S?.npcRecords&&Object.prototype.hasOwnProperty.call(S.npcRecords,id))||
      companions.some(item=>[item?.id,item?.characterId,item?.entityId].some(candidate=>String(candidate||'')===id))||
      (Array.isArray(S?.inventory?.items)&&S.inventory.items.some(item=>String(item?.id||'')===id))||
      (Array.isArray(S?.inventory?.techniques)&&S.inventory.techniques.some(item=>String(item?.id||'')===id));
    if(!exists)return fail('unknown_target');
    targetIds.push(id);
  }
  if(['talk','interact','attack','defend'].includes(actionType)&&!targetIds.length)return fail('target_required');
  return {ok:true,intent:{actionType,actorId,targetIds}};
}
function registerUweCampaignCommandHandlers() {
  registerCampaignEventHandler('character.xp_award',(S,event)=>{
    const amount=campaignCommandNumber(event.consequence.payload.delta,-50,10000);
    if(amount===null||!amount||typeof awardXP!=='function')return {ok:false,reason:'invalid_xp_award'};
    const applied=awardXP(S,amount);
    return applied!==0?{ok:true,applied:true,amount:applied}:{ok:false,reason:'xp_award_not_applied'};
  });
  registerCampaignEventHandler('character.resource_delta',(S,event)=>{
    const id=campaignCommandText(event.consequence.payload.resourceId,100),delta=campaignCommandNumber(event.consequence.payload.delta,-100000,100000);
    if(!id||delta===null||typeof applyResourceDelta!=='function')return {ok:false,reason:'invalid_resource_delta'};
    const applied=applyResourceDelta(S,id,delta);
    return applied===null?{ok:false,reason:'unknown_resource'}:{ok:true,applied:true,resourceId:id,delta:applied};
  });
  registerCampaignEventHandler('character.attribute_delta',(S,event)=>{
    const id=campaignCommandText(event.consequence.payload.attributeId,100),delta=campaignCommandNumber(event.consequence.payload.delta,-1000,1000);
    if(!id||delta===null||typeof applyAttributeDelta!=='function')return {ok:false,reason:'invalid_attribute_delta'};
    const applied=applyAttributeDelta(S,id,delta);
    return applied===null?{ok:false,reason:'unknown_attribute'}:{ok:true,applied:true,attributeId:id,delta:applied};
  });
  registerCampaignEventHandler('character.tension_delta',(S,event)=>{
    const delta=campaignCommandNumber(event.consequence.payload.delta,-100,100);
    if(!S?.char||delta===null)return {ok:false,reason:'invalid_tension_delta'};
    const before=campaignCommandNumber(S.char.tension,0,100)??0;
    S.char.tension=Math.max(0,Math.min(100,before+delta));
    return {ok:true,applied:true,delta:S.char.tension-before};
  });
  registerCampaignEventHandler('atlas.place_register',(S,event)=>{
    const name=campaignCommandText(event.consequence.payload.name,120);
    if(!name||typeof registerAtlasPlace!=='function')return {ok:false,reason:'invalid_place'};
    let parentId=campaignCommandText(event.consequence.payload.parentId,120);
    const parentName=campaignCommandText(event.consequence.payload.parentName,120);
    if(parentName){const parent=registerAtlasPlace(S,{name:parentName,visited:true});if(!parent)return {ok:false,reason:'parent_place_registration_failed'};parentId=parent.id;}
    const place=registerAtlasPlace(S,{name,parentId,visited:event.consequence.payload.visited!==false});
    if(!place)return {ok:false,reason:'place_registration_failed'};
    if(event.consequence.payload.setCurrent!==false&&S.char)S.char.loc=place.name;
    return {ok:true,applied:true,placeId:place.id,name:place.name};
  });
  registerCampaignEventHandler('inventory.item_add',(S,event)=>{
    const payload=event.consequence.payload||{},name=campaignCommandText(payload.name,120);
    if(!name)return {ok:false,reason:'invalid_item_name'};
    if(!S.inventory||typeof S.inventory!=='object')S.inventory={items:[],techniques:[]};
    if(!Array.isArray(S.inventory.items))S.inventory.items=[];
    const id=campaignCommandText(payload.id,180)||('item:'+event.id);
    const existing=S.inventory.items.find(item=>item?.id===id||String(item?.name||'').toLowerCase()===name.toLowerCase());
    if(existing)return String(existing.name||'').toLowerCase()===name.toLowerCase()?{ok:true,duplicate:true,itemId:existing.id||id,name}:{ok:false,reason:'item_id_conflict'};
    const quantity=Math.floor(campaignCommandNumber(payload.qty??payload.quantity,1,9999)??1);
    const item={id,name,category:campaignCommandText(payload.category,60)||'Miscellaneous',description:campaignCommandText(payload.description,500),qty:quantity,powerBonus:campaignCommandNumber(payload.powerBonus,-10000,10000)??5,equipped:payload.equipped===true};
    S.inventory.items.push(item);
    return {ok:true,applied:true,itemId:id,name};
  });
  registerCampaignEventHandler('inventory.technique_add',(S,event)=>{
    const payload=event.consequence.payload||{},name=campaignCommandText(payload.name,120);
    if(!name)return {ok:false,reason:'invalid_technique_name'};
    if(!S.inventory||typeof S.inventory!=='object')S.inventory={items:[],techniques:[]};
    if(!Array.isArray(S.inventory.techniques))S.inventory.techniques=[];
    const id=campaignCommandText(payload.id,180)||('technique:'+event.id);
    const existing=S.inventory.techniques.find(item=>item?.id===id||String(item?.name||'').toLowerCase()===name.toLowerCase());
    if(existing)return String(existing.name||'').toLowerCase()===name.toLowerCase()?{ok:true,duplicate:true,techniqueId:existing.id||id,name}:{ok:false,reason:'technique_id_conflict'};
    S.inventory.techniques.push({id,name,description:campaignCommandText(payload.description,500),kind:campaignCommandText(payload.kind,40)||'Art',rank:campaignCommandText(payload.rank,40)||'Tier I',mastery:campaignCommandNumber(payload.mastery,0,10000)??1,powerBonus:campaignCommandNumber(payload.powerBonus,-10000,10000)??8});
    return {ok:true,applied:true,techniqueId:id,name};
  });
  registerCampaignEventHandler('economy.market_mood',(S,event)=>{
    const mood=campaignCommandText(event.consequence.payload.mood,80);
    if(!mood)return {ok:false,reason:'invalid_market_mood'};
    if(!S.economy||typeof S.economy!=='object')S.economy={assets:[]};
    S.economy.marketMood=mood;
    return {ok:true,applied:true,mood};
  });
  registerCampaignEventHandler('npc.dossier_create',(S,event)=>{
    const payload=event.consequence.payload||{},id=campaignCommandText(payload.npcId,180),name=campaignCommandText(payload.name,120),role=campaignCommandText(payload.role,40).toLowerCase()||'acquaintance';
    if(!id||!name||!S?.char)return {ok:false,reason:'invalid_npc_dossier_create'};
    if(S.npcRecords?.[id]||S.rel?.[id])return {ok:false,reason:'npc_identity_conflict'};
    if(!Array.isArray(BOND_TYPES)||!BOND_TYPES.includes(role))return {ok:false,reason:'invalid_npc_role'};
    if(!S.rel||typeof S.rel!=='object')S.rel={};if(!S.npcRecords||typeof S.npcRecords!=='object')S.npcRecords={};
    const clock=campaignCommandText(payload.clock,80)||formatClock(S,S.t||0);
    S.rel[id]={name,role,stance:'Unspecified',affection:0,trust:0,status:'Known',manualRole:true,notes:''};
    S.npcRecords[id]={id,name,age:null,gender:'',appearance:'',personality:'',ambition:'',background:'',progression:'',abilities:'',faction:'',location:'',history:'',status:'Active',updatedClock:clock};
    if(!Array.isArray(S.entityWriteOutbox))S.entityWriteOutbox=[];
    if(!S.entityWriteOutbox.some(item=>item?.id===id))S.entityWriteOutbox.push({id,type:'npc',name,eventId:event.id});
    return {ok:true,applied:true,npcId:id,name};
  });
  registerCampaignEventHandler('npc.bond_update',(S,event)=>{
    const p=event.consequence.payload||{},id=campaignCommandText(p.npcId,180),rel=S?.rel?.[id],dossier=S?.npcRecords?.[id];
    if(!id||!rel||!dossier||!S?.char||typeof rgsCreateRelationship!=='function'||typeof rgsUpdateRelationship!=='function'||typeof rgsApplySocialEffects!=='function')return {ok:false,reason:'invalid_npc_bond_update'};
    const role=campaignCommandText(p.role,40).toLowerCase(),stance=campaignCommandText(p.stance,100),notes=campaignCommandText(p.notes,1200);
    if(!Array.isArray(BOND_TYPES)||!BOND_TYPES.includes(role))return {ok:false,reason:'invalid_npc_bond_role'};
    const rawAffection=Number(p.affection),rawTrust=Number(p.trust);
    if(!Number.isFinite(rawAffection)||!Number.isFinite(rawTrust)||rawAffection<0||rawAffection>100||rawTrust<0||rawTrust>100)return {ok:false,reason:'invalid_npc_bond_score'};
    const affection=Math.round(rawAffection),trust=Math.round(rawTrust);
    const previousAffection=campaignCommandNumber(rel.affection,0,100)??0,previousTrust=campaignCommandNumber(rel.trust,0,100)??0;
    const type=['wife','spouse'].includes(role)?'spouse':ROMANTIC_BOND_ROLES?.has(role)?'romantic':['ally','friend','mentor','rival','enemy'].includes(role)?role:'other';
    const relationshipId='bond_'+stableNameSlug(id,'npc').replace(/^-|-$/g,'');
    const existing=S.rgs?.relationshipsById?.[relationshipId];
    const input={type,subtype:role,notes,status:'active',secrecy:{level:'private'}};
    const edge=existing?rgsUpdateRelationship(S,relationshipId,input,{eventId:event.id+':edge',timestamp:Number(S.t)||event.minute||0}):rgsCreateRelationship(S,{...input,id:relationshipId,fromCharacterId:'character:protagonist',toCharacterId:id,start:formatClock(S,S.t||0)},{eventId:event.id+':edge',timestamp:Number(S.t)||event.minute||0,actorCharacterId:'character:protagonist'});
    if(!edge?.ok)return {ok:false,reason:edge?.reason||'bond_edge_update_failed'};
    const effects={};if(affection!==previousAffection)effects.affectionDelta=affection-previousAffection;if(trust!==previousTrust)effects.trustDelta=trust-previousTrust;
    if(Object.keys(effects).length){const social=rgsApplySocialEffects(S,{fromCharacterId:'character:protagonist',toCharacterId:id,effects,sourceEventId:event.id},{timestamp:Number(S.t)||event.minute||0});if(!social?.ok)return {ok:false,reason:social?.reason||'bond_effect_update_failed'};}
    S.rel[id]={...rel,role,manualRole:true,affection,trust,stance,notes,status:rel.status||'Known',updatedClock:formatClock(S,S.t||0)};
    dossier.name=S.rel[id].name||dossier.name;
    if(['wife','spouse'].includes(role)&&typeof syncSpouseRecord==='function')syncSpouseRecord(S,id,dossier.name,role==='wife'?'Wife':'Spouse');
    return {ok:true,applied:true,npcId:id,relationshipId,affection,trust};
  });
  registerCampaignEventHandler('npc.dossier_update',(S,event)=>{
    const payload=event.consequence.payload||{},id=campaignCommandText(payload.npcId,180),dossier=S?.npcRecords?.[id];
    const updates=payload.updates;
    const allowed=new Set(['name','age','ageBase','ageAnchorMinute','aliases','nameOrder','surname','familyStatus','gender','species','appearance','personality','ambition','background','progression','abilities','faction','location','history','status','updatedClock']);
    if(!id||!dossier||!updates||typeof updates!=='object'||Array.isArray(updates))return {ok:false,reason:'invalid_npc_dossier_update'};
    for(const [key,value] of Object.entries(updates)){
      if(!allowed.has(key))return {ok:false,reason:'unsupported_npc_dossier_field'};
      if(key==='age'||key==='ageBase'||key==='ageAnchorMinute'){
        if(value!==null&&(!Number.isFinite(Number(value))||Number(value)<0||Number(value)>100000000000))return {ok:false,reason:'invalid_npc_dossier_age'};
      }else if(typeof value!=='string'||value.length>(key==='history'?2000:1000))return {ok:false,reason:'invalid_npc_dossier_value'};
    }
    if(updates.age!==undefined&&updates.age!==null&&updates.ageBase!==updates.age)return {ok:false,reason:'npc_age_anchor_mismatch'};
    const profile=payload.characterProfile;
    if(profile!==undefined&&(!profile||typeof profile!=='object'||Array.isArray(profile)||String(profile.id||id)!==id))return {ok:false,reason:'invalid_npc_character_profile'};
    const development=payload.development;
    if(development!==undefined&&(!development||typeof development!=='object'||Array.isArray(development)))return {ok:false,reason:'invalid_npc_development'};
    const previousStatus=String(dossier.status||'Active');
    Object.assign(dossier,updates);
    if(profile!==undefined)dossier.characterProfile=profile;
    if(development!==undefined)dossier.development=development;
    if(typeof updates.name==='string'&&S.rel?.[id])S.rel[id].name=updates.name;
    if(typeof updates.name==='string'&&Array.isArray(S.entityWriteOutbox)){
      for(const pending of S.entityWriteOutbox)if(pending?.id===id)pending.name=updates.name;
    }
    if(typeof updates.status==='string'){
      if(S.rel?.[id])S.rel[id].status=updates.status;
      if(updates.status==='Archived'){
        if(!Array.isArray(dossier.archiveHistory))dossier.archiveHistory=[];
        const archivedAtMinute=Math.max(0,Math.floor(Number(event.minute)||0)),archiveEventId=String(event.id||'');
        if(!dossier.archiveHistory.some(item=>item?.eventId===archiveEventId)){
          dossier.archiveHistory.push({eventId:archiveEventId,minute:archivedAtMinute,previousStatus});
          dossier.archiveHistory=dossier.archiveHistory.slice(-20);
        }
        dossier.archivedAtMinute=archivedAtMinute;dossier.archivedEventId=archiveEventId;
      }else if(dossier.status!=='Archived'){delete dossier.archivedAtMinute;delete dossier.archivedEventId;}
    }
    const sim=S.worldSim&&typeof S.worldSim==='object'?S.worldSim:(S.worldSim={});
    if(!sim.npcProfiles||typeof sim.npcProfiles!=='object')sim.npcProfiles={};
    const prior=sim.npcProfiles[id]||{};
    sim.npcProfiles[id]={...prior,name:dossier.name||prior.name||'',goal:dossier.ambition||prior.goal||'',faction:dossier.faction||prior.faction||'',archived:dossier.status==='Archived'};
    return {ok:true,applied:true,npcId:id,updatedFields:Object.keys(updates)};
  });
  registerCampaignEventHandler('npc.development_update',(S,event)=>{
    const payload=event.consequence.payload||{},id=campaignCommandText(payload.npcId,180),dossier=S?.npcRecords?.[id],development=payload.development||{};
    if(!id||!dossier||!development||typeof development!=='object'||Array.isArray(development))return {ok:false,reason:'invalid_npc_development_update'};
    const stageId=campaignCommandText(development.stageId,120),progress=Number(development.progress),aptitude=Number(development.aptitude),discipline=Number(development.discipline),trainingHoursPerDay=Number(development.trainingHoursPerDay),requiredHoursPerStage=Number(development.requiredHoursPerStage),lastTickMinute=Number(development.lastTickMinute);
    if(!stageId||!Number.isFinite(progress)||progress<0||progress>=100||!Number.isFinite(aptitude)||aptitude<1||aptitude>100||!Number.isFinite(discipline)||discipline<1||discipline>100||!Number.isFinite(trainingHoursPerDay)||trainingHoursPerDay<0||trainingHoursPerDay>16||!Number.isFinite(requiredHoursPerStage)||requiredHoursPerStage<10||requiredHoursPerStage>100000||!Number.isFinite(lastTickMinute)||lastTickMinute<0)return {ok:false,reason:'invalid_npc_development_values'};
    if(typeof development.enabled!=='boolean')return {ok:false,reason:'invalid_npc_development_enabled'};
    dossier.progression=campaignCommandText(payload.progression,160);
    if(!dossier.progression)return {ok:false,reason:'missing_npc_progression'};
    dossier.development={enabled:development.enabled,stageId,progress,aptitude:Math.round(aptitude),discipline:Math.round(discipline),trainingHoursPerDay,requiredHoursPerStage,lastTickMinute:Math.floor(lastTickMinute)};
    dossier.updatedClock=campaignCommandText(payload.updatedClock,80)||dossier.updatedClock||'';
    return {ok:true,applied:true,npcId:id,stageId};
  });
  registerCampaignEventHandler('npc.lifecycle_record',(S,event)=>{
    const payload=event.consequence.payload||{},id=campaignCommandText(payload.npcId,180),type=campaignCommandText(payload.type,80),clock=campaignCommandText(payload.clock,80),detail=campaignCommandText(payload.detail,600);
    const dossier=S?.npcRecords?.[id];
    if(!id||!dossier||!type||!clock)return {ok:false,reason:'invalid_npc_lifecycle_record'};
    const statusByType={'Birth':'Active','Retirement':'Retired','Missing':'Missing','Death':'Deceased','Return':'Active'};
    const status=statusByType[type]||'';
    const rawMinute=Number(payload.minute),minute=Number.isFinite(rawMinute)&&rawMinute>=0?Math.floor(rawMinute):null;
    if(minute===null)return {ok:false,reason:'invalid_lifecycle_minute'};
    const rawAge=payload.age===undefined?undefined:Number(payload.age);
    if(rawAge!==undefined&&(!Number.isFinite(rawAge)||rawAge<0||rawAge>100000))return {ok:false,reason:'invalid_lifecycle_age'};
    const progression=type==='Progression breakthrough'?campaignCommandText(payload.progression,160):'';
    if(type==='Progression breakthrough'&&!progression)return {ok:false,reason:'missing_lifecycle_progression'};
    if(rawAge!==undefined){dossier.age=rawAge;dossier.ageBase=rawAge;dossier.ageAnchorMinute=minute;}
    const lifeEvent={id:campaignCommandText(payload.lifeEventId,220)||('life:'+event.id),type,minute,clock,detail};
    dossier.lifeEvents=[...(Array.isArray(dossier.lifeEvents)?dossier.lifeEvents:[]),lifeEvent].slice(-40);
    dossier.history=[dossier.history,`${clock}: ${type}${detail?` — ${detail}`:''}`].filter(Boolean).join('\\n').slice(-2000);
    dossier.updatedClock=clock;
    if(status){dossier.status=status;if(S.rel?.[id])S.rel[id].status=status;}
    if(type==='Progression breakthrough'){
      dossier.progression=progression;dossier.development=dossier.development||{};
      if(payload.stageId){dossier.development.stageId=campaignCommandText(payload.stageId,120);dossier.development.progress=0;dossier.development.lastTickMinute=minute;}
      else {dossier.development.enabled=false;dossier.development.stageId='';dossier.development.progress=0;}
    }
    if(!S.worldSim||typeof S.worldSim!=='object')S.worldSim={};
    if(!Array.isArray(S.worldSim.events))S.worldSim.events=[];
    S.worldSim.events.push({id:lifeEvent.id,minute,clock,kind:'npc_lifecycle',actorId:id,actor:dossier.name,canonStatus:'confirmed',confirmedAt:Math.max(0,Number(S.t)||0),summary:`${dossier.name}: ${type}${detail?` — ${detail}`:''}${payload.progression?` New progression: ${campaignCommandText(payload.progression,160)}.`:''}`});
    S.worldSim.events=S.worldSim.events.slice(-120);S.worldSim.totalEvents=Math.max(0,Number(S.worldSim.totalEvents)||0)+1;
    return {ok:true,applied:true,npcId:id,lifeEventId:lifeEvent.id,status:dossier.status||'Active'};
  });
  registerCampaignEventHandler('relationship.bond_upsert',(S,event)=>{
    const payload=event.consequence.payload||{},name=campaignCommandText(payload.name,100);
    if(!name||!S?.char||typeof stableNameSlug!=='function'||typeof rgsCreateRelationship!=='function'||typeof rgsApplySocialEffects!=='function')return {ok:false,reason:'invalid_bond'};
    const slug=stableNameSlug(name,'npc').replace(/^-|-$/g,'');if(!slug)return {ok:false,reason:'invalid_bond_name'};
    const npcId='npc:'+slug;
    if(!S.rel||typeof S.rel!=='object')S.rel={};
    if(!S.npcRecords||typeof S.npcRecords!=='object')S.npcRecords={};
    const previous=S.rel[npcId]||{},requestedRole=campaignCommandText(payload.role,40).toLowerCase();
    const role=Array.isArray(BOND_TYPES)&&BOND_TYPES.includes(requestedRole)?requestedRole:(previous.role||'ally');
    const activeRole=previous.manualRole?previous.role:role;
    const delta=(value)=>campaignCommandNumber(value,-100,100)??0;
    const initialAffection=campaignCommandNumber(payload.initialAffection,0,100),initialTrust=campaignCommandNumber(payload.initialTrust,0,100);
    const affectionBase=Number.isFinite(Number(previous.affection))?Number(previous.affection):(initialAffection??55);
    const trustBase=Number.isFinite(Number(previous.trust))?Number(previous.trust):(initialTrust??55);
    const affection=Math.max(0,Math.min(100,affectionBase+delta(payload.affectionDelta)));
    const trust=Math.max(0,Math.min(100,trustBase+delta(payload.trustDelta)));
    const stance=campaignCommandText(payload.stance,60)||previous.stance||(ROMANTIC_BOND_ROLES?.has(activeRole)?'Deeply Attached':'Allied');
    const note=campaignCommandText(payload.note,240)||previous.notes||'';
    const requestedStatus=campaignCommandText(payload.status,30);const status=['Active','Established','Known','Background'].includes(requestedStatus)?requestedStatus:'Active';
    S.rel[npcId]={...previous,name:previous.name||name,role:activeRole,stance,affection,trust,status,notes:note,updatedClock:formatClock(S,S.t||0)};
    S.npcRecords[npcId]={...(S.npcRecords[npcId]||{}),id:npcId,name:S.rel[npcId].name,status:S.npcRecords[npcId]?.status||'Active'};
    const romantic=ROMANTIC_BOND_ROLES?.has(activeRole),type=activeRole==='wife'||activeRole==='spouse'?'spouse':romantic?'romantic':(['ally','friend','mentor','rival','enemy'].includes(activeRole)?activeRole:'other');
    const relationshipId='bond_'+slug,existing=S.rgs?.relationshipsById?.[relationshipId];
    const relationshipInput={type,subtype:activeRole,notes:note,status:'active',secrecy:{level:'private'},publicRecognition:{status:'unknown'}};
    const relationship=existing
      ? rgsUpdateRelationship(S,relationshipId,relationshipInput,{eventId:event.id+':relationship',timestamp:Number(S.t)||event.minute||0})
      : rgsCreateRelationship(S,{...relationshipInput,id:relationshipId,fromCharacterId:'character:protagonist',toCharacterId:npcId,start:formatClock(S,S.t||0)},{eventId:event.id+':relationship',timestamp:Number(S.t)||event.minute||0,actorCharacterId:'character:protagonist'});
    if(!relationship?.ok)return {ok:false,reason:relationship?.reason||'bond_relationship_failed'};
    const socialEffects={};if(delta(payload.affectionDelta))socialEffects.affectionDelta=delta(payload.affectionDelta);if(delta(payload.trustDelta))socialEffects.trustDelta=delta(payload.trustDelta);
    if(Object.keys(socialEffects).length){const social=rgsApplySocialEffects(S,{fromCharacterId:'character:protagonist',toCharacterId:npcId,effects:socialEffects,sourceEventId:event.id},{timestamp:Number(S.t)||event.minute||0});if(!social?.ok)return {ok:false,reason:social?.reason||'bond_social_effect_failed'};}
    if((activeRole==='wife'||activeRole==='spouse')&&typeof syncSpouseRecord==='function')syncSpouseRecord(S,npcId,name,activeRole==='wife'?'Wife':'Spouse');
    if(!Array.isArray(S.entityWriteOutbox))S.entityWriteOutbox=[];
    if(!S.entityWriteOutbox.some(item=>item?.id===npcId))S.entityWriteOutbox.push({id:npcId,type:'npc',name:S.rel[npcId].name,eventId:event.id});
    let familyTieId='';
    if(payload.family&&typeof ensureFamilyTie==='function')familyTieId=ensureFamilyTie(S,npcId,payload.family)||'';
    return {ok:true,applied:true,npcId,name,role:activeRole,relationshipId,familyTieId};
  });
  registerCampaignEventHandler('family.child_add',(S,event)=>{
    const payload=event.consequence.payload||{},name=campaignCommandText(payload.name,100);
    if(!name||!S?.char||typeof stableNameSlug!=='function'||typeof rgsCreateParentage!=='function')return {ok:false,reason:'invalid_family_child'};
    if(!S.family||typeof S.family!=='object')S.family={houseName:'',houseRank:'Founding Line',housePrestige:10,spouses:[],children:[]};
    if(!Array.isArray(S.family.children))S.family.children=[];
    const existing=S.family.children.find(item=>String(item?.name||'').trim().toLowerCase()===name.toLowerCase());
    if(existing)return {ok:true,duplicate:true,name,childId:existing.entityId||''};
    const slug=stableNameSlug(name,'child').replace(/^-|-$/g,'');if(!slug)return {ok:false,reason:'invalid_child_name'};
    const childId='npc:'+slug;
    if(!S.rel||typeof S.rel!=='object')S.rel={};
    if(!S.npcRecords||typeof S.npcRecords!=='object')S.npcRecords={};
    S.rel[childId]={...(S.rel[childId]||{}),name,role:'family',stance:'Kin',affection:0,trust:0,status:'Background',manualRole:true};
    S.npcRecords[childId]={...(S.npcRecords[childId]||{}),id:childId,name,status:'Background',age:campaignCommandNumber(payload.age,0,100000)};
    const parentage=rgsCreateParentage(S,{id:'family_parentage_'+slug,parentCharacterId:'character:protagonist',childCharacterId:childId,type:'social',status:'active',legalRecognition:'unknown',socialRecognition:'unknown',secrecy:{level:'private',reason:'Family child record; genetic parentage is not asserted.'},certainty:'confirmed',notes:'Family child record; genetic parentage is not asserted.'},{eventId:event.id,timestamp:Number(S.t)||event.minute||0,actorCharacterId:'character:protagonist',visibility:'private'});
    if(!parentage?.ok)return {ok:false,reason:parentage?.reason||'family_parentage_failed'};
    const child={entityId:childId,name,age:campaignCommandNumber(payload.age,0,100000)??0,aptitude:campaignCommandText(payload.aptitude,100)||'Awakening'};
    S.family.children.push(child);
    if(!Array.isArray(S.entityWriteOutbox))S.entityWriteOutbox=[];
    if(!S.entityWriteOutbox.some(item=>item?.id===childId))S.entityWriteOutbox.push({id:childId,type:'npc',name,eventId:event.id});
    return {ok:true,applied:true,name,childId,parentageId:parentage.parentage?.id||'family_parentage_'+slug};
  });
  registerCampaignEventHandler('character.milestone_add',(S,event)=>{
    const payload=event.consequence.payload||{},title=campaignCommandText(payload.title,180),detail=campaignCommandText(payload.detail,1200);
    if(!title||!S?.char||typeof addMilestone!=='function')return {ok:false,reason:'invalid_milestone'};
    const milestones=Array.isArray(S.char.milestones)?S.char.milestones:[];
    if(milestones.some(item=>String(item?.title||'').trim().toLowerCase()===title.toLowerCase()))return {ok:true,duplicate:true,title};
    addMilestone(S,title,detail);
    const applied=Array.isArray(S.char.milestones)&&S.char.milestones.some(item=>item?.title===title);
    return applied?{ok:true,applied:true,title}:{ok:false,reason:'milestone_not_added'};
  });
  registerCampaignEventHandler('character.cheat_stage_advance',(S,event)=>{
    const payload=event.consequence.payload||{},requested=campaignCommandText(payload.stage,120);
    if(!requested||!S?.char?.cheat)return {ok:false,reason:'invalid_cheat_stage'};
    const stages=Array.isArray(S.char.cheat.stages)?S.char.cheat.stages:CHEAT_DEFAULT_STAGES;
    const current=stages.findIndex(value=>String(value).toLowerCase()===String(S.char.cheat.stage||'').toLowerCase());
    const next=stages.findIndex(value=>String(value).toLowerCase()===requested.toLowerCase());
    if(next!==current+1||next<0)return {ok:false,reason:'cheat_stage_must_advance_one_step'};
    S.char.cheat.stage=stages[next];
    return {ok:true,applied:true,stage:stages[next]};
  });
  registerCampaignEventHandler('style.name_add',(S,event)=>{
    const name=campaignCommandText(event.consequence.payload?.name,100);
    if(!name||typeof normalizeStyleState!=='function')return {ok:false,reason:'invalid_style_name'};
    normalizeStyleState(S);
    if(S.style.names.some(value=>String(value).toLowerCase()===name.toLowerCase()))return {ok:true,duplicate:true,name};
    S.style.names.push(name);
    return {ok:true,applied:true,name};
  });
  registerCampaignEventHandler('relationship.create',(S,event)=>{
    const payload=event.consequence.payload||{},from=campaignCommandText(payload.fromCharacterId,180),to=campaignCommandText(payload.toCharacterId,180),type=campaignCommandText(payload.type,80);
    if(!from||!to||from===to||!type||typeof rgsCreateRelationship!=='function')return {ok:false,reason:'invalid_relationship'};
    const options={eventId:event.id,timestamp:Number(S.t)||event.minute||0,source:'campaign_event',actorCharacterId:event.actorId||'character:protagonist'};
    const part=payload.partnership;
    const result=part&&typeof rgsCreatePartnership==='function'
      ?rgsCreatePartnership(S,{id:campaignCommandText(payload.id,180)||('relationship:'+event.id),fromCharacterId:from,toCharacterId:to,kind:campaignCommandText(part.kind,40)||'romantic',arrangement:campaignCommandText(part.arrangement,40)||'unspecified',secrecy:part.secrecy||{level:'private'},legalRecognition:campaignCommandText(part.legalRecognition,40)||'unknown',culturalRecognition:campaignCommandText(part.culturalRecognition,40)||'unknown',publicRecognition:part.publicRecognition||{status:'unknown'},notes:campaignCommandText(payload.notes,1200),start:campaignCommandText(payload.start,100),status:'active'},options)
      :rgsCreateRelationship(S,{id:campaignCommandText(payload.id,180)||('relationship:'+event.id),fromCharacterId:from,toCharacterId:to,type,notes:campaignCommandText(payload.notes,1200),start:campaignCommandText(payload.start,100),status:campaignCommandText(payload.status,40)||'active',visibility:campaignCommandText(payload.visibility,40)||'private',description:campaignCommandText(payload.description,500)},options);
    return result?.ok?{ok:true,applied:true,relationshipId:result.relationship?.id||result.id||''}:{ok:false,reason:result?.reason||'relationship_create_failed'};
  });
  registerCampaignEventHandler('economy.asset_add',(S,event)=>{
    const payload=event.consequence.payload||{},name=campaignCommandText(payload.name,120);
    if(!name)return {ok:false,reason:'invalid_asset_name'};
    if(!S.economy||typeof S.economy!=='object')S.economy={assets:[]};
    if(!Array.isArray(S.economy.assets))S.economy.assets=[];
    const id=campaignCommandText(payload.id,180)||('asset:'+event.id);
    const existing=S.economy.assets.find(asset=>asset?.id===id);
    if(existing)return existing.name===name?{ok:true,duplicate:true,assetId:id}:{ok:false,reason:'asset_id_conflict'};
    S.economy.assets.push({id,name,type:campaignCommandText(payload.type,60)||'property',location:campaignCommandText(payload.location,120),value:campaignCommandNumber(payload.value,0,100000000)??0,incomePerCycle:campaignCommandNumber(payload.incomePerCycle,0,10000000)??0,upkeepPerCycle:campaignCommandNumber(payload.upkeepPerCycle,0,10000000)??0});
    return {ok:true,applied:true,assetId:id};
  });
  registerCampaignEventHandler('relationship.update',(S,event)=>{
    const payload=event.consequence.payload||{},id=campaignCommandText(payload.relationshipId,180),changes=payload.changes;
    if(!id||!changes||typeof changes!=='object'||Array.isArray(changes)||typeof rgsUpdateRelationship!=='function')return {ok:false,reason:'invalid_relationship_update'};
    const allowed=['notes','status','secrecy','publicRecognition','partnership','type'];
    const clean={};
    for(const key of allowed)if(Object.prototype.hasOwnProperty.call(changes,key))clean[key]=changes[key];
    if(!Object.keys(clean).length)return {ok:false,reason:'no_supported_relationship_changes'};
    const result=rgsUpdateRelationship(S,id,clean,{eventId:event.id,timestamp:Number(S.t)||event.minute||0,actorCharacterId:event.actorId||'character:protagonist'});
    return result?.ok?{ok:true,applied:true,relationshipId:id}:{ok:false,reason:result?.reason||'relationship_update_failed'};
  });
  registerCampaignEventHandler('relationship.social_effect',(S,event)=>{
    const payload=event.consequence.payload||{},from=campaignCommandText(payload.fromCharacterId,180),to=campaignCommandText(payload.toCharacterId,180),effects=payload.effects;
    if(!from||!to||from===to||!effects||typeof effects!=='object'||Array.isArray(effects)||typeof rgsApplySocialEffects!=='function')return {ok:false,reason:'invalid_social_effect'};
    const allowed=['affectionDelta','trustDelta','respectDelta','resentmentDelta','fearDelta'],clean={};
    for(const key of allowed){if(!Object.prototype.hasOwnProperty.call(effects,key))continue;const value=campaignCommandNumber(effects[key],-20,20);if(value===null)return {ok:false,reason:'invalid_social_effect_value'};if(value)clean[key]=value;}
    if(!Object.keys(clean).length)return {ok:false,reason:'no_supported_social_effects'};
    const result=rgsApplySocialEffects(S,{fromCharacterId:from,toCharacterId:to,effects:clean,sourceEventId:event.id},{timestamp:Number(S.t)||event.minute||0});
    return result?.ok?{ok:true,applied:!result.duplicate,duplicate:!!result.duplicate,pairId:result.dynamics?.id||''}:{ok:false,reason:result?.reason||'social_effect_failed'};
  });
  registerCampaignEventHandler('relationship.parentage_create',(S,event)=>{
    const payload=event.consequence.payload||{},parent=campaignCommandText(payload.parentCharacterId,180),child=campaignCommandText(payload.childCharacterId,180),type=campaignCommandText(payload.type,40)||'social';
    if(!parent||!child||parent===child||typeof rgsCreateParentage!=='function')return {ok:false,reason:'invalid_parentage'};
    const result=rgsCreateParentage(S,{id:campaignCommandText(payload.id,180)||('parentage:'+event.id),parentCharacterId:parent,childCharacterId:child,type,notes:campaignCommandText(payload.notes,500),status:campaignCommandText(payload.status,40)||'active',legalRecognition:campaignCommandText(payload.legalRecognition,40)||'unknown',socialRecognition:campaignCommandText(payload.socialRecognition,40)||'unknown',secrecy:payload.secrecy||{level:payload.visibility==='secret'?'secret':'private'},certainty:campaignCommandText(payload.certainty,40)||'confirmed',inheritanceEligible:payload.inheritanceEligible===true},{eventId:event.id,timestamp:Number(S.t)||event.minute||0,actorCharacterId:event.actorId||'character:protagonist',visibility:payload.visibility||'private'});
    return result?.ok?{ok:true,applied:true,parentageId:result.parentage?.id||result.id||('parentage:'+event.id)}:{ok:false,reason:result?.reason||'parentage_create_failed'};
  });
  registerCampaignEventHandler('parentage.create',(S,event)=>{
    const p=event.consequence.payload||{},parent=campaignCommandText(p.parentCharacterId,180),child=campaignCommandText(p.childCharacterId,180),type=campaignCommandText(p.type,40)||'biological';
    if(!parent||!child||parent===child||typeof rgsCreateParentage!=='function')return {ok:false,reason:'invalid_parentage'};
    const result=rgsCreateParentage(S,{id:campaignCommandText(p.id,180)||('parentage:'+event.id),parentCharacterId:parent,childCharacterId:child,type,certainty:campaignCommandText(p.certainty,40)||'confirmed',source:campaignCommandText(p.source,500),evidence:Array.isArray(p.evidence)?p.evidence.slice(0,30):[],notes:campaignCommandText(p.notes,1200),assertedByCharacterId:event.actorId||'character:protagonist'},{eventId:event.id,timestamp:Number(S.t)||event.minute||0,actorCharacterId:event.actorId||'character:protagonist',visibility:p.visibility||'private'});
    return result?.ok?{ok:true,applied:!result.duplicate,duplicate:!!result.duplicate,parentageId:result.parentage?.id||p.id||('parentage:'+event.id)}:{ok:false,reason:result?.reason||'parentage_create_failed'};
  });
  registerCampaignEventHandler('parentage.claim',(S,event)=>{
    const p=event.consequence.payload||{},child=campaignCommandText(p.childCharacterId,180),parent=campaignCommandText(p.parentCharacterId,180);
    if(!child||typeof rgsCreateParentageClaim!=='function')return {ok:false,reason:'invalid_parentage_claim'};
    const result=rgsCreateParentageClaim(S,{id:campaignCommandText(p.id,180)||('parentage-claim:'+event.id),childCharacterId:child,parentCharacterId:parent,assertedByCharacterId:campaignCommandText(p.assertedByCharacterId,180)||event.actorId||'character:protagonist',type:campaignCommandText(p.type,40)||'biological',state:campaignCommandText(p.state,40)||'proposed',certainty:campaignCommandText(p.certainty,40)||'unknown',source:campaignCommandText(p.source,500),evidence:Array.isArray(p.evidence)?p.evidence.slice(0,30):[],evidenceIds:Array.isArray(p.evidenceIds)?p.evidenceIds.slice(0,50):[]},{eventId:event.id,timestamp:Number(S.t)||event.minute||0,actorCharacterId:event.actorId||'character:protagonist',visibility:p.visibility||'private'});
    return result?.ok?{ok:true,applied:!result.duplicate,duplicate:!!result.duplicate,claimId:result.claim?.id||p.id||('parentage-claim:'+event.id)}:{ok:false,reason:result?.reason||'parentage_claim_failed'};
  });
  registerCampaignEventHandler('parentage.dispute',(S,event)=>{
    const p=event.consequence.payload||{},id=campaignCommandText(p.parentageId,180);
    if(!id||typeof rgsDisputeParentage!=='function')return {ok:false,reason:'invalid_parentage_dispute'};
    const result=rgsDisputeParentage(S,id,{id:campaignCommandText(p.id,180)||('parentage-dispute:'+event.id),alternativeParentCharacterId:campaignCommandText(p.alternativeParentCharacterId,180),source:campaignCommandText(p.source,500),evidence:Array.isArray(p.evidence)?p.evidence.slice(0,30):[]},{eventId:event.id,timestamp:Number(S.t)||event.minute||0,actorCharacterId:event.actorId||'character:protagonist',visibility:p.visibility||'private'});
    return result?.ok?{ok:true,applied:!result.duplicate,duplicate:!!result.duplicate,parentageId:id,claimId:result.claim?.id||''}:{ok:false,reason:result?.reason||'parentage_dispute_failed'};
  });
  registerCampaignEventHandler('parentage.correct',(S,event)=>{
    const p=event.consequence.payload||{},id=campaignCommandText(p.parentageId,180),parent=campaignCommandText(p.parentCharacterId,180),type=campaignCommandText(p.type,40),reason=campaignCommandText(p.reason,500);
    if(!id||!parent||!reason||typeof rgsCorrectParentage!=='function')return {ok:false,reason:'invalid_parentage_correction'};
    const result=rgsCorrectParentage(S,id,{id:campaignCommandText(p.replacementId,180)||('parentage-correction:'+event.id),parentCharacterId:parent,type,reason,evidence:Array.isArray(p.evidence)?p.evidence.slice(0,30):[],source:campaignCommandText(p.source,500)||'campaign_relationship_editor'},{eventId:event.id,timestamp:Number(S.t)||event.minute||0,actorCharacterId:event.actorId||'character:protagonist',visibility:p.visibility||'private'});
    return result?.ok?{ok:true,applied:!result.duplicate,duplicate:!!result.duplicate,previousParentageId:id,parentageId:result.parentage?.id||p.replacementId||''}:{ok:false,reason:result?.reason||'parentage_correction_failed'};
  });
  registerCampaignEventHandler('parentage.update',(S,event)=>{
    const p=event.consequence.payload||{},id=campaignCommandText(p.parentageId,180),changes=p.changes;
    if(!id||!changes||typeof changes!=='object'||Array.isArray(changes)||typeof rgsUpdateParentage!=='function')return {ok:false,reason:'invalid_parentage_update'};
    const notes=campaignCommandText(changes.notes,1200);if(!Object.prototype.hasOwnProperty.call(changes,'notes'))return {ok:false,reason:'unsupported_parentage_update'};
    const result=rgsUpdateParentage(S,id,{notes},{eventId:event.id,timestamp:Number(S.t)||event.minute||0,actorCharacterId:event.actorId||'character:protagonist',visibility:p.visibility||'private'});
    return result?.ok?{ok:true,applied:!result.duplicate,duplicate:!!result.duplicate,parentageId:id}:{ok:false,reason:result?.reason||'parentage_update_failed'};
  });
  registerCampaignEventHandler('parentage.end',(S,event)=>{
    const p=event.consequence.payload||{},id=campaignCommandText(p.parentageId,180);
    if(!id||typeof rgsEndParentage!=='function')return {ok:false,reason:'invalid_parentage_end'};
    const result=rgsEndParentage(S,id,{eventId:event.id,timestamp:Number(S.t)||event.minute||0,actorCharacterId:event.actorId||'character:protagonist',visibility:p.visibility||'private'});
    return result?.ok?{ok:true,applied:!result.duplicate,duplicate:!!result.duplicate,parentageId:id}:{ok:false,reason:result?.reason||'parentage_end_failed'};
  });
  registerCampaignEventHandler('relationship.end',(S,event)=>{
    const p=event.consequence.payload||{},id=campaignCommandText(p.relationshipId,180);
    if(!id||typeof rgsEndRelationship!=='function')return {ok:false,reason:'invalid_relationship_end'};
    const result=rgsEndRelationship(S,id,{eventId:event.id,timestamp:Number(S.t)||event.minute||0,actorCharacterId:event.actorId||'character:protagonist',visibility:p.visibility||'private'});
    return result?.ok?{ok:true,applied:!result.duplicate,duplicate:!!result.duplicate,relationshipId:id}:{ok:false,reason:result?.reason||'relationship_end_failed'};
  });
  registerCampaignEventHandler('relationship.partnership_status',(S,event)=>{
    const p=event.consequence.payload||{},id=campaignCommandText(p.relationshipId,180),status=campaignCommandText(p.status,40);
    if(!id||!['separated','former','annulled'].includes(status)||typeof rgsChangePartnershipStatus!=='function')return {ok:false,reason:'invalid_partnership_status'};
    const result=rgsChangePartnershipStatus(S,id,status,{eventId:event.id,timestamp:Number(S.t)||event.minute||0,actorCharacterId:event.actorId||'character:protagonist',visibility:p.visibility||'private',reason:campaignCommandText(p.reason,500)});
    return result?.ok?{ok:true,applied:!result.duplicate,duplicate:!!result.duplicate,relationshipId:id,status}:{ok:false,reason:result?.reason||'partnership_status_failed'};
  });
  registerCampaignEventHandler('gameplay.manual_social_mutation',(S,event)=>{
    const p=event.consequence.payload||{},type=campaignCommandText(p.type,80),payload=p.payload&&typeof p.payload==='object'&&!Array.isArray(p.payload)?p.payload:{};
    const handlers={
      'relationship.create':'relationship.create','relationship.update':'relationship.update',
      'parentage.create':'parentage.create','parentage.claim':'parentage.claim','parentage.dispute':'parentage.dispute',
      'parentage.correct':'parentage.correct','parentage.update':'parentage.update','parentage.end':'parentage.end',
      'relationship.end':'relationship.end','relationship.partnership_status':'relationship.partnership_status'
    };
    const target=handlers[type];if(!target)return {ok:false,reason:'unsupported_social_mutation'};
    const fn=globalThis.__uweCampaignCommandHandlerRegistry?.[target];
    if(typeof fn==='function')return fn(S,{...event,consequence:{...event.consequence,payload}});
    // Registry implementations are not exposed globally; dispatch through the same
    // validated domain operations to keep manual UI writes on the campaign queue.
    if(type==='relationship.create'){
      const from=campaignCommandText(payload.fromCharacterId,180),to=campaignCommandText(payload.toCharacterId,180),kind=payload.partnership;
      if(!from||!to||from===to)return {ok:false,reason:'invalid_relationship'};
      const options={eventId:event.id,timestamp:Number(S.t)||event.minute||0,actorCharacterId:event.actorId||'character:protagonist',visibility:'private'};
      const result=kind?rgsCreatePartnership(S,{id:'relationship:'+event.id,fromCharacterId:from,toCharacterId:to,kind:kind.kind,arrangement:kind.arrangement,secrecy:kind.secrecy,legalRecognition:kind.legalRecognition,culturalRecognition:kind.culturalRecognition,publicRecognition:kind.publicRecognition,notes:campaignCommandText(payload.notes,1200),start:campaignCommandText(payload.start,100),status:'active'},options):rgsCreateRelationship(S,{id:'relationship:'+event.id,fromCharacterId:from,toCharacterId:to,type:campaignCommandText(payload.type,80),notes:campaignCommandText(payload.notes,1200),start:campaignCommandText(payload.start,100),status:'active'},options);
      return result?.ok?{ok:true,applied:!result.duplicate,duplicate:!!result.duplicate,relationshipId:result.relationship?.id||result.id||'relationship:'+event.id}:{ok:false,reason:result?.reason||'relationship_create_failed'};
    }
    if(type==='relationship.update'){
      const id=campaignCommandText(payload.relationshipId,180),changes=payload.changes||{};
      if(!id||!changes||typeof changes!=='object'||Array.isArray(changes))return {ok:false,reason:'invalid_relationship_update'};
      const clean={};for(const key of ['notes','status','secrecy','publicRecognition','partnership','type'])if(Object.prototype.hasOwnProperty.call(changes,key))clean[key]=changes[key];
      const result=rgsUpdateRelationship(S,id,clean,{eventId:event.id,timestamp:Number(S.t)||event.minute||0,actorCharacterId:event.actorId||'character:protagonist'});
      return result?.ok?{ok:true,applied:!result.duplicate,duplicate:!!result.duplicate,relationshipId:id}:{ok:false,reason:result?.reason||'relationship_update_failed'};
    }
    const options={eventId:event.id,timestamp:Number(S.t)||event.minute||0,actorCharacterId:event.actorId||'character:protagonist',visibility:'private'};
    if(type==='parentage.create'){
      const result=rgsCreateParentage(S,{...payload,id:'parentage:'+event.id},{...options,source:payload.source});
      return result?.ok?{ok:true,applied:!result.duplicate,duplicate:!!result.duplicate,parentageId:result.parentage?.id||'parentage:'+event.id}:{ok:false,reason:result?.reason||'parentage_create_failed'};
    }
    if(type==='parentage.claim'){
      const result=rgsCreateParentageClaim(S,{...payload,id:'parentage-claim:'+event.id},options);
      return result?.ok?{ok:true,applied:!result.duplicate,duplicate:!!result.duplicate,claimId:result.claim?.id||'parentage-claim:'+event.id}:{ok:false,reason:result?.reason||'parentage_claim_failed'};
    }
    if(type==='parentage.dispute'){
      const result=rgsDisputeParentage(S,payload.parentageId,payload,options);
      return result?.ok?{ok:true,applied:!result.duplicate,duplicate:!!result.duplicate,parentageId:payload.parentageId}:{ok:false,reason:result?.reason||'parentage_dispute_failed'};
    }
    if(type==='parentage.correct'){
      const parentageId=campaignCommandText(payload.parentageId,180),parentCharacterId=campaignCommandText(payload.parentCharacterId,180),reason=campaignCommandText(payload.reason,500);
      if(!parentageId||!parentCharacterId||!reason)return {ok:false,reason:'invalid_parentage_correction'};
      const result=rgsCorrectParentage(S,parentageId,{...payload,parentCharacterId,reason,id:'parentage-correction:'+event.id},options);
      return result?.ok?{ok:true,applied:!result.duplicate,duplicate:!!result.duplicate,parentageId:result.parentage?.id||''}:{ok:false,reason:result?.reason||'parentage_correction_failed'};
    }
    if(type==='parentage.update'){
      const result=rgsUpdateParentage(S,payload.parentageId,payload.changes||{},options);
      return result?.ok?{ok:true,applied:!result.duplicate,duplicate:!!result.duplicate,parentageId:payload.parentageId}:{ok:false,reason:result?.reason||'parentage_update_failed'};
    }
    if(type==='parentage.end'){
      const result=rgsEndParentage(S,payload.parentageId,options);
      return result?.ok?{ok:true,applied:!result.duplicate,duplicate:!!result.duplicate,parentageId:payload.parentageId}:{ok:false,reason:result?.reason||'parentage_end_failed'};
    }
    if(type==='relationship.end'){
      const result=rgsEndRelationship(S,payload.relationshipId,options);
      return result?.ok?{ok:true,applied:!result.duplicate,duplicate:!!result.duplicate,relationshipId:payload.relationshipId}:{ok:false,reason:result?.reason||'relationship_end_failed'};
    }
    if(type==='relationship.partnership_status'){
      if(!['separated','former','annulled'].includes(payload.status))return {ok:false,reason:'invalid_partnership_status'};
      const result=rgsChangePartnershipStatus(S,payload.relationshipId,payload.status,options);
      return result?.ok?{ok:true,applied:!result.duplicate,duplicate:!!result.duplicate,relationshipId:payload.relationshipId}:{ok:false,reason:result?.reason||'partnership_status_failed'};
    }
    return {ok:false,reason:'unsupported_social_mutation'};
  });
  registerCampaignEventHandler('gameplay.manual_rgs_mutation',(S,event)=>{
    const envelope=event.consequence.payload||{},type=campaignCommandText(envelope.type,100),p=envelope.payload&&typeof envelope.payload==='object'&&!Array.isArray(envelope.payload)?envelope.payload:{};
    const options={eventId:event.id,timestamp:Number(S.t)||event.minute||0,actorCharacterId:event.actorId||'character:protagonist',visibility:envelope.visibility||'private'};
    let result;
    switch(type){
      case 'relationship.create': {
        const from=campaignCommandText(p.fromCharacterId,180),to=campaignCommandText(p.toCharacterId,180),relationshipType=campaignCommandText(p.type,80);
        if(!from||!to||from===to||!relationshipType)return {ok:false,reason:'invalid_relationship'};
        const input={...p,id:campaignCommandText(p.id,180)||('relationship:'+event.id),fromCharacterId:from,toCharacterId:to,type:relationshipType,subtype:campaignCommandText(p.subtype,120),notes:campaignCommandText(p.notes,1200)};
        result=['spouse','romantic','betrothed'].includes(relationshipType)&&typeof rgsCreatePartnership==='function'
          ?rgsCreatePartnership(S,{...input,kind:relationshipType==='spouse'?'marriage':relationshipType==='betrothed'?'betrothal':'romantic',arrangement:'unspecified',secrecy:p.secrecy||{level:'private'},legalRecognition:'unknown',culturalRecognition:'unknown',status:'active'},options)
          :rgsCreateRelationship(S,input,options);
        break;
      }
      case 'relationship.update': {
        const id=campaignCommandText(p.relationshipId,180),changes=p.changes;
        if(!id||!changes||typeof changes!=='object'||Array.isArray(changes))return {ok:false,reason:'invalid_relationship_update'};
        const clean={};for(const key of ['notes','subtype','status','secrecy','publicRecognition','partnership','type'])if(Object.prototype.hasOwnProperty.call(changes,key))clean[key]=changes[key];
        if(!Object.keys(clean).length)return {ok:false,reason:'no_supported_relationship_changes'};
        result=rgsUpdateRelationship(S,id,clean,options);break;
      }
      case 'relationship.update_partnership': {
        const id=campaignCommandText(p.relationshipId,180),changes=p.changes,status=campaignCommandText(p.status,40);
        if(!id||!changes||typeof changes!=='object'||Array.isArray(changes)||!['active','separated','former','annulled','unknown'].includes(status))return {ok:false,reason:'invalid_relationship_partnership_update'};
        const clean={};for(const key of ['notes','subtype','secrecy','publicRecognition','type'])if(Object.prototype.hasOwnProperty.call(changes,key))clean[key]=changes[key];
        if(Object.keys(clean).length){const updated=rgsUpdateRelationship(S,id,clean,{...options,eventId:event.id+':details'});if(!updated?.ok)return updated;}
        result=rgsChangePartnershipStatus(S,id,status,{...options,eventId:event.id+':partnership-status',reason:campaignCommandText(p.reason,500)});break;
      }
      case 'relationship.end':
        result=rgsEndRelationship(S,p.relationshipId,options);break;
      case 'relationship.partnership_status':
        if(!['active','separated','former','annulled','unknown'].includes(p.status))return {ok:false,reason:'invalid_partnership_status'};
        result=rgsChangePartnershipStatus(S,p.relationshipId,p.status,{...options,reason:campaignCommandText(p.reason,500)});break;
      case 'parentage.create':
        result=rgsCreateParentage(S,{...p,id:campaignCommandText(p.id,180)||('parentage:'+event.id)},{...options,visibility:p.visibility||'private'});break;
      case 'parentage.update': {
        const id=campaignCommandText(p.parentageId,180),changes=p.changes;
        if(!id||!changes||typeof changes!=='object'||Array.isArray(changes))return {ok:false,reason:'invalid_parentage_update'};
        const clean={};for(const key of ['notes','secrecy','certainty'])if(Object.prototype.hasOwnProperty.call(changes,key))clean[key]=changes[key];
        if(!Object.keys(clean).length)return {ok:false,reason:'unsupported_parentage_update'};
        result=rgsUpdateParentage(S,id,clean,options);break;
      }
      case 'parentage.end':
        result=rgsEndParentage(S,p.parentageId,options);break;
      case 'knowledge.set':
        result=rgsSetKnowledge(S,p,{timestamp:options.timestamp});break;
      case 'evidence.record':
        result=rgsRecordEvidence(S,p,options);break;
      case 'evidence.share':
        result=rgsShareEvidence(S,p,options);break;
      case 'parentage.claim':
        result=rgsCreateParentageClaim(S,p,options);break;
      case 'parentage.dispute':
        result=rgsDisputeParentage(S,p.parentageId,p,options);break;
      case 'parentage.claim_resolve':
        result=rgsResolveParentageClaim(S,p.claimId,p.decision,{...options,reason:campaignCommandText(p.reason,500)});break;
      case 'parentage.discovery':
        result=rgsRecordParentageDiscovery(S,p,options);break;
      case 'rumour.create':
        result=rgsCreateRumour(S,p,options);break;
      case 'rumour.transmit':
        result=rgsTransmitRumour(S,p,options);break;
      case 'rumour.status':
        result=rgsUpdateRumourStatus(S,p.rumourId,p.status,{...options,reason:campaignCommandText(p.reason,800)});break;
      case 'rumour.correct':
        result=rgsCorrectRumour(S,p,options);break;
      case 'rumour.retract':
        result=rgsRetractRumour(S,p,options);break;
      case 'house.upsert':
        result=rgsUpsertHouse(S,{...p,eventId:event.id},options);break;
      case 'title.upsert':
        result=rgsUpsertSuccessionTitle(S,{...p,eventId:event.id},options);break;
      case 'inheritance.claim_create':
        result=rgsCreateInheritanceClaim(S,{...p,eventId:event.id,assertedByCharacterId:event.actorId||'character:protagonist'});break;
      case 'succession.assess':
        result=rgsAssessSuccession(S,p.input||p,p.policy||{},options);break;
      default:return {ok:false,reason:'unsupported_rgs_mutation'};
    }
    return result?.ok?{ok:true,applied:!result.duplicate,duplicate:!!result.duplicate,recordId:result.relationship?.id||result.parentage?.id||result.evidence?.id||result.rumour?.id||result.claim?.id||result.record?.id||result.house?.id||result.title?.id||result.assessment?.id||p.id||''}:{ok:false,reason:result?.reason||'rgs_mutation_failed'};
  });
  registerCampaignEventHandler('gameplay.manual_dynasty_mutation',(S,event)=>{
    const envelope=event.consequence.payload||{},type=campaignCommandText(envelope.type,100),p=envelope.payload&&typeof envelope.payload==='object'&&!Array.isArray(envelope.payload)?envelope.payload:{};
    const options={eventId:event.id,timestamp:Number(S.t)||event.minute||0,actorCharacterId:event.actorId||'character:protagonist',visibility:'private'};
    let result;
    switch(type){
      case 'house.upsert':
        result=rgsUpsertHouse(S,{...p,eventId:event.id},options);break;
      case 'title.upsert':
        result=rgsUpsertSuccessionTitle(S,{...p,eventId:event.id},options);break;
      case 'inheritance.claim_create':
        result=rgsCreateInheritanceClaim(S,{...p,eventId:event.id,assertedByCharacterId:event.actorId||'character:protagonist'});break;
      case 'succession.assess':
        result=rgsAssessSuccession(S,p.input||p,p.policy||{},options);break;
      default:return {ok:false,reason:'unsupported_dynasty_mutation'};
    }
    return result?.ok?{ok:true,applied:!result.duplicate,duplicate:!!result.duplicate,recordId:result.house?.id||result.title?.id||result.claim?.id||result.assessment?.id||p.id||''}:{ok:false,reason:result?.reason||'dynasty_mutation_failed'};
  });
  registerCampaignEventHandler('progression.skill_practice',(S,event)=>{
    const payload=event.consequence.payload||{},skillId=campaignCommandText(payload.skillId,180),skillName=campaignCommandText(payload.skillName,120);
    if(!skillId||!skillName||typeof recordUweSkillPractice!=='function')return {ok:false,reason:'invalid_skill_practice'};
    const eventId=event.id+':progression';
    const existing=(S.progressionState?.events||[]).find(item=>item.id===eventId);
    if(existing)return {ok:true,duplicate:true,skillId};
    try{
      const result=recordUweSkillPractice(S,{id:skillId,name:skillName,acquisitionState:payload.acquisitionState||'starting'},{ownerId:campaignCommandText(payload.ownerId,180)||'character:protagonist',frameworkId:campaignCommandText(payload.frameworkId,100)||undefined,amount:campaignCommandNumber(payload.amount,0,100000)??1,source:'campaign:'+event.id});
      if(Array.isArray(S.progressionState?.events)){
        const practice=S.progressionState.events.filter(item=>item.type==='practice'&&item.metadata?.skillId===skillId).at(-1);
        if(practice)practice.id=eventId;
      }
      return {ok:true,applied:true,skillId,level:result.track.level,advanced:result.advanced};
    }catch(error){return {ok:false,reason:String(error?.message||'skill_practice_failed').slice(0,180)};}
  });
  // Post-turn progression is a single canonical event. The candidate-state
  // dispatcher makes technique mastery, skill practice, achievements and stage
  // breakthroughs atomic and replay-safe with the rest of the turn.
  registerCampaignEventHandler('gameplay.player_action.validate',(S,event)=>{
    const checked=validateCampaignPlayerActionIntent(S,event?.consequence?.payload?.intent);
    if(!checked.ok)return checked;
    return {ok:true,applied:true,validated:true,intent:checked.intent};
  });
  registerCampaignEventHandler('gameplay.post_turn.progression',(S,event)=>{
    const payload=event?.consequence?.payload||{},log=[],progressionEvents=[];
    if(payload.allowPractice===true){
      if(typeof trainTechniques==='function')trainTechniques(S,String(payload.input||''),log);
      if(typeof recordUweGameplaySkillPractice==='function'){
        progressionEvents.push(...recordUweGameplaySkillPractice(S,String(payload.input||''),log));
      }
    }
    if(typeof checkPromotion==='function')checkPromotion(S,log);
    return {ok:true,applied:true,log,progressionEvents};
  });
  registerCampaignEventHandler('gameplay.patch.batch',(S,event)=>{
    const operations=event?.consequence?.payload?.operations;
    if(!Array.isArray(operations)||!operations.length||operations.length>160)return {ok:false,reason:'invalid_operation_batch'};
    const results=[];
    for(let index=0;index<operations.length;index++){
      const operation=operations[index],type=campaignCommandText(operation?.type,100);
      if(!type||type==='gameplay.patch.batch'||!operation.payload||typeof operation.payload!=='object'||Array.isArray(operation.payload))return {ok:false,reason:'invalid_operation',operationIndex:index};
      const handler=UWE_CAMPAIGN_EVENT_HANDLERS[type];
      if(typeof handler!=='function')return {ok:false,reason:'unknown_operation',operationIndex:index,operationType:type};
      const result=handler(S,{...event,id:`${event.id}:op:${index}`,consequence:{type,payload:operation.payload}});
      if(result===false||result?.ok===false)return {ok:false,reason:'operation_rejected',operationIndex:index,operationType:type,detail:result?.reason||'rejected'};
      results.push({type,result:result&&typeof result==='object'?{...result}:{}});
    }
    return {ok:true,applied:true,operationCount:results.length,results};
  });
}
if(typeof registerCampaignEventHandler==='function')registerUweCampaignCommandHandlers();
