// Name registry & anti-repetition validator.
// Backs the naming rules: it gathers every name already active in the campaign, flags collisions
// (exact given name, slug, cliché stock name, same-initial, near-phonetic), suggests distinct
// alternatives, and builds a compact roster line for the AI prompt. Detection is advisory — it never
// renames a character on its own; it nudges the model and the player instead.
// DEBUG: a repeated name still appears -> the created NPC was never stored in S.rel / S.npcRecords
// (so collectUsedNames cannot see it), or the roster line is missing from buildPrompt.
// ------------------------------------------------------------
    // Stock AI names, discouraged unless the player explicitly wants them.
    const CLICHE_GIVEN_NAMES = new Set([
      'kael', 'lyra', 'elena', 'marcus', 'jin', 'hana', 'kenji', 'mei', 'liam', 'zara',
      'kai', 'nova', 'aria', 'asher', 'seraphina', 'draco', 'raven', 'sora', 'yuki', 'luna'
    ]);

    // folds a name for comparison: lower-case, accents stripped, letters/numbers only
    function nameFold(value) {
      return String(value || '')
        .normalize('NFKD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLocaleLowerCase()
        .replace(/[^\p{L}\p{N}]/gu, '');
    }

    // rough syllable count (Latin vowel groups; CJK ≈ one per character)
    function nameSyllables(value) {
      const folded = nameFold(value);
      if (!folded) return 0;
      if (/[\u3400-\u9fff\uac00-\ud7af]/.test(folded)) return [...folded].length;
      return (folded.match(/[aeiouy]+/g) || []).length || 1;
    }

    // edit distance between two short folded names (bounded for speed)
    function nameDistance(a, b) {
      const s = nameFold(a), t = nameFold(b);
      const m = s.length, n = t.length;
      if (!m) return n; if (!n) return m;
      if (Math.abs(m - n) > 3) return 99;
      let prev = Array.from({ length: n + 1 }, (_, i) => i);
      for (let i = 1; i <= m; i++) {
        const cur = [i];
        for (let j = 1; j <= n; j++) {
          cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (s[i - 1] === t[j - 1] ? 0 : 1));
        }
        prev = cur;
      }
      return prev[n];
    }

    // Soundex-like phonetic code (S3) for catching names that sound alike but are spelled differently.
    // Latin script only; returns '' for names it cannot encode (e.g. CJK).
    function nameSoundex(value) {
      const s = nameFold(value).toUpperCase();
      if (!s || !/^[A-Z]+$/.test(s)) return '';
      const map = { B: '1', F: '1', P: '1', V: '1', C: '2', G: '2', J: '2', K: '2', Q: '2', S: '2', X: '2', Z: '2', D: '3', T: '3', L: '4', M: '5', N: '5', R: '6' };
      const first = s.charAt(0);
      let code = first;
      let prev = map[first] || '';
      for (let i = 1; i < s.length && code.length < 4; i++) {
        const digit = map[s[i]] || '';
        if (digit && digit !== prev) code += digit;
        prev = digit;
      }
      return (code + '000').slice(0, 4);
    }

    // splits a display name into given/surname using the record's name order and the world convention
    function splitNameParts(full, nameOrder = '', convention = '') {
      const raw = String(full || '').trim();
      const tokens = raw.split(/\s+/).filter(Boolean);
      if (!raw || !tokens.length) return { given: '', surname: '' };
      const cjk = /[\u3400-\u9fff\uac00-\ud7af]/.test(raw);
      const order = String(nameOrder || '').toLowerCase();
      const surnameFirst = order === 'surname' || (!order && (convention === 'Chinese' || convention === 'Korean'));
      if (tokens.length === 1) {
        const t = tokens[0];
        if (cjk && t.length >= 2) {
          if (surnameFirst) return { surname: t.slice(0, 1), given: t.slice(1) };
          if (convention === 'Japanese') return { surname: t.slice(-1), given: t.slice(0, -1) };
          return { given: t, surname: '' };
        }
        return { given: t, surname: '' };
      }
      if (surnameFirst) return { surname: tokens[0], given: tokens.slice(1).join(' ') };
      return { given: tokens.slice(0, -1).join(' '), surname: tokens[tokens.length - 1] };
    }

    // gathers every named person active in the campaign plus lookup tables for collision checks
    function collectUsedNames(S, extraNames = []) {
      const convention = S?.options?.namingConvention || 'English';
      const people = [];
      const add = (id, name, extra = {}) => {
        const clean = relationshipText(String(name || '').trim(), '');
        if (!clean) return;
        const parts = extra.surname
          ? { given: clean.toLocaleLowerCase().replace(extra.surname.toLocaleLowerCase(), '').trim() || clean, surname: extra.surname }
          : splitNameParts(clean, extra.nameOrder || '', convention);
        people.push({ id, name: clean, given: parts.given, surname: parts.surname });
      };
      if (S?.char?.name) add('player', S.char.name);
      for (const [id, rec] of Object.entries(S?.npcRecords || {})) add(id, rec?.name, { surname: rec?.surname, nameOrder: rec?.nameOrder });
      for (const [id, rel] of Object.entries(S?.rel || {})) if (!S?.npcRecords?.[id]) add(id, rel?.name);
      for (const x of (S?.family?.spouses || [])) add(x?.entityId || `spouse:${nameFold(x?.name)}`, x?.name);
      for (const x of (S?.family?.children || [])) add(x?.entityId || `child:${nameFold(x?.name)}`, x?.name);
      // minor names the model introduced via the `names` patch field (S2)
      for (const nm of (S?.style?.names || [])) add(`minor:${nameFold(nm)}`, nm);
      // externally supplied names (e.g. Codex entity titles, world-sim profiles)
      for (const nm of (Array.isArray(extraNames) ? extraNames : [])) add(`extra:${nameFold(nm)}`, nm);
      const givenExact = new Map(), fullSlug = new Map(), surnames = new Map(), initials = new Map();
      for (const p of people) {
        const g = nameFold(p.given);
        if (g && !givenExact.has(g)) givenExact.set(g, p);
        const s = stableNameSlug(p.name, 'person');
        if (s && !fullSlug.has(s)) fullSlug.set(s, p);
        const sn = nameFold(p.surname);
        if (sn) surnames.set(sn, (surnames.get(sn) || 0) + 1);
        const ini = g.charAt(0);
        if (ini) initials.set(ini, (initials.get(ini) || 0) + 1);
      }
      return { people, givenExact, fullSlug, surnames, initials, convention, houseName: String(S?.family?.houseName || '').trim() };
    }

    // returns [{ level: 'hard' | 'soft', code, message }] describing how a candidate name clashes
    function nameCollisionReport(candidate, used, opts = {}) {
      const issues = [];
      const clean = String(candidate || '').trim();
      if (!clean || !used) return issues;
      const parts = splitNameParts(clean, opts.nameOrder || '', opts.convention || used.convention || '');
      const givenFold = nameFold(parts.given || clean);
      if (CLICHE_GIVEN_NAMES.has(nameFold(parts.given)) || CLICHE_GIVEN_NAMES.has(nameFold(clean))) {
        issues.push({ level: 'soft', code: 'cliche', message: `"${parts.given || clean}" is a common stock name` });
      }
      const exact = used.givenExact.get(givenFold);
      if (exact) issues.push({ level: 'hard', code: 'duplicate_given', message: `given name duplicates ${exact.name}` });
      // player-defined banned names (S6) take priority and count as a hard clash.
      // Allowlisted proper nouns (S18) bypass the ban.
      const bannedList = Array.isArray(opts.banned) ? opts.banned : [];
      const allowList = Array.isArray(opts.allowlist) ? opts.allowlist : [];
      const isAllowlisted = (name) => allowList.some(a => nameFold(a) === nameFold(name));
      if (bannedList.length && bannedList.some(b => nameFold(b) && (nameFold(b) === nameFold(clean) || nameFold(b) === givenFold)) && !isAllowlisted(clean)) {
        issues.push({ level: 'hard', code: 'banned', message: `"${clean}" is on the banned-names list` });
      }
      const slugHit = used.fullSlug.get(stableNameSlug(clean, 'person'));
      if (slugHit && nameFold(slugHit.name) !== nameFold(clean)) {
        issues.push({ level: 'soft', code: 'slug', message: `reads like the existing name ${slugHit.name}` });
      }
      // near-phonetic match against every existing given name
      const candSoundex = nameSoundex(givenFold);
      let phoneticHit = false;
      for (const p of used.people) {
        const other = nameFold(p.given);
        if (!other || other === givenFold) continue;
        const d = nameDistance(givenFold, other);
        const minLen = Math.min(givenFold.length, other.length);
        if (minLen >= 3 && d === 1) { issues.push({ level: 'hard', code: 'phonetic', message: `sounds like ${p.name}` }); phoneticHit = true; break; }
        if (minLen >= 5 && d === 2) { issues.push({ level: 'soft', code: 'phonetic', message: `sounds close to ${p.name}` }); phoneticHit = true; break; }
      }
      // Soundex fallback (S3): catch differently-spelled but identical-sounding names
      if (!phoneticHit && candSoundex) {
        for (const p of used.people) {
          const other = nameFold(p.given);
          if (!other || other === givenFold) continue;
          if (nameSoundex(other) === candSoundex) { issues.push({ level: 'soft', code: 'soundex', message: `sounds identical to ${p.name}` }); break; }
        }
      }
      const ini = givenFold.charAt(0);
      if (ini && (used.initials.get(ini) || 0) >= 2) {
        issues.push({ level: 'soft', code: 'initial', message: `several characters already start with "${ini.toUpperCase()}"` });
      }
      return issues;
    }

    // best-effort distinct alternatives for a flagged name (onset swap + suffix variants)
    function suggestDistinctNames(candidate, used, count = 3) {
      const parts = splitNameParts(String(candidate || '').trim(), '', used?.convention || '');
      const base = parts.given || String(candidate || '').trim();
      if (!base) return [];
      const folded = nameFold(base);
      const pool = [];
      const tail = base.slice(1);
      for (const ch of 'bdfghjklmnprstvwz') {
        if (pool.length >= count) break;
        const guess = ch + tail;
        if (nameFold(guess) === folded) continue;
        if (!nameCollisionReport(guess, used, {}).some(i => i.level === 'hard')) pool.push(guess[0].toUpperCase() + guess.slice(1));
      }
      for (const suf of ['n', 'ra', 'el', 'a', 'o']) {
        if (pool.length >= count) break;
        const guess = base + suf;
        if (!nameCollisionReport(guess, used, {}).some(i => i.level === 'hard')) pool.push(guess[0].toUpperCase() + guess.slice(1));
      }
      return [...new Set(pool)].slice(0, count);
    }

    // compact roster line for the AI prompt (also reminds the model of the banned stock names).
    // dataOnly=true (S20) drops the rule prose when a static naming protocol is already enabled.
    function nameRosterPromptLine(S, max = 40, dataOnly = false, extraNames = []) {
      const used = collectUsedNames(S, extraNames);
      const names = [...new Set(used.people.map(p => p.name))].filter(Boolean);
      if (!names.length) return '';
      const shown = names.slice(0, max);
      const list = `${shown.join(', ')}${names.length > max ? ` (+${names.length - max} more)` : ''}`;
      if (dataOnly) return `Existing character names already in play: ${list}.`;
      return `Existing character names already in play (never reuse a given name, and avoid new names that rhyme or sound similar): ${list}. Avoid stock names such as Kael, Lyra, Elena, Marcus, Jin, Hana, Kenji, Mei, Liam, Zara.`;
    }
