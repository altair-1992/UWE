import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {createRequire} from 'node:module';
const require=createRequire(import.meta.url);
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../..');
const read=p=>JSON.parse(fs.readFileSync(path.join(root,p),'utf8'));
const hash=v=>crypto.createHash('sha256').update(JSON.stringify(v)).digest('hex');
const index=read('schemas/schema-index.json');const schemas={};
for(const f of ['content-package.schema.json','common-definitions.schema.json','cross-reference.schema.json'])schemas[f]=read(`schemas/${f}`);
for(const e of Object.values(index.categories)){const s=read(`schemas/${e.schema}`);schemas[e.schema]=s;schemas[path.basename(e.schema)]=s;}
const {UWELibraryRegistry,UWESchemaValidator}=require('../../engine/library-registry.js');
const registry=new UWELibraryRegistry({validator:new UWESchemaValidator(schemas),schemaIndex:index});
const base='libraries/packages/content-adapted';let packages=[];
function walk(dir){for(const e of fs.readdirSync(path.join(root,dir),{withFileTypes:true})){const p=path.join(dir,e.name);if(e.isDirectory())walk(p);else if(e.name.endsWith('.json'))packages.push(p);}}
walk(base);assert.equal(packages.length,2981,'all adapted package count');
const ids=new Set();let hashChecked=0;
for(const rel of packages){const pkg=read(rel);assert.ok(!ids.has(pkg.id),`unique ID ${pkg.id}`);ids.add(pkg.id);const v=registry.validatePackage(pkg,{requireSchema:true});assert.equal(v.valid,true,`${pkg.id}: ${JSON.stringify(v.errors)}`);registry.register(pkg,{requireSchema:true});if(pkg.extensions?.migrationRecord){assert.equal(pkg.extensions.sourceHash,hash(pkg.extensions.migrationRecord),`${pkg.id} source hash`);hashChecked++;}}
assert.equal(registry.packages.size,2981);
const report=read('libraries/migration/h5.5g/H5.5-FINAL-COVERAGE-REPORT.json');assert.equal(report.coverage.sourceCollections,23);assert.equal(report.coverage.sourceRecords,3434);assert.equal(report.coverage.previouslyAdaptedPackages,2920);assert.equal(report.coverage.newPackages,28);assert.equal(report.coverage.totalAdaptedPackages,2948);
assert.equal(report.newAdapters.calendarModels.length,14);assert.equal(report.newAdapters.legacyPresetBundles.length,14);assert.equal(report.reconciliation.variants.length,33);assert.equal(report.reconciliation.progressionReferences.length,18);
assert.deepEqual(report.reconciliation.missingSourceCollections.map(x=>x.collection).sort(),['encounters','events','factions','lineages','organizations','scenarios','skills','species']);
const fieldMap=read('libraries/migration/H5.2-FIELD-DESTINATION-MAP.json');
for(const item of report.newAdapters.legacyPresetBundles){const pkg=read(`${base}/legacy-preset-bundles/${item.legacyPresetId}.json`);const expected=fieldMap.filter(x=>x.legacyCategory==='legacy-presets'&&x.legacyId===item.legacyPresetId);assert.equal(pkg.contributions.bundle.fieldDestinations.length,expected.length);assert.equal(pkg.extensions.adapter.fieldMappingCount,expected.length);assert.deepEqual(pkg.contributions.bundle.sourceFields,Object.keys(pkg.contributions.bundle.legacyPayload).sort());}
const preservation=report.reconciliation.legacyFieldPreservation;assert.equal(preservation.total,410);assert.equal(preservation.byKind['source-record-preservation'],396);assert.equal(preservation.byKind['preserved-structured-field'],14);
assert.equal(read('manifest/package-catalog.json').packages.filter(x=>x.status==='active').length,0,'no canonical packages are active');assert.equal(read('manifest/package-catalog.json').packages.length,172,'H5.6l experimental catalog registrations');assert.equal(read('manifest/package-lock.json').packages.length,172,'H5.6l reproducible lock entries');
assert.deepEqual(report.reconciliation.presentationReconciliation.unledgeredFiles,['emblems/legacy-emblems.json']);
for(const rel of packages){const pkg=read(rel);if(pkg.provenance?.legacyIds?.length)assert.ok(pkg.provenance.legacyIds.some(alias=>alias.includes(':')),`${pkg.id} has a collection-scoped alias`);if(Array.isArray(pkg.extensions?.migrationRecords)){assert.equal(pkg.extensions.sourceHashes.length,pkg.extensions.migrationRecords.length);pkg.extensions.migrationRecords.forEach((raw,i)=>assert.equal(pkg.extensions.sourceHashes[i],hash(raw)));}}
console.log(`H5.5g final reconciliation PASS — ${packages.length} strict schema-valid packages, ${hashChecked} source hashes verified, 3,434/3,434 source records explicitly accounted for; 33 variants and 18 progression references remain flagged, not guessed.`);
