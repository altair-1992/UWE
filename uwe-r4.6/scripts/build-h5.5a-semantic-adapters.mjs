import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const sourceRoot=path.join(root,'libraries/content');
const targets={
 lore:{type:'lore-entry',schema:'categories/lore-entry.schema.json',dir:'lore',build(raw){const p=raw.payload||{};const title=String(p.title||p.name||raw.id);const body=typeof p.text==='string'?p.text:typeof p.body==='string'?p.body:'';if(!body.trim())return null;return {entry:{key:slug(raw.id),title,body,category:String(p.category||p.scope||'legacy'),tags:strings(p.tags),visibility:'known',retrievalHints:[String(p.scope||'legacy-content')]}};}},
 canon:{type:'canon-entry',schema:'categories/canon-entry.schema.json',dir:'canon',build(raw){const p=raw.payload||{};const statement=typeof p.text==='string'?p.text:typeof p.statement==='string'?p.statement:'';if(!statement.trim())return null;return {entry:{key:slug(raw.id),statement,authority:'provisional',scope:String(p.scope||raw.provenance?.legacyCategory||'legacy'),source:{type:'legacy-migration',id:String(raw.provenance?.legacyId||raw.id)}}};}},
 'world-rules':{type:'world-rule',schema:'categories/world-rule.schema.json',dir:'world-rules',build(raw){const p=raw.payload||{};const statement=typeof p.text==='string'?p.text:typeof p.statement==='string'?p.statement:'';if(!statement.trim())return null;return {rule:{key:slug(raw.id),statement,domain:'custom',source:{type:'legacy-migration',id:String(raw.provenance?.legacyId||raw.id)}}};}}
};
function slug(v){return String(v||'legacy-record').toLowerCase().replace(/[^a-z0-9._-]+/g,'-').replace(/^[^a-z0-9]+/,'')||'legacy-record';}
function strings(v){return Array.isArray(v)?[...new Set(v.filter(x=>typeof x==='string'))]:[];}
function hash(v){return crypto.createHash('sha256').update(JSON.stringify(v)).digest('hex');}
const report={phase:'H5.5a',policy:'Only direct text-bearing lore/canon/rule records are adapted. Full raw source records remain in extensions.migrationRecord.',collections:{},adapted:0,skipped:0,records:[]};
for(const [collection,config] of Object.entries(targets)){
 const src=path.join(sourceRoot,collection),out=path.join(root,'libraries/packages/content-adapted',config.dir);fs.mkdirSync(out,{recursive:true});
 const files=fs.readdirSync(src).filter(x=>x.endsWith('.json')).sort();let n=0,s=0;
 for(const file of files){const raw=JSON.parse(fs.readFileSync(path.join(src,file),'utf8'));const contribution=config.build(raw);if(!contribution){s++;report.records.push({collection,file,status:'preservation-only',reason:'No unambiguous non-empty statement/body field.'});continue;}
 const id=`content.${config.dir}.${slug(raw.id||path.basename(file,'.json'))}`;const payloadKey=Object.keys(contribution)[0];
 const pkg={id,type:config.type,schemaVersion:1,version:'1.0.0',name:String(raw.payload?.title||raw.payload?.name||raw.id||file),description:String(raw.payload?.description||''),tags:strings(raw.payload?.tags),provenance:{origin:'legacy-content-library',sourceFile:`libraries/content/${collection}/${file}`,legacyIds:[String(raw.id)],legacyCategory:String(raw.kind||collection),transformation:'h5.5a-direct-text-semantic-adapter-v1',notes:['Original source record retained without field loss in extensions.migrationRecord.','Authority/domain/category defaults are explicitly marked as migration classifications, not asserted source facts.']},dependencies:[],compatibility:{notes:['Legacy compatibility was not inferred where no explicit structured references existed.']},contributions:contribution,status:'legacy-preserved',extensions:{migrationRecord:raw,sourceHash:hash(raw),sourcePayloadHash:hash(raw.payload||{}),adapter:{version:1,sourceCollection:collection,contributionKey:payloadKey,classification:'direct-text-field'}}};
 fs.writeFileSync(path.join(out,`${slug(raw.id||path.basename(file,'.json'))}.json`),JSON.stringify(pkg,null,2)+'\n');n++;report.records.push({collection,file,status:'adapted',packageId:id,sourceHash:hash(raw)});
 }
 report.collections[collection]={sourceRecords:files.length,adapted:n,preservationOnly:s,schema:config.schema};report.adapted+=n;report.skipped+=s;
}
report.totalSourceRecords=Object.values(report.collections).reduce((a,x)=>a+x.sourceRecords,0);
fs.mkdirSync(path.join(root,'libraries/migration/h5.5a'),{recursive:true});fs.writeFileSync(path.join(root,'libraries/migration/h5.5a/SEMANTIC-ADAPTER-REPORT.json'),JSON.stringify(report,null,2)+'\n');
console.log(JSON.stringify({totalSourceRecords:report.totalSourceRecords,adapted:report.adapted,preservationOnly:report.skipped,collections:report.collections},null,2));
