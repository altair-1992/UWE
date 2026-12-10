// In-app dialogs. These replace the browser's window.prompt/confirm/alert (system dialogs) everywhere.
// uiPrompt -> string|null, uiConfirm -> boolean, uiAlert -> void, uiForm -> {key: value}|null. All return Promises (use await).
// DEBUG: a dialog that never closes -> check for an exception in the handler that awaited it.
// -----------------------------------------------------------
    // shared modal builder; resolves with `cancelValue` on Cancel/Esc/backdrop, or with the result on OK
    function uiDialog({ title = '', message = '', fields = [], okLabel = 'OK', cancelLabel = 'Cancel', hideCancel = false, cancelValue = null, pick }) {
      return new Promise((resolve) => {
        const inputs = fields.map(f => {
          const el = Array.isArray(f.options) ? h('select', {}, ...f.options.map(option => { const value=typeof option==='string'?option:option.value; const label=typeof option==='string'?option:option.label; return h('option',{value},label); })) : f.multiline ? h('textarea', { rows: String(f.rows || 3) }) : h('input', { type: 'text' });
          el.value = f.value == null ? '' : String(f.value);
          if (Array.isArray(f.options) && el.value && !f.options.some(option => String(typeof option==='string'?option:option.value)===el.value)) el.append(h('option',{value:el.value},el.value));
          let detailCard=null;
          if (f.optionDescriptions) {
            const detailTitle=h('strong',{},'');const detailText=h('p',{class:'m'},'');
            detailCard=h('div',{class:'uwe-species-detail-card'},detailTitle,detailText);
            const refresh=()=>{const selected=Array.isArray(f.options)?f.options.find(option=>String(typeof option==='string'?option:option.value)===String(el.value)):null;detailTitle.textContent=selected?(typeof selected==='string'?selected:selected.label):'No species selected';detailText.textContent=f.optionDescriptions[el.value]||f.description||'Custom species. Define lineage and appearance details in the character profile.';};
            el.addEventListener('change',refresh);refresh();
          } else if (f.description) detailCard=h('div',{class:'uwe-species-detail-card'},h('strong',{},f.detailTitle||'Selected details'),h('p',{class:'m'},f.description));
          return { f, el, detailCard };
        });
        const done = (val) => { ov.remove(); document.removeEventListener('keydown', onKey, true); resolve(val); };
        const submit = () => done(pick ? pick(inputs) : true);
        const onKey = (e) => {
          if (e.key === 'Escape') { e.preventDefault(); done(hideCancel ? true : cancelValue); }
          else if (e.key === 'Enter' && !e.shiftKey && e.target.tagName === 'INPUT') { e.preventDefault(); submit(); }
        };
        const ov = h('div', { class: 'uwe-modal-ov', onclick: (e) => { if (e.target === ov && !hideCancel) done(cancelValue); } },
          h('div', { class: 'uwe-modal', role: 'dialog', 'aria-modal': 'true' },
            title ? h('div', { class: 'uwe-modal-title' }, title) : null,
            message ? h('div', { class: 'uwe-modal-msg' }, message) : null,
            ...inputs.map(({ f, el, detailCard }) => h('label', { class: 'uwe-modal-field' }, f.label ? h('span', {}, f.label) : null, el, detailCard)),
            h('div', { class: 'uwe-modal-btns' },
              hideCancel ? null : h('button', { class: 'btn g sm', type: 'button', onclick: () => done(cancelValue) }, cancelLabel),
              h('button', { class: 'btn sm', type: 'button', onclick: submit }, okLabel))));
        document.body.append(ov);
        document.addEventListener('keydown', onKey, true);
        setTimeout(() => { const el = inputs[0]?.el; if (el) { el.focus(); el.select?.(); } }, 30);
      });
    }

    // replacement for window.prompt(message, default): resolves string, or null if cancelled
    function uiPrompt(message, def = '') {
      const text = def == null ? '' : String(def);
      return uiDialog({ message: String(message || ''), fields: [{ key: '_', value: text, multiline: text.length > 60 || text.includes('\n') }],
        cancelValue: null, pick: (inputs) => inputs[0].el.value });
    }

    // replacement for window.confirm(message): resolves true/false
    function uiConfirm(message) {
      return uiDialog({ message: String(message || ''), cancelValue: false, okLabel: 'Yes', cancelLabel: 'No' });
    }

    // replacement for window.alert(message)
    function uiAlert(message) {
      return uiDialog({ message: String(message || ''), hideCancel: true }).then(() => undefined);
    }

    // one dialog with several labelled fields; fields: [{key,label,value,multiline}]; resolves {key:value} or null
    function uiForm(title, fields, okLabel = 'Save') {
      return uiDialog({ title, fields, okLabel, cancelValue: null,
        pick: (inputs) => Object.fromEntries(inputs.map(({ f, el }) => [f.key, el.value])) });
    }
