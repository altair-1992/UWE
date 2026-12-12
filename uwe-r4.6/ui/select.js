// In-app dropdowns. Every native <select> is overlaid with a styled button that opens an
// in-app option list (never the OS picker), while .value / .onchange keep working unchanged.
// openDropdownMenu() is also exposed for ad-hoc menus (e.g. the composer model picker).
// DEBUG: a dropdown still shows the OS picker -> the <select> was added outside document.body,
// or the .uw-sel-native rule is missing from styles.css.
// ------------------------------------------------------------
    let _uwOpenMenu = null;

    // closes the open in-app dropdown, if any
    function closeDropdownMenu() {
      if (!_uwOpenMenu) return;
      const pop = _uwOpenMenu.pop;
      _uwOpenMenu = null;
      pop.remove();
    }

    // opens an in-app option list anchored to `anchor`.
    // items: [{ value, label, selected, disabled, divider }]; onPick(value, item) on choice.
    function openDropdownMenu(anchor, items, onPick, opts = {}) {
      closeDropdownMenu();
      const list = (Array.isArray(items) ? items : []).filter(Boolean);
      const pop = h('div', { class: 'uw-menu', role: 'listbox' });
      for (const it of list) {
        if (it.divider) { pop.append(h('div', { class: 'uw-menu-sep' })); continue; }
        pop.append(h('button', {
          type: 'button',
          role: 'option',
          class: 'uw-menu-item' + (it.selected ? ' active' : '') + (it.disabled ? ' disabled' : ''),
          disabled: it.disabled ? 'disabled' : false,
          onclick: (e) => {
            e.preventDefault(); e.stopPropagation();
            closeDropdownMenu();
            if (!it.disabled && onPick) onPick(it.value, it);
          }
        }, it.label !== undefined ? String(it.label) : String(it.value ?? '')));
      }
      document.body.append(pop);
      const r = anchor.getBoundingClientRect();
      const w = Math.max(Number(opts.minWidth) || 0, r.width, 150);
      pop.style.width = Math.min(w, window.innerWidth - 16) + 'px';
      const ph = pop.offsetHeight;
      const top = (r.bottom + 6 + ph > window.innerHeight - 8) ? Math.max(8, r.top - ph - 6) : (r.bottom + 6);
      let left = opts.align === 'right' ? (r.right - w) : r.left;
      left = Math.max(8, Math.min(left, window.innerWidth - w - 8));
      pop.style.top = Math.round(top) + 'px';
      pop.style.left = Math.round(left) + 'px';
      _uwOpenMenu = { anchor, pop };
      const act = pop.querySelector('.uw-menu-item.active');
      if (act) act.scrollIntoView({ block: 'nearest' });
    }

    document.addEventListener('pointerdown', (e) => {
      if (!_uwOpenMenu) return;
      if (_uwOpenMenu.pop.contains(e.target) || _uwOpenMenu.anchor.contains(e.target)) return;
      closeDropdownMenu();
    }, true);
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && _uwOpenMenu) { e.stopPropagation(); e.preventDefault(); closeDropdownMenu(); }
    }, true);
    window.addEventListener('resize', () => closeDropdownMenu());
    // close when the page scrolls, but not when the user is scrolling inside the menu itself
    window.addEventListener('scroll', (e) => {
      if (_uwOpenMenu && _uwOpenMenu.pop.contains(e.target)) return;
      closeDropdownMenu();
    }, true);

    // wraps a native <select> with an in-app dropdown button (keeps .value and .onchange working)
    function enhanceSelect(sel) {
      if (!sel || sel.tagName !== 'SELECT' || sel.dataset.uwEnhanced === '1') return;
      sel.dataset.uwEnhanced = '1';
      const combo = sel.closest('.combo-box');
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'uw-sel';
      const label = () => {
        const opt = sel.options[sel.selectedIndex];
        const text = String(opt ? opt.textContent : '').trim();
        btn.textContent = text || '—';
        btn.classList.toggle('uw-sel-ph', !text);
      };
      // keep the button label in sync when code writes select.value programmatically
      const desc = Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, 'value');
      if (desc && desc.get && desc.set) {
        Object.defineProperty(sel, 'value', {
          configurable: true,
          get() { return desc.get.call(sel); },
          set(v) { desc.set.call(sel, v); label(); }
        });
      }
      btn.addEventListener('click', (e) => {
        e.preventDefault(); e.stopPropagation();
        if (sel.disabled) return;
        if (_uwOpenMenu && _uwOpenMenu.anchor === btn) { closeDropdownMenu(); return; }
        const items = [...sel.options].map(o => ({ value: o.value, label: o.textContent, selected: o.selected }));
        openDropdownMenu(btn, items, (val) => {
          sel.value = val;
          sel.dispatchEvent(new Event('change', { bubbles: true }));
          label();
        }, { align: combo ? 'right' : 'left', minWidth: combo ? 170 : 0 });
      });
      sel.classList.add('uw-sel-native');
      if (combo) {
        btn.classList.add('uw-sel-combo');
        combo.append(btn);
      } else {
        const wrap = document.createElement('div');
        wrap.className = 'uw-sel-wrap';
        sel.parentNode.insertBefore(wrap, sel);
        wrap.append(sel);
        wrap.append(btn);
      }
      label();
    }

    // enhances one element and every <select> inside it
    function enhanceSelectsIn(rootEl) {
      if (!rootEl || rootEl.nodeType !== 1) return;
      if (rootEl.tagName === 'SELECT') { enhanceSelect(rootEl); return; }
      if (rootEl.querySelectorAll) rootEl.querySelectorAll('select:not([data-uw-enhanced])').forEach(enhanceSelect);
    }

    // watches the document so every select (current or created later) opens an in-app list
    (function watchSelects() {
      const start = () => {
        if (!document.body) return;
        enhanceSelectsIn(document.body);
        const mo = new MutationObserver((muts) => {
          for (const m of muts) m.addedNodes.forEach(n => enhanceSelectsIn(n));
          if (_uwOpenMenu && !_uwOpenMenu.anchor.isConnected) closeDropdownMenu();
        });
        mo.observe(document.body, { childList: true, subtree: true });
      };
      if (document.body) start();
      else document.addEventListener('DOMContentLoaded', start, { once: true });
    })();
