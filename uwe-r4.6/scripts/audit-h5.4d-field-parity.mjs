#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
const root=process.cwd();
const read=p=>JSON.parse(fs.readFileSync(path.join(root,p),'utf8'));
const exists=p=>fs.existsSync(path.join(root,p));
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const hashValue=v=>sha(typeof v==='string'?v:JSON.stringify(v));
const findings=[];
const snapshotManifest=read('libraries/legacy-snapshots/H5.1-EXTRACTION-MANIFEST.json');
const sourceCounts=read('libraries/legacy-snapshots/H5.1-SOURCE-COUNTS.json');
const sourceLedger=read('libraries/legacy-snapshots/H5.1-FIELD-LEVEL-LEDGER.json');
const destinationMap=read('libraries/migration/H5.2-FIELD-DESTINATION-MAP.json');
const migrationSummary=read('libraries/migration/H5.2-MIGRATION-SUMMARY.json');
const presentationLedger=read('libraries/migration/H5.3-PRESENTATION-FIELD-LEDGER.json');
const presentationManifest=read('libraries/migration/H5.3-PRESENTATION-PACKAGE-MANIFEST.json');
const packageCatalog=read('libraries/migration/H5.4-PACKAGE-CATALOG-REPORT.json');
const identityRegistry=read('libraries/migration/h5.4b/IDENTITY-REGISTRY.json');
const adapterInventory=read('libraries/migration/h5.4a/SCHEMA-ADAPTER-INVENTORY.json');
const strictReport=exists('reports/PHASE-H5.4c-STRICT-REGISTRY-COMPOSITION-REPORT.md')?fs.readFileSync(path.join(root,'reports/PHASE-H5.4c-STRICT-REGISTRY-COMPOSITION-REPORT.md'),'utf8'):'';

// H5.1 immutable source inventory and hashes.
let snapshotHashFailures=[];
for(const item of snapshotManifest.files){
  const p=path.join(root,item.path);
  if(!fs.existsSync(p)){snapshotHashFailures.push({path:item.path,reason:'missing'});continue;}
  const bytes=fs.readFileSync(p);
  if(bytes.length!==item.bytes||sha(bytes)!==item.sha256)snapshotHashFailures.push({path:item.path,reason:'bytes-or-hash-mismatch'});
}

// H5.1 -> H5.2 field path bijection.
const key=(category,id,p)=>`${category}\u0000${id}\u0000${p}`;
const expected=[];
for(const record of sourceLedger)for(const field of record.fields)expected.push(key(record.category,record.id,field.path));
const actual=destinationMap.map(x=>key(x.legacyCategory,x.legacyId,x.sourcePath));
const actualCounts=new Map();for(const k of actual)actualCounts.set(k,(actualCounts.get(k)||0)+1);
const expectedSet=new Set(expected),actualSet=new Set(actual);
const missingFieldPaths=[...expectedSet].filter(k=>!actualSet.has(k));
const extraFieldPaths=[...actualSet].filter(k=>!expectedSet.has(k));
const duplicateFieldMappings=[...actualCounts].filter(([,n])=>n>1).map(([k,n])=>({key:k,count:n}));
let missingDestinations=[];
for(const item of destinationMap){const dest=item.destination.split('#')[0];if(!exists(dest))missingDestinations.push({destination:dest,sourcePath:item.sourcePath});}
const classifications=destinationMap.reduce((a,x)=>(a[x.classification]=(a[x.classification]||0)+1,a),{});

// H5.3 presentation field destinations and package hashes.
let missingPresentationDestinations=[];
for(const item of presentationLedger)for(const dest of item.destinations||[])if(!exists(dest))missingPresentationDestinations.push({sourceFile:item.sourceFile,sourcePath:item.sourcePath,destination:dest});
let presentationPackageHashFailures=[];
for(const item of presentationManifest.manifest){
  if(!exists(item.path)){presentationPackageHashFailures.push({id:item.id,reason:'missing'});continue;}
  const value=read(item.path);
  if(hashValue(value)!==item.packageHash)presentationPackageHashFailures.push({id:item.id,reason:'canonical-object-hash-mismatch'});
}
const presentationManifestPaths=new Set(presentationManifest.manifest.map(x=>x.path));
const actualPresentationPaths=[];
function walkJson(dir){for(const ent of fs.readdirSync(path.join(root,dir),{withFileTypes:true}).sort((a,b)=>a.name.localeCompare(b.name))){const rel=path.posix.join(dir,ent.name);if(ent.isDirectory())walkJson(rel);else if(ent.isFile()&&ent.name.endsWith('.json'))actualPresentationPaths.push(rel);}}
walkJson('libraries/presentation/packages');
const unledgeredPresentationPackages=actualPresentationPaths.filter(p=>!presentationManifestPaths.has(p));
const manifestMissingOnDisk=[...presentationManifestPaths].filter(p=>!exists(p));

