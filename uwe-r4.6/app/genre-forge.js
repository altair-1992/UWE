// Custom Genre Forge: merges one LEAD preset with up to two SUPPORT presets into a single world (id 'custom_blend').
// Lead owns the hard mechanics (progression, calendar, attributes, resources, ranks, UI skin); supports add flavor (origins, option pools, canon, rules, tropes, extra fields).
// The merged world is stored in state.worldConfig, so saves never depend on the source presets. DEBUG: preview a blend in the console with buildBlendedPreset({lead:'cultivation',supports:[{id:'scifi',weight:30}],fusion:''}).
// ------------------------------------------------------------
    const FORGE_LIMITS = { maxSupports: 2, canonPer: 3, rulesPer: 2, optionsPer: 3, originsPer: 2, poolPer: 3, extrasMax: 6, tropesMax: 8 };

    // presets that can take part in a blend (everything except the blank canvas)
    function forgeSources() { return Object.values(PRESETS).filter(p => p.id !== 'blank'); }

    const _forgeUniq = (arr) => [...new Set(arr.filter(x => x != null && String(x).trim() !== ''))];
    const _forgeFirstSentence = (t) => { const m = String(t || '').match(/^.*?[.!?](\s|$)/); return (m ? m[0] : String(t || '')).trim(); };

    // validated blend: { lead, supports:[{id,weight 10-60}], fusion, name }
    function normalizeBlend(b) {
      const lead = PRESETS[b?.lead] && b.lead !== 'blank' ? b.lead : '';
      const seen = new Set([lead]);
      const supports = [];
      for (const s of (b?.supports || [])) {
        if (!s || !PRESETS[s.id] || s.id === 'blank' || seen.has(s.id) || supports.length >= FORGE_LIMITS.maxSupports) continue;
        seen.add(s.id);
        supports.push({ id: s.id, weight: Math.max(10, Math.min(60, Math.round(Number(s.weight) || 30))) });
      }
      return { lead, supports, fusion: String(b?.fusion || '').slice(0, 600), name: String(b?.name || '').slice(0, 80) };
    }

    // human-readable notes about what the blend can and cannot combine
    function blendWarnings(b) {
      const n = normalizeBlend(b); const out = [];
      const lead = PRESETS[n.lead]; if (!lead) return out;
      for (const s of n.supports) {
        const p = PRESETS[s.id];
        if (p.progression?.name !== lead.progression?.name) out.push(`Power ladder: "${lead.progression.name}" from ${lead.name} is used; ${p.name} adds flavor, not its own ladder.`);
        if (p.calendar?.startYear !== lead.calendar?.startYear || p.calendar?.daysPerYear !== lead.calendar?.daysPerYear) out.push(`Calendar: ${lead.name}\u2019s calendar is used.`);
        const leadRes = (lead.resources || []).map(r => r.name).join(', ');
        out.push(`Resources: ${lead.name}\u2019s (${leadRes}) are used; ${p.name} resources are not added.`);
      }
      return _forgeUniq(out);
    }

    // builds the merged preset (or null when no lead is chosen)
    function buildBlendedPreset(blend) {
      const n = normalizeBlend(blend);
      const lead = PRESETS[n.lead]; if (!lead) return null;
      const sups = n.supports.map(s => ({ p: PRESETS[s.id], w: s.weight }));
      const all = [lead, ...sups.map(s => s.p)];
      const out = clone(lead);
      out.id = 'custom_blend';
      out.uiBase = lead.id;
      out.blend = n;
      out.name = n.name.trim() || `Genre Forge: ${all.map(p => p.name).join(' + ')}`;
      out.genre = all.map(p => p.genre).join(' + ');
      out.presetLabel = out.genre;
      out.description = `A blended world: ${all.map(p => p.name).join(' with ')}.`;
      const fusionLine = n.fusion.trim();

      // lore
      const lore = clone(lead.lore || { premise: '', canon: [], rules: [], tone: '', tropes: [] });
      lore.premise = [lead.lore?.premise || '', ...sups.map(s => `This world also draws on ${s.p.genre}: ${_forgeFirstSentence(s.p.lore?.premise)}`), fusionLine ? `Fusion rule: ${fusionLine}` : ''].filter(Boolean).join(' ');
      lore.canon = _forgeUniq([...(lead.lore?.canon || []), ...sups.flatMap(s => (s.p.lore?.canon || []).slice(0, Math.max(1, Math.round(FORGE_LIMITS.canonPer * s.w / 40)))), fusionLine ? `Fusion rule: ${fusionLine}` : '']);
      lore.rules = _forgeUniq([...(lead.lore?.rules || []), ...sups.flatMap(s => (s.p.lore?.rules || []).slice(0, FORGE_LIMITS.rulesPer)), fusionLine ? `Fusion rule: ${fusionLine}` : '']);
      lore.tone = [lead.lore?.tone, ...sups.map(s => s.p.lore?.tone)].filter(Boolean).join('; with undertones of ');
      lore.tropes = _forgeUniq([...(lead.lore?.tropes || []), ...sups.flatMap(s => s.p.lore?.tropes || [])]).slice(0, FORGE_LIMITS.tropesMax);
      out.lore = lore;
      out.defaultRules = lore.rules.join(' ');
      out.narrationDirective = [lead.narrationDirective, ...sups.map(s => `Blend in the flavor of ${s.p.genre}: ${_forgeFirstSentence(s.p.narrationDirective)}`), fusionLine ? `Fusion rule to honor: ${fusionLine}` : ''].filter(Boolean).join(' ');

      // traits: supports add a few extra options (ids prefixed so they stay unique)
      for (const key of ['optionsA', 'optionsB']) {
        const extra = sups.flatMap(s => (s.p.traits?.[key] || []).slice(0, FORGE_LIMITS.optionsPer).map(o => ({ ...o, id: `${s.p.id}__${o.id}`, mult: Math.min(1.6, o.mult || 1), weight: Math.max(2, Math.round((o.weight || 10) * s.w / 100)) })));
        out.traits[key] = [...(out.traits[key] || []), ...extra];
      }
      // origins: clamp stage to the lead ladder and keep only resources the lead has
      const stageMax = Math.max(0, (lead.progression?.stages || []).length - 1);
      const resIds = new Set((lead.resources || []).map(r => r.id));
      for (const s of sups) {
        for (const o of (s.p.origins || []).slice(0, FORGE_LIMITS.originsPer)) {
          const res = {}; for (const [k, v] of Object.entries(o.resources || {})) if (resIds.has(k)) res[k] = v;
          out.origins.push({ name: o.name, stage: Math.min(o.stage || 0, stageMax), resources: res });
        }
      }

      // creation schema: lead labels + merged option pools and extras
      const ls = getCreationSchema(lead); const ss = sups.map(s => getCreationSchema(s.p));
      const pick = (key, per) => _forgeUniq([...(ls[key] || []), ...ss.flatMap(x => (x[key] || []).slice(0, per))]);
      const extras = [...(ls.extras || []), ...ss.flatMap((x, i) => (x.extras || []).map(e => ({ ...e, id: `${sups[i].p.id}_${e.id}` })))].slice(0, FORGE_LIMITS.extrasMax);
      out.creation = { labels: { ...ls.labels }, gear: pick('gear', 3), factions: pick('factions', 2), hooks: pick('hooks', 2), ambitions: pick('ambitions', 2), temperaments: pick('temperaments', 2), archetypes: ls.archetypes || null, cheatTypes: pick('cheatTypes', 3), cheatHint: ls.cheatHint, extras };

      // creation pool: lead + a few from each support
      const raw = (p) => PRESET_CREATION_EXTRAS[p.id] || {};
      const poolKey = (key) => _forgeUniq([...(raw(lead)[key] || []), ...sups.flatMap(s => (raw(s.p)[key] || []).slice(0, FORGE_LIMITS.poolPer))]);
      out.creationPool = { namingConvention: raw(lead).namingConvention || 'English', sampleNames: raw(lead).sampleNames, bodies: poolKey('bodies'), aptitudes: poolKey('aptitudes'), techniques: poolKey('techniques'), professions: poolKey('professions'), regions: poolKey('regions'), places: poolKey('places') };
      return out;
    }

    // re-applies the Genre Forge blend to the wizard: rebuilds the merged world and the draft (profile, cheat and blend are kept)
    function applyBlendToSetup(draft) {
      const S = app.state;
      draft.blend = normalizeBlend(draft.blend);
      const merged = buildBlendedPreset(draft.blend);
      S.worldConfig = clone(merged || PRESETS.blank);
      const d0 = S._setupDraft;
      S._keepDraft = d0 ? { name: d0.name, age: d0.age, gender: d0.gender, appearance: d0.appearance, openingNotes: d0.openingNotes, cheat: d0.cheat, blend: d0.blend } : null;
      S._setupDraft = null;
      app.applyAppearance();
      app.paint();
    }

    // Custom Genre Forge card: lead genre + up to two weighted supporting genres + fusion rule (only for the Custom preset)
    function renderGenreForgeBlendCard(draft, preset) {
      if (preset.id !== 'blank' && preset.id !== 'custom_blend') return null;
      draft.blend = draft.blend || { lead: '', supports: [], fusion: '', name: '' };
      const b = draft.blend;
      b.supports = Array.isArray(b.supports) ? b.supports : [];
      const sources = forgeSources();
      const sel = (value, includeNone, noneLabel, exclude, onPick) => {
        const el = h('select', {}, includeNone ? h('option', { value: '' }, noneLabel) : null, ...sources.filter(p => !exclude.includes(p.id)).map(p => h('option', { value: p.id }, `${p.name} \u2014 ${p.genre}`)));
        el.value = value || '';
        el.onchange = () => { onPick(el.value); applyBlendToSetup(draft); };
        return el;
      };
      const supportRow = (idx) => {
        const cur = b.supports[idx] || { id: '', weight: 30 };
        const taken = [b.lead, ...b.supports.filter((_, i) => i !== idx).map(s => s.id)];
        const picker = sel(cur.id, true, '\u2014 none \u2014', taken, (v) => { if (v) b.supports[idx] = { id: v, weight: cur.weight || 30 }; else b.supports.splice(idx, 1); });
        const wLabel = h('span', { class: 'm', style: 'min-width:44px;text-align:right' }, `${cur.weight || 30}%`);
        const range = h('input', { type: 'range', min: '10', max: '60', step: '5', value: String(cur.weight || 30), style: 'flex:1;min-height:0' });
        range.oninput = () => { wLabel.textContent = `${range.value}%`; };
        range.onchange = () => { if (b.supports[idx]) { b.supports[idx].weight = Number(range.value); applyBlendToSetup(draft); } };
        if (!b.lead || !cur.id) range.disabled = true;
        return h('div', { style: 'margin-bottom:6px' }, h('label', {}, `Supporting Genre ${idx + 1}`), picker, h('div', { style: 'display:flex;align-items:center;gap:8px;margin-top:4px' }, h('span', { class: 'm' }, 'Influence'), range, wLabel));
      };
      const leadSel = sel(b.lead, true, '\u2014 none (plain custom world) \u2014', [], (v) => { b.lead = v; if (!v) b.supports = []; });
      const nameIn = h('input', { value: b.name || '', placeholder: 'Optional world name (default: Genre Forge: A + B)' });
      nameIn.oninput = () => { b.name = nameIn.value; };
      nameIn.onchange = () => { if (b.lead) applyBlendToSetup(draft); };
      const fusionTa = h('textarea', { style: 'min-height:64px', placeholder: 'Fusion rule, e.g. "cultivators exist inside a gate-and-rank system; qi is sold as mana cores."' }, b.fusion || '');
      fusionTa.oninput = () => { b.fusion = fusionTa.value; };
      fusionTa.onchange = () => { if (b.lead) applyBlendToSetup(draft); };
      const warnings = b.lead ? blendWarnings(b) : [];
      const leadP = PRESETS[b.lead];
      const supWeights = b.supports.filter(s => PRESETS[s.id]).map(s => s.weight || 30);
      const leadWeight = Math.max(20, 100 - supWeights.reduce((a, x) => a + x, 0));
      const summary = leadP ? h('div', { class: 'm', style: 'margin-top:8px;font-size:11px;line-height:1.5' },
        h('div', {}, h('strong', {}, 'Blend: '), `${leadP.name} (lead, ${leadWeight}%)${b.supports.filter(s => PRESETS[s.id]).map(s => ` + ${PRESETS[s.id].name} (${s.weight}%)`).join('')}`),
        h('div', {}, h('strong', {}, 'Result: '), `${preset.lore?.canon?.length || 0} canon facts, ${preset.lore?.rules?.length || 0} rules, ${preset.origins?.length || 0} origins, ${preset.traits?.optionsA?.length || 0}/${preset.traits?.optionsB?.length || 0} trait options.`),
        ...warnings.map(w => h('div', { style: 'opacity:.8' }, '\u2022 ' + w))
      ) : h('div', { class: 'm', style: 'margin-top:8px;font-size:11px' }, 'Pick a lead genre to blend. Leave it empty to build a plain custom world.');
      return h('div', { class: 'card elev genre-card', style: 'margin:10px 0;padding:10px' },
        h('div', { class: 'hdr-kicker', style: 'margin-bottom:2px' }, '\u2692 GENRE FORGE (MIX GENRES)'),
        h('div', { class: 'm', style: 'margin-bottom:8px;font-size:11px' }, 'The lead genre sets the power ladder, calendar, stats and currency. Supporting genres add origins, options, canon, rules and flavor. Changing the blend regenerates the premise and rules.'),
        h('label', {}, 'Lead Genre'), leadSel,
        b.lead ? supportRow(0) : null,
        b.lead && b.supports.length >= 1 ? supportRow(1) : null,
        b.lead ? h('label', {}, 'World Name (optional)') : null, b.lead ? nameIn : null,
        b.lead ? h('label', {}, 'Fusion Rule (how the genres fit together)') : null, b.lead ? fusionTa : null,
        summary
      );
    }
