// Household engine (S8 surname rules, S9 seeded household seeds, S11 family-tie stubs).
// The engine rolls and records; the model writes the scene. Seeds are deterministic per
// turn (stable across redo) and derive only from campaign-stable state.
// ------------------------------------------------------------
    // S8: per-convention surname behaviour, injected for family scenes
    const SURNAME_RULES = {
      Chinese: 'spouses keep their own surnames; children take the household surname',
      Korean: 'spouses keep their own surnames; children take the household surname',
      Japanese: 'spouses share one surname; children take it',
      English: 'spouses and children share the household surname; a maiden name may be noted once',
      Fantasy: 'spouses and children share the household surname unless the world says otherwise'
    };

    // one compact line telling the model how kin share or keep surnames in this culture
    function surnameRuleLine(S) {
      const conv = S?.options?.namingConvention || 'English';
      const note = SURNAME_RULES[conv] || SURNAME_RULES.English;
      return `Family surnames (${conv}): ${note}. Never let a surname be the only thing telling two characters apart.`;
    }

    // S9: stable numeric seed for this turn (world + protagonist + turn number)
    function householdSeedFor(S, world) {
      const key = `${world?.uiBase || world?.id || ''}|${S?.char?.name || ''}|${Math.max(0, Math.floor(Number(S?.n) || 0))}`;
      let h = 2166136261;
      for (let i = 0; i < key.length; i++) { h ^= key.charCodeAt(i); h = Math.imul(h, 16777619); }
      return h >>> 0;
    }

    // weighted pick from a { key: weight } map using a [0,1) rng
    function pickWeightedKey(weights, rnd) {
      const keys = Object.keys(weights || {});
      if (!keys.length) return '';
      const total = keys.reduce((s, k) => s + Math.max(0, Number(weights[k]) || 0), 0);
      if (total <= 0) return keys[0];
      let roll = rnd() * total;
      for (const k of keys) { roll -= Math.max(0, Number(weights[k]) || 0); if (roll <= 0) return k; }
      return keys[keys.length - 1];
    }

    // S9: rolls `count` anonymous household seeds (age bracket, status, children, tell)
    function buildHouseholdSeeds(S, world, count = 3) {
      const cfg = householdConfigFor(world);
      const brackets = cfg.brackets || HOUSEHOLD_BRACKETS;
      const tells = (cfg.tells && cfg.tells.length) ? cfg.tells : HOUSEHOLD_TELLS;
      const rnd = nameBankRandom(householdSeedFor(S, world));
      const out = [];
      for (let i = 0; i < count; i++) {
        const br = brackets[Math.floor(rnd() * brackets.length)] || brackets[0];
        const span = Math.max(0, br.max - br.min);
        const age = br.min + Math.floor(rnd() * (span + 1));
        const status = pickWeightedKey(br.weights, rnd);
        let text = `~${age}, ${HOUSEHOLD_STATUS_LABEL[status] || status}`;
        const wantsKids = ['withChildren', 'grandparent'].includes(status)
          || (['married', 'partnered', 'widowed'].includes(status) && rnd() < 0.5);
        if (wantsKids) {
          const kidCount = 1 + Math.floor(rnd() * 2);
          const ages = [];
          for (let k = 0; k < kidCount; k++) {
            const a = status === 'grandparent'
              ? 18 + Math.floor(rnd() * 15)
              : cl(1 + Math.floor(rnd() * 16), 1, Math.max(1, age - 16));
            ages.push(a);
          }
          text += `, ${kidCount === 1 ? 'one child' : kidCount + ' children'} (${ages.join(', ')})`;
        }
        if (tells.length) text += `, tell: ${tells[Math.floor(rnd() * tells.length)]}`;
        out.push(text);
      }
      return out;
    }

    // S9: prompt line offering the seeds for the next new recurring NPC
    function householdSeedLine(S, world, cfg) {
      if (ensureStyleRules(cfg).household === false) return '';
      normalizeStyleState(S);
      const seeds = buildHouseholdSeeds(S, world, 3);
      if (!seeds.length) return '';
      const joined = seeds.join('; ');
      const log = S.style.seedLog || (S.style.seedLog = []);
      if (log[log.length - 1] !== joined) log.push(joined);
      if (log.length > 20) log.splice(0, log.length - 20);
      return `Household seeds for the next new recurring NPC (use one, adapt the age, skip the rest): ${joined}.`;
    }

    // S11: creates a stub dossier + relationship + hidden social link for a family tie
    // returns the created relative's id, or null
    function ensureFamilyTie(S, anchorId, tie) {
      const name = cleanLabel(tie?.name, 100);
      if (!name || !anchorId) return null;
      const relation = String(tie?.relation || 'sibling').toLowerCase();
      const isParentChild = ['parent', 'child', 'mother', 'father'].includes(relation);
      const linkType = isParentChild ? 'parent_child' : (relation === 'spouse' ? 'spouse' : 'sibling');
      const slug = stableNameSlug(name, 'kin').replace(/^-|-$/g, '');
      if (!slug) return null;
      const relId = `npc:${slug}`;
      const age = (tie?.age === null || tie?.age === undefined || tie?.age === '') ? null : cl(Math.floor(Number(tie.age) || 0), 0, 100000);
      if (!S.rel || typeof S.rel !== 'object') S.rel = {};
      const prev = S.rel[relId] || {};
      S.rel[relId] = {
        ...prev,
        name: prev.name || name,
        role: prev.role || 'family',
        stance: prev.stance || 'Kin',
        affection: Number(prev.affection) || 0,
        trust: Number(prev.trust) || 0,
        status: 'Background',
        manualRole: prev.manualRole !== false
      };
      if (!S.npcRecords || typeof S.npcRecords !== 'object') S.npcRecords = {};
      S.npcRecords[relId] = { ...(S.npcRecords[relId] || {}), id: relId, name, age, status: 'Background', householdId: prev.householdId || '' };
      // link direction: parent -> child is directional; spouse/sibling are mutual
      let fromId = anchorId, toId = relId;
      if (relation === 'parent') { fromId = relId; toId = anchorId; }
      if (!Array.isArray(S.socialLinks)) S.socialLinks = [];
      const undirected = linkType !== 'parent_child';
      const pair = undirected ? [fromId, toId].sort().join('|') : `${fromId}|${toId}`;
      const exists = S.socialLinks.some(x => x.type === linkType && (undirected
        ? [x.fromId, x.toId].sort().join('|') === pair
        : `${x.fromId}|${x.toId}` === pair));
      if (!exists) {
        S.socialLinks.push({
          id: `tie_${stableNameSlug(linkType + pair, 'link')}`,
          fromId, toId, type: linkType,
          notes: cleanLabel(tie?.notes, 600),
          since: formatClock(S, S.t || 0),
          updatedClock: formatClock(S, S.t || 0),
          revealed: tie?.revealed === true   // hidden until the player reveals it (S12)
        });
      }
      return relId;
    }