// H5.4 package descriptor/data-file integrity.
let packageDescriptorFailures=[];
for(const item of packageCatalog.packages){
  if(!exists(item.descriptor)||!exists(item.source)){packageDescriptorFailures.push({id:item.id,reason:'descriptor-or-source-missing'});continue;}
  const descriptor=read(item.descriptor);
  const dataEntry=(descriptor.files||[]).find(x=>x.path==='data.json');
  const dataPath=path.posix.join(path.posix.dirname(item.descriptor), 'data.json');
  if(!dataEntry||!exists(dataPath)){packageDescriptorFailures.push({id:item.id,reason:'data-file-entry-missing'});continue;}
  if(sha(fs.readFileSync(path.join(root,dataPath)))!==dataEntry.sha256)packageDescriptorFailures.push({id:item.id,reason:'data-file-hash-mismatch'});
  if(descriptor.id!==item.id)packageDescriptorFailures.push({id:item.id,reason:'descriptor-id-mismatch',actual:descriptor.id});
}

// Cross-check stated inventories against their source manifests.
const summaryChecks={
  snapshotFiles:{expected:sourceCounts.extractedFiles,actual:snapshotManifest.files.length},
  snapshotFieldPaths:{expected:sourceCounts.totalFieldPaths,actual:expected.length},
  h52FieldMappings:{expected:migrationSummary.fieldMappings,actual:destinationMap.length},
  h52SemanticMappings:{expected:migrationSummary.semanticMappings,actual:classifications.semantic||0},
  h52PreservedMappings:{expected:migrationSummary.preservedMappings,actual:classifications.preserved||0},
  h53PresentationLedger:{expected:presentationManifest.actual.fieldLedgerEntries,actual:presentationLedger.length},
  h53PresentationPackages:{expected:presentationManifest.actual.packages,actual:presentationManifest.manifest.length},
  h54Packages:{expected:packageCatalog.packageCount,actual:packageCatalog.packages.length}
};
const summaryMismatches=Object.entries(summaryChecks).filter(([,v])=>v.expected!==v.actual).map(([name,v])=>({name,...v}));

