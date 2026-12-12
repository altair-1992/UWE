// Clickable names: wraps known NPC and place names inside story text; tapping one opens a small description popup.
// Reads window.app.state (NPC bonds/dossiers + Atlas places); stores nothing itself.
// DEBUG: a name not linking -> check it exists in S.rel / S.atlas.places and is 3+ letters.
// -----------------------------------------------------------
    // naming conventions where the family name comes FIRST ("Lin Tianzhu"), used to find the given name safely
    const SURNAME_FIRST_RE = /chinese|korean|japanese|vietnam/i;
    const NAME_TITLE_WORDS = new Set(['sir', 'lord', 'lady', 'elder', 'master', 'senior', 'junior', 'madam', 'dr', 'captain', 'king', 'queen', 'prince', 'princess', 'dame', 'saint', 'general', 'duke', 'baron', 'the']);

    // 'surname' | 'given' | 'none' for one person: the NPC's own setting wins over the world's naming convention
    function nameOrderOf(rec, naming) {
      const o = String(rec?.nameOrder || '').toLowerCase();
      if (o === 'surname' || o === 'given' || o === 'none') return o;
      if (SURNAME_FIRST_RE.test(naming || '')) return 'surname';
      if (/mixed|custom/i.test(naming || '')) return 'none';
      return 'given';
    }

    // splits a full name into {given, surname}; single-word names and 'none' order have neither
    function splitPersonName(name, order) {
      const p = String(name || '').trim().split(/\s+/).filter(Boolean);
      if (p.length < 2 || order === 'none') return { given: '', surname: '' };
      return order === 'surname' ? { surname: p[0], given: p.slice(1).join(' ') } : { given: p[0], surname: p[p.length - 1] };
    }

    // builds [{name, kind, id}] of everything that may be linked. Rules: full names always; a given name alone only when it is
    // unique and not anyone's surname; surnames alone NEVER; explicit "also known as" aliases when unique. Places: full names only.
    function buildEntityIndex() {
      const S = window.app?.state;
      const out = [];
      if (!S) return out;
      const naming = S.char?.persona?.namingConvention || '';
      const people = new Map();
      for (const [id, r] of Object.entries(S.rel || {})) if (r?.name) people.set(id, { name: String(r.name).trim(), rec: S.npcRecords?.[id] });
      for (const [id, r] of Object.entries(S.npcRecords || {})) if (r?.name) people.set(id, { name: String(r.name).trim(), rec: r });
      const taken = new Set();
      const push = (name, kind, id) => { if (name.length >= 3 && !taken.has(name)) { taken.add(name); out.push({ name, kind, id }); return true; } return false; };
      const surnames = new Set(), derived = new Map(), explicit = new Map();
      const addTo = (map, text, id) => { if (!map.has(text)) map.set(text, new Set()); map.get(text).add(id); };
      for (const [id, p] of people) {
        push(p.name, 'person', id);
        const { given, surname } = splitPersonName(p.name, nameOrderOf(p.rec, naming));
        if (surname) surnames.add(surname);
        if (given && given.length >= 3 && !NAME_TITLE_WORDS.has(given.toLowerCase())) addTo(derived, given, id);
        for (const a of String(p.rec?.aliases || '').split(/[,;\n]+/).map(x => x.trim()).filter(x => x.length >= 3 && !NAME_TITLE_WORDS.has(x.toLowerCase()))) addTo(explicit, a, id);
      }
      for (const [id, pl] of Object.entries(S.atlas?.places || {})) push(String(pl?.name || '').trim(), 'place', id);
      const fullNames = new Set(out.map(e => e.name));
      for (const [text, ids] of derived) if (ids.size === 1 && !fullNames.has(text) && !surnames.has(text) && !explicit.has(text)) push(text, 'person', [...ids][0]);
      for (const [text, ids] of explicit) if (ids.size === 1 && !fullNames.has(text)) push(text, 'person', [...ids][0]);
      return out.sort((a, b) => b.name.length - a.name.length);
    }

    // description lines for the popup
    function entityInfoLines(e) {
      const S = window.app?.state || {};
      const clip = (v) => String(v || '').trim().slice(0, 180);
      if (e.kind === 'place') {
        const p = S.atlas?.places?.[e.id] || {};
        return { sub: [p.kind, p.region].filter(Boolean).join(' · ') || 'Place',
          lines: [p.danger ? `Danger: ${p.danger}` : '', p.controller ? `Controlled by: ${p.controller}` : '', clip(p.desc)].filter(Boolean) };
      }
      const d = S.npcRecords?.[e.id] || {};
      const lines = [d.age != null ? `Age: ${d.age}` : '', clip(d.appearance), clip(d.personality), d.ambition ? `Ambition: ${clip(d.ambition)}` : '', clip(d.background)].filter(Boolean);
      return { sub: 'Person', lines: lines.length ? lines : ['No dossier yet. Open Status and use ✨ Auto or Dossier.'] };
    }

    // closes the popup
    function hideEntityPopup() { document.getElementById('ent-pop')?.remove(); }

    // shows the popup next to the tapped name (clamped to the screen)
    function showEntityPopup(e, anchor) {
      hideEntityPopup();
      const info = entityInfoLines(e);
      const pop = h('div', { id: 'ent-pop' }, h('b', {}, e.name), h('div', { class: 'k' }, info.sub), ...info.lines.map(l => h('div', {}, l)));
      document.body.append(pop);
      const r = anchor.getBoundingClientRect();
      pop.style.left = Math.max(8, Math.min(window.innerWidth - pop.offsetWidth - 8, r.left)) + 'px';
      const below = r.bottom + 6;
      pop.style.top = (below + pop.offsetHeight > window.innerHeight - 8 ? Math.max(8, r.top - pop.offsetHeight - 6) : below) + 'px';
    }

    document.addEventListener('click', (ev) => { if (!ev.target.closest?.('.ent-link, #ent-pop')) hideEntityPopup(); });

    // walks the text nodes of a rendered story block and wraps known names; returns the same container
    function linkEntities(container) {
      const idx = buildEntityIndex();
      if (!idx.length) return container;
      const byName = new Map(idx.map(e => [e.name, e]));
      const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const re = new RegExp(`(?<![\\p{L}\\p{N}])(${idx.map(e => esc(e.name)).join('|')})(?![\\p{L}\\p{N}])`, 'gu');
      const walker = document.createTreeWalker(container, NodeFilter.SHOW_TEXT);
      const nodes = [];
      while (walker.nextNode()) nodes.push(walker.currentNode);
      for (const node of nodes) {
        if (node.parentElement?.closest('.ent-link, .fx-system-title')) continue;
        const text = node.nodeValue;
        if (!re.test(text)) { re.lastIndex = 0; continue; }
        re.lastIndex = 0;
        const frag = document.createDocumentFragment();
        let last = 0;
        for (const m of text.matchAll(re)) {
          if (m.index > last) frag.append(text.slice(last, m.index));
          const ent = byName.get(m[1]);
          frag.append(h('span', { class: 'ent-link', onclick: (ev) => { ev.stopPropagation(); showEntityPopup(ent, ev.currentTarget); } }, m[1]));
          last = m.index + m[1].length;
        }
        if (last < text.length) frag.append(text.slice(last));
        node.replaceWith(frag);
      }
      return container;
    }
