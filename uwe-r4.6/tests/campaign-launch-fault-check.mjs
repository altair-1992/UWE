import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const source = fs.readFileSync(path.join(root, 'app/save-io.js'), 'utf8');
const start = source.indexOf('    function prepareCampaignRecords(next) {');
const end = source.indexOf('    Object.assign(app, {', start);
assert.ok(start >= 0 && end > start, 'campaign replacement helpers are present');
const helperSource = `${source.slice(start, end)}\nglobalThis.__campaignTest = { prepareCampaignRecords, snapshotCampaignRecords, restoreCampaignRecords, replaceCampaignRecords };`;

function makeHarness({ failOperation = null } = {}) {
  const stores = {
    kv: new Map([['state', { k: 'state', v: { campaign: 'old' } }]]),
    turns: new Map([['turn-old', { id: 'turn-old', text: 'old turn' }]]),
    ents: new Map([['npc-old', { id: 'npc-old', name: 'Old NPC' }]]),
    codex: new Map([['codex-old', { id: 'codex-old', title: 'Old lore' }]])
  };
  const failures = new Map();
  const clone = value => value === undefined ? undefined : structuredClone(value);
  const all = async store => [...stores[store].values()].map(clone);
  const get = async (store, key) => clone(stores[store].get(key));
  const maybeFail = (operation, store, key) => {
    const label = `${operation}:${store}:${key}`;
    if (failOperation?.(label)) throw new Error(`Injected ${label} failure`);
    const remaining = failures.get(label) || 0;
    if (remaining > 0) {
      failures.set(label, remaining - 1);
      throw new Error(`Injected ${label} failure`);
    }
  };
  const put = async (store, row) => {
    const key = store === 'kv' ? row.k : row.id;
    maybeFail('put', store, key);
    stores[store].set(key, clone(row));
  };
  const del = async (store, key) => {
    maybeFail('del', store, key);
    stores[store].delete(key);
  };
  const replaceCampaignData = async () => false; // exercise the snapshot/rollback backend
  const context = { clone, all, get, put, del, replaceCampaignData, normalizeCodexRecord: x => x };
  vm.runInNewContext(helperSource, context, { filename: 'save-io-campaign-helpers.vm.js' });
  return { api: context.__campaignTest, stores, failures };
}

// A mid-replacement write failure must restore every old campaign store and state.
{
  const h = makeHarness();
  h.failures.set('put:ents:npc-new', 1);
  await assert.rejects(
    h.api.replaceCampaignRecords({
      turns: [{ id: 'turn-new', text: 'new turn' }],
      ents: [{ id: 'npc-new', name: 'New NPC' }],
      codex: [{ id: 'codex-new', title: 'New lore' }]
    }, { campaign: 'new' }),
    /previous campaign was restored/
  );
  assert.deepEqual([...h.stores.turns.keys()], ['turn-old']);
  assert.deepEqual([...h.stores.ents.keys()], ['npc-old']);
  assert.deepEqual([...h.stores.codex.keys()], ['codex-old']);
  assert.deepEqual(h.stores.kv.get('state').v, { campaign: 'old' });
  console.log('PASS fallback replacement restores old turns, entities, codex and state after an injected write failure');
}

// If rollback itself fails, the caller must receive an explicit recovery warning.
{
  const h = makeHarness();
  h.failures.set('put:ents:npc-new', 1);
  h.failures.set('put:ents:npc-old', 1);
  await assert.rejects(
    h.api.replaceCampaignRecords({ turns: [], ents: [{ id: 'npc-new', name: 'New NPC' }], codex: [] }, { campaign: 'new' }),
    /automatic rollback also failed/
  );
  console.log('PASS incomplete rollback is surfaced as an actionable recovery error');
}

// Validation must reject duplicate record IDs before any storage mutation.
{
  const h = makeHarness();
  await assert.rejects(
    h.api.replaceCampaignRecords({ turns: [], ents: [{ id: 'dup' }, { id: 'dup' }], codex: [] }, { campaign: 'new' }),
    /Duplicate record ID in ents/
  );
  assert.deepEqual([...h.stores.turns.keys()], ['turn-old']);
  assert.deepEqual([...h.stores.ents.keys()], ['npc-old']);
  console.log('PASS malformed candidate records are rejected before storage mutation');
}

