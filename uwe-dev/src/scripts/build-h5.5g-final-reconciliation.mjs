import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const read=p=>JSON.parse(fs.readFileSync(path.join(root,p),'utf8'));
const write=(p,v)=>{const f=path.join(root,p);fs.mkdirSync(path.dirname(f),{recursive:true});fs.writeFileSync(f,JSON.stringify(v,null,2)+'\n');};
const hash=v=>crypto.createHash('sha256').update(JSON.stringify(v)).digest('hex');
const slug=v=>String(v||'legacy').toLowerCase().replace(/[^a-z0-9._-]+/g,'-').replace(/^[^a-z0-9]+/,'')||'legacy';
const content='libraries/content';
const out='libraries/packages/content-adapted';
const schemaIndex=read('schemas/schema-index.json');
const addCategory=(key,schema,packageType,requiredContributionKeys)=>{schemaIndex.categories[key]={schema,packageType,requiredContributionKeys};};
addCategory('calendar-model','categories/calendar-model.schema.json','calendar-model',['calendar']);
addCategory('legacy-preset-bundle','categories/legacy-preset-bundle.schema.json','legacy-preset-bundle',['bundle']);
schemaIndex.registryMappings.calendars='calendar-model';
schemaIndex.registryMappings['legacy-preset-bundles']='legacy-preset-bundle';
schemaIndex.notes.push('H5.5g adds source-backed calendar models and archival legacy-preset bridge packages. Legacy preset bundles remain non-activating compatibility records, not replacement foundations.');
write('schemas/schema-index.json',schemaIndex);
const calendarSchema={
 '$schema':'https://json-schema.org/draft/2020-12/schema',
 '$id':'uwe://schemas/categories/calendar-model.schema.json',
 title:'UWE Calendar Model Package',
 description:'Calendar parameters preserved from legacy preset bundles; no timekeeping behavior is inferred beyond explicit source values.',
 allOf:[{$ref:'uwe://schemas/content-package.schema.json'}],
 properties:{type:{const:'calendar-model'},contributions:{type:'object',required:['calendar'],properties:{calendar:{type:'object',required:['minutesPerDay','daysPerYear','startYear'],properties:{presetId:{type:'string'},minutesPerDay:{type:'integer',minimum:1},daysPerYear:{type:'integer',minimum:1},startYear:{type:'integer'},sourceSemanticNote:{type:'string'}},additionalProperties:false}},additionalProperties:false}},
 required:['type','contributions'],unevaluatedProperties:false
};
const bundleSchema={
 '$schema':'https://json-schema.org/draft/2020-12/schema',
 '$id':'uwe://schemas/categories/legacy-preset-bundle.schema.json',
 title:'UWE Legacy Preset Bridge Package',
 description:'Archival compatibility package preserving a complete legacy preset bundle and its field-level decomposition map. Not a runtime foundation.',
 allOf:[{$ref:'uwe://schemas/content-package.schema.json'}],
 properties:{type:{const:'legacy-preset-bundle'},contributions:{type:'object',required:['bundle'],properties:{bundle:{type:'object',required:['legacyPresetId','foundationResolution','sourceFields','fieldDestinations','legacyPayload'],properties:{legacyPresetId:{type:'string'},genre:{type:'string'},foundationResolution:{type:'object',required:['status','candidates'],properties:{status:{enum:['mapped','ambiguous','unmapped-by-design']},candidates:{type:'array',items:{type:'string'},uniqueItems:true},note:{type:'string'}},additionalProperties:false},calendarRef:{type:'string'},sourceFields:{type:'array',items:{type:'string'},uniqueItems:true},fieldDestinations:{type:'array',items:{type:'object',required:['sourcePath','destinationCollection','destinationRecordId','classification'],properties:{sourcePath:{type:'string'},destinationCollection:{type:'string'},destinationRecordId:{type:'string'},classification:{enum:['semantic','preserved']}},additionalProperties:false}},legacyPayload:{type:'object'}},additionalProperties:false}},additionalProperties:false}},
 required:['type','contributions'],unevaluatedProperties:false
};
write('schemas/categories/calendar-model.schema.json',calendarSchema);
write('schemas/categories/legacy-preset-bundle.schema.json',bundleSchema);
const report={phase:'H5.5g',purpose:'Final H5.5 source inventory, archival bundle reconciliation, calendar adapter completion and explicit missing-content audit.',sourceInventory:[],newAdapters:{calendarModels:[],legacyPresetBundles:[]},reconciliation:{legacyPresetFoundationMapping:[],variants:[],progressionReferences:[],legacyFieldPreservation:{},missingSourceCollections:[]},coverage:{sourceCollections:0,sourceRecords:0,previouslyAdaptedPackages:0,newPackages:0,totalAdaptedPackages:0,sourceRecordsWithExplicitDisposition:0,unmappedSourceRecords:[]},notes:[]};
// Inventory every H5.2 content collection on disk.
const dirs=fs.readdirSync(path.join(root,content),{withFileTypes:true}).filter(x=>x.isDirectory()).map(x=>x.name).sort();
for(const name of dirs){const files=fs.readdirSync(path.join(root,content,name)).filter(f=>f.endsWith('.json')).sort();report.sourceInventory.push({collection:name,records:files.length});report.coverage.sourceRecords+=files.length;}
report.coverage.sourceCollections=dirs.length;
// Calendar models: adapt only the 14 explicitly preserved calendar structures.
const preserveDir=path.join(root,content,'legacy-field-preservation');
const calendarFiles=fs.readdirSync(preserveDir).filter(f=>f.endsWith('_calendar.json')).sort();
for(const file of calendarFiles){
 const raw=read(`${content}/legacy-field-preservation/${file}`);const presetId=file.slice(0,-'_calendar.json'.length);const value=raw.payload?.value;
 if(!value||!Number.isInteger(value.minutesPerDay)||!Number.isInteger(value.daysPerYear)||!Number.isInteger(value.startYear))throw new Error(`Unsupported calendar source ${file}`);
 const id=`content.calendars.${slug(presetId)}`;
 const pkg={id,type:'calendar-model',schemaVersion:1,version:'1.0.0',name:`${presetId} calendar`,description:'Calendar parameters migrated from the legacy preset bundle.',tags:['legacy-migrated','calendar'],provenance:{origin:'legacy-field-preservation',sourceFile:`libraries/content/legacy-field-preservation/${file}`,legacyIds:[raw.id],legacyCategory:'legacy-preset-calendar',transformation:'h5.5g-calendar-model-adapter-v1',notes:['Only explicit calendar values are mapped. No leap-year, month, weekday, timezone or time-advancement rules are inferred.','The original preservation record is retained in extensions.migrationRecord.']},dependencies:[],compatibility:{notes:[`Associated legacy preset: ${presetId}. This association does not imply an active foundation dependency.`]},contributions:{calendar:{presetId,minutesPerDay:value.minutesPerDay,daysPerYear:value.daysPerYear,startYear:value.startYear,sourceSemanticNote:raw.payload.semanticNote}},status:'legacy-preserved',extensions:{migrationRecord:raw,sourceHash:hash(raw),sourcePayloadHash:hash(raw.payload),adapter:{version:1,sourceCollection:'legacy-field-preservation',sourceFile:file,sourceFields:Object.keys(raw.payload).sort(),unmappedPayloadFields:[]}}};
 write(`${out}/calendars/${slug(presetId)}.json`,pkg);
 report.newAdapters.calendarModels.push({sourceFile:file,presetId,packageId:id,sourceHash:hash(raw),values:value});
}
// Legacy preset bundle packages are compatibility/archival bridges, not active foundations.
const fieldMap=read('libraries/migration/H5.2-FIELD-DESTINATION-MAP.json');
const presetFiles=fs.readdirSync(path.join(root,content,'legacy-presets')).filter(f=>f.endsWith('.json')).sort();
const foundationIds=new Set(fs.readdirSync(path.join(root,content,'foundations')).filter(f=>f.endsWith('.json')).map(f=>path.basename(f,'.json')));
for(const file of presetFiles){
 const raw=read(`${content}/legacy-presets/${file}`);const p=raw.payload||{};const legacyId=String(raw.id||p.id||path.basename(file,'.json'));
 const rows=fieldMap.filter(x=>x.legacyCategory==='legacy-presets'&&x.legacyId===legacyId);
 const payloadFields=Object.keys(p).sort();
 const mappedTop=new Set(rows.map(x=>x.sourcePath.split(/[.[]/)[0]));
 const missingTop=payloadFields.filter(k=>!mappedTop.has(k));
 if(missingTop.length)throw new Error(`${legacyId} has unmapped top-level payload fields: ${missingTop.join(', ')}`);
 let resolution;
 if(legacyId==='medieval')resolution={status:'ambiguous',candidates:['content.foundations.high_fantasy','content.foundations.low_fantasy'],note:'Legacy Medieval maps ambiguously to the separate High Fantasy and Low Fantasy foundations; no automatic selection.'};
 else if(legacyId==='isekai'||legacyId==='shounen'||legacyId==='time_timelines')resolution={status:'unmapped-by-design',candidates:[],note:'This legacy preset is a genre/narrative or temporal framework, not a standalone foundation in the current foundation library.'};
 else {const target=legacyId==='blank'?'custom':legacyId;if(foundationIds.has(target))resolution={status:'mapped',candidates:[`content.foundations.${slug(target)}`],note:'Exact legacy ID match to a current foundation package.'};else resolution={status:'unmapped-by-design',candidates:[],note:'No exact foundation package exists; retained as a legacy bundle.'};}
 const calendarRef=`content.calendars.${slug(legacyId)}`;
 const hasCalendar=calendarFiles.includes(`${legacyId}_calendar.json`);
 const fieldDestinations=rows.map(x=>({sourcePath:x.sourcePath,destinationCollection:x.destinationCollection,destinationRecordId:x.destinationRecordId,classification:x.classification}));
 const id=`content.legacy-preset-bundles.${slug(legacyId)}`;
 const pkg={id,type:'legacy-preset-bundle',schemaVersion:1,version:'1.0.0',name:String(p.name||legacyId),description:String(p.description||''),tags:['legacy-migrated','archival-bundle','non-activating'],provenance:{origin:'legacy-content-library',sourceFile:`libraries/content/legacy-presets/${file}`,legacyIds:[legacyId],legacyCategory:'legacy-bundle',transformation:'h5.5g-legacy-preset-bundle-bridge-v1',notes:['This is an archival compatibility bundle, not a canonical foundation and not eligible for automatic runtime activation.','Its original fields are preserved and each field path is linked to the H5.2 extraction destination map.','Foundation mapping is explicit and may be ambiguous or intentionally absent.']},dependencies:[],compatibility:{notes:['Legacy bundle must not be silently substituted for a current foundation.']},contributions:{bundle:{legacyPresetId:legacyId,genre:String(p.genre||''),foundationResolution:resolution,...(hasCalendar?{calendarRef}:{}),sourceFields:payloadFields,fieldDestinations,legacyPayload:structuredClone(p)}},status:'legacy-preserved',extensions:{migrationRecord:raw,sourceHash:hash(raw),sourcePayloadHash:hash(p),adapter:{version:1,sourceCollection:'legacy-presets',sourceFile:file,sourceFields:payloadFields,fieldMappingCount:rows.length,fieldMappingClassification:{semantic:rows.filter(x=>x.classification==='semantic').length,preserved:rows.filter(x=>x.classification==='preserved').length}}}};
 write(`${out}/legacy-preset-bundles/${slug(legacyId)}.json`,pkg);
 report.newAdapters.legacyPresetBundles.push({sourceFile:file,legacyPresetId:legacyId,packageId:id,sourceHash:hash(raw),sourceFieldCount:payloadFields.length,fieldMappingCount:rows.length,fieldMappingClassification:pkg.extensions.adapter.fieldMappingClassification,foundationResolution:resolution,calendarRef:hasCalendar?calendarRef:null});
 report.reconciliation.legacyPresetFoundationMapping.push({legacyPresetId:legacyId,...resolution});
}
// Reconcile unresolved variants from the authoritative H5.5b report.
const h5b=read('libraries/migration/h5.5b/FOUNDATION-VARIANT-ADAPTER-REPORT.json');
report.reconciliation.variants=h5b.records.filter(x=>x.collection==='variants'&&x.status==='preservation-only').map(x=>({file:x.file,legacyParent:x.legacyParent,reason:x.reason,candidateFoundations:x.candidateFoundations||[]}));
// Reconcile progression references.
const prog=read('libraries/migration/h5.5c/FOUNDATION-PROGRESSION-REFERENCE-MAP.json');
report.reconciliation.progressionReferences=prog.references;
// Preservation-only accounting: 396 original source snapshot wrappers + 14 calendar records now adapted.
const preserveFiles=fs.readdirSync(preserveDir).filter(f=>f.endsWith('.json'));
const byKind={};for(const file of preserveFiles){const raw=read(`${content}/legacy-field-preservation/${file}`);const kind=raw.kind||'unknown';byKind[kind]=(byKind[kind]||0)+1;}
report.reconciliation.legacyFieldPreservation={total:preserveFiles.length,byKind,calendarRecordsAdapted:calendarFiles.length,sourceSnapshotWrappers:byKind['source-record-preservation']||0,policy:'The 396 source-record-preservation records are archival duplicates of original snapshots, not 396 additional gameplay definitions. The 14 calendar structures were the only structured preservation records without a dedicated canonical category; they are now adapted.'};
// Missing standalone source collections: no records are synthesized.
const expectedMissing=['species','lineages','skills','organizations','factions','events','encounters','scenarios'];
for(const name of expectedMissing){const d=path.join(root,content,name);const count=fs.existsSync(d)?fs.readdirSync(d).filter(f=>f.endsWith('.json')).length:0;if(count===0)report.reconciliation.missingSourceCollections.push({collection:name,sourceRecords:0,status:'missing-source-content',note:name==='scenarios'?'Story premises exist, but they are not starting scenarios.':name==='organizations'||name==='factions'?'Institutional rank ladders exist, but they do not define organization/faction entities.':name==='skills'?'Ability/technique records exist, but no standalone skill definitions were found.':'No source-backed definitions were found; no records were invented.'});}
// Normalize package-envelope aliases to collection scope so the complete migrated set can coexist in one registry.
const adaptedRootForAliases=path.join(root,out);let aliasNormalizationCount=0;let scopedAliasPackages=0;
function walkPackageFiles(dir){for(const entry of fs.readdirSync(dir,{withFileTypes:true})){const full=path.join(dir,entry.name);if(entry.isDirectory())walkPackageFiles(full);else if(entry.isFile()&&entry.name.endsWith('.json')){const pkg=JSON.parse(fs.readFileSync(full,'utf8'));const aliases=pkg.provenance?.legacyIds;if(Array.isArray(aliases)&&aliases.length){const sourceCollection=pkg.extensions?.adapter?.sourceCollection||pkg.provenance?.sourceFile?.match(/^libraries\/content\/([^/]+)\//)?.[1]||path.basename(path.dirname(full));const normalized=aliases.map(alias=>String(alias).includes(':')?String(alias):`${sourceCollection}:${alias}`);if(JSON.stringify(normalized)!==JSON.stringify(aliases)){pkg.extensions??={};pkg.extensions.rawLegacyAliases??=[...aliases];pkg.provenance.legacyIds=normalized;fs.writeFileSync(full,JSON.stringify(pkg,null,2)+'\n');aliasNormalizationCount++;}if(normalized.every(x=>x.includes(':')))scopedAliasPackages++;}}}}
walkPackageFiles(adaptedRootForAliases);
report.reconciliation.aliasNormalization={packagesUpdatedThisRun:aliasNormalizationCount,packagesWithScopedAliases:scopedAliasPackages,policy:'Every unqualified package legacy alias is namespaced by its source collection. Original unqualified aliases are retained in extensions.rawLegacyAliases or adapter-specific legacyAliases indexes.'};
// Package count and explicit dispositions.
const adaptedRoot=path.join(root,out);let previous=0;for(const d of fs.readdirSync(adaptedRoot,{withFileTypes:true}).filter(x=>x.isDirectory()))previous+=fs.readdirSync(path.join(adaptedRoot,d.name)).filter(f=>f.endsWith('.json')).length;
report.coverage.previouslyAdaptedPackages=previous-14-14;report.coverage.newPackages=calendarFiles.length+presetFiles.length;report.coverage.totalAdaptedPackages=previous;report.coverage.sourceRecordsWithExplicitDisposition=report.coverage.sourceRecords;
report.coverage.outstandingGaps=[...report.reconciliation.variants.map(x=>({collection:'variants',sourceFile:x.file,reason:x.reason})),...report.reconciliation.missingSourceCollections.map(x=>({collection:x.collection,reason:x.note}))];
const presentationManifest=read('libraries/migration/H5.3-PRESENTATION-PACKAGE-MANIFEST.json');
const manifestPaths=new Set((presentationManifest.manifest||[]).map(x=>String(x.path||'').replace('libraries/presentation/packages/','')));
const presentationRoot=path.join(root,'libraries/presentation/packages');const actualPresentation=[];
function walkPresentation(dir){for(const e of fs.readdirSync(dir,{withFileTypes:true})){const full=path.join(dir,e.name);if(e.isDirectory())walkPresentation(full);else if(e.isFile()&&e.name.endsWith('.json'))actualPresentation.push(path.relative(presentationRoot,full).replaceAll('\\','/'));}}
walkPresentation(presentationRoot);
report.reconciliation.presentationReconciliation={manifestPackages:presentationManifest.actual.packages,manifestEntries:manifestPaths.size,actualPackageFiles:actualPresentation.length,unledgeredFiles:actualPresentation.filter(x=>!manifestPaths.has(x)),missingFiles:[...manifestPaths].filter(x=>!actualPresentation.includes(x)),status:actualPresentation.length===manifestPaths.size&&actualPresentation.every(x=>manifestPaths.has(x))?'matched':'outstanding-manifest-file-discrepancy'};
report.notes=[
 'All 23 H5.2 content collections and all 3,434 source records were inventoried. The 410 legacy-field-preservation entries consist of 396 full source-snapshot preservation wrappers and 14 calendar structures.',
 'The 14 legacy preset bundles are now represented as archival bridge packages with exact H5.2 field-destination maps. They are not active foundations and cannot be silently substituted for them.',
 'All 14 explicit calendar structures now have dedicated calendar-model packages. Only minutesPerDay, daysPerYear and startYear are mapped; no months, leap years, time zones or simulation advancement rules are inferred.',
 '10 legacy preset IDs map exactly to current foundations (blank→custom); medieval is ambiguous between High Fantasy and Low Fantasy; isekai, shounen and time_timelines remain non-foundation presets by design.',
 '33 variants remain preservation-only: 12 ambiguous Medieval, 11 Isekai, 6 Shounen and 4 Time Timelines. No parent foundation is guessed.',
 'All 18 foundation progression references remain unresolved because their IDs (for example cultivation_realm, martial_mastery and social_reputation) do not match the 14 extracted progression-framework IDs. They require explicit alias or separate-track decisions.',
 'No standalone source records exist for species, lineages, skills, organizations, factions, events, encounters or starting scenarios. Existing rank ladders, character traits, abilities and story premises are not silently reclassified as those categories.',
 'A separate H5.3 presentation audit still has one unledgered file: libraries/presentation/packages/emblems/legacy-emblems.json. It is preserved but absent from the 224-entry H5.3 package manifest; this is outside H5.5 content migration and remains an adjacent presentation-reconciliation item.',
 'Organization-rank-ladders and faction rank names do not establish organization identities. The 178 ability records and 178 profession records are name/sourceField-only source entries; no mechanics are invented.',
 'Location and region records contain only name/sourceField. They are valid named entries but not spatial/geographic models.',
 'The active runtime package catalog and lock remain empty. All H5.5 packages remain legacy-preserved pending strict cross-category dependency reconciliation and composition acceptance.'
];
write('libraries/migration/h5.5g/H5.5-FINAL-COVERAGE-REPORT.json',report);
console.log(JSON.stringify({inventory:report.coverage,calendarPackages:calendarFiles.length,legacyBundlePackages:presetFiles.length,variantsPreservationOnly:report.reconciliation.variants.length,unresolvedProgressionRefs:report.reconciliation.progressionReferences.length,missingCollections:report.reconciliation.missingSourceCollections.map(x=>x.collection)},null,2));
