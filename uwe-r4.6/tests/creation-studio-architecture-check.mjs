import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = f => fs.readFileSync(path.join(root, f), 'utf8');
const main = read('main.js');
const draftSource = read('data/creation-draft.js');
const wizard = main.split('function renderWizard() {')[1].split('function trackSubtabScroll')[0];
const checks = [
  ['semantic stage catalogue exists independently of genre UI skins', wizard.includes('const topics = [') && !wizard.includes('gDict.gridTopics')],
  ['ten semantic stages are present', ['foundation','modifiers','premise','archetype','identity','progression','starting_situation','advantages','narrative','review'].every(id => wizard.includes(`id:'${id}'`))],
  ['foundation, modifiers and premise have independent renderers', ['foundation','modifiers','premise'].every(id => wizard.includes(`${id}: () => {`))],
  ['Guided and Custom retain the same ten semantic stages while using distinct navigation workflows', wizard.includes('disabled: guided && i > stepIdx') && wizard.includes('Custom workspace · jump to any stage') && wizard.includes('Guided path · complete each stage in sequence') && wizard.indexOf('filter(t =>') === -1],
  ['unmapped preset schema extras are rendered rather than silently omitted', main.includes("stepId === 'unmapped'") && wizard.includes("renderSchemaExtras(draft, preset, 'unmapped')")],
  ['High Fantasy variant is explicitly featured in the medieval variant selector', main.includes("getVariants(variantBaseId).slice().sort") && main.includes("a.id === 'high_fantasy' ? -1") && main.includes('FEATURED · ')],
  ['legacy numeric setupStep identifiers are not used by the new wizard', !wizard.includes("app.setupStep === '01'") && !wizard.includes("app.setupStep === '08'")],
];
let failed = false;
const lifecycleChecks = [
  ['Creation Studio autosaves edits after input and change events', /function scheduleCreationDraftAutosave[\s\S]*?setTimeout[\s\S]*?900/.test(main) && /box.addEventListener\('input'[\s\S]*?scheduleCreationDraftAutosave/.test(main)],
  ['Creation Studio autosave monitor catches programmatic edits and retries failed writes', main.includes('_creationDraftAutosaveMonitor') && main.includes('_creationDraftAutosavePendingSnapshot = null')],
  ['draft lifecycle supports semantic diffs and AI proposal rebase', /function diffCreationDraftPayload[\s\S]*?function rebaseCreationDraftProposal[\s\S]*?function createCreationDraftProposal/.test(draftSource)],

  ['Creation Studio exposes saved draft, checkpoint and template actions', /function renderCreationDraftLifecycleTools[\s\S]*?Save draft[\s\S]*?Load draft[\s\S]*?Save checkpoint[\s\S]*?Restore checkpoint[\s\S]*?Save template[\s\S]*?Load template/.test(main)],
  ['Creation Studio exposes live autosave state and checkpoint/template management', main.includes('data-uwe-draft-autosave-status') && main.includes('updateCreationDraftAutosaveStatus') && main.includes('Manage checkpoints') && main.includes('Delete template')],
  ['Creation Studio offers interrupted-session recovery from persisted drafts', main.includes('scheduleCreationDraftRecoveryCheck') && main.includes('RECOVER A PREVIOUS SESSION') && main.includes('findRecoverableCreationDraftEnvelopes') && main.includes('Keep current draft')],
  ['saved drafts can be renamed or deleted', main.includes('Manage saved drafts') && main.includes('deleteCreationDraftEnvelope(selected.draftId)')],
  ['AI world proposals capture their base revision and use a three-way rebase', main.includes('proposalBasePayload') && main.includes('proposalBaseRevision') && main.includes('rebaseCreationDraftProposalOntoEnvelope')],
  ['AI proposal conflicts expose per-field local versus proposed choices', main.includes('FIELD CONFLICT REVIEW') && main.includes('Keep my current value') && main.includes('Use AI proposal') && main.includes('resolveCreationDraftProposalConflicts')],

  ['loading a draft or template restores its preset and variant configuration', /function applyLoadedCreationDraftEnvelope[\s\S]*?PRESETS\[payload\.presetId\][\s\S]*?resolveVariantPreset/.test(main)],
];
for (const [label, ok] of lifecycleChecks) { console.log(`${ok?'PASS':'FAIL'} ${label}`); if (!ok) failed = true; }
for (const [label, ok] of checks) { console.log(`${ok?'PASS':'FAIL'} ${label}`); if (!ok) failed = true; }
// Execute the actual preset data files and verify every main preset is assigned to a visible picker category.
const context = { console, Math, Object, Array, Set, Map, String, Number, Boolean, JSON };
vm.createContext(context);
vm.runInContext(read('data/creation-options.js'), context);
vm.runInContext(read('data/presets.js'), context);
vm.runInContext(read('data/presets-extra.js'), context);
const catalogue = vm.runInContext('({ presetIds:Object.keys(PRESETS), categories:PRESET_CATEGORIES })', context);
const presetIds = catalogue.presetIds;
const categorized = new Set(catalogue.categories.flatMap(c => c.ids));
const missing = presetIds.filter(id => !categorized.has(id));
const coverage = missing.length === 0;
console.log(`${coverage?'PASS':'FAIL'} all ${presetIds.length} base presets are explicitly assigned to picker categories${missing.length ? ` (missing: ${missing.join(', ')})` : ''}`);
if (!coverage) failed = true;
// Load variant definitions and verify no variant data is lost from the selector's underlying registry.
context.registerVariants = (baseId, rows) => { context.__variants ||= {}; context.__variants[baseId] = [...(context.__variants[baseId] || []), ...rows]; };
vm.runInContext(read('data/preset-variants.js'), context);
const variantRegistry = vm.runInContext('VARIANTS', context);
const variants = Object.values(variantRegistry || {}).flat();
const highFantasy = (variantRegistry?.medieval || []).find(v => v.id === 'high_fantasy');
const variantOk = variants.length > 0 && !!highFantasy;
console.log(`${variantOk?'PASS':'FAIL'} all ${variants.length} registered variants remain available and High Fantasy is registered under medieval`);
if (!variantOk) failed = true;
if (failed) process.exit(1);