const report={
  phase:'H5.4d',status:'audit-complete-with-explicit-reconciliation-items',generatedAt:new Date().toISOString(),
  sourceAuthority:'H5.1 immutable snapshots; H5.2 and H5.3 migration ledgers; H5.4 package catalog',
  totals:{h51Snapshots:snapshotManifest.files.length,h51FieldPaths:expected.length,h52FieldMappings:destinationMap.length,h52SemanticMappings:classifications.semantic||0,h52PreservedMappings:classifications.preserved||0,h53PresentationFields:presentationLedger.length,h53PresentationPackages:presentationManifest.manifest.length,h53PresentationFilesOnDisk:actualPresentationPaths.length,h54Packages:packageCatalog.packageCount},
  checks:{snapshotHashFailures:snapshotHashFailures.length,missingFieldPaths:missingFieldPaths.length,extraFieldPaths:extraFieldPaths.length,duplicateFieldMappings:duplicateFieldMappings.length,missingH52Destinations:missingDestinations.length,missingPresentationDestinations:missingPresentationDestinations.length,presentationPackageHashFailures:presentationPackageHashFailures.length,manifestMissingOnDisk:manifestMissingOnDisk.length,unledgeredPresentationPackages:unledgeredPresentationPackages.length,packageDescriptorFailures:packageDescriptorFailures.length,summaryMismatches:summaryMismatches.length},
  summaryChecks,findings:{snapshotHashFailures,missingFieldPaths,extraFieldPaths,duplicateFieldMappings,missingDestinations:missingDestinations.slice(0,100),missingPresentationDestinations,presentationPackageHashFailures,manifestMissingOnDisk,unledgeredPresentationPackages,packageDescriptorFailures,summaryMismatches},
  reconciliation:[
    {id:'PRES-UNLEDGERED-001',severity:'warning',path:'libraries/presentation/packages/emblems/legacy-emblems.json',reason:'A 225th presentation JSON file exists on disk but is absent from the H5.3 package manifest and H5.3 field ledger. It is preserved and excluded from claims of ledger-backed parity pending provenance reconciliation.'}
  ],
  activation:{activeRuntimeCatalogRemainsEmpty:true,reason:'H5.4d verifies migration traceability, not complete semantic schema readiness; unledgered presentation artifact and remaining preservation-only records must be resolved before activation.'}
};
const outDir=path.join(root,'libraries/migration/h5.4d');fs.mkdirSync(outDir,{recursive:true});
fs.writeFileSync(path.join(outDir,'FIELD-LEVEL-PARITY-REPORT.json'),JSON.stringify(report,null,2)+'\n');
const md=`# H5.4d — Field-Level Migration Parity\n\nStatus: **${report.status}**\n\n## Inventory\n\n| Layer | Count |\n|---|---:|\n| H5.1 immutable snapshots | ${report.totals.h51Snapshots} |\n| H5.1 source field paths | ${report.totals.h51FieldPaths.toLocaleString('en-US')} |\n| H5.2 field mappings | ${report.totals.h52FieldMappings.toLocaleString('en-US')} |\n| H5.2 semantic mappings | ${report.totals.h52SemanticMappings.toLocaleString('en-US')} |\n| H5.2 preservation mappings | ${report.totals.h52PreservedMappings.toLocaleString('en-US')} |\n| H5.3 presentation field-ledger entries | ${report.totals.h53PresentationFields.toLocaleString('en-US')} |\n| H5.3 manifest packages | ${report.totals.h53PresentationPackages} |\n| Presentation JSON files on disk | ${report.totals.h53PresentationFilesOnDisk} |\n| H5.4 package descriptors | ${report.totals.h54Packages.toLocaleString('en-US')} |\n\n## Verification\n\n- H5.1 snapshot file hashes and byte counts: ${snapshotHashFailures.length===0?'PASS':'FAIL'} (${snapshotHashFailures.length} failures).\n- H5.1 → H5.2 exact field-path coverage: ${missingFieldPaths.length===0&&extraFieldPaths.length===0&&duplicateFieldMappings.length===0?'PASS':'FAIL'} (${missingFieldPaths.length} missing, ${extraFieldPaths.length} extra, ${duplicateFieldMappings.length} duplicate).\n- H5.2 destination file existence: ${missingDestinations.length===0?'PASS':'FAIL'} (${missingDestinations.length} missing).\n- H5.3 presentation destinations: ${missingPresentationDestinations.length===0?'PASS':'FAIL'} (${missingPresentationDestinations.length} missing).\n- H5.3 canonical package object hashes: ${presentationPackageHashFailures.length===0?'PASS':'FAIL'} (${presentationPackageHashFailures.length} failures).\n- H5.4 package descriptor/data-file integrity: ${packageDescriptorFailures.length===0?'PASS':'FAIL'} (${packageDescriptorFailures.length} failures).\n- Manifest count reconciliation: ${summaryMismatches.length===0?'PASS':'FAIL'} (${summaryMismatches.length} mismatches).\n\n## Explicit reconciliation item\n\n\`libraries/presentation/packages/emblems/legacy-emblems.json\` is an extra 225th presentation JSON file. H5.3 records 224 packages and its manifest/field ledger do not include this file. It is retained but marked unledgered; it is not silently counted as migrated parity. The separate \`legacy-emblems-complete.json\` is ledger-backed.\n\n## Activation decision\n\nThe active runtime catalog remains empty. H5.4d establishes traceability for the H5.1→H5.2 field mapping and H5.3 presentation destinations, but does not claim all content has canonical adapters or that the unledgered artifact is resolved.\n\n## Summary checks\n\n${Object.entries(summaryChecks).map(([k,v])=>`- ${k}: ${v.actual} / ${v.expected}`).join('\n')}\n`;
fs.writeFileSync(path.join(root,'reports/PHASE-H5.4d-FIELD-LEVEL-PARITY-REPORT.md'),md);
console.log(JSON.stringify({reportPath:'libraries/migration/h5.4d/FIELD-LEVEL-PARITY-REPORT.json',totals:report.totals,checks:report.checks,unledgeredPresentationPackages,summaryMismatches},null,2));
if(snapshotHashFailures.length||missingFieldPaths.length||extraFieldPaths.length||duplicateFieldMappings.length||missingDestinations.length||missingPresentationDestinations.length||presentationPackageHashFailures.length||manifestMissingOnDisk.length||packageDescriptorFailures.length||summaryMismatches.length)process.exitCode=1;
