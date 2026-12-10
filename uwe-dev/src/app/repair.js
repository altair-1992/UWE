// app methods: state repair & diagnostics (Settings > Gameplay & Data > Repair & Diagnostics).
// Fixes common breakage without touching recorded story turns: clock drift, malformed/duplicated inventory,
// relationships, milestones, world-simulation records, lore ids and atlas links. Every repair is idempotent
// and reports what it changed. DEBUG: a repair that reports nothing -> the data was already consistent.
// ------------------------------------------------------------
    // duplicated keys within a list (case-insensitive by default); blank keys are ignored
    function repairDuplicates(list, keyFn) {
      const seen = new Set(), dups = new Set();
      for (const item of Array.isArray(list) ? list : []) {
        const key = String(keyFn(item) ?? '').trim().toLocaleLowerCase();
        if (!key) continue;
        if (seen.has(key)) dups.add(key); else seen.add(key);
      }
      return [...dups];
    }

    // a social link is valid when both ends are "player" or a known relationship record
    function repairLinkValid(link, knownIds) {
      if (!link || typeof link !== 'object') return false;
      const ok = id => id === 'player' || knownIds.has(String(id));
      return ok(String(link.fromId)) && ok(String(link.toId));
    }

    // repair tasks. `run(S)` mutates state and returns a short summary ('' = nothing to fix).
    const REPAIR_TASKS = [
      {
        id: 'time', label: 'Clock & time',
        run(S) {
          const fixes = [];
          const t = Number(S.t);
          if (!Number.isFinite(t) || t < 0) { S.t = 0; fixes.push('reset invalid clock to 0'); }
          if (S.char) {
            if (!Number.isFinite(Number(S.char.t0)) || Number(S.char.t0) < 0) { S.char.t0 = 0; fixes.push('reset birth anchor'); }
            else if (Number(S.char.t0) > Number(S.t)) { S.char.t0 = Number(S.t); fixes.push('clamped birth anchor to now'); }
            if (!Number.isFinite(Number(S.char.age0)) || Number(S.char.age0) < 1) { S.char.age0 = 18; fixes.push('reset starting age'); }
          }
          return fixes.join(', ');
        }
      },
      {
        id: 'inventory', label: 'Inventory',
        run(S) {
          const inv = S.inventory && typeof S.inventory === 'object' ? S.inventory : (S.inventory = {});
          const clean = (list) => {
            const out = [], index = new Map();
            for (const raw of Array.isArray(list) ? list : []) {
              if (!raw || typeof raw !== 'object') continue;
              const name = String(raw.name || raw.title || '').trim();
              if (!name) continue;
              const rec = { ...raw, name: name.slice(0, 120) };
              if (rec.qty !== undefined) rec.qty = Math.max(1, Math.floor(Number(rec.qty) || 1));
              const key = name.toLocaleLowerCase();
              if (index.has(key)) {
                const prev = index.get(key);
                if (rec.qty !== undefined && prev.qty !== undefined) prev.qty += rec.qty;
                if (!prev.detail && rec.detail) prev.detail = rec.detail;
              } else { index.set(key, rec); out.push(rec); }
            }
            return out;
          };
          const before = (Array.isArray(inv.items) ? inv.items.length : 0) + (Array.isArray(inv.techniques) ? inv.techniques.length : 0);
          inv.items = clean(inv.items);
          inv.techniques = clean(inv.techniques).map(rec => ({ ...rec, mastery: rec.mastery !== undefined ? Math.max(1, Math.floor(Number(rec.mastery) || 1)) : rec.mastery }));
          const after = inv.items.length + inv.techniques.length;
          const drops = before - after;
          return drops > 0 ? `removed ${drops} duplicate/blank entr${drops === 1 ? 'y' : 'ies'}` : '';
        }
      },
      {
        id: 'relationships', label: 'Relationships',
        run(S) {
          normalizeFamilyRelationshipRecords(S);
          normalizeRelationshipRecords(S);
          normalizeNpcDossiers(S);
          normalizeSocialLinks(S);
          let changed = 0;
          const byName = new Map();
          for (const [id, rel] of Object.entries(S.rel || {})) {
            const key = String(rel.name || '').trim().toLocaleLowerCase();
            if (!key) continue;
            if (byName.has(key)) {
              const keepId = byName.get(key);
              const keep = S.rel[keepId], extra = S.rel[id];
              keep.affection = Math.max(Number(keep.affection) || 0, Number(extra.affection) || 0);
              keep.trust = Math.max(Number(keep.trust) || 0, Number(extra.trust) || 0);
              delete S.rel[id]; delete S.npcRecords?.[id];
              (S.socialLinks || []).forEach(l => { if (l.fromId === id) l.fromId = keepId; if (l.toId === id) l.toId = keepId; });
              changed++;
            } else byName.set(key, id);
          }
          const links = Array.isArray(S.socialLinks) ? S.socialLinks : (S.socialLinks = []);
          const known = new Set(['player', ...Object.keys(S.rel || {})]);
          const keptLinks = links.filter(l => repairLinkValid(l, known));
          if (keptLinks.length !== links.length) { S.socialLinks = keptLinks; changed += links.length - keptLinks.length; }
          normalizeSocialLinks(S);
          return changed ? `merged ${changed} duplicate/dangling record${changed === 1 ? '' : 's'}` : '';
        }
      },
      {
        id: 'milestones', label: 'Milestones',
        run(S) {
          if (!S.char) return '';
          const list = Array.isArray(S.char.milestones) ? S.char.milestones : [];
          const seen = new Set(), out = [];
          for (const raw of list) {
            const m = typeof raw === 'string' ? { title: raw } : raw;
            const title = String(m?.title || '').trim();
            if (!title) continue;
            const key = title.toLocaleLowerCase();
            if (seen.has(key)) continue;
            seen.add(key);
            out.push({
              title: title.slice(0, 200),
              detail: String(m?.detail || '').trim(),
              clock: String(m?.clock || '').trim() || formatClock(S, S.t || 0)
            });
          }
          const removed = list.length - out.length;
          S.char.milestones = out;
          return removed ? `removed ${removed} duplicate/untitled milestone${removed === 1 ? '' : 's'}` : '';
        }
      },
      {
        id: 'worldsim', label: 'World simulation',
        run(S) {
          const sim = normalizeWorldSimulation(S);
          let changed = 0;
          const events = Array.isArray(sim.events) ? sim.events : [];
          const cleanEvents = events.filter(e => e && typeof e === 'object' && Number.isFinite(Number(e.minute)));
          if (cleanEvents.length !== events.length) { changed += events.length - cleanEvents.length; sim.events = cleanEvents; }
          const history = Array.isArray(sim.history) ? sim.history : [];
          const ids = new Set(history.map(h => h && h.id));
          for (const h of history) {
            if (!Array.isArray(h.causeEventIds)) continue;
            const kept = h.causeEventIds.filter(id => ids.has(id));
            if (kept.length !== h.causeEventIds.length) { h.causeEventIds = kept; changed++; }
          }
          const knownNpcs = new Set(Object.keys(S.rel || {}));
          const profiles = sim.npcProfiles && typeof sim.npcProfiles === 'object' ? sim.npcProfiles : {};
          for (const id of Object.keys(profiles)) {
            if (!knownNpcs.has(id)) { delete profiles[id]; changed++; }
          }
          return changed ? `cleaned ${changed} simulation record${changed === 1 ? '' : 's'}` : '';
        }
      },
      {
        id: 'lorebook', label: 'Lorebook',
        run(S) {
          const list = Array.isArray(S.lorebook) ? S.lorebook : (S.lorebook = []);
          const seen = new Set(), out = [];
          for (const e of list) {
            if (!e || typeof e !== 'object') continue;
            let id = String(e.id || '').trim() || `lore_${out.length + 1}`;
            while (seen.has(id)) id = `${id}_x`;
            seen.add(id);
            out.push({ ...e, id, title: String(e.title || '').trim() || `Lore Entry ${out.length + 1}` });
          }
          const removed = list.length - out.length;
          const fixed = out.filter((e, i) => list[i] && list[i].id !== e.id).length;
          S.lorebook = out;
          return (removed + fixed) ? `repaired ${removed + fixed} lore entr${(removed + fixed) === 1 ? 'y' : 'ies'}` : '';
        }
      },
      {
        id: 'atlas', label: 'Atlas',
        run(S) {
          if (!S.atlas || typeof S.atlas !== 'object') S.atlas = { places: {}, routes: [], currentPlaceId: '' };
          const places = S.atlas.places && typeof S.atlas.places === 'object' ? S.atlas.places : (S.atlas.places = {});
          let changed = 0;
          for (const p of Object.values(places)) {
            if (p && p.parentId && !places[p.parentId]) { p.parentId = ''; changed++; }
          }
          const routes = Array.isArray(S.atlas.routes) ? S.atlas.routes : [];
          const kept = routes.filter(r => r && places[r.from] && places[r.to]);
          if (kept.length !== routes.length) { S.atlas.routes = kept; changed += routes.length - kept.length; }
          if (S.atlas.currentPlaceId && !places[S.atlas.currentPlaceId]) { S.atlas.currentPlaceId = ''; changed++; }
          return changed ? `repaired ${changed} atlas link${changed === 1 ? '' : 's'}` : '';
        }
      },
      {
        id: 'household', label: 'Family & household',
        run(S) {
          const beforeLinks = (Array.isArray(S.socialLinks) ? S.socialLinks : []).length;
          syncLegacyFamilyLinks(S);   // ensures spouses/children exist as NPC records with kin links
          normalizeNpcDossiers(S);
          let assigned = 0;
          for (const unit of deriveFamilyUnits(S)) {
            for (const id of unit.members) {
              if (id === 'player') continue;
              const rec = S.npcRecords?.[id];
              if (rec && !rec.householdId) { rec.householdId = unit.id; assigned++; }
            }
          }
          const fixes = [];
          if (assigned) fixes.push(`linked ${assigned} relative${assigned === 1 ? '' : 's'} to a household`);
          if ((Array.isArray(S.socialLinks) ? S.socialLinks : []).length !== beforeLinks) fixes.push('migrated legacy family links');
          return fixes.join(', ');
        }
      },
      {
        id: 'surname', label: 'Surnames',
        run(S) {
          normalizeNpcDossiers(S);
          let filled = 0;
          for (const unit of deriveFamilyUnits(S)) {
            const dominant = familyUnitDominantSurname(unit);
            if (!dominant) continue;   // no clear majority surname -> leave names alone
            for (const id of unit.members) {
              if (id === 'player') continue;
              const rec = S.npcRecords?.[id];
              if (rec && !rec.surname) { rec.surname = dominant; filled++; }
            }
          }
          return filled ? `backfilled ${filled} missing surname${filled === 1 ? '' : 's'}` : '';
        }
      }
    ];

    Object.assign(app, {
      // scans state for problems; returns [{id, label, detail, severity}]
      diagnoseState() {
        const S = this.state || {};
        const out = [];
        const push = (id, label, detail, severity = 'warn') => out.push({ id, label, detail, severity });

        const t = Number(S.t);
        if (!Number.isFinite(t) || t < 0) push('time', 'Invalid clock', `Campaign time is "${S.t}" but must be a non-negative number.`, 'error');
        if (S.char && Number(S.char.t0) > Number(S.t)) push('time', 'Birth anchor ahead of clock', 'The birth-time anchor is later than the current time, so age looks wrong.');
        if (S.char && (!Number.isFinite(Number(S.char.age0)) || Number(S.char.age0) < 1)) push('time', 'Invalid starting age', 'char.age0 is missing or below 1.');

        const inv = S.inventory || {};
        if (!Array.isArray(inv.items) || !Array.isArray(inv.techniques)) push('inventory', 'Inventory lists missing', 'inventory.items or inventory.techniques is not a list.', 'error');
        const items = Array.isArray(inv.items) ? inv.items : [];
        const arts = Array.isArray(inv.techniques) ? inv.techniques : [];
        const dupItems = repairDuplicates(items, x => x?.name || x?.title);
        if (dupItems.length) push('inventory', 'Duplicate inventory items', `${dupItems.length} item name(s) appear more than once.`);
        const badQty = items.filter(x => x && x.qty !== undefined && !(Number(x.qty) >= 1)).length;
        if (badQty) push('inventory', 'Invalid item quantities', `${badQty} item(s) have a non-positive quantity.`);

        const rel = S.rel && typeof S.rel === 'object' && !Array.isArray(S.rel) ? S.rel : {};
        const badRel = Object.values(rel).filter(r => !r || typeof r !== 'object' || !String(r.name || '').trim()).length;
        if (badRel) push('relationships', 'Malformed bond records', `${badRel} bond record(s) have no valid name.`, 'error');
        const dupNames = repairDuplicates(Object.values(rel), r => r?.name);
        if (dupNames.length) push('relationships', 'Duplicate characters', `${dupNames.length} character name(s) appear in more than one bond record.`);
        const known = new Set(['player', ...Object.keys(rel)]);
        const dangling = (Array.isArray(S.socialLinks) ? S.socialLinks : []).filter(l => !repairLinkValid(l, known)).length;
        if (dangling) push('relationships', 'Dangling social links', `${dangling} social link(s) point to unknown people.`);

        const ms = S.char?.milestones;
        if (!Array.isArray(ms)) { if (S.char) push('milestones', 'Milestone list missing', 'char.milestones is not a list.', 'error'); }
        else {
          if (ms.some(m => !String(m?.title || '').trim())) push('milestones', 'Untitled milestones', 'Some milestones have no title.');
          const dupMs = repairDuplicates(ms, m => m?.title);
          if (dupMs.length) push('milestones', 'Duplicate milestones', `${dupMs.length} milestone title(s) repeat.`);
        }

        const sim = S.worldSim || {};
        const badEvents = (Array.isArray(sim.events) ? sim.events : []).filter(e => !e || typeof e !== 'object' || !Number.isFinite(Number(e.minute))).length;
        if (badEvents) push('worldsim', 'Malformed world events', `${badEvents} event(s) have an invalid timestamp.`);
        const history = Array.isArray(sim.history) ? sim.history : [];
        const histIds = new Set(history.map(h => h && h.id));
        const orphanCause = history.filter(h => (h?.causeEventIds || []).some(id => id && !histIds.has(id))).length;
        if (orphanCause) push('worldsim', 'Broken event links', `${orphanCause} historical record(s) reference missing cause events.`);

        const dupLore = repairDuplicates(Array.isArray(S.lorebook) ? S.lorebook : [], l => l?.id);
        if (dupLore.length) push('lorebook', 'Duplicate lore ids', `${dupLore.length} lore id(s) are used more than once.`);

        const places = S.atlas?.places && typeof S.atlas.places === 'object' ? S.atlas.places : {};
        const badParents = Object.values(places).filter(p => p?.parentId && !places[p.parentId]).length;
        if (badParents) push('atlas', 'Orphaned locations', `${badParents} location(s) reference a missing parent.`);
        const badRoutes = (Array.isArray(S.atlas?.routes) ? S.atlas.routes : []).filter(r => !places[r?.from] || !places[r?.to]).length;
        if (badRoutes) push('atlas', 'Broken travel routes', `${badRoutes} route(s) link unknown locations.`);

        // family & household gaps derived from the kin graph
        const units = deriveFamilyUnits(S);
        let missingHousehold = 0, surnameConflicts = 0;
        for (const unit of units) {
          for (const id of unit.members) {
            if (id === 'player') continue;
            const rec = S.npcRecords?.[id];
            if (rec && !rec.householdId) missingHousehold++;
          }
          if (unit.surnames.length >= 2 && !familyUnitDominantSurname(unit)) surnameConflicts++;
        }
        if (missingHousehold) push('household', 'Household links missing', `${missingHousehold} recorded relative(s) sit in a family unit but have no household id.`);
        if (surnameConflicts) push('household', 'Mixed family surnames', `${surnameConflicts} family unit(s) contain several surnames with no clear majority and no maiden/married name recorded.`);

        // character-name collisions across the whole roster
        const roster = collectUsedNames(S);
        const givenCounts = new Map();
        for (const p of roster.people) {
          const g = nameFold(p.given);
          if (!g) continue;
          if (!givenCounts.has(g)) givenCounts.set(g, []);
          givenCounts.get(g).push(p.name);
        }
        const repeated = [...givenCounts.values()].filter(names => names.length > 1);
        if (repeated.length) push('names', 'Repeated given names', `${repeated.length} given name(s) are shared by different characters (e.g. ${repeated.slice(0, 3).map(n => [...new Set(n)].join(' / ')).join('; ')}); consider renaming.`);
        const cliche = roster.people.filter(p => CLICHE_GIVEN_NAMES.has(nameFold(p.given)) || CLICHE_GIVEN_NAMES.has(nameFold(p.name)));
        if (cliche.length) push('names', 'Stock/cliché names in use', `${cliche.length} character(s) use a common AI stock name (${[...new Set(cliche.map(p => p.name))].slice(0, 4).join(', ')}).`);

        return out;
      },

      // runs one repair task (or all when id is 'all'); saves + repaints; returns the report lines
      async runRepair(id = 'all') {
        const S = this.state;
        if (!S || typeof S !== 'object') return ['No campaign state loaded.'];
        if (typeof this.saveSlot === 'function') {
          try {
            await this.saveSlot(null, `⛑ Pre-Repair Snapshot · Turn ${S.n || 0}`);
          } catch (err) {
            console.warn('Pre-repair snapshot failed:', err);
          }
        }
        const report = [];
        for (const task of REPAIR_TASKS) {
          if (id !== 'all' && id !== task.id) continue;
          try {
            const msg = task.run(S);
            if (msg) report.push(`${task.label}: ${msg}`);
          } catch (err) {
            report.push(`${task.label}: failed — ${err?.message || err}`);
          }
        }
        await this.save();
        await this.paint();
        return report;
      },

      // shows diagnostics and offers the recommended repairs; used by the Repair & Diagnostics panel
      async openRepairReport() {
        const findings = this.diagnoseState();
        if (!findings.length) { await uiAlert('No problems detected. Time, inventory, relationships, milestones, world simulation, lore and atlas links are all consistent.'); return; }
        const lines = findings.map((f, i) => `${i + 1}. [${f.severity === 'error' ? 'ERROR' : 'WARN'}] ${f.label} — ${f.detail}`).join('\n');
        const ok = await uiConfirm(`Diagnostics found ${findings.length} issue group(s):\n\n${lines}\n\nRun a full repair now? (Story turns are never changed.)`);
        if (!ok) return;
        const report = await this.runRepair('all');
        await uiAlert(report.length ? `Repair complete:\n• ${report.join('\n• ')}` : 'Repair ran but found nothing further to change.');
      },
    });
