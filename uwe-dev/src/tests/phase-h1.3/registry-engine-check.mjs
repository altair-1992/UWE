import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { UWELibraryRegistry, UWESchemaValidator, UWERegistryError } = require('../../engine/library-registry.js');
const root = path.resolve(new URL('../..', import.meta.url).pathname);
const schemaIndex = JSON.parse(fs.readFileSync(path.join(root, 'schemas/schema-index.json'), 'utf8'));
const schemaFiles = [
  'schemas/content-package.schema.json','schemas/common-definitions.schema.json','schemas/cross-reference.schema.json',
  ...Object.values(schemaIndex.categories).map(x => `schemas/${x.schema}`)
];
const schemas = {};
for (const file of schemaFiles) {
  const schema = JSON.parse(fs.readFileSync(path.join(root, file), 'utf8'));
  schemas[file.replace(/^schemas\//, '')] = schema;
  if (schema.$id) schemas[schema.$id] = schema;
}
const validator = new UWESchemaValidator(schemas);
const registry = new UWELibraryRegistry({ validator, schemaIndex, manifest: JSON.parse(fs.readFileSync(path.join(root,'manifest/library-index.json'),'utf8')) });
const foundation = {
  id:'foundation.test-world', type:'foundation', schemaVersion:1, version:'1.0.0', name:'Test World',
  provenance:{origin:'automated-test',legacyIds:['legacy.test-world']}, dependencies:[], compatibility:{foundations:['foundation.test-world']},
  contributions:{worldModel:{model:'plane'},capabilities:['test-capability']}
};
assert.equal(registry.validatePackage(foundation,{requireSchema:true}).valid,true,'valid foundation passes category schema');
assert.equal(registry.register(foundation).id,foundation.id);
assert.equal(registry.get('legacy.test-world').id,foundation.id,'legacy alias resolves');
assert.equal(registry.list('foundations').length,1,'type-to-registry mapping works');
assert.equal(registry.search({text:'test world'}).length,1,'search works');
assert.throws(()=>registry.register(foundation),e=>e instanceof UWERegistryError && e.code==='DUPLICATE_ID','duplicate IDs rejected');
const bad = {...foundation,id:'bad.foundation',contributions:{worldModel:{model:'moon'},capabilities:[]}};
assert.equal(registry.validatePackage(bad,{requireSchema:true}).valid,false,'category schema rejects invalid enum');
const missingDep = {...foundation,id:'package.with-dep',provenance:{origin:'test'},dependencies:[{id:'missing.required'}]};
registry.register(missingDep);
assert.equal(registry.validateDependencies().issues.some(x=>x.code==='DEPENDENCY_MISSING'),true,'missing dependency reported');
const a={...foundation,id:'cycle.a',provenance:{origin:'test'},dependencies:[{id:'cycle.b'}]};
const b={...foundation,id:'cycle.b',provenance:{origin:'test'},dependencies:[{id:'cycle.a'}]};
const cycleRegistry=new UWELibraryRegistry({validator,schemaIndex,manifest:registry.manifest});
cycleRegistry.register(a); cycleRegistry.register(b);
assert.equal(cycleRegistry.validateDependencies().issues.some(x=>x.code==='DEPENDENCY_CYCLE'),true,'dependency cycle reported');
const refs={...foundation,id:'package.with-ref',provenance:{origin:'test'},references:[{id:'ref.missing',targetRegistry:'lore',targetId:'missing.ref',relation:'uses'}]};
registry.register(refs);
assert.equal(registry.validateReferences().issues.some(x=>x.code==='REFERENCE_MISSING'),true,'unresolved explicit reference reported');
assert.equal(registry.validateCompatibility(['foundation.test-world']).valid,true,'compatible selection passes');
const excluded={...foundation,id:'variant.excluded',type:'variant',provenance:{origin:'test'},compatibility:{foundations:['foundation.other']},contributions:{parentFoundations:['foundation.other'],content:{sample:true}}};
const compatibilityRegistry=new UWELibraryRegistry({validator,schemaIndex,manifest:registry.manifest});
compatibilityRegistry.register(foundation); compatibilityRegistry.register(excluded);
assert.equal(compatibilityRegistry.validateCompatibility(['foundation.test-world','variant.excluded']).valid,false,'foundation incompatibility reported');
const isolated=registry.get(foundation.id); isolated.name='mutated'; assert.equal(registry.get(foundation.id).name,'Test World','returned package is defensive clone');
console.log('H1.3 registry engine checks: 14/14 passed');
const { createRuntimeBridge } = require('../../engine/legacy-library-adapter.js');
const bridge = createRuntimeBridge({
  presets:{old_world:{id:'old_world',name:'Old World'}},
  foundations:{new_world:{id:'new_world',name:'New World'}},
  variants:{old_world:[{id:'variant_one',name:'Variant One'},{id:'variant_shared',name:'Shared'}],new_world:[{id:'variant_shared',name:'Shared'}]},
  modifiers:{modifier_one:{id:'modifier_one',name:'Modifier One'}},
  storyPremises:{premise_one:{id:'premise_one',name:'Premise One'}},
  progression:{progression_one:{id:'progression_one',name:'Progression One'}},
  narrative:{narrative_one:{id:'narrative_one',name:'Narrative One'}},
  advantages:{advantage_one:{id:'advantage_one',name:'Advantage One'}},
  cheats:[{id:'cheat_one',name:'Cheat One'}]
});
assert.equal(bridge.counts.variants,2,'cross-listed variants are deduplicated while preserving owners');
assert.equal(bridge.registry.get('legacy.variants.variant.shared').contributions.owners.length,2,'cross-list ownership retained');
assert.equal(bridge.readOnly,true,'legacy bridge is explicitly read-only');
assert.equal(bridge.migrationComplete,false,'bridge does not claim H5 migration');
const beforeAliasCollision=bridge.registry.packages.size;
assert.throws(()=>bridge.registry.register({...foundation,id:'legacy.other.package',provenance:{origin:'test',legacyIds:['presets:old_world']}}),e=>e.code==='DUPLICATE_ALIAS','duplicate aliases rejected');
assert.equal(bridge.registry.packages.size,beforeAliasCollision,'alias collision does not partially register a package');
const manifestRegistry = await UWELibraryRegistry.fromManifest({registries:[{id:'test-library',path:'packages/',files:['one.json']}]},async file=>({id:'manifest.item',type:'legacy-record',schemaVersion:1,version:'1.0.0',name:'Manifest Item',provenance:{origin:'test'},dependencies:[],compatibility:{},contributions:{}}));
assert.equal(manifestRegistry.loaded.length,1,'manifest loader loads declared package files');
assert.equal(manifestRegistry.registry.get('manifest.item').name,'Manifest Item','manifest-loaded package is retrievable');
console.log('H1.3 additional integration checks: 7/7 passed');
