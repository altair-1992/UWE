import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {createRequire} from 'node:module';
const require=createRequire(import.meta.url);
const {UWELibraryRegistry,UWESchemaValidator}=require('../../engine/library-registry.js');
const root=process.cwd();
const index=JSON.parse(fs.readFileSync('schemas/schema-index.json','utf8'));
const schemas={};
for(const f of ['content-package.schema.json','common-definitions.schema.json','cross-reference.schema.json'])schemas[f]=JSON.parse(fs.readFileSync('schemas/'+f,'utf8'));
for(const entry of Object.values(index.categories)){const s=JSON.parse(fs.readFileSync('schemas/'+entry.schema,'utf8'));schemas[entry.schema]=s;schemas[path.basename(entry.schema)]=s;}
const registry=new UWELibraryRegistry({validator:new UWESchemaValidator(schemas),schemaIndex:index});
const groups={species:12,lineages:12,skills:20,abilities:20,professions:12};
const ids=new Set();
for(const [folder,count] of Object.entries(groups)){
 const files=fs.readdirSync('libraries/'+folder).filter(x=>x.endsWith('.json')).sort();
 assert.equal(files.length,count,`${folder} starter count`);
 for(const file of files){const p=JSON.parse(fs.readFileSync(`libraries/${folder}/${file}`,'utf8'));
  assert.ok(!ids.has(p.id),`unique id ${p.id}`);ids.add(p.id);
  assert.equal(p.status,'experimental');assert.equal(p.extensions.completeness,'gameplay-ready-baseline');
  const result=registry.validatePackage(p,{requireSchema:true});assert.equal(result.valid,true,`${p.id}: ${JSON.stringify(result.errors)}`);
  registry.register(p,{requireSchema:true});
 }
}
assert.equal(registry.packages.size,76);
assert.equal(registry.validateDependencies().valid,true);
// Existing legacy name-only skill, ability and profession records remain preservation-only and untouched.
for(const [folder,kind] of [['abilities','ability'],['professions','profession']]){
 const legacy=fs.readdirSync(`libraries/packages/content-adapted/character-definitions`).filter(f=>f.endsWith(`--${folder}.json`));
 assert.ok(legacy.length>0,`legacy ${kind} source records remain preserved`);
}
const catalog=JSON.parse(fs.readFileSync('manifest/package-catalog.json','utf8'));
const lock=JSON.parse(fs.readFileSync('manifest/package-lock.json','utf8'));
assert.equal(catalog.packages.filter(x=>x.status==='active').length,0,'no canonical packages are active');assert.equal(catalog.packages.length,172,'H5.6l experimental catalog registrations');assert.equal(lock.packages.length,172,'H5.6l reproducible lock entries');
console.log('H5.6b/c content libraries PASS — 12 species, 12 lineages, 20 skills, 20 abilities, 12 professions; 76 schema-valid packages registered in isolated registry; runtime activation deferred.');
