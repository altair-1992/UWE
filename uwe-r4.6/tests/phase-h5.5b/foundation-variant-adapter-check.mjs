import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const { UWELibraryRegistry, UWESchemaValidator } = require('../../engine/library-registry.js');
const { composePackages } = require('../../engine/package-composer.js');
const index = JSON.parse(fs.readFileSync(path.join(root, 'schemas/schema-index.json'), 'utf8'));
const schemas = {};
for (const file of ['content-package.schema.json', 'common-definitions.schema.json', 'cross-reference.schema.json']) schemas[file] = JSON.parse(fs.readFileSync(path.join(root, 'schemas', file), 'utf8'));
for (const entry of Object.values(index.categories)) {
  const schema = JSON.parse(fs.readFileSync(path.join(root, 'schemas', entry.schema), 'utf8'));
  schemas[entry.schema] = schema;
  schemas[path.basename(entry.schema)] = schema;
}
const registry = new UWELibraryRegistry({ validator: new UWESchemaValidator(schemas), schemaIndex: index });
const hash = value => crypto.createHash('sha256').update(JSON.stringify(value)).digest('hex');
const load = dir => fs.readdirSync(path.join(root, 'libraries/packages/content-adapted', dir)).filter(x => x.endsWith('.json')).sort().map(file => JSON.parse(fs.readFileSync(path.join(root, 'libraries/packages/content-adapted', dir, file), 'utf8')));
const foundations = load('foundations');
const variants = load('variants').filter(pkg => !pkg.extensions?.adapter?.h5_6a);
assert.equal(foundations.length, 12);
assert.equal(variants.length, 55);
const ids = new Set();
for (const pkg of [...foundations, ...variants]) {
  assert.ok(!ids.has(pkg.id), `unique canonical ID ${pkg.id}`); ids.add(pkg.id);
  const result = registry.validatePackage(pkg, { requireSchema: true });
  assert.equal(result.valid, true, `${pkg.id}: ${JSON.stringify(result.errors)}`);
  assert.equal(pkg.extensions.sourceHash, hash(pkg.extensions.migrationRecord), `${pkg.id} migration source hash`);
  assert.equal(pkg.extensions.sourceHash, hash(JSON.parse(fs.readFileSync(path.join(root, pkg.provenance.sourceFile), 'utf8'))), `${pkg.id} source file hash`);
}
for (const pkg of foundations) registry.register(pkg, { requireSchema: true });
for (const pkg of variants) registry.register(pkg, { requireSchema: true });
assert.equal(registry.packages.size, 67);
assert.equal(registry.validateDependencies().valid, true, 'adapted foundation/variant dependencies resolve');
assert.equal(registry.validateReferences().valid, true, 'adapted packages contain no unresolved explicit references');
for (const variant of variants) {
  const parentId = variant.contributions.parentFoundations[0];
  assert.ok(registry.has(parentId), `${variant.id} parent foundation resolves`);
  assert.deepEqual(variant.compatibility.foundations, [parentId]);
  assert.ok(Object.keys(variant.contributions.content).length >= 1, `${variant.id} contributes to one or more registries`);
}
// A variant with an absent parent must fail the dependency audit and never be activated.
const invalid = structuredClone(variants[0]);
invalid.id = 'content.variants.invalid-parent-fixture';
invalid.contributions.parentFoundations = ['content.foundations.missing'];
invalid.dependencies = [{ id: 'content.foundations.missing', reason: 'fixture' }];
invalid.compatibility.foundations = ['content.foundations.missing'];
const isolated = new UWELibraryRegistry({ validator: new UWESchemaValidator(schemas), schemaIndex: index });
for (const pkg of foundations) isolated.register(pkg, { requireSchema: true });
isolated.register(invalid, { requireSchema: true });
assert.equal(isolated.validateDependencies().valid, false, 'missing parent dependency is detected');
// Deterministic multi-layer composition; all variants are namespaced by package ID to avoid accidental key collisions.
const layers = variants.map(pkg => ({ layerType: 'variant', sourceId: pkg.id, definition: { variants: { [pkg.id]: pkg.contributions } } }));
const composedA = composePackages(layers, { conflictPolicy: 'reject' });
const composedB = composePackages([...layers].reverse(), { conflictPolicy: 'reject' });
assert.equal(composedA.valid, true);
assert.deepEqual(composedA.value, composedB.value);
assert.equal(Object.keys(composedA.value.variants).length, variants.length);
const report = JSON.parse(fs.readFileSync(path.join(root, 'libraries/migration/h5.5b/FOUNDATION-VARIANT-ADAPTER-REPORT.json'), 'utf8'));
assert.equal(report.foundations.adapted, 12);
assert.equal(report.variants.adapted, 55);
assert.equal(report.variants.preservationOnly, 33);
assert.equal(report.totalSourceRecords, 100);
assert.equal(report.records.length, 100, 'every foundation and variant source record is accounted for');
const preservationOnly = report.records.filter(x => x.collection === 'variants' && x.status === 'preservation-only');
assert.equal(preservationOnly.length, 33);
for (const record of preservationOnly) {
  const original = JSON.parse(fs.readFileSync(path.join(root, 'libraries/content/variants', record.file), 'utf8'));
  assert.equal(record.sourceHash, hash(original), `${record.file} preservation-only source hash`);
}
assert.deepEqual(Object.fromEntries(Object.entries(report.parentResolution).filter(([, v]) => v.status !== 'resolved').map(([k, v]) => [k, v.count])), { isekai: 11, shounen: 6, medieval: 12, time_timelines: 4 });
const aliases = JSON.parse(fs.readFileSync(path.join(root, 'libraries/migration/h5.5b/FOUNDATION-ALIASES.json'), 'utf8'));
assert.deepEqual(aliases.ambiguous.medieval, ['content.foundations.high_fantasy', 'content.foundations.low_fantasy']);
assert.equal(aliases.policy.includes('not auto-selected'), true);
console.log('H5.5b foundation/variant adapters: PASS — 67 strict schema validations, source hashes and full source records preserved, parent links resolved, invalid parent detected, deterministic multi-registry composition verified; 33 historical preservation-only records are now reconciled by H5.6a.');
