// Style & Rules engine: config defaults (S19 owns the UI), the overused-word cooldown
// tracker (S16), genre-gated setting bans (S17) and the smart-mode dedupe switch (S20).
// The engine does the counting (roster, word hits, turn gaps); the model writes the prose.
// ------------------------------------------------------------
    // fills cfg.styleRules with defaults so old saves (which load without it) still work
    function ensureStyleRules(cfg) {
      const d = cfg.styleRules && typeof cfg.styleRules === 'object' ? cfg.styleRules : {};
      const watchlist = Array.isArray(d.watchlist) && d.watchlist.length
        ? d.watchlist.map(w => String(w || '').trim().toLowerCase()).filter(Boolean)
        : [...DEFAULT_WATCHLIST];
      const bannedNames = Array.isArray(d.bannedNames) && d.bannedNames.length
        ? d.bannedNames.map(w => String(w || '').trim()).filter(Boolean)
        : [...DEFAULT_BANNED_NAMES];
      cfg.styleRules = {
        names: d.names !== false,
        cooldown: d.cooldown !== false,
        bans: d.bans !== false,
        cooldownTurns: cl(Math.round(Number(d.cooldownTurns) || 18), 1, 200),
        watchlist: [...new Set(watchlist)],
        bannedNames: [...new Set(bannedNames)],
        allowlist: Array.isArray(d.allowlist) ? d.allowlist.map(w => String(w || '').trim()).filter(Boolean) : [],
        allowlistMode: d.allowlistMode === 'strict' ? 'strict' : 'soft'
      };
      return cfg.styleRules;
    }

    // makes sure the per-campaign style trackers exist (undo-safe: lives inside state)
    function normalizeStyleState(S) {
      if (!S || typeof S !== 'object') return S;
      if (!S.style || typeof S.style !== 'object') S.style = {};
      if (!Array.isArray(S.style.names)) S.style.names = [];
      if (!S.style.wordUse || typeof S.style.wordUse !== 'object') S.style.wordUse = {};
      if (!S.style.wordCount || typeof S.style.wordCount !== 'object') S.style.wordCount = {};
      return S;
    }

    // true when a static style protocol block from the library is enabled (S1) -> dedupe (S20)
    function styleStaticCopiesActive(cfg) {
      return normalizeSystemPrompts(cfg?.systemPrompts).some(p => p.enabled && STYLE_LIBRARY_IDS.has(p.id));
    }

    // scans a finished reply for watchlist words and records the turn each was last used (S16)
    function scanStyleCooldown(S, text, cfg) {
      const rules = ensureStyleRules(cfg);
      if (!rules.cooldown || !text) return;
      normalizeStyleState(S);
      const turn = Math.max(0, Math.floor(Number(S.n) || 0));
      const hay = String(text);
      for (const word of rules.watchlist) {
        const esc = word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        const re = new RegExp(`\\b${esc}\\b`, 'gi');
        const matches = hay.match(re);
        if (matches) {
          S.style.wordUse[word] = turn;
          S.style.wordCount[word] = (Number(S.style.wordCount[word]) || 0) + matches.length;
        }
      }
    }

    // prompt line listing watchlist words still inside the cooldown window (S16)
    function styleCooldownLine(S, cfg) {
      const rules = ensureStyleRules(cfg);
      if (!rules.cooldown) return '';
      const use = S?.style?.wordUse || {};
      const turn = Math.max(0, Math.floor(Number(S?.n) || 0));
      const cooling = [];
      for (const word of rules.watchlist) {
        const last = Number(use[word]);
        if (!Number.isFinite(last)) continue;
        const ago = turn - last;
        if (ago >= 0 && ago <= rules.cooldownTurns) cooling.push(`${word} (last turn ${last})`);
      }
      if (!cooling.length) return '';
      return `Overused-word cooldown (avoid these for now): ${cooling.join(', ')}.`;
    }

    // prompt line banning magical/divine power words in grounded settings (S17)
    function styleBanLine(world, cfg) {
      const rules = ensureStyleRules(cfg);
      if (!rules.bans) return '';
      const banned = STYLE_BAN_PROFILES[styleBanProfileFor(world)] || [];
      if (!banned.length) return '';
      return `Banned in this setting (never use): ${banned.join(', ')}.`;
    }

    // combined dynamic style injection for the prompt (roster is injected separately)
    function stylePromptBlock(S, world, cfg) {
      const rules = ensureStyleRules(cfg);
      if (!rules.cooldown && !rules.bans) return '';
      return [styleCooldownLine(S, cfg), styleBanLine(world, cfg)].filter(Boolean).join('\n');
    }

    // S21: read-only campaign style report — watchlist usage recency/counts plus name stats.
    function styleReport(S, cfg) {
      const rules = ensureStyleRules(cfg);
      normalizeStyleState(S);
      const turn = Math.max(0, Math.floor(Number(S.n) || 0));
      const use = S.style.wordUse || {};
      const count = S.style.wordCount || {};
      const watchlist = rules.watchlist.map(word => {
        const last = Number(use[word]);
        return {
          word,
          used: Number.isFinite(last),
          turnsAgo: Number.isFinite(last) ? turn - last : null,
          uses: Math.max(0, Math.floor(Number(count[word]) || 0))
        };
      });
      const used = collectUsedNames(S);
      const people = Array.isArray(used.people) ? used.people : [];
      const uniq = (arr) => [...new Set(arr.filter(Boolean))];
      return {
        turn,
        watchlist,
        wordsTracked: rules.watchlist.length,
        wordsUsed: watchlist.filter(w => w.used).length,
        names: {
          people: people.length,
          distinctGiven: uniq(people.map(p => p.given)).length,
          distinctSurnames: uniq(people.map(p => p.surname)).length,
          bannedNames: rules.bannedNames.length,
          allowlisted: rules.allowlist.length,
          allowlistMode: rules.allowlistMode
        }
      };
    }
