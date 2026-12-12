import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { UWEPresentationRegistry } = require('../../engine/presentation-registry.js');
const r = new UWEPresentationRegistry(); let checks=0;
const test=(name,fn)=>{fn();checks++;console.log(`PASS ${name}`)};
test('six layers are sorted deterministically regardless of input order',()=>{
 const x=r.compose([{layerType:'user',sourceId:'u',definition:{x:6}},{layerType:'global',sourceId:'g',definition:{x:1}},{layerType:'foundation',sourceId:'f',definition:{x:2}},{layerType:'variant',sourceId:'v',definition:{x:3}},{layerType:'modifier',sourceId:'m',definition:{x:4}},{layerType:'campaign',sourceId:'c',definition:{x:5}}]);
 assert.deepEqual(x.order.map(a=>a.layerType),['global','foundation','variant','modifier','campaign','user']); assert.equal(x.value.x,6);
});
test('extend recursively merges objects and appends unique-ID arrays',()=>{
 const x=r.compose([{layerType:'global',sourceId:'g',definition:{theme:{colors:{bg:'#000'},items:[{id:'a',v:1}]}}},{layerType:'variant',sourceId:'v',operations:[{target:'/theme',strategy:'extend',value:{colors:{accent:'#fff'},items:[{id:'b',v:2}]}}]}]);
 assert.deepEqual(JSON.parse(JSON.stringify(x.value.theme.items)),[{id:'a',v:1},{id:'b',v:2}]); assert.equal(x.value.theme.colors.accent,'#fff');
});
test('extend can initialize a missing object path without replacing siblings',()=>{
 const x=r.compose([{layerType:'global',sourceId:'g',definition:{theme:{mode:'dark'}}},{layerType:'variant',sourceId:'v',operations:[{target:'/theme/tokens',strategy:'extend',value:{colors:{accent:'#f00'}}}]}]);
 assert.equal(x.value.theme.mode,'dark'); assert.equal(x.value.theme.tokens.colors.accent,'#f00'); assert.equal(x.valid,true);
});
test('array extension without stable IDs is rejected and explained',()=>{
 const x=r.compose([{layerType:'global',sourceId:'g',definition:{items:['a']}},{layerType:'variant',sourceId:'v',operations:[{target:'/items',strategy:'extend',value:['b']}]}]);
 assert.equal(x.conflicts[0].code,'ARRAY_ID_REQUIRED'); assert.equal(x.valid,false);
});
test('replace and exact-path override preserve unrelated siblings',()=>{
 const x=r.compose([{layerType:'global',sourceId:'g',definition:{theme:{colors:{bg:'#000',accent:'#111'},radius:4}}},{layerType:'variant',sourceId:'v',operations:[{target:'/theme/colors/accent',strategy:'override',value:'#f00'}]},{layerType:'campaign',sourceId:'c',operations:[{target:'/theme/radius',strategy:'replace',value:9}]}]);
 assert.equal(x.value.theme.colors.bg,'#000'); assert.equal(x.value.theme.colors.accent,'#f00'); assert.equal(x.value.theme.radius,9);
});
test('disable records suppression without deleting definition',()=>{
 const x=r.compose([{layerType:'global',sourceId:'g',definition:{icons:{map:'map-icon'}}},{layerType:'user',sourceId:'u',operations:[{target:'/icons/map',strategy:'disable'}]}]);
 assert.equal(x.value.icons.map,'map-icon'); assert.equal(x.disabled.length,1);
});
test('reset restores next lower-precedence layer value',()=>{
 const x=r.compose([{layerType:'global',sourceId:'g',definition:{theme:{accent:'gold'}}},{layerType:'foundation',sourceId:'f',operations:[{target:'/theme/accent',strategy:'override',value:'jade'}]},{layerType:'variant',sourceId:'v',operations:[{target:'/theme/accent',strategy:'reset'}]}]);
 assert.equal(x.value.theme.accent,'jade');
});
test('same-layer collisions are diagnosed and require-resolution blocks commit',()=>{
 const x=r.compose([{layerType:'variant',sourceId:'v1',priority:1,definition:{theme:{accent:'jade'}}},{layerType:'variant',sourceId:'v2',priority:1,definition:{theme:{accent:'gold'}}}],{conflictPolicy:'require-resolution'});
 assert.ok(x.conflicts.some(c=>c.code==='PRESENTATION_OVERRIDE_COLLISION')); assert.equal(x.requiresResolution,true); assert.equal(x.valid,false);
});
test('gameplay and authoritative state paths are prohibited',()=>{
 const x=r.compose([{layerType:'user',sourceId:'u',operations:[{target:'/gameplay/damage',strategy:'override',value:99},{target:'/authoritativeState/hp',strategy:'replace',value:1}]}]);
 assert.equal(x.valid,false); assert.equal(x.conflicts.filter(c=>c.code==='GAMEPLAY_TARGET_FORBIDDEN').length,2);
});
test('composition provenance identifies source and strategy',()=>{
 const x=r.compose([{layerType:'global',sourceId:'defaults',definition:{theme:{accent:'gold'}}},{layerType:'variant',sourceId:'urban',operations:[{target:'/theme/accent',strategy:'override',value:'neon'}]}]);
 assert.ok(x.provenance.some(p=>p.sourceId==='urban'&&p.target==='/theme/accent'&&p.strategy==='override'));
});
test('contributed values receive per-path source provenance',()=>{
 const x=r.compose([{layerType:'global',sourceId:'global-defaults',definition:{theme:{colors:{background:'#000',accent:'#f0f'}}}}]);
 assert.ok(x.provenance.some(p=>p.target==='/theme/colors/background'&&p.sourceId==='global-defaults'&&p.strategy==='contribution'));
});
console.log(`RESULT ${checks}/${checks} composition checks passed`);
