import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const content=path.join(root,'libraries/content');
const out=path.join(root,'libraries/packages/content-adapted');
const hash=v=>crypto.createHash('sha256').update(JSON.stringify(v)).digest('hex');
const slug=v=>String(v||'legacy').toLowerCase().replace(/[^a-z0-9._-]+/g,'-').replace(/^[^a-z0-9]+/,'')||'legacy';
const read=f=>JSON.parse(fs.readFileSync(f,'utf8'));
const write=(f,v)=>{fs.mkdirSync(path.dirname(f),{recursive:true});fs.writeFileSync(f,JSON.stringify(v,null,2)+'\n');};
const specs=[
 {source:'story-premises',target:'story-premises',type:'story-premise',contribution:'premise',name:p=>p.name,description:p=>p.description,tags:p=>p.tags,build:p=>({name:p.name,description:p.description||'',category:p.category||'unspecified',categoryGroup:p.categoryGroup||'unspecified',compatibleWorlds:p.compatibleWorlds??'*',requires:p.requires||[],addsMechanics:p.addsMechanics||[],conflictsWith:p.conflictsWith||[],overrides:p.overrides||[],ruleDirectives:p.ruleDirectives||[],creationFields:p.creationFields||[],compatibilityMode:p.compatibilityMode||'unspecified',parameters:p.parameters||{},legacyPayload:structuredClone(p)})},
 {source:'locations',target:'world-locations',type:'world-location',contribution:'location',name:p=>p.name,description:()=>'',tags:()=>[],build:p=>({name:p.name,sourceCollection:'locations',sourceField:p.sourceField||'unspecified',customFields:structuredClone(p)})},
 {source:'regions',target:'world-regions',type:'world-region',contribution:'region',name:p=>p.name,description:()=>'',tags:()=>[],build:p=>({name:p.name,sourceCollection:'regions',sourceField:p.sourceField||'unspecified',customFields:structuredClone(p)})},
 {source:'narrative-conventions',target:'narrative-conventions',type:'narrative-convention',contribution:'convention',name:p=>p.value||p.text||p.type,description:()=>'',tags:()=>[],build:p=>({kind:p.type||'unspecified',value:p.value??p.text??'',...(p.text!==undefined?{text:p.text}:{}),...(p.value!==undefined?{label:p.value}:{}),application:'narrative-only',customFields:structuredClone(p)})},
 {source:'cheat-presets',target:'cheat-presets',type:'cheat-preset',contribution:'cheatPreset',name:p=>p.name,description:()=>'',tags:()=>[],build:p=>({name:p.name||'Unnamed legacy preset',category:p.cat||'unspecified',limits:p.limits||'',stages:Array.isArray(p.stages)?structuredClone(p.stages):[],details:p.details&&typeof p.details==='object'?structuredClone(p.details):{},customFields:structuredClone(p)})}
];
const report={phase:'H5.5f',policy:'Adapt only source-backed semantics. Story premises remain creation/world-composition inputs; locations and regions remain separate geographic content libraries; narrative conventions affect narration only. Full source wrappers and payloads are retained.',collections:[],records:[],totals:{sourceRecords:0,adapted:0,sourcePayloadFields:0},unavailableCollections:[],notes:[
 'The 58 story-premise records are not reclassified as starting scenarios. They describe campaign premises and creation/composition directives, and retain their compatibleWorlds, requires, addsMechanics, conflictsWith, overrides, ruleDirectives and creationFields values.',
 'Location and region records contain only name and sourceField. The adapter does not invent coordinates, geography, parent regions, climate, ownership or traversal rules.',
 'Narrative conventions preserve the 425 source values: 323 tropes, 88 tones and 14 narration directives. They are marked narrative-only and do not mutate simulation or character mechanics.',
 'No organizations, factions, events or encounters were found as standalone source collections in libraries/content. Their absence is reported rather than filled with invented definitions.',
 'The 26 cheat presets are migrated as their own cheat-preset packages. Their category, limits, stages and detailed capabilities/risks/hooks are retained without conflating them with character advantages or unlimited freeform cheats.'
]};
const ids=new Set();const aliases={};
for(const spec of specs){
 const dir=path.join(content,spec.source);const files=fs.readdirSync(dir).filter(f=>f.endsWith('.json')).sort();const targetDir=path.join(out,spec.target);if(fs.existsSync(targetDir))for(const oldFile of fs.readdirSync(targetDir).filter(f=>f.endsWith(`--${spec.source}.json`)))fs.unlinkSync(path.join(targetDir,oldFile));const col={sourceCollection:spec.source,sourceRecords:files.length,adapted:0,records:[],kindCounts:{}};
 for(const file of files){
  const raw=read(path.join(dir,file));const p=raw.payload&&typeof raw.payload==='object'?raw.payload:{};const legacy=String(raw.provenance?.legacyId||raw.id||p.id||path.basename(file,'.json'));const fileKey=path.basename(file,'.json');const id=`content.${spec.source}.${slug(fileKey)}`;
  if(ids.has(id))throw new Error(`Duplicate package ID ${id}`);ids.add(id);
  const name=String(spec.name(p)||legacy);const value=spec.build(p);const tagList=[...new Set((spec.tags(p)||[]).filter(x=>typeof x==='string').concat(['legacy-migrated',spec.source]))];
  const pkg={id,type:spec.type,schemaVersion:1,version:'1.0.0',name,description:String(spec.description(p)||''),tags:tagList,provenance:{origin:'legacy-content-library',sourceFile:`libraries/content/${spec.source}/${file}`,legacyIds:[`${spec.source}:${fileKey}`],legacyCategory:spec.source,transformation:'h5.5f-world-narrative-adapter-v1',notes:[spec.source==='narrative-conventions'?'Narrative convention is narration-only; no simulation or character mechanics are inferred.':spec.source==='story-premises'?'Story premise remains distinct from a starting scenario; source composition directives are preserved.':'No geographic structure or spatial mechanics are inferred beyond source fields.','Complete source wrapper is preserved in extensions.migrationRecord.']},dependencies:[],compatibility:{notes:['No foundation, variant, organization or location dependency is inferred unless explicitly represented in the preserved source payload.']},contributions:{[spec.contribution]:value},status:'legacy-preserved',extensions:{migrationRecord:raw,sourceHash:hash(raw),sourcePayloadHash:hash(p),legacyAliases:[legacy],adapter:{version:1,sourceCollection:spec.source,sourceFile:file,sourceFields:Object.keys(p).sort(),unmappedPayloadFields:[]}}};
  write(path.join(out,spec.target,`${slug(fileKey)}--${spec.source}.json`),pkg);
  (aliases[`${spec.source}:${legacy}`]??=[]).push(id);col.adapted++;const kind=spec.source==='narrative-conventions'?(p.type||'unspecified'):'all';col.kindCounts[kind]=(col.kindCounts[kind]||0)+1;col.records.push({sourceFile:file,legacyId:legacy,packageId:id,sourceHash:hash(raw),payloadFields:Object.keys(p).sort()});report.records.push({sourceCollection:spec.source,sourceFile:file,packageId:id,sourceHash:hash(raw)});report.totals.sourceRecords++;report.totals.adapted++;report.totals.sourcePayloadFields+=Object.keys(p).length;
 }
 report.collections.push(col);
}
for(const name of ['organizations','factions','events','encounters']){const dir=path.join(content,name);const count=fs.existsSync(dir)?fs.readdirSync(dir).filter(f=>f.endsWith('.json')).length:0;if(!count)report.unavailableCollections.push({collection:name,sourceRecords:0,status:'no-standalone-source-records-found',note:'No standalone records were present in libraries/content; not synthesized from rank ladders, locations, variants or other adjacent content.'});}
write(path.join(root,'libraries/migration/h5.5f','WORLD-NARRATIVE-ADAPTER-REPORT.json'),report);
write(path.join(root,'libraries/migration/h5.5f','WORLD-NARRATIVE-ALIASES.json'),{version:1,aliases,policy:'Aliases are source-collection namespaced; raw legacy IDs are not globally unique.'});
console.log(JSON.stringify({totals:report.totals,collections:report.collections.map(x=>({source:x.sourceCollection,count:x.sourceRecords,kinds:x.kindCounts})),unavailable:report.unavailableCollections},null,2));
