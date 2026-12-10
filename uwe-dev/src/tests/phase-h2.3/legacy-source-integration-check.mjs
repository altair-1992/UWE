import assert from 'node:assert/strict'; import fs from 'node:fs'; import path from 'node:path'; import vm from 'node:vm'; import {createRequire} from 'node:module';
const require=createRequire(import.meta.url); const root=path.resolve(path.dirname(new URL(import.meta.url).pathname),'../..');
const context={clone:v=>JSON.parse(JSON.stringify(v))}; vm.createContext(context);
for(const file of ['data/genre-ui-dictionary.js','data/preset-variants.js','ui/story-text.js']) {
 const assign=file.includes('genre-ui-dictionary')?'globalThis.__dictionary=GENRE_UI_DICTIONARY;':file.includes('preset-variants')?'globalThis.__variants=VARIANTS;':'globalThis.__styles=TEXT_STYLES;globalThis.__moreThemes=MORE_THEMES;';
 vm.runInContext(fs.readFileSync(path.join(root,file),'utf8')+'\n'+assign,context);
}
vm.runInContext(fs.readFileSync(path.join(root,'data/presentation-builtins.js'),'utf8')+'\nglobalThis.__themes=UWE_BUILTIN_PRESENTATION_PACKAGES;globalThis.__schemaIndex=UWE_PRESENTATION_SCHEMA_INDEX;globalThis.__schemaCatalog=UWE_PRESENTATION_SCHEMA_CATALOG;',context);
const {UWESchemaValidator}=require('../../engine/library-registry.js'); const {UWEPresentationRegistry}=require('../../engine/presentation-registry.js'); const {createRuntimeBridge}=require('../../engine/legacy-presentation-adapter.js');
const registry=new UWEPresentationRegistry({validator:new UWESchemaValidator(context.__schemaCatalog),schemaIndex:context.__schemaIndex,requireSchema:true});
const bridge=createRuntimeBridge({registry,themes:context.__themes,uiDictionary:context.__dictionary,variants:context.__variants,textStyles:context.__styles,genreAccentPackage:JSON.parse(fs.readFileSync(path.join(root,'presentation/overlays/legacy-genre-accents.json'),'utf8'))});
assert.equal(Object.keys(context.__dictionary).length,26); assert.equal(bridge.counts.uiProfiles,26); assert.equal(bridge.counts.navigation,26); assert.equal(bridge.counts.terminology,26); assert.equal(bridge.counts.statusDisplays,26);
assert.equal(new Set(Object.values(context.__variants).flat().map(v=>v.id)).size,88); assert.equal(context.__styles.length,9); assert.equal(context.__moreThemes.length,8);
const badges=registry.get('legacy.variant-badges'); assert.equal(badges.provenance.legacyIds.length,88); assert.equal(Object.keys(badges.definition.badges).length,114);
assert.equal(Object.keys(registry.get('legacy.genre-emblems').definition.emblems).length,26);
const cultNav=registry.get('legacy.navigation.cultivation'); assert.ok(cultNav.definition.menus.status?.length>0); assert.ok(cultNav.definition.menus.atlas?.length>0);
assert.ok(registry.get('legacy.terminology.cultivation').definition.terms['tab.status.overview']);
assert.equal(Object.keys(registry.get('legacy.genre-accent-overrides').definition.genreAccents).length,21);
assert.equal(bridge.readOnly,true); assert.equal(bridge.migrationComplete,false); assert.equal(bridge.audit.valid,true); assert.equal(bridge.audit.packageCount,121);
console.log('PASS actual legacy source integration: 26 UI profiles, navigation/terminology/status sets, 88 variants, 26 emblems, 21 accent profiles, 13 themes, 9 text styles; 121 valid read-only packages');
