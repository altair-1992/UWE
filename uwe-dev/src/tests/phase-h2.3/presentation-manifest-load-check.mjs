import assert from 'node:assert/strict'; import fs from 'node:fs'; import path from 'node:path'; import {createRequire} from 'node:module';
const require=createRequire(import.meta.url); const root=path.resolve(path.dirname(new URL(import.meta.url).pathname),'../..');
const {UWESchemaValidator}=require('../../engine/library-registry.js'); const {UWEPresentationRegistry}=require('../../engine/presentation-registry.js');
const catalog={}; for(const f of fs.readdirSync(path.join(root,'schemas/presentation')).filter(x=>x.endsWith('.schema.json'))) catalog[f]=JSON.parse(fs.readFileSync(path.join(root,'schemas/presentation',f),'utf8'));
const schemaIndex=JSON.parse(fs.readFileSync(path.join(root,'schemas/presentation/schema-index.json'),'utf8'));
const manifest=JSON.parse(fs.readFileSync(path.join(root,'manifest/library-index.json'),'utf8'));
const result=await UWEPresentationRegistry.fromManifest(manifest,async rel=>fs.readFileSync(path.resolve(root,'manifest',rel),'utf8'),{validator:new UWESchemaValidator(catalog),schemaIndex,requireSchema:true});
assert.equal(result.count,14); assert.equal(result.registry.list('theme').length,13); assert.ok(result.registry.has('legacy.genre-accent-overrides')); assert.equal(result.registry.audit().valid,true);
console.log('PASS manifest-driven JSON library discovery: 14 packages');
