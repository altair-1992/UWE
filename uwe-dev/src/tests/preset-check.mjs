import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const context = vm.createContext({ console, clone: value => structuredClone(value) });
const files = [
  'data/creation-options.js',
  'data/preset-creation-schema.js',
  'data/presets.js',
  'data/presets-extra.js',
  'data/preset-variants.js',
  'data/genre-ui-dictionary.js'
];
for (const file of files) {
  vm.runInContext(fs.readFileSync(path.join(root, file), 'utf8'), context, { filename: file });
}

const audit = vm.runInContext(`(() => {
  const presetIds = Object.keys(PRESETS);
  const dictionaryIds = Object.keys(GENRE_UI_DICTIONARY);
  const missingDictionary = presetIds.filter(id => id !== 'blank' && !dictionaryIds.includes(id));
  const duplicateIds = [];
  const invalid = [];
  let variantCount = 0;
  for (const [mainId, variants] of Object.entries(VARIANTS)) {
    const seen = new Set();
    for (const variant of variants) {
      variantCount++;
      if (seen.has(variant.id)) duplicateIds.push(mainId + ':' + variant.id);
      seen.add(variant.id);
      if (!variant.id || !variant.name || !variant.mainId) invalid.push(mainId + ': missing identity');
      for (const field of ['canon', 'rules', 'tropes']) {
        const overlay = variant.lore?.[field];
        if (overlay && (!Array.isArray(overlay.items) || !['replace','append','prepend',null].includes(overlay.mode ?? 'replace')))
          invalid.push(mainId + ':' + variant.id + ': invalid lore.' + field);
      }
      for (const section of ['gear','factions','hooks','ambitions','temperaments','cheatTypes','extras']) {
        const overlay = variant.creation?.[section];
        if (overlay != null && !Array.isArray(overlay) && !Array.isArray(overlay.items))
          invalid.push(mainId + ':' + variant.id + ': invalid creation.' + section);
      }
    }
  }
  return { presetIds, missingDictionary, duplicateIds, invalid, variantCount, parentCount: Object.keys(VARIANTS).length };
})()`, context);

assert.deepEqual(Array.from(audit.missingDictionary), []);
assert.deepEqual(Array.from(audit.duplicateIds), []);
assert.deepEqual(Array.from(audit.invalid), []);

const variantResults = vm.runInContext(`(() => {
  const out = [];
  for (const [mainId, variants] of Object.entries(VARIANTS)) {
    const base = PRESETS[mainId];
    if (!base) continue; // cross-list registry entries are checked through their owning variant below.
    for (const variant of variants) {
      const merged = resolveVariantPreset(cloneDeep(base), variant.id);
      if (!merged || merged.id !== mainId + '__' + variant.id || merged.uiBase !== mainId)
        throw new Error('Variant identity/UI base mismatch: ' + mainId + '/' + variant.id);
      if (!merged.creation || typeof merged.creation !== 'object')
        throw new Error('Creation schema missing after merge: ' + mainId + '/' + variant.id);
      if (!merged.creationPool || typeof merged.creationPool !== 'object')
        throw new Error('Creation pool missing after merge: ' + mainId + '/' + variant.id);
      out.push(mainId + '/' + variant.id);
    }
  }
  return out;
})()`, context);
assert.ok(variantResults.length >= 80, `Expected broad variant coverage, got ${variantResults.length}`);

const hookResult = vm.runInContext(`(() => {
  let calls = 0;
  registerVariantStyleHook('post_apocalyptic', (merged, variant) => {
    calls++;
    merged.__hookProbe = variant.id;
  });
  const variant = getVariants('post_apocalyptic')[0];
  const merged = applyVariant(cloneDeep(PRESETS.post_apocalyptic), variant);
  return { calls, probe: merged.__hookProbe, expected: variant.id };
})()`, context);
assert.equal(hookResult.calls, 1, 'Base-preset style hook should run exactly once for a merged variant');
assert.equal(hookResult.probe, hookResult.expected);

const main = fs.readFileSync(path.join(root, 'main.js'), 'utf8');
const lifecycle = fs.readFileSync(path.join(root, 'app/lifecycle.js'), 'utf8');
assert.ok(main.includes("w?.variant?.mainId || String(w?.id || 'blank').split('__')[0]"), 'Legacy merged variant UI lookup should resolve its base preset');
assert.ok(lifecycle.includes("w?.variant?.mainId || String(w?.id || 'blank').split('__')[0]"), 'Legacy merged variant accent lookup should resolve its base preset');

console.log(`PASS ${audit.presetIds.length} main preset UI mappings (blank uses generic fallback)`);
console.log(`PASS ${variantResults.length} variant merges preserve base identity, creation schema and pool`);
console.log(`PASS ${audit.variantCount} registry entries have valid identities and no duplicate IDs`);
console.log('PASS variant style hooks resolve by base preset and run once');
console.log('PASS legacy merged variant saves retain genre UI and accent identity');
