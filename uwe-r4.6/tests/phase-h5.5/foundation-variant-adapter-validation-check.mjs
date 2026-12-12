import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {createRequire} from 'node:module';
const require=createRequire(import.meta.url);
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../..');
const {UWELibraryRegistry,UWESchemaValidator}=require('../../engine/library-registry.js');
const {composePackages}=require('../../engine/package-composer.js');
const idx=JSON.parse(fs.readFileSync(path.join(root,'schemas/schema-index.json'),'utf8'));
const schemas={};
for(const f of ['content-package.schema.json','common-definitions.schema.json','cross-reference.schema.json'])schemas[f]=JSON.parse(fs.readFileSync(path.join(root,'schemas',f),'utf8'));
for(const v of Object.values(idx.categories)){const s=JSON.parse(fs.readFileSync(path.join(root,'schemas',v.schema),'utf8'));schemas[v.schema]=s;schemas[path.basename(v.schema)]=s;}
const registry=new UWELibraryRegistry({validator:new UWESchemaValidator(schemas),schemaIndex:idx});
const hash=v=>crypto.createHash('sha256').update(JSON.stringify(v)).digest('hex');
const readDir=d=>fs.readdirSync(path.join(root,d)).filter(f=>f.endsWith('.json')).sort().map(f=>({file:f,pkg:JSON.parse(fs.readFileSync(path.join(root,d,f),'utf8'))}));
const foundations=readDir('libraries/packages/content-adapted/foundations');
const variants=readDir('libraries/packages/content-adapted/variants').filter(({pkg})=>!pkg.extensions?.adapter?.h5_6a);
assert.equal(foundations.length,12,'all 12 source foundation records adapted');
assert.equal(variants.length,55,'only variants with exact, unambiguous parent mappings adapted');
const ids=new Set();
for(const {file,pkg} of [...foundations,...variants]){
 assert.ok(!ids.has(pkg.id),`unique canonical ID ${pkg.id}`);ids.add(pkg.id);
 const result=registry.validatePackage(pkg,{requireSchema:true});
 assert.equal(result.valid,true,`${file} schema validation: ${JSON.stringify(result.errors)}`);
 const sourcePath=path.join(root,pkg.provenance.sourceFile);
 const source=JSON.parse(fs.readFileSync(sourcePath,'utf8'));
 assert.equal(pkg.extensions.sourceHash,hash(source),`${file} source hash`);
 assert.deepEqual(pkg.extensions.migrationRecord,source,`${file} complete source record retained`);
 registry.register(pkg,{requireSchema:true});
}
assert.equal(registry.packages.size,67);
assert.equal(registry.validateDependencies().valid,true,'all exact parent dependencies resolve');
assert.equal(registry.validateReferences().valid,true,'no unresolved references are activated');
const aliasIndex=JSON.parse(fs.readFileSync(path.join(root,'libraries/migration/h5.5b/FOUNDATION-ALIASES.json'),'utf8'));
assert.equal(aliasIndex.ambiguous.medieval.length,2,'medieval alias remains explicitly ambiguous');
assert.ok(aliasIndex.aliases.high_fantasy.includes('content.foundations.high_fantasy'));
assert.ok(aliasIndex.aliases.low_fantasy.includes('content.foundations.low_fantasy'));
const report=JSON.parse(fs.readFileSync(path.join(root,'libraries/migration/h5.5b/FOUNDATION-VARIANT-ADAPTER-REPORT.json'),'utf8'));
assert.ok(report.progressionReferencesPending.length>0,'foundation progression references remain visible pending progression adapter');
assert.equal(report.totalSourceRecords,100);
assert.equal(report.foundations.adapted,12);
assert.equal(report.variants.adapted,55);
assert.equal(report.variants.preservationOnly,33);
assert.equal(report.parentResolution.medieval.status,'ambiguous');
assert.equal(report.parentResolution.medieval.count,12);
for(const key of ['isekai','shounen','time_timelines'])assert.equal(report.parentResolution[key].status,'unresolved');
// Composition smoke for every resolved variant, with source packages kept immutable.
let compositions=0;
for(const {pkg:variant} of variants){
 const parent=registry.get(variant.contributions.parentFoundations[0]);
 assert.ok(parent,`${variant.id} parent is registered`);
 const layers=[
  {layerType:'foundation',sourceId:parent.id,definition:parent.contributions},
  {layerType:'variant',sourceId:variant.id,definition:variant.contributions.content}
 ];
 const a=composePackages(layers,{conflictPolicy:'reject'});
 const b=composePackages([...layers].reverse(),{conflictPolicy:'reject'});
 assert.equal(a.valid,true,`${variant.id} composition valid: ${JSON.stringify(a.diagnostics)}`);
 assert.deepEqual(a.value,b.value,`${variant.id} composition deterministic`);
 compositions++;
}
// Missing/ambiguous legacy parents must not be guessed or registered as fake foundation packages.
assert.equal(registry.has('content.foundations.isekai'),false);
assert.equal(registry.has('content.foundations.shounen'),false);
assert.equal(registry.has('content.foundations.time_timelines'),false);
console.log(`H5.5b foundation/variant adapters: PASS — ${foundations.length} foundations + ${variants.length} variants schema-valid; ${compositions} deterministic compositions; aliases, pending progression references and 33 ambiguous/unresolved variants verified.`);
