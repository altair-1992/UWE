import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = f => fs.readFileSync(path.join(root, f), 'utf8');
const main = read('main.js');
const wizard = main.split('function renderWizard() {')[1].split('function trackSubtabScroll')[0];
const checks = [
  ['foundation stage renders the canonical foundation picker and universal settings', /foundation:\s*\(\)\s*=>\s*\{[\s\S]*?renderWorldFoundationPicker\(draft\)[\s\S]*?renderUniversalSettingsCard/.test(wizard)],
  ['foundation picker uses semantic registry and accessible pressed state', main.includes('Object.values(UWE_WORLD_FOUNDATIONS)') && main.includes("'aria-pressed':active?'true':'false'") && main.includes('foundationSearch') && main.includes('foundationCategory') && main.includes('foundationSort')],
  ['modifier selector has its own stage and uses the shared draft', /modifiers:\s*\(\)\s*=>\s*\{[\s\S]*?renderWorldModifierPicker\(draft\)/.test(wizard) && main.includes('draft.worldComposition = { ...composition, modifiers:[...next] }')],
  ['modifier selection updates the shared draft without replacing it', main.includes('transitionCreationDraft(draft, previousPreset, nextPreset, variantId)') && main.includes('worldFoundationId = foundationId')],
  ['legacy selector remains available as a compatibility source', main.includes('Legacy preset source (compatibility)')],
  ['legacy preset and variant changes refresh canonical foundation identity', main.includes('worldFoundationId = foundationIdForWorld(nextPreset, S._setupDraft)') && main.includes('worldFoundationId = foundationIdForWorld(merged, S._setupDraft)')]
];
let failed = false;
for (const [label, ok] of checks) { console.log(`${ok?'PASS':'FAIL'} ${label}`); if (!ok) failed = true; }
const context = { console, Math, Object, Array, Set, Map, String, Number, Boolean, JSON };
vm.createContext(context);
for (const f of ['data/creation-options.js','data/presets.js','data/presets-extra.js','data/preset-variants.js','engine/world-composition.js']) {
  if (f.endsWith('preset-variants.js')) context.registerVariants = (baseId, rows) => { context.__variants ||= {}; context.__variants[baseId] = [...(context.__variants[baseId] || []), ...rows]; };
  vm.runInContext(read(f), context, { filename:f });
}
const foundations = vm.runInContext('Object.values(UWE_WORLD_FOUNDATIONS).map(f=>({id:f.id,legacyPresetId:f.legacyPresetId,legacyVariantId:f.legacyVariantId||null}))', context);
const missing = vm.runInContext(`(${JSON.stringify(foundations)}).filter(f => !PRESETS[f.legacyPresetId])`, context);
const hf = foundations.find(f => f.id === 'high_fantasy');
const hfVariant = vm.runInContext(`(VARIANTS[${JSON.stringify(hf?.legacyPresetId)}] || []).find(v => v.id === ${JSON.stringify(hf?.legacyVariantId)})`, context);
const mappingOk = foundations.length === 12 && missing.length === 0 && !!hfVariant;
console.log(`${mappingOk?'PASS':'FAIL'} all 12 foundations resolve to existing legacy sources${missing.length ? ` (missing: ${missing.map(x=>x.id+':'+x.legacyPresetId).join(', ')})` : ''}; High Fantasy variant resolves independently`);
if (!mappingOk) failed = true;
if (failed) process.exit(1);