// Source assertions cover the LocalStorage-only failure propagation added for safe snapshots.
{
  const storage = fs.readFileSync(path.join(root, 'core/storage.js'), 'utf8');
  assert.ok(storage.includes("if (backend === 'localstorage') throw err;"), 'LocalStorage-only read/delete failures propagate');
  assert.ok(storage.includes('stale rows could reappear on the next read'), 'LocalStorage delete failure rationale is documented');
  console.log('PASS LocalStorage-only read and delete failures are no longer silently treated as success');
}

// Exercise the actual LocalStorage-only storage helpers with injected browser-storage errors.
{
  const storageSource = fs.readFileSync(path.join(root, 'core/storage.js'), 'utf8');
  const extract = (from, to) => {
    const a = storageSource.indexOf(from);
    const b = storageSource.indexOf(to, a);
    assert.ok(a >= 0 && b > a, `storage helper found: ${from}`);
    return storageSource.slice(a, b);
  };
  const memStore = { kv: new Map(), turns: new Map(), ents: new Map(), codex: new Map() };
  const localStorage = {
    get length() { throw new Error('Injected LocalStorage enumeration failure'); },
    getItem() { throw new Error('Injected LocalStorage read failure'); },
    removeItem() { throw new Error('Injected LocalStorage delete failure'); },
    key() { return null; }
  };
  const context = {
    memStore,
    localStorage,
    getStorageSystem: () => 'localstorage',
    clone: value => value === undefined ? undefined : structuredClone(value),
    scrubPlaceholderData: value => value,
    invalidateStoreReadCache: () => {},
    idbGet: async () => undefined,
    idbDel: async () => true,
    idbAll: async () => []
  };
  const helpers = [
    extract('    async function get(store, key) {', '    // backend-agnostic delete'),
    extract('    async function del(store, key) {', '    // backend-agnostic read of every record'),
    extract('    async function allUncached(store) {', '    async function all(store) {')
  ].join('\n');
  vm.runInNewContext(`${helpers}\nglobalThis.__storageTest = { get, del, allUncached };`, context, { filename: 'storage-local-faults.vm.js' });
  await assert.rejects(context.__storageTest.get('ents', 'npc-1'), /Injected LocalStorage read failure/);
  await assert.rejects(context.__storageTest.del('ents', 'npc-1'), /Injected LocalStorage delete failure/);
  await assert.rejects(context.__storageTest.allUncached('ents'), /Injected LocalStorage enumeration failure/);
  console.log('PASS real LocalStorage-only get, delete and enumeration helpers propagate injected storage failures');
}

