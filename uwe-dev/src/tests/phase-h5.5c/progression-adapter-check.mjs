import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
const require=createRequire(import.meta.url);
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../..');
const {UWELibraryRegistry,UWESchemaValidator}=require('../../engine/library-registry.js');
const index=JSON.parse(fs.readFileSync(path.join(root,'schemas/schema-index.json'),'utf8'));
const schemas={};
for(const file of ['content-package.schema.json','common-definitions.schema.json','cross-reference.schema.json'])schemas[file]=JSON.parse(fs.readFileSync(path.join(root,'schemas',file),'utf8'));
for(const entry of Object.values(index.categories)){const schema=JSON.parse(fs.readFileSync(path.join(root,'schemas',entry.schema),'utf8'));schemas[entry.schema]=schema;schemas[path.basename(entry.schema)]=schema;}
const registry=new UWELibraryRegistry({validator:new UWESchemaValidator(schemas),schemaIndex:index});
const hash=v=>crypto.createHash('sha256').update(JSON.stringify(v)).digest('hex');
const load=dir=>fs.readdirSync(path.join(root,'libraries/packages/content-adapted',dir)).filter(f=>f.endsWith('.json')).sort().map(f=>JSON.parse(fs.readFileSync(path.join(root,'libraries/packages/content-adapted',dir,f),'utf8')));
const frameworks=load('progression-frameworks');const ladders=load('organization-rank-ladders');
assert.equal(frameworks.length,14,'all legacy progression frameworks adapted');
assert.equal(ladders.length,14,'one independent institutional ladder per legacy preset');
const ids=new Set();
for(const pkg of [...frameworks,...ladders]){
 assert.ok(!ids.has(pkg.id),`unique package ID ${pkg.id}`);ids.add(pkg.id);
 const result=registry.validatePackage(pkg,{requireSchema:true});assert.equal(result.valid,true,`${pkg.id}: ${JSON.stringify(result.errors)}`);
 assert.equal(pkg.extensions.migrationRecord?hash(pkg.extensions.migrationRecord):null,pkg.extensions.sourceHash||null,`${pkg.id} source hash`);
 registry.register(pkg,{requireSchema:true});
}
assert.equal(registry.packages.size,28);
const stageCount=frameworks.reduce((n,p)=>n+p.contributions.framework.tracks.reduce((m,t)=>m+t.stages.length,0),0);
assert.equal(stageCount,79,'all progression stage labels represented');
for(const pkg of frameworks){
 const framework=pkg.contributions.framework;assert.equal(framework.advancementModel,'custom');assert.equal(framework.tracks.length,1);
 const stages=framework.tracks[0].stages;assert.ok(stages.every((s,i)=>s.order===i),`${pkg.id} ordered stages`);
 assert.ok(stages.every(s=>s.name.length>0),`${pkg.id} nonempty stage labels`);
 assert.ok(framework.advancementRules.every(r=>r.interpretation==='preserved-uninterpreted'));
 assert.equal(pkg.contributions.framework.tracks[0].kind,'primary');
}
const rankCount=ladders.reduce((n,p)=>n+p.contributions.rankLadder.ranks.length,0);assert.equal(rankCount,71);
for(const pkg of ladders){
 const ranks=pkg.contributions.rankLadder.ranks;assert.ok(ranks.length>0);assert.ok(ranks.every((r,i)=>r.name.length>0&&Number.isInteger(r.order)&&r.id));
 assert.equal(pkg.extensions.migrationRecords.length,ranks.length);
 assert.deepEqual(pkg.extensions.sourceHashes,pkg.extensions.migrationRecords.map(hash));
}
assert.equal(index.categories['organization-rank-ladder'].packageType,'organization-rank-ladder');
assert.equal(index.registryMappings['faction-ranks'],'organization-rank-ladder');
const map=JSON.parse(fs.readFileSync(path.join(root,'libraries/migration/h5.5c/FOUNDATION-PROGRESSION-REFERENCE-MAP.json'),'utf8'));
assert.equal(map.references.length,18);
assert.ok(map.references.every(x=>x.status==='resolved-via-foundation-framework'&&x.semanticEquivalence===false),'foundation refs bind to foundation-associated frameworks without claiming track equivalence');
for(const ref of map.references){const slug=ref.canonicalProgressionId.split('.').at(-1);assert.ok(fs.existsSync(path.join(root,'libraries/packages/content-adapted/progression-frameworks',`${slug}.json`)),`framework target exists: ${ref.canonicalProgressionId}`);}
const report=JSON.parse(fs.readFileSync(path.join(root,'libraries/migration/h5.5c/PROGRESSION-ADAPTER-REPORT.json'),'utf8'));
assert.equal(report.frameworks.adapted,14);assert.equal(report.frameworks.stages,79);assert.equal(report.rankLadders.sourceRecords,71);assert.equal(report.rankLadders.adapted,71);assert.equal(report.rankLadders.ladders,14);
// Regression guard: institutional ranks must not be injected into character progression tracks.
assert.ok(frameworks.every(p=>!('factionRanks' in p.contributions.framework)));
console.log('H5.5c progression adapters: PASS — 28 strict schema validations; 14 frameworks/79 stages; 14 institutional ladders/71 ranks; source hashes and foundation references bound to associated frameworks with alias semantics preserved.');
