// app methods: init (startup), save, applyAppearance.
// ------------------------------------------------------------
    // Startup, save, and appearance.
    // Attached to `app` so it lives in its own file; methods still run with `this` = app.

// Entity records are committed before their outbox acknowledgement. Replaying a write is
// safe because the entity store is keyed by the stable entity ID.
async function flushEntityWriteOutbox(state) {
  const queue=Array.isArray(state?.entityWriteOutbox)?state.entityWriteOutbox:[];
  const acknowledged=[],failed=[];
  for(const pending of [...queue]){
    const id=String(pending?.id||'').trim(),type=String(pending?.type||'').trim(),name=String(pending?.name||'').trim();
    if(!id||id.length>512||!type||type.length>80||!name||name.length>240||!String(pending?.eventId||'').trim()){
      failed.push({id,reason:'invalid_outbox_record'});continue;
    }
    try{
      await put('ents',{id,type,name});
      acknowledged.push(pending);
      state.entityWriteOutbox=state.entityWriteOutbox.filter(item=>item!==pending&&item?.id!==id);
    }catch(error){failed.push({id,reason:error?.message||String(error)});}
  }
  return {acknowledged,failed};
}
    Object.assign(app, {
      // STARTUP: loads cfg/state/turns from storage, applies theme, first paint
      async init() {
        try {
        const savedCfg = await get('kv', 'cfg');
        if (savedCfg?.v) Object.assign(this.cfg, savedCfg.v);
        if (!this.cfg.thinkingLevel) {
          this.cfg.thinkingLevel = this.cfg.thinkingEnabled ? 'medium' : 'off';
        }
        this.cfg.thinkingEnabled = this.cfg.thinkingLevel !== 'off';
        this.cfg.systemPrompts = normalizeSystemPrompts(this.cfg.systemPrompts);
        ensureStyleRules(this.cfg);   // v1.4: fill Style & Rules defaults for old saves
        const savedProf = await get('kv', 'profile');
        if (savedProf?.v) Object.assign(this.profile, savedProf.v);
        const savedRevision = await get('kv', 'campaignRevision');
        this._campaignRevision = Math.max(0, Number(savedRevision?.v) || 0);
        const savedState = await get('kv', 'state');
        if (savedState?.v) {
          try { this.state = normalizeState(savedState.v); }
          catch (err) {
            // Preserve the raw persisted record and block ordinary saves until a recovery backup exists.
            this._recoveryMode = true;
            this._recoveryBackupExported = false;
            try { this._recoveryRawState = clone(savedState.v); }
            catch (_) { this._recoveryRawState = savedState.v; }
            notify(`Saved campaign could not be normalized. Its raw data is preserved. Open Settings > Gameplay & Data and export a Recovery Backup before continuing. ${err?.message || err}`, 'error');
          }
        }
        const savedUndo = await get('kv', 'undo');
        if (Array.isArray(savedUndo?.v)) this.undoStack = savedUndo.v;
        if (this.state?.char && typeof this.diagnoseState === 'function') {
          const findings = this.diagnoseState();
          if (findings.length) {
            this._diagnosticsCount = findings.length;
            notify(`Campaign diagnostics: ${findings.length} issue(s) found. Check Settings > Gameplay to repair.`);
          }
        }
        this.applyAppearance();
        await this.paint();
        this.setupBackNavigation();
        } catch (error) {
          console.error('UWE startup failed:', error);
          const root = $('#app');
          if (root) {
            root.replaceChildren();
            const panel = document.createElement('section');
            panel.style.cssText = 'max-width:760px;margin:10vh auto;padding:24px;border:1px solid #a33;border-radius:14px;background:#24151a;color:#f7e8eb;font:14px/1.55 system-ui,sans-serif';
            const title = document.createElement('h2'); title.textContent = 'UWE could not start';
            const message = document.createElement('p'); message.textContent = error?.message || String(error);
            const hint = document.createElement('p'); hint.textContent = 'Your saved campaign data has not been intentionally cleared. Reload the page. If the problem continues, share this error text.';
            const reload = document.createElement('button'); reload.type = 'button'; reload.textContent = 'Reload UWE'; reload.style.cssText = 'padding:10px 16px;border:0;border-radius:8px;background:#d8e8ff;color:#13243a;font-weight:700'; reload.onclick = () => location.reload();
            panel.append(title, message, hint, reload); root.append(panel);
          }
        }
      },

      // v1.3: Android/browser back button. A single-file app otherwise leaves to the previous site on one back press.
      // A "trap" history entry is kept on top; back closes overlays / returns to Story first, and only exits on a
      // second press from the Story root. DEBUG: back still leaving the app -> check that init() ran setupBackNavigation.
      setupBackNavigation() {
        if (this._backReady) return;
        this._backReady = true;
        this._backExitAt = 0;
        const pushTrap = () => { try { history.pushState({ uwe: 'trap' }, ''); } catch { /* file:// may restrict history */ } };
        try {
          history.replaceState({ uwe: 'base' }, '');
          history.pushState({ uwe: 'trap' }, '');
        } catch { /* ignore */ }
        window.addEventListener('popstate', () => {
          if (document.querySelector('.uw-menu')) { closeDropdownMenu(); pushTrap(); return; }
          const modal = document.querySelector('.uwe-modal-ov');
          if (modal) { document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' })); pushTrap(); return; }
          const pop = $('#pop');
          if (pop && !pop.hidden) { pop.hidden = true; pop.innerHTML = ''; this.paint(); pushTrap(); return; }
          if (this.tab !== 'Story') { this.tab = 'Story'; this.paint(); pushTrap(); return; }
          const now = Date.now();
          if (now - (this._backExitAt || 0) < 2000) { try { history.back(); } catch { /* ignore */ } return; }
          this._backExitAt = now;
          notify('Press back again to exit', 'info');
          pushTrap();
        });
      },

      // writes state, cfg and profile to storage; call after any state change
      async save() {
        if (this._recoveryMode && !this._recoveryBackupExported) {
          throw new Error('Campaign recovery is active. Export the raw Recovery Backup before saving, importing, or starting a new world.');
        }
        const outboxFlush=await flushEntityWriteOutbox(this.state);
        sanitizeCampaignState(this.state);
        const records = [
          { k: 'state', v: clone(this.state) },
          { k: 'cfg', v: clone(this.cfg) },
          { k: 'profile', v: clone(this.profile) }
        ];
        // IndexedDB commits all three primary campaign records in one transaction.
        // The individual LocalStorage mirrors remain for backward compatibility.
        try {
          this._campaignRevision = await putCampaignSnapshot(records, this._campaignRevision ?? 0);
          this._saveConflict = false;
        } catch (error) {
          // If the campaign snapshot did not acknowledge the outbox, restore the
          // in-memory entries. The entity writes are idempotent and can be replayed.
          if(outboxFlush.acknowledged.length){
            if(!Array.isArray(this.state.entityWriteOutbox))this.state.entityWriteOutbox=[];
            const pendingIds=new Set(this.state.entityWriteOutbox.map(item=>item?.id));
            for(const item of outboxFlush.acknowledged)if(!pendingIds.has(item?.id))this.state.entityWriteOutbox.push(item);
          }
          if (error?.code === 'UWE_SAVE_CONFLICT') {
            this._saveConflict = true;
            notify('This campaign was changed in another UWE tab. Reload the campaign before saving again.', 'error');
          }
          throw error;
        }
        if (this._recoveryMode && this._recoveryBackupExported) {
          this._recoveryMode = false;
          this._recoveryBackupExported = false;
          this._recoveryRawState = null;
        }
      },

      // applies theme, text style and font settings to the page
      applyAppearance() {
        const root = document.documentElement;
        root.setAttribute('data-theme', this.cfg.themeMode || 'dark');
        if (this.cfg.genreThemeSync !== false) {
          const w = getWorld(this.state);
          root.setAttribute('data-genre', w?.uiBase || w?.variant?.mainId || String(w?.id || 'blank').split('__')[0]);   // variants and blends follow their base genre's accent
        } else {
          root.removeAttribute('data-genre');
        }
        if ((this.cfg.accentColor || '').trim()) {
          root.style.setProperty('--ac', this.cfg.accentColor.trim());
        } else {
          root.style.removeProperty('--ac');
        }
        const fontMap = {
          sans: 'Inter, system-ui, -apple-system, sans-serif',
          serif: 'Georgia, "Times New Roman", serif',
          mono: 'ui-monospace, SFMono-Regular, Menlo, monospace'
        };
        document.body.style.fontFamily = fontMap[this.cfg.fontFamily] || fontMap.sans;
        // Keep the user's chosen base size while scaling gently with the available viewport.
        const baseFontSize = cl(Number(this.cfg.fontSize) || 15, 12, 22);
        document.body.style.fontSize = `clamp(12px, calc(${baseFontSize}px + 0.12vw), 22px)`;
        document.body.style.lineHeight = String(cl(Number(this.cfg.lineHeight) || 1.55, 1.2, 2.1));
        root.setAttribute('data-tstyle', this.cfg.textStyle || 'classic');
        root.setAttribute('data-chat', this.cfg.chatStyle || 'classic');      // chat display style
        root.setAttribute('data-sysstyle', this.cfg.sysStyle || 'window');    // system message style
      },
    });
