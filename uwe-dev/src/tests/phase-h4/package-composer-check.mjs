import assert from 'node:assert/strict';
import composer from '../../engine/package-composer.js';
const { composePackages } = composer;
let checks=0;const check=(v,m)=>{assert.ok(v,m);checks++;};
const layers=[
 {layerType:'campaign',sourceId:'campaign',definition:{world:{name:'Custom',tags:['campaign']}}},
 {layerType:'variant',sourceId:'variant',definition:{world:{tags:['urban'],features:[{id:'markets',name:'Markets'}]}}},
 {layerType:'global',sourceId:'global',definition:{world:{name:'Default',features:[{id:'roads',name:'Roads'}]}}},
 {layerType:'foundation',sourceId:'foundation',definition:{world:{model:'plane',features:[{id:'markets',name:'Foundation Markets'}]}}},
 {layerType:'modifier',sourceId:'modifier',definition:{world:{weather:'volatile'}}}
];
const r=composePackages(layers);
check(r.order.map(x=>x.layerType).join(',')==='global,foundation,variant,modifier,campaign','composition uses canonical five-layer order');
check(r.value.world.name==='Default','same-field collision does not silently overwrite earlier value');
check(r.value.world.model==='plane'&&r.value.world.weather==='volatile','non-conflicting layer fields compose');
check(r.value.world.features.length===2,'stable-ID arrays merge without duplicating entries');
check(r.diagnostics.some(x=>x.code==='FIELD_COLLISION'),'field collisions are reported');
check(r.provenance.some(x=>x.sourceId==='foundation'),'field provenance is retained');
check(r.valid,'reported non-fatal collision leaves report-mode composition usable');
const strict=composePackages(layers,{conflictPolicy:'require-resolution'});
check(!strict.valid&&strict.requiresResolution,'require-resolution rejects unresolved collisions');
const reject=composePackages(layers,{conflictPolicy:'reject'});
check(!reject.valid,'reject policy rejects collisions');
const override=composePackages([
 {layerType:'global',sourceId:'g',definition:{theme:{primary:'#000'}}},
 {layerType:'foundation',sourceId:'f',definition:{},operations:[{target:'/theme/primary',strategy:'override',value:'#fff',reason:'Foundation theme'}]}
]);
check(override.value.theme.primary==='#fff','explicit override applies');
check(override.provenance.some(x=>x.strategy==='override'),'override provenance retained');
const declaredOverride=composePackages([{layerType:'global',sourceId:'g',definition:{theme:{primary:'#000'}}},{layerType:'foundation',sourceId:'f',definition:{theme:{primary:'#fff'}},overrideDeclarations:[{target:'/theme/primary',strategy:'override',reason:'Foundation is authoritative for its theme.'}]}]);
check(declaredOverride.value.theme.primary==='#fff'&&declaredOverride.diagnostics.some(x=>x.code==='DECLARED_OVERRIDE_APPLIED'),'package descriptor override declaration is applied and explained');
const declaredConflict=composePackages([{layerType:'global',sourceId:'g',definition:{theme:{primary:'#000'}}},{layerType:'variant',sourceId:'v',definition:{theme:{primary:'#fff'}},overrideDeclarations:[{target:'/theme/primary',strategy:'conflict',reason:'Variant cannot coexist with selected theme.'}]}]);
check(!declaredConflict.valid&&declaredConflict.diagnostics.some(x=>x.code==='DECLARED_CONFLICT'),'package descriptor conflict declaration blocks composition');
const addCollision=composePackages([{layerType:'global',sourceId:'g',definition:{x:1}},{layerType:'variant',sourceId:'v',operations:[{target:'/x',strategy:'add',value:2}]}]);
check(addCollision.diagnostics.some(x=>x.code==='ADD_TARGET_EXISTS'),'add cannot replace an existing target');
const noValue=composePackages([{layerType:'global',sourceId:'g',operations:[{target:'/x',strategy:'override'}]}]);
check(noValue.diagnostics.some(x=>x.code==='OPERATION_VALUE_REQUIRED'),'replacement requires an explicit value');
const disable=composePackages([{layerType:'global',sourceId:'g',definition:{feature:{enabled:true}}},{layerType:'campaign',sourceId:'c',operations:[{target:'/feature/enabled',strategy:'disable'}]}]);
check(disable.disabled.length===1&&disable.value.feature.enabled.disabled===true,'disable is explicit and reversible metadata is retained');
const remove=composePackages([{layerType:'global',sourceId:'g',definition:{feature:{enabled:true}}},{layerType:'campaign',sourceId:'c',operations:[{target:'/feature/enabled',strategy:'remove'}]}]);
check(!('enabled' in remove.value.feature),'remove applies only when explicitly requested');
const missingRemove=composePackages([{layerType:'campaign',sourceId:'c',operations:[{target:'/missing',strategy:'remove'}]}]);
check(missingRemove.diagnostics.some(x=>x.code==='REMOVE_TARGET_MISSING'),'missing removal target is explained');
const conflict=composePackages([{layerType:'global',sourceId:'g',definition:{x:1}},{layerType:'campaign',sourceId:'c',operations:[{target:'/x',strategy:'conflict',reason:'Incompatible premise'}]}]);
check(!conflict.valid&&conflict.diagnostics.some(x=>x.code==='DECLARED_CONFLICT'),'declared conflict blocks composition');
const forbidden=composePackages([{layerType:'campaign',sourceId:'c',definition:{campaignState:{money:100}}}]);
check(!forbidden.valid&&forbidden.diagnostics.some(x=>x.code==='AUTHORITATIVE_STATE_FORBIDDEN'),'authoritative campaign state is protected');
const unknown=composePackages([{layerType:'random',sourceId:'bad',definition:{x:1}}]);
check(!unknown.valid&&unknown.diagnostics.some(x=>x.code==='LAYER_TYPE_INVALID'),'unknown layers rejected');
const malformed=composePackages([{layerType:'campaign',sourceId:'c',operations:[{target:'not-a-pointer',strategy:'override',value:1}]}]);
check(malformed.diagnostics.some(x=>x.code==='POINTER_INVALID'),'malformed pointers rejected');
const malformedEscape=composePackages([{layerType:'campaign',sourceId:'c',operations:[{target:'/bad~2escape',strategy:'override',value:1}]}]);
check(malformedEscape.diagnostics.some(x=>x.code==='POINTER_INVALID'),'invalid JSON Pointer escapes rejected');
const reset=composePackages([{layerType:'global',sourceId:'g',definition:{theme:{primary:'#000'}}},{layerType:'campaign',sourceId:'c',definition:{theme:{primary:'#fff'}},operations:[{target:'/theme/primary',strategy:'reset'}]}]);
check(reset.value.theme.primary==='#000','reset restores lower-precedence snapshot');
const stableA=composePackages([...layers].reverse());
check(JSON.stringify(r.order.map(x=>x.sourceId))===JSON.stringify(stableA.order.map(x=>x.sourceId)),'same priority order is deterministic independent of input order');
const stableValue=composePackages([{layerType:'global',sourceId:'a',definition:{list:[{id:'a',v:1}]}},{layerType:'global',sourceId:'b',definition:{list:[{id:'b',v:2}]}}]);
check(stableValue.value.list.map(x=>x.id).join(',')==='a,b','keyed arrays preserve deterministic item order');
console.log(`H4 deterministic package composer: ${checks} assertions passed.`);
