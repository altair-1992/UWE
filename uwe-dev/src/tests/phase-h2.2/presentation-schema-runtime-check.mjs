import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
const require=createRequire(import.meta.url);
const {UWESchemaValidator}=require('../../engine/library-registry.js');
const root=path.resolve(new URL('../..',import.meta.url).pathname);
const dir=path.join(root,'schemas/presentation');
const index=JSON.parse(fs.readFileSync(path.join(dir,'schema-index.json'),'utf8'));
const schemas={};
for(const [category,entry] of Object.entries(index.categories)){
  const schema=JSON.parse(fs.readFileSync(path.join(dir,entry.schema),'utf8'));
  schemas[entry.schema]=schema;
  if(schema.$id) schemas[schema.$id]=schema;
}
const inheritance=JSON.parse(fs.readFileSync(path.join(dir,index.inheritanceContract),'utf8'));
schemas[index.inheritanceContract]=inheritance;
const validator=new UWESchemaValidator(schemas);
const base=(id,type,definition)=>({id,type,schemaVersion:1,version:'1.0.0',name:`Test ${type}`,provenance:{origin:'automated-test'},definition});
const samples={
 theme:base('theme.test','theme',{tokens:{colors:{surface:'#000'}}}),
 'icon-set':base('icons.test','icon-set',{icons:{story:{assetId:'icon.story',glyphFallback:'📖'}}}),
 'emblem-set':base('emblems.test','emblem-set',{emblems:{crest:{assetId:'emblem.crest'}}}),
 'badge-set':base('badges.test','badge-set',{badges:{rank:{assetId:'badge.rank'}}}),
 terminology:base('terms.test','terminology',{terms:{'nav.story':{label:'Story'}}}),
 navigation:base('navigation.test','navigation',{menus:{primary:[{id:'story',labelKey:'nav.story',order:0}]}}),
 'status-display':base('status.test','status-display',{indicators:{health:{labelKey:'status.health'}}}),
 'progression-display':base('progression.test','progression-display',{views:{primary:{display:'ladder'}}}),
 'resource-display':base('resource.test','resource-display',{presentations:{energy:{display:'bar'}}}),
 'archive-display':base('archive.test','archive-display',{views:{history:{layout:'timeline'}}}),
 'presentation-overlay':base('overlay.test','presentation-overlay',{layers:[{sourceId:'foundation.test',layerType:'foundation',priority:100}],operations:[{target:'/tokens/colors/accent',strategy:'override',value:'#fff'},{target:'/icons/legacy',strategy:'disable'},{target:'/tokens/colors/accent',strategy:'reset'}]})
};
let passed=0;
for(const [category,pkg] of Object.entries(samples)){
  const schema=schemas[index.categories[category].schema];
  const result=validator.validate(pkg,schema);
  assert.equal(result.valid,true,`${category} valid sample: ${JSON.stringify(result.errors)}`);
  const invalid={...pkg,type:'not-'+category};
  assert.equal(validator.validate(invalid,schema).valid,false,`${category} rejects wrong type`);
  passed+=2;
}
const expected=['global','foundation','variant','modifier','campaign','user'];
assert.deepEqual(inheritance.properties.compositionOrder.const,expected);
const contract={compositionOrder:expected,mergeStrategies:{extend:'deep-merge-objects-and-append-unique-id-arrays',replace:'replace-entire-target-value',override:'set-exact-target-path',disable:'mark-target-disabled-without-deleting-definition',reset:'restore-value-from-next-lower-precedence-layer'},conflictPolicy:'require-resolution',pathRules:{absolutePointer:'JSON-Pointer',stableSemanticIds:true,noGameplayPaths:true},arrayRules:{default:'reject-implicit-merge',identityField:'id'},provenance:true};
assert.equal(validator.validate(contract,inheritance).valid,true,'inheritance contract passes runtime validator');
const badOverlay={...samples['presentation-overlay'],definition:{...samples['presentation-overlay'].definition,operations:[{target:'/tokens/colors/accent',strategy:'override'}]}};
assert.equal(validator.validate(badOverlay,schemas[index.categories['presentation-overlay'].schema]).valid,false,'override without value is rejected by runtime validator');
console.log(`H2.2 runtime schema checks: ${passed+3}/${passed+3} passed (${passed} package checks + precedence and override contract checks)`);
