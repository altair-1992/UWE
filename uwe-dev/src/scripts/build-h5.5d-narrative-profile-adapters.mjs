import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const sourceDir=path.join(root,'libraries/content/narrative-profiles');
const snapshotDir=path.join(root,'libraries/legacy-snapshots/narrative');
const outDir=path.join(root,'libraries/packages/content-adapted/narrative-profiles');
const hash=value=>crypto.createHash('sha256').update(JSON.stringify(value)).digest('hex');
const slug=value=>String(value||'legacy').toLowerCase().replace(/[^a-z0-9._-]+/g,'-').replace(/^[^a-z0-9]+/,'')||'legacy';
const files=fs.readdirSync(sourceDir).filter(file=>file.endsWith('.json')).sort();
const read=file=>JSON.parse(fs.readFileSync(file,'utf8'));
const write=(file,value)=>{fs.mkdirSync(path.dirname(file),{recursive:true});fs.writeFileSync(file,JSON.stringify(value,null,2)+'\n');};
const report={phase:'H5.5d',category:'narrative-profile',policy:'Narrative profiles configure narration/presentation only; they do not alter world rules, simulation outcomes, character mechanics or progression.',sourceCount:files.length,adapted:0,controlProfiles:0,metadataOnlyProfiles:0,controlMetricCount:0,records:[],unmappedFields:[],notes:[
 'The canonical narrative-profile schema requires a voice string, but the legacy profiles do not define voice. The adapter uses the explicit sentinel "unspecified" and records that it is an adapter-required placeholder, not source-authored content.',
 'Legacy controls are preserved exactly under contributions.profile.controls. No unsupported tone, voice, pacing, formatting, or verbosity values are invented.',
 'Legacy narrative-style metadata is retained in contributions.profile.legacyMetadata and the complete source record is preserved in extensions.migrationRecord.',
 'Legacy compatibleWorlds="*" is represented as no foundation restriction; it is not converted into a guessed list of foundations.',
 'Legacy conflictsWith, requires, overrides, addsMechanics, ruleDirectives and creationFields remain in the preserved source record. No non-empty behavior is inferred from empty legacy arrays.',
 'Narrative profile contributions are explicitly presentation-only and are not world mechanics.'
]};
const ids=new Set();
for(const file of files){
 const raw=read(path.join(sourceDir,file));
 const legacy=String(raw.provenance?.legacyId||raw.id||path.basename(file,'.json'));
 const p=raw.payload||{};
 const snapshotFile=path.join(snapshotDir,`${legacy}.json`);
 if(!fs.existsSync(snapshotFile))throw new Error(`Missing H5.1 narrative snapshot for ${legacy}`);
 const snapshot=read(snapshotFile);
 if(JSON.stringify(snapshot.payload)!==JSON.stringify(p))throw new Error(`H5.2 payload differs from H5.1 snapshot for ${legacy}`);
 const id=`content.narrative-profiles.${slug(legacy)}`;
 if(ids.has(id))throw new Error(`Duplicate canonical narrative profile ID ${id}`);ids.add(id);
 const controls=p.controls&&typeof p.controls==='object'&&!Array.isArray(p.controls)?structuredClone(p.controls):{};
 const profile={name:String(p.name||legacy),voice:'unspecified',tone:[],constraints:[],styleRefs:[],controls,
   legacyMetadata:{...(p.type?{type:p.type}:{}),...(p.category?{category:p.category}:{}),...(p.categoryGroup?{categoryGroup:p.categoryGroup}:{}),...(p.compatibilityMode?{compatibilityMode:p.compatibilityMode}:{}),...(p.parameters?{parameters:structuredClone(p.parameters)}:{}),...(p.compatibleWorlds!==undefined?{compatibleWorlds:p.compatibleWorlds}:{})},
   adapterMetadata:{voiceStatus:'not-specified-in-legacy',voiceValueIsPlaceholder:true,toneStatus:'not-inferred-from-tags',controlsStatus:Object.keys(controls).length?'preserved-exactly':'no-legacy-controls',presentationOnly:true}};
 // Retain the legacy pacing value in its original control key; do not reinterpret its numeric scale.
 const pkg={id,type:'narrative-profile',schemaVersion:1,version:'1.0.0',name:profile.name,description:String(p.description||''),tags:[...new Set(Array.isArray(p.tags)?p.tags.map(String):[])],
   provenance:{origin:'legacy-content-library',sourceFile:`libraries/content/narrative-profiles/${file}`,legacyIds:[`narrative-profile:${legacy}`],legacyCategory:'narrative-profile',transformation:'h5.5d-narrative-profile-adapter-v1',notes:['Narrative profile is presentation-only; it does not modify world mechanics or simulation outcomes.','Required voice value "unspecified" is an adapter placeholder because no legacy voice field exists.','Legacy controls are preserved without reinterpreting their scale or semantics beyond their original keys.']},
   dependencies:[],compatibility:{notes:[p.compatibleWorlds==='*'?'Legacy compatibleWorlds="*" indicates no foundation restriction.':'No foundation compatibility restriction is inferred from this source.']},
   contributions:{profile},status:'legacy-preserved',extensions:{migrationRecord:raw,sourceHash:hash(raw),sourcePayloadHash:hash(p),legacyAliases:[legacy],adapter:{version:1,sourceCollection:'narrative-profiles',snapshotFile:`libraries/legacy-snapshots/narrative/${legacy}.json`,snapshotPayloadHash:hash(snapshot.payload),controlKeys:Object.keys(controls).sort(),controlMetricCount:Object.keys(controls).length,unmappedPayloadFields:Object.keys(p).filter(k=>!['id','name','description','tags','controls','type','compatibleWorlds','conflictsWith','requires','overrides','addsMechanics','ruleDirectives','creationFields','category','categoryGroup','compatibilityMode','parameters','source'].includes(k))}}};
 const existingPath=path.join(outDir,`${slug(legacy)}.json`);
 if(fs.existsSync(existingPath)){const existing=read(existingPath);if(existing.extensions?.mechanization){pkg.extensions.mechanization=structuredClone(existing.extensions.mechanization);pkg.extensions.mechanizationSourceHash=existing.extensions.mechanizationSourceHash;}}
 write(existingPath,pkg);
 report.adapted++;report.controlMetricCount+=Object.keys(controls).length;
 if(Object.keys(controls).length)report.controlProfiles++;else report.metadataOnlyProfiles++;
 report.records.push({legacyId:legacy,sourceFile:file,packageId:id,sourceHash:hash(raw),snapshotPayloadHash:hash(snapshot.payload),controlKeys:Object.keys(controls).sort(),controlMetricCount:Object.keys(controls).length,status:'adapted'});
}
if(report.adapted!==report.sourceCount)throw new Error(`Narrative adapter coverage mismatch ${report.adapted}/${report.sourceCount}`);
write(path.join(root,'libraries/migration/h5.5d','NARRATIVE-PROFILE-ADAPTER-REPORT.json'),report);
write(path.join(root,'libraries/migration/h5.5d','NARRATIVE-PROFILE-ALIASES.json'),{version:1,aliases:Object.fromEntries(report.records.map(r=>[r.legacyId,`content.narrative-profiles.${slug(r.legacyId)}`])),policy:'Legacy profile aliases are category-namespaced as narrative-profile:<legacyId>; raw IDs remain available in this index.'});
console.log(JSON.stringify({sourceCount:report.sourceCount,adapted:report.adapted,controlProfiles:report.controlProfiles,metadataOnlyProfiles:report.metadataOnlyProfiles,controlMetricCount:report.controlMetricCount},null,2));
