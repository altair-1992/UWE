// Story text rendering plus the text-style, theme and relationship-flavour lists.
// ------------------------------------------------------------
    // turns raw AI text into styled story HTML nodes (paragraphs, dialogue, emphasis)
    function formatStoryText(rawText) {
      const container = h('div', { class: 'story-stream' });
      const lines = String(rawText || '').split('\n');

      const parseInline = (str) => {
        const frag = document.createDocumentFragment();
        const re = /(\[THOUGHT:\s*[^\]]+\]|\*\*[^*\n]+\*\*|\*[^*\n]+\*|["“][^"”\n]+["”])/g;
        let last = 0;
        for (const m of str.matchAll(re)) {
          if (m.index > last) frag.append(str.slice(last, m.index));
          const tok = m[0];
          if (/^\[THOUGHT:/i.test(tok)) {
            frag.append(h('span', { class: 'fx-thought' }, tok.replace(/^\[THOUGHT:\s*|\]$/gi, '')));
          } else if (/^\*[^*]+\*$/.test(tok)) {
            frag.append(h('span', { class: 'fx-thought' }, tok.slice(1, -1)));
          } else if (/^\*\*/.test(tok)) {
            frag.append(h('b', {}, tok.slice(2, -2)));
          } else if (/^["“]/.test(tok)) {
            frag.append(h('span', { class: 'fx-dialogue' }, tok));
          } else {
            frag.append(tok);
          }
          last = m.index + tok.length;
        }
        if (last < str.length) frag.append(str.slice(last));
        return frag;
      };

      for (const ln of lines) {
        const trimmed = ln.trim();
        if (!trimmed) {
          container.append(h('div', { class: 'fx-spacer' }));
          continue;
        }
        if (/^\[REALM\s+TRANSITION:/i.test(trimmed)) {
          container.append(h('div', { class: 'fx-realm' }, trimmed.replace(/^\[REALM\s+TRANSITION:\s*|\]$/gi, '')));
          continue;
        }
        // [SYSTEM ...], [QUEST ...], [STATUS ...] etc. render as a titled system message (style: Settings -> Appearance)
        const sysM = trimmed.match(/^\[(SYSTEM NOTICE|SYSTEM|QUEST|STATUS|NOTICE|SKILL|ALERT)\s*:?\s*([\s\S]*?)\]$/i);
        if (sysM) {
          container.append(h('div', { class: 'fx-system' },
            h('div', { class: 'fx-system-title' }, sysM[1].toUpperCase()),
            h('div', { class: 'fx-system-body' }, parseInline(sysM[2]))));
          continue;
        }
        container.append(h('p', {}, parseInline(ln)));
      }
      return linkEntities(container);   // makes known NPC/place names tappable
    }

    const TEXT_STYLES = [['classic', 'Classic (Default)'], ['novel', 'Novel (indented, justified serif)'], ['webnovel', 'Web Novel (airy paragraphs)'], ['screenplay', 'Screenplay (mono, indented dialogue)'], ['terminal', 'Terminal (mono, accent text)'], ['manuscript', 'Manuscript (drop cap)'], ['minimal', 'Minimal (no colored dialogue)'], ['compact', 'Compact'], ['bold', 'Bold Dialogue']];
    const MORE_THEMES = [['midnight-blue', 'Midnight Blue'], ['royal-purple', 'Royal Purple'], ['forest-moss', 'Forest Moss'], ['ocean-teal', 'Ocean Teal'], ['amoled-black', 'AMOLED Black'], ['nord-frost', 'Nord Frost'], ['sepia-paper', 'Sepia Paper (Light)'], ['rose-quartz', 'Rose Quartz (Light)']];
    const REL_FLAVOR = {
      cultivation: ['Dao Lovers', 'Dao Companions (Spouses)', 'Heart Companions', 'Side Consorts', 'Secret Dao Lovers', 'Twin-Cultivation Partners', 'Allies, Masters & Rivals'],
      murim: ['Jianghu Lovers', 'Martial Spouses', 'Sworn Sweethearts', 'Hidden Consorts', 'Secret Liaisons', 'Blade-Heart Lovers', 'Allies, Masters & Rivals']
    };
