import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const source = fs.readFileSync(path.join(root, 'core/storage.js'), 'utf8');

function createHarness(storageBackend = 'localstorage') {
  const entries = new Map();
  const localStorage = {
    get length() { return entries.size; },
    key(index) { return [...entries.keys()][index] ?? null; },
    getItem(key) { return entries.has(String(key)) ? entries.get(String(key)) : null; },
    setItem(key, value) { entries.set(String(key), String(value)); },
    removeItem(key) { entries.delete(String(key)); },
    clear() { entries.clear(); }
  };
  const context = {
    localStorage,
    app: { cfg: { storageBackend } },
    clone: value => structuredClone(value),
    scrubPlaceholderData: value => value,
    normalizeCodexRecord: value => value,
    notify: () => {},
    console,
    Date,
    Map,
    Set,
    Promise,
    JSON,
    String,
    Array,
    Object,
    Number,
    Error
  };
  vm.createContext(context);
  vm.runInContext(`${source}\n;globalThis.__storage = { put, get, del, all, localMirrorValue, memStore, getStorageSystem };`, context, { filename: 'core/storage.js' });
  return { api: context.__storage, localStorage, entries };
}

// The mirror strips the API key without mutating the IndexedDB/in-memory value.
{
  const { api } = createHarness();
  const original = { k: 'cfg', v: { prov: 'openai', model: 'gpt-test', key: 'LOCAL-ONLY-SECRET' } };
  const mirrored = api.localMirrorValue('kv', original);
  assert.equal('key' in mirrored.v, false);
  assert.equal(original.v.key, 'LOCAL-ONLY-SECRET');
  assert.equal(mirrored.v.model, 'gpt-test');
  console.log('PASS executable LocalStorage mirror removes API key without mutating original config');
}

// LocalStorage-only persistence supports put/get/all/delete while requiring key re-entry.
{
  const { api, localStorage, entries } = createHarness('localstorage');
  await api.put('kv', { k: 'cfg', v: { prov: 'gemini', model: 'gemini-test', key: 'DO-NOT-PERSIST' } });
  const raw = localStorage.getItem('uwe15_kv_cfg');
  assert.ok(raw);
  assert.equal(JSON.stringify(JSON.parse(raw)).includes('DO-NOT-PERSIST'), false);
  api.memStore.kv.delete('cfg');
  const restored = await api.get('kv', 'cfg');
  assert.equal(restored.v.prov, 'gemini');
  assert.equal('key' in restored.v, false);
  const rows = await api.all('kv');
  assert.equal(rows.some(row => row.k === 'cfg'), true);
  await api.del('kv', 'cfg');
  assert.equal(localStorage.getItem('uwe15_kv_cfg'), null);
  assert.equal((await api.get('kv', 'cfg')), undefined);
  assert.equal(entries.size, 0);
  console.log('PASS executable LocalStorage-only put/get/all/delete round-trip excludes API credentials');
}

// Default IndexedDB mode falls back to the LocalStorage mirror when IndexedDB is unavailable.
{
  const { api, localStorage } = createHarness('indexeddb');
  await api.put('kv', { k: 'cfg', v: { prov: 'anthropic', model: 'claude-test', key: 'FALLBACK-SECRET' } });
  const raw = localStorage.getItem('uwe15_kv_cfg');
  assert.ok(raw, 'LocalStorage fallback record is written');
  assert.equal(raw.includes('FALLBACK-SECRET'), false);
  console.log('PASS executable IndexedDB-unavailable fallback writes a credential-free LocalStorage mirror');
}
