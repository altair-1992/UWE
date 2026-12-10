// app methods: profiles and multiple save slots. A profile holds many saves (campaigns); each save is a full snapshot
// (state + turns + entities + codex). Settings -> "Profiles & Saves" is the UI. Storage: kv 'profiles' (index) and kv 'slot:<profile>:<slot>'.
// DEBUG: a slot that will not load -> read its record with `await get('kv','slot:<profileId>:<slotId>')` in the console.
// -----------------------------------------------------------
    Object.assign(app, {
      // loads (or creates) the profile index; always call this first
      async ensureProfiles() {
        if (this.profiles) return this.profiles;
        let p = (await get('kv', 'profiles'))?.v;
        if (!p || !Array.isArray(p.list) || !p.list.length) p = { active: 'prof_default', activeSlot: '', list: [{ id: 'prof_default', name: 'Default', created: Date.now(), slots: [] }] };
        if (!p.list.some(x => x.id === p.active)) p.active = p.list[0].id;
        this.profiles = p;
        return p;
      },
      // writes the profile index
      async persistProfiles() { await put('kv', { k: 'profiles', v: clone(this.profiles) }); },
      // the currently selected profile object
      activeProfile() { return this.profiles.list.find(x => x.id === this.profiles.active); },
      // saves the CURRENT game into a slot (new slot when slotId is null)
      async saveSlot(slotId, name) {
        if (this._recoveryMode && !this._recoveryBackupExported) throw new Error('Export the raw Recovery Backup before saving a slot from recovery mode.');
        const P = await this.ensureProfiles(); const prof = this.activeProfile();
        sanitizeCampaignState(this.state);
        const turns = (await all('turns')).sort((a, b) => a.id - b.id);
        const id = slotId || ('slot_' + Date.now().toString(36));
        const old = prof.slots.find(s => s.id === id);
        const meta = { id, name: String(name || old?.name || 'Save').slice(0, 60), savedAt: Date.now(), world: getWorld(this.state).name || '', hero: this.state.char?.name || '', turns: turns.length, clock: formatClock(this.state, this.state.t || 0) };
        await put('kv', { k: `slot:${prof.id}:${id}`, v: { state: clone(this.state), turns: clone(turns), ents: clone(await all('ents')), codex: clone(await all('codex')) } });
        if (old) Object.assign(old, meta); else prof.slots.push(meta);
        P.activeSlot = id;
        await this.persistProfiles();
        return meta;
      },
      // v1.1: schedules a rotating slot autosave a moment after a turn finishes (debounced; waits while a turn is running)
      scheduleSlotAutosave() {
        if (this.cfg.slotAutosave === false || !this.state?.char) return;
        const every = cl(Math.round(Number(this.cfg.slotAutosaveEvery) || 1), 1, 50);   // v1.1b: only every N-th turn
        if (every > 1 && (this.state.n || 0) % every !== 0) return;
        clearTimeout(this._slotAutoTimer);
        this._slotAutoTimer = setTimeout(() => { this.runSlotAutosave().catch(e => console.warn('Slot autosave failed:', e)); }, 2500);
      },
      // writes the autosave ring (oldest ring slot is overwritten); never changes which slot is "active"; optionally also updates the active manual slot
      async runSlotAutosave() {
        if (this._slotAutoRunning || !this.state?.char) return;
        if (this.busy) { this.scheduleSlotAutosave(); return; }
        this._slotAutoRunning = true;
        try {
          const P = await this.ensureProfiles(); const prof = this.activeProfile();
          const keep = cl(Math.round(Number(this.cfg.slotAutosaveKeep) || 3), 1, 10);
          const prevActive = P.activeSlot;
          let ring = prof.slots.filter(s => s.auto).sort((a, b) => a.savedAt - b.savedAt);
          while (ring.length > keep) { await this.deleteSlot(ring.shift().id); }
          P.activeSlot = prevActive;
          const target = ring.length >= keep ? ring[0].id : ('auto_' + Date.now().toString(36));
          const name = `\u27f3 Autosave \u00b7 ${this.state.char.name || 'Hero'} \u00b7 Turn ${this.state.n || 0}`;
          await this.saveSlot(target, name);
          const slot = prof.slots.find(s => s.id === target); if (slot) slot.auto = true;
          P.activeSlot = prevActive;
          const active = prof.slots.find(s => s.id === prevActive && !s.auto);
          if (this.cfg.slotAutosaveActive === true && active) await this.saveSlot(active.id);
          P.activeSlot = prevActive;
          await this.persistProfiles();
        } finally { this._slotAutoRunning = false; }
      },
      // replaces the current game with a slot's snapshot (settings/API key are kept)
      async loadSlot(slotId) {
        if (this._recoveryMode && !this._recoveryBackupExported) throw new Error('Export the raw Recovery Backup before replacing the preserved campaign with a save slot.');
        const P = await this.ensureProfiles(); const prof = this.activeProfile();
        const d = (await get('kv', `slot:${prof.id}:${slotId}`))?.v;
        if (!d?.state) throw new Error('That save slot is empty or missing.');
        // Normalize and validate the slot before touching the active campaign.
        if (!d.state || typeof d.state !== 'object' || Array.isArray(d.state)) throw new Error('This save slot has invalid campaign state; the current campaign was left unchanged.');
        const nextState = normalizeState(clone(d.state));
        const prepared = prepareCampaignRecords({ turns: d.turns || [], ents: d.ents || [], codex: d.codex || [] });
        const previous = await replaceCampaignRecords(prepared, nextState);
        const previousState = clone(this.state), previousUndo = clone(this.undoStack || []), previousActiveSlot = P.activeSlot;
        const previousTransient = { failedInput: this.failedInput, err: this.err, draft: this.draft, scrollByTab: clone(this.scrollByTab || {}) };
        const previousRecovery = { mode: this._recoveryMode, backupExported: this._recoveryBackupExported, rawState: this._recoveryRawState };
        try {
          this._recoveryMode = false; this._recoveryBackupExported = false; this._recoveryRawState = null;
          this.state = nextState;
          this.undoStack = []; await this.saveUndoHistory();
          P.activeSlot = slotId; await this.persistProfiles();
          this.failedInput = ''; this.err = ''; this.draft = ''; this.scrollByTab = {};
          this.applyAppearance();
          await this.save();
        } catch (err) {
          try {
            await restoreCampaignRecords(previous);
            this.state = previousState;
            this._recoveryMode = previousRecovery.mode;
            this._recoveryBackupExported = previousRecovery.backupExported;
            this._recoveryRawState = previousRecovery.rawState;
            this.undoStack = previousUndo;
            await this.saveUndoHistory();
            this.failedInput = previousTransient.failedInput;
            this.err = previousTransient.err;
            this.draft = previousTransient.draft;
            this.scrollByTab = previousTransient.scrollByTab;
            P.activeSlot = previousActiveSlot;
            await this.persistProfiles();
            this.applyAppearance();
            await this.save();
          } catch (rollbackErr) {
            throw new Error(`Loading this slot failed (${err?.message || err}); rollback needs attention (${rollbackErr?.message || rollbackErr}).`);
          }
          throw err;
        }
      },
      // renames a slot
      async renameSlot(slotId, name) { const s = this.activeProfile().slots.find(x => x.id === slotId); if (s && name) { s.name = String(name).slice(0, 60); await this.persistProfiles(); } },
      // deletes a slot and its snapshot
      async deleteSlot(slotId) {
        const prof = this.activeProfile();
        await del('kv', `slot:${prof.id}:${slotId}`);
        prof.slots = prof.slots.filter(x => x.id !== slotId);
        if (this.profiles.activeSlot === slotId) this.profiles.activeSlot = '';
        await this.persistProfiles();
      },
      // creates a profile and makes it active
      async newProfile(name) {
        const P = await this.ensureProfiles();
        const id = 'prof_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
        P.list.push({ id, name: String(name || 'Profile').slice(0, 40), created: Date.now(), slots: [] });
        P.active = id; P.activeSlot = '';
        await this.persistProfiles();
      },
      // switches the active profile (the running game is untouched until you load a slot)
      async switchProfile(id) { const P = await this.ensureProfiles(); if (P.list.some(x => x.id === id)) { P.active = id; P.activeSlot = ''; await this.persistProfiles(); } },
      // renames the active profile
      async renameProfile(name) { await this.ensureProfiles(); if (name) { this.activeProfile().name = String(name).slice(0, 40); await this.persistProfiles(); } },
      // deletes the active profile with all its saves (the last profile cannot be deleted)
      async deleteProfile() {
        const P = await this.ensureProfiles();
        if (P.list.length < 2) throw new Error('You need at least one profile.');
        const prof = this.activeProfile();
        for (const s of prof.slots) await del('kv', `slot:${prof.id}:${s.id}`);
        P.list = P.list.filter(x => x.id !== prof.id); P.active = P.list[0].id; P.activeSlot = '';
        await this.persistProfiles();
      },
      // API connection profiles are named routing presets. Credentials are NEVER captured.
      sanitizeApiProfile(profile = {}) {
        const clean = {};
        for (const key of ['name', 'prov', 'url', 'model', 'narrationModel', 'recapModel', 'memoryModel']) {
          if (profile[key] != null && key !== 'url') clean[key] = String(profile[key]).slice(0, 180);
        }
        clean.name = String(clean.name || 'API Profile').trim().slice(0, 40) || 'API Profile';
        const endpoint = String(profile.url || '').trim();
        clean.url = /^https?:\/\//i.test(endpoint) ? endpoint.slice(0, 2048) : '';
        clean.prov = ['openai', 'anthropic', 'gemini'].includes(clean.prov) ? clean.prov : 'openai';
        clean.fetchedModels = Array.isArray(profile.fetchedModels) ? profile.fetchedModels.filter(x => typeof x === 'string').slice(0, 300).map(x => x.slice(0, 180)) : [];
        return clean;
      },
      async saveApiProfile(name) {
        await this.ensureProfiles(); const prof = this.activeProfile();
        const profile = this.sanitizeApiProfile({ ...this.cfg, name });
        if (!Array.isArray(prof.apiProfiles)) prof.apiProfiles = [];
        const id = 'api_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
        prof.apiProfiles.push({ id, ...profile, savedAt: Date.now() });
        await this.persistProfiles(); return id;
      },
      async applyApiProfile(id) {
        await this.ensureProfiles(); const prof = this.activeProfile();
        const preset = prof.apiProfiles?.find(x => x.id === id);
        if (!preset) throw new Error('API profile not found.');
        const safe = this.sanitizeApiProfile(preset);
        if (safe.url && !(await uiConfirm(`This API profile uses a custom endpoint:\n${safe.url}\n\nOnly continue if you trust this provider. The endpoint will receive your existing API key when AI requests are sent.`))) return false;
        const key = this.cfg.key || '';
        Object.assign(this.cfg, safe, { key });
        await this.save();
      },
      async deleteApiProfile(id) {
        await this.ensureProfiles(); const prof = this.activeProfile();
        prof.apiProfiles = (prof.apiProfiles || []).filter(x => x.id !== id);
        await this.persistProfiles();
      },
      // stores current settings and named API routing profiles; API key is always blanked/omitted
      async saveSettingsToProfile() {
        await this.ensureProfiles(); const prof = this.activeProfile();
        prof.settings = { savedAt: Date.now(), cfg: { ...clone(this.cfg), key: '' } };
        await this.persistProfiles();
      },
      // applies profile settings including provider routing and prompts, but never its API key
      async applySettingsFromProfile() {
        await this.ensureProfiles(); const prof = this.activeProfile();
        if (!prof.settings?.cfg) return;
        const cfg = clone(prof.settings.cfg);
        if (cfg.url && !/^https?:\/\//i.test(String(cfg.url))) throw new Error('The stored API endpoint is invalid; use an http:// or https:// endpoint.');
        if (cfg.prov && !['openai', 'anthropic', 'gemini'].includes(cfg.prov)) throw new Error('The stored API provider is not supported.');
        const key = this.cfg.key || '';
        Object.assign(this.cfg, cfg, { key });
        this.cfg.systemPrompts = normalizeSystemPrompts(this.cfg.systemPrompts);
        ensureStyleRules(this.cfg);
        this.cfg.thinkingEnabled = this.cfg.thinkingLevel !== 'off';
        this.applyAppearance();
        await this.save();
      },
      // downloads the active profile with ALL its saves and its full settings (incl. prompts) as one JSON file (no API key inside)
      async exportProfile() {
        await this.ensureProfiles(); const prof = this.activeProfile();
        const slots = [];
        for (const s of prof.slots) { const d = (await get('kv', `slot:${prof.id}:${s.id}`))?.v; if (d) slots.push({ meta: s, data: d }); }
        const settings = prof.settings?.cfg ? clone(prof.settings) : { savedAt: Date.now(), cfg: { ...clone(this.cfg), key: '' } };
        if (settings.cfg) settings.cfg.key = '';
        const blob = new Blob([JSON.stringify({ format: 'uwe-profile', version: 2, exportedAt: new Date().toISOString(), profile: { name: prof.name }, settings, apiProfiles: (prof.apiProfiles || []).map(x => this.sanitizeApiProfile(x)), slots }, null, 2)], { type: 'application/json' });
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = `uwe-profile-${prof.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.json`;
        a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
        notify(`Profile exported (${slots.length} saves${settings.cfg ? ', settings included' : ''})`);
      },
      // imports a profile file as a NEW profile (never overwrites an existing one)
      async importProfile(file) {
        if (Number(file.size) > 128 * 1024 * 1024) throw new Error('This profile file is larger than the 128 MB import safety limit.');
        const data = JSON.parse(await file.text());
        if (data?.format !== 'uwe-profile' || !Array.isArray(data.slots)) throw new Error('Not a profile file (use Import on the Gameplay tab for single saves).');
        if (data.slots.length > 1000) throw new Error('This profile contains too many save slots to import safely.');
        // Validate every included campaign before creating a profile or writing any slot.
        for (const entry of data.slots) {
          if (!entry?.data?.state || typeof entry.data.state !== 'object' || Array.isArray(entry.data.state)) throw new Error('The profile contains a save slot with invalid campaign state. No profile was imported.');
          normalizeState(clone(entry.data.state));
          prepareCampaignRecords({ turns: entry.data.turns || [], ents: entry.data.ents || [], codex: entry.data.codex || [] });
        }
        const P = await this.ensureProfiles();
        const previousProfiles = clone(P);
        const previousCfg = clone(this.cfg);
        let name = String(data.profile?.name || 'Imported'); if (P.list.some(x => x.name === name)) name += ' (imported)';
        const writtenKeys = [];
        try {
          await this.newProfile(name);
          const prof = this.activeProfile();
          for (const s of data.slots) {
            const id = 'slot_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
            const key = `slot:${prof.id}:${id}`;
            await put('kv', { k: key, v: s.data });
            writtenKeys.push(key);
            prof.slots.push({ ...(s.meta && typeof s.meta === 'object' ? s.meta : {}), id });
          }
          if (data.settings?.cfg && typeof data.settings.cfg === 'object' && !Array.isArray(data.settings.cfg)) {
            prof.settings = { savedAt: Date.now(), cfg: clone(data.settings.cfg) };
            for (const key of ['key', '__proto__', 'prototype', 'constructor']) delete prof.settings.cfg[key];
            if (!['openai', 'anthropic', 'gemini'].includes(prof.settings.cfg.prov)) prof.settings.cfg.prov = 'openai';
          }
          prof.apiProfiles = Array.isArray(data.apiProfiles) ? data.apiProfiles.slice(0, 50).map((item, i) => ({
            id: 'api_import_' + Date.now().toString(36) + '_' + i,
            ...this.sanitizeApiProfile(item)
          })) : [];
          await this.persistProfiles();
          let applied = '';
          if (prof.settings?.cfg && (await uiConfirm('This profile file contains settings, API endpoint/model routing and prompts. Apply them now? Your current API key is kept. Only apply endpoints you trust; the selected endpoint receives your key when you make AI requests.'))) {
            await this.applySettingsFromProfile();
            applied = ' Settings and prompts were applied.';
          }
          notify(`Imported profile "${name}" with ${prof.slots.length} saves.${applied}`);
        } catch (err) {
          for (const key of writtenKeys) { try { await del('kv', key); } catch (_) {} }
          this.profiles = previousProfiles;
          for (const key of Object.keys(this.cfg)) delete this.cfg[key];
          Object.assign(this.cfg, previousCfg);
          this.applyAppearance();
          try { await this.persistProfiles(); await this.save(); } catch (rollbackErr) {
            throw new Error(`Profile import failed (${err?.message || err}); profile-index rollback also failed (${rollbackErr?.message || rollbackErr}).`);
          }
          throw err;
        }
      },
      // Settings panel: profile picker, save slots (save / load / overwrite / rename / delete), export / import
      renderProfilesPanel(body) {
        const box = h('div', {}, h('div', { class: 'm' }, 'Loading profiles...'));
        body.append(box);
        const redo = () => this.openSettingsPopup('profiles');
        const guard = (fn) => async () => { try { await fn(); } catch (e) { notify('⚠ ' + (e?.message || e), 'error'); } };
        (async () => {
          const P = await this.ensureProfiles(); const prof = this.activeProfile();
          const fileIn = h('input', { type: 'file', accept: '.json,application/json', style: 'display:none' });
          fileIn.onchange = guard(async () => { if (fileIn.files[0]) { await this.importProfile(fileIn.files[0]); } fileIn.value = ''; redo(); });
          const profSel = h('select', {}, ...P.list.map(x => h('option', { value: x.id }, `${x.name} (${x.slots.length} saves)`)));
          profSel.value = P.active;
          profSel.onchange = guard(async () => { await this.switchProfile(profSel.value); redo(); });
          const slotCards = prof.slots.slice().sort((a, b) => b.savedAt - a.savedAt).map(s => h('div', { class: 'card elev', style: 'padding:10px;margin:0 0 8px' },
            h('div', { style: 'display:flex;justify-content:space-between;gap:8px;align-items:flex-start' },
              h('div', {}, h('strong', {}, s.name + (P.activeSlot === s.id ? '  ● active' : '')),
                h('div', { class: 'm', style: 'margin-top:3px' }, `${s.hero || 'Hero'} · ${s.world || 'World'} · Turn ${s.turns} · ${s.clock || ''}`),
                h('div', { class: 'm' }, new Date(s.savedAt).toLocaleString())),
              h('div', { style: 'display:flex;gap:5px;flex-wrap:wrap;justify-content:flex-end' },
                h('button', { class: 'btn sm', type: 'button', onclick: guard(async () => {
                  if (!(await uiConfirm(`Load "${s.name}"? Unsaved progress in the current game is replaced.`))) return;
                  await this.loadSlot(s.id); const pop = $('#pop'); if (pop) pop.hidden = true; this.paint(); notify('Save loaded');
                }) }, 'Load'),
                h('button', { class: 'btn g sm', type: 'button', onclick: guard(async () => { if (await uiConfirm(`Overwrite "${s.name}" with the current game?`)) { await this.saveSlot(s.id); redo(); notify('Slot overwritten'); } }) }, 'Overwrite'),
                h('button', { class: 'btn g sm', type: 'button', onclick: guard(async () => { const n = await uiPrompt('Rename save:', s.name); if (n && n.trim()) { await this.renameSlot(s.id, n.trim()); redo(); } }) }, 'Rename'),
                h('button', { class: 'btn g sm', type: 'button', onclick: guard(async () => { if (await uiConfirm(`Delete save "${s.name}"?`)) { await this.deleteSlot(s.id); redo(); } }) }, '🗑')))));
          const autoChk = h('input', { type: 'checkbox', style: 'width:auto;min-height:0;margin:0' });
          autoChk.checked = this.cfg.slotAutosave !== false;
          autoChk.onchange = () => { this.cfg.slotAutosave = autoChk.checked; };
          const keepIn = h('input', { type: 'number', min: '1', max: '10', value: String(cl(Math.round(Number(this.cfg.slotAutosaveKeep) || 3), 1, 10)), style: 'max-width:90px' });
          keepIn.onchange = () => { this.cfg.slotAutosaveKeep = cl(Math.round(Number(keepIn.value) || 3), 1, 10); keepIn.value = String(this.cfg.slotAutosaveKeep); };
          const everyIn = h('input', { type: 'number', min: '1', max: '50', style: 'width:70px;margin:0', value: String(cl(Math.round(Number(this.cfg.slotAutosaveEvery) || 1), 1, 50)) });
          everyIn.onchange = () => { this.cfg.slotAutosaveEvery = cl(Math.round(Number(everyIn.value) || 1), 1, 50); everyIn.value = String(this.cfg.slotAutosaveEvery); };
          const activeChk = h('input', { type: 'checkbox', style: 'width:auto;min-height:0;margin:0' });
          activeChk.checked = this.cfg.slotAutosaveActive === true;
          activeChk.onchange = () => { this.cfg.slotAutosaveActive = activeChk.checked; };
          const autoCard = h('div', { class: 'card elev', style: 'padding:10px;margin:0 0 10px' },
            h('div', { class: 'hdr-kicker', style: 'margin-bottom:6px' }, '\u27f3 AUTO-SAVE TO SLOTS'),
            h('label', { style: 'display:flex;align-items:center;gap:6px;margin:0 0 6px;color:var(--fg);cursor:pointer' }, autoChk, h('span', {}, 'Save to a rotating autosave slot after every turn')),
            h('div', { style: 'display:flex;align-items:center;gap:8px;margin-bottom:6px' }, h('span', { class: 'm' }, 'Autosave slots to keep (1\u201310)'), keepIn),
            h('div', { style: 'display:flex;align-items:center;gap:8px;margin-bottom:6px' }, h('span', { class: 'm' }, 'Autosave every N turns (1 = every turn)'), everyIn),
            h('label', { style: 'display:flex;align-items:center;gap:6px;margin:0;color:var(--fg);cursor:pointer' }, activeChk, h('span', {}, 'Also overwrite the active manual slot (off by default so a bad turn cannot erase a good save)')),
            h('div', { class: 'm', style: 'margin-top:6px;font-size:11px' }, 'Autosave slots are marked \u27f3 and rotate oldest-first. They never change your active slot.'));
          box.replaceChildren(
            autoCard,
            h('div', { class: 'card elev', style: 'padding:10px;margin:0 0 10px' },
              h('label', {}, 'Profile'), profSel,
              h('div', { style: 'display:flex;gap:6px;flex-wrap:wrap;margin-top:8px' },
                h('button', { class: 'btn g sm', type: 'button', onclick: guard(async () => { const n = await uiPrompt('New profile name:', ''); if (n && n.trim()) { await this.newProfile(n.trim()); redo(); } }) }, '＋ New'),
                h('button', { class: 'btn g sm', type: 'button', onclick: guard(async () => { const n = await uiPrompt('Rename profile:', prof.name); if (n && n.trim()) { await this.renameProfile(n.trim()); redo(); } }) }, 'Rename'),
                h('button', { class: 'btn g sm', type: 'button', onclick: guard(async () => { if (await uiConfirm(`Delete profile "${prof.name}" and all ${prof.slots.length} saves in it?`)) { await this.deleteProfile(); redo(); } }) }, 'Delete'),
                h('button', { class: 'btn g sm', type: 'button', onclick: guard(() => this.exportProfile()) }, '⬇ Export'),
                h('button', { class: 'btn g sm', type: 'button', onclick: () => fileIn.click() }, '⬆ Import'), fileIn)),
            h('div', { class: 'card elev', style: 'padding:10px;margin:0 0 10px' },
              h('div', { class: 'hdr-kicker', style: 'margin-bottom:6px' }, '🔌 API CONNECTION PROFILES'),
              h('div', { class: 'm', style: 'margin-bottom:8px' }, 'Store multiple provider, endpoint and model configurations in this user profile. API keys are never stored here; switching a connection keeps the key currently entered.'),
              ...((prof.apiProfiles || []).map(api => h('div', { style: 'display:flex;align-items:center;justify-content:space-between;gap:8px;padding:6px 0;border-bottom:1px solid var(--bd)' },
                h('div', {}, h('strong', {}, api.name), h('div', { class: 'm' }, `${String(api.prov || 'openai').toUpperCase()} · ${api.model || 'No model'}${api.url ? ' · custom endpoint' : ''}`)),
                h('div', { style: 'display:flex;gap:5px;flex-wrap:wrap' },
                  h('button', { class: 'btn g sm', type: 'button', onclick: guard(async () => { await this.applyApiProfile(api.id); redo(); notify(`API profile “${api.name}” applied; current API key retained`); }) }, 'Use'),
                  h('button', { class: 'btn g sm', type: 'button', onclick: guard(async () => { if (await uiConfirm(`Delete API profile “${api.name}”?`)) { await this.deleteApiProfile(api.id); redo(); } }) }, 'Delete'))))),
              h('div', { style: 'display:flex;gap:6px;flex-wrap:wrap;margin-top:8px' },
                h('button', { class: 'btn sm', type: 'button', onclick: guard(async () => { const n = await uiPrompt('Name this API connection profile:', `${String(this.cfg.prov || 'openai').toUpperCase()} · ${this.cfg.model || 'Model'}`); if (n && n.trim()) { await this.saveApiProfile(n.trim()); redo(); notify('API connection profile saved (key excluded)'); } }) }, '＋ Save current API setup')),
              h('div', { class: 'm', style: 'font-size:11px;margin-top:6px' }, 'Security: only provider, URL and model routing are stored. The secret key field is excluded from local profile data and exports. Trust custom endpoints before using them.')),
            h('div', { class: 'card elev', style: 'padding:10px;margin:0 0 10px' },
              h('div', { class: 'hdr-kicker', style: 'margin-bottom:6px' }, '⚙ SETTINGS & PROMPTS'),
              h('div', { class: 'm', style: 'margin-bottom:8px' }, prof.settings?.cfg
                ? `This profile carries a settings snapshot saved ${new Date(prof.settings.savedAt).toLocaleString()} (provider routing, prompts, memory, lorebook, appearance and gameplay; API key excluded). It is included in Export and restored on Import.`
                : 'No settings snapshot stored in this profile yet. Save your current AI models, prompts and preferences into it so they travel with Export / Import.'),
              h('div', { style: 'display:flex;gap:6px;flex-wrap:wrap' },
                h('button', { class: 'btn sm', type: 'button', onclick: guard(async () => { await this.saveSettingsToProfile(); redo(); notify('Settings saved into profile'); }) }, '💾 Save current settings'),
                prof.settings?.cfg ? h('button', { class: 'btn g sm', type: 'button', onclick: guard(async () => { if (await uiConfirm('Apply this profile’s stored settings, API routing and prompts? Your current API key is kept. The selected endpoint receives your key on AI requests.')) { await this.applySettingsFromProfile(); redo(); notify('Profile settings applied'); } }) }, '⟲ Apply profile settings') : null)),
            h('div', { style: 'display:flex;gap:6px;flex-wrap:wrap;margin-bottom:10px' },
              h('button', { class: 'btn sm', type: 'button', onclick: guard(async () => {
                const n = await uiPrompt('Name this save:', `${this.state.char?.name || 'Hero'} · Turn ${this.state.n || 0}`);
                if (n && n.trim()) { await this.saveSlot(null, n.trim()); redo(); notify('Saved to a new slot'); }
              }) }, '💾 Save as new slot'),
              P.activeSlot && prof.slots.some(s => s.id === P.activeSlot) ? h('button', { class: 'btn g sm', type: 'button', onclick: guard(async () => { await this.saveSlot(P.activeSlot); redo(); notify('Quick saved'); }) }, '⚡ Quick save') : null),
            ...(slotCards.length ? slotCards : [h('div', { class: 'm' }, 'No saves in this profile yet. Use "Save as new slot".')]));
        })();
      },
    });

    // Best-effort save when the page is hidden or closed (the main game state is also saved normally after every turn).
    (function initLeaveSave() {
      const leave = () => {
        const a = window.app;
        if (!a?.state?.char) return;
        Promise.resolve(a.save()).catch(() => {});
        if (a.cfg.slotAutosave !== false && a.runSlotAutosave) a.runSlotAutosave().catch(() => {});
      };
      document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') leave(); });
      window.addEventListener('pagehide', leave);
    })();
