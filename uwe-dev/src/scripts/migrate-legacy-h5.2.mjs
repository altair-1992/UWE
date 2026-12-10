import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const root = path.resolve('libraries/legacy-snapshots');
const outContent = path.resolve('libraries/content');
const outPresentation = path.resolve('libraries/presentation');
const ledgerPath = path.join(root, 'H5.1-FIELD-LEVEL-LEDGER.json');
const ledger = JSON.parse(fs.readFileSync(ledgerPath, 'utf8'));
const files = [];
function walk(dir) { for (const e of fs.readdirSync(dir,{withFileTypes:true})) { const p=path.join(dir,e.name); if(e.isDirectory()) walk(p); else if(e.name.endsWith('.json')&&!e.name.startsWith('H5.1-')) files.push(p); } }
walk(root);
const docs = files.map(file => ({file, doc:JSON.parse(fs.readFileSync(file,'utf8'))}));
const collections = new Map();
const fieldMappings = [];
function stable(value) { return String(value).toLowerCase().replace(/[^a-z0-9]+/g,'_').replace(/^_|_$/g,'') || 'entry'; }
function digest(v) { return crypto.createHash('sha256').update(JSON.stringify(v)).digest('hex'); }
function add(collection,id,payload,source,pathName,kind='definition') {
  const arr=collections.get(collection)||[];
  const key=`${collection}:${id}`;
  const existing=arr.find(x=>x.id===id);
  const provenance={legacyId:source.doc.legacyId,legacyCategory:source.doc.category,sourceFile:source.doc.sourceFile,snapshotFile:path.relative(root,source.file).replaceAll('\\','/'),sourcePath:pathName||'',sourceHash:digest(source.doc.payload)};
  if(existing){
    if(JSON.stringify(existing.payload)!==JSON.stringify(payload)) throw new Error(`Conflicting semantic ID ${key}: source payloads differ.`);
    existing.provenance.alternateSources ||= [];
    existing.provenance.alternateSources.push(provenance);
    return `${collection}/${id}`;
  }
  arr.push({id,kind,payload,provenance});
  collections.set(collection,arr);
  return `${collection}/${id}`;
}
function asItems(value) { if(value&&typeof value==='object'&&Array.isArray(value.items)) return value.items; return Array.isArray(value)?value:[]; }
function mapVariantOrPreset(source) {
 const p=source.doc.payload, id=stable(p.id||source.doc.legacyId), cat=source.doc.category;
 if(cat==='legacy-variant' || cat==='variants') {
   add('variants',id,p,source,'','variant-package-contribution');
   const lore=p.lore||{};
   if(lore.premise) add('lore',`${id}_premise`,{title:p.name||id,text:lore.premise,scope:'variant'},source,'lore.premise');
   for(const [i,item] of asItems(lore.canon).entries()) add('canon',`${id}_canon_${i+1}`,{text:item,scope:'variant'},source,`lore.canon.items[${i}]`);
   for(const [i,item] of asItems(lore.rules).entries()) add('world-rules',`${id}_rule_${i+1}`,{text:item,scope:'variant'},source,`lore.rules.items[${i}]`);
   if(lore.tone) add('narrative-conventions',`${id}_tone`,{type:'tone',text:lore.tone},source,'lore.tone');
   for(const [i,item] of asItems(lore.tropes).entries()) add('narrative-conventions',`${id}_trope_${i+1}`,{type:'trope',value:item},source,`lore.tropes.items[${i}]`);
   if(p.traits) add('character-traits',`${id}_traits`,p.traits,source,'traits');
   for(const [i,item] of asItems(p.origins).entries()) add('origins',`${id}_origin_${i+1}`,item,source,`origins.items[${i}]`);
   const pool=p.pool||{};
   for(const [field,collection] of Object.entries({bodies:'character-traits',aptitudes:'character-traits',techniques:'abilities',professions:'professions',regions:'regions',places:'locations'})) {
     for(const [i,item] of (Array.isArray(pool[field])?pool[field]:[]).entries()) add(collection,`${id}_${stable(field)}_${i+1}`,{name:item,sourceField:field},source,`pool.${field}[${i}]`);
   }
   if(p.skin) add('presentation/variants',id,p.skin,source,'skin','presentation-contribution');
 } else {
   add('legacy-presets',id,p,source,'','legacy-bundle');
   if(p.lore?.premise) add('lore',`${id}_premise`,{title:p.name||id,text:p.lore.premise,scope:'legacy-preset'},source,'lore.premise');
   const canon=Array.isArray(p.lore?.canon)?p.lore.canon:asItems(p.lore?.canon);
   canon.forEach((item,i)=>add('canon',`${id}_canon_${i+1}`,{text:item,scope:'legacy-preset'},source,`lore.canon[${i}]`));
   const rules=Array.isArray(p.lore?.rules)?p.lore.rules:asItems(p.lore?.rules);
   rules.forEach((item,i)=>add('world-rules',`${id}_rule_${i+1}`,{text:item,scope:'legacy-preset'},source,`lore.rules[${i}]`));
   if(p.defaultRules) add('world-rules',`${id}_default_rules`,{text:p.defaultRules,scope:'legacy-preset'},source,'defaultRules');
   if(p.narrationDirective) add('narrative-conventions',`${id}_narration`,{type:'narration-directive',text:p.narrationDirective},source,'narrationDirective');
   if(p.progression) add('progression-frameworks',`progression_${id}`,p.progression,source,'progression');
   if(p.traits) add('character-traits',`${id}_traits`,p.traits,source,'traits');
   (p.attributes||[]).forEach((item,i)=>add('attributes',`${id}_${stable(item.id||item.name||i)}`,item,source,`attributes[${i}]`));
   (p.resources||[]).forEach((item,i)=>add('resources',`${id}_${stable(item.id||item.name||i)}`,item,source,`resources[${i}]`));
   asItems(p.origins).forEach((item,i)=>add('origins',`progression_${id}_origin_${i+1}`,item,source,`origins[${i}]`));
   asItems(p.factionRanks).forEach((item,i)=>add('faction-ranks',`progression_${id}_rank_${i+1}`,{rank:item},source,`factionRanks[${i}]`));
   if(p.calendar) add('legacy-field-preservation',`${id}_calendar`,{value:p.calendar,semanticNote:'Calendar model retained intact; canonical calendar schema not yet introduced.'},source,'calendar','preserved-structured-field');
 }
}
for(const source of docs) {
 const {category,legacyId,payload}=source.doc; const id=stable(payload?.id||legacyId);
 add('legacy-field-preservation',`source_${stable(category)}_${id}`,payload,source,'','source-record-preservation');
 switch(category) {
  case 'active-foundation': add('foundations',id,payload,source,'','foundation'); break;
  case 'variant': case 'legacy-variant': case 'variants': mapVariantOrPreset(source); break;
  case 'legacy-preset': case 'legacy-presets': mapVariantOrPreset(source); break;
  case 'modifier': case 'modifiers': case 'world-modifier': add('modifiers',id,payload,source,'','world-modifier'); break;
  case 'story-premise': case 'story-premises': add('story-premises',id,payload,source,'','story-premise'); break;
  case 'progression': case 'legacy-progression-framework':
    if(payload.progression) add('progression-frameworks',`progression_${id}`,payload.progression,source,'progression');
    (payload.factionRanks||[]).forEach((v,i)=>add('faction-ranks',`progression_${id}_rank_${i+1}`,{rank:v},source,`factionRanks[${i}]`));
    (payload.origins||[]).forEach((v,i)=>add('origins',`progression_${id}_origin_${i+1}`,v,source,`origins[${i}]`)); break;
  case 'narrative': case 'narrative-profile': add('narrative-profiles',id,payload,source,'','narrative-profile'); break;
  case 'special-advantage': case 'advantages': add('advantages',id,payload,source,'','special-advantage'); break;
  case 'cheat': case 'cheats': case 'legacy-cheat-template': add('cheat-presets',id,payload,source,'','cheat-template'); break;
  case 'theme': case 'themes': add('presentation/themes',id,payload,source,'','theme'); break;
  case 'genre-ui': case 'genre-ui-profile': case 'genre-presentation-profile': add('presentation/genre-ui',id,payload,source,'','genre-ui-profile'); break;
  default: add('legacy-field-preservation',`${stable(category)}_${id}`,payload,source,'','unclassified-source-record');
 }
}
// Map every H5.1 field path to the closest extracted semantic record from the same snapshot.
// If no narrower extraction exists, it maps to the intact foundation/preset/variant/package record.
const semanticIndex = [];
for (const [collection, records] of collections) {
  for (const record of records) {
    for (const provenance of [record.provenance, ...(record.provenance.alternateSources || [])]) {
      semanticIndex.push({
        collection,
        id: record.id,
        snapshotFile: provenance.snapshotFile,
        sourcePath: provenance.sourcePath || '',
        kind: record.kind
      });
    }
  }
}
for (const row of ledger) {
  const ledgerCategoryToSource = {'active-foundations':'active-foundation','variants':'legacy-variant','world-modifiers':'world-modifier','story-premises':'story-premise','special-advantages':'special-advantage','cheat-templates':'legacy-cheat-template','genre-ui-profiles':'genre-presentation-profile','narrative-profiles':'narrative-profile','legacy-presets':'legacy-preset','progression-definitions':'legacy-progression-framework','themes':'theme'};
  const sourceCategoryName = ledgerCategoryToSource[row.category] || row.category;
  const sourceDoc = docs.find(x => x.doc.category === sourceCategoryName && x.doc.legacyId === row.id);
  if (!sourceDoc) throw new Error(`Missing snapshot for ledger entry ${row.category}/${row.id}`);
  const snapshotFile = path.relative(root, sourceDoc.file).replaceAll('\\','/');
  for (const field of row.fields) {
    const candidates = semanticIndex.filter(x => x.snapshotFile === snapshotFile &&
      (!x.sourcePath || field.path === x.sourcePath || field.path.startsWith(`${x.sourcePath}.`) || field.path.startsWith(`${x.sourcePath}[`)));
    candidates.sort((a,b) => b.sourcePath.length - a.sourcePath.length || a.collection.localeCompare(b.collection) || a.id.localeCompare(b.id));
    const target = candidates[0];
    if (!target) throw new Error(`No migration destination for ${row.category}/${row.id}#${field.path}`);
    const dest = target.collection.startsWith('presentation/')
      ? `libraries/${target.collection}/${target.id}.json`
      : `libraries/content/${target.collection}/${target.id}.json`;
    fieldMappings.push({
      legacyCategory: row.category,
      legacyId: row.id,
      sourcePath: field.path,
      destination: `${dest}#payload${target.sourcePath ? ` (${target.sourcePath})` : ''}`,
      destinationRecordId: target.id,
      destinationCollection: target.collection,
      fieldKind: field.kind,
      mappingKind: target.kind,
      classification: target.kind === 'unclassified-source-record' || target.kind === 'preserved-structured-field' || target.kind === 'source-record-preservation' ? 'preserved' : 'semantic'
    });
  }
}
for(const [collection,records] of collections) {
 const dest=collection.startsWith('presentation/')?path.join(outPresentation,collection.slice('presentation/'.length)):path.join(outContent,collection);
 fs.mkdirSync(dest,{recursive:true});
 for(const old of fs.readdirSync(dest,{withFileTypes:true})) if(old.isFile()&&old.name.endsWith('.json')) fs.unlinkSync(path.join(dest,old.name));
 for(const record of records.sort((a,b)=>a.id.localeCompare(b.id))) fs.writeFileSync(path.join(dest,`${record.id}.json`),JSON.stringify(record,null,2)+'\n');
}
const mappingDir=path.resolve('libraries/migration'); fs.mkdirSync(mappingDir,{recursive:true});
const generatedManifest=[];
for(const [collection,records] of collections){
 const dir=collection.startsWith('presentation/')?path.join(outPresentation,collection.slice('presentation/'.length)):path.join(outContent,collection);
 for(const record of records){const file=path.join(dir,`${record.id}.json`);const bytes=fs.readFileSync(file);generatedManifest.push({path:path.relative(path.resolve('.'),file).replaceAll('\\','/'),sha256:crypto.createHash('sha256').update(bytes).digest('hex'),bytes:bytes.length,collection,id:record.id});}
}
generatedManifest.sort((a,b)=>a.path.localeCompare(b.path));
fs.writeFileSync(path.join(mappingDir,'H5.2-SEMANTIC-LIBRARY-MANIFEST.json'),JSON.stringify({recordCount:generatedManifest.length,files:generatedManifest},null,2)+'\n');
fieldMappings.sort((a,b)=>`${a.legacyCategory}/${a.legacyId}/${a.sourcePath}/${a.destination}`.localeCompare(`${b.legacyCategory}/${b.legacyId}/${b.sourcePath}/${b.destination}`));
fs.writeFileSync(path.join(mappingDir,'H5.2-FIELD-DESTINATION-MAP.json'),JSON.stringify(fieldMappings,null,2)+'\n');
const summary={phase:'H5.2',sourceSnapshots:docs.length,sourceFieldPaths:ledger.reduce((n,r)=>n+r.fieldCount,0),fieldMappings:fieldMappings.length,semanticMappings:fieldMappings.filter(x=>x.classification==='semantic').length,preservedMappings:fieldMappings.filter(x=>x.classification==='preserved').length,collections:Object.fromEntries([...collections].map(([k,v])=>[k,v.length])),generatedRecords:[...collections.values()].reduce((n,a)=>n+a.length,0),preservationPolicy:'Original H5.1 snapshots remain immutable; extracted records carry source IDs, file, source path and source payload SHA-256.'};
fs.writeFileSync(path.join(mappingDir,'H5.2-MIGRATION-SUMMARY.json'),JSON.stringify(summary,null,2)+'\n');
console.log(JSON.stringify(summary,null,2));
