// Persistence: IndexedDB, falling back to localStorage, then memory. Use put/get/del/all only.
// DEBUG: lost saves -> check getStorageSystem(); quota toast -> warnStorageQuota.
// ------------------------------------------------------------
    const memStore = {
      kv: new Map(),
      turns: new Map(),
      ents: new Map(),
      codex: new Map()
    };

    const IDB_NAME = 'uwe_v15_db';
    const IDB_VERSION = 2;
    let idbHandlePromise = null;
    let quotaWarnedThisSession = false;
    // Very short-lived read-through cache: coalesces simultaneous paints and
    // avoids repeating getAll() while no write has changed the store.
    const storeReadCache = new Map();
    const storeReadInFlight = new Map();
    const storeReadRevision = new Map();
    const STORE_READ_CACHE_MS = 120;
    function invalidateStoreReadCache(store) {
      const stores = store ? [store] : ['kv', 'turns', 'ents', 'codex'];
      for (const name of stores) {
        storeReadCache.delete(name);
        storeReadInFlight.delete(name);
        storeReadRevision.set(name, (storeReadRevision.get(name) || 0) + 1);
      }
    }
    if (typeof window !== 'undefined') {
      window.addEventListener('storage', event => {
        const key = String(event.key || '');
        const match = key.match(/^uwe(?:15|14a|13c)_([^_]+)_/);
        if (match) invalidateStoreReadCache(match[1]);
      });
    }

    // one-time toast when browser storage is full
    function warnStorageQuota(detail = '') {
      if (quotaWarnedThisSession) return;
      quotaWarnedThisSession = true;
      notify(`Storage warning${detail ? ': ' + detail : ''} — export a backup if the problem persists`);
    }

    // localStorage write that survives quota errors
    function safeLocalStorageSet(key, valStr) {
      try {
        localStorage.setItem(key, valStr);
        return true;
      } catch (err) {
        const isQuota = err && (
          err.name === 'QuotaExceededError' ||
          err.name === 'NS_ERROR_DOM_QUOTA_REACHED' ||
          err.code === 22 ||
          err.code === 1014
        );
        if (isQuota) {
          warnStorageQuota('LocalStorage full');
        }
        return false;
      }
    }

    // Never mirror API credentials into LocalStorage. IndexedDB remains the primary
    // store; LocalStorage fallback intentionally requires the key to be re-entered.
    function localMirrorValue(store, value) {
      const copy = clone(value);
      if (store === 'kv' && copy?.k === 'cfg' && copy.v && typeof copy.v === 'object') {
        copy.v = { ...copy.v };
        delete copy.v.key;
      }
      return copy;
    }

    // which backend is live: 'idb', 'local' or 'memory'
    function getStorageSystem() {
      try {
        const chosen = app?.cfg?.storageBackend || localStorage.getItem('uwe_storage_backend') || 'indexeddb';
        if (chosen === 'localstorage') return 'localstorage';
        if (chosen === 'indexeddb_only') return 'indexeddb_only';
        return 'indexeddb';
      } catch (_) {
        return 'indexeddb';
      }
    }

    // opens/creates the IndexedDB (stores: turns, ents, codex, ...)
    function openIDB() {
      if (typeof indexedDB === 'undefined') return Promise.resolve(null);
      if (idbHandlePromise) return idbHandlePromise;
      idbHandlePromise = new Promise((resolve) => {
        try {
          const req = indexedDB.open(IDB_NAME, IDB_VERSION);
          req.onupgradeneeded = () => {
            const db = req.result;
            if (!db.objectStoreNames.contains('kv')) db.createObjectStore('kv', { keyPath: 'k' });
            if (!db.objectStoreNames.contains('turns')) db.createObjectStore('turns', { keyPath: 'id' });
            if (!db.objectStoreNames.contains('ents')) db.createObjectStore('ents', { keyPath: 'id' });
            if (!db.objectStoreNames.contains('codex')) db.createObjectStore('codex', { keyPath: 'id' });
          };
          req.onsuccess = () => {
            const db = req.result;
            db.onversionchange = () => {
              try { db.close(); } catch (_) {}
              idbHandlePromise = null;
            };
            resolve(db);
          };
          req.onblocked = () => {
            notify('Database upgrade is blocked by another open UWE tab. Close older tabs and retry.');
          };
          req.onerror = () => {
            idbHandlePromise = null;
            resolve(null);
          };
        } catch (_) {
          resolve(null);
        }
      });
      return idbHandlePromise;
    }

    // IndexedDB write, one record
    async function idbPut(store, val) {
      const db = await openIDB();
      if (!db) throw new Error('IndexedDB is unavailable');
      return new Promise((resolve, reject) => {
        try {
          const tx = db.transaction(store, 'readwrite');
          tx.objectStore(store).put(clone(val));
          tx.oncomplete = () => resolve(true);
          tx.onerror = () => reject(tx.error || new Error('IndexedDB write failed'));
          tx.onabort = () => reject(tx.error || new Error('IndexedDB write was aborted'));
        } catch (err) { reject(err); }
      });
    }

    // IndexedDB write, many records in one transaction
    async function idbPutMany(store, values) {
      const db = await openIDB();
      if (!db) throw new Error('IndexedDB is unavailable');
      return new Promise((resolve, reject) => {
        try {
          const tx = db.transaction(store, 'readwrite');
          const objectStore = tx.objectStore(store);
          for (const value of values) objectStore.put(clone(value));
          tx.oncomplete = () => resolve(true);
          tx.onerror = () => reject(tx.error || new Error('IndexedDB batch write failed'));
          tx.onabort = () => reject(tx.error || new Error('IndexedDB batch write was aborted'));
        } catch (err) { reject(err); }
      });
    }

    // IndexedDB read by key
    async function idbGet(store, key) {
      const db = await openIDB();
      if (!db) throw new Error('IndexedDB is unavailable');
      return new Promise((resolve, reject) => {
        try {
          const tx = db.transaction(store, 'readonly');
          const req = tx.objectStore(store).get(key);
          req.onsuccess = () => resolve(req.result ? clone(req.result) : undefined);
          req.onerror = () => reject(req.error || new Error('IndexedDB read failed'));
          tx.onabort = () => reject(tx.error || new Error('IndexedDB read was aborted'));
        } catch (err) { reject(err); }
      });
    }

    // IndexedDB delete by key
    async function idbDel(store, key) {
      const db = await openIDB();
      if (!db) throw new Error('IndexedDB is unavailable');
      return new Promise((resolve, reject) => {
        try {
          const tx = db.transaction(store, 'readwrite');
          tx.objectStore(store).delete(key);
          tx.oncomplete = () => resolve(true);
          tx.onerror = () => reject(tx.error || new Error('IndexedDB delete failed'));
          tx.onabort = () => reject(tx.error || new Error('IndexedDB delete was aborted'));
        } catch (err) { reject(err); }
      });
    }

    // IndexedDB read of a whole store
    async function idbAll(store) {
      const db = await openIDB();
      if (!db) throw new Error('IndexedDB is unavailable');
      return new Promise((resolve, reject) => {
        try {
          const tx = db.transaction(store, 'readonly');
          const req = tx.objectStore(store).getAll();
          req.onsuccess = () => resolve(Array.isArray(req.result) ? req.result.map(clone) : []);
          req.onerror = () => reject(req.error || new Error('IndexedDB list failed'));
          tx.onabort = () => reject(tx.error || new Error('IndexedDB list was aborted'));
        } catch (err) { reject(err); }
      });
    }

    // Atomically replaces campaign stores and the state record when IndexedDB is
    // available. Returns false for non-IDB backends so the caller can use its
    // snapshot-and-rollback fallback. Settings/profile/undo keys are untouched.
    async function replaceCampaignData(next, nextState, previous = {}, expectedRevision) {
      const backend = getStorageSystem();
      if (backend !== 'indexeddb' && backend !== 'indexeddb_only') return false;
      const db = await openIDB();
      if (!db) {
        if (backend === 'indexeddb_only') throw new Error('IndexedDB is unavailable; campaign replacement was not started.');
        return false;
      }
      const expected = Math.max(0, Number(expectedRevision ?? previous.campaignRevision?.v) || 0);
      let nextRevision = expected + 1;
      const stores = ['turns', 'ents', 'codex', 'kv'];
      await new Promise((resolve, reject) => {
        let tx, conflict = false, writeError = null;
        try {
          tx = db.transaction(stores, 'readwrite');
          const kv = tx.objectStore('kv');
          const revisionRequest = kv.get('campaignRevision');
          revisionRequest.onsuccess = () => {
            try {
              const current = Math.max(0, Number(revisionRequest.result?.v) || 0);
              if (current !== expected) {
                conflict = true;
                try { tx.abort(); } catch (_) {}
                return;
              }
              nextRevision = current + 1;
              for (const store of ['turns', 'ents', 'codex']) {
                const objectStore = tx.objectStore(store);
                objectStore.clear();
                for (const row of (next[store] || [])) objectStore.put(clone(row));
              }
              if (nextState === undefined || nextState === null) kv.delete('state');
              else kv.put({ k: 'state', v: clone(nextState) });
              kv.put({ k: 'campaignRevision', v: nextRevision });
            } catch (error) {
              writeError = error;
              try { tx.abort(); } catch (_) {}
            }
          };
          revisionRequest.onerror = () => { try { tx.abort(); } catch (_) {} };
          tx.oncomplete = () => resolve(true);
          tx.onerror = tx.onabort = () => {
            if (conflict) {
              const error = new Error('This campaign was changed in another UWE tab. Reload the campaign before replacing or importing it.');
              error.code = 'UWE_SAVE_CONFLICT';
              reject(error);
            } else reject(writeError || tx.error || new Error('Atomic campaign replacement failed.'));
          };
        } catch (err) {
          try { tx?.abort(); } catch (_) {}
          reject(err);
        }
      });
      for (const store of ['turns', 'ents', 'codex']) {
        memStore[store].clear();
        for (const row of (next[store] || [])) memStore[store].set(row.id, clone(row));
        if (backend !== 'indexeddb_only') {
          for (const row of (previous[store] || [])) {
            try { localStorage.removeItem(`uwe15_${store}_${row.id}`); localStorage.removeItem(`uwe14a_${store}_${row.id}`); localStorage.removeItem(`uwe13c_${store}_${row.id}`); } catch (_) {}
          }
          for (const row of (next[store] || [])) safeLocalStorageSet(`uwe15_${store}_${row.id}`, JSON.stringify(localMirrorValue(store, row)));
        }
      }
      if (nextState === undefined || nextState === null) {
        memStore.kv.delete('state');
        if (backend !== 'indexeddb_only') {
          try { localStorage.removeItem('uwe15_kv_state'); localStorage.removeItem('uwe14a_kv_state'); localStorage.removeItem('uwe13c_kv_state'); } catch (_) {}
        }
      } else {
        const stateRecord = { k: 'state', v: clone(nextState) };
        memStore.kv.set('state', stateRecord);
        if (backend !== 'indexeddb_only') safeLocalStorageSet('uwe15_kv_state', JSON.stringify(localMirrorValue('kv', stateRecord)));
      }
      const revisionRecord = { k: 'campaignRevision', v: nextRevision };
      memStore.kv.set('campaignRevision', revisionRecord);
      if (backend !== 'indexeddb_only') safeLocalStorageSet('uwe15_kv_campaignRevision', JSON.stringify(revisionRecord));
      invalidateStoreReadCache();
      return nextRevision;
    }

    // Atomic optimistic compare-and-write for the primary campaign snapshot.
    async function putCampaignSnapshot(records, expectedRevision = 0) {
      const backend = getStorageSystem();
      const expected = Math.max(0, Number(expectedRevision) || 0);
      if (backend === 'indexeddb' || backend === 'indexeddb_only') {
        const db = await openIDB();
        if (db) return new Promise((resolve, reject) => {
          let tx, conflict = false, nextRevision = expected + 1;
          try {
            tx = db.transaction('kv', 'readwrite');
            const store = tx.objectStore('kv');
            const request = store.get('campaignRevision');
            request.onsuccess = () => {
              const current = Math.max(0, Number(request.result?.v) || 0);
              if (current !== expected) { conflict = true; try { tx.abort(); } catch (_) {} return; }
              nextRevision = current + 1;
              for (const record of records) store.put(scrubPlaceholderData(clone(record)));
              store.put({ k: 'campaignRevision', v: nextRevision });
            };
            request.onerror = () => { try { tx.abort(); } catch (_) {} };
            tx.oncomplete = () => {
              for (const record of records) {
                memStore.kv.set(record.k, clone(record));
                if (backend !== 'indexeddb_only') safeLocalStorageSet(`uwe15_kv_${record.k}`, JSON.stringify(localMirrorValue('kv', record)));
              }
              const revisionRecord = { k: 'campaignRevision', v: nextRevision };
              memStore.kv.set('campaignRevision', revisionRecord);
              if (backend !== 'indexeddb_only') safeLocalStorageSet('uwe15_kv_campaignRevision', JSON.stringify(revisionRecord));
              invalidateStoreReadCache('kv'); resolve(nextRevision);
            };
            tx.onerror = tx.onabort = () => {
              if (conflict) { const error = new Error('This campaign was changed in another UWE tab. Reload the campaign before saving again.'); error.code = 'UWE_SAVE_CONFLICT'; reject(error); }
              else reject(tx.error || new Error('Campaign snapshot transaction failed.'));
            };
          } catch (error) { reject(error); }
        });
        if (backend === 'indexeddb_only') throw new Error('IndexedDB is unavailable; campaign save was not written.');
      }
      // Compatibility path: revision check is best-effort outside IndexedDB.
      const currentRecord = await get('kv', 'campaignRevision');
      const current = Math.max(0, Number(currentRecord?.v) || 0);
      if (current !== expected) { const error = new Error('This campaign was changed in another UWE tab. Reload the campaign before saving again.'); error.code = 'UWE_SAVE_CONFLICT'; throw error; }
      await putMany('kv', records);
      const nextRevision = current + 1;
      await put('kv', { k: 'campaignRevision', v: nextRevision });
      return nextRevision;
    }

    // backend-agnostic bulk write (falls back if IDB fails)
    async function putMany(store, values) {
      const valid = (Array.isArray(values) ? values : []).filter(v => v && typeof v === 'object')
        .map(v => scrubPlaceholderData(clone(v)));
      if (!valid.length) return;
      const backend = getStorageSystem();
      let persisted = false;
      if (backend === 'indexeddb' || backend === 'indexeddb_only') {
        try {
          await idbPutMany(store, valid);
          persisted = true;
        } catch (err) {
          if (backend === 'indexeddb_only') throw err;
          warnStorageQuota('IndexedDB unavailable; using LocalStorage backup');
        }
      }
      if (!persisted || backend !== 'indexeddb_only') {
        let localOk = true;
        if (backend !== 'indexeddb_only') {
          for (const value of valid) {
            const key = store === 'kv' ? value.k : value.id;
            if (key === undefined || key === null || key === '') continue;
            const ok = safeLocalStorageSet(`uwe15_${store}_${key}`, JSON.stringify(localMirrorValue(store, value)));
            if (!ok) localOk = false;
          }
        }
        if (!persisted && !localOk) throw new Error('Could not persist records to IndexedDB or LocalStorage');
      }
      for (const value of valid) {
        const key = store === 'kv' ? value.k : value.id;
        if (key !== undefined && key !== null && key !== '') memStore[store].set(key, clone(value));
      }
      invalidateStoreReadCache(store);
    }

    // flushes the in-memory fallback store into a newly available backend
    async function syncMemStoreToBackend(targetBackend = getStorageSystem()) {
      // Migrate the union of cached, IndexedDB and legacy/localStorage records.
      // Never treat a partially populated in-memory cache as the complete database.
      for (const store of ['kv', 'turns', 'ents', 'codex']) {
        const merged = new Map();
        const keyOf = item => store === 'kv' ? item?.k : item?.id;
        try {
          for (const item of await idbAll(store)) {
            const cleaned = scrubPlaceholderData(clone(item));
            const key = keyOf(cleaned);
            if (key !== undefined && key !== null && key !== '') merged.set(key, cleaned);
          }
        } catch (_) {
          // Legacy LocalStorage and the in-session cache remain valid migration sources.
        }
        try {
          const prefixes = [`uwe15_${store}_`, `uwe14a_${store}_`, `uwe13c_${store}_`];
          for (let i = 0; i < localStorage.length; i++) {
            const storageKey = localStorage.key(i);
            if (!storageKey || !prefixes.some(prefix => storageKey.startsWith(prefix))) continue;
            try {
              const item = scrubPlaceholderData(JSON.parse(localStorage.getItem(storageKey)));
              const key = keyOf(item);
              if (key !== undefined && key !== null && key !== '' && !merged.has(key)) merged.set(key, item);
            } catch (_) {}
          }
        } catch (_) {}
        for (const [key, item] of memStore[store]) merged.set(key, scrubPlaceholderData(clone(item)));
        for (const [key, item] of merged) {
          memStore[store].set(key, clone(item));
          if (targetBackend === 'indexeddb' || targetBackend === 'indexeddb_only') await idbPut(store, item);
          if (targetBackend !== 'indexeddb_only') {
            const ok = safeLocalStorageSet(`uwe15_${store}_${key}`, JSON.stringify(localMirrorValue(store, item)));
            if (!ok && targetBackend === 'localstorage') throw new Error(`Could not migrate ${store} record ${key} to LocalStorage`);
          }
        }
      }
    }

    // backend-agnostic write; USE THESE (put/get/del/all), not idb* directly
    async function put(store, val) {
      if (!val || typeof val !== 'object') return;
      val = scrubPlaceholderData(clone(val));
      if (store === 'codex') val = normalizeCodexRecord(val);
      if (!val) return;
      const key = store === 'kv' ? val.k : val.id;
      if (key === undefined || key === null || key === '') return;
      const backend = getStorageSystem();
      let persisted = false;
      if (backend === 'indexeddb' || backend === 'indexeddb_only') {
        try { await idbPut(store, val); persisted = true; }
        catch (err) {
          if (backend === 'indexeddb_only') throw err;
          warnStorageQuota('IndexedDB unavailable; using LocalStorage backup');
        }
      }
      if (backend !== 'indexeddb_only') {
        const localOk = safeLocalStorageSet(`uwe15_${store}_${key}`, JSON.stringify(localMirrorValue(store, val)));
        if (!persisted && !localOk) throw new Error(`Could not persist ${store} record ${key}`);
      }
      memStore[store].set(key, clone(val));
      invalidateStoreReadCache(store);
    }

    // backend-agnostic read
    async function get(store, key) {
      if (memStore[store].has(key)) return scrubPlaceholderData(clone(memStore[store].get(key)));
      const backend = getStorageSystem();
      if (backend === 'indexeddb' || backend === 'indexeddb_only') {
        try {
          const fromIdb = await idbGet(store, key);
          if (fromIdb !== undefined) {
            const cleaned = scrubPlaceholderData(clone(fromIdb));
            memStore[store].set(key, clone(cleaned));
            return cleaned;
          }
        } catch (err) {
          if (backend === 'indexeddb_only') throw err;
          warnStorageQuota('IndexedDB read failed; checking LocalStorage backup');
        }
      }
      if (backend === 'indexeddb_only') return undefined;
      try {
        const raw = localStorage.getItem(`uwe15_${store}_${key}`) || localStorage.getItem(`uwe14a_${store}_${key}`) || localStorage.getItem(`uwe13c_${store}_${key}`);
        if (raw) {
          const parsed = scrubPlaceholderData(JSON.parse(raw));
          memStore[store].set(key, clone(parsed));
          if (backend === 'indexeddb') {
            try { await idbPut(store, parsed); } catch (_) {}
          }
          return parsed;
        }
      } catch (err) {
        // An explicitly selected LocalStorage backend must not turn read errors
        // into an apparently empty campaign snapshot during replacement.
        if (backend === 'localstorage') throw err;
      }
      return undefined;
    }

    // backend-agnostic delete
    async function del(store, key) {
      const backend = getStorageSystem();
      if (backend === 'indexeddb' || backend === 'indexeddb_only') {
        try { await idbDel(store, key); }
        catch (err) {
          if (backend === 'indexeddb_only') throw err;
          warnStorageQuota('IndexedDB delete failed; removing LocalStorage backup');
        }
      }
      if (backend !== 'indexeddb_only') {
        try {
          localStorage.removeItem(`uwe15_${store}_${key}`);
          localStorage.removeItem(`uwe14a_${store}_${key}`);
          localStorage.removeItem(`uwe13c_${store}_${key}`);
        } catch (err) {
          // In LocalStorage-only mode, a failed delete means replacement cannot
          // be considered successful: stale rows could reappear on the next read.
          if (backend === 'localstorage') throw err;
        }
      }
      memStore[store].delete(key);
      invalidateStoreReadCache(store);
    }

    // backend-agnostic read of every record in a store
    async function allUncached(store) {
      const merged = new Map();
      const keyOf = item => store === 'kv' ? item?.k : item?.id;
      const backend = getStorageSystem();
      if (backend === 'indexeddb' || backend === 'indexeddb_only') {
        try {
          for (const item of await idbAll(store)) {
            const cleaned = scrubPlaceholderData(clone(item));
            const key = keyOf(cleaned);
            if (key !== undefined && key !== null && key !== '') merged.set(key, cleaned);
          }
        } catch (err) {
          if (backend === 'indexeddb_only') throw err;
          warnStorageQuota('IndexedDB list failed; checking LocalStorage backup');
        }
      }
      if (backend !== 'indexeddb_only') {
        try {
          const prefixes = [`uwe15_${store}_`, `uwe14a_${store}_`, `uwe13c_${store}_`];
          for (let i = 0; i < localStorage.length; i++) {
            const storageKey = localStorage.key(i);
            if (!storageKey || !prefixes.some(prefix => storageKey.startsWith(prefix))) continue;
            try {
              const item = scrubPlaceholderData(JSON.parse(localStorage.getItem(storageKey)));
              const key = keyOf(item);
              if (key !== undefined && key !== null && key !== '' && !merged.has(key)) merged.set(key, clone(item));
            } catch (err) {
              if (backend === 'localstorage') throw err;
            }
          }
        } catch (err) {
          if (backend === 'localstorage') throw err;
        }
      }
      // Session cache contains the newest values written during this session.
      for (const [key, item] of memStore[store]) merged.set(key, scrubPlaceholderData(clone(item)));
      for (const [key, item] of merged) memStore[store].set(key, clone(item));
      return [...merged.values()];
    }

    async function all(store) {
      const now = Date.now();
      const cached = storeReadCache.get(store);
      if (cached && (now - cached.at) <= STORE_READ_CACHE_MS) return clone(cached.value);
      const pending = storeReadInFlight.get(store);
      if (pending) return clone(await pending);
      const revision = storeReadRevision.get(store) || 0;
      const request = allUncached(store);
      storeReadInFlight.set(store, request);
      try {
        const value = await request;
        if ((storeReadRevision.get(store) || 0) === revision) {
          storeReadCache.set(store, { at: Date.now(), value: clone(value) });
        }
        return value;
      } finally {
        if (storeReadInFlight.get(store) === request) storeReadInFlight.delete(store);
      }
    }
