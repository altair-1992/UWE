import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../..');
const libApi = require(path.join(root, 'engine/library-registry.js'));
const presApi = require(path.join(root, 'engine/presentation-registry.js'));
const builtinsContext = { globalThis: null }; builtinsContext.globalThis = builtinsContext;
vm.runInNewContext(fs.readFileSync(path.join(root, 'data/presentation-builtins.js'), 'utf8') + '\nglobalThis.__packages=UWE_BUILTIN_PRESENTATION_PACKAGES;globalThis.__index=UWE_PRESENTATION_SCHEMA_INDEX;globalThis.__catalog=UWE_PRESENTATION_SCHEMA_CATALOG;', builtinsContext);
const validator = new libApi.UWESchemaValidator(builtinsContext.__catalog);
const registry = new presApi.UWEPresentationRegistry({ validator, schemaIndex: builtinsContext.__index, requireSchema: true });
let checks = 0;
const test = (name, fn) => { fn(); checks++; console.log(`PASS ${name}`); };
test('all 13 extracted theme packages validate and register', () => {
  assert.equal(builtinsContext.__packages.length, 13);
  registry.registerMany(builtinsContext.__packages);
  assert.equal(registry.list('theme').length, 13);
});
test('theme lookup, alias lookup and search work', () => {
  assert.equal(registry.get('theme.midnight-blue').name, 'Midnight Blue');
  assert.equal(registry.get('midnight-blue').id, 'theme.midnight-blue');
  assert.equal(registry.search({ text: 'parchment' }).length, 1);
});
test('duplicate package IDs are rejected', () => {
  assert.throws(() => registry.register(builtinsContext.__packages[0]), e => e.code === 'DUPLICATE_ID');
});
test('invalid category package is rejected by category schema', () => {
  const bad = { id:'theme.bad',type:'theme',schemaVersion:1,version:'1',name:'Bad',provenance:{origin:'test'},definition:{} };
  assert.throws(() => registry.register(bad), e => e.code === 'PACKAGE_INVALID');
});
test('registered package is defensively copied', () => {
  const got = registry.get('theme.dark'); got.name = 'Mutated';
  assert.equal(registry.get('theme.dark').name, 'Emerald Dark (Default)');
});
test('batch registration is atomic when staged legacy aliases collide', () => {
  const isolated = new presApi.UWEPresentationRegistry();
  const make = id => ({ id, type:'presentation-overlay', schemaVersion:1, version:'1.0.0', name:id, provenance:{origin:'test',legacyIds:['same-alias']}, definition:{layers:[]} });
  assert.throws(() => isolated.registerMany([make('overlay.one'),make('overlay.two')]), e => e.code === 'DUPLICATE_ALIAS');
  assert.equal(isolated.list().length,0);
});
test('dependency and unresolved asset references produce diagnostics', () => {
  const isolated = new presApi.UWEPresentationRegistry();
  isolated.register({id:'navigation.test',type:'navigation',schemaVersion:1,version:'1.0.0',name:'Test nav',provenance:{origin:'test'},dependencies:['presentation.missing'],definition:{menus:{primary:[{id:'story',labelKey:'nav.story',order:0,icon:{assetId:'icon.missing',role:'navigation'}}]}}});
  const audit = isolated.audit();
  assert.equal(audit.valid,false);
  assert.equal(audit.dependencies.issues[0].dependencyId,'presentation.missing');
  assert.equal(audit.assets.issues[0].assetId,'icon.missing');
});
console.log(`RESULT ${checks}/${checks} registry checks passed`);
