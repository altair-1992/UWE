import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const content=path.join(root,'libraries/content');
const out=path.join(root,'libraries/packages/content-adapted');
const hash=v=>crypto.createHash('sha256').update(JSON.stringify(v)).digest('hex');
const slug=v=>String(v||'legacy').toLowerCase().replace(/[^a-z0-9._-]+/g,'-').replace(/^[^a-z0-9]+/,'')||'legacy';
const read=f=>JSON.parse(fs.readFileSync(f,'utf8'));
const write=(f,v)=>{fs.mkdirSync(path.dirname(f),{recursive:true});fs.writeFileSync(f,JSON.stringify(v,null,2)+'\n');};
const collections=[
 {source:'attributes',target:'character-definitions',packageType:'character-definition',kind:'attribute'},
 {source:'abilities',target:'character-definitions',packageType:'character-definition',kind:'ability'},
 {source:'professions',target:'character-definitions',packageType:'character-definition',kind:'profession'},
 {source:'origins',target:'character-definitions',packageType:'character-definition',kind:'origin'},
 {source:'character-traits',target:'character-definitions',packageType:'character-definition',kind:'trait',dynamicKind:true},
 {source:'advantages',target:'character-definitions',packageType:'character-definition',kind:'advantage'},
 {source:'resources',target:'resource-models',packageType:'resource-model',kind:'resource'}
];
const report={phase:'H5.5e',policy:'Adapt only semantics explicitly supported by the source. Preserve complete original records and source hashes. Do not infer missing species, lineage or skill libraries.',collections:[],packages:[],unmapped:[],unavailableCollections:[],totals:{sourceRecords:0,adapted:0,characterDefinitions:0,resourceModels:0,sourceFieldsPreserved:0}};
const aliasGroups={}; const ids=new Set();
for(const spec of collections){
 const dir=path.join(content,spec.source); const files=fs.existsSync(dir)?fs.readdirSync(dir).filter(f=>f.endsWith('.json')).sort():[];
 const entry={sourceCollection:spec.source,sourceRecords:files.length,adapted:0,byKind:{},records:[]};
 for(const file of files){
  const raw=read(path.join(dir,file)); const p=raw.payload&&typeof raw.payload==='object'?raw.payload:{};
  const legacy=String(raw.id||p.id||path.basename(file,'.json'));
  let kind=spec.kind;
  if(spec.dynamicKind){kind=p.sourceField==='aptitudes'?'aptitude':p.sourceField==='bodies'?'body-template':'trait';}
  const id=`content.${spec.source}.${slug(legacy)}`;
  if(ids.has(id))throw new Error(`Canonical ID collision ${id}`); ids.add(id);
  const name=String(p.name||p.label||p.id||legacy);
  let pkg;
  if(spec.packageType==='resource-model'){
   const numeric=typeof p.start==='number'&&Number.isFinite(p.start);
   const resourceModel={resourceKind:numeric?'numeric':'custom',name,...(p.unit!==undefined?{unit:p.unit}:{}),...(p.start!==undefined?{storage:{initialValue:p.start,initialValueInterpretation:'legacy-start-value-preserved'}}:{}),customFields:{legacyPayload:structuredClone(p)}};
   pkg={id,type:'resource-model',schemaVersion:1,version:'1.0.0',name,description:String(p.description||''),tags:['legacy-migrated','resource'],provenance:{origin:'legacy-content-library',sourceFile:`libraries/content/${spec.source}/${file}`,legacyIds:[`${spec.source}:${legacy}`],legacyCategory:String(raw.kind||'definition'),transformation:'h5.5e-character-resource-adapter-v1',notes:['Resource kind is numeric only when the source start value is numeric; otherwise custom.','Legacy start is retained as storage.initialValue without inferring regeneration, caps or consumption semantics.','Complete original record is preserved in extensions.migrationRecord.']},dependencies:[],compatibility:{notes:['No character, foundation or progression dependency is inferred from the source record.']},contributions:{resourceModel},status:'legacy-preserved',extensions:{migrationRecord:raw,sourceHash:hash(raw),sourcePayloadHash:hash(p),legacyAliases:[legacy],adapter:{version:1,sourceCollection:spec.source,sourceFile:file,sourceFields:Object.keys(p).sort(),unmappedPayloadFields:Object.keys(p).filter(k=>!['id','name','description','unit','start'].includes(k)).sort()}}};
  } else {
   const definition={kind,name,...(typeof p.description==='string'?{description:p.description}:{}),customFields:{legacyPayload:structuredClone(p),sourceCollection:spec.source,...(p.sourceField?{sourceField:p.sourceField}:{})}};
   if(kind==='attribute'){
    definition.attributes=[{...(p.id?{id:String(p.id)}:{}),name,...(p.base!==undefined?{base:p.base}:{})}];
   }
   if(kind==='origin'){
    if(p.stage!==undefined)definition.customFields.legacyStage=structuredClone(p.stage);
    if(p.resources!==undefined)definition.customFields.startingResources=structuredClone(p.resources);
   }
   pkg={id,type:'character-definition',schemaVersion:1,version:'1.0.0',name,description:String(p.description||''),tags:['legacy-migrated',spec.source],provenance:{origin:'legacy-content-library',sourceFile:`libraries/content/${spec.source}/${file}`,legacyIds:[`${spec.source}:${legacy}`],legacyCategory:String(raw.kind||'definition'),transformation:'h5.5e-character-resource-adapter-v1',notes:['Definition kind is determined by the source collection; character-trait subtypes use explicit sourceField values only.','No effects, requirements, progression links or mechanics are inferred when absent from the source.','Complete original record is preserved in extensions.migrationRecord.']},dependencies:[],compatibility:{notes:['No species, lineage, skill, progression or foundation dependency is inferred from a name or source preset alone.']},contributions:{definition},status:'legacy-preserved',extensions:{migrationRecord:raw,sourceHash:hash(raw),sourcePayloadHash:hash(p),legacyAliases:[legacy],adapter:{version:1,sourceCollection:spec.source,sourceFile:file,sourceFields:Object.keys(p).sort(),unmappedPayloadFields:Object.keys(p).filter(k=>!['id','name','description','base','sourceField','stage','resources'].includes(k)).sort()}}};
  }
  write(path.join(out,spec.target,`${slug(legacy)}--${spec.source}.json`),pkg);
  (aliasGroups[`${spec.source}:${legacy}`]??=[]).push(id);
  entry.adapted++;entry.byKind[kind]=(entry.byKind[kind]||0)+1;entry.records.push({sourceFile:file,sourceId:legacy,packageId:id,kind,sourceHash:hash(raw),payloadFields:Object.keys(p).sort()});
  report.packages.push({sourceCollection:spec.source,sourceFile:file,packageId:id,kind,sourceHash:hash(raw)});
  report.totals.adapted++;report.totals.sourceFieldsPreserved+=Object.keys(p).length;
  if(spec.packageType==='resource-model')report.totals.resourceModels++;else report.totals.characterDefinitions++;
 }
 report.totals.sourceRecords+=files.length;report.collections.push(entry);
}
for(const name of ['species','lineages','skills']){
 const dir=path.join(content,name); const files=fs.existsSync(dir)?fs.readdirSync(dir).filter(f=>f.endsWith('.json')):[];
 if(!files.length)report.unavailableCollections.push({collection:name,sourceRecords:0,status:'no-source-records-found',note:'No records were present in libraries/content; no definitions were invented or inferred from adjacent categories.'});
}
report.totals.coverage=report.totals.sourceRecords?report.totals.adapted/report.totals.sourceRecords:1;
report.notes=[
 'Species, lineages and standalone skills have no source records in the audited libraries/content collections. They are explicitly reported as unavailable rather than inferred from bodies, aptitudes, traits or techniques.',
 'The 457 character-traits records are classified as aptitude (178), body-template (177), or generic trait (102) only from the sourceField marker; no biological species/lineage meaning is inferred.',
 'The 178 abilities and 178 professions contain only names and sourceField markers in their H5.2 payloads. No mechanics are fabricated; complete source records remain available for future enrichment.',
 'Attribute base values are retained in definition.attributes; all original fields are also retained in customFields.legacyPayload and extensions.migrationRecord.',
 'Origin stage and starting resource maps are preserved without interpreting stage progression or inventing resource definitions.',
 'Resource start values are retained as storage.initialValue. No caps, regeneration or consumption behavior is inferred.',
 'The advantages collection is mapped to character-definition kind advantage; its full structured payload remains intact. It is not conflated with profession or ability.',
 'No active runtime catalog or lock was modified.'
];
write(path.join(root,'libraries/migration/h5.5e','CHARACTER-RESOURCE-ADAPTER-REPORT.json'),report);
write(path.join(root,'libraries/migration/h5.5e','CHARACTER-RESOURCE-ALIASES.json'),{version:1,aliases:aliasGroups,policy:'Aliases are source-collection namespaced. Raw legacy IDs may repeat across libraries and are never globally assigned without namespace.'});
console.log(JSON.stringify({totals:report.totals,collections:report.collections.map(x=>({name:x.sourceCollection,source:x.sourceRecords,adapted:x.adapted,byKind:x.byKind})),unavailable:report.unavailableCollections},null,2));
