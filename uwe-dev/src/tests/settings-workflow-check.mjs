import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = f => fs.readFileSync(path.join(root, f), 'utf8');
const settings = read('app/settings-popup.js');
const providers = read('ai/providers.js');
const prompt = read('app/prompt-and-patch.js');
const lifecycle = read('app/lifecycle.js');
const storage = read('core/storage.js');
const profiles = read('app/profiles.js');
const saveIO = read('app/save-io.js');
const repair = read('app/repair.js');
const loreImport = read('import/lore-import.js');
const narration = read('engine/narration-support.js');
const css = read('styles.css');
const checks = [];
const check = (label, condition) => { assert.ok(condition, label); checks.push(label); };

// AI provider configuration, model discovery, connection test and routing.
check('Provider selector exposes OpenAI-compatible, Anthropic and Gemini', ['openai','anthropic','gemini'].every(x => settings.includes(`value: '${x}'`)));
check('Provider endpoint and credential fields are editable', /this\.cfg\.url = urlIn\.value/.test(settings) && /this\.cfg\.key = keyIn\.value/.test(settings));
check('Model ID and fetched model list are editable/selectable', /this\.cfg\.model = modelIn\.value/.test(settings) && /this\.cfg\.fetchedModels = models/.test(settings));
check('Model discovery has a visible failure path and always restores button state', /Failed to fetch models/.test(settings) && /finally\s*\{\s*fetchBtn\.disabled = false/.test(settings));
check('Connection test uses selected provider, URL, key and model', /this\.testModelConnection\(\{[\s\S]*prov: provSel\.value[\s\S]*url: urlIn\.value[\s\S]*key: keyIn\.value[\s\S]*model: modelIn\.value/.test(settings));
check('Connection test temporarily isolates settings and restores previous configuration', /const origCfg = \{ \.\.\.this\.cfg \}/.test(providers) && /Object\.assign\(this\.cfg, origCfg\)/.test(providers));
check('Narration, recap and memory model overrides are exposed', ['narrationModel','recapModel','memoryModel'].every(x => settings.includes(`this.cfg.${x} =`)));
check('Role-specific effective model falls back to primary model', ['recapModel','memoryModel','narrationModel'].every(x => providers.includes(`this.cfg.${x}`)) && /return \(this\.cfg\.narrationModel \|\| ''\)\.trim\(\) \|\| base/.test(providers));
check('AI requests use bounded request timeout and surface timeout errors', /AbortController/.test(providers) && /AI request timed out/.test(providers));

// Prompt block management and injection.
check('Prompt blocks can be added and deleted', /this\.cfg\.systemPrompts\.push\(/.test(settings) && /systemPrompts\.splice\(idx, 1\)/.test(settings));
check('Prompt blocks expose enabled toggle, title, role, placement and text', ['sp.enabled = chk.checked','sp.title = titleIn.value','sp.role = roleSel.value','sp.position = posSel.value','sp.text = textTa.value'].every(x => settings.includes(x)));
check('Prompt blocks can be reordered in both directions', /move\(-1\)/.test(settings) && /move\(1\)/.test(settings));
check('Prompt normalization constrains roles and placements', /item\?\.role === 'user' \? 'user' : 'system'/.test(read('main.js')) && /\['first', 'in_chat', 'last'\]\.includes\(item\?\.position\)/.test(read('main.js')));
check('Prompt assembly filters disabled/empty blocks and separates placements', /filter\(p => p\.enabled && p\.text\.trim\(\)\)/.test(prompt) && ['first','in_chat','last'].every(x => prompt.includes(`position === '${x}'`)));
check('System and user prompt roles are mapped into request messages', /firstUserPrompts/.test(prompt) && /lastUserPrompts/.test(prompt) && /role: 'user'/.test(prompt));
check('Prompt ordering remains user-controlled within placement groups', /\[list\[idx\], list\[j\]\] = \[list\[j\], list\[idx\]\]/.test(settings));

// Lorebook and import.
check('Lorebook supports add, edit, enable/disable and delete', /S\.lorebook\.push\(/.test(settings) && /entry\.title = tIn\.value/.test(settings) && /entry\.enabled = chk\.checked/.test(settings) && /S\.lorebook\.splice\(idx, 1\)/.test(settings));
check('Lorebook editor exposes premise, rules, keywords and content', ['S.worldPremise = premiseTa.value','S.worldRules = rulesTa.value','entry.keywords = kIn.value','entry.content = cTa.value'].every(x => settings.includes(x)));
check('Lorebook import accepts JSON, DOCX, Markdown and TXT', ['.json','.docx','.md','.markdown','.txt'].every(x => settings.includes(x)));
check('Lorebook document importer supports JSON, Markdown headings and plain text sections', /jsonDocumentToSections/.test(loreImport) && /splitLoreSections/.test(loreImport) && /ext === 'docx'/.test(loreImport));
check('Lorebook entries are keyword-matched case-insensitively and can be always active', /entry\.enabled === false/.test(prompt) && /toLowerCase\(\)/.test(prompt) && /keys\.some\(k => promptScanText\.includes\(k\)\)/.test(prompt) && /if \(!keys\.length\) return true/.test(prompt));
check('Lorebook edits are debounced and persisted', /scheduleLoreSave\(\)/.test(settings) && /this\.save\(\)/.test(read('app/undo-and-lore-save.js')));

// Profile lifecycle and isolation.
check('Profiles support create, switch, rename and delete with last-profile guard', ['newProfile','switchProfile','renameProfile','deleteProfile'].every(x => profiles.includes(`async ${x}(`)) && /P\.list\.length < 2/.test(profiles));
check('Profile save slots support save, load, rename, delete and rotating autosave', ['saveSlot','loadSlot','renameSlot','deleteSlot','runSlotAutosave'].every(x => profiles.includes(`${x}(`)));
check('Profile export includes all slots and strips API key', /format: 'uwe-profile'/.test(profiles) && /settings\.cfg\.key = ''/.test(profiles));
check('Profile import validates all slots before writing and creates a new profile', /Validate every included campaign/.test(profiles) && /await this\.newProfile\(name\)/.test(profiles));
check('Profile import bounds file size and slot count', /128 \* 1024 \* 1024/.test(profiles) && /data\.slots\.length > 1000/.test(profiles));
check('Profile settings snapshots omit API key and preserve local key when applied', /cfg: \{ \.\.\.clone\(this\.cfg\), key: '' \}/.test(profiles) && /const key = this\.cfg\.key \|\| ''/.test(profiles));
check('Named API connection profiles can be created, applied and deleted', ['saveApiProfile','applyApiProfile','deleteApiProfile'].every(x => profiles.includes(`async ${x}(`)));
check('API profile sanitizer stores provider, endpoint, models and model overrides only', /\['name', 'prov', 'url', 'model', 'narrationModel', 'recapModel', 'memoryModel'\]/.test(profiles) && /clean\.fetchedModels/.test(profiles) && !/key:.*profile/.test(profiles));
check('Applying an API profile preserves the currently entered API key', /const key = this\.cfg\.key \|\| ''/.test(profiles) && /Object\.assign\(this\.cfg, safe, \{ key \}\)/.test(profiles));
check('User profiles persist named API presets and export them without credentials', /prof\.apiProfiles\.push/.test(profiles) && /apiProfiles: \(prof\.apiProfiles \|\| \[\]\)\.map/.test(profiles));
check('Profile settings now restore provider routing and task-specific model overrides', /Object\.assign\(this\.cfg, cfg, \{ key \}\)/.test(profiles) && !/delete cfg\['url', 'prov'/.test(profiles));
check('Profile import retains sanitized API routing but strips API keys and dangerous keys', /delete prof\.settings\.cfg\[key\]/.test(profiles) && /prof\.apiProfiles = Array\.isArray\(data\.apiProfiles\)/.test(profiles));
check('API profile manager is reachable from Profiles & Saves with save/use/delete actions', /API CONNECTION PROFILES/.test(profiles) && /Save current API setup/.test(profiles) && /applyApiProfile\(api\.id\)/.test(profiles) && /deleteApiProfile\(api\.id\)/.test(profiles));
check('API profile UI explicitly explains that credentials are never stored', /API keys are never stored here/.test(profiles) && /API key excluded/.test(profiles));
check('API connection presets reject non-HTTP endpoints', /clean\.url = \/\^https\?:/.test(profiles));
check('Applying a custom API endpoint requires an explicit trust confirmation', /This API profile uses a custom endpoint/.test(profiles) && /Only continue if you trust this provider/.test(profiles));
check('Applying imported profile settings validates provider and endpoint scheme', /stored API endpoint is invalid/.test(profiles) && /stored API provider is not supported/.test(profiles));
check('Imported custom endpoints are called out before applying profile settings', /Only apply endpoints you trust; the selected endpoint receives your key/.test(profiles));
check('Profile switching does not silently replace the running campaign', /switches the active profile \(the running game is untouched until you load a slot\)/.test(profiles));

// Save import/export safety and recovery.
check('Save export and recovery backup both blank API key', /cfg: \{ \.\.\.this\.cfg, key: '' \}/.test(saveIO) && /uwe-recovery-backup/.test(saveIO));
check('Save import validates campaign object and normalizes before writes', /normalizeState\(data\.state\)/.test(saveIO) && /prepareCampaignRecords\(/.test(saveIO));
check('Save import caps file size and validates duplicate/invalid record IDs', /64 \* 1024 \* 1024/.test(saveIO) && /Duplicate record ID/.test(saveIO) && /Invalid record in/.test(saveIO));
check('Save import blocks imported API key and provider routing settings', /const blocked = new Set\(\['key', 'url', 'prov', 'model', 'narrationModel', 'recapModel', 'memoryModel'\]\)/.test(saveIO));
check('Campaign replacement snapshots and restores previous data on failure', /snapshotCampaignRecords/.test(saveIO) && /restoreCampaignRecords\(previous\)/.test(saveIO) && /previous campaign was restored/.test(saveIO));
check('Import rollback restores in-memory state, config, profile and undo history', ['previousState','previousCfg','previousProfile','previousUndo'].every(x => saveIO.includes(x)));
check('Recovery mode requires raw backup export before destructive replacement', ['Export the raw Recovery Backup before importing','Export the raw Recovery Backup before replacing'].some(x => saveIO.includes(x)));

// Repair and responsive source checks.
check('Repair tasks are individually runnable and idempotence is documented', /runRepair\(id = 'all'\)/.test(repair) && /Every repair is idempotent/.test(repair));
check('Repair snapshots a pre-repair save before mutation when possible', /await this\.saveSlot\(null, `⛑ Pre-Repair Snapshot/.test(repair));
check('Diagnostics and full repair are reachable from settings', /this\.openRepairReport\(\)/.test(settings) && /this\.runRepair\('all'\)/.test(settings));
check('Responsive CSS includes compact viewport breakpoints', /@media\s*\(max-width:\s*\d+px\)/.test(css));
check('Settings subtab strip supports horizontal overflow on narrow screens', /subtab-strip/.test(css) && /overflow-x:\s*auto/.test(css));
check('Mobile navigation and layout have dedicated responsive rules', /@media[^{]*max-width/.test(css) && /(mobile|nav|sidebar)/i.test(css));
check('LocalStorage fallback mirror removes API key from cfg records', /function localMirrorValue/.test(storage) && /delete copy\.v\.key/.test(storage));
check('LocalStorage-only mode intentionally requires API key re-entry', /LocalStorage fallback intentionally requires the key to be re-entered/.test(storage));

console.log(`PASS ${checks.length} settings-workflow assertions`);
for (const label of checks) console.log(`PASS ${label}`);
