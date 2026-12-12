// app methods: AI auto-fill for NPC dossiers. Only BLANK fields are filled; manual editors (Dossier button) stay as they were.
// DEBUG: Auto does nothing -> needs a key + model (Settings -> AI); the reply must contain a JSON object.
// -----------------------------------------------------------
    Object.assign(app, {
      // fills blank gender/appearance/personality/ambition/background for one NPC from the recent story
      async autoFillDossier(id, opts = {}) {
        const S = this.state;
        normalizeNpcDossiers(S);
        const rec = S.npcRecords?.[id];
        if (!rec) return false;
        if (!this.getEffectiveModel('narration') || !(this.cfg.key || '').trim()) {
          if (!opts.silent) notify('Set up an AI model first (🤖)');
          return false;
        }
        const fields = ['gender', 'appearance', 'personality', 'ambition', 'background'];
        const blanks = fields.filter(f => !String(rec[f] || '').trim());
        if (!blanks.length) { if (!opts.silent) notify('Dossier is already filled'); return false; }
        if (!opts.silent) notify('Auto-filling dossier...');
        const turns = (await all('turns')).sort((a, b) => a.id - b.id).slice(-6);
        const sys = `You write character dossiers for an RPG. Return ONLY a JSON object with keys: ${blanks.join(', ')}. Each value is 1-2 concise sentences grounded in the story and world; use "" if truly unknown. Never contradict the story.`;
        const user = JSON.stringify({
          world: S.worldConfig?.name || '', character: rec.name,
          known: Object.fromEntries(fields.filter(f => !blanks.includes(f)).map(f => [f, rec[f]])),
          recentStory: turns.map(t => t.text).join('\n').slice(-4000)
        });
        const res = await this.callTextModel('narration', sys, [{ role: 'user', content: user }], 700, null, { disableThinking: true });
        const m = String(res?.text || '').match(/\{[\s\S]*\}/);
        if (!m) throw new Error('Auto-fill: the AI did not return JSON.');
        const data = JSON.parse(m[0].replace(/,\s*([}\]])/g, '$1'));
        // Re-fetch the LIVE record: normalizeNpcDossiers replaces record objects, so `rec` may be stale after the await.
        normalizeNpcDossiers(this.state);
        const live = this.state.npcRecords?.[id];
        if (!live) return false;
        let n = 0;
        for (const f of blanks) {
          const v = String(data[f] || '').trim().slice(0, 600);
          if (v && !String(live[f] || '').trim()) { live[f] = v; n++; }   // never overwrite manual edits made meanwhile
        }
        if (n) { await this.save(); if (!this.busy) this.paint(); }
        if (!opts.silent) notify(n ? `Filled ${n} field${n === 1 ? '' : 's'}` : 'Nothing to fill');
        return n > 0;
      },

      // after a turn: auto-fills ONE mentioned NPC whose dossier is mostly blank (each NPC is tried once per session)
      async autoFillMentionedDossiers(text) {
        const S = this.state;
        normalizeNpcDossiers(S);
        this._dossierTried = this._dossierTried || new Set();
        const low = String(text || '').toLowerCase();
        for (const [id, rec] of Object.entries(S.npcRecords || {})) {
          const name = String(rec?.name || '').trim();
          if (name.length < 3 || this._dossierTried.has(id) || !low.includes(name.toLowerCase())) continue;
          const blank = ['appearance', 'personality', 'ambition', 'background'].filter(f => !String(rec[f] || '').trim()).length;
          if (blank < 3) continue;
          this._dossierTried.add(id);
          await this.autoFillDossier(id, { silent: true });
          return;
        }
      },
    });
