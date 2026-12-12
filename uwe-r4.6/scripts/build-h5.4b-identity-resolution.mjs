import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const base=path.join(root,'libraries/content');
const out=path.join(root,'libraries/migration/h5.4b');
fs.mkdirSync(out,{recursive:true});
const hash=v=>crypto.createHash('sha256').update(JSON.stringify(v)).digest('hex');
const slug=s=>String(s??'').normalize('NFKD').toLowerCase().replace(/[^a-z0-9._-]+/g,'-').replace(/^-+|-+$/g,'')||'unnamed';
const dirs=fs.readdirSync(base).filter(d=>fs.statSync(path.join(base,d)).isDirectory()).sort();
const records=[];
for(const collection of dirs){
 for(const file of fs.readdirSync(path.join(base,collection)).filter(f=>f.endsWith('.json')).sort()){
  const rel=`libraries/content/${collection}/${file}`; const raw=JSON.parse(fs.readFileSync(path.join(root,rel),'utf8'));
  const rawId=String(raw.id??path.basename(file,'.json'));
  const canonicalId=`content.${slug(collection)}.${slug(rawId)}`;
  records.push({canonicalId,collection,rawId,kind:raw.kind??'unknown',sourcePath:rel,sourceHash:hash(raw),legacyId:raw.provenance?.legacyId??null,legacyCategory:raw.provenance?.legacyCategory??null,sourceFieldPath:raw.provenance?.sourcePath??null});
 }
}
const byRaw=new Map();for(const r of records){const k=r.rawId.toLowerCase();if(!byRaw.has(k))byRaw.set(k,[]);byRaw.get(k).push(r);}
const aliases=[];for(const [key,arr] of [...byRaw].sort(([a],[b])=>a.localeCompare(b))){aliases.push({alias:key,status:arr.length===1?'unique':'ambiguous',targets:arr.map(x=>x.canonicalId).sort()});}
const byCollectionId=new Map(records.map(r=>[`${r.collection}:${r.rawId}`,r]));
const foundationIds=new Set(records.filter(r=>r.collection==='foundations').map(r=>r.rawId));
const variantIds=new Set(records.filter(r=>r.collection==='variants').map(r=>r.rawId));
const refs=[];const unresolved=[];
for(const r of records){
 if(r.legacyCategory==='legacy-variant' && r.legacyId && variantIds.has(r.legacyId) && r.collection!=='variants') refs.push({id:`xref.${slug(r.collection)}.${slug(r.rawId)}.variant`,sourceId:r.canonicalId,targetRegistry:'variants',targetId:`content.variants.${slug(r.legacyId)}`,relation:'derived-from',optional:false,sourcePath:'provenance.legacyId',notes:'Exact legacy provenance link to source variant.'});
 if(r.legacyCategory==='legacy-preset' && r.legacyId && foundationIds.has(r.legacyId) && r.collection!=='foundations' && r.collection!=='legacy-presets') refs.push({id:`xref.${slug(r.collection)}.${slug(r.rawId)}.foundation`,sourceId:r.canonicalId,targetRegistry:'foundations',targetId:`content.foundations.${slug(r.legacyId)}`,relation:'derived-from',optional:false,sourcePath:'provenance.legacyId',notes:'Exact legacy provenance link to source foundation.'});
 if(r.collection==='modifiers'){
  const raw=JSON.parse(fs.readFileSync(path.join(root,r.sourcePath),'utf8'));
  for(const target of raw.payload?.compatibleWorlds??[]){if(foundationIds.has(target))refs.push({id:`xref.modifier.${slug(r.rawId)}.foundation.${slug(target)}`,sourceId:r.canonicalId,targetRegistry:'foundations',targetId:`content.foundations.${slug(target)}`,relation:'uses',optional:true,sourcePath:'payload.compatibleWorlds',notes:'Exact compatibility identifier matched to foundation ID.'});else unresolved.push({sourceId:r.canonicalId,sourcePath:'payload.compatibleWorlds',rawTarget:String(target),reason:'No exact foundation ID match; retained unresolved.'});}
 }
 if(r.legacyId && r.legacyCategory==='legacy-variant' && !variantIds.has(r.legacyId)) unresolved.push({sourceId:r.canonicalId,sourcePath:'provenance.legacyId',rawTarget:r.legacyId,reason:'Legacy variant provenance target not found.'});
}
const duplicateGroups=aliases.filter(a=>a.status==='ambiguous');
const identity={phase:'H5.4b',policy:'Canonical IDs are namespaced by source collection. Raw IDs are preserved as aliases; ambiguous aliases never resolve implicitly.',recordCount:records.length,canonicalIds:records.map(r=>r.canonicalId).sort(),records,aliases,duplicateGroups};
const references={phase:'H5.4b',referenceCount:refs.length,references:refs,unresolvedCount:unresolved.length,unresolved};
fs.writeFileSync(path.join(out,'IDENTITY-REGISTRY.json'),JSON.stringify(identity,null,2)+'\n');
fs.writeFileSync(path.join(out,'CROSS-LIBRARY-REFERENCES.json'),JSON.stringify(references,null,2)+'\n');
const summary={phase:'H5.4b',generatedAt:new Date().toISOString(),contentRecords:records.length,canonicalIds:records.length,uniqueAliases:aliases.filter(a=>a.status==='unique').length,ambiguousAliases:duplicateGroups.length,ambiguousAliasTargets:duplicateGroups.reduce((n,a)=>n+a.targets.length,0),crossReferences:refs.length,unresolvedReferences:unresolved.length,collections:dirs.length,policy:'No ambiguous alias is auto-resolved. No guessed dependencies are emitted. Active runtime catalog remains unchanged.'};
fs.writeFileSync(path.join(out,'SUMMARY.json'),JSON.stringify(summary,null,2)+'\n');
console.log(JSON.stringify(summary,null,2));
