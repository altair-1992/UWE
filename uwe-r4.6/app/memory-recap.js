// app methods: long-term memory sync and recaps (AI-backed).
// ------------------------------------------------------------
    // Extra long-term memory sync and chronicle recaps.
    // Attached to `app` so it lives in its own file; methods still run with `this` = app.
    Object.assign(app, {
      // rolls older turns into long-term memory via the AI
      async syncExtraMemory(force = false) {
        const S = this.state;
        if (!S?.char) return null;
        if (this.cfg.extraMemoryEnabled === false && !force) return null;

        const maxTok = cl(Math.round(Number(this.cfg.memoryMaxTokens) || 24000), 1024, 96000);
        const turns = (await all('turns')).sort((a, b) => a.id - b.id);
        const ents = await all('ents');
        const heuristicDigest = buildExtraMemorySnapshot(S, turns, ents, maxTok);

        if ((this.cfg.key || '').trim() && this.getEffectiveModel('memory')) {
          try {
            const prevMem = trimTextToTokenBudget(S.extraMemory?.text || '', Math.floor(maxTok * 0.65));
            const memPrompt = [
              'You maintain the persistent Long-Term Extra Memory for an interactive story RPG.',
              `Merge previous memory with the latest structured state and recent turns into a high-density factual canon summary within ${maxTok} tokens.`,
              'Preserve character identity, realm/tier progression, inventory, techniques, relationships (including spouses/lovers/rivals), atlas locations, and unresolved plot threads. Confirmed NPC social-network links are established campaign facts; unconfirmed social proposals are not.'
            ].join('\n');
            const memUser = [
              prevMem ? `EXISTING EXTRA MEMORY:\n${prevMem}\n` : '',
              `LATEST STATE & TURN DIGEST:\n${heuristicDigest}`
            ].join('\n');
            const aiMem = await this.callTextModel('memory', memPrompt, [{ role: 'user', content: memUser }], Math.min(maxTok, 4096));
            if (aiMem?.text && aiMem.text.trim()) {
              S.extraMemory = {
                text: trimTextToTokenBudget(aiMem.text.trim(), maxTok),
                lastSyncTurn: S.n || 0,
                updatedClock: formatClock(S, S.t || 0)
              };
              await this.save();
              return S.extraMemory;
            }
          } catch (_) {}
        }

        S.extraMemory = {
          text: heuristicDigest,
          lastSyncTurn: S.n || 0,
          updatedClock: formatClock(S, S.t || 0)
        };
        await this.save();
        return S.extraMemory;
      },

      // asks the AI for a chronicle recap of recent turns
      async generateRecap(turnCount = 12) {
        const S = this.state;
        const turns = (await all('turns')).sort((a, b) => a.id - b.id);
        if (!turns.length) {
          notify('No turns recorded yet to recap');
          return null;
        }
        const slice = turns.slice(-Math.max(1, Math.min(50, Number(turnCount) || 12)));
        const fromTurn = slice[0].id;
        const toTurn = slice[slice.length - 1].id;
        const recapMaxTok = cl(Math.round(Number(this.cfg.recapMaxTokens) || 1600), 256, 32000);

        const rawBullets = slice.map(t => {
          const act = t.input?.startsWith('[BEGIN]') ? 'Opening Scene' : String(t.input || '').slice(0, 120);
          const snippet = String(t.text || '').replace(/\s+/g, ' ').slice(0, 260);
          return `• Turn ${t.id} (${t.clock || ''}) [${act}]: ${snippet}`;
        }).join('\n');

        let recapBody = trimTextToTokenBudget(
          `Recap of Turns ${fromTurn}–${toTurn} (${formatClock(S, S.t || 0)}):\n${rawBullets}`,
          recapMaxTok
        );

        if ((this.cfg.key || '').trim() && this.getEffectiveModel('recap')) {
          try {
            const sys = [
              'You are a dedicated Chronicle Recap Synthesizer.',
              `Summarize the provided turns into a crisp, vivid story recap (target <= ${recapMaxTok} tokens) highlighting key decisions, relationship shifts, progression, and active hooks.`
            ].join('\n');
            const aiRecap = await this.callTextModel('recap', sys, [{ role: 'user', content: rawBullets }], recapMaxTok);
            if (aiRecap?.text && aiRecap.text.trim()) {
              recapBody = trimTextToTokenBudget(aiRecap.text.trim(), recapMaxTok);
            }
          } catch (_) {}
        }

        const entry = {
          id: `recap_${Date.now()}`,
          fromTurn,
          toTurn,
          clock: formatClock(S, S.t || 0),
          model: this.getEffectiveModel('recap') || 'Built-in Digest',
          tokens: estimateTokensFromChars(recapBody),
          text: recapBody
        };
        S.recaps.unshift(entry);
        S.recaps = S.recaps.slice(0, 30);
        await this.save();
        return entry;
      },
    });
