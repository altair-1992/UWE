import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const groups = [
  ['species','species'], ['lineages','lineage'], ['skills','skill'], ['abilities','ability'],
  ['professions','profession'], ['organizations','organization'], ['events','event-encounter'],
  ['encounters','event-encounter'], ['locations','world-location'], ['regions','world-region'],
  ['origins','character-origin'], ['scenarios','starting-scenario']
];
const hash = value => crypto.createHash('sha256').update(value).digest('hex');
const readJson = file => JSON.parse(fs.readFileSync(file, 'utf8'));
const writeJson = (file, value) => { fs.mkdirSync(path.dirname(file), {recursive:true}); fs.writeFileSync(file, JSON.stringify(value, null, 2)+'\n'); };
const packages = [];
const ids = new Set();
for (const [folder, expectedType] of groups) {
  const dir = path.join(root, 'libraries', folder);
  const files = fs.readdirSync(dir).filter(f => f.endsWith('.json')).sort();
  for (const file of files) {
    const sourcePath = path.join(dir, file);
    const source = readJson(sourcePath);
    if (source.type !== expectedType) throw new Error(`${source.id}: expected ${expectedType}, got ${source.type}`);
    if (ids.has(source.id)) throw new Error(`Duplicate package ID ${source.id}`);
    ids.add(source.id);
    if (source.status !== 'experimental' || source.extensions?.completeness !== 'gameplay-ready-baseline') throw new Error(`${source.id}: package is not an H5.6 experimental baseline`);
    const slug = file.slice(0, -5);
    const packageRootRel = `libraries/package-manifests/${folder}/${slug}`;
    const packageRoot = path.join(root, packageRootRel);
    const dataBytes = fs.readFileSync(sourcePath);
    fs.mkdirSync(packageRoot, {recursive:true});
    fs.writeFileSync(path.join(packageRoot, 'data.json'), dataBytes);
    const descriptor = {
      id: source.id,
      type: source.type,
      schemaVersion: source.schemaVersion,
      version: source.version,
      name: source.name,
      description: source.description || '',
      status: 'experimental',
      provenance: {
        origin: 'uwe-h5.6-authored-content-library',
        sourceFile: `libraries/${folder}/${file}`,
        transformation: 'h5.6l-catalog-wrapper-v1',
        notes: ['Descriptor wrapper for the canonical authored library record.', 'Experimental registration only; not automatically campaign-selectable.']
      },
      dependencies: source.dependencies || [],
      compatibility: source.compatibility || {notes: []},
      files: [{path:'data.json', role:'content', required:true, sha256:hash(dataBytes)}]
    };
    writeJson(path.join(packageRoot, 'package.json'), descriptor);
    const descriptorRel = `${packageRootRel}/package.json`;
    packages.push({
      id: source.id, descriptor: descriptorRel, version: source.version, type: source.type, status: 'experimental',
      descriptorHash: hash(fs.readFileSync(path.join(packageRoot, 'package.json'))), dataHash: hash(dataBytes), sourcePath: `libraries/${folder}/${file}`
    });
  }
}
packages.sort((a,b)=>a.id.localeCompare(b.id));
const catalog = {catalogVersion:1, generatedFor:'UWE v2.0 Beta 2 / H5.6l experimental content integration', packages:packages.map(({descriptorHash,dataHash,sourcePath,...entry})=>entry)};
const lock = {lockVersion:1, generatedFor:'UWE v2.0 Beta 2 / H5.6l experimental content integration', packages:packages.map(p=>({
  id:p.id, type:p.type, version:p.version, schemaVersion:1, descriptorPath:p.descriptor,
  files:[{path:'data.json',role:'content',sha256:p.dataHash},{path:'package.json',role:'documentation',sha256:p.descriptorHash}]
}))};
writeJson(path.join(root,'manifest/package-catalog.json'),catalog);
writeJson(path.join(root,'manifest/package-lock.json'),lock);
const summary = {
  phase:'H5.6l', authoredPackageCount:packages.length,
  byType:Object.fromEntries([...new Set(packages.map(p=>p.type))].sort().map(type=>[type,packages.filter(p=>p.type===type).length])),
  statusCounts:{experimental:packages.length,active:0,deprecated:0,legacyPreserved:0},
  legacyAdaptedPackagesExcluded:2981,
  legacyMechanizedPackagesRequireReview:1359,
  campaignSelectablePackages:0,
  sourceFiles:packages.map(p=>({id:p.id,path:p.sourcePath,descriptor:p.descriptor,version:p.version,sourceHash:p.dataHash})),
  activationPolicy:{catalogued:'experimental-only',campaignSelectable:false,reason:'Generated baseline definitions remain reviewable and system-neutral. Campaign selection is gated until a campaign/foundation context resolves all campaign-defined parameters and explicit review approval is recorded.'}
};
writeJson(path.join(root,'libraries/migration/h5.6l/CONTENT-INTEGRATION-INDEX.json'),summary);
console.log(`H5.6l catalog generated: ${packages.length} experimental packages; 0 active; 0 campaign-selectable.`);
