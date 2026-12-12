// Name Bank (S5). Each turn offers a short list of pre-filtered candidate full names so the
// model can pick from a fresh, clash-free list instead of inventing repeats. Deterministic
// from the turn number plus a per-campaign regeneration counter, so undo/redo is stable.
// Depends on the registry (collectUsedNames, nameCollisionReport, nameFold, nameSyllables)
// and the pools (getConventionNamePool). Pure functions.
// ------------------------------------------------------------
    // tiny deterministic PRNG so a given (turn, seed) always yields the same bank
    function nameBankRandom(seed) {
      let t = seed >>> 0;
      return function () {
        t = (t + 0x6D2B79F5) >>> 0;
        let r = Math.imul(t ^ (t >>> 15), 1 | t);
        r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r;
        return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
      };
    }

    // builds up to `count` distinct candidate full names, avoiding roster clashes, banned
    // names and already-used initials, while alternating 1/2/3-syllable given names.
    function buildNameBank(S, opts = {}) {
      const used = collectUsedNames(S, opts.extraNames || []);
      const pool = getConventionNamePool(S?.options?.namingConvention);
      const banned = new Set([...(CLICHE_GIVEN_NAMES || []), ...((opts.bannedNames || []).map(v => nameFold(v)))].filter(Boolean));
      const watch = new Set((opts.watchlist || []).map(v => nameFold(v)).filter(Boolean));
      const allow = new Set((opts.allowlist || []).map(v => nameFold(v)).filter(Boolean));
      const strict = opts.allowlistMode === 'strict';
      const count = cl(Math.round(Number(opts.count) || 6), 1, 12);
      const turn = Math.max(0, Math.floor(Number(S?.n) || 0));
      const salt = Math.max(0, Math.floor(Number(S?.style?.bankSeed) || 0));
      const rand = nameBankRandom(turn * 9973 + salt * 131 + 1);

      const takenInitials = new Set();
      for (const p of used.people) { const ini = nameFold(p.given).charAt(0); if (ini) takenInitials.add(ini); }
      const shuffle = arr => { for (let i = arr.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [arr[i], arr[j]] = [arr[j], arr[i]]; } return arr; };
      const givenPool = shuffle([...pool.given]);
      const surPool = shuffle([...pool.surnames]);
      const sylTargets = [1, 2, 3];

      const out = [];
      const usedGiven = new Set();
      let guard = 0, sylIdx = 0;
      while (out.length < count && guard < 600) {
        guard++;
        const targetSyl = sylTargets[sylIdx % sylTargets.length];
        const pickGiven = (wantSyl) => givenPool.find(g => {
          const fold = nameFold(g);
          if (!fold || usedGiven.has(fold)) return false;
          const ini = fold.charAt(0);
          if (ini && takenInitials.has(ini)) return false;
          // S18: allowlisted proper nouns bypass banned/watchlist name checks
          if (banned.has(fold) && !allow.has(fold)) return false;
          if (strict && watch.has(fold) && !allow.has(fold)) return false;
          if (wantSyl && nameSyllables(g) !== wantSyl) return false;
          return !nameCollisionReport(g, used, { banned: opts.bannedNames, allowlist: opts.allowlist }).some(i => i.level === 'hard');
        });
        const chosen = pickGiven(targetSyl) || pickGiven(0);
        if (!chosen) break;
        const sur = surPool[out.length % surPool.length];
        const full = pool.order === 'surname' ? `${sur} ${chosen}` : `${chosen} ${sur}`;
        usedGiven.add(nameFold(chosen));
        takenInitials.add(nameFold(chosen).charAt(0));
        out.push(full);
        sylIdx++;
      }
      return out;
    }

    // prompt line listing the current candidate bank (or '' when empty/disabled)
    function nameBankLine(S, opts = {}) {
      const bank = buildNameBank(S, opts);
      if (!bank.length) return '';
      return `Name Bank for any new named character (in order, skip what does not fit): ${bank.join('; ')}.`;
    }
