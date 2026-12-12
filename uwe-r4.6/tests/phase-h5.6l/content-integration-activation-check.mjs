import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import {createRequire} from 'node:module';
const require=createRequire(import.meta.url);
const root=process.cwd();
const catalog=JSON.parse(fs.readFileSync('manifest/package-catalog.json','utf8'));
const lock=JSON.parse(fs.readFileSync('manifest/package-lock.json','utf8'));
const index=JSON.parse(fs.readFileSync('schemas/schema-index.json','utf8'));
const {UWELibraryRegistry,UWESchemaValidator}=require('../../engine/library-registry.js');
const activation=require('../../engine/content-activation.js');
const completion=require('../../engine/mechanical-completion.js');
const format=require('../../engine/package-format.js');
const resolver=require('../../engine/package-dependency-resolver.js');
const loader=require('../../engine/package-contribution-loader.js');
const schemas={};
for(const f of ['content-package.schema.json','common-definitions.schema.json','cross-reference.schema.json'])schemas[f]=JSON.parse(fs.readFileSync(`schemas/${f}`,'utf8'));
for(const entry of Object.values(index.categories)){const schema=JSON.parse(fs.readFileSync(`schemas/${entry.schema}`,'utf8'));schemas[entry.schema]=schema;schemas[path.basename(entry.schema)]=schema;}
const validator=new UWESchemaValidator(schemas);
const registry=new UWELibraryRegistry({validator,schemaIndex:index});
const hash=file=>crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex');
assert.equal(catalog.packages.length,172);
assert.equal(lock.packages.length,172);
assert.equal(new Set(catalog.packages.map(x=>x.id)).size,172);
assert.equal(new Set(lock.packages.map(x=>x.id)).size,172);
assert.equal(catalog.packages.filter(x=>x.status==='active').length,0);
assert.equal(catalog.packages.filter(x=>x.status==='experimental').length,172);
assert.deepEqual(Object.fromEntries([...new Set(catalog.packages.map(x=>x.type))].sort().map(t=>[t,catalog.packages.filter(x=>x.type===t).length])),{
 'ability':20,'character-origin':16,'event-encounter':24,'lineage':12,'organization':16,'profession':12,'skill':20,'species':12,'starting-scenario':12,'world-location':16,'world-region':12
});
const lockMap=new Map(lock.packages.map(x=>[x.id,x]));
const staged=[];const loaded=[];
for(const entry of catalog.packages){
 const descriptorPath=entry.descriptor;const descriptor=JSON.parse(fs.readFileSync(descriptorPath,'utf8'));
 assert.equal(format.validateDescriptor(descriptor).valid,true,entry.id);
 assert.equal(descriptor.id,entry.id);assert.equal(descriptor.status,'experimental');
 const packageRoot=path.dirname(descriptorPath);const dataPath=path.join(packageRoot,'data.json');
 assert.equal(hash(dataPath),descriptor.files[0].sha256,`${entry.id} data hash`);
 const lockEntry=lockMap.get(entry.id);assert.ok(lockEntry,`${entry.id} lock entry`);
 assert.equal(lockEntry.descriptorPath,descriptorPath);
 assert.equal(lockEntry.files.find(f=>f.path==='data.json').sha256,hash(dataPath));
 assert.equal(lockEntry.files.find(f=>f.path==='package.json').sha256,hash(descriptorPath),`${entry.id} descriptor hash`);
 const raw=JSON.parse(fs.readFileSync(dataPath,'utf8'));
 assert.equal(raw.id,entry.id);assert.equal(raw.status,'experimental');
 const result=registry.validatePackage(raw,{requireSchema:true});assert.equal(result.valid,true,`${entry.id}: ${JSON.stringify(result.errors)}`);
 const assessed=activation.assessPackage(raw);assert.equal(assessed.catalogEligible,true,entry.id);assert.equal(assessed.campaignSelectable,false,entry.id);
 const stage=await loader.stagePackageContributions(descriptor,async relative=>fs.readFileSync(path.join(packageRoot,relative),'utf8'),{packageFormat:format});
 staged.push(stage);loaded.push(raw);
}
const dep=resolver.resolveDependencies(catalog.packages.map(x=>JSON.parse(fs.readFileSync(x.descriptor,'utf8'))));
assert.equal(dep.valid,true,JSON.stringify(dep.diagnostics));
const integrated=loader.integrateStagedPackages(staged,{contentRegistry:registry,requireSchemas:true});
assert.equal(integrated.valid,true);assert.equal(registry.packages.size,172);
assert.equal(registry.validateDependencies().valid,true);assert.equal(registry.validateReferences().valid,true);
const report=activation.buildActivationReport(loaded);
assert.equal(report.catalogEligible,172);assert.equal(report.campaignSelectable,0);assert.equal(report.reviewRequired,0);
const main=fs.readFileSync('main.js','utf8');assert.match(main,/engine\/content-activation\.js/);
const build=fs.readFileSync('build.mjs','utf8');assert.match(build,/H5\.6l-content-integration\.html/);
const inventory=JSON.parse(fs.readFileSync('libraries/migration/h5.6h/LEGACY-CONTENT-INVENTORY.json','utf8'));
assert.equal(inventory.adaptedPackages.length,2981);
const decisionIndex=JSON.parse(fs.readFileSync('libraries/migration/h5.6k1/DECISION-RESOLUTION-INDEX.json','utf8'));
assert.equal(decisionIndex.resolvedDecisionCount,3827);assert.equal(decisionIndex.remainingUnresolvedDecisionCount,0);
for(const row of inventory.adaptedPackages){const pkg=JSON.parse(fs.readFileSync(row.path,'utf8'));if(pkg.extensions?.mechanicalCompletion?.requiresReview===true)assert.equal(completion.canActivate(pkg).allowed,false,pkg.id);}
console.log('H5.6l PASS — 172 authored packages catalogued as experimental; strict schema and package-loader integration passed; dependency/reference checks clean; 0 packages campaign-selectable; all generated legacy completions remain review-gated.');
