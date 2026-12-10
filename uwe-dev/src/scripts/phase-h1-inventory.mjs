import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const sourceFiles = [
  'data/creation-options.js', 'data/presets.js', 'data/presets-extra.js',
  'data/preset-variants.js', 'data/progression-frameworks.js', 'data/cheat-library.js',
  'data/genre-ui-dictionary.js', 'data/style-titles.js', 'data/style-household.js',
  'data/style-watchlist.js', 'data/creation-options.js', 'data/preset-creation-schema.js',
  'data/character-library-migration.js', 'data/legacy-migration-map.js',
  'engine/world-composition.js', 'engine/creation-extension-system.js',
  'engine/progression-system.js', 'engine/character-system.js',
  'engine/world-modifier-library.js', 'engine/background-consequences.js'
];
const runtimeFiles = [
  'data/creation-options.js', 'data/presets.js', 'data/presets-extra.js',
  'data/preset-variants.js', 'data/progression-frameworks.js', 'data/cheat-library.js',
  'engine/world-composition.js', 'engine/creation-extension-system.js'
];
for (const file of sourceFiles) if (!fs.existsSync(path.join(root, file))) throw new Error(`Missing inventory source: ${file}`);
const runtime = runtimeFiles.map(file => fs.readFileSync(path.join(root, file), 'utf8')).join('\n');
const expression = `JSON.stringify({
  legacyPresets:Object.keys(PRESETS),
  foundations:Object.keys(UWE_WORLD_FOUNDATIONS),
  variants:Object.fromEntries(Object.entries(VARIANTS).map(([id,items])=>[id,items.map(item=>item.id)])),
  modifiers:Object.keys(UWE_WORLD_MODIFIERS),
  premises:Object.keys(UWE_STORY_PREMISES),
  progression:Object.keys(UWE_PROGRESSION_FRAMEWORKS),
  narrativeProfiles:Object.keys(UWE_NARRATIVE_PROFILES),
  advantages:Object.keys(UWE_SPECIAL_ADVANTAGES),
  legacyCheats:Object.keys(CHEAT_LIBRARY || {})
})`;
const registries = JSON.parse(vm.runInNewContext(`${runtime}\n${expression}`, { console, cloneDeep: value => JSON.parse(JSON.stringify(value)) }, { timeout: 10000 }));
const allVariants = Object.values(registries.variants).flat();
const uniqueVariants = [...new Set(allVariants)];
const duplicateVariantIds = allVariants.filter((id,index) => allVariants.indexOf(id) !== index);
const sourceInventory = sourceFiles.map(file => ({ file, bytes: fs.statSync(path.join(root,file)).size }));
const report = {
  phase: 'H1.1', generatedAt: new Date().toISOString(),
  sourceFiles: sourceInventory,
  counts: {
    legacyPresets: registries.legacyPresets.length,
    activeFoundations: registries.foundations.length,
    variantRegistrations: allVariants.length,
    uniqueVariantIds: uniqueVariants.length,
    duplicateVariantRegistrations: duplicateVariantIds.length,
    builtInModifiers: registries.modifiers.length,
    storyPremises: registries.premises.length,
    progressionFrameworks: registries.progression.length,
    narrativeProfiles: registries.narrativeProfiles.length,
    specialAdvantages: registries.advantages.length,
    legacyCheatTemplates: registries.legacyCheats.length
  },
  registries,
  findings: [
    'The current runtime uses JavaScript object registries and legacy preset/variant definitions; the new JSON libraries are scaffolding only at this stage.',
    'The 12 active foundation IDs are distinct from the 14 legacy preset IDs.',
    'The variant registry contains 88 registrations and 88 unique variant IDs in this evaluated source set.',
    'The built-in world modifier registry contains 102 entries in this evaluated source set.',
    'Presentation data is currently distributed across legacy preset skins, genre UI dictionary, title/style data, and UI source; asset-level extraction is not yet complete.',
    'This inventory is a source/runtime key inventory, not a field-level migration ledger. H5 must still map every field and asset.'
  ]
};
fs.mkdirSync(path.join(root,'reports'),{recursive:true});
fs.writeFileSync(path.join(root,'reports/PHASE-H1.1-INVENTORY.json'), JSON.stringify(report,null,2)+'\n');
const md = `# Phase H1.1 — Existing Content Inventory\n\nGenerated from the G5 source baseline.\n\n## Registry counts\n\n| Registry | Count |\n|---|---:|\n| Legacy presets | ${report.counts.legacyPresets} |\n| Active foundations | ${report.counts.activeFoundations} |\n| Variant registrations | ${report.counts.variantRegistrations} |\n| Unique variant IDs | ${report.counts.uniqueVariantIds} |\n| Built-in world modifiers | ${report.counts.builtInModifiers} |\n| Story premises | ${report.counts.storyPremises} |\n| Progression frameworks | ${report.counts.progressionFrameworks} |\n| Narrative profiles | ${report.counts.narrativeProfiles} |\n| Special advantages | ${report.counts.specialAdvantages} |\n| Legacy cheat templates | ${report.counts.legacyCheatTemplates} |\n\n## Active foundation IDs\n\n${registries.foundations.map(id=>`- \`${id}\``).join('\n')}\n\n## Legacy preset IDs\n\n${registries.legacyPresets.map(id=>`- \`${id}\``).join('\n')}\n\n## Variants by legacy owner\n\n${Object.entries(registries.variants).map(([id,items])=>`- **${id}** (${items.length}): ${items.join(', ')}`).join('\n')}\n\n## Source files inspected\n\n${sourceInventory.map(item=>`- \`${item.file}\` (${item.bytes.toLocaleString('en-US')} bytes)`).join('\n')}\n\n## Findings and limitations\n\n${report.findings.map(item=>`- ${item}`).join('\n')}\n\n## Migration status\n\nNo legacy content has been migrated or removed by H1.1. This is an inventory snapshot only. Field-level mapping, provenance preservation, presentation asset extraction, and unmapped-field reporting remain H5 acceptance requirements.\n`;
fs.writeFileSync(path.join(root,'reports/PHASE-H1.1-INVENTORY.md'),md);
console.log(JSON.stringify(report.counts,null,2));
