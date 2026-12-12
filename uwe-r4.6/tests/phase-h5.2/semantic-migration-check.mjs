import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import assert from 'node:assert/strict';

const root = process.cwd();
const snapRoot = path.join(root,'libraries/legacy-snapshots');
const manifest = JSON.parse(fs.readFileSync(path.join(snapRoot,'H5.1-EXTRACTION-MANIFEST.json'),'utf8'));
const ledger = JSON.parse(fs.readFileSync(path.join(snapRoot,'H5.1-FIELD-LEVEL-LEDGER.json'),'utf8'));
const map = JSON.parse(fs.readFileSync(path.join(root,'libraries/migration/H5.2-FIELD-DESTINATION-MAP.json'),'utf8'));
const summary = JSON.parse(fs.readFileSync(path.join(root,'libraries/migration/H5.2-MIGRATION-SUMMARY.json'),'utf8'));
const semanticManifest = JSON.parse(fs.readFileSync(path.join(root,'libraries/migration/H5.2-SEMANTIC-LIBRARY-MANIFEST.json'),'utf8'));
const sha = b => crypto.createHash('sha256').update(b).digest('hex');
let assertions = 0;
function check(value,message){assert.ok(value,message);assertions++;}
function equal(a,b,message){assert.equal(a,b,message);assertions++;}

for(const item of manifest.files){
 const abs=path.join(root,item.path);
 const bytes=fs.readFileSync(abs);
 equal(sha(bytes),item.sha256,`H5.1 snapshot hash changed: ${item.path}`);
 const snapshot=JSON.parse(bytes.toString('utf8'));
 const id=snapshot.legacyId;
 const rawId=snapshot.payload?.id || id;
 const preservationId=`source_${String(snapshot.category).toLowerCase().replace(/[^a-z0-9]+/g,'_').replace(/^_|_$/g,'')}_${String(rawId).toLowerCase().replace(/[^a-z0-9]+/g,'_').replace(/^_|_$/g,'')}`;
 const rawPath=path.join(root,'libraries/content/legacy-field-preservation',`${preservationId}.json`);
 const raw=JSON.parse(fs.readFileSync(rawPath,'utf8'));
 check(JSON.stringify(raw.payload)===JSON.stringify(snapshot.payload),`Raw preservation mismatch: ${item.path}`);
}
equal(semanticManifest.recordCount,summary.generatedRecords,'Generated library manifest count mismatch');
for(const item of semanticManifest.files){const bytes=fs.readFileSync(path.join(root,item.path));equal(sha(bytes),item.sha256,`Generated record hash mismatch: ${item.path}`);equal(bytes.length,item.bytes,`Generated record byte count mismatch: ${item.path}`);}
const expectedFields=ledger.reduce((n,r)=>n+r.fieldCount,0);
equal(map.length,expectedFields,'Every H5.1 field path must map exactly once');
equal(summary.fieldMappings,expectedFields,'Summary field mapping count mismatch');
const seen=new Set();
for(const entry of map){
 const key=`${entry.legacyCategory}/${entry.legacyId}#${entry.sourcePath}`;
 check(!seen.has(key),`Duplicate field mapping: ${key}`); seen.add(key);
 const file=entry.destination.split('#')[0];
 check(fs.existsSync(path.join(root,file)),`Missing migration destination: ${file}`);
 check(['semantic','preserved'].includes(entry.classification),`Invalid mapping classification: ${key}`);
}
equal(seen.size,expectedFields,'Field map uniqueness mismatch');
const required={foundations:12,legacyPresets:14,variants:88,modifiers:102,storyPremises:58,progressionDefinitions:14,narrativeProfiles:17,specialAdvantages:26,cheatTemplates:26,genreUiProfiles:26,themes:13};
const actual={foundations:summary.collections.foundations,legacyPresets:summary.collections['legacy-presets'],variants:summary.collections.variants,modifiers:summary.collections.modifiers,storyPremises:summary.collections['story-premises'],progressionDefinitions:14,narrativeProfiles:summary.collections['narrative-profiles'],specialAdvantages:summary.collections.advantages,cheatTemplates:summary.collections['cheat-presets'],genreUiProfiles:summary.collections['presentation/genre-ui'],themes:summary.collections['presentation/themes']};
for(const [key,value] of Object.entries(required)) equal(actual[key],value,`Collection count mismatch: ${key}`);
for(const [collection,count] of Object.entries(summary.collections)){
 const dir=collection.startsWith('presentation/')?path.join(root,'libraries',collection):path.join(root,'libraries/content',collection);
 const files=fs.readdirSync(dir).filter(f=>f.endsWith('.json'));
 equal(files.length,count,`File count mismatch in ${collection}`);
 const ids=new Set();
 for(const file of files){const record=JSON.parse(fs.readFileSync(path.join(dir,file),'utf8'));check(!ids.has(record.id),`Duplicate ID ${collection}/${record.id}`);ids.add(record.id);check(Boolean(record.provenance?.legacyId)&&Boolean(record.provenance?.snapshotFile)&&Boolean(record.provenance?.sourceHash),`Missing provenance ${collection}/${file}`);}
}
const progressionDir=path.join(root,'libraries/content/progression-frameworks');
for(const file of fs.readdirSync(progressionDir).filter(f=>f.endsWith('.json'))){const record=JSON.parse(fs.readFileSync(path.join(progressionDir,file),'utf8'));check(record.provenance.alternateSources?.length===1,`Progression source reconciliation missing: ${file}`);}
equal(summary.collections['presentation/variants'],88,'Variant presentation contribution count mismatch');
check(summary.semanticMappings>0,'Semantic mapping count must be non-zero');
check(summary.preservedMappings>0,'Preserved mapping count must be non-zero');
console.log(`H5.2 semantic migration: ${assertions} assertions passed; ${map.length} field paths mapped; ${summary.generatedRecords} semantic/preservation records.`);
