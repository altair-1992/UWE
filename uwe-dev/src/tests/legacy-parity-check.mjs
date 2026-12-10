import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');
const storage = read('core/storage.js');
const paint = read('app/paint.js');
const settings = read('app/settings-popup.js');
const state = read('engine/state.js');
const profiles = read('app/profiles.js');
const saveIO = read('app/save-io.js');
const repair = read('app/repair.js');
const turns = read('app/turns.js');
const chatActions = read('app/chat-actions.js');
const worldSim = read('engine/world-sim.js');
const genreForge = read('app/genre-forge.js');
const main = read('main.js');

const checks = [];
const check = (label, condition) => { assert.ok(condition, label); checks.push(label); };

// Stable v1.9g reference invariants extracted from its delivered HTML.
check('Six stable main destinations remain in the same order', /const navOrder = \['Story', 'Status', 'Atlas', 'World', 'Codex', 'Archive'\]/.test(paint));
check('Stable AI Hub tabs remain AI, Prompts, Memory & Recap', ["id: 'ai_models'", "id: 'story_prompts'", "id: 'memory_recap'"].every(x => settings.includes(x)));
check('Stable Settings tabs remain Lorebook, Profiles, Appearance, Style & Rules, Gameplay & Data, About', ["id: 'lorebook'", "id: 'profiles'", "id: 'appearance'", "id: 'style_rules'", "id: 'gameplay'", "id: 'about'"].every(x => settings.includes(x)));
check('Stable IndexedDB database identity and version are unchanged', /const IDB_NAME = 'uwe_v15_db'/.test(storage) && /const IDB_VERSION = 2/.test(storage));
check('Stable LocalStorage key families remain readable', ['uwe15_', 'uwe14a_', 'uwe13c_'].every(x => storage.includes(x)));
check('API keys are still excluded from LocalStorage mirrors', /delete copy\.v\.key/.test(storage));
check('Legacy campaign normalizer retains world, atlas, family, relationships, inventory, economy and lorebook fields', ['normalizeWorldSimulation(s)', 's.atlas', 's.family', 's.rel', 's.inventory', 's.economy', 's.lorebook', 's.recaps', 's.extraMemory'].every(x => state.includes(x)));
check('Save import still normalizes state before replacement', /normalizeState\(data\.state\)/.test(saveIO));
check('Profile import still normalizes state before replacement', /normalizeState\(clone\(d\.state\)\)/.test(profiles));
check('Profiles and save slots retain a dedicated panel', /renderProfilesPanel\(body\)/.test(settings) && /renderProfilesPanel\(body\)/.test(profiles));
check('JSON save import and export remain reachable from settings', /this\.importJSON\(fileIn\.files\[0\]\)/.test(settings) && /this\.exportJSON\(\)/.test(settings));
check('Full repair and individual repair actions remain exposed', /this\.runRepair\('all'\)/.test(settings) && /this\.runRepair\(task\.id\)/.test(settings));
check('Ten-turn undo remains wired from story actions', /this\.undoToTurn\(t\.id\)/.test(paint) && /async undoToTurn\(/.test(chatActions));
check('Off-screen world simulation remains configurable and implemented', /backgroundSim/.test(settings) && /normalizeWorldSimulation\(s\)/.test(state) && /function normalizeWorldSimulation/.test(worldSim));
check('Lorebook import and keyword-triggered entries remain available', /importLoreDocument\(file, 'campaign'\)/.test(settings) && /keywords/.test(state));
check('Memory sync and recap generation remain available', /this\.syncExtraMemory\(true\)/.test(settings) && /this\.generateRecap\(12\)/.test(settings));
check('Style protocol library and editable naming/word rules remain available', /buildStyleLibraryPrompts/.test(settings) && /watchlist/.test(settings) && /bannedNames/.test(settings));
check('Genre Forge blending UI remains connected to the Creation Studio', /renderGenreForgeBlendCard/.test(main) && /function renderGenreForgeBlendCard/.test(genreForge));

console.log(`PASS ${checks.length} stable-v1.9g parity invariants`);
for (const label of checks) console.log(`PASS ${label}`);
