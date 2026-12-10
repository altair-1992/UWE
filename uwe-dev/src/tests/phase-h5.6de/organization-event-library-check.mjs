import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {createRequire} from 'node:module';
const require=createRequire(import.meta.url);
const {UWELibraryRegistry,UWESchemaValidator}=require('../../engine/library-registry.js');
const index=JSON.parse(fs.readFileSync('schemas/schema-index.json','utf8'));
const schemas={};
for(const f of ['content-package.schema.json','common-definitions.schema.json','cross-reference.schema.json'])schemas[f]=JSON.parse(fs.readFileSync('schemas/'+f,'utf8'));
for(const entry of Object.values(index.categories)){const s=JSON.parse(fs.readFileSync('schemas/'+entry.schema,'utf8'));schemas[entry.schema]=s;schemas[path.basename(entry.schema)]=s;}
const registry=new UWELibraryRegistry({validator:new UWESchemaValidator(schemas),schemaIndex:index});
const groups=[['organizations','organization',16],['events','event-encounter',12],['encounters','event-encounter',12]];const ids=new Set();
for(const [folder,type,count] of groups){const files=fs.readdirSync('libraries/'+folder).filter(f=>f.endsWith('.json')).sort();assert.equal(files.length,count,`${folder} count`);for(const file of files){const p=JSON.parse(fs.readFileSync(`libraries/${folder}/${file}`,'utf8'));assert.equal(p.type,type);assert.ok(!ids.has(p.id),`unique id ${p.id}`);ids.add(p.id);assert.equal(p.status,'experimental');assert.equal(p.extensions.runtimeActivation,'catalogued-experimental-h5.6l');const result=registry.validatePackage(p,{requireSchema:true});assert.equal(result.valid,true,`${p.id}: ${JSON.stringify(result.errors)}`);registry.register(p,{requireSchema:true});}}
assert.equal(registry.packages.size,40);assert.equal(registry.validateDependencies().valid,true);
for(const f of fs.readdirSync('libraries/organizations').filter(f=>f.endsWith('.json'))){const o=JSON.parse(fs.readFileSync('libraries/organizations/'+f,'utf8')).contributions.organization;assert.equal(o.autonomousDevelopment.enabled,true);assert.equal(o.membership.statusValues.includes('active'),true);assert.equal(o.territory.canLose,true);}
for(const folder of ['events','encounters'])for(const f of fs.readdirSync('libraries/'+folder).filter(f=>f.endsWith('.json'))){const d=JSON.parse(fs.readFileSync(`libraries/${folder}/${f}`,'utf8')).contributions.definition;assert.equal(d.resolution.authority,'gameplay-engine');assert.equal(d.autonomous.worldSimulationEligible,true);assert.equal(d.safetyAndContinuity.noUntrackedStateMutation,true);}
const catalog=JSON.parse(fs.readFileSync('manifest/package-catalog.json','utf8'));const lock=JSON.parse(fs.readFileSync('manifest/package-lock.json','utf8'));assert.equal(catalog.packages.filter(x=>x.status==='active').length,0);assert.equal(catalog.packages.length,172);assert.equal(lock.packages.length,172);
console.log('H5.6d/e PASS — 16 organization/faction templates, 12 events, 12 encounters; 40 schema-valid packages; autonomy and deterministic-resolution contracts verified; activation deferred.');
