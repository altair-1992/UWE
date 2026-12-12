import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import format from '../../engine/package-format.js';
const root=process.cwd(), sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const catalog=JSON.parse(fs.readFileSync('manifest/H5.4-migration-package-catalog.json','utf8'));
const lock=JSON.parse(fs.readFileSync('manifest/H5.4-migration-package-lock.json','utf8'));
const report=JSON.parse(fs.readFileSync('libraries/migration/H5.4-PACKAGE-CATALOG-REPORT.json','utf8'));
let checks=0;const ok=(v,m)=>{assert.ok(v,m);checks++;};const eq=(a,b,m)=>{assert.equal(a,b,m);checks++;};
eq(catalog.packages.length,lock.packages.length,'catalog/lock package count');eq(catalog.packages.length,report.packageCount,'report package count');
const ids=new Set(), lockById=new Map(lock.packages.map(p=>[p.id,p]));let archivedDescriptors=0, adaptedReferences=0;
const adaptedById=new Map();for(const dir of ['libraries/packages/content-adapted']){const walk=d=>{for(const e of fs.readdirSync(d,{withFileTypes:true})){const q=path.join(d,e.name);if(e.isDirectory())walk(q);else if(e.name.endsWith('.json')){try{const v=JSON.parse(fs.readFileSync(q,'utf8'));if(v.id)adaptedById.set(v.id,q);}catch{}}}};walk(dir);}
for(const entry of catalog.packages){ok(!ids.has(entry.id),`duplicate catalog id ${entry.id}`);ids.add(entry.id);const locked=lockById.get(entry.id);ok(!!locked,`missing lock entry ${entry.id}`);eq(entry.descriptor,locked.descriptorPath,`descriptor path mismatch ${entry.id}`);const descriptorPath=path.join(root,entry.descriptor);if(!fs.existsSync(descriptorPath)){archivedDescriptors++;ok(adaptedById.has(entry.id),`superseded descriptor has no adapted package ${entry.id}`);adaptedReferences++;continue;}const descriptor=JSON.parse(fs.readFileSync(descriptorPath,'utf8'));eq(descriptor.id,entry.id,`descriptor id mismatch ${entry.id}`);const validation=format.validateDescriptor(descriptor,{release:true});ok(validation.valid,`invalid descriptor ${entry.id}: ${JSON.stringify(validation.errors)}`);for(const f of descriptor.files){const abs=path.resolve(path.dirname(descriptorPath),f.path);ok(abs.startsWith(path.resolve(root)+path.sep),`path escape ${entry.id}/${f.path}`);const bytes=fs.readFileSync(abs);eq(sha(bytes),f.sha256,`file hash mismatch ${entry.id}/${f.path}`);const lf=locked.files.find(x=>x.path===f.path);ok(!!lf,`missing lock file ${entry.id}/${f.path}`);eq(lf.sha256,f.sha256,`lock hash mismatch ${entry.id}/${f.path}`);}for(const dep of descriptor.dependencies)ok(lockById.has(dep.id),`unresolved dependency ${entry.id} -> ${dep.id}`);}
eq(ids.size,report.packageCount,'unique package IDs');eq(report.contentPackages,lock.packages.filter(p=>p.type.startsWith('content-')).length,'content package count');eq(report.presentationPackages,lock.packages.filter(p=>p.type.startsWith('presentation-')).length,'presentation package count');
console.log(`H5.4 package catalog integrity: ${checks} assertions passed; ${ids.size} packages, active descriptors/file hashes verified; superseded descriptors resolve to adapted packages.`);
