import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const src=path.join(root,'libraries/content');
const out=path.join(root,'libraries/packages/content-adapted/modifiers');
const sha=v=>crypto.createHash('sha256').update(JSON.stringify(v)).digest('hex');
const scopeMap={world:'world',environment:'world',species:'world',progression:'progression',character:'character',narrative:'narrative',faction:'faction',organization:'faction',presentation:'presentation',mixed:'mixed'};
const collections=fs.readdirSync(src).filter(d=>fs.statSync(path.join(src,d)).isDirectory()).sort();
const rows=[];let adapted=0;
for(const collection of collections){
 const files=fs.readdirSync(path.join(src,collection)).filter(f=>f.endsWith('.json')).sort();
 if(!files.length)continue;
 const samples=files.slice(0,3).map(f=>JSON.parse(fs.readFileSync(path.join(src,collection,f),'utf8')));
 let status='preservation-only'; let targetSchema=null; let reason='No safe one-to-one target schema adapter is defined; retain source record unchanged pending semantic mapping.';
 if(collection==='modifiers'){status='adapted';targetSchema='categories/modifier.schema.json';reason='Modifier payload has explicit category, requirements, conflicts and mechanics fields; source payload is retained intact.';}
 rows.push({collection,recordCount:files.length,observedKinds:[...new Set(samples.map(x=>x.kind))],samplePayloadKeys:[...new Set(samples.flatMap(x=>Object.keys(x.payload||{})))].sort(),status,targetSchema,reason});
 if(collection!=='modifiers')continue;
 for(const f of files){
  const raw=JSON.parse(fs.readFileSync(path.join(src,collection,f),'utf8'));
  const p=raw.payload||{};const id=`content.modifiers.${String(raw.id||path.basename(f,'.json')).toLowerCase().replace(/[^a-z0-9._-]+/g,'-')}`;
  const category=String(p.category||'').toLowerCase();const scope=scopeMap[category]||'mixed';
  const pkg={id,type:'world-modifier',schemaVersion:1,version:'1.0.0',name:String(p.name||raw.id||f),description:String(p.description||''),tags:Array.isArray(p.tags)?[...new Set(p.tags.filter(x=>typeof x==='string'))]:[],provenance:{origin:'legacy-content-library',sourceFile:`libraries/content/modifiers/${f}`,legacyIds:[String(raw.id)],legacyCategory:raw.kind||'world-modifier',transformation:'h5.4a-safe-modifier-envelope-v1',notes:['Original record is preserved byte-semantically in extensions.migrationRecord.']},dependencies:[],compatibility:{foundations:Array.isArray(p.compatibleWorlds)?p.compatibleWorlds:[],notes:['Compatibility values retained as source values; identifier resolution is deferred to H5.4b.']},contributions:{modifier:{scope,contributions:{legacyPayload:p},compatibility:{mode:p.compatibilityMode||'warning',foundations:Array.isArray(p.compatibleWorlds)?p.compatibleWorlds:[]},conflicts:Array.isArray(p.conflictsWith)?p.conflictsWith.map(x=>typeof x==='string'?{id:x}:x):[],requirements:Array.isArray(p.requires)?p.requires.map(x=>typeof x==='string'?{id:x}:x):[],mergePolicy:{legacy:'add'}}},status:'legacy-preserved',extensions:{migrationRecord:raw,sourceHash:sha(raw),sourcePayloadHash:sha(p)}};
  fs.writeFileSync(path.join(out,`${id.split('.').at(-1)}.json`),JSON.stringify(pkg,null,2)+'\n');adapted++;
 }
}
const report={phase:'H5.4a',generatedAt:new Date().toISOString(),policy:'Only adapters with semantics directly supported by source fields are emitted. Unmapped collections remain unchanged in source libraries.',totalCollections:rows.length,totalRecords:rows.reduce((n,r)=>n+r.recordCount,0),adaptedCollections:rows.filter(r=>r.status==='adapted').length,adaptedRecords:adapted,preservationOnlyCollections:rows.filter(r=>r.status==='preservation-only').length,preservationOnlyRecords:rows.filter(r=>r.status==='preservation-only').reduce((n,r)=>n+r.recordCount,0),collections:rows};
fs.writeFileSync(path.join(root,'libraries/migration/h5.4a/SCHEMA-ADAPTER-INVENTORY.json'),JSON.stringify(report,null,2)+'\n');
console.log(JSON.stringify({totalCollections:report.totalCollections,totalRecords:report.totalRecords,adaptedRecords:adapted,preservationOnlyRecords:report.preservationOnlyRecords}));
