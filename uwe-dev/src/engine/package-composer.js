/* UWE H4 — deterministic five-layer package composition. Pure and campaign-state agnostic. */
(function(root){'use strict';
const ORDER=['global','foundation','variant','modifier','campaign'];
const clone=v=>v===undefined?undefined:JSON.parse(JSON.stringify(v));
const obj=v=>v!==null&&typeof v==='object'&&!Array.isArray(v);
const parts=p=>{if(typeof p!=='string'||!p.startsWith('/')||p==='/'||p.split('/').some(x=>/~(?![01])/.test(x)))throw new Error('Target must be a valid absolute JSON Pointer.');return p.slice(1).split('/').map(x=>x.replace(/~1/g,'/').replace(/~0/g,'~'));};
function getAt(o,p){let v=o;for(const k of parts(p)){if(v==null)return undefined;v=v[k];}return v;}
function setAt(o,p,v){const ks=parts(p);let cur=o;for(const k of ks.slice(0,-1)){if(!obj(cur[k])&&!Array.isArray(cur[k]))cur[k]={};cur=cur[k];}cur[ks.at(-1)]=clone(v);}
function delAt(o,p){const ks=parts(p);let cur=o;for(const k of ks.slice(0,-1)){if(cur==null)return;cur=cur[k];}if(cur!=null)delete cur[ks.at(-1)];}
function leaves(v,p=''){if(!obj(v))return p?[p]:[];return Object.keys(v).sort().flatMap(k=>leaves(v[k],`${p}/${k.replace(/~/g,'~0').replace(/\//g,'~1')}`));}
function mergeValue(a,b,path,diagnostics,provenance,source,policy,declarations=[]){
 if(a===undefined)return clone(b);
 if(obj(a)&&obj(b)){const out=clone(a);for(const k of Object.keys(b).sort()){const p=`${path}/${k.replace(/~/g,'~0').replace(/\//g,'~1')}`;out[k]=mergeValue(a[k],b[k],p,diagnostics,provenance,source,policy,declarations);}return out;}
 if(Array.isArray(a)&&Array.isArray(b)){
  const keyed=[...a,...b].every(x=>obj(x)&&typeof x.id==='string');
  if(!keyed){if(JSON.stringify(a)===JSON.stringify(b))return clone(a);diagnostics.push(diag('ARRAY_COLLISION',path,source,'Unkeyed arrays cannot be merged safely; the earlier array was retained.', 'warning'));return clone(a);}
  const out=clone(a),idx=new Map(out.map((x,i)=>[x.id,i]));for(const item of b){if(!idx.has(item.id)){idx.set(item.id,out.length);out.push(clone(item));}else{const i=idx.get(item.id);out[i]=mergeValue(out[i],item,`${path}/@${item.id}`,diagnostics,provenance,source,policy,declarations);}}return out;
 }
 if(JSON.stringify(a)===JSON.stringify(b))return clone(a);
 const declaration=declarations.find(d=>d&&d.target===path);
 if(declaration&&['override','replace'].includes(declaration.strategy)){
  diagnostics.push(diag('DECLARED_OVERRIDE_APPLIED',path,source,declaration.reason||`Declared ${declaration.strategy} applied.`,'info',{strategy:declaration.strategy}));
  provenance.push({target:path,sourceId:source.sourceId,layerType:source.layerType,strategy:declaration.strategy,reason:declaration.reason||null});
  return clone(b);
 }
 if(declaration?.strategy==='conflict'){
  diagnostics.push(diag('DECLARED_CONFLICT',path,source,declaration.reason||'Package explicitly declares a conflict.','error'));
  return clone(a);
 }
 diagnostics.push(diag('FIELD_COLLISION',path,source,'Multiple layers define this field. Explicit override resolution is required to replace the earlier value.','warning'));
 provenance.push({target:path,sourceId:source.sourceId,strategy:'collision-retained-earlier'});
 return clone(a);
}
function diag(code,target,source,message,severity='warning',extra={}){return{code,target,sourceId:source.sourceId,layerType:source.layerType,message,severity,...extra};}
function composePackages(layers=[],options={}){
 const diagnostics=[],provenance=[],applied=[],disabled=[],conflicts=[];const policy=options.conflictPolicy||'report';
 const ordered=layers.map((l,i)=>({...clone(l),layerType:l.layerType||'global',sourceId:l.sourceId||l.packageId||`layer-${i}`,priority:Number.isFinite(l.priority)?l.priority:0,_index:i}));
 ordered.sort((a,b)=>ORDER.indexOf(a.layerType)-ORDER.indexOf(b.layerType)||a.priority-b.priority||String(a.sourceId).localeCompare(String(b.sourceId))||a._index-b._index);
 const unknown=ordered.filter(x=>!ORDER.includes(x.layerType));for(const l of unknown)diagnostics.push(diag('LAYER_TYPE_INVALID','',l,`Unknown composition layer '${l.layerType}'.`,'error'));
 let state=clone(options.base||{});const writers=new Map();
 for(const layer of ordered){if(!ORDER.includes(layer.layerType))continue;
  const layerSnapshot=clone(state);
  const payload=obj(layer.definition)?clone(layer.definition):{};
  const forbidden=leaves(payload).filter(p=>/^\/(?:campaignState|worldState|characterState|npcState|authoritativeState)(?:\/|$)/i.test(p));
  if(forbidden.length){diagnostics.push(diag('AUTHORITATIVE_STATE_FORBIDDEN',forbidden[0],layer,'Package composition cannot mutate authoritative campaign state.','error'));continue;}
  const paths=leaves(payload);
  for(const target of paths){const prev=writers.get(target);if(prev&&prev.sourceId!==layer.sourceId){diagnostics.push(diag('FIELD_COLLISION',target,layer,`Field also contributed by '${prev.sourceId}'. Earlier value retained unless an explicit operation resolves it.`,'warning',{previousSourceId:prev.sourceId}));}}
  state=mergeValue(state,payload,'',diagnostics,provenance,layer,policy,layer.overrideDeclarations||[]);
  for(const target of paths){if(!writers.has(target))writers.set(target,{sourceId:layer.sourceId,layerType:layer.layerType});provenance.push({target,sourceId:layer.sourceId,layerType:layer.layerType,strategy:'additive-merge'});}
  applied.push({sourceId:layer.sourceId,layerType:layer.layerType,kind:'definition'});
  const operations=[...(layer.operations||[]),...(layer.overrideDeclarations||[])];
  for(const op of operations){
   if(!op||typeof op.target!=='string'||!['add','extend','replace','override','disable','remove','conflict'].includes(op.strategy)){diagnostics.push(diag('OPERATION_INVALID',op?.target||'',layer,'Malformed or unsupported composition operation.','error'));continue;}
   let old;try{old=getAt(state,op.target);}catch(e){diagnostics.push(diag('POINTER_INVALID',op.target,layer,e.message,'error'));continue;}
   const prior=writers.get(op.target);const explicit=op.strategy==='override'||op.strategy==='replace'||op.strategy==='disable'||op.strategy==='remove'||op.strategy==='conflict'||op.strategy==='reset';
   if(prior&&prior.sourceId!==layer.sourceId&&!explicit&&op.strategy!=='extend'&&op.strategy!=='add'){
    diagnostics.push(diag('OVERRIDE_NOT_EXPLICIT',op.target,layer,`Operation would replace '${prior.sourceId}' without an explicit override strategy.`,'error',{previousSourceId:prior.sourceId}));continue;
   }
   if(op.strategy==='conflict'){diagnostics.push(diag('DECLARED_CONFLICT',op.target,layer,op.reason||'Package explicitly declares a conflict.','error',{previousSourceId:prior?.sourceId||null}));continue;}
   if(['replace','override','add'].includes(op.strategy)&&op.value===undefined){diagnostics.push(diag('OPERATION_VALUE_REQUIRED',op.target,layer,`${op.strategy} requires a value.`,'error'));continue;}
   try{
    if(op.strategy==='add'){if(old!==undefined){diagnostics.push(diag('ADD_TARGET_EXISTS',op.target,layer,'Add cannot silently replace an existing target.','error'));continue;}setAt(state,op.target,op.value);}
    else if(op.strategy==='extend'){if(op.value===undefined){diagnostics.push(diag('OPERATION_VALUE_REQUIRED',op.target,layer,'Extend requires a value.','error'));continue;}setAt(state,op.target,mergeValue(old,op.value,op.target,diagnostics,provenance,layer,policy));}
    else if(op.strategy==='replace'||op.strategy==='override')setAt(state,op.target,op.value);
    else if(op.strategy==='disable'){if(old===undefined){diagnostics.push(diag('DISABLE_TARGET_MISSING',op.target,layer,'Cannot disable a target that does not exist.','warning'));continue;}disabled.push({target:op.target,sourceId:layer.sourceId,previousValue:clone(old)});setAt(state,op.target,{disabled:true,previousValue:clone(old)});}
    else if(op.strategy==='remove'){if(old===undefined){diagnostics.push(diag('REMOVE_TARGET_MISSING',op.target,layer,'Cannot remove a target that does not exist.','warning'));continue;}delAt(state,op.target);}
    else if(op.strategy==='reset'){const baseline=getAt(layerSnapshot,op.target);if(baseline===undefined){diagnostics.push(diag('RESET_TARGET_MISSING',op.target,layer,'No lower-precedence value exists to reset to.','warning'));continue;}setAt(state,op.target,baseline);}
    writers.set(op.target,{sourceId:layer.sourceId,layerType:layer.layerType});applied.push({sourceId:layer.sourceId,layerType:layer.layerType,target:op.target,strategy:op.strategy});provenance.push({target:op.target,sourceId:layer.sourceId,layerType:layer.layerType,strategy:op.strategy,reason:op.reason||null});
   }catch(e){diagnostics.push(diag('OPERATION_FAILED',op.target,layer,e.message,'error'));}
  }
 }
 const errors=diagnostics.filter(d=>d.severity==='error');const hasConflicts=diagnostics.some(d=>d.code==='FIELD_COLLISION'||d.code==='ARRAY_COLLISION');
 const valid=errors.length===0&&!(policy==='reject'&&hasConflicts)&&!(policy==='require-resolution'&&hasConflicts);
 return{valid,value:state,order:ordered.filter(x=>ORDER.includes(x.layerType)).map(x=>({layerType:x.layerType,sourceId:x.sourceId,priority:x.priority})),applied,provenance,disabled,diagnostics,conflicts:diagnostics.filter(d=>d.code.includes('COLLISION')||d.code==='DECLARED_CONFLICT'),requiresResolution:policy==='require-resolution'&&hasConflicts,conflictPolicy:policy};
}
const api={PACKAGE_COMPOSITION_LAYER_ORDER:ORDER.slice(),composePackages};root.UWE_PACKAGE_COMPOSER_API=api;if(typeof module!=='undefined'&&module.exports)module.exports=api;
})(typeof globalThis!=='undefined'?globalThis:window);
