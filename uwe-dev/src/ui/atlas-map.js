// Interactive Atlas map (Atlas -> Map View): drag to pan, pinch / wheel / buttons to zoom, tap a place to select it,
// double-tap (or "Enter") a place that contains other places to open ITS own map. Breadcrumbs lead back out.
// Nesting uses place.parentId (set in Log Locale, "Add inside", or by the AI patch field locParent). Each level shows only its children.
// DEBUG: a place on the wrong level -> check its parentId in app.state.atlas.places; map view per level is kept in app._mapView.
// ------------------------------------------------------------
    const ATLAS_W = 800, ATLAS_H = 800;   // logical size of one map level (pins use 0-100 coordinates inside it)

    // emoji for a kind of place
    function atlasKindIcon(kind) {
      const k = String(kind || '').toLowerCase();
      if (/gate|portal|rift/.test(k)) return '🌀';
      if (/dungeon|cave|ruin|tomb|crypt/.test(k)) return '🕳️';
      if (/realm|secret|domain|pocket/.test(k)) return '✨';
      if (/city|town|village|settle|capital|district|ward/.test(k)) return '🏘️';
      if (/mountain|peak|volcano/.test(k)) return '⛰️';
      if (/sea|ocean|lake|river|coast|bay/.test(k)) return '🌊';
      if (/forest|jungle|wood/.test(k)) return '🌲';
      if (/sect|temple|shrine|church|monastery/.test(k)) return '⛩️';
      if (/station|planet|ship|colony|orbit/.test(k)) return '🛰️';
      if (/castle|fort|keep|palace|tower/.test(k)) return '🏰';
      return '🔹';   // 📍 is reserved for the protagonist's current location
    }

    // spreads sibling pins so labels do not overlap; manually placed pins never move. Deterministic, nothing is saved.
    function atlasLevelLayout(kids) {
      const pos = new Map();
      for (const p of kids) pos.set(p.id, { x: cl(Number(p.coords?.x) || 50, 6, 94), y: cl(Number(p.coords?.y) || 50, 8, 92), fixed: !!p.coords?.manual });
      const order = [...pos.keys()].sort();
      order.forEach((id, i) => { const q = pos.get(id); if (!q.fixed) { q.x = cl(q.x + Math.cos(i * 2.399) * 4, 6, 94); q.y = cl(q.y + Math.sin(i * 2.399) * 4, 8, 92); } });   // golden-angle nudge so identical coordinates fan out in 2D
      const arr = order.map(id => pos.get(id));
      for (let it = 0; it < 60; it++) {
        let moved = false;
        for (let i = 0; i < arr.length; i++) for (let j = i + 1; j < arr.length; j++) {
          const a = arr[i], b = arr[j];
          let dx = b.x - a.x, dy = (b.y - a.y) * 1.5, d = Math.hypot(dx, dy);
          if (d >= 20) continue;
          if (d < 0.01) { dx = 1; dy = 0; d = 1; }
          const push = (20 - d) / 2, ux = dx / d, uy = dy / d / 1.5;
          if (!a.fixed) { a.x = cl(a.x - ux * push * (b.fixed ? 2 : 1), 6, 94); a.y = cl(a.y - uy * push * (b.fixed ? 2 : 1), 8, 92); }
          if (!b.fixed) { b.x = cl(b.x + ux * push * (a.fixed ? 2 : 1), 6, 94); b.y = cl(b.y + uy * push * (a.fixed ? 2 : 1), 8, 92); }
          moved = true;
        }
        if (!moved) break;
      }
      return pos;
    }

    // builds the whole map card for the current level
    function renderAtlasMap(app, S, opts = {}) {
      const places = S.atlas.places, cur = S.atlas.currentPlaceId;
      if (app._seenAtlasCurrent !== cur) {   // follow the protagonist whenever their location changes
        app._seenAtlasCurrent = cur;
        if (places[cur]) { app.atlasLevelId = places[places[cur].parentId] ? places[cur].parentId : ''; app.atlasSelectedPlaceId = cur; }
      }
      const levelId = places[app.atlasLevelId] ? app.atlasLevelId : '';
      app.atlasLevelId = levelId;
      const kids = atlasChildrenOf(S, levelId), kidIds = new Set(kids.map(p => p.id)), pos = atlasLevelLayout(kids);
      app._mapView = app._mapView || {};
      const view = app._mapView[levelId] || (app._mapView[levelId] = { x: 0, y: 0, k: 1, init: false });
      const curChain = new Set(places[cur] ? [cur, ...atlasAncestors(S, cur)] : []);
      const go = (id) => { app.atlasLevelId = id; app.paint(); };

      const vp = h('div', { class: 'amap-vp' + (app.atlasEditPins ? ' edit' : '') });
      const world = h('div', { class: 'amap-world', style: `width:${ATLAS_W}px;height:${ATLAS_H}px` });
      const NS = 'http://www.w3.org/2000/svg', svg = document.createElementNS(NS, 'svg');
      svg.setAttribute('class', 'amap-routes'); svg.setAttribute('width', ATLAS_W); svg.setAttribute('height', ATLAS_H);
      for (const r of S.atlas.routes) {
        if (!kidIds.has(r.from) || !kidIds.has(r.to)) continue;
        const a = pos.get(r.from), b = pos.get(r.to), ln = document.createElementNS(NS, 'line');
        ln.setAttribute('class', 'amap-route');
        ln.setAttribute('x1', a.x * ATLAS_W / 100); ln.setAttribute('y1', a.y * ATLAS_H / 100); ln.setAttribute('x2', b.x * ATLAS_W / 100); ln.setAttribute('y2', b.y * ATLAS_H / 100);
        svg.append(ln);
      }
      world.append(svg);
      for (const p of kids) {
        const n = atlasChildrenOf(S, p.id).length, q = pos.get(p.id);
        world.append(h('button', { type: 'button', 'data-id': p.id, title: `${p.name} · ${p.kind || 'Landmark'}`,
          class: 'amap-pin' + (app.atlasSelectedPlaceId === p.id ? ' active' : '') + (curChain.has(p.id) ? ' current' : '') + (p.visited ? '' : ' unseen') + (n ? ' nested' : ''),
          style: `left:${q.x * ATLAS_W / 100}px;top:${q.y * ATLAS_H / 100}px` },
          h('span', {}, p.id === cur ? '📍' : atlasKindIcon(p.kind)), h('span', { class: 'amap-name' }, p.name), n ? h('span', { class: 'amap-badge' }, `⤵ ${n}`) : null));
      }
      vp.append(world);
      if (!kids.length) vp.append(h('div', { class: 'amap-empty' }, levelId ? 'Nothing is mapped inside here yet. Use ＋ Add inside below, or let the story reveal it.' : 'No locations are mapped yet. Use Log Locale to add the first place.'));

      const apply = () => { world.style.transform = `translate(${view.x}px,${view.y}px) scale(${view.k})`; world.style.setProperty('--inv', String(1 / view.k)); world.classList.toggle('compact', view.k < 0.8); };
      const zoomAt = (cx, cy, f) => {
        const r = vp.getBoundingClientRect(), px = cx - r.left, py = cy - r.top, k2 = cl(view.k * f, 0.25, 6);
        view.x = px - (px - view.x) * (k2 / view.k); view.y = py - (py - view.y) * (k2 / view.k); view.k = k2; apply();
      };
      const fit = () => {   // frame all pins of this level, leaving room for the (screen-sized) labels
        const w = vp.clientWidth || 340, hh = vp.clientHeight || 380;
        const xs = [...pos.values()].map(q => q.x * ATLAS_W / 100), ys = [...pos.values()].map(q => q.y * ATLAS_H / 100);
        const x0 = Math.min(...xs, ATLAS_W / 2), x1 = Math.max(...xs, ATLAS_W / 2), y0 = Math.min(...ys, ATLAS_H / 2), y1 = Math.max(...ys, ATLAS_H / 2);
        const bw = Math.max(x1 - x0, 160), bh = Math.max(y1 - y0, 160);
        view.k = cl(Math.min((w - 190) / bw, (hh - 90) / bh), 0.3, 1.4);
        view.x = w / 2 - ((x0 + x1) / 2) * view.k; view.y = hh / 2 - ((y0 + y1) / 2) * view.k; view.init = true; apply();
      };
      const centre = () => { const r = vp.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; };
      const tool = (label, title, fn) => h('button', { type: 'button', title, 'aria-label': title, onclick: fn }, label);
      vp.append(h('div', { class: 'amap-tools' },
        tool('＋', 'Zoom in', () => zoomAt(...centre(), 1.4)),
        tool('−', 'Zoom out', () => zoomAt(...centre(), 1 / 1.4)),
        tool('⌖', 'Fit all places', fit),
        tool('📍', 'Go to current location', () => { if (!places[cur]) { notify('No current location yet'); return; } delete app._mapView[places[places[cur].parentId] ? places[cur].parentId : '']; app.atlasLevelId = places[places[cur].parentId] ? places[cur].parentId : ''; app.atlasSelectedPlaceId = cur; app.paint(); }),
        tool(app.atlasEditPins ? '✋' : '✥', app.atlasEditPins ? 'Moving pins: drag a pin (tap to stop)' : 'Move pins', () => { app.atlasEditPins = !app.atlasEditPins; app.paint(); })));

      // gestures: one finger / mouse pans (or moves a pin in Move-pins mode), two fingers pinch, wheel zooms, double-tap zooms or enters
      const ptrs = new Map(); let g = null, lastTap = { t: 0, id: '' };
      vp.addEventListener('pointerdown', (e) => {
        if (e.target.closest('.amap-tools')) return;
        vp.setPointerCapture(e.pointerId); ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
        const pin = e.target.closest('.amap-pin');
        g = { moved: 0, pin, sx: e.clientX, sy: e.clientY, vx: view.x, vy: view.y, drag: !!(pin && app.atlasEditPins), pd: null };
        if (ptrs.size === 2) { const [a, b] = [...ptrs.values()]; Object.assign(g, { pin: null, drag: false, startDist: Math.hypot(a.x - b.x, a.y - b.y) || 1, startK: view.k, mid: { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 } }); }
      });
      vp.addEventListener('pointermove', (e) => {
        if (!ptrs.has(e.pointerId) || !g) return;
        ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
        const r = vp.getBoundingClientRect();
        if (ptrs.size >= 2 && g.startDist) {
          const [a, b] = [...ptrs.values()], d = Math.hypot(a.x - b.x, a.y - b.y) || 1, mid = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
          const k2 = cl(g.startK * d / g.startDist, 0.25, 6), px = g.mid.x - r.left, py = g.mid.y - r.top;
          view.x = (mid.x - r.left) - (px - g.vx) * (k2 / g.startK); view.y = (mid.y - r.top) - (py - g.vy) * (k2 / g.startK); view.k = k2; g.moved = 99; apply(); return;
        }
        const dx = e.clientX - g.sx, dy = e.clientY - g.sy;
        g.moved = Math.max(g.moved, Math.hypot(dx, dy));
        if (g.moved < 5) return;
        if (g.drag) {
          const ux = cl(((e.clientX - r.left - view.x) / view.k) / ATLAS_W * 100, 4, 96), uy = cl(((e.clientY - r.top - view.y) / view.k) / ATLAS_H * 100, 6, 94);
          g.pin.style.left = ux * ATLAS_W / 100 + 'px'; g.pin.style.top = uy * ATLAS_H / 100 + 'px'; g.pd = { x: ux, y: uy };
        } else { view.x = g.vx + dx; view.y = g.vy + dy; apply(); }
      });
      const end = async (e) => {
        if (!ptrs.has(e.pointerId)) return;
        ptrs.delete(e.pointerId);
        if (ptrs.size) return;
        const gg = g; g = null;
        if (!gg) return;
        if (gg.moved >= 5) { if (gg.drag && gg.pd) { places[gg.pin.dataset.id].coords = { x: gg.pd.x, y: gg.pd.y, manual: true }; await app.save(); } return; }
        const now = Date.now(), id = gg.pin?.dataset.id || '', dbl = now - lastTap.t < 320 && lastTap.id === id;
        lastTap = { t: now, id };
        if (id) { if (dbl && atlasChildrenOf(S, id).length) app.atlasLevelId = id; app.atlasSelectedPlaceId = id; app.paint(); }
        else if (dbl) zoomAt(e.clientX, e.clientY, 1.8);
      };
      vp.addEventListener('pointerup', end); vp.addEventListener('pointercancel', end);
      vp.addEventListener('wheel', (e) => { e.preventDefault(); zoomAt(e.clientX, e.clientY, e.deltaY < 0 ? 1.18 : 1 / 1.18); }, { passive: false });
      requestAnimationFrame(() => { if (!view.init) fit(); else apply(); });

      const chain = [...atlasAncestors(S, levelId)].reverse();
      const crumbs = [h('button', { type: 'button', class: 'amap-crumb', onclick: () => go('') }, getWorld(S).name || 'World'),
        ...chain.map(id => h('button', { type: 'button', class: 'amap-crumb', onclick: () => go(id) }, places[id].name))];
      if (levelId) crumbs.push(h('span', { class: 'amap-crumb here' }, places[levelId].name));
      const row = [];
      crumbs.forEach((c, i) => { if (i) row.push(h('span', { class: 'm' }, '›')); row.push(c); });
      return h('div', { class: 'card' },
        h('div', { class: 'hdr-kicker', style: 'margin-bottom:6px' }, 'WORLD MAP'),
        h('div', { class: 'amap-crumbs' }, levelId ? tool('⬆', 'Up one level', () => go(places[levelId].parentId && places[places[levelId].parentId] ? places[levelId].parentId : '')) : null, ...row),
        vp,
        h('div', { class: 'm', style: 'margin-top:7px' }, 'Drag to pan, pinch or scroll to zoom, double-tap a place with ⤵ to enter it. ✥ lets you move pins; ⌖ frames everything. Positions are a schematic layout, not surveyed geography.'));
    }

    // details card for the selected place, with Enter / Add inside actions
    function renderAtlasSelectedCard(app, S, p) {
      if (!p) return renderDataCard('MAPPED LOCATIONS', [], 'No locations have been mapped. Use the Log Locale tab to add the first place.');
      const kids = atlasChildrenOf(S, p.id);
      const path = [...atlasAncestors(S, p.id)].reverse().map(id => S.atlas.places[id]?.name).filter(Boolean);
      return h('div', { class: 'card' },
        h('div', { class: 'hdr-kicker' }, 'SELECTED LOCATION'),
        h('div', { class: 'hdr-title' }, `${p.id === S.atlas.currentPlaceId ? '📍 ' : ''}${p.name}`),
        path.length ? h('div', { class: 'm' }, `Inside: ${path.join(' › ')}`) : null,
        h('div', { class: 'm' }, `${p.region || 'Unknown region'} · ${p.kind || 'Landmark'} · Danger: ${p.danger || '—'}`),
        h('div', { class: 'm', style: 'margin-top:4px' }, `Controller: ${p.controller || 'Unclaimed'}${p.visited ? ' · Visited' : ' · Not visited'}`),
        p.desc ? h('div', { class: 'm', style: 'margin-top:6px;white-space:pre-wrap' }, p.desc) : null,
        kids.length ? h('div', { class: 'm', style: 'margin-top:6px' }, `Contains: ${kids.map(k => k.name).join(', ')}`) : null,
        h('div', { style: 'display:flex;gap:6px;flex-wrap:wrap;margin-top:8px' },
          kids.length ? h('button', { type: 'button', class: 'btn sm', onclick: () => { app.atlasLevelId = p.id; app.paint(); } }, `Enter ▸ (${kids.length} inside)`) : null,
          h('button', { type: 'button', class: 'btn g sm', onclick: async () => {
            const v = await uiForm(`Add a place inside ${p.name}`, [{ key: 'name', label: 'Name' }, { key: 'kind', label: 'Type (dungeon, hall, floor, gate, district...)' }, { key: 'desc', label: 'Description', multiline: true }], 'Add');
            if (!v || !v.name.trim()) return;
            const np = registerAtlasPlace(S, { name: v.name.trim(), kind: v.kind.trim() || 'Landmark', desc: v.desc.trim(), region: p.region, parentId: p.id });
            if (np) { app.atlasLevelId = p.id; app.atlasSelectedPlaceId = np.id; await app.save(); app.paint(); notify(`Added inside ${p.name}`); }
          } }, '＋ Add inside')));
    }
