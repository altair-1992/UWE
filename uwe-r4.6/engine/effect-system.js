/* UWE H5.6j — deterministic, allowlisted effect resolution.
 * Preparation is pure: it returns a transaction and never mutates campaign state.
 * Commit is explicit and applies only known operation types to the canonical test/runtime shape.
 */
(function(root){
  'use strict';
  const clone=v=>v===undefined?undefined:JSON.parse(JSON.stringify(v));
  const isObj=v=>!!v&&typeof v==='object'&&!Array.isArray(v);
  const finite=v=>typeof v==='number'&&Number.isFinite(v);
  const EFFECTS=new Set(['damage','healing','resource_restore','resource_drain','shield','attribute_modifier','status_apply','status_remove','cleanse','movement','teleport','summon','transformation','barrier','reveal','craft','item_create','item_remove','relationship_change','reputation_change','organization_change','territory_change','environment_change','time_advance','knowledge_reveal']);
  const MUTATING=new Set(['damage','healing','resource_restore','resource_drain','shield','attribute_modifier','status_apply','status_remove','cleanse','movement','teleport','summon','transformation','barrier','reveal','craft','item_create','item_remove','relationship_change','reputation_change','organization_change','territory_change','environment_change','time_advance','knowledge_reveal']);
  class EffectError extends Error{constructor(message,code,details={}){super(message);this.name='UWEEffectError';this.code=code;this.details=clone(details);}}
  function validateEffect(effect){
    const errors=[]; if(!isObj(effect))return {valid:false,errors:['effect must be an object']};
    if(!EFFECTS.has(effect.type))errors.push(`unsupported effect type: ${String(effect.type)}`);
    if(effect.magnitude!==undefined&&!finite(effect.magnitude))errors.push('magnitude must be a finite number');
    if(finite(effect.magnitude)&&effect.magnitude<0)errors.push('magnitude cannot be negative');
    if(effect.duration!==undefined&&(!isObj(effect.duration)||!['rounds','minutes','hours','days'].includes(effect.duration.unit)||!finite(effect.duration.value)||effect.duration.value<0))errors.push('duration must use a supported unit and non-negative finite value');
    if(effect.type==='attribute_modifier'&&!effect.attribute)errors.push('attribute_modifier requires attribute');
    if(['resource_restore','resource_drain'].includes(effect.type)&&!effect.resource)errors.push(`${effect.type} requires resource`);
    if(['status_apply','status_remove'].includes(effect.type)&&!effect.statusId)errors.push(`${effect.type} requires statusId`);
    if(['item_create','item_remove','craft'].includes(effect.type)&&!effect.itemId&&!effect.recipeId)errors.push(`${effect.type} requires itemId or recipeId`);
    if(effect.type==='teleport'&&!isObj(effect.position))errors.push('teleport requires position');
    if(effect.type==='movement'&&(!isObj(effect.delta)||!['x','y','z'].every(k=>effect.delta[k]===undefined||finite(effect.delta[k]))))errors.push('movement requires a finite delta');
    if(effect.type==='time_advance'&&(!finite(effect.minutes)||effect.minutes<0))errors.push('time_advance requires non-negative minutes');
    if(effect.type==='cleanse'&&(!Array.isArray(effect.statusTags)||!effect.statusTags.length))errors.push('cleanse requires one or more statusTags');
    return {valid:errors.length===0,errors};
  }
  function getEntity(state,id){return isObj(state?.entities)&&isObj(state.entities[id])?state.entities[id]:null;}
  function calculateMagnitude(effect,actor,scaling={}){
    const magnitudeRequired=new Set(['damage','healing','resource_restore','resource_drain','shield','attribute_modifier','relationship_change','reputation_change']);
    const base=effect.magnitude;
    if(!finite(base)&&magnitudeRequired.has(effect.type))throw new EffectError(`Effect ${effect.type} requires an explicit numeric magnitude.`,'MAGNITUDE_REQUIRED',{effect});
    const safeBase=finite(base)?base:0;
    const factor=finite(scaling.factor)?scaling.factor:1;
    if(factor<0)throw new EffectError('Scaling factor cannot be negative.','SCALING_INVALID');
    let bonus=0;
    if(effect.scaling?.input==='attribute')bonus=Number(actor?.attributes?.[effect.scaling.key])||0;
    else if(effect.scaling?.input==='skill')bonus=Number(actor?.skills?.[effect.scaling.key])||0;
    else if(effect.scaling?.input==='mastery')bonus=Number(actor?.mastery?.[effect.scaling.key])||0;
    const coefficient=finite(effect.scaling?.coefficient)?effect.scaling.coefficient:0;
    const result=(safeBase+bonus*coefficient)*factor;
    if(!Number.isFinite(result)||result<0)throw new EffectError('Resolved magnitude is invalid.','MAGNITUDE_INVALID');
    return result;
  }
  function stageOne(effect,ctx){
    const {actor,target,scaling={}}=ctx; const amount=calculateMagnitude(effect,actor,scaling); const id=target?.id;
    if(!id&& !['time_advance','organization_change','territory_change','environment_change','barrier'].includes(effect.type))throw new EffectError(`${effect.type} requires a target entity.`,'TARGET_REQUIRED');
    const op={type:effect.type,targetId:id||null,amount,effectId:effect.id||null,metadata:clone(effect.metadata||{})};
    switch(effect.type){
      case 'damage':op.resource='health';op.damageType=String(effect.damageType||'physical');break;
      case 'healing':op.resource='health';break;
      case 'resource_restore':case 'resource_drain':op.resource=String(effect.resource);break;
      case 'shield':op.shieldId=String(effect.shieldId||effect.id||'shield');op.duration=clone(effect.duration||null);break;
      case 'attribute_modifier':op.attribute=String(effect.attribute);op.modifierId=String(effect.modifierId||effect.id||'modifier');op.duration=clone(effect.duration||null);break;
      case 'status_apply':op.statusId=String(effect.statusId);op.duration=clone(effect.duration||null);op.stacking=effect.stacking||'replace';break;
      case 'status_remove':op.statusId=String(effect.statusId);break;
      case 'cleanse':op.statusTags=Array.isArray(effect.statusTags)?effect.statusTags.map(String):[];break;
      case 'movement':op.delta=clone(effect.delta||{});break;
      case 'teleport':op.position=clone(effect.position);break;
      case 'summon':op.entity=clone(effect.entityTemplate||{});if(!op.entity.id)throw new EffectError('Summon requires entityTemplate.id.','SUMMON_TEMPLATE_INVALID');break;
      case 'transformation':op.formId=String(effect.formId||'');if(!op.formId)throw new EffectError('Transformation requires formId.','FORM_REQUIRED');op.duration=clone(effect.duration||null);break;
      case 'barrier':op.locationId=String(effect.locationId||'');op.barrierId=String(effect.barrierId||effect.id||'');if(!op.locationId||!op.barrierId)throw new EffectError('Barrier requires locationId and barrierId.','BARRIER_TARGET_REQUIRED');break;
      case 'reveal':case 'knowledge_reveal':op.fact=clone(effect.fact);if(!isObj(op.fact))throw new EffectError('Knowledge effect requires a fact object.','FACT_REQUIRED');break;
      case 'craft':op.recipeId=String(effect.recipeId||'');op.outputs=clone(effect.outputs||[]);if(!op.recipeId||!Array.isArray(op.outputs)||!op.outputs.length)throw new EffectError('Craft requires recipeId and non-empty outputs.','CRAFT_INVALID');break;
      case 'item_create':op.itemId=String(effect.itemId);op.quantity=finite(effect.quantity)?effect.quantity:1;break;
      case 'item_remove':op.itemId=String(effect.itemId);op.quantity=finite(effect.quantity)?effect.quantity:1;break;
      case 'relationship_change':op.otherEntityId=String(effect.otherEntityId==='$target'?(target?.id||''):effect.otherEntityId||'');op.relationshipKey=String(effect.relationshipKey||'general');if(!op.otherEntityId)throw new EffectError('Relationship effect requires otherEntityId.','RELATIONSHIP_TARGET_REQUIRED');break;
      case 'reputation_change':op.reputationKey=String(effect.reputationKey||'general');break;
      case 'organization_change':case 'territory_change':case 'environment_change':op.proposal=clone(effect.proposal||{});if(!isObj(op.proposal))throw new EffectError('World proposal must be an object.','PROPOSAL_INVALID');break;
      case 'time_advance':op.minutes=effect.minutes;break;
      default:throw new EffectError(`No handler for ${effect.type}.`,'HANDLER_MISSING');
    }
    return op;
  }
  function prepareAction(input,state){
    if(!isObj(input)||!isObj(state))throw new EffectError('Action and campaign state are required.','INPUT_INVALID');
    const actor=getEntity(state,input.actorId); if(!actor)throw new EffectError('Actor does not exist.','ACTOR_NOT_FOUND');
    const definition=input.definition||{};
    const targeting=input.targeting||definition.targeting;const targetingMode=isObj(targeting)?targeting.mode:targeting;const target=input.targetId?getEntity(state,input.targetId):(targetingMode==='self'?actor:null);
    if(input.targetId&&!target)throw new EffectError('Target does not exist.','TARGET_NOT_FOUND');
    const errors=[];
    for(const req of definition.requirements||[]){
      if(req.type==='attribute_min'&&Number(actor.attributes?.[req.key]||0)<Number(req.value))errors.push(`attribute ${req.key} below requirement`);
      else if(req.type==='resource_min'&&Number(actor.resources?.[req.key]||0)<Number(req.value))errors.push(`resource ${req.key} below requirement`);
      else if(req.type==='tag'&&!(actor.tags||[]).includes(req.value))errors.push(`missing tag ${req.value}`);
      else if(!['attribute_min','resource_min','tag'].includes(req.type))errors.push(`unsupported requirement ${req.type}`);
    }
    if(errors.length)throw new EffectError('Action requirements were not met.','REQUIREMENTS_FAILED',{errors});
    const cooldownKey=String(input.cooldownKey||input.cooldown?.key||definition.cooldown?.key||definition.id||'');
    if(cooldownKey&&Number(actor.cooldowns?.[cooldownKey]||0)>Number(state.clock?.tick||0))throw new EffectError('Action is on cooldown.','COOLDOWN_ACTIVE',{cooldownKey});
    const costs=[];
    for(const cost of input.costs||definition.costs||[]){
      if(!isObj(cost)||!cost.resource||!finite(cost.amount)||cost.amount<0)throw new EffectError('Each cost requires resource and non-negative finite amount.','COST_INVALID');
      costs.push({resource:String(cost.resource),amount:cost.amount});
    }
    const aggregatedCosts=new Map();for(const cost of costs)aggregatedCosts.set(cost.resource,(aggregatedCosts.get(cost.resource)||0)+cost.amount);
    for(const [resource,amount] of aggregatedCosts)if(Number(actor.resources?.[resource]||0)<amount)throw new EffectError(`Insufficient ${resource}.`,'COST_UNAFFORDABLE',{resource,required:amount});
    costs.splice(0,costs.length,...[...aggregatedCosts].map(([resource,amount])=>({resource,amount})));
    const effects=input.effects||definition.effects||[]; if(!Array.isArray(effects))throw new EffectError('Effects must be an array.','EFFECTS_INVALID');
    const operations=[];
    for(const effect of effects){const v=validateEffect(effect);if(!v.valid)throw new EffectError('Effect definition failed validation.','EFFECT_INVALID',{errors:v.errors,effectId:effect?.id});operations.push(stageOne(effect,{actor,target,scaling:input.scaling||{}}));}
    const removals=new Map();for(const op of operations)if(op.type==='item_remove')removals.set(op.itemId,(removals.get(op.itemId)||0)+op.quantity);
    for(const [itemId,quantity] of removals)if(Number(target?.inventory?.[itemId]||0)<quantity)throw new EffectError(`Insufficient ${itemId}.`,'ITEM_UNAVAILABLE',{itemId,required:quantity});
    return {transactionVersion:'1.0.0',transactionId:String(input.transactionId||`tx:${actor.id}:${state.clock?.tick||0}:${definition.id||'action'}`),actorId:actor.id,targetId:target?.id||null,baseRevision:finite(state.revision)?state.revision:0,costs,operations,cooldown:input.cooldown||definition.cooldown||null,status:'prepared',aiMayCommit:false};
  }
  function commitTransaction(state,tx){
    if(!isObj(state)||!isObj(tx)||tx.status!=='prepared')throw new EffectError('Only a prepared transaction can be committed.','TRANSACTION_INVALID');
    const revision=finite(state.revision)?state.revision:0;if(revision!==tx.baseRevision)throw new EffectError('Campaign state changed after transaction preparation.','REVISION_CONFLICT',{expected:tx.baseRevision,actual:revision});
    const draft=clone(state);const actor=getEntity(draft,tx.actorId);if(!actor)throw new EffectError('Actor disappeared before commit.','ACTOR_NOT_FOUND');
    for(const cost of tx.costs){const have=Number(actor.resources?.[cost.resource]||0);if(have<cost.amount)throw new EffectError(`Insufficient ${cost.resource} at commit.`,'COST_UNAFFORDABLE');actor.resources[cost.resource]=have-cost.amount;}
    for(const op of tx.operations){const entity=op.targetId?getEntity(draft,op.targetId):null; if(op.targetId&&!entity)throw new EffectError('Target disappeared before commit.','TARGET_NOT_FOUND');
      switch(op.type){
        case 'damage':case 'healing':case 'resource_restore':case 'resource_drain':{const key=op.resource;entity.resources=entity.resources||{};const old=Number(entity.resources[key]||0);let amount=op.amount;if(op.type==='damage'){if((entity.immunities||[]).includes(op.damageType)||(entity.immunities||[]).includes('all'))amount=0;else{const resistance=Number(entity.resistances?.[op.damageType]||0);if(!Number.isFinite(resistance)||resistance<0||resistance>1)throw new EffectError('Damage resistance must be between 0 and 1.','RESISTANCE_INVALID',{damageType:op.damageType,resistance});amount*=1-resistance;let remaining=amount;entity.shields=entity.shields||{};for(const shield of Object.values(entity.shields)){const absorbed=Math.min(Math.max(0,Number(shield.value)||0),remaining);shield.value=Math.max(0,(Number(shield.value)||0)-absorbed);remaining-=absorbed;if(remaining<=0)break;}amount=remaining;}}const delta=['damage','resource_drain'].includes(op.type)?-amount:amount;const max=Number(entity.resourceCaps?.[key]);entity.resources[key]=Math.max(0,Number.isFinite(max)?Math.min(max,old+delta):old+delta);break;}
        case 'shield':entity.shields=entity.shields||{};entity.shields[op.shieldId]={value:op.amount,duration:op.duration||null};break;
        case 'attribute_modifier':entity.modifiers=entity.modifiers||{};entity.modifiers[op.modifierId]={attribute:op.attribute,value:op.amount,duration:op.duration};break;
        case 'status_apply':entity.statuses=entity.statuses||[];{const found=entity.statuses.findIndex(s=>s.id===op.statusId);const next={id:op.statusId,duration:op.duration};if(found>=0&&op.stacking==='stack')entity.statuses.push(next);else if(found>=0&&op.stacking==='refresh')entity.statuses[found]={...entity.statuses[found],duration:op.duration};else if(found>=0&&op.stacking==='max'){const prior=entity.statuses[found].duration;const newer=op.duration;if(!prior||!newer||prior.unit!==newer.unit||newer.value>prior.value)entity.statuses[found]={...entity.statuses[found],duration:op.duration};}else if(found>=0)entity.statuses[found]=next;else entity.statuses.push(next);}break;
        case 'status_remove':entity.statuses=(entity.statuses||[]).filter(s=>s.id!==op.statusId);break;
        case 'cleanse':entity.statuses=(entity.statuses||[]).filter(s=>!op.statusTags.some(t=>(s.tags||[]).includes(t)));break;
        case 'movement':entity.position=entity.position||{x:0,y:0,z:0};for(const k of ['x','y','z'])entity.position[k]=(Number(entity.position[k])||0)+(Number(op.delta[k])||0);break;
        case 'teleport':entity.position=clone(op.position);break;
        case 'summon':if(draft.entities[op.entity.id])throw new EffectError('Summoned entity ID already exists.','ENTITY_ID_COLLISION',{id:op.entity.id});draft.entities[op.entity.id]=clone(op.entity);break;
        case 'transformation':entity.formId=op.formId;entity.formDuration=op.duration;break;
        case 'barrier':draft.barriers=draft.barriers||{};draft.barriers[op.barrierId]={locationId:op.locationId,strength:op.amount};break;
        case 'reveal':case 'knowledge_reveal':entity.knowledge=entity.knowledge||[];entity.knowledge.push(clone(op.fact));break;
        case 'craft':case 'item_create':entity.inventory=entity.inventory||{};if(op.type==='craft'){for(const item of op.outputs){entity.inventory[item.itemId]=(Number(entity.inventory[item.itemId])||0)+(Number(item.quantity)||1);}}else entity.inventory[op.itemId]=(Number(entity.inventory[op.itemId])||0)+op.quantity;break;
        case 'item_remove':entity.inventory=entity.inventory||{};if((Number(entity.inventory[op.itemId])||0)<op.quantity)throw new EffectError('Insufficient item quantity.','ITEM_UNAVAILABLE',{itemId:op.itemId});entity.inventory[op.itemId]-=op.quantity;break;
        case 'relationship_change':entity.relationships=entity.relationships||{};entity.relationships[op.otherEntityId]=entity.relationships[op.otherEntityId]||{};entity.relationships[op.otherEntityId][op.relationshipKey]=(Number(entity.relationships[op.otherEntityId][op.relationshipKey])||0)+op.amount;break;
        case 'reputation_change':entity.reputation=entity.reputation||{};entity.reputation[op.reputationKey]=(Number(entity.reputation[op.reputationKey])||0)+op.amount;break;
        case 'organization_change':draft.proposals=draft.proposals||[];draft.proposals.push({domain:'organization',proposal:op.proposal});break;
        case 'territory_change':draft.proposals=draft.proposals||[];draft.proposals.push({domain:'territory',proposal:op.proposal});break;
        case 'environment_change':draft.proposals=draft.proposals||[];draft.proposals.push({domain:'environment',proposal:op.proposal});break;
        case 'time_advance':draft.clock=draft.clock||{};draft.clock.minutes=(Number(draft.clock.minutes)||0)+op.minutes;break;
        default:throw new EffectError(`Commit handler missing for ${op.type}.`,'HANDLER_MISSING');
      }
    }
    if(tx.cooldown){actor.cooldowns=actor.cooldowns||{};const ticks=finite(tx.cooldown.ticks)?tx.cooldown.ticks:0;if(ticks<0)throw new EffectError('Cooldown ticks cannot be negative.','COOLDOWN_INVALID');actor.cooldowns[tx.cooldown.key||tx.transactionId]=(Number(draft.clock?.tick)||0)+ticks;}
    draft.revision=revision+1;return draft;
  }
  const api={EffectError,EFFECT_TYPES:[...EFFECTS],getRegistry:()=>clone(root.UWE_MECHANICAL_EFFECT_REGISTRY||null),validateEffect,prepareAction,commitTransaction};
  root.UWE_EFFECT_SYSTEM=api;if(typeof module!=='undefined'&&module.exports)module.exports=api;
})(typeof globalThis!=='undefined'?globalThis:window);
