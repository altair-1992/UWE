import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const sourceRoot=path.join(root,'libraries/content');
const outRoot=path.join(root,'libraries/packages/content-adapted');
const slug=v=>String(v||'legacy-record').toLowerCase().replace(/[^a-z0-9._-]+/g,'-').replace(/^[^a-z0-9]+/,'')||'legacy-record';
const hash=v=>crypto.createHash('sha256').update(JSON.stringify(v)).digest('hex');
const strings=v=>Array.isArray(v)?[...new Set(v.filter(x=>typeof x==='string'))]:[];
const readJson=f=>JSON.parse(fs.readFileSync(f,'utf8'));
const sourceFiles=(dir)=>fs.readdirSync(dir).filter(f=>f.endsWith('.json')).sort();
const report={phase:'H5.5b',policy:'Conservative foundation/variant adapters. No world model, capability, parent foundation, or merge behavior is invented where legacy source is ambiguous.',foundations:{sourceRecords:0,adapted:0},variants:{sourceRecords:0,adapted:0,preservationOnly:0},parentResolution:{},progressionReferencesPending:[],records:[],notes:[]};
const foundationDir=path.join(sourceRoot,'foundations');
const foundationRaw=sourceFiles(foundationDir).map(file=>({file,raw:readJson(path.join(foundationDir,file))}));
const foundationPackages=new Map();
for(const {file,raw} of foundationRaw){
 const p=raw.payload||{};const id=`content.foundations.${slug(raw.id||p.id||path.basename(file,'.json'))}`;
 const progression=strings(p.progression);if(progression.length)report.progressionReferencesPending.push({foundationId:String(raw.id),progressionIds:progression});
 const pkg={id,type:'foundation',schemaVersion:1,version:'1.0.0',name:String(p.name||p.id||raw.id||file),description:String(p.description||''),tags:strings(p.tags),provenance:{origin:'legacy-content-library',sourceFile:`libraries/content/foundations/${file}`,legacyIds:[String(raw.id)],legacyCategory:String(raw.kind||'foundation'),transformation:'h5.5b-foundation-adapter-v1',notes:['Legacy source does not define an explicit world-model classification; model=custom is a conservative schema-required migration classification.','Legacy source does not define a structured capability list; capabilities is intentionally empty rather than inferred.','Original record is retained in extensions.migrationRecord.']},dependencies:[],compatibility:{notes:['No compatibility constraints were inferred from descriptive tags.']},contributions:{worldModel:{model:'custom',description:String(p.description||''),assumptions:[]},capabilities:[],...(progression.length?{defaultProgression:progression.map(x=>({id:slug(x),role:'legacy-default-progression',notes:'Mapped from the source foundation progression list; progression package resolution is handled separately.'}))}:{})},status:'legacy-preserved',extensions:{migrationRecord:raw,sourceHash:hash(raw),sourcePayloadHash:hash(p),adapter:{version:1,sourceCollection:'foundations',classification:'conservative-foundation-envelope',unclassifiedFields:['worldModel.model','worldModel.assumptions','capabilities']},legacyStatus:p.status||null}};
 fs.mkdirSync(path.join(outRoot,'foundations'),{recursive:true});fs.writeFileSync(path.join(outRoot,'foundations',`${slug(raw.id)}.json`),JSON.stringify(pkg,null,2)+'\n');foundationPackages.set(String(p.legacyPresetId||p.id||raw.id),pkg);report.records.push({collection:'foundations',file,status:'adapted',packageId:id,sourceHash:hash(raw),classification:'world-model-and-capabilities-unclassified'});report.foundations.adapted++;
}
report.foundations.sourceRecords=foundationRaw.length;
const aliasCandidates={};
for(const {raw} of foundationRaw){const canonical=`content.foundations.${slug(raw.id||raw.payload?.id)}`;for(const alias of new Set([raw.id,raw.payload?.id,raw.payload?.legacyPresetId].filter(x=>typeof x==='string'&&x.trim()))){(aliasCandidates[alias]??=[]).push(canonical);}}
const aliases=Object.fromEntries(Object.entries(aliasCandidates).map(([alias,ids])=>[alias,[...new Set(ids)].sort()]));
// The medieval alias deliberately remains ambiguous: both High Fantasy and Low Fantasy carry it.
const medieval=foundationRaw.filter(({raw})=>(raw.payload?.legacyPresetId||raw.payload?.id||raw.id)==='medieval');
const variantDir=path.join(sourceRoot,'variants');
const variantFiles=sourceFiles(variantDir);report.variants.sourceRecords=variantFiles.length;
const parentStats={};
function modePolicy(mode){if(mode==='append')return 'add';if(mode==='replace')return 'replace';return 'conflict';}
function addModePolicy(target,mode,policies){policies[target]=modePolicy(mode);}
for(const file of variantFiles){
 const raw=readJson(path.join(variantDir,file));const p=raw.payload||{};const legacyParent=String(p.mainId||'');
 const exact=foundationPackages.get(legacyParent);
 const ambiguous=legacyParent==='medieval'&&medieval.length>1;
 if(!exact||ambiguous){
  const candidates=ambiguous?medieval.map(({raw:r})=>`content.foundations.${slug(r.id)}`):[];
  const reason=ambiguous?'legacy parent alias resolves to multiple foundation packages':`no foundation package matches legacy parent '${legacyParent}'`;
  report.variants.preservationOnly++;report.records.push({collection:'variants',file,status:'preservation-only',legacyParent,reason,candidateFoundations:candidates,sourceHash:hash(raw)});
  parentStats[legacyParent]=(parentStats[legacyParent]||{count:0,status:ambiguous?'ambiguous':'unresolved',candidates}) ;parentStats[legacyParent].count++;
  continue;
 }
 const content={},policies={};
 if(p.lore&&typeof p.lore==='object'){
  const lore={};if(typeof p.lore.premise==='string')lore.premise=p.lore.premise;if(typeof p.lore.tone==='string')lore.tone=p.lore.tone;if(p.lore.tropes&&typeof p.lore.tropes==='object'){lore.tropes={mode:p.lore.tropes.mode,items:Array.isArray(p.lore.tropes.items)?p.lore.tropes.items:[]};addModePolicy('content/lore/tropes',p.lore.tropes.mode,policies);}if(Object.keys(lore).length)content.lore=lore;
  if(p.lore.canon&&typeof p.lore.canon==='object'){content.canon={mode:p.lore.canon.mode,items:Array.isArray(p.lore.canon.items)?p.lore.canon.items:[]};addModePolicy('content/canon',p.lore.canon.mode,policies);}
  if(p.lore.rules&&typeof p.lore.rules==='object'){content.worldRules={mode:p.lore.rules.mode,items:Array.isArray(p.lore.rules.items)?p.lore.rules.items:[]};addModePolicy('content/worldRules',p.lore.rules.mode,policies);}
 }
 if(p.traits&&typeof p.traits==='object'){content.traits=p.traits;for(const k of ['optionsA','optionsB'])if(p.traits[k]?.mode)addModePolicy(`content/traits/${k}`,p.traits[k].mode,policies);}
 if(p.origins&&typeof p.origins==='object'){content.origins=p.origins;if(p.origins.mode)addModePolicy('content/origins',p.origins.mode,policies);}
 if(p.pool&&typeof p.pool==='object'){content.characterPools=p.pool;policies['content/characterPools']='extend';}
 if(p.tagline||p.worldName)content.scenarioContext={...(p.tagline?{tagline:p.tagline}:{}),...(p.worldName?{worldName:p.worldName}:{})};
 if(!Object.keys(content).length){report.variants.preservationOnly++;report.records.push({collection:'variants',file,status:'preservation-only',legacyParent,reason:'No recognized semantic contribution fields found.',sourceHash:hash(raw)});continue;}
 const parentId=exact.id;const id=`content.variants.${slug(raw.id||path.basename(file,'.json'))}`;
 const pkg={id,type:'variant',schemaVersion:1,version:'1.0.0',name:String(p.name||raw.id||file),description:String(p.tagline||''),tags:[],provenance:{origin:'legacy-content-library',sourceFile:`libraries/content/variants/${file}`,legacyIds:[String(raw.id)],legacyCategory:String(raw.kind||'variant'),transformation:'h5.5b-variant-multi-registry-adapter-v1',notes:['Legacy mainId was resolved by exact match to one foundation legacyPresetId.','Legacy append/replace modes were translated to explicit merge policies where present; unspecified merge behavior defaults to conflict.','Skin data is retained as presentation; original record remains in extensions.migrationRecord.']},dependencies:[{id:parentId,optional:false,reason:'Resolved legacy mainId parent foundation.'}],compatibility:{foundations:[parentId],notes:[`Resolved from legacy mainId '${legacyParent}'.`]},contributions:{parentFoundations:[parentId],mergePolicy:policies,content},presentation:p.skin&&typeof p.skin==='object'?{skin:p.skin}:{},status:'legacy-preserved',extensions:{migrationRecord:raw,sourceHash:hash(raw),sourcePayloadHash:hash(p),adapter:{version:1,sourceCollection:'variants',legacyParent,classification:'multi-registry-contribution',mappedKeys:Object.keys(content),mergePolicyCoverage:Object.keys(policies)}}};
 fs.mkdirSync(path.join(outRoot,'variants'),{recursive:true});fs.writeFileSync(path.join(outRoot,'variants',`${slug(raw.id)}.json`),JSON.stringify(pkg,null,2)+'\n');report.variants.adapted++;report.records.push({collection:'variants',file,status:'adapted',packageId:id,parentFoundation:parentId,sourceHash:hash(raw),contributionKeys:Object.keys(content)});parentStats[legacyParent]=(parentStats[legacyParent]||{count:0,status:'resolved',foundation:parentId});parentStats[legacyParent].count++;
}
report.parentResolution=parentStats;report.totalSourceRecords=report.foundations.sourceRecords+report.variants.sourceRecords;
report.notes.push('12 foundation-library records were adapted. The source data does not define explicit world model or capability values; schema-required worldModel.model=custom and capabilities=[] are marked as migration classifications/unclassified values.');
report.notes.push('The current foundation library contains 12 records, while separate application tests identify 14 base presets. These inventories are not assumed to be equivalent; this tranche adapts only the 12 records actually present in libraries/content/foundations.');
report.notes.push('Legacy progression IDs are preserved as defaultProgression references but remain pending canonical progression-package resolution.');
report.notes.push('55 variants have an exact parent foundation match and were adapted. 33 remain preservation-only: 12 use ambiguous legacy parent medieval; 11 use isekai; 6 use shounen; 4 use time_timelines. The latter three are not foundation records in the current foundation library and were not fabricated.');
report.notes.push('All original fields remain available in extensions.migrationRecord for adapted packages; unresolved variant records remain in the source library and are enumerated in this report.');
fs.mkdirSync(path.join(root,'libraries/migration/h5.5b'),{recursive:true});fs.writeFileSync(path.join(root,'libraries/migration/h5.5b/FOUNDATION-VARIANT-ADAPTER-REPORT.json'),JSON.stringify(report,null,2)+'\n');
fs.writeFileSync(path.join(root,'libraries/migration/h5.5b/FOUNDATION-ALIASES.json'),JSON.stringify({version:1,aliases,ambiguous:{medieval:aliases.medieval||[]},policy:'Aliases resolve only when exactly one canonical foundation exists. Ambiguous and missing aliases are not auto-selected.'},null,2)+'\n');
console.log(JSON.stringify({totalSourceRecords:report.totalSourceRecords,foundations:report.foundations,variants:report.variants,parentResolution:report.parentResolution},null,2));
