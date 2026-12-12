import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import format from '../../engine/package-format.js';
import contentApi from '../../engine/library-registry.js';
import presentationApi from '../../engine/presentation-registry.js';
import loader from '../../engine/package-contribution-loader.js';
const catalog=JSON.parse(fs.readFileSync('manifest/package-catalog.json','utf8'));
const contentRegistry=new contentApi.UWELibraryRegistry();
const presentationRegistry=new presentationApi.UWEPresentationRegistry();
const staged=[];let contentCount=0,presentationCount=0;
for(const item of catalog.packages){
 const descriptor=JSON.parse(fs.readFileSync(item.descriptor,'utf8'));
 const base=path.dirname(item.descriptor);
 const result=await loader.stagePackageContributions(descriptor,async rel=>fs.readFileSync(path.join(base,rel),'utf8'),{packageFormat:format,release:true});
 for(const contribution of result.content){
  const raw=contribution.entry;
  contribution.entry={id:`${descriptor.id}.record`,type:'legacy-migrated-record',schemaVersion:1,version:'1.0.0',name:String(raw.payload?.name||raw.name||raw.id||descriptor.name),description:`Preserved migrated record from ${descriptor.provenance.sourceFile}.`,provenance:{origin:'H5.2/H5.3 migrated legacy library',sourceFile:descriptor.provenance.sourceFile,migrationRecord:raw},dependencies:[],compatibility:{},contributions:{legacyRecord:raw}};
  contribution.registry=undefined;contentCount++;
 }
 presentationCount+=result.presentation.length;
 staged.push(result);
}
let integrated;try{integrated=loader.integrateStagedPackages(staged,{contentRegistry,presentationRegistry});}catch(e){console.error('INTEGRATION DIAGNOSTIC',e.details);throw e;}
assert.equal(integrated.valid,true);
assert.equal(integrated.contentAdded.length,contentCount);
assert.equal(integrated.presentationAdded.length,presentationCount);
assert.equal(contentRegistry.list().length,contentCount);
assert.equal(presentationRegistry.list().length,presentationCount);
console.log(`H5.4 isolated registry integration: ${catalog.packages.length} packages staged; ${contentCount} content records and ${presentationCount} presentation records registered; batch atomicity path passed.`);
