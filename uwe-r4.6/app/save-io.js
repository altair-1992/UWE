// app methods: export/import of full campaign saves.
// ------------------------------------------------------------
    // Campaign export / import.
    // Attached to `app` so it lives in its own file; methods still run with `this` = app.
    // Validate imported campaign rows without touching the active stores.
    function prepareCampaignRecords(next) {
      const stores = ['turns', 'ents', 'codex'];
      const prepared = {};
      for (const store of stores) {
        const rows = next?.[store] ?? [];
        if (!Array.isArray(rows)) throw new Error(`Invalid ${store} data in save file.`);
        if (rows.length > 100000) throw new Error(`The ${store} section is too large to import safely.`);
        const seen = new Set();
        prepared[store] = rows.map(row => {
          if (!row || typeof row !== 'object' || Array.isArray(row) ||
              !['string', 'number'].includes(typeof row.id) ||
              (typeof row.id === 'number' && !Number.isFinite(row.id)) ||
              String(row.id).trim() === '' || String(row.id).length > 512) {
            throw new Error(`Invalid record in ${store}.`);
          }
          const id = `${typeof row.id}:${String(row.id)}`;
          if (seen.has(id)) throw new Error(`Duplicate record ID in ${store}.`);
          seen.add(id);
          // Ensure each record can be safely persisted as structured JSON data.
          let encoded;
          try { encoded = JSON.stringify(row); } catch (_) { throw new Error(`A record in ${store} cannot be serialized.`); }
          if (encoded === undefined || encoded.length > 5_000_000) throw new Error(`A record in ${store} is invalid or too large.`);
          return JSON.parse(encoded);
        });
      }
      return prepared;
    }

    // Keep a complete rollback image, including the state record. IndexedDB uses
    // one multi-store transaction; fallback backends use explicit checked rollback.
    async function snapshotCampaignRecords() {
      return {
        stateRecord: await get('kv', 'state'),
        campaignRevision: await get('kv', 'campaignRevision'),
        turns: await all('turns'),
        ents: await all('ents'),
        codex: await all('codex')
      };
    }

    async function restoreCampaignRecords(snapshot, expectedRevision, owner = (typeof app !== 'undefined' ? app : null)) {
      const revision = Math.max(0, Number(expectedRevision ?? owner?._campaignRevision ?? snapshot.campaignRevision?.v) || 0);
      const current = await snapshotCampaignRecords();
      const restoredAtomically = await replaceCampaignData({
        turns: snapshot.turns || [], ents: snapshot.ents || [], codex: snapshot.codex || []
      }, snapshot.stateRecord ? snapshot.stateRecord.v : null, current, revision);
      if (restoredAtomically !== false) {
        if (owner) owner._campaignRevision = restoredAtomically;
        return;
      }
      const failures = [];
      for (const store of ['turns', 'ents', 'codex']) {
        try {
          for (const row of await all(store)) await del(store, row.id);
          for (const row of snapshot[store] || []) await put(store, row);
        } catch (err) { failures.push(`${store}: ${err?.message || err}`); }
      }
      try {
        if (snapshot.stateRecord) await put('kv', snapshot.stateRecord);
        else await del('kv', 'state');
        if (owner) owner._campaignRevision = await putCampaignSnapshot([
          { k: 'state', v: snapshot.stateRecord ? clone(snapshot.stateRecord.v) : null }
        ], revision);
      } catch (err) { failures.push(`state/revision: ${err?.message || err}`); }
      if (failures.length) throw new Error(failures.join('; '));
    }

    async function replaceCampaignRecords(next, nextState) {
      const owner = typeof app !== 'undefined' ? app : null;
      const prepared = prepareCampaignRecords(next);
      const previous = await snapshotCampaignRecords();
      const expectedRevision = Math.max(0, Number(owner?._campaignRevision ?? previous.campaignRevision?.v) || 0);
      try {
        const atomic = nextState !== undefined && nextState !== null
          ? await replaceCampaignData(prepared, nextState, previous, expectedRevision)
          : false;
        if (atomic !== false) {
          if (owner) owner._campaignRevision = atomic;
        } else {
          // LocalStorage/memory backends cannot make the record replacement atomic,
          // but reject an already-stale tab before touching any campaign records.
          const revisionRecord = await get('kv', 'campaignRevision');
          const currentRevision = Math.max(0, Number(revisionRecord?.v) || 0);
          if (currentRevision !== expectedRevision) {
            const conflict = new Error('This campaign was changed in another UWE tab. Reload the campaign before importing or replacing it.');
            conflict.code = 'UWE_SAVE_CONFLICT';
            throw conflict;
          }
          for (const store of ['turns', 'ents', 'codex']) {
            for (const row of previous[store]) await del(store, row.id);
            for (const row of prepared[store]) await put(store, row);
          }
          if (nextState !== undefined && nextState !== null) await put('kv', { k: 'state', v: clone(nextState) });
          if (owner) owner._campaignRevision = await putCampaignSnapshot([{ k: 'state', v: clone(nextState) }], expectedRevision);
        }
        return previous;
      } catch (err) {
        if (err?.code === 'UWE_SAVE_CONFLICT') throw err;
        try { await restoreCampaignRecords(previous, owner?._campaignRevision ?? expectedRevision, owner); }
        catch (rollbackErr) {
          throw new Error(`Campaign replacement failed (${err?.message || err}); automatic rollback also failed (${rollbackErr?.message || rollbackErr}). Do not close this tab; export/recover the stored campaign before continuing.`);
        }
        throw new Error(`Campaign replacement failed; the previous campaign was restored. ${err?.message || err}`);
      }
    }

    Object.assign(app, {
      // Exports the unnormalized raw state after a boot-recovery failure.
      async exportRecoveryBackup() {
        if (!this._recoveryMode || this._recoveryRawState === undefined) {
          notify('No raw recovery state is available.', 'error');
          return;
        }
        const payload = {
          format: 'uwe-recovery-backup',
          version: '1.9d',
          exportedAt: new Date().toISOString(),
          state: this._recoveryRawState,
          turns: await all('turns'),
          ents: await all('ents'),
          codex: await all('codex'),
          cfg: { ...this.cfg, key: '' }
        };
        const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = `uwe-recovery-backup-${Date.now()}.json`;
        a.click();
        setTimeout(() => URL.revokeObjectURL(a.href), 1000);
        this._recoveryBackupExported = true;
        notify('Raw recovery backup exported. You may now load a valid save or start a new world.');
      },

      // downloads the save; the API key is blanked
      async exportJSON() {
        sanitizeCampaignState(this.state);
        const turns = (await all('turns')).sort((a, b) => a.id - b.id);
        const ents = await all('ents');
        const codex = await all('codex');
        const payload = {
          version: '2.8',
          dataSchema: 'uwe-campaign-2.8',
          exportedAt: new Date().toISOString(),
          state: this.state,
          cfg: { ...this.cfg, key: '' },
          profile: this.profile,
          turns,
          ents,
          codex
        };
        const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = `uwe-save-${(this.state.char?.name || 'world').toLowerCase().replace(/[^a-z0-9]+/g, '-')}.json`;
        a.click();
        setTimeout(() => URL.revokeObjectURL(a.href), 1000);
        notify('Save exported');
      },

      // replaces everything with a save file
      async importJSON(file) {
        if (!file) return;
        if (this._recoveryMode && !this._recoveryBackupExported) throw new Error('Export the raw Recovery Backup before importing over the preserved campaign data.');
        if (Number(file.size) > 64 * 1024 * 1024) throw new Error('This save file is larger than the 64 MB import safety limit.');
        const text = await file.text();
        const data = JSON.parse(text);
        if (!data || typeof data !== 'object' || !data.state) {
          throw new Error('Invalid save file');
        }
        // Prepare and validate every imported component before mutating the active campaign.
        if (!data.state || typeof data.state !== 'object' || Array.isArray(data.state)) throw new Error('Invalid save file: campaign state must be an object.');
        const nextState = normalizeState(data.state);
        const prepared = prepareCampaignRecords({ turns: data.turns || [], ents: data.ents || [], codex: data.codex || [] });
        const nextCfg = data.cfg && typeof data.cfg === 'object' && !Array.isArray(data.cfg) ? { ...data.cfg } : null;
        const nextProfile = data.profile && typeof data.profile === 'object' && !Array.isArray(data.profile) ? { ...data.profile } : null;
        const previous = await replaceCampaignRecords(prepared, nextState);
        const previousState = clone(this.state), previousCfg = clone(this.cfg), previousProfile = clone(this.profile);
        const previousUndo = clone(this.undoStack || []);
        const previousRecovery = { mode: this._recoveryMode, backupExported: this._recoveryBackupExported, rawState: this._recoveryRawState };
        try {
          this._recoveryMode = false; this._recoveryBackupExported = false; this._recoveryRawState = null;
          this.state = nextState;
          this.undoStack = [];
          await this.saveUndoHistory();
          this.failedInput = ''; this.err = ''; this.draft = ''; this.scrollByTab = {};
          if (nextCfg) {
            // Never import API credentials or provider routing/model settings from an untrusted save.
            const blocked = new Set(['key', 'url', 'prov', 'model', 'narrationModel', 'recapModel', 'memoryModel']);
            for (const [key, value] of Object.entries(nextCfg)) if (!blocked.has(key)) this.cfg[key] = value;
            this.cfg.systemPrompts = normalizeSystemPrompts(this.cfg.systemPrompts);
            ensureStyleRules(this.cfg);
          }
          if (nextProfile) {
            for (const [key, value] of Object.entries(nextProfile)) {
              if (!['__proto__', 'prototype', 'constructor'].includes(key)) this.profile[key] = value;
            }
          }
          this.applyAppearance();
          await this.save();
          this.paint();
          notify('Save imported');
        } catch (err) {
          try {
            await restoreCampaignRecords(previous, this._campaignRevision ?? 0, this);
            this.state = previousState;
            this._recoveryMode = previousRecovery.mode;
            this._recoveryBackupExported = previousRecovery.backupExported;
            this._recoveryRawState = previousRecovery.rawState;
            this.undoStack = previousUndo;
            await this.saveUndoHistory();
            for (const key of Object.keys(this.cfg)) delete this.cfg[key];
            Object.assign(this.cfg, previousCfg);
            for (const key of Object.keys(this.profile)) delete this.profile[key];
            Object.assign(this.profile, previousProfile);
            this.applyAppearance();
            await this.save();
          } catch (rollbackErr) {
            throw new Error(`Import failed (${err?.message || err}); rollback needs attention (${rollbackErr?.message || rollbackErr}).`);
          }
          throw err;
        }
      },
    });
