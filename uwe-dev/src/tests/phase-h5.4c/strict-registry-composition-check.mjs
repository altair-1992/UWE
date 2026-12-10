import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const { UWELibraryRegistry, UWESchemaValidator } = require('../../engine/library-registry.js');
const { composePackages } = require('../../engine/package-composer.js');
const schemaIndex = JSON.parse(fs.readFileSync(path.join(root, 'schemas/schema-index.json'), 'utf8'));
const schemas = {};
for (const file of ['content-package.schema.json', 'common-definitions.schema.json', 'cross-reference.schema.json']) schemas[file] = JSON.parse(fs.readFileSync(path.join(root, 'schemas', file), 'utf8'));
for (const entry of Object.values(schemaIndex.categories)) {
  const file = entry.schema;
  const schema = JSON.parse(fs.readFileSync(path.join(root, 'schemas', file), 'utf8'));
  schemas[file] = schema;
  schemas[path.basename(file)] = schema;
}
const validator = new UWESchemaValidator(schemas);
const registry = new UWELibraryRegistry({ validator, schemaIndex });
const dir = path.join(root, 'libraries/packages/content-adapted/modifiers');
const files = fs.readdirSync(dir).filter(file => file.endsWith('.json')).sort();
assert.equal(files.length, 102, 'expected the complete adapted modifier set');
const packages = files.map(file => JSON.parse(fs.readFileSync(path.join(dir, file), 'utf8')));
let schemaAssertions = 0;
for (const pkg of packages) {
  const result = registry.validatePackage(pkg, { requireSchema: true });
  assert.equal(result.valid, true, `${pkg.id} must pass its actual category schema: ${JSON.stringify(result.errors)}`);
  schemaAssertions++;
}
// A strict invalid package must be rejected before registration.
const invalid = structuredClone(packages[0]);
invalid.id = 'content.modifiers.invalid-fixture';
invalid.contributions.modifier.scope = 'not-a-valid-scope';
assert.equal(registry.validatePackage(invalid, { requireSchema: true }).valid, false);
let invalidRejected = false;
try { registry.register(invalid, { requireSchema: true }); } catch { invalidRejected = true; }
assert.equal(invalidRejected, true);
assert.equal(registry.has(invalid.id), false, 'invalid package must not enter registry');
// Register the complete validated set in an isolated registry.
for (const pkg of packages) registry.register(pkg, { requireSchema: true });
assert.equal(registry.packages.size, packages.length);
assert.equal(registry.validateDependencies().valid, true, 'all required dependencies in this adapted set resolve');
assert.equal(registry.validateReferences().valid, true, 'no explicit unresolved package references are activated');
assert.equal(registry.get('modifiers:academy').id, 'content.modifiers.academy', 'collection-scoped legacy alias resolves to canonical package');
// Deterministic composition: each modifier contributes under its canonical package ID.
const layers = packages.map(pkg => ({
  layerType: 'modifier', sourceId: pkg.id,
  definition: { modifiers: { [pkg.id]: pkg.contributions.modifier } }
}));
const composedA = composePackages(layers, { conflictPolicy: 'reject' });
const composedB = composePackages([...layers].reverse(), { conflictPolicy: 'reject' });
assert.equal(composedA.valid, true, 'all modifier packages compose without conflicts');
assert.deepEqual(composedA.value, composedB.value, 'composition is independent of input order');
assert.equal(Object.keys(composedA.value.modifiers).length, packages.length);
// Conflict behavior remains explicit and explainable.
const conflict = composePackages([
  { layerType: 'foundation', sourceId: 'foundation.a', definition: { world: { model: 'plane' } } },
  { layerType: 'variant', sourceId: 'variant.b', definition: { world: { model: 'sphere' } } }
], { conflictPolicy: 'reject' });
assert.equal(conflict.valid, false, 'unresolved cross-layer field collision must reject strict composition');
assert.ok(conflict.diagnostics.some(item => item.code === 'FIELD_COLLISION'));
console.log(`H5.4c strict registry/composition: PASS — ${schemaAssertions} schema validations, ${packages.length} registrations, dependency/reference audit clean, deterministic composition and conflict rejection verified.`);
