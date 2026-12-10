import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
const root = new URL('../', import.meta.url);
const read = p => fs.readFileSync(new URL(p, root), 'utf8');
const context = { console };
vm.createContext(context);
for (const file of ['data/creation-options.js','data/presets.js','data/preset-creation-schema.js','data/preset-variants.js','data/legacy-migration-map.js']) vm.runInContext(read(file), context, { filename:file });
const actual = vm.runInContext('({presets:Object.keys(PRESETS), variants:Object.entries(VARIANTS).flatMap(([owner,items])=>items.map(v=>owner+"::"+v.id)), map:UWE_LEGACY_MIGRATION_MAP})', context);
assert.equal(actual.map.presets.length, actual.presets.length, 'every legacy preset must have a ledger entry');
assert.equal(actual.map.variants.length, actual.variants.length, 'every registered legacy variant must have a ledger entry');
const presetIds = new Set(actual.map.presets.map(x=>x.legacyPresetId));
for (const id of actual.presets) assert.ok(presetIds.has(id), `missing preset mapping ${id}`);
const variantIds = new Set(actual.map.variants.map(x=>x.legacyPresetId+'::'+x.legacyVariantId));
for (const id of actual.variants) assert.ok(variantIds.has(id), `missing variant mapping ${id}`);
for (const entry of actual.map.presets) {
  assert.ok(entry.foundationId, `${entry.legacyPresetId} has no proposed foundation or holding target`);
  assert.ok(entry.inventory && Number.isInteger(entry.inventory.attributes), `${entry.legacyPresetId} inventory missing`);
}
for (const entry of actual.map.variants) {
  assert.ok(entry.destinationTypes.length, `${entry.legacyVariantId} has no destination classification`);
  assert.equal(entry.preserveLegacyDefinition, true, `${entry.legacyVariantId} must retain its source definition`);
  assert.ok(entry.contentFields.includes('lore') && entry.contentFields.includes('pool') && entry.contentFields.includes('origins'), `${entry.legacyVariantId} field accounting incomplete`);
}
console.log(`Legacy migration ledger passed: ${actual.presets.length} presets and ${actual.variants.length} registered variants accounted for.`);
