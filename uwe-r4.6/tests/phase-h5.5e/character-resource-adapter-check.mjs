import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {createRequire} from 'node:module';
const require=createRequire(import.meta.url);
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../..');
const {UWELibraryRegistry,UWESchemaValidator}=require('../../engine/library-registry.js');
const read=p=>JSON.parse(fs.readFileSync(path.join(root,p),'utf8'));
const hash=v=>crypto.createHash('sha256').update(JSON.stringify(v)).digest('hex');
const index=read('schemas/schema-index.json');const schemas={};
for(const file of ['content-package.schema.json','common-definitions.schema.json','cross-reference.schema.json'])schemas[file]=read(`schemas/${file}`);
for(const entry of Object.values(index.categories)){const s=read(`schemas/${entry.schema}`);schemas[entry.schema]=s;schemas[path.basename(entry.schema)]=s;}
const registry=new UWELibraryRegistry({validator:new UWESchemaValidator(schemas),schemaIndex:index});
const mapping={attributes:53,abilities:178,professions:178,origins:219,'character-traits':457,advantages:26,resources:36};
const expectedKinds={attributes:'attribute',abilities:'ability',professions:'profession',origins:'origin',advantages:'advantage'};
let count=0,character=0,resources=0,fieldCount=0;const packageIds=new Set();
for(const [collection,expected] of Object.entries(mapping)){
 const sourceDir=`libraries/content/${collection}`;const outDir=collection==='resources'?'libraries/packages/content-adapted/resource-models':'libraries/packages/content-adapted/character-definitions';
 const sources=fs.readdirSync(path.join(root,sourceDir)).filter(f=>f.endsWith('.json')).sort();
 const pkgs=fs.readdirSync(path.join(root,outDir)).filter(f=>f.endsWith(`--${collection}.json`)).sort().map(f=>read(`${outDir}/${f}`));
 assert.equal(sources.length,expected,`${collection} source inventory`);assert.equal(pkgs.length,expected,`${collection} adapter coverage`);
 const bySource=new Map(sources.map(f=>{const raw=read(`${sourceDir}/${f}`);return [f,raw];}));
 for(const pkg of pkgs){
  assert.ok(!packageIds.has(pkg.id),`unique canonical ID ${pkg.id}`);packageIds.add(pkg.id);
  const srcFile=pkg.extensions.adapter.sourceFile;const raw=bySource.get(srcFile);assert.ok(raw,`${collection} source file exists`);
  assert.equal(pkg.extensions.sourceHash,hash(raw),`${pkg.id} full source hash`);
  assert.deepEqual(pkg.extensions.migrationRecord,raw,`${pkg.id} complete source preserved`);
  assert.deepEqual(pkg.extensions.adapter.sourceFields,Object.keys(raw.payload||{}).sort());
  if(collection==='resources'){
   assert.equal(pkg.type,'resource-model');const model=pkg.contributions.resourceModel;assert.equal(model.name,raw.payload.name);
   if(typeof raw.payload.start==='number'){assert.equal(model.resourceKind,'numeric');assert.equal(model.storage.initialValue,raw.payload.start);}
   resources++;
  } else {
   assert.equal(pkg.type,'character-definition');const def=pkg.contributions.definition;assert.equal(def.name,raw.payload.name||raw.payload.label||raw.payload.id||raw.id);
   if(expectedKinds[collection])assert.equal(def.kind,expectedKinds[collection]);
   if(collection==='attributes'){assert.equal(def.attributes[0].base,raw.payload.base);}
   if(collection==='origins'){assert.deepEqual(def.customFields.startingResources,raw.payload.resources);assert.equal(def.customFields.legacyStage,raw.payload.stage);}
   if(collection==='character-traits'){
    const expectedKind=raw.payload.sourceField==='aptitudes'?'aptitude':raw.payload.sourceField==='bodies'?'body-template':'trait';assert.equal(def.kind,expectedKind);
    assert.deepEqual(def.customFields.legacyPayload,raw.payload);
   }
   if(collection==='abilities'||collection==='professions')assert.equal(def.customFields.legacyPayload.sourceField,raw.payload.sourceField);
   character++;
  }
  const result=registry.validatePackage(pkg,{requireSchema:true});assert.equal(result.valid,true,`${pkg.id}: ${JSON.stringify(result.errors)}`);registry.register(pkg,{requireSchema:true});
  fieldCount+=Object.keys(raw.payload||{}).length;count++;
 }
}
assert.equal(count,1147);assert.equal(character,1111);assert.equal(resources,36);assert.equal(registry.packages.size,1147);
const report=read('libraries/migration/h5.5e/CHARACTER-RESOURCE-ADAPTER-REPORT.json');assert.equal(report.totals.sourceRecords,1147);assert.equal(report.totals.adapted,1147);assert.equal(report.totals.characterDefinitions,1111);assert.equal(report.totals.resourceModels,36);
assert.deepEqual(report.unavailableCollections.map(x=>x.collection).sort(),['lineages','skills','species']);
for(const name of ['species','lineages','skills']){const dir=path.join(root,'libraries/content',name);assert.equal(fs.existsSync(dir)?fs.readdirSync(dir).filter(f=>f.endsWith('.json')).length:0,0);}
assert.ok(!packageIds.has('content.species.anything'));
assert.equal(read('manifest/package-catalog.json').packages.filter(x=>x.status==='active').length,0,'no canonical packages are active');assert.equal(read('manifest/package-catalog.json').packages.length,172,'H5.6l experimental catalog registrations');assert.equal(read('manifest/package-lock.json').packages.length,172,'H5.6l reproducible lock entries');
const aliases=read('libraries/migration/h5.5e/CHARACTER-RESOURCE-ALIASES.json');assert.equal(Object.keys(aliases.aliases).length,1147);
console.log(`H5.5e character/resource adapters PASS — ${count} strict schema-valid packages (${character} character definitions, ${resources} resource models); source hashes, complete record preservation, subtype classification and unavailable libraries verified.`);
