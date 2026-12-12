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
const groups=[['locations','world-location',16],['regions','world-region',12],['origins','character-origin',16],['scenarios','starting-scenario',12]];const ids=new Set();
for(const [folder,type,count] of groups){const files=fs.readdirSync('libraries/'+folder).filter(f=>f.endsWith('.json')).sort();assert.equal(files.length,count,`${folder} count`);for(const file of files){const p=JSON.parse(fs.readFileSync(`libraries/${folder}/${file}`,'utf8'));assert.equal(p.type,type);assert.ok(!ids.has(p.id),`unique id ${p.id}`);ids.add(p.id);assert.equal(p.status,'experimental');assert.equal(p.extensions.runtimeActivation,'catalogued-experimental-h5.6l');const result=registry.validatePackage(p,{requireSchema:true});assert.equal(result.valid,true,`${p.id}: ${JSON.stringify(result.errors)}`);registry.register(p,{requireSchema:true});}}
assert.equal(registry.packages.size,56);assert.equal(registry.validateDependencies().valid,true);
for(const f of fs.readdirSync('libraries/locations').filter(f=>f.endsWith('.json'))){const x=JSON.parse(fs.readFileSync('libraries/locations/'+f,'utf8')).contributions.location;assert.ok(x.control.claims&&x.control.actualController);assert.ok(x.access&&x.geography);}
for(const f of fs.readdirSync('libraries/regions').filter(f=>f.endsWith('.json'))){const x=JSON.parse(fs.readFileSync('libraries/regions/'+f,'utf8')).contributions.region;assert.ok(x.politics&&x.travelNetwork&&x.knowledge);}
for(const f of fs.readdirSync('libraries/origins').filter(f=>f.endsWith('.json'))){const x=JSON.parse(fs.readFileSync('libraries/origins/'+f,'utf8')).contributions.origin;assert.ok(x.originKind&&x.background);assert.ok(x.selectionConstraints.species&&x.selectionConstraints.lineage&&x.selectionConstraints.profession);}
for(const f of fs.readdirSync('libraries/scenarios').filter(f=>f.endsWith('.json'))){const x=JSON.parse(fs.readFileSync('libraries/scenarios/'+f,'utf8')).contributions.scenario;assert.ok(x.openingState&&x.continuity.noUntrackedStateMutation);}
const catalog=JSON.parse(fs.readFileSync('manifest/package-catalog.json','utf8'));const lock=JSON.parse(fs.readFileSync('manifest/package-lock.json','utf8'));assert.equal(catalog.packages.filter(x=>x.status==='active').length,0);assert.equal(catalog.packages.length,172);assert.equal(lock.packages.length,172);
console.log('H5.6f/g PASS — 16 locations, 12 regions, 16 origins, 12 scenarios; 56 schema-valid packages; separation and continuity contracts verified; activation deferred.');