// Exercise replaceCampaignData's transaction orchestration with a deterministic IndexedDB transaction double.
{
  const storageSource = fs.readFileSync(path.join(root, 'core/storage.js'), 'utf8');
  const a = storageSource.indexOf('    async function replaceCampaignData(next, nextState, previous = {}, expectedRevision) {');
  const b = storageSource.indexOf('    // backend-agnostic bulk write', a);
  assert.ok(a >= 0 && b > a, 'IndexedDB campaign replacement helper is present');
  const helperSource = storageSource.slice(a, b);

  function makeIDB({ failStore = null } = {}) {
    const data = {
      turns: new Map([['turn-old', { id: 'turn-old' }]]),
      ents: new Map([['npc-old', { id: 'npc-old' }]]),
      codex: new Map([['codex-old', { id: 'codex-old' }]]),
      kv: new Map([['state', { k: 'state', v: { campaign: 'old' } }], ['campaignRevision', { k: 'campaignRevision', v: 0 }]])
    };
    const db = {
      transaction(names) {
        const staged = Object.fromEntries(names.map(name => [name, new Map([...data[name]].map(([k, v]) => [k, structuredClone(v)]))]));
        const tx = { error: null, aborted: false };
        tx.objectStore = store => ({
          clear() { staged[store].clear(); },
          get(key) {
            const request = { result: undefined, onsuccess: null, onerror: null };
            queueMicrotask(() => { request.result = staged[store].get(key); request.onsuccess?.(); queueMicrotask(() => {
              if (tx.aborted) { tx.onabort?.(); return; }
              for (const name of names) data[name] = staged[name];
              tx.oncomplete?.();
            }); });
            return request;
          },
          put(value) {
            if (store === failStore) {
              tx.error = new Error(`Injected IndexedDB request failure in ${store}`);
              queueMicrotask(() => { tx.aborted = true; tx.onabort?.(); });
              return;
            }
            const key = store === 'kv' ? value.k : value.id;
            staged[store].set(key, structuredClone(value));
          },
          delete(key) { staged[store].delete(key); }
        });
        tx.abort = () => { tx.aborted = true; };
        return tx;
      }
    };
    return { db, data };
  }

  async function run({ failStore = null } = {}) {
    const { db, data } = makeIDB({ failStore });
    const memStore = { kv: new Map(), turns: new Map(), ents: new Map(), codex: new Map() };
    const local = new Map();
    const localStorage = { setItem: (k, v) => local.set(k, v), removeItem: k => local.delete(k) };
    const context = {
      getStorageSystem: () => 'indexeddb',
      openIDB: async () => db,
      clone: value => value === undefined ? undefined : structuredClone(value),
      memStore,
      localStorage,
      localMirrorValue: (_store, value) => value,
      safeLocalStorageSet: (key, value) => { local.set(key, value); return true; },
      invalidateStoreReadCache: () => {}
    };
    vm.runInNewContext(`${helperSource}\nglobalThis.__replaceCampaignData = replaceCampaignData;`, context, { filename: 'storage-idb-replacement.vm.js' });
    return { replace: context.__replaceCampaignData, data, memStore, local };
  }

  {
    const h = await run();
    const committed = await h.replace({
      turns: [{ id: 'turn-new' }],
      ents: [{ id: 'npc-new' }],
      codex: [{ id: 'codex-old', title: 'Preserved lore' }]
    }, { campaign: 'new' }, {
      turns: [{ id: 'turn-old' }], ents: [{ id: 'npc-old' }], codex: [{ id: 'codex-old' }]
    });
    assert.equal(committed, 1, 'successful replacement advances revision');
    assert.deepEqual([...h.data.turns.keys()], ['turn-new']);
    assert.deepEqual([...h.data.ents.keys()], ['npc-new']);
    assert.deepEqual(h.data.codex.get('codex-old'), { id: 'codex-old', title: 'Preserved lore' });
    assert.deepEqual(h.data.kv.get('state').v, { campaign: 'new' });
    assert.equal(h.data.kv.get('campaignRevision').v, 1);
    await assert.rejects(h.replace({ turns: [{ id: 'stale' }], ents: [], codex: [] }, { campaign: 'stale' }, {}, 0), error => error?.code === 'UWE_SAVE_CONFLICT');
    assert.deepEqual([...h.data.turns.keys()], ['turn-new'], 'stale replacement cannot overwrite the committed campaign');
    console.log('PASS IndexedDB replacement commits turns, entities, codex, state and revision together; stale revision is rejected');
  }

  {
    const h = await run({ failStore: 'ents' });
    await assert.rejects(h.replace({
      turns: [{ id: 'turn-new' }], ents: [{ id: 'npc-new' }], codex: []
    }, { campaign: 'new' }, {}), /Injected IndexedDB request failure/);
    assert.deepEqual([...h.data.turns.keys()], ['turn-old']);
    assert.deepEqual([...h.data.ents.keys()], ['npc-old']);
    assert.deepEqual([...h.data.codex.keys()], ['codex-old']);
    assert.deepEqual(h.data.kv.get('state').v, { campaign: 'old' });
    assert.equal(h.data.kv.get('campaignRevision').v, 0);
    console.log('PASS injected IndexedDB transaction failure leaves every original store unchanged');
  }
}
