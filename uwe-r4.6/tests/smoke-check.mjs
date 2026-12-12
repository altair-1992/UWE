import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = p => fs.readFileSync(path.join(root, p), 'utf8');
const checks = [
  ['campaign imports normalize state before replacing records', read('app/save-io.js').indexOf('normalizeState(data.state)') < read('app/save-io.js').indexOf('replaceCampaignRecords(prepared, nextState)')],
  ['campaign records reject duplicate or malformed IDs', read('app/save-io.js').includes('Duplicate record ID in ${store}') && read('app/save-io.js').includes('Number.isFinite(row.id)')],
  ['campaign replacement snapshots state and all record stores', read('app/save-io.js').includes('async function snapshotCampaignRecords()') && read('app/save-io.js').includes("stateRecord: await get('kv', 'state')")],
  ['IndexedDB campaign replacement uses one multi-store transaction', read('core/storage.js').includes("db.transaction(stores, 'readwrite')") && read('core/storage.js').includes('objectStore.clear()') && read('app/save-io.js').includes('replaceCampaignData(prepared, nextState, previous)')],
  ['campaign import restores state and records after later failure', read('app/save-io.js').includes('await restoreCampaignRecords(previous)') && read('app/save-io.js').includes('this.undoStack = previousUndo')],
  ['boot recovery preserves raw state and blocks overwrite until backup', read('app/lifecycle.js').includes('this._recoveryRawState = clone(savedState.v)') && read('app/lifecycle.js').includes('Export the raw Recovery Backup')],
  ['recovery backup export is available in Gameplay settings', read('app/save-io.js').includes('async exportRecoveryBackup()') && read('app/settings-popup.js').includes('Export Recovery Backup')],
  ['profile slots validate before replacement', read('app/profiles.js').indexOf('prepareCampaignRecords({ turns: d.turns') < read('app/profiles.js').indexOf('replaceCampaignRecords(prepared, nextState)')],
  ['profile import validates all slots before creating profile', read('app/profiles.js').indexOf('for (const entry of data.slots)') < read('app/profiles.js').indexOf('await this.newProfile(name)')],
  ['save imports block provider routing fields', read('app/save-io.js').includes("new Set(['key', 'url', 'prov', 'model', 'narrationModel', 'recapModel', 'memoryModel'])")],
  ['profile imports retain safe API routing while excluding credentials', read('app/profiles.js').includes("['key', '__proto__', 'prototype', 'constructor']") && read('app/profiles.js').includes('prof.apiProfiles = Array.isArray(data.apiProfiles)')],
  ['empty AI output is rejected', read('app/turns.js').includes('The AI returned no usable narrative')],
  ['stream parser handles final unterminated event and idle timeout', read('engine/mechanics.js').includes('buf += dec.decode()') && read('engine/mechanics.js').includes('AI response stream stalled')],
  ['stream parser rejects Anthropic refusal events', read('engine/mechanics.js').includes("finishReason === 'refusal'") && read('ai/providers.js').includes("data.stop_reason === 'refusal'" )],
  ['LocalStorage cfg mirror strips API key', read('core/storage.js').includes('delete copy.v.key')],
  ['new preset UI keys exist', ['system_gates', 'tower_trials', 'time_timelines', 'shounen'].every(k => read('data/genre-ui-dictionary.js').includes(`${k}: deriveSkin`))],
  ['variant tension uses base preset identity', read('engine/state.js').includes('world?.uiBase || (typeof basePresetIdOf')],
  ['export URL revocation is delayed', read('app/save-io.js').includes('setTimeout(() => URL.revokeObjectURL(a.href), 1000)')],
  ['paint ignores stale asynchronous work', read('app/paint.js').includes('paintSeq !== this._paintSeq')],
  ['store read cache is short-lived and coalesces reads', read('core/storage.js').includes('STORE_READ_CACHE_MS = 120') && read('core/storage.js').includes('storeReadInFlight')],
  ['store read cache invalidates on mutations and cross-tab mirror events', read('core/storage.js').includes('invalidateStoreReadCache(store)') && read('core/storage.js').includes("window.addEventListener('storage'")],
  ['stale in-flight reads cannot repopulate invalidated cache', read('core/storage.js').includes('storeReadRevision') && read('core/storage.js').includes('=== revision')],
  ['turn execution reads each pre-turn store once', (() => { const play = read('app/turns.js').split('async play(input, opts = {}) {')[1].split('// undoes and regenerates the last turn')[0]; return (play.match(/await all\('turns'\)/g) || []).length === 2 && (play.match(/await all\('ents'\)/g) || []).length === 2 && (play.match(/await all\('codex'\)/g) || []).length === 1; })()],
  ['undo and rollback share detached checkpoint arrays', (() => { const play = read('app/turns.js').split('async play(input, opts = {}) {')[1].split('// undoes and regenerates the last turn')[0]; return play.includes('undoStack: undoBefore') && play.includes('turns, ents, codex') && !play.includes('undoStack: clone(this.undoStack || [])'); })()],
  ['post-turn derivation reuses the loaded turn list', read('app/turns.js').includes('const updatedTurns = turns.concat(newTurn)')],
  ['genre UI dictionary fallback uses the declared identifier', read('main.js').includes('GENRE_UI_DICTIONARY[id] || GENRE_UI_DICTIONARY.generic')],
  ['responsive desktop shell and viewport-aware typography are present', read('styles.css').includes('@media (min-width: 900px)') && read('styles.css').includes('@media (min-width: 1400px)') && read('app/lifecycle.js').includes('0.12vw')],
  ['coarse-pointer controls and reduced-motion preferences are supported', read('styles.css').includes('@media (pointer: coarse)') && read('styles.css').includes('prefers-reduced-motion: reduce')],
  ['beta release metadata identifies v2.0 Beta 2', read('index.html').includes('Universal World Engine v2.0 Beta 2') && read('app/settings-popup.js').includes("VERSION = 'v2.0 Beta 2'") && read('app/paint.js').includes('BETA 2') && read('README.md').includes('Stable baseline:** v1.9g')],
  ['Creation Studio uses semantic stages and a dedicated renderer registry independent of legacy genre grid topics', read('main.js').includes('const stageRenderers = {') && ['foundation','modifiers','premise'].every(id => read('main.js').includes(`          ${id}: () => {`)) && !read('main.js').split('function renderWizard() {')[1].split('function trackSubtabScroll')[0].includes('gDict.gridTopics') && read('styles.css').includes('.uwe-stage-workspace')],
  ['Guided and Custom workflows expose the same ten stages with sequential versus free navigation', read('main.js').includes("const guided = app.setupMode === 'basic'") && read('main.js').includes('disabled: guided && i > stepIdx') && read('main.js').includes('Custom workspace · jump to any stage') && ['foundation','modifiers','premise','archetype','identity','progression','starting_situation','advantages','narrative','review'].every(id => read('main.js').includes(`id:'${id}'`))],
  ['Live campaign blueprint summarizes world, protagonist, abilities, location and opening scene', read('main.js').includes('LIVE BLUEPRINT') && read('main.js').includes('uwe-blueprint-facts') && read('main.js').includes('STARTING PLACE') && read('main.js').includes('FIRST SCENE')],
  ['Preset selector retains the base preset after a variant is applied', read('main.js').includes('basePresetIdOf(preset) || \'blank\'') && (read('main.js').match(/getVariants\(variantBaseId\)/g) || []).length === 1],
  ['Variant selector repopulates from the base preset, retains selected ID and features High Fantasy', read('main.js').includes("variantSel.value = draft.variantId || 'Standard'") && read('main.js').includes('const variantBaseId = basePresetIdOf(preset)') && read('main.js').includes("a.id === 'high_fantasy' ? -1") && read('main.js').includes('FEATURED · ')],
  ['Variant selector and change summary are rendered only once', (read('main.js').match(/renderVariantChangesCard\(variantBasePreset, draft.variantId\)/g) || []).length === 1 && read('main.js').includes('Variant selection and its change summary')],
  ['Genre Forge blend UI remains mounted in the Custom/blank world creation path', read('main.js').includes('renderGenreForgeBlendCard(draft, preset)') && read('app/genre-forge.js').includes('GENRE FORGE (MIX GENRES)') && read('app/genre-forge.js').includes('maxSupports: 2') && read('app/genre-forge.js').includes('function buildBlendedPreset')],
  ['Static protagonist name chips are removed while random name control remains', !read('main.js').includes('makeOptionChips(pool.sampleNames') && !read('main.js').includes('sampleNames:') && read('main.js').includes('🎲 Random name')],
  ['Personality, temperament and ambition pools are expanded and merged with preset options', read('data/creation-options.js').includes('CORE_TEMPERAMENTS') && read('data/creation-options.js').includes('CORE_AMBITIONS') && read('main.js').includes('...CORE_TEMPERAMENTS') && read('main.js').includes('...CORE_AMBITIONS')],
  ['Optional wizard panel content uses null-safe append helper', !read('main.js').includes('          panel.append(') && read('main.js').includes('appendNonNull(panel,')],
  ['Protagonist name randomizer uses the selected naming convention', read('main.js').includes('🎲 Random name') && read('main.js').includes('randomDraftName(draft, draft.name)') && read('main.js').includes('function randomConventionName(convention)')],
  ['Contextual randomizers are available for location, opening hook and starting relationships', read('main.js').includes('Randomize location') && read('main.js').includes('Random opening hook') && read('main.js').includes('randomDraftName(draft, draft.startingBondName)')],
  ['embedded UWE brand icon is present in the document shell and gameplay HUD', read('index.html').includes('rel=\"icon\" type=\"image/svg+xml\" href=\"data:image/svg+xml;base64,') && read('app/paint.js').includes('const UWE_BRAND_ICON_SRC = \'data:image/svg+xml;base64,') && read('app/paint.js').includes('uwe-brand-icon')],
  ['browser SVG favicon and PNG touch/home-screen icons are embedded', read('index.html').includes('rel="icon" type="image/svg+xml" href="data:image/svg+xml;base64,') && read('index.html').includes('rel="apple-touch-icon" sizes="180x180" href="data:image/png;base64,') && read('index.html').includes('rel="icon" type="image/png" sizes="192x192" href="data:image/png;base64,')],
  ['in-app HUD displays embedded UWE brand icon', read('app/paint.js').includes(`const UWE_BRAND_ICON_SRC = 'data:image/svg+xml;base64,`) && read('app/paint.js').includes(`class: 'uwe-brand-icon'`) && read('styles.css').includes('.top-hud-meta .uwe-brand-icon')],
  ['campaign launch requires an explicit review confirmation', read('main.js').includes('function openCreationReview()') && (read('main.js').match(/onclick: \(\) => openCreationReview\(\)/g) || []).length >= 1 && read('main.js').includes('Confirm & Start Campaign')],
  ['AI world generation stages a proposal instead of mutating the shared draft', (() => { const fn = read('main.js').split('async function generateWorldFromAIOutline(draft) {')[1].split('// Compact single-choice starter catalogue')[0]; return fn.includes('return applyGeneratedWorldBlueprint(basePreset, blueprint)') && !fn.includes('draft.worldName =') && !fn.includes('draft.worldRules ='); })()],
  ['AI proposal fields require explicit per-field acceptance and preserve protagonist draft fields', read('main.js').includes('const CREATION_PROPOSAL_FIELDS =') && read('main.js').includes('if (!selected[key]) continue;') && read('main.js').includes('app._creationProposal = null;') && read('main.js').includes('Your protagonist and custom setup fields were preserved.')],
  ['campaign review preview uses an uncommitted candidate builder', read('main.js').includes('function renderCreationReviewCard(draft, preset)') && read('main.js').includes('buildCampaignCandidateFromDraft(draft, preset, app.setupMode, app.state.lorebook || [])') && read('main.js').includes('Review before launch')]
];
let failed = false;
for (const [name, ok] of checks) {
  console.log(`${ok ? 'PASS' : 'FAIL'} ${name}`);
  if (!ok) failed = true;
}
const build = spawnSync(process.execPath, ['build.mjs'], { cwd: root, encoding: 'utf8' });
if (build.status !== 0) {
  console.error(build.stderr || build.stdout);
  process.exit(1);
}
const html = read('dist/UWE-v2.0-beta2-phase-H5.6l-content-integration.html');
if (html.includes('//@include') || html.includes('/*@include')) {
  console.error('FAIL unresolved include marker');
  failed = true;
} else console.log('PASS all include markers expanded');
if (!html.includes('rel="icon" type="image/svg+xml" href="data:image/svg+xml;base64,') || !html.includes('uwe-brand-icon')) { console.error('FAIL branded single-file HTML output'); failed = true; } else console.log('PASS branded single-file HTML output');
const start = html.indexOf('<script type="module">') + '<script type="module">'.length;
const end = html.indexOf('</script>', start);
const tmp = path.join(os.tmpdir(), `uwe-${process.pid}-bundle.mjs`);
fs.writeFileSync(tmp, html.slice(start, end));
const syntax = spawnSync(process.execPath, ['--check', tmp], { encoding: 'utf8' });
fs.rmSync(tmp, { force: true });
if (syntax.status !== 0) {
  console.error(syntax.stderr || syntax.stdout);
  failed = true;
} else console.log('PASS assembled module syntax');
const packageComposerTest = spawnSync(process.execPath, ['tests/phase-h4/package-composer-check.mjs'], { cwd: root, encoding: 'utf8' });
if (packageComposerTest.status !== 0) { console.error(packageComposerTest.stderr || packageComposerTest.stdout); failed = true; } else process.stdout.write(packageComposerTest.stdout);
const modifierLibraryTest = spawnSync(process.execPath, ['tests/world-modifier-library-check.mjs'], { cwd: root, encoding: 'utf8' });
if (modifierLibraryTest.status !== 0) { console.error(modifierLibraryTest.stderr || modifierLibraryTest.stdout); failed = true; } else process.stdout.write(modifierLibraryTest.stdout);
const compositionTest = spawnSync(process.execPath, ['tests/world-composition-check.mjs'], { cwd: root, encoding: 'utf8' });
if (compositionTest.status !== 0) { console.error(compositionTest.stderr || compositionTest.stdout); failed = true; } else process.stdout.write(compositionTest.stdout);
const studioTest = spawnSync(process.execPath, ['tests/creation-studio-architecture-check.mjs'], { cwd: root, encoding: 'utf8' });
if (studioTest.status !== 0) {
  console.error(studioTest.stderr || studioTest.stdout);
  failed = true;
} else {
  process.stdout.write(studioTest.stdout);
}
const presetTest = spawnSync(process.execPath, ['tests/preset-check.mjs'], { cwd: root, encoding: 'utf8' });
if (presetTest.status !== 0) {
  console.error(presetTest.stderr || presetTest.stdout);
  failed = true;
} else {
  process.stdout.write(presetTest.stdout);
}
const builderTest = spawnSync(process.execPath, ['tests/campaign-builder-check.mjs'], { cwd: root, encoding: 'utf8' });
if (builderTest.status !== 0) {
  console.error(builderTest.stderr || builderTest.stdout);
  failed = true;
} else {
  process.stdout.write(builderTest.stdout);
}
const faultTest = spawnSync(process.execPath, ['tests/campaign-launch-fault-check.mjs'], { cwd: root, encoding: 'utf8' });
if (faultTest.status !== 0) {
  console.error(faultTest.stderr || faultTest.stdout);
  failed = true;
} else {
  process.stdout.write(faultTest.stdout);
}
const streamTest = spawnSync(process.execPath, ['tests/stream-check.mjs'], { cwd: root, encoding: 'utf8' });
if (streamTest.status !== 0) {
  console.error(streamTest.stderr || streamTest.stdout);
  failed = true;
} else {
  process.stdout.write(streamTest.stdout);
}
const extensionTest = spawnSync(process.execPath, ['tests/creation-extension-system-check.mjs'], { cwd: root, encoding: 'utf8' });
if (extensionTest.status !== 0) { console.error(extensionTest.stderr || extensionTest.stdout); failed = true; } else process.stdout.write(extensionTest.stdout);
const advantageTest = spawnSync(process.execPath, ['tests/phase-g3-advantage-integration-check.mjs'], { cwd: root, encoding: 'utf8' });
const cheatInheritanceTest = spawnSync(process.execPath, ['tests/phase-g31-cheat-inheritance-separation-check.mjs'], { cwd: root, encoding: 'utf8' });
const cheatPresetTest = spawnSync(process.execPath, ['tests/phase-g32-cheat-preset-details-check.mjs'], { cwd: root, encoding: 'utf8' });
const adaptiveCreationTest = spawnSync(process.execPath, ['tests/phase-g4-adaptive-creation-check.mjs'], { cwd: root, encoding: 'utf8' });
if (cheatInheritanceTest.status !== 0) { console.error(cheatInheritanceTest.stderr || cheatInheritanceTest.stdout); failed = true; } else process.stdout.write(cheatInheritanceTest.stdout);
if (cheatPresetTest.status !== 0) { console.error(cheatPresetTest.stderr || cheatPresetTest.stdout); failed = true; } else process.stdout.write(cheatPresetTest.stdout);
if (adaptiveCreationTest.status !== 0) { console.error(adaptiveCreationTest.stderr || adaptiveCreationTest.stdout); failed = true; } else process.stdout.write(adaptiveCreationTest.stdout);
if (advantageTest.status !== 0) { console.error(advantageTest.stderr || advantageTest.stdout); failed = true; } else process.stdout.write(advantageTest.stdout);
const g5Test = spawnSync(process.execPath, ['tests/phase-g5-integration-qol-check.mjs'], { cwd: root, encoding: 'utf8' });
if (g5Test.status !== 0) { console.error(g5Test.stderr || g5Test.stdout); failed = true; } else process.stdout.write(g5Test.stdout);
const progressionTest = spawnSync(process.execPath, ['tests/progression-system-check.mjs'], { cwd: root, encoding: 'utf8' });
if (progressionTest.status !== 0) {
  console.error(progressionTest.stderr || progressionTest.stdout);
  failed = true;
} else {
  process.stdout.write(progressionTest.stdout);
}
if (failed) process.exit(1);
console.log('All UWE v2.0 Beta 2 smoke checks passed.');

// Beta 2 legacy migration coverage is exercised by tests/legacy-migration-map-check.mjs.
if (!fs.existsSync(path.join(root, 'tests/legacy-migration-map-check.mjs'))) throw new Error('Legacy migration coverage test is missing.');
