import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
const require=createRequire(import.meta.url);
const root=process.cwd();
const {UWELibraryRegistry,UWESchemaValidator}=require('../../engine/library-registry.js');
const {composePackages}=require('../../engine/package-composer.js');
const schemaIndex=JSON.parse(fs.readFileSync('schemas/schema-index.json','utf8'));
const schemas={};
for(const file of ['content-package.schema.json','common-definitions.schema.json','cross-reference.schema.json'])schemas[file]=JSON.parse(fs.readFileSync(path.join('schemas',file),'utf8'));
for(const entry of Object.values(schemaIndex.categories)){const file=entry.schema;const s=JSON.parse(fs.readFileSync(path.join('schemas',file),'utf8'));schemas[file]=s;schemas[path.basename(file)]=s;}
const registry=new UWELibraryRegistry({validator:new UWESchemaValidator(schemas),schemaIndex});
const report=JSON.parse(fs.readFileSync('libraries/migration/h5.6a/H5.6A-RECONCILIATION-REPORT.json','utf8'));
const files=fs.readdirSync('libraries/packages/content-adapted/variants').filter(f=>f.endsWith('.json')).sort();
assert.equal(files.length,88,'all 88 legacy variants must have canonical adapter packages');
const added=report.variantReconciliation.packages;
assert.equal(added.length,33);
const foundations=fs.readdirSync('libraries/packages/content-adapted/foundations').filter(f=>f.endsWith('.json')).map(f=>JSON.parse(fs.readFileSync(`libraries/packages/content-adapted/foundations/${f}`,'utf8')));
assert.equal(foundations.length,12);
for(const foundation of foundations){const v=registry.validatePackage(foundation,{requireSchema:true});assert.equal(v.valid,true,`${foundation.id}: ${JSON.stringify(v.errors)}`);registry.register(foundation,{requireSchema:true});}
const byParent={};
for(const entry of added){
 const pkg=JSON.parse(fs.readFileSync(`libraries/packages/content-adapted/variants/${entry.id}.json`,'utf8'));
 assert.equal(pkg.id,`content.variants.${entry.id}`);
 assert.equal(pkg.type,'variant');
 assert.ok(pkg.extensions?.migrationRecord?.payload,'complete legacy payload retained');
 assert.ok(pkg.contributions.parentFoundations.length>0,'variant has at least one compatible foundation');
 for(const parent of pkg.contributions.parentFoundations)assert.ok(fs.existsSync(`libraries/packages/content-adapted/foundations/${parent.split('.').at(-1)}.json`),`unknown parent ${parent}`);
 const result=registry.validatePackage(pkg,{requireSchema:true});
 assert.equal(result.valid,true,`${pkg.id}: ${JSON.stringify(result.errors)}`);
 registry.register(pkg,{requireSchema:true});
 const parent=JSON.parse(fs.readFileSync(`libraries/packages/content-adapted/foundations/${pkg.contributions.parentFoundations[0].split('.').at(-1)}.json`,'utf8'));
 const a=composePackages([{layerType:'foundation',sourceId:parent.id,definition:parent.contributions},{layerType:'variant',sourceId:pkg.id,definition:pkg.contributions.content}],{conflictPolicy:'reject'});
 const b=composePackages([{layerType:'variant',sourceId:pkg.id,definition:pkg.contributions.content},{layerType:'foundation',sourceId:parent.id,definition:parent.contributions}],{conflictPolicy:'reject'});
 assert.equal(a.valid,true,`${pkg.id} composes with its parent: ${JSON.stringify(a.diagnostics)}`);assert.deepEqual(a.value,b.value,`${pkg.id} composition deterministic`);
 byParent[entry.legacyParent]=(byParent[entry.legacyParent]||0)+1;
}
assert.deepEqual(byParent,{medieval:12,isekai:11,shounen:6,time_timelines:4});
const highFantasy=JSON.parse(fs.readFileSync('libraries/packages/content-adapted/variants/high_fantasy.json','utf8'));assert.deepEqual(highFantasy.contributions.parentFoundations,['content.foundations.high_fantasy'],'explicit High Fantasy variant must not be exposed under Low Fantasy');
assert.equal(registry.packages.size,45);
const allVariants=fs.readdirSync('libraries/packages/content-adapted/variants').filter(f=>f.endsWith('.json'));assert.equal(allVariants.length,88);
assert.equal(registry.validateDependencies().valid,true,'registered H5.6a foundation dependencies resolve');
const pmap=JSON.parse(fs.readFileSync('libraries/migration/h5.5c/FOUNDATION-PROGRESSION-REFERENCE-MAP.json','utf8'));
assert.equal(pmap.references.length,18);
for(const ref of pmap.references){
 assert.equal(ref.status,'resolved-via-foundation-framework');
 assert.equal(ref.semanticEquivalence,false);
 const all=fs.readdirSync('libraries/packages/content-adapted/progression-frameworks').filter(f=>f.endsWith('.json')).map(f=>JSON.parse(fs.readFileSync(`libraries/packages/content-adapted/progression-frameworks/${f}`,'utf8')).id);
 assert.ok(all.includes(ref.canonicalProgressionId),`missing progression target ${ref.canonicalProgressionId}`);
}
for(const foundation of foundations){const slug=foundation.id.split('.').at(-1);const refs=foundation.contributions.defaultProgression||[];if(slug==='custom'){assert.equal(refs.length,0);continue;}assert.ok(refs.length>0,`${slug} has bound default progression`);for(const ref of refs){assert.ok(ref.id.startsWith('content.progression-frameworks.'),`${slug} progression ID is canonical`);assert.ok(ref.notes.includes('semantic equivalence'),`${slug} preserves alias semantics`);}}
const manifest=JSON.parse(fs.readFileSync('libraries/migration/H5.3-PRESENTATION-PACKAGE-MANIFEST.json','utf8'));
const ledger=JSON.parse(fs.readFileSync('libraries/migration/H5.3-PRESENTATION-FIELD-LEDGER.json','utf8'));
assert.equal(manifest.manifest.length,225);
assert.equal(manifest.actual.packages,225);
assert.equal(ledger.length,6377);
const emblem=manifest.manifest.find(x=>x.path==='libraries/presentation/packages/emblems/legacy-emblems.json');
assert.ok(emblem);
assert.equal(emblem.duplicateOf,'assets.legacy-emblems-complete');
assert.equal(JSON.stringify(JSON.parse(fs.readFileSync('libraries/presentation/packages/emblems/legacy-emblems.json','utf8')).definition.emblems),JSON.stringify(JSON.parse(fs.readFileSync('libraries/presentation/packages/emblems/legacy-emblems-complete.json','utf8')).definition.emblems));
assert.equal(JSON.parse(fs.readFileSync('manifest/package-catalog.json','utf8')).packages.filter(x=>x.status==='active').length,0,'no canonical packages are active');assert.equal(JSON.parse(fs.readFileSync('manifest/package-catalog.json','utf8')).packages.length,172,'H5.6l experimental catalog registrations');
assert.equal(JSON.parse(fs.readFileSync('manifest/package-lock.json','utf8')).packages.length,172,'H5.6l experimental lock entries');
console.log(`H5.6a taxonomy reconciliation: PASS — ${added.length} new variants schema-validated and registered; 12 foundations + 88 variants inventoried; 18 foundation progression references bound without semantic-equivalence claims; presentation manifest/ledger reconciled to 225/6,377; runtime catalog remains isolated.`);
