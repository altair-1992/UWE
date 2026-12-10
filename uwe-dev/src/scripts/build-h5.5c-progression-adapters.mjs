import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const content=path.join(root,'libraries/content');
const out=path.join(root,'libraries/packages/content-adapted');
const hash=v=>crypto.createHash('sha256').update(JSON.stringify(v)).digest('hex');
const slug=v=>String(v||'legacy').toLowerCase().replace(/[^a-z0-9._-]+/g,'-').replace(/^[^a-z0-9]+/,'')||'legacy';
const files=dir=>fs.readdirSync(dir).filter(f=>f.endsWith('.json')).sort();
const read=f=>JSON.parse(fs.readFileSync(f,'utf8'));
const write=(dir,name,value)=>{fs.mkdirSync(dir,{recursive:true});fs.writeFileSync(path.join(dir,name),JSON.stringify(value,null,2)+'\n');};
const report={phase:'H5.5c',policy:'Preserve progression semantics without inferring advancement models or converting institutional ranks into character progression.',frameworks:{source:0,adapted:0,stages:0},rankLadders:{sourceRecords:0,adapted:0,ladders:0,ranks:0},foundationReferenceMap:[],records:[],unclassified:[],notes:[]};
const progDir=path.join(content,'progression-frameworks');
const progFiles=files(progDir);report.frameworks.source=progFiles.length;
const frameworkIds=new Map();
for(const file of progFiles){
 const raw=read(path.join(progDir,file));const p=raw.payload||{};const legacy=String(raw.provenance?.legacyId||raw.id||path.basename(file,'.json'));
 const id=`content.progression-frameworks.${slug(legacy)}`;frameworkIds.set(legacy,id);
 const stages=Array.isArray(p.stages)?p.stages:[];
 const trackId=`${slug(legacy)}.primary`;
 const stageRecords=stages.map((stage,index)=>({id:`${trackId}.stage-${String(index+1).padStart(2,'0')}`,name:String(stage?.name??`Unlabelled stage ${index+1}`),order:index,...(stage&&typeof stage==='object'?Object.fromEntries(Object.entries(stage).filter(([k])=>k!=='name')):{})}));
 const baseNeed=Number.isFinite(p.baseNeed)?p.baseNeed:null;
 const pkg={id,type:'progression-framework',schemaVersion:1,version:'1.0.0',name:String(p.name||legacy),description:'',tags:[],provenance:{origin:'legacy-content-library',sourceFile:`libraries/content/progression-frameworks/${file}`,legacyIds:[`progression-framework:${legacy}`],legacyCategory:String(raw.kind||'definition'),transformation:'h5.5c-progression-framework-adapter-v1',notes:['Advancement model is classified as custom because the source does not explicitly declare a canonical model type.','Legacy baseNeed is preserved as an uninterpreted advancement rule; its runtime formula semantics are not inferred.','Original source record is preserved in extensions.migrationRecord.']},dependencies:[],compatibility:{notes:['No foundation dependency is inferred from matching preset names; references are reconciled through a separate explicit map.']},contributions:{framework:{advancementModel:'custom',tracks:[{id:trackId,name:String(p.name||legacy),kind:'primary',stages:stageRecords}],advancementRules:baseNeed===null?[]:[{kind:'legacy-base-need',value:baseNeed,interpretation:'preserved-uninterpreted'}],customization:{legacyPresetName:raw.provenance?.legacyId||legacy}}},status:'legacy-preserved',extensions:{migrationRecord:raw,sourceHash:hash(raw),sourcePayloadHash:hash(p),legacyAliases:[legacy],adapter:{version:1,sourceCollection:'progression-frameworks',stageCount:stageRecords.length,baseNeedClassification:baseNeed===null?'absent':'preserved-uninterpreted',unmappedPayloadFields:Object.keys(p).filter(k=>!['name','baseNeed','stages'].includes(k))}}};
 write(path.join(out,'progression-frameworks'),`${slug(legacy)}.json`,pkg);report.frameworks.adapted++;report.frameworks.stages+=stageRecords.length;
 report.records.push({collection:'progression-frameworks',file,status:'adapted',packageId:id,stages:stageRecords.length,sourceHash:hash(raw)});
 if(Object.keys(p).some(k=>!['name','baseNeed','stages'].includes(k)))report.unclassified.push({collection:'progression-frameworks',file,fields:Object.keys(p).filter(k=>!['name','baseNeed','stages'].includes(k))});
}
// Build a traceable canonical resolution map for foundation defaults without mutating the H5.5b baseline packages.
const foundationDir=path.join(content,'foundations');
for(const file of files(foundationDir)){const raw=read(path.join(foundationDir,file));const p=raw.payload||{};const legacyId=String(raw.id||p.id||path.basename(file,'.json'));const ids=Array.isArray(p.progression)?p.progression:[];for(const ref of ids){const target=frameworkIds.get(String(ref));report.foundationReferenceMap.push({foundationLegacyId:legacyId,legacyProgressionReference:String(ref),canonicalProgressionId:target||null,status:target?'resolved':'unresolved'});}}
// Institutional ranks are a separate ladder package per legacy preset; preserve the source index and exact labels.
const rankDir=path.join(content,'faction-ranks');const rankFiles=files(rankDir);report.rankLadders.sourceRecords=rankFiles.length;
const groups=new Map();
for(const file of rankFiles){const raw=read(path.join(rankDir,file));const legacy=String(raw.provenance?.legacyId||'unknown');const sourcePath=String(raw.provenance?.sourcePath||'');const match=sourcePath.match(/factionRanks\[(\d+)\]/);const order=match?Number(match[1]):null;const arr=groups.get(legacy)||[];arr.push({file,raw,order});groups.set(legacy,arr);}
for(const [legacy,entries] of [...groups.entries()].sort(([a],[b])=>a.localeCompare(b))){
 entries.sort((a,b)=>(a.order??Number.MAX_SAFE_INTEGER)-(b.order??Number.MAX_SAFE_INTEGER)||a.file.localeCompare(b.file));
 const ranks=entries.map((entry,index)=>{const raw=entry.raw;const name=String(raw.payload?.rank??'');return {id:`${slug(legacy)}.institutional-rank-${String(index+1).padStart(2,'0')}`,name,order:entry.order??index,legacyRecordId:String(raw.id),sourceHash:hash(raw)};});
 const id=`content.organization-rank-ladders.${slug(legacy)}`;
 const pkg={id,type:'organization-rank-ladder',schemaVersion:1,version:'1.0.0',name:`${legacy.replace(/[_-]+/g,' ')} institutional ranks`,description:'Legacy faction/organization rank sequence.',tags:['institutional-ranks','legacy-migrated'],provenance:{origin:'legacy-content-library',sourceFile:'libraries/content/faction-ranks/',legacyIds:[`organization-rank-ladder:${legacy}`],legacyCategory:'legacy-faction-ranks',transformation:'h5.5c-institutional-rank-ladder-adapter-v1',notes:['Institutional ranks are kept separate from character power progression.','Rank order follows the explicit legacy factionRanks[index] source path.','Original individual rank records are preserved in extensions.migrationRecords.']},dependencies:[],compatibility:{notes:['No organization ownership is inferred; source records identify the legacy preset but not a specific organization instance.']},contributions:{rankLadder:{name:`${legacy.replace(/[_-]+/g,' ')} ranks`,kind:'institutional',ranks}},status:'legacy-preserved',extensions:{migrationRecords:entries.map(x=>x.raw),sourceHashes:entries.map(x=>hash(x.raw)),legacyAliases:[legacy],adapter:{version:1,sourceCollection:'faction-ranks',legacyPresetId:legacy,rankCount:ranks.length,orderSource:'provenance.sourcePath factionRanks[index]'}}};
 write(path.join(out,'organization-rank-ladders'),`${slug(legacy)}.json`,pkg);report.rankLadders.adapted+=entries.length;report.rankLadders.ladders++;report.rankLadders.ranks+=ranks.length;
 report.records.push({collection:'faction-ranks',legacyPresetId:legacy,status:'grouped-adapted',packageId:id,sourceRecords:entries.length,sourceFiles:entries.map(x=>x.file),sourceHashes:entries.map(x=>hash(x.raw))});
}
report.notes.push('Progression framework packages preserve source name, ordered stage labels, and numeric baseNeed. The advancement model is custom and baseNeed remains uninterpreted because the legacy source does not define its formula semantics.');
report.notes.push('Faction ranks are grouped into independent institutional rank ladders, not appended to character power progression tracks. Their original records, source paths and hashes are retained.');
report.notes.push('Foundation-to-progression references are emitted as a canonical mapping ledger. H5.5b foundation packages are not mutated in this tranche; dependency activation is deferred to integration after all required packages are available.');
report.notes.push('No active runtime catalog or lock was modified.');
write(path.join(root,'libraries/migration/h5.5c'),'PROGRESSION-ADAPTER-REPORT.json',report);
write(path.join(root,'libraries/migration/h5.5c'),'FOUNDATION-PROGRESSION-REFERENCE-MAP.json',{version:1,policy:'Exact legacy ID match only; unresolved references remain explicit.',references:report.foundationReferenceMap});
const aliasGroups={};for(const pkg of [...fs.readdirSync(path.join(out,'progression-frameworks')).filter(f=>f.endsWith('.json')).map(f=>read(path.join(out,'progression-frameworks',f))),...fs.readdirSync(path.join(out,'organization-rank-ladders')).filter(f=>f.endsWith('.json')).map(f=>read(path.join(out,'organization-rank-ladders',f)))])for(const alias of pkg.extensions.legacyAliases||[])(aliasGroups[alias]??=[]).push(pkg.id);
write(path.join(root,'libraries/migration/h5.5c'),'LEGACY-PROGRESSION-ALIASES.json',{version:1,aliases:Object.fromEntries(Object.entries(aliasGroups).map(([k,v])=>[k,[...new Set(v)].sort()])),policy:'Registry aliases are namespaced by package category; raw aliases are retained here and may resolve to multiple packages.'});
console.log(JSON.stringify({frameworks:report.frameworks,rankLadders:report.rankLadders,foundationReferences:report.foundationReferenceMap.length,unresolved:report.foundationReferenceMap.filter(x=>x.status==='unresolved').length},null,2));
