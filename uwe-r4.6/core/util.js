// Tiny shared helpers (clamp, clone, toast, clipboard, DOM builder h). Everything else depends on these.
// ------------------------------------------------------------
    // clamp(value, min, max)
    const cl = (v, a, b) => Math.max(a, Math.min(b, v));
    // deep copy via JSON (drops functions/undefined)
    const clone = x => JSON.parse(JSON.stringify(x));
    const $ = s => document.querySelector(s);

    // A single data-hygiene rule for every campaign subsystem. Older AI responses
    // and imported saves sometimes contain the literal strings "null", "undefined"
    // or "[object Object]". These are placeholders, not valid display content.
    const PLACEHOLDER_TEXT_RE = /^(?:null|undefined|\[object\s+object\])$/i;
    // true for 'null'/'undefined'/'[object Object]' strings (bad AI/save data)
    function isPlaceholderText(value) {
      return typeof value === 'string' && PLACEHOLDER_TEXT_RE.test(value.trim());
    }
    // recursively blanks placeholder strings in saves/imports
    function scrubPlaceholderData(value, seen = new WeakSet()) {
      if (typeof value === 'string') return isPlaceholderText(value) ? '' : value;
      if (!value || typeof value !== 'object') return value;
      if (seen.has(value)) return value;
      seen.add(value);
      if (Array.isArray(value)) {
        for (let i = 0; i < value.length; i++) value[i] = scrubPlaceholderData(value[i], seen);
      } else {
        for (const key of Object.keys(value)) value[key] = scrubPlaceholderData(value[key], seen);
      }
      return value;
    }
    // string-safe value for display; objects and placeholders become ''
    function safeUiText(value) {
      if (value === null || value === undefined || isPlaceholderText(value)) return '';
      if (typeof value === 'object') return '';
      return String(value);
    }

    // shows the bottom toast message for ~2.4s
    function notify(msg, kind) {
      const el = $('#toast');
      if (!el) return;
      el.textContent = safeUiText(msg);
      el.classList.toggle('err', kind === 'error');   // red small popup for API/runtime errors
      el.onclick = () => { el.hidden = true; };       // tap to dismiss
      el.hidden = false;
      clearTimeout(notify._t);
      notify._t = setTimeout(() => { el.hidden = true; }, kind === 'error' ? 6000 : 2400);
    }

    // copies text (clipboard API + textarea fallback) and toasts
    function copyToClipboard(text, label = 'Copied') {
      const str = String(text || '');
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(str).catch(() => {});
        }
        const ta = document.createElement('textarea');
        ta.value = str;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
        notify(label);
      } catch (_) {
        notify('Copy unavailable');
      }
    }

    // Native Element.append(null) creates a visible text node containing the
    // word "null". Render branches intentionally use null for omitted cards,
    // so always filter optional children before appending to the main view.
    // appends children, skipping null/false so 'null' text never renders
    function appendNonNull(parent, ...children) {
      const nodes = children.flat(Infinity).filter(child => child !== null && child !== undefined && child !== false);
      if (nodes.length) parent.append(...nodes);
      return parent;
    }

    // tiny DOM builder h(tag, attrs, ...children); on* attrs become handlers; all UI is built with it
    const h = (tag, attrs = {}, ...children) => {
      const el = document.createElement(tag);
      const tagName = String(tag).toLowerCase();
      let textareaValue;
      for (const [k, v] of Object.entries(attrs || {})) {
        if (k.startsWith('on') && typeof v === 'function') {
          el[k.toLowerCase()] = v;
        } else if (k === 'class') {
          el.className = v;
        } else if (k === 'value' && tagName === 'textarea') {
          // Textareas do not initialize their live value from a value attribute.
          // Store it and apply after children so rerendered controlled fields retain draft text.
          textareaValue = String(v ?? '');
        } else if (v !== false && v !== null && v !== undefined && !isPlaceholderText(v) && typeof v !== 'object') {
          el.setAttribute(k, String(v));
        }
      }
      for (const ch of children.flat()) {
        if (ch === null || ch === undefined || ch === false) continue;
        if (ch && ch.nodeType) el.append(ch);
        else {
          const text = safeUiText(ch);
          if (text) el.append(text);
        }
      }
      if (tagName === 'textarea' && textareaValue !== undefined) el.value = textareaValue;
      return el;
    };
