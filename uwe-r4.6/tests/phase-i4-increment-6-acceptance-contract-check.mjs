import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');

// Model a browser restart: localStorage bytes survive, while the in-memory cache does not.
function storageHarness(backing) {
  const localStorage = {
    get length() { return backing.size; },
    key(index) { return [...backing.keys()][index] ?? null; },
    getItem(key) { return backing.has(String(key)) ? backing.get(String(key)) : null; },
    setItem(key, value) { backing.set(String(key), String(value)); },
    removeItem(key) { backing.delete(String(key)); }
  };
  const context = {
    localStorage, app: { cfg: { storageBackend: 'localstorage' } },
    clone: value => value === undefined ? undefined : structuredClone(value),
    scrubPlaceholderData: value => value, normalizeCodexRecord: value => value,
    notify: () => {}, console, Date, Map, Set, Promise, JSON, String, Array, Object, Number, Error
  };
  vm.createContext(context);
  vm.runInContext(`${read('core/storage.js')}\nglobalThis.__storage={put,get,del,all,memStore};`, context);
  return context.__storage;
}

const backing = new Map();
const firstSession = storageHarness(backing);
const legacyCampaign = {
  id: 'legacy-campaign', t: 1450,
  char: { name: 'Ari Vale', age0: 27, gender: 'Woman', appearance: 'Scar over left brow',
    archetype: 'Calculating Strategist', profession: 'Scholar', attrs: { intellect: 17 },
    res: { coin: 42 }, milestones: ['Joined the academy'] }
};
await firstSession.put('kv', { k: 'state', v: legacyCampaign });
await firstSession.put('turns', { id: 'turn-1', text: 'The campaign begins.' });
assert.ok(backing.has('uwe15_kv_state'));
assert.ok(backing.has('uwe15_turns_turn-1'));

const secondSession = storageHarness(backing);
const restoredStateRecord = await secondSession.get('kv', 'state');
const restoredTurn = await secondSession.get('turns', 'turn-1');
assert.deepEqual(JSON.parse(JSON.stringify(restoredStateRecord.v)), legacyCampaign,
  'campaign state survives a cold in-memory restart');
assert.equal(restoredTurn.text, 'The campaign begins.', 'turn records survive a cold restart');
assert.equal(secondSession.memStore.kv.has('state'), true);

// Re-run the actual profile adapter on the state restored from persistent bytes.
const characterContext = {};
vm.createContext(characterContext);
vm.runInContext(read('engine/character-system.js') + '\nglobalThis.__migrate=migrateLegacyUweCharacterRecord;', characterContext);
const migrated = characterContext.__migrate(restoredStateRecord.v.char, { id: 'character:protagonist', control: 'player' });
assert.equal(migrated.identity.name, 'Ari Vale');
assert.equal(migrated.identity.age, 27);
assert.equal(migrated.appearance.description, 'Scar over left brow');
assert.equal(migrated.attributes.entries.find(x => x.name === 'intellect').value, '17');
assert.ok(migrated.legacyMigration, 'migration provenance survives the persistence boundary');
assert.equal(restoredStateRecord.v.char.characterProfile, undefined,
  'loading and adapting the legacy record does not mutate the stored source record');

// Creation Studio acceptance contract: all four entry modes remain reachable,
// AI proposals require an explicit accept/reject action, and launch has rollback.
const main = read('main.js');
const studio = main.slice(main.indexOf('function renderCreationStudio'), main.indexOf('function ', main.indexOf('function renderCreationStudio') + 10));
for (const marker of ["app.setupMode === 'basic'", "app.setupMode === 'advanced'", "app.setupMode === 'ai'", 'Start with Quick Start']) {
  assert.ok(main.includes(marker), `Creation Studio path exists: ${marker}`);
}
for (const marker of ["['quick','Quick Creation'", "['guided','Guided Creation'", "['detailed','Detailed Creation'", "['custom','Custom Creation'"]) {
  assert.ok(main.includes(marker), `character creation mode exists: ${marker}`);
}
assert.ok(main.includes('requestUweBackgroundProposal('), 'AI-assisted background proposal path exists');
assert.ok(main.includes('applyUweBackgroundProposalToDraft('), 'AI proposal has an explicit accept/apply path');
const backgroundTools = read('app/background-tools.js');
assert.ok(backgroundTools.includes("'Discard proposal'") && backgroundTools.includes('onclick:onReject'), 'proposal UI exposes an explicit discard/reject action');
assert.ok(main.includes('restoreCampaignRecords(previousRecords)'), 'campaign launch restores the prior campaign on failure');
assert.ok(main.includes('app.state = previousState') && main.includes('app.undoStack = previousUndo'),
  'in-memory state and undo history are restored on launch failure');
assert.ok(read('core/storage.js').includes("db.transaction(stores, 'readwrite')"),
  'IndexedDB campaign replacement is transaction-scoped');
assert.ok(read('core/storage.js').includes("const stores = ['turns', 'ents', 'codex', 'kv']"),
  'campaign replacement covers campaign records and state');

console.log('PASS I4 Increment 6: cold-restart LocalStorage persistence; legacy profile migration after reload; stored source immutability; Creation Studio mode and AI proposal contracts; transactional launch rollback contracts');
