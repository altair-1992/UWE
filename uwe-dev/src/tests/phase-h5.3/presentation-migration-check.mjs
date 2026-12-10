import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { createRequire } from 'node:module';
import assert from 'node:assert/strict';
const root=path.resolve(path.dirname(new URL(import.meta.url).pathname),'../..');
const require=createRequire(import.meta.url);
const {UWESchemaValidator}=require(path.join(root,'engine/library-registry.js'));
const {UWEPresentationRegistry}=require(path.join(root,'engine/presentation-registry.js'));
const read=p=>JSON.parse(fs.readFileSync(p,'utf8'));
const pkgRoot=path.join(root,'libraries/presentation/packages');
const schemaRoot=path.join(root,'schemas/presentation');
const schemaIndex=read(path.join(schemaRoot,'schema-index.json'));
const schemas={}; for(const f of fs.readdirSync(schemaRoot).filter(x=>x.endsWith('.schema.json'))) schemas[f]=read(path.join(schemaRoot,f));
const validator=new UWESchemaValidator(schemas);
const registry=new UWEPresentationRegistry({schemaIndex,validator,requireSchema:true});
const manifest=read(path.join(root,'libraries/migration/H5.3-PRESENTATION-PACKAGE-MANIFEST.json'));
const ledger=read(path.join(root,'libraries/migration/H5.3-PRESENTATION-FIELD-LEDGER.json'));
const files=manifest.manifest.map(x=>path.join(root,x.path));
assert.equal(files.length,225,'expected all generated packages including H5.6a archival subset');
const packages=files.map(read);
assert.equal(new Set(packages.map(x=>x.id)).size,packages.length,'package IDs unique');
for(const p of packages){const result=registry.validate(p);assert.equal(result.valid,true,`${p.id}: ${JSON.stringify(result.errors)}`);}
registry.registerMany(packages);
assert.equal(registry.list().length,225);
const themes=registry.list('theme'); assert.equal(themes.length,14); // 13 themes plus global base theme
assert.equal(Object.keys(registry.get('theme.base-default').definition.tokens.colors).length,9);
const overlays=registry.list('presentation-overlay');
assert.equal(overlays.filter(x=>x.type==='presentation-overlay'&&x.id.startsWith('theme-css.')).length,12);
const accent=registry.get('presentation.genre-accents').definition.genreAccents;
assert.equal(Object.keys(accent).length,21); assert.equal(Object.values(accent).filter(x=>x.dark&&x.light).length,21);
assert.equal(registry.get('presentation.narrative-text-styles').definition.textStyles.length,9);
const genreCss=registry.get('presentation.genre-css-conventions').definition; assert.equal(genreCss.rules.length,62); assert.equal(genreCss.nonAccentRuleCount,18);
const genreUi=registry.list('presentation-overlay').filter(x=>x.id.startsWith('genre-ui.'));
assert.equal(genreUi.length,26);
const nav=registry.list('navigation'); assert.equal(nav.length,26);
const terms=registry.list('terminology'); assert.equal(terms.length,26);
const status=registry.list('status-display'); assert.equal(status.length,26);
const variantSkins=registry.list('presentation-overlay').filter(x=>x.id.startsWith('variant-skin.'));
assert.equal(variantSkins.length,88);
const badges=registry.get('assets.legacy-badges').definition.badges; assert.equal(Object.keys(badges).length,114);
const icons=registry.get('assets.legacy-icons').definition.icons; assert.equal(Object.keys(icons).length,790);
const emblems=registry.get('assets.legacy-emblems-complete').definition.emblems; assert.equal(Object.keys(emblems).length,26);
assert.equal(ledger.length,6377);
const genreOnly=registry.get('assets.legacy-emblems');assert.ok(genreOnly);assert.equal(manifest.manifest.find(x=>x.id==='assets.legacy-emblems').duplicateOf,'assets.legacy-emblems-complete');
const hash=x=>crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex');
for(const item of manifest.manifest){const p=read(path.join(root,item.path));assert.equal(hash(p),item.packageHash,`hash mismatch ${item.id}`);}
// Every original genre profile and variant skin is preserved as an exact deep copy in its package payload.
for(const f of fs.readdirSync(path.join(root,'libraries/legacy-snapshots/presentation/genre-ui')).filter(x=>x.endsWith('.json'))){const s=read(path.join(root,'libraries/legacy-snapshots/presentation/genre-ui',f));const p=registry.get(`genre-ui.${s.legacyId.replace(/[^a-z0-9]+/gi,'.').toLowerCase()}`);assert.deepEqual(p.definition.legacyPayload,s.payload);}
for(const f of fs.readdirSync(path.join(root,'libraries/legacy-snapshots/variants')).filter(x=>x.endsWith('.json'))){const s=read(path.join(root,'libraries/legacy-snapshots/variants',f));const id=s.payload.id||s.legacyId;const key=id.toLowerCase().replace(/[^a-z0-9]+/g,'.');const p=registry.get(`variant-skin.${key}`);assert.deepEqual(p.definition.skin,s.payload.skin||{});}
console.log(`H5.3 PASS: ${packages.length} packages schema-valid and registered; ${ledger.length} source field ledger entries; 26 genre profiles; 88 variant skins; 114 badges; 790 icons.`);
