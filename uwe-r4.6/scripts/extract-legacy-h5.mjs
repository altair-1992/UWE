import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import crypto from 'node:crypto';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const snapshotRoot = path.join(root, 'libraries/legacy-snapshots');
const context = {
  console, JSON, Math, Date, Set, Map, Object, Array, String, Number, RegExp, Error, URL,
  clone: value => value === undefined ? undefined : JSON.parse(JSON.stringify(value)),
  PRESET_CREATION_EXTRAS: {},
  localStorage: { getItem: () => null, setItem: () => {} }
};
vm.createContext(context);
const sources = [
  'data/presets.js', 'data/presets-extra.js', 'data/preset-variants.js',
  'engine/world-composition.js', 'data/progression-frameworks.js',
  'data/genre-ui-dictionary.js', 'data/cheat-library.js',
  'engine/creation-extension-system.js', 'data/presentation-builtins.js'
];
for (const file of sources) vm.runInContext(fs.readFileSync(path.join(root, file), 'utf8'), context, { filename: file, timeout: 20000 });
const extract = expression => JSON.parse(vm.runInContext(`JSON.stringify(${expression})`, context));
const write = (relative, value) => {
  const target = path.join(snapshotRoot, relative);
  fs.mkdirSync(path.dirname(target), { recursive: true });
  const serialized = JSON.stringify(value, null, 2) + '\n';
  fs.writeFileSync(target, serialized);
  return { path: path.relative(root, target).replace(/\\/g, '/'), sha256: crypto.createHash('sha256').update(serialized).digest('hex'), bytes: Buffer.byteLength(serialized) };
};
const presets = extract('PRESETS');
const foundations = extract('UWE_WORLD_FOUNDATIONS');
const modifiers = extract('UWE_WORLD_MODIFIERS');
const premises = extract('UWE_STORY_PREMISES');
const progression = extract('UWE_LEGACY_PROGRESSION_DEFINITIONS');
const narrative = extract('UWE_NARRATIVE_PROFILES');
const advantages = extract('UWE_SPECIAL_ADVANTAGES');
const cheats = extract('CHEAT_LIBRARY');
const genreUi = extract('GENRE_UI_DICTIONARY');
const variantsByOwner = extract('VARIANTS');
const themes = extract('UWE_BUILTIN_PRESENTATION_PACKAGES');

const ownersByVariant = {};
for (const [owner, list] of Object.entries(variantsByOwner)) for (const item of list || []) {
  if (!item?.id) continue;
  ownersByVariant[item.id] ||= [];
  if (!ownersByVariant[item.id].includes(owner)) ownersByVariant[item.id].push(owner);
}
const variants = {};
for (const list of Object.values(variantsByOwner)) for (const item of list || []) if (item?.id && !variants[item.id]) variants[item.id] = item;

const files = [];
const addCollection = (collection, folder, category, sourceFile, extras = {}) => {
  for (const [id, value] of Object.entries(collection || {}).sort(([a],[b]) => a.localeCompare(b))) {
    const record = { legacyId: id, category, sourceFile, owners: extras.owners?.[id] || [], payload: value };
    files.push(write(`${folder}/${id}.json`, record));
  }
};
addCollection(foundations, 'foundations', 'active-foundation', 'engine/world-composition.js');
addCollection(presets, 'legacy-presets', 'legacy-preset', 'data/presets.js');
addCollection(variants, 'variants', 'legacy-variant', 'data/preset-variants.js', { owners: ownersByVariant });
addCollection(modifiers, 'modifiers', 'world-modifier', 'engine/world-composition.js');
addCollection(premises, 'story-premises', 'story-premise', 'engine/world-composition.js');
addCollection(progression, 'progression', 'legacy-progression-framework', 'data/progression-frameworks.js');
addCollection(narrative, 'narrative', 'narrative-profile', 'engine/creation-extension-system.js');
addCollection(advantages, 'advantages', 'special-advantage', 'engine/creation-extension-system.js');
addCollection(cheats, 'cheats', 'legacy-cheat-template', 'data/cheat-library.js');
addCollection(genreUi, 'presentation/genre-ui', 'genre-presentation-profile', 'data/genre-ui-dictionary.js');
for (const theme of themes) files.push(write(`presentation/themes/${theme.id.replace(/^theme\./,'')}.json`, { legacyId: theme.id, category: 'theme', sourceFile: 'data/presentation-builtins.js', owners: [], payload: theme }));

const all = [
  ['active-foundations', foundations, 'engine/world-composition.js'],
  ['legacy-presets', presets, 'data/presets.js'],
  ['variants', variants, 'data/preset-variants.js'],
  ['world-modifiers', modifiers, 'engine/world-composition.js'],
  ['story-premises', premises, 'engine/world-composition.js'],
  ['progression-definitions', progression, 'data/progression-frameworks.js'],
  ['narrative-profiles', narrative, 'engine/creation-extension-system.js'],
  ['special-advantages', advantages, 'engine/creation-extension-system.js'],
  ['cheat-templates', cheats, 'data/cheat-library.js'],
  ['genre-ui-profiles', genreUi, 'data/genre-ui-dictionary.js'],
  ['themes', Object.fromEntries(themes.map(x=>[x.id,x])), 'presentation/themes/*.json']
];
const fields = [];
function walk(value, prefix, out) {
  if (Array.isArray(value)) { out.push({ path: prefix, kind: 'array', length: value.length }); value.forEach((x,i)=>walk(x, `${prefix}[${i}]`, out)); return; }
  if (value && typeof value === 'object') { out.push({ path: prefix, kind: 'object', keys: Object.keys(value).length }); for (const [k,v] of Object.entries(value)) walk(v, prefix ? `${prefix}.${k}` : k, out); return; }
  out.push({ path: prefix, kind: value === null ? 'null' : typeof value });
}
for (const [category, collection, sourceFile] of all) for (const [id, payload] of Object.entries(collection)) {
  const paths=[]; walk(payload, '', paths);
  fields.push({ category, id, sourceFile, fieldCount: paths.length, fields: paths });
}
const counts = {
  activeFoundations: Object.keys(foundations).length,
  legacyPresets: Object.keys(presets).length,
  variants: Object.keys(variants).length,
  variantOwnerRegistrations: Object.values(variantsByOwner).reduce((n,x)=>n+(x||[]).length,0),
  modifiers: Object.keys(modifiers).length,
  storyPremises: Object.keys(premises).length,
  progressionDefinitions: Object.keys(progression).length,
  narrativeProfiles: Object.keys(narrative).length,
  specialAdvantages: Object.keys(advantages).length,
  cheatTemplates: Object.keys(cheats).length,
  genreUiProfiles: Object.keys(genreUi).length,
  themes: themes.length,
  extractedFiles: files.length,
  extractedBytes: files.reduce((n,x)=>n+x.bytes,0),
  fieldLedgerRecords: fields.length,
  totalFieldPaths: fields.reduce((n,x)=>n+x.fieldCount,0)
};
write('H5.1-SOURCE-COUNTS.json', counts);
write('H5.1-FIELD-LEVEL-LEDGER.json', fields);
write('H5.1-EXTRACTION-MANIFEST.json', { generatedFrom: sources, counts, files: files.map(({path,sha256,bytes})=>({path,sha256,bytes})) });
console.log(JSON.stringify(counts, null, 2));
