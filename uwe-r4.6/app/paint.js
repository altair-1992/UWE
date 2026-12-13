// app method: paint(), the main renderer for Story, Status, Atlas, World, Codex and Archive.
// ------------------------------------------------------------
    // Main view renderer (Story, Status, Atlas, World, Codex, Archive).
    // Attached to `app` so it lives in its own file; methods still run with `this` = app.

    // v1.3: several presets listed extra status subtabs (Meridians & Qi, Dao Heart, System Window, Raid Gear, ...)
    // but every one of them rendered the SAME attributes / resources / equipment / techniques block, so identical
    // data appeared under several different tab names. Those redundant "gear" tabs are removed here and the content
    // is consolidated into DETAILS, which becomes the single character sheet (no value is shown twice).
    // UWE brand mark: embedded so the single-file HTML build has no external asset dependency.
    const UWE_BRAND_ICON_SRC = 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNTYgMjU2IiByb2xlPSJpbWciIGFyaWEtbGFiZWxsZWRieT0idGl0bGUgZGVzYyI+Cjx0aXRsZSBpZD0idGl0bGUiPlVuaXZlcnNhbCBXb3JsZCBFbmdpbmU8L3RpdGxlPjxkZXNjIGlkPSJkZXNjIj5BIHNpbHZlciBVV0UgY3Jlc3Qgd2l0aCBhbiBvcGVuIGJvb2sgYW5kIGEgZ3VpZGluZyBzdGFyIG9uIGEgZGVlcCBibHVlIHNoaWVsZC48L2Rlc2M+CjxkZWZzPgogIDxsaW5lYXJHcmFkaWVudCBpZD0iYmciIHgxPSIwIiB5MT0iMCIgeDI9IjEiIHkyPSIxIj48c3RvcCBvZmZzZXQ9IjAiIHN0b3AtY29sb3I9IiMwQTNENzUiLz48c3RvcCBvZmZzZXQ9Ii41MiIgc3RvcC1jb2xvcj0iIzA2MjY0QiIvPjxzdG9wIG9mZnNldD0iMSIgc3RvcC1jb2xvcj0iIzAyMEQyMCIvPjwvbGluZWFyR3JhZGllbnQ+CiAgPHJhZGlhbEdyYWRpZW50IGlkPSJnbG93Ij48c3RvcCBvZmZzZXQ9IjAiIHN0b3AtY29sb3I9IiM0NkI3RkYiIHN0b3Atb3BhY2l0eT0iLjcyIi8+PHN0b3Agb2Zmc2V0PSIxIiBzdG9wLWNvbG9yPSIjNDZCN0ZGIiBzdG9wLW9wYWNpdHk9IjAiLz48L3JhZGlhbEdyYWRpZW50PgogIDxsaW5lYXJHcmFkaWVudCBpZD0ic2lsdmVyIiB4MT0iMCIgeTE9IjAiIHgyPSIwLjkiIHkyPSIxIj48c3RvcCBvZmZzZXQ9IjAiIHN0b3AtY29sb3I9IiNGRkZGRkYiLz48c3RvcCBvZmZzZXQ9Ii4zMiIgc3RvcC1jb2xvcj0iI0M4RTRGOCIvPjxzdG9wIG9mZnNldD0iLjYyIiBzdG9wLWNvbG9yPSIjNzg5QUI4Ii8+PHN0b3Agb2Zmc2V0PSIuODIiIHN0b3AtY29sb3I9IiNGNUZCRkYiLz48c3RvcCBvZmZzZXQ9IjEiIHN0b3AtY29sb3I9IiM3ODk2QjUiLz48L2xpbmVhckdyYWRpZW50PgogIDxsaW5lYXJHcmFkaWVudCBpZD0iZWRnZSIgeDE9IjAiIHkxPSIwIiB4Mj0iMSIgeTI9IjEiPjxzdG9wIG9mZnNldD0iMCIgc3RvcC1jb2xvcj0iI0I5RTZGRiIvPjxzdG9wIG9mZnNldD0iLjUiIHN0b3AtY29sb3I9IiM0RDlERDgiLz48c3RvcCBvZmZzZXQ9IjEiIHN0b3AtY29sb3I9IiMwNjE3MkIiLz48L2xpbmVhckdyYWRpZW50PgogIDxmaWx0ZXIgaWQ9InNoYWRvdyIgeD0iLTMwJSIgeT0iLTMwJSIgd2lkdGg9IjE2MCUiIGhlaWdodD0iMTYwJSI+PGZlR2F1c3NpYW5CbHVyIHN0ZERldmlhdGlvbj0iNSIvPjwvZmlsdGVyPgogIDxmaWx0ZXIgaWQ9InNoaW5lIiB4PSItNTAlIiB5PSItNTAlIiB3aWR0aD0iMjAwJSIgaGVpZ2h0PSIyMDAlIj48ZmVHYXVzc2lhbkJsdXIgc3RkRGV2aWF0aW9uPSIyLjMiIHJlc3VsdD0iYiIvPjxmZU1lcmdlPjxmZU1lcmdlTm9kZSBpbj0iYiIvPjxmZU1lcmdlTm9kZSBpbj0iU291cmNlR3JhcGhpYyIvPjwvZmVNZXJnZT48L2ZpbHRlcj4KPC9kZWZzPgo8cmVjdCB4PSI5IiB5PSI5IiB3aWR0aD0iMjM4IiBoZWlnaHQ9IjIzOCIgcng9IjQ4IiBmaWxsPSIjMDIwOTE1Ii8+CjxyZWN0IHg9IjEzIiB5PSIxMyIgd2lkdGg9IjIzMCIgaGVpZ2h0PSIyMzAiIHJ4PSI0NCIgZmlsbD0idXJsKCNiZykiIHN0cm9rZT0idXJsKCNlZGdlKSIgc3Ryb2tlLXdpZHRoPSIzIi8+CjxyZWN0IHg9IjE5IiB5PSIxOSIgd2lkdGg9IjIxOCIgaGVpZ2h0PSIyMTgiIHJ4PSIzOSIgZmlsbD0ibm9uZSIgc3Ryb2tlPSIjRERGNEZGIiBzdHJva2Utb3BhY2l0eT0iLjI1IiBzdHJva2Utd2lkdGg9IjEuNCIvPgo8ZWxsaXBzZSBjeD0iMTI4IiBjeT0iMTExIiByeD0iOTEiIHJ5PSI4NiIgZmlsbD0idXJsKCNnbG93KSIvPgo8cGF0aCBkPSJNMTI4IDMwIEwxMzIgNTcgTDE1NyA2OSBMMTMyIDc0IEwxMjggMTAxIEwxMjMgNzQgTDk5IDY5IEwxMjMgNTcgWiIgZmlsbD0iI0I5RURGRiIgb3BhY2l0eT0iLjQ1IiBmaWx0ZXI9InVybCgjc2hhZG93KSIvPgo8cGF0aCBkPSJNMTI4IDMwIEwxMzIgNTcgTDE1NyA2OSBMMTMyIDc0IEwxMjggMTAxIEwxMjMgNzQgTDk5IDY5IEwxMjMgNTcgWiIgZmlsbD0iI0ZGRkZGRiIgZmlsdGVyPSJ1cmwoI3NoaW5lKSIvPgo8Y2lyY2xlIGN4PSIxMjgiIGN5PSI2OCIgcj0iMy41IiBmaWxsPSIjRkZGRkZGIi8+CjwhLS0gc2lsdmVyIFUgLyB0cmlkZW50IGNyZXN0IC0tPgo8cGF0aCBkPSJNNjYgNzIgSDEwMCBWMTI4IFExMDAgMTUwIDEyOCAxNjQgUTE1NiAxNTAgMTU2IDEyOCBWNzIgSDE5MCBWMTMzIFExOTAgMTc0IDEyOCAxOTQgUTY2IDE3NCA2NiAxMzMgWiIgZmlsbD0iIzA2MTgyQyIgb3BhY2l0eT0iLjU4IiB0cmFuc2Zvcm09InRyYW5zbGF0ZSgwIDUpIi8+CjxwYXRoIGQ9Ik02NSA2NyBIMTAwIFYxMjUgUTEwMCAxNDcgMTI4IDE2MSBRMTU2IDE0NyAxNTYgMTI1IFY2NyBIMTkxIFYxMzAgUTE5MSAxNzEgMTI4IDE5MSBRNjUgMTcxIDY1IDEzMCBaIiBmaWxsPSJ1cmwoI3NpbHZlcikiIHN0cm9rZT0iI0YxRkFGRiIgc3Ryb2tlLXdpZHRoPSIxLjYiIHN0cm9rZS1saW5lam9pbj0icm91bmQiLz4KPHBhdGggZD0iTTExMSA2OSBIMTQ1IFYxMjggUTE0NSAxNDEgMTI4IDE1MSBRMTExIDE0MSAxMTEgMTI4IFoiIGZpbGw9IiMxNjNCNUQiIG9wYWNpdHk9Ii44MiIvPgo8cGF0aCBkPSJNMTI4IDY5IFYxNTEiIHN0cm9rZT0iI0ZGRkZGRiIgc3Ryb2tlLW9wYWNpdHk9Ii44OCIgc3Ryb2tlLXdpZHRoPSIyIi8+CjwhLS0gb3Blbi1ib29rIHBhZ2VzLCBsYXllcmVkIC0tPgo8cGF0aCBkPSJNMzQgMTUxIFE3MiAxNTEgMTAzIDE3NyBMMTI4IDIwMiBRMTUzIDE3NyAxODQgMTUxIFEyMTEgMTQ4IDIyNCAxNTQgTDIxMCAxNzQgUTE3NiAxNzAgMTI4IDIyMCBRODAgMTcwIDQ2IDE3NCBaIiBmaWxsPSIjMDcxQTJEIiBvcGFjaXR5PSIuNzUiLz4KPHBhdGggZD0iTTM0IDE0NSBRNzMgMTQzIDEwMyAxNjggTDEyOCAxOTQgUTE1MyAxNjggMTg0IDE0MyBRMjExIDE0MSAyMjQgMTQ3IEwyMDkgMTY1IFExNzUgMTYyIDEyOCAyMTEgUTgxIDE2MiA0NyAxNjUgWiIgZmlsbD0idXJsKCNzaWx2ZXIpIiBzdHJva2U9IiNGM0ZBRkYiIHN0cm9rZS13aWR0aD0iMS41IiBzdHJva2UtbGluZWpvaW49InJvdW5kIi8+CjxwYXRoIGQ9Ik00MyAxNjYgUTgxIDE2NSAxMTEgMTkwIEwxMjggMjA1IFExNDUgMTkwIDE3NSAxNjUgUTE5OCAxNjIgMjE1IDE2NiIgZmlsbD0ibm9uZSIgc3Ryb2tlPSIjRkZGRkZGIiBzdHJva2Utb3BhY2l0eT0iLjkiIHN0cm9rZS13aWR0aD0iMiIvPgo8cGF0aCBkPSJNNTAgMTc5IFE4MyAxNzkgMTEyIDIwMSBNMjA2IDE3OSBRMTczIDE3OSAxNDQgMjAxIiBmaWxsPSJub25lIiBzdHJva2U9IiM1RTgyQTQiIHN0cm9rZS13aWR0aD0iMi40Ii8+CjxwYXRoIGQ9Ik01OSAxOTAgUTg4IDE5MCAxMTUgMjExIE0xOTcgMTkwIFExNjggMTkwIDE0MSAyMTEiIGZpbGw9Im5vbmUiIHN0cm9rZT0iI0RDRUZGRiIgc3Ryb2tlLXdpZHRoPSIxLjUiLz4KPHBhdGggZD0iTTEyOCAxOTAgVjIxOCIgc3Ryb2tlPSIjRkZGRkZGIiBzdHJva2Utb3BhY2l0eT0iLjk1IiBzdHJva2Utd2lkdGg9IjIiLz4KPHRleHQgeD0iMTI4IiB5PSIyMzIiIHRleHQtYW5jaG9yPSJtaWRkbGUiIGZvbnQtZmFtaWx5PSJHZW9yZ2lhLCAnVGltZXMgTmV3IFJvbWFuJywgc2VyaWYiIGZvbnQtc2l6ZT0iMjAiIGxldHRlci1zcGFjaW5nPSI0IiBmaWxsPSIjRjZGQkZGIiBzdHJva2U9IiMyNDQ3NjUiIHN0cm9rZS13aWR0aD0iLjQ1IiBwYWludC1vcmRlcj0ic3Ryb2tlIj5VV0U8L3RleHQ+Cjwvc3ZnPg==';

    const STATUS_GEAR_TAB_IDS = new Set(['SKILLS_GEAR', 'MERIDIANS', 'DAO_HEART', 'SYSTEM_WINDOW', 'RAID_GEAR', 'SPONSOR_FABLE', 'TRIAL_LOADOUT', 'ARCANA_CIRCLES', 'COURT_STANDING', 'GARRISON_SUPPLY', 'FEALTY_OATHS', 'CYBER_LOADOUT', 'SECTOR_CLEARANCE']);
    function statusTabsFor(rawTabs) {
      const list = Array.isArray(rawTabs) ? rawTabs : [];
      return list.filter(t => t && !STATUS_GEAR_TAB_IDS.has(t.id));
    }

    // v1.4: quick-pick models for the composer dropdown when no model list has been fetched yet.
    const DEFAULT_QUICK_MODELS = [
      'google/gemini-2.5-pro', 'google/gemini-2.5-flash', 'openai/gpt-4o', 'openai/gpt-4o-mini',
      'anthropic/claude-sonnet-4-20250514', 'anthropic/claude-3.5-haiku',
      'deepseek/deepseek-chat', 'meta-llama/llama-3.3-70b-instruct'
    ];

    Object.assign(app, {
      // redraws the main view for the current tab; call after state changes. DEBUG: blank screen -> check the console
      async paint() {
        const paintSeq = this._paintSeq = (this._paintSeq || 0) + 1;
        const root = $('#app');
        if (!root) return;
        const S = this.state;
        sanitizeCampaignState(S);
        const W = getWorld(S);
        const gDict = getUIStrings(S);
        const turns = (await all('turns')).sort((a, b) => a.id - b.id);
        const ents = await all('ents');
        const codexRecords = await all('codex');
        // Ignore stale asynchronous paints that finish after a newer request.
        if (paintSeq !== this._paintSeq) return;

        // Capture horizontal subtab positions before replacing the interface.
        root.querySelectorAll('.subtab-strip[data-subtab-key]').forEach(strip => {
          const key = strip.dataset.subtabKey;
          if (strip.scrollLeft > 0 || !Number.isFinite(this.subtabScrollPositions[key])) this.subtabScrollPositions[key] = strip.scrollLeft;
        });
        // Remember where each tab was left (window scroll) so switching screens never jumps back to the top.
        this.scrollByTab = this.scrollByTab || {};
        const prevTabPainted = this._paintedTab;
        const wasNearBottom = (document.documentElement.scrollHeight - window.scrollY - window.innerHeight) < 160;
        if (prevTabPainted) this.scrollByTab[prevTabPainted] = window.scrollY;
        root.innerHTML = '';

        const hudMeta = S.char
          ? `${gDict.emblem} ${S.char.name} · ${getStage(S).info.name} · ${formatClock(S, S.t || 0)}`
          : `${gDict.emblem} ${W.name} · Setup`;

        root.append(
          h('div', { class: 'top-hud-strip' },
            h('div', { class: 'top-hud-meta', title: hudMeta }, h('img', { class: 'uwe-brand-icon', src: UWE_BRAND_ICON_SRC, alt: 'UWE — Stories. Worlds. Beyond.' }), h('span', {}, hudMeta)),
            h('div', { style: 'display:flex;gap:6px;pointer-events:auto;align-items:center' },
              h('span', { class: 'uwe-beta-badge', title: 'Development preview — not the final v2.0 release' }, 'BETA 2'),
              h('button', {
                class: 'top-settings-btn',
                title: 'AI Hub — models, prompts, memory & recaps',
                onclick: () => this.openAiHub('ai_models')
              }, '🤖 AI'),
              h('button', {
                class: 'top-settings-btn',
                title: 'All Settings',
                onclick: () => this.openSettingsPopup()
              }, '⚙️ Settings')
            )
          )
        );

        const main = h('div', {
          style: `padding: 52px 12px ${S.char && this.tab === 'Story' ? '195px' : '82px'}; flex:1 1 auto`
        });

        if (!S.char) {
          appendNonNull(main,renderWizard());
          root.append(main);
          return;
        }

        if (this.tab === 'Story') {
          const visCap = this.storyShowAllTurns ? turns.length : cl(Number(this.cfg.storyVisibleTurns) || 30, 5, 200);
          const hiddenCount = Math.max(0, turns.length - visCap);
          const visibleTurns = turns.slice(-visCap);

          if (hiddenCount > 0) {
            appendNonNull(main,
              h('button', {
                class: 'btn g sm',
                style: 'width:100%;margin-bottom:10px',
                onclick: () => { this.storyShowAllTurns = true; this.paint(); }
              }, `▲ Show ${hiddenCount} earlier turns`)
            );
          }

          for (const t of visibleTurns) {
            const isBegin = String(t.input || '').startsWith('[BEGIN]');
            appendNonNull(main,
              h('div', { class: 'turn-divider', 'data-anchor': `turn-${t.id}` }, `── ${gDict.archiveLabels.turnPrefix} ${t.id} · ${t.clock || ''} ──`),
              !isBegin ? h('div', { class: 'turn-you' },
                h('div', { class: 'turn-you-lbl' }, `YOU (${S.char.name.toUpperCase()})`),
                h('div', { class: 'turn-you-txt' }, t.input),
                h('div', { class: 'you-actions' },
                  h('button', { class: 'icon-btn', type: 'button', title: 'Edit this action and replay from here', 'aria-label': 'Edit', onclick: async () => {
                    const v = await uiPrompt('Edit your action:', t.input);
                    if (v && v.trim() && v.trim() !== t.input) this.editTurnAndContinue(t.id, v.trim());
                  } }, '✎'),
                  h('button', { class: 'icon-btn', type: 'button', title: 'Copy action', 'aria-label': 'Copy', onclick: () => copyToClipboard(t.input, 'Action copied') }, '⧉'),
                  t.id === turns[turns.length - 1]?.id ? h('button', { class: 'icon-btn', type: 'button', title: 'Regenerate the reply', 'aria-label': 'Regenerate', onclick: () => this.redoLastTurn() }, '↻') : null,
                  (turns.length - turns.indexOf(t) <= 10) ? h('button', { class: 'icon-btn', type: 'button', title: 'Undo back to before this action (last 10 turns)', 'aria-label': 'Undo', onclick: () => this.undoToTurn(t.id) }, '↶') : null
                )
              ) : null,
              h('div', { class: 'card t' },
                t.thinking ? h('details', { class: 'thinking-box' },
                  h('summary', {}, '🧠 Model Thinking Process'),
                  h('pre', {}, t.thinking)
                ) : null,
                formatStoryText(t.text),
                (this.cfg.showMechanicsLog !== false && Array.isArray(t.log) && t.log.length)
                  ? h('div', { class: 'sys' }, t.log.join(' · '))
                  : null,
                h('div', { class: 'icon-bar' },
                  h('button', {
                    class: 'icon-btn',
                    title: 'Copy turn text',
                    onclick: () => copyToClipboard(t.text, 'Turn copied')
                  }, '📋'),
                  t.id === turns[turns.length - 1]?.id ? h('button', {
                    class: 'icon-btn',
                    title: 'Regenerate last turn',
                    onclick: () => this.redoLastTurn()
                  }, '↻ Regenerate') : null
                )
              )
            );
          }

          if (this.busy) {
            // Player's message appears immediately; the narrator card below shows a spinner until the reply lands.
            appendNonNull(main,
              (this.pendingInput && !String(this.pendingInput).startsWith('[BEGIN]')) ? h('div', { class: 'turn-you pending', 'data-anchor': 'pending' },
                h('div', { class: 'turn-you-lbl' }, `YOU (${S.char.name.toUpperCase()})`),
                h('div', { class: 'turn-you-txt' }, this.pendingInput)
              ) : null,
              h('div', { class: 'card t' },
                h('div', { class: 'hdr-kicker wait-row' },
                  h('span', { class: 'spin' }),
                  `${(this.cfg.aiName || 'NARRATOR').toUpperCase()} IS WEAVING THE SCENE${this.cfg.streaming ? ' (STREAMING)' : ''}...`
                ),
                h('div', { id: 'stream-live' }, h('div', { class: 'm' }, 'Awaiting response...'))
              )
            );
          }

          // A failed send stays on screen so you can retry, edit and retry, or dismiss it.
          if (!this.busy && this.failedInput) {
            appendNonNull(main, h('div', { class: 'turn-you failed' },
              h('div', { class: 'turn-you-lbl' }, `YOU (${S.char.name.toUpperCase()}) · NOT SENT`),
              h('div', { class: 'turn-you-txt' }, this.failedInput),
              h('div', { class: 'you-actions' },
                h('button', { class: 'icon-btn', type: 'button', 'aria-label': 'Retry', title: 'Send again', onclick: () => { const t = this.failedInput; this.failedInput = ''; this.play(t); } }, '↻ Retry'),
                h('button', { class: 'icon-btn', type: 'button', 'aria-label': 'Edit and retry', title: 'Edit, then send', onclick: async () => {
                  const v = await uiPrompt('Edit your action:', this.failedInput);
                  if (v && v.trim()) { this.failedInput = ''; this.play(v.trim()); }
                } }, '✎ Edit'),
                h('button', { class: 'icon-btn', type: 'button', 'aria-label': 'Dismiss', title: 'Discard this message', onclick: () => { this.failedInput = ''; this.paint(); } }, '✕'))));
          }
          if (this.busy && this.cfg.anchorPlayerTurn === false) setTimeout(() => document.getElementById('stream-live')?.scrollIntoView({ block: 'center' }), 30);
          // Errors show as a small red popup (tap to dismiss); the big card is opt-in via cfg.errorCard.
          if (this.err && this.err !== this._errShown) { this._errShown = this.err; notify('⚠ ' + String(this.err).slice(0, 220), 'error'); }
          if (!this.err) this._errShown = '';
          appendNonNull(main, h('div', { class: 'story-end-gap' }));
          if (this.err && this.cfg.errorCard === true) {
            appendNonNull(main,
              h('div', { class: 'card', style: 'border-color:#e63946;color:#ffd6dc' },
                h('strong', {}, 'Error: '),
                this.err
              )
            );
          }

          const levels = ['off', 'low', 'medium', 'high'];
          const levelLabels = { off: 'Off', low: 'Low', medium: 'Med', high: 'High' };
          const curThink = levels.includes(this.cfg.thinkingLevel)
            ? this.cfg.thinkingLevel
            : (this.cfg.thinkingEnabled ? 'medium' : 'off');

          const thinkCycleBtn = h('button', {
            type: 'button',
            class: 'mini-icon-ctl' + (curThink !== 'off' ? ' on' : ''),
            title: `Thinking Effort: ${curThink.toUpperCase()} (Click to cycle Off / Low / Medium / High)`,
            onclick: async () => {
              const next = levels[(levels.indexOf(curThink) + 1) % levels.length];
              this.cfg.thinkingLevel = next;
              this.cfg.thinkingEnabled = next !== 'off';
              const budgetMap = { low: 1024, medium: 4096, high: 12288 };
              if (budgetMap[next]) this.cfg.thinkingBudget = budgetMap[next];
              await this.save();
              this.paint();
              notify(`Thinking: ${next.toUpperCase()}`);
            }
          },
            h('span', { style: 'font-size:12px;line-height:1' }, '🧠'),
            h('span', {}, levelLabels[curThink])
          );

          const isStreamOn = this.cfg.streaming !== false;
          const streamIconBtn = h('button', {
            type: 'button',
            class: 'mini-icon-ctl' + (isStreamOn ? ' on' : ''),
            title: `Streaming: ${isStreamOn ? 'ON' : 'OFF'} (Click to toggle)`,
            onclick: async () => {
              this.cfg.streaming = !isStreamOn;
              await this.save();
              this.paint();
              notify(`Streaming ${this.cfg.streaming ? 'ON' : 'OFF'}`);
            }
          },
            h('span', { style: 'font-size:12px;line-height:1' }, '⚡'),
            h('span', {}, isStreamOn ? 'Stream' : 'No Stream')
          );

          // v1.4: the composer badge is a quick model picker (in-app dropdown), not an AI-settings shortcut.
          const activeModelBadge = h('button', {
            type: 'button',
            class: 'mini-icon-ctl',
            title: 'Switch the active AI model',
            onclick: (event) => {
              const btn = event.currentTarget;
              const current = this.getEffectiveModel('narration') || '';
              const fetched = Array.isArray(this.cfg.fetchedModels) ? this.cfg.fetchedModels : [];
              const base = fetched.length ? fetched : DEFAULT_QUICK_MODELS;
              const names = [...new Set([...(current ? [current] : []), ...base])];
              const items = names.map(m => ({ value: m, label: (m === current ? '✓ ' : '') + m, selected: m === current }));
              items.push({ divider: true }, { value: '__manage__', label: '⚙️ Manage models & prompts…' });
              openDropdownMenu(btn, items, async (val) => {
                if (val === '__manage__') { this.openAiHub('ai_models'); return; }
                this.cfg.model = val;
                await this.save();
                this.paint();
                notify(`Model: ${val}`);
              }, { align: 'right', minWidth: 210 });
            }
          },
            h('span', { style: 'font-size:11px;line-height:1' }, '🤖'),
            h('span', {}, this.getEffectiveModel('narration') || 'Local Engine')
          );

          const suggestions = (Array.isArray(S.nextChoices) && S.nextChoices.length)
            ? S.nextChoices
            : deriveDynamicSuggestions(S, turns, ents).map(s => s.action);

          const actionTa = h('textarea', {
            placeholder: `What does ${S.char.name} do next?`,
            rows: '2'
          }, this.draft || '');
          actionTa.oninput = () => { this.draft = actionTa.value; };
          actionTa.onkeydown = (e) => {
            if (this.cfg.enterToSend && e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault();
              const val = actionTa.value.trim();
              if (val && !this.busy) {
                this.draft = '';
                this.play(val);
              }
            }
          };

          const dock = h('div', { class: 'composer-dock' },
            suggestions.length ? h('div', { class: 'suggestions-bar' },
              ...suggestions.map(sg => h('button', {
                type: 'button',
                class: 'suggestion-chip' + ((this.draft || '').split('\n').includes(sg) ? ' selected' : ''),
                title: sg,
                onclick: (ev) => {
                  // Multi-select: tap adds this action as a new line, tap again removes it.
                  const lines = actionTa.value.split('\n').filter(l => l.trim());
                  const at = lines.indexOf(sg);
                  if (at >= 0) lines.splice(at, 1); else lines.push(sg);
                  actionTa.value = lines.join('\n');
                  this.draft = actionTa.value;
                  ev.currentTarget.classList.toggle('selected', at < 0);
                  actionTa.focus();
                }
              }, sg))
            ) : null,
            h('div', { class: 'composer-inner' },
              actionTa,
              h('button', {
                type: 'button',
                id: 'act-btn',
                class: 'btn sm send-btn',
                'aria-label': 'Send action',
                title: 'Send action',
                disabled: this.busy,
                onclick: () => {
                  const val = actionTa.value.trim();
                  if (val && !this.busy) {
                    this.draft = '';
                    this.play(val);
                  }
                }
              }, this.busy ? h('span', { class: 'spin' }) : '▶')
            ),
            h('div', { class: 'composer-footer-row' },
              h('div', { class: 'composer-left-icons' }, thinkCycleBtn, streamIconBtn),
              activeModelBadge
            )
          );
          root.append(dock);
        } else if (this.tab === 'Status') {
          normalizeFamilyRelationshipRecords(S);
          normalizeRelationshipRecords(S);
          normalizeNpcDossiers(S);
          normalizeSocialLinks(S);
          const c = S.char;
          const st = getStage(S);
          const tabs = statusTabsFor(gDict.statusTabs || []);
          if (!tabs.some(tab => tab.id === 'PROGRESSION')) tabs.push({ id: 'PROGRESSION', label: 'PROGRESSION' });
          if (!tabs.some(t => t.id === this.statusMode)) this.statusMode = tabs[0]?.id || 'OVERVIEW';
          const mode = this.statusMode;
          normalizeRelationshipRecords(S);
          let rels = Object.values(S.rel || {}).filter(r => r && typeof r === 'object' && relationshipText(r.name, ''));
          const milestones = c.milestones || [];
          const techniques = S.inventory?.techniques || [];
          const items = S.inventory?.items || [];
          const spouses = S.family?.spouses || [];
          const children = S.family?.children || [];
          const assets = S.economy?.assets || [];
          const worldRules = [S.worldPremise, S.worldRules, S.worldConfig?.description, S.worldConfig?.defaultRules].filter(Boolean).join('\n\n');
          const attrPairs = Object.entries(c.attrs || {}).map(([k, v]) => ({ label: attrLabel(S, k), value: v }));
          const resPairs = Object.entries(c.res || {}).map(([k, v]) => ({ label: resLabel(S, k), value: v }));
          const gearRows = [
            ...items.map(i => ({ name: i.name || 'Item', meta: `Qty ${i.qty || 1}`, detail: i.desc || i.description || '' })),
            ...techniques.map(t => ({ name: t.name || 'Technique', meta: `Mastery ${t.mastery || 1}`, detail: t.description || t.desc || '' }))
          ];
          const milestoneEntries = milestones.slice().reverse().map(m => ({ title: m.title || 'Milestone', meta: m.clock || '', detail: m.detail || '' }));
          appendNonNull(main,
            h('div', { class: 'hdr-banner' },
              h('div', { class: 'hdr-kicker' }, gDict.statusLabels.identityHeading),
              h('div', { class: 'hdr-title' }, `${c.name} · Age ${getAge(S)}`),
              h('div', { class: 'hdr-sub' }, `${st.info.name} (${gDict.statusLabels.xpLabel}: ${c.xp}/${xpNeeded(S)}) · ${gDict.statusLabels.locLabel}: ${c.loc}`)
            ),
            renderSubtabStrip(tabs, mode, id => { this.statusMode = id; return this.paint(); }, 'status')
          );
          if (mode === 'OVERVIEW') {
            appendNonNull(main,
              uwSection(this, {
                id: 'gp-vitals', icon: '🩸', title: gDict.statusLabels.vitalsHeading, open: true,
                summary: `${getTensionLabel(S)} ${c.tension}/100`,
                body: [
                  h('div', { class: 'm', style: 'margin-bottom:7px' }, `${getTensionLabel(S)}: ${c.tension}/100 · ${gDict.statusLabels.xpLabel}: ${c.xp}/${xpNeeded(S)}`),
                  uwStatGrid([...attrPairs, ...resPairs])
                ]
              }),
              uwSection(this, {
                id: 'gp-identity', icon: '📋', title: gDict.statusLabels.detailsHeading,
                summary: c.origin || 'Identity & persona',
                body: [
                  h('div', { class: 'm' }, `Origin: ${c.origin || '—'} · Archetype: ${c.persona?.archetype || '—'} · Profession: ${c.persona?.profession || '—'}`),
                  h('div', { class: 'm', style: 'margin-top:4px' }, `Traits: ${c.traitA || 'None'} / ${c.traitB || 'None'} · Combat Power: ${powerRating(S)}`),
                  h('div', { class: 'm', style: 'margin-top:4px' }, `Known relationships: ${rels.length} · Inventory entries: ${items.length + techniques.length} · Milestones: ${milestones.length}`),
                  h('button',{type:'button',class:'btn sm g',onclick:()=>this.editCampaignCharacterProfile('character:protagonist')},'Edit Character Profile'),
                  h('button',{type:'button',class:'btn sm g',onclick:()=>this.openCharacterRelationshipDossier('character:protagonist')},'Relationship Dossier'),
                  Object.values(c.extras || {}).length ? h('div', { class: 'm', style: 'margin-top:4px' }, Object.values(c.extras).map(x => `${x.label}: ${x.value}`).join(' · ')) : null
                ]
              }),
              ((S.party?.playerControlled||[]).length>1||(S.party?.companions||[]).length) ? uwSection(this, {
                id:'gp-party-profiles',icon:'👥',title:'PARTY CHARACTER PROFILES',open:true,
                summary:`${Math.max(0,(S.party?.playerControlled||[]).length-1)} additional player character(s) · ${(S.party?.companions||[]).length} companion(s)`,
                body:[h('div',{class:'uwe-party-profile-actions'},...(S.party?.playerControlled||[]).slice(1).flatMap(profile=>[h('button',{type:'button',class:'btn sm g',onclick:()=>this.editCampaignCharacterProfile(profile.id)},`Edit ${profile.identity?.name||'Protagonist 2'}`),h('button',{type:'button',class:'btn sm g',onclick:()=>this.openCharacterRelationshipDossier(profile.id)},`Dossier · ${profile.identity?.name||'Protagonist 2'}`)]),...(S.party?.companions||[]).flatMap(profile=>[h('button',{type:'button',class:'btn sm g',onclick:()=>this.editCampaignCharacterProfile(profile.id)},`Edit ${profile.identity?.name||'Companion'}`),h('button',{type:'button',class:'btn sm g',onclick:()=>this.openCharacterRelationshipDossier(profile.id)},`Dossier · ${profile.identity?.name||'Companion'}`)]))]
              }) : null,
              milestones.length ? uwSection(this, {
                id: 'gp-recent-milestones', icon: '🏅', title: 'RECENT MILESTONES',
                summary: `${milestones.length} recorded`,
                body: [uwTimeline(milestoneEntries.slice(0, 6), 'No milestones recorded yet.')]
              }) : null,
              this.renderCheatCard()
            );
          } else if (mode === 'DETAILS') {
            appendNonNull(main,
              uwSection(this, {
                id: 'gp-attrs', icon: '📊', title: 'ATTRIBUTES & RESOURCES', open: true,
                summary: `${attrPairs.length + resPairs.length} values`,
                body: [uwStatGrid([...attrPairs, ...resPairs])]
              }),
              uwSection(this, {
                id: 'gp-gear', icon: '⚔️', title: 'EQUIPMENT & ARTS', open: true,
                summary: `${gearRows.length} entries`,
                body: [uwItemList(gearRows, 'No equipment or techniques recorded.')]
              })
            );
          } else if (mode === 'PROGRESSION') {
            const progressionProfiles = [
              { id: 'character:protagonist', profile: S.char?.characterProfile || { identity: { name: S.char?.name || 'Protagonist' }, skills: [], abilities: [] }, fallbackName: S.char?.name || 'Protagonist' },
              ...(Array.isArray(S.party?.playerControlled) ? S.party.playerControlled : []),
              ...(Array.isArray(S.party?.companions) ? S.party.companions : [])
            ].filter((item, index, all) => item?.id && all.findIndex(other => other.id === item.id) === index);
            const selectedOwner = progressionProfiles.some(item => item.id === this.progressionOwnerId) ? this.progressionOwnerId : 'character:protagonist';
            this.progressionOwnerId = selectedOwner;
            const selected = progressionProfiles.find(item => item.id === selectedOwner) || progressionProfiles[0];
            const selectedProfile = selected?.profile || {};
            const progressionRecord = getUweCharacterProgressionRecord(S, selectedOwner);
            const masteryTracks = Array.isArray(progressionRecord.secondary) ? progressionRecord.secondary.filter(track => track.metadata?.adapter === 'skill_practice') : [];
            const skills = Array.isArray(selectedProfile.skills) ? selectedProfile.skills : [];
            const skillRows = skills.map(skill => {
              const track = masteryTracks.find(item => item.metadata?.skillId === skill.id);
              const level = Number(track?.level || 1);
              const progress = Number(track?.progress || 0);
              const framework = UWE_PROGRESSION_FRAMEWORKS[track?.frameworkId || 'skill_mastery'];
              const threshold = framework ? getUweProgressionRequirement(framework.id, Math.max(0, level - 1)) : 100;
              const stage = framework?.stages?.[Math.max(0, level - 1)]?.name || 'Novice';
              return h('div', { class: 'uw-list-row' },
                h('div', { style: 'display:flex;justify-content:space-between;gap:10px;align-items:center' },
                  h('strong', {}, skill.name || skill.id || 'Unnamed skill'),
                  h('span', { class: 'm' }, stage)
                ),
                h('div', { class: 'm' }, `${progress} / ${threshold} practice · ${skill.proficiency || 'Untrained'}`),
                h('div', { class: 'uw-progress-track', style: 'height:6px;background:var(--line);border-radius:8px;overflow:hidden;margin-top:6px' },
                  h('div', { style: `height:100%;width:${Math.max(0,Math.min(100,threshold?progress/threshold*100:0))}%;background:var(--accent)` })
                )
              );
            });
            const abilityRows = (Array.isArray(selectedProfile.abilities) ? selectedProfile.abilities : []).map(ability =>
              h('div', { class: 'uw-list-row', style: 'display:flex;justify-content:space-between;gap:10px;align-items:flex-start' },
                h('div', {}, h('strong', {}, ability.name || ability.id), ability.unlockRequirement ? h('div', { class: 'm' }, `Requirement: ${ability.unlockRequirement}`) : null),
                h('span', { class: 'm' }, ability.acquisitionState === 'starting' ? 'Available' : 'Locked')
              )
            );
            const history = getUweProgressionHistory(S, { ownerId: selectedOwner, limit: 30 });
            const historyRows = history.map(event => ({
              title: event.description || event.type || 'Progression event',
              meta: [event.type, event.source, event.turn != null ? `Turn ${event.turn}` : ''].filter(Boolean).join(' · '),
              detail: event.metadata?.skillId ? `Skill: ${event.metadata.skillId}` : event.metadata?.achievementId ? `Achievement: ${event.metadata.achievementId}` : ''
            }));
            appendNonNull(main,
              h('div', { class: 'card' },
                h('div', { class: 'hdr-kicker' }, 'CHARACTER PROGRESSION'),
                h('div', { class: 'm', style: 'margin:4px 0 10px' }, 'Skill mastery, gated abilities and recorded advancement events. Progress is awarded through qualifying gameplay actions.'),
                h('label', { class: 'field-label', for: 'uwe-progression-owner' }, 'Character'),
                h('select', { id: 'uwe-progression-owner', class: 'field-input', value: selectedOwner, onchange: event => { this.progressionOwnerId = event.target.value; this.paint(); } },
                  ...progressionProfiles.map(item => h('option', { value: item.id, selected: item.id === selectedOwner }, item.profile?.identity?.name || item.identity?.name || item.profile?.name || item.name || item.fallbackName || item.id))
                )
              ),
              uwSection(this, { id: 'gp-skill-mastery', icon: '📈', title: 'SKILL MASTERY', open: true, summary: `${skillRows.length} skills`, body: [skillRows.length ? h('div', { class: 'uw-list' }, ...skillRows) : h('div', { class: 'm' }, 'No skills are configured for this character yet.')] }),
              uwSection(this, { id: 'gp-ability-unlocks', icon: '🔓', title: 'ABILITIES', open: true, summary: `${abilityRows.length} abilities`, body: [abilityRows.length ? h('div', { class: 'uw-list' }, ...abilityRows) : h('div', { class: 'm' }, 'No abilities are configured for this character yet.')] }),
              uwSection(this, { id: 'gp-progression-history', icon: '🏅', title: 'PROGRESSION HISTORY', open: true, summary: `${historyRows.length} events`, body: [uwTimeline(historyRows, 'No progression events recorded yet.')] })
            );
          } else if (mode === 'RELATIONSHIPS') {
            const relTab = this.relSubtab === 'ALL_ROMANTIC' ? 'ROMANTIC' : (this.relSubtab || 'ALL');
            if (!RELATIONSHIP_SUBTABS.some(t => t.id === relTab)) this.relSubtab = 'ALL';
            const activeRelTab = RELATIONSHIP_SUBTABS.some(t => t.id === relTab) ? relTab : 'ALL';
            normalizeFamilyRelationshipRecords(S);
            normalizeRelationshipRecords(S);
            normalizeNpcDossiers(S);
            syncLegacyFamilyLinks(S);
            normalizeRelationshipRecords(S);
            normalizeNpcDossiers(S);
            normalizeSocialLinks(S);
            rels = Object.values(S.rel || {}).filter(r => r && typeof r === 'object' && relationshipText(r.name, ''));
            const isNpcNetworkTab = activeRelTab === 'NPC_NETWORK';
            const isFamilyTreeTab = activeRelTab === 'FAMILY_TREE';
            const spouseNames = new Set(spouses.map(x => String(x.name || '').toLocaleLowerCase()));
            const childNames = new Set(children.map(x => String(x.name || '').toLocaleLowerCase()));
            const romanticRels = rels.filter(r => ROMANTIC_BOND_ROLES.has(relationshipText(r.role, '').toLowerCase()) || spouseNames.has(relationshipText(r.name, '').toLocaleLowerCase()));
            const familyRels = rels.filter(r => ['family', 'child', 'parent', 'sibling', 'brother', 'sister', 'son', 'daughter', 'spouse', 'wife'].includes(String(r.role || '').toLowerCase()) || spouseNames.has(String(r.name || '').toLocaleLowerCase()) || childNames.has(String(r.name || '').toLocaleLowerCase()));
            const friendRels = rels.filter(r => ['friend', 'ally'].includes(String(r.role || '').toLowerCase()));
            const mentorRels = rels.filter(r => String(r.role || '').toLowerCase() === 'mentor');
            const rivalRels = rels.filter(r => ['rival', 'enemy'].includes(String(r.role || '').toLowerCase()));
            const categorized = {
              ALL: rels,
              ROMANTIC: romanticRels,
              SPOUSES: rels.filter(r => ['wife', 'spouse', 'girlfriend', 'concubine', 'mistress', 'lover'].includes(String(r.role || '').toLowerCase()) || spouseNames.has(String(r.name || '').toLocaleLowerCase())),
              FAMILY: familyRels,
              FRIENDS_ALLIES: friendRels,
              MENTORS: mentorRels,
              RIVALS_ENEMIES: rivalRels,
              OTHER: rels.filter(r => !['wife', 'girlfriend', 'concubine', 'mistress', 'lover', 'spouse', 'family', 'child', 'parent', 'sibling', 'brother', 'sister', 'son', 'daughter', 'friend', 'ally', 'mentor', 'rival', 'enemy'].includes(String(r.role || '').toLowerCase())),
              LIFE_CYCLE: rels
            };
            const shownRels = (isNpcNetworkTab || isFamilyTreeTab) ? [] : (categorized[activeRelTab] || rels);
            const familyRows = activeRelTab === 'ALL' || activeRelTab === 'FAMILY' || activeRelTab === 'SPOUSES'
              ? [
                  ...spouses.map(x => ({ title: x.name || 'Spouse', meta: x.role || 'Spouse', detail: x.notes || '' })),
                  ...(activeRelTab === 'ALL' || activeRelTab === 'FAMILY' ? children.map(x => ({ title: x.name || 'Child', meta: x.age != null ? `Age: ${x.age}` : 'Family member', detail: x.notes || '' })) : [])
                ] : [];
            normalizeNpcDossiers(S);
            const shownEntries = Object.entries(S.rel || {}).filter(([, r]) => shownRels.includes(r));
            const dossierCards = h('div', { class: 'card' },
              h('div', { style: 'display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:9px' },
                h('div', { class: 'hdr-kicker' }, `${RELATIONSHIP_SUBTABS.find(t => t.id === activeRelTab)?.label || 'KNOWN RELATIONSHIPS'} · ${shownEntries.length}`),
                h('button', { class: 'btn sm', type: 'button', onclick: () => this.addNpcRecord() }, '+ Add Character')
              ),
              ...(shownEntries.length ? shownEntries.map(([id, r]) => {
                const d = S.npcRecords[id] || {};
                const currentNpcAge = npcAgeAt(S, id, S.t || 0);
                const identity = [currentNpcAge != null ? `Age ${currentNpcAge}` : '', d.gender, d.progression, d.faction].filter(Boolean).join(' · ');
                const profile = [d.personality ? `Personality: ${d.personality}` : '', d.ambition ? `Ambition: ${d.ambition}` : '', d.background ? `Background: ${d.background}` : '', d.abilities ? `Abilities: ${d.abilities}` : '', d.location ? `Location: ${d.location}` : '', d.history ? `History: ${d.history}` : ''].filter(Boolean).join('\n');
                const recentLifeEvents = (d.lifeEvents || []).slice(-3).reverse().map(e => `${e.clock || 'Undated'} · ${e.type}${e.detail ? ` — ${e.detail}` : ''}`).join('\n');
                return h('div', { class: 'card elev', style: 'padding:10px;margin:0 0 8px' },
                  h('div', { style: 'display:flex;justify-content:space-between;align-items:flex-start;gap:8px' },
                    h('div', {}, h('strong', {}, relationshipText(d.name, relationshipText(r.name, 'Unknown character'))), h('div', { class: 'm', style: 'margin-top:3px' }, `${relationshipText(r.role, 'Known character')} · ${relationshipText(d.status, 'Active')}${identity ? ' · ' + identity : ''}`)),
                    h('div', { style: 'display:flex;gap:5px;flex-wrap:wrap;justify-content:flex-end' },
                      h('button', { class: 'btn g sm', type: 'button', onclick: () => this.editNpcDossier(id) }, 'Dossier'),
                      h('button', { class: 'btn g sm', type: 'button', onclick: () => this.openCharacterRelationshipDossier(id) }, 'Relationship Dossier'),
                      h('button', { class: 'btn g sm', type: 'button', title: 'Fill blank dossier fields with AI (manual edit stays available)', onclick: () => this.autoFillDossier(id).catch(e => notify('⚠ ' + (e?.message || e), 'error')) }, '✨ Auto'),
                      h('button', { class: 'btn sm', type: 'button', onclick: () => this.editNpcBond(id) }, 'Bond'),
                      h('button', { class: 'btn sm', type: 'button', onclick: () => this.recordNpcLifeEvent(id) }, 'Life Event')
                    )
                  ),
                  h('div', { class: 'm', style: 'margin-top:5px' }, `Affection: ${r.affection ?? '—'} · Trust: ${r.trust ?? '—'} · ${r.stance || 'Unspecified'}`),
                  profile ? h('div', { class: 'm', style: 'margin-top:6px;white-space:pre-wrap' }, profile) : h('div', { class: 'm', style: 'margin-top:6px' }, 'Dossier incomplete. Select Dossier to add identity, personality, goals, progression and history.'),
                  recentLifeEvents ? h('div', { class: 'm', style: 'margin-top:6px;white-space:pre-wrap' }, `Recent life events:\n${recentLifeEvents}`) : null,
                  r.notes ? h('div', { class: 'm', style: 'margin-top:5px;white-space:pre-wrap' }, `Relationship notes: ${r.notes}`) : null
                );
              }) : [h('div', { class: 'm' }, 'No matching characters have been recorded. Use + Add Character to create a dossier.')])
            );
            const socialLinks = normalizeSocialLinks(S);
            const linkCard = (links, title, emptyText) => h('div', { class: 'card' },
              h('div', { style: 'display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:9px' },
                h('div', { class: 'hdr-kicker' }, `${title} · ${links.length}`),
                h('button', { class: 'btn sm', type: 'button', onclick: () => this.addSocialLink(isFamilyTreeTab) }, isFamilyTreeTab ? '+ Add Family Link' : '+ Add Link')
              ),
              ...(links.length ? links.map(link => h('div', { class: 'card elev', style: 'padding:9px 10px;margin:0 0 7px' },
                h('div', { style: 'display:flex;justify-content:space-between;align-items:flex-start;gap:8px' },
                  h('div', {}, h('strong', {}, socialParticipantName(S, link.fromId)), h('div', { class: 'm', style: 'margin:3px 0' }, `${relationshipText(link.type, 'other').replace('_', ' ')} →`), h('strong', {}, socialParticipantName(S, link.toId))),
                  h('div', { style: 'display:flex;gap:5px;flex-shrink:0' },
                    h('button', { class: 'btn g sm', type: 'button', onclick: () => this.editSocialLink(link.id) }, 'Edit'),
                    h('button', { class: 'btn danger sm', type: 'button', onclick: () => this.deleteSocialLink(link.id) }, 'Remove')
                  )
                ),
                link.since ? h('div', { class: 'm' }, `Recorded: ${link.since}`) : null,
                link.notes ? h('div', { class: 'm', style: 'margin-top:4px;white-space:pre-wrap' }, link.notes) : null
              )) : [h('div', { class: 'm' }, emptyText)])
            );
            const familyLinks = socialLinks.filter(x => ['parent_child', 'spouse', 'sibling'].includes(x.type));
            const networkLinks = socialLinks;
            appendNonNull(main,
              renderSubtabStrip(RELATIONSHIP_SUBTABS, activeRelTab, id => { this.relSubtab = id; return this.paint(); }, 'relationships'),
              activeRelTab === 'LIFE_CYCLE' ? h('div', {},
                h('div', { class: 'card' },
                  h('div', { class: 'hdr-kicker' }, 'NPC LIFE CYCLE & DEVELOPMENT'),
                  h('div', { class: 'm' }, 'NPCs age with the campaign calendar. You can also opt individual characters into autonomous advancement. Advancement follows the progression stages configured for this world; it does not invent new ranks, and it remains paused unless explicitly enabled for that character.'),
                  h('div', { class: 'm', style: 'margin-top:6px' }, `World progression: ${(getWorld(S).progression?.stages || []).map(x => x.name).join(' → ') || 'Not configured'}`)
                ),
                ...Object.entries(S.rel || {}).filter(([id, r]) => r && relationshipText(r.name, '') && S.npcRecords?.[id]).map(([id, r]) => {
                  const dossier = S.npcRecords[id];
                  const dev = dossier.development || {};
                  const stageIndex = npcDevelopmentStageIndex(S, dossier);
                  const stageName = stageIndex >= 0 ? (getWorld(S).progression.stages[stageIndex].name || 'Unknown stage') : (dossier.progression || 'Unmapped progression');
                  const progress = cl(Number(dev.progress) || 0, 0, 100);
                  return h('div', { class: 'card elev', style: 'padding:10px;margin:0 0 8px' },
                    h('div', { style: 'display:flex;justify-content:space-between;gap:8px;align-items:center' },
                      h('strong', {}, dossier.name),
                      h('span', { class: 'm' }, dev.enabled ? 'Autonomous advancement: ON' : 'Advancement: Paused')
                    ),
                    h('div', { class: 'm', style: 'margin-top:4px' }, `Current stage: ${stageName} · Progress: ${progress.toFixed(1)}% · Training: ${Number(dev.trainingHoursPerDay) || 0} h/day`),
                    h('div', { style: 'height:7px;border-radius:8px;background:var(--line);overflow:hidden;margin-top:7px' },
                      h('div', { style: `height:100%;width:${progress}%;background:var(--accent);border-radius:8px` })
                    ),
                    h('div', { class: 'm', style: 'margin-top:5px' }, `Aptitude ${dev.aptitude || 50}/100 · Discipline ${dev.discipline || 50}/100 · ${dev.requiredHoursPerStage || 160} training hours per stage`),
                    h('button', { type: 'button', class: 'btn g sm', style: 'margin-top:7px', onclick: () => this.editNpcDevelopment(id) }, 'Configure Advancement')
                  );
                })
              ) : null,
              isNpcNetworkTab ? linkCard(networkLinks, 'NPC SOCIAL NETWORK', 'No NPC-to-NPC or protagonist-to-NPC links have been recorded. Add a link to establish friendships, rivalries, mentorships and family connections.') : null,
              isFamilyTreeTab ? h('div', {},
                h('div', { class: 'card' }, h('div', { class: 'hdr-kicker' }, 'FAMILY TREE'), h('div', { class: 'hdr-title' }, S.family?.houseName || `${S.char?.name || 'Protagonist'}’s Family`), h('div', { class: 'm' }, 'Parent → child links are directional. Spouse and sibling links are mutual. Records are not inferred from names or narrative mentions.')),
                renderFamilyTreeBoard(S, familyLinks),
                linkCard(familyLinks, 'FAMILY RELATIONSHIPS', 'No family links recorded. Add parent-child, spouse or sibling links to build the family tree.'),
                renderDataCard('LEGACY HOUSEHOLD RECORDS', [...spouses.map(x => ({ title: x.name || 'Spouse', meta: x.title || 'Spouse / Partner' })), ...children.map(x => ({ title: x.name || 'Child', meta: x.age != null ? `Age ${x.age}` : 'Child' }))], 'No legacy spouse or child records.')
              ) : null,
              (!isNpcNetworkTab && !isFamilyTreeTab) ? dossierCards : null,
              (!isNpcNetworkTab && !isFamilyTreeTab && (activeRelTab === 'ALL' || activeRelTab === 'FAMILY' || activeRelTab === 'SPOUSES'))
                ? renderDataCard('FAMILY & KIN', familyRows, 'No spouse or child records have been added.')
                : null
            );
          } else if (mode === 'HOUSE') {
            appendNonNull(main,
              h('div', { class: 'card' }, h('div', { class: 'hdr-kicker' }, 'HOUSE / ORGANIZATION'), h('div', { class: 'hdr-title' }, S.family?.houseName || S.options?.faction || 'Unaffiliated'), h('div', { class: 'm' }, `Rank: ${S.family?.houseRank || S.options?.factionRank || 'Unranked'} · Prestige: ${S.family?.housePrestige ?? '—'}`)),
              renderDataCard('ASSETS & VENTURES', assets.map(a => ({ title: a.name || a.title || 'Asset', meta: [a.type, a.value != null ? `Value: ${a.value}` : ''].filter(Boolean).join(' · '), detail: a.description || a.notes || '' })), 'No assets or ventures recorded.'),
              renderDataCard('HOUSEHOLD', [...spouses.map(x => ({ title: x.name || 'Spouse', meta: x.role || 'Spouse' })), ...children.map(x => ({ title: x.name || 'Child', meta: 'Family member' }))], 'No household members recorded.')
            );
          } else if (mode === 'TRIBULATION') {
            appendNonNull(main,
              h('div', { class: 'card' }, h('div', { class: 'hdr-kicker' }, 'WORLD CANON & RULES'), h('div', { class: 'm', style: 'white-space:pre-wrap' }, worldRules || 'No additional world rules have been recorded.'), h('div', { class: 'm', style: 'margin-top:8px' }, `Current tension / pressure: ${c.tension ?? 0}/100`)),
              renderDataCard('ACTIVE CONDITIONS', (S.options?.conditions || []).map(x => ({ title: typeof x === 'string' ? x : x.name || 'Condition', detail: x.description || x.detail || '' })), 'No active conditions recorded.')
            );
          } else if (mode === 'CHRONICLE') {
            appendNonNull(main, uwSection(this, {
              id: 'gp-chronicle', icon: '🏅', title: gDict.archiveLabels?.categoryHeading || 'MILESTONES', open: true,
              summary: `${milestones.length} recorded`,
              body: [uwTimeline(milestoneEntries, 'No milestones recorded yet.')]
            }));
          } else if (mode === 'CONTRACTS') {
            appendNonNull(main,renderDataCard('GOALS, QUESTS & VOWS', (S.char?.contracts || S.char?.goals || S.options?.goals || []).map(x => typeof x === 'string' ? ({ title: x }) : ({ title: x.title || x.name || 'Goal', meta: x.status || '', detail: x.description || x.detail || '' })), 'No explicit goals or contracts have been recorded.'));
          } else {
            appendNonNull(main,
              uwSection(this, { id: 'gp-attrs', icon: '📊', title: 'ATTRIBUTES & RESOURCES', open: true, body: [uwStatGrid([...attrPairs, ...resPairs])] }),
              uwSection(this, { id: 'gp-gear', icon: '⚔️', title: 'EQUIPMENT & ARTS', open: true, body: [uwItemList(gearRows, 'Nothing recorded.')] }),
              milestones.length ? uwSection(this, { id: 'gp-recent-milestones', icon: '🏅', title: 'MILESTONES', body: [uwTimeline(milestoneEntries)] }) : null
            );
          }
        } else if (this.tab === 'World') {
          const sim = normalizeWorldSimulation(S);
          const events = [...sim.events].reverse();
          const visibleCampaignEvents = typeof projectCampaignEventsForViewer === 'function' ? projectCampaignEventsForViewer(S, 'character:protagonist').slice(-20).reverse() : [];
          const knownNPCs = Object.values(S.rel || {}).filter(r => r && r.name);
          const factionName = String(S.options?.faction || '').trim() || 'Unaffiliated';
          const rgsPendingEvents = Array.isArray(S.rgs?.pendingEvents) ? S.rgs.pendingEvents.length : 0;
          const rgsSocialSummary = S.rgs?.socialSimulation?.lastCycleSummary || S.rgs?.socialSimulation?.lastWorldCycleSummary || null;
          const simulationLagMinutes = Math.max(0, (Number(S.t) || 0) - (Number(sim.lastSimulatedMinute) || 0));
          const simulationLagLabel = simulationLagMinutes >= 1440
            ? `${(simulationLagMinutes / 1440).toFixed(1)} in-world days`
            : `${Math.round(simulationLagMinutes / 60)} in-world hours`;
          appendNonNull(main,
            h('div', { class: 'hdr-banner' },
              h('div', { class: 'hdr-kicker' }, 'WORLD SIMULATION'),
              h('div', { class: 'hdr-title' }, 'The World Beyond the Protagonist'),
              h('div', { class: 'hdr-sub' }, 'A persistent simulation of known characters, factions, settlements, markets and regional trade.')
            ),
            h('div', { class: 'card' },
              h('div', { class: 'row', style: 'align-items:center;margin-bottom:8px' },
                h('div', {}, h('div', { class: 'm' }, 'Simulation'), h('strong', {}, this.cfg.backgroundSim === false ? 'Paused' : 'Active')),
                h('div', {}, h('div', { class: 'm' }, 'Known NPCs'), h('strong', {}, String(knownNPCs.length))),
                h('div', {}, h('div', { class: 'm' }, 'Recorded Events'), h('strong', {}, String(sim.totalEvents)))
              ),
              h('div', { class: 'm' }, `Faction: ${factionName} · Region: ${S.char?.loc || 'Unknown'} · Last processed: ${formatClock(S, sim.lastSimulatedMinute)}`),
              h('div', { class: 'm', style: 'margin-top:5px' }, `Simulation interval: ${cl(Number(this.cfg.backgroundSimRate) || 6, 1, 24)} in-world hours · Catch-up limit: ${cl(Number(this.cfg.maxCatchupDays) || 14, 1, 90)} days`),
              h('div', { style: 'display:flex;gap:8px;flex-wrap:wrap;margin-top:10px' },
                h('button', { type: 'button', class: 'btn sm', onclick: () => { this.openSettingsPopup('gameplay'); } }, 'Simulation Settings'),
                h('button', { type: 'button', class: 'btn g sm', onclick: async () => { sim.events = []; sim.totalEvents = 0; sim.npcActivities = {}; await this.save(); this.paint(); } }, 'Clear Activity Log')
              )
            ),
            h('div', { class: 'card' },
            h('div', { class: 'card' },
              h('div', { class: 'hdr-kicker', style: 'margin-bottom:8px' }, 'SIMULATION DIAGNOSTICS'),
              h('div', { class: 'row' },
                h('div', {}, h('div', { class: 'm' }, 'Processed ticks'), h('strong', {}, String(sim.totalTicks || 0))),
                h('div', {}, h('div', { class: 'm' }, 'Pending relationship events'), h('strong', {}, String(rgsPendingEvents))),
                h('div', {}, h('div', { class: 'm' }, 'Simulation cursor lag'), h('strong', {}, simulationLagLabel))
              ),
              h('div', { class: 'm', style: 'margin-top:7px' }, `World time: ${formatClock(S, Number(S.t) || 0)} · Simulation cursor: ${formatClock(S, sim.lastSimulatedMinute)}`),
              rgsSocialSummary
                ? h('div', { class: 'm', style: 'margin-top:5px' }, `Last relationship cycle: ${Number(rgsSocialSummary.processedEvents) || 0} events · ${Number(rgsSocialSummary.reactionsCreated) || 0} reactions · ${Number(rgsSocialSummary.cycles) || 0} cycles`)
                : h('div', { class: 'm', style: 'margin-top:5px' }, 'No relationship simulation cycle summary has been recorded yet.'),
              h('div', { class: 'm', style: 'margin-top:5px' }, rgsPendingEvents
                ? 'Relationship events are queued for the next enabled social-simulation cycle. Secret and private event payloads are not displayed in this summary.'
                : 'No relationship events are waiting in the processing queue.')
            ),
              h('div', { class: 'hdr-kicker', style: 'margin:12px 0 8px' }, 'CAMPAIGN EVENT JOURNAL'),
              h('div', { class: 'm', style: 'margin-bottom:8px' }, 'Only events visible to the protagonist are listed here. Private and secret payloads are filtered before rendering.'),
              ...(visibleCampaignEvents.length ? visibleCampaignEvents.map(event => h('div', { class: 'uwe-event-row', style: 'padding:8px 0;border-bottom:1px solid var(--line)' },
                h('div', { class: 'row', style: 'align-items:center;justify-content:space-between;gap:8px' },
                  h('strong', {}, event.type || 'Campaign event'),
                  h('span', { class: 'm' }, String(event.status || 'pending').toUpperCase())
                ),
                h('div', { class: 'm', style: 'margin-top:3px' }, `${formatClock(S, event.minute)} · ${event.actorId || 'System'} · ${event.visibility} visibility`),
                h('div', { class: 'm', style: 'margin-top:3px' }, `Participants: ${(event.participantIds || []).join(', ') || 'None'} · Consequence: ${event.consequence?.type || 'Unspecified'}`),
                event.rejectionReason ? h('div', { class: 'm', style: 'margin-top:3px' }, `Rejected: ${event.rejectionReason}`) : null
              )) : [h('div', { class: 'm' }, 'No campaign events are visible to the protagonist yet.')]),
              h('div', { class: 'hdr-kicker', style: 'margin-bottom:8px' }, 'WORLD HISTORY & CAUSAL TIMELINE'),
              h('div', { class: 'm', style: 'margin-bottom:8px' }, 'Confirmed events are retained here independently of the short activity feed. Proposed or dismissed reports do not enter the chronicle. Related earlier events are linked when the simulation can identify a shared faction, settlement or location.'),
              h('div', { class: 'row', style: 'margin-bottom:8px' },
                h('div', {}, h('div', { class: 'm' }, 'Historical records'), h('strong', {}, String(sim.history.length))),
                h('div', {}, h('div', { class: 'm' }, 'Unconfirmed reports'), h('strong', {}, String(sim.events.filter(e => e.canonStatus === 'unconfirmed').length))),
                h('div', {}, h('div', { class: 'm' }, 'Confirmed events'), h('strong', {}, String(sim.history.length)))
              ),
              h('button', { type: 'button', class: 'btn sm', style: 'margin-bottom:9px', onclick: async () => {
                const title = await uiPrompt('Event title / principal actor:'); if (title === null || !title.trim()) return;
                const location = await uiPrompt('Region or location:', String(S.char?.loc || 'Unknown region')); if (location === null) return;
                const summary = await uiPrompt('Describe what happened. Keep this factual; it remains a proposal until confirmed:', ''); if (summary === null || !summary.trim()) return;
                const kindRaw = await uiPrompt('Event category (political, conflict, discovery, disaster, cultural, economic, other):', 'other'); if (kindRaw === null) return;
                const allowed = ['political','conflict','discovery','disaster','cultural','economic','other'];
                const kind = allowed.includes(kindRaw.trim().toLowerCase()) ? `player_${kindRaw.trim().toLowerCase()}` : 'player_other';
                const minute = Number(S.t) || 0;
                const proposal = { id: `player_world_${worldSimHash(`${title}|${summary}|${minute}|${sim.events.length}`).toString(36)}`, minute, clock: formatClock(S, minute), kind, actor: title.trim().slice(0,120), location: location.trim().slice(0,160), canonStatus: 'unconfirmed', causeEventIds: sim.history.slice(-3).map(x => x.id), summary: summary.trim().slice(0,1200), author: 'player' };
                sim.events.push(proposal); sim.events = sim.events.slice(-120); sim.totalEvents++;
                await this.save(); this.paint();
              } }, '＋ Draft Historical Event'),
              h('button', { type: 'button', class: 'btn g sm', style: 'margin:0 0 9px 6px', onclick: async () => {
                if (!this.getEffectiveModel('narration')) { await uiAlert('Configure an AI provider and narration model in Settings first.'); return; }
                const recentHistory = sim.history.slice(-12).map(x => ({ id: x.id, clock: x.clock, actor: x.actor, location: x.location, kind: x.kind, summary: x.summary }));
                const system = [
                  'You are an assistant for a persistent, player-authored RPG world simulation.',
                  'Generate exactly one plausible proposed off-screen historical event consistent with the supplied canon.',
                  'Do not contradict confirmed history, invent consequences that have already happened, or change campaign data.',
                  'The result is only a proposal and will require player confirmation.',
                  'Return ONLY valid JSON with keys: title, location, category, summary, relatedHistoryIds.',
                  'category must be one of political, conflict, discovery, disaster, cultural, economic, other.',
                  'summary must be 1-3 concise sentences. relatedHistoryIds must contain only IDs supplied in the history context, or be an empty array.'
                ].join(' ');
                const user = JSON.stringify({ world: S.worldConfig?.name || 'Current world', genre: S.worldConfig?.genre || '', currentRegion: S.char?.loc || 'Unknown region', currentTime: formatClock(S, Number(S.t) || 0), currentPlayerFaction: S.options?.faction || 'Unaffiliated', confirmedHistory: recentHistory, existingProposals: sim.events.filter(x => x.canonStatus === 'unconfirmed').slice(-8).map(x => ({ title: x.actor, summary: x.summary })) });
                try {
                  const result = await this.callTextModel('narration', system, [{ role: 'user', content: user }], 1200, null, { disableThinking: true });
                  if (!result?.text) throw new Error('The AI returned an empty event proposal.');
                  const raw = result.text.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '').trim();
                  const start = raw.indexOf('{'), end = raw.lastIndexOf('}');
                  if (start < 0 || end <= start) throw new Error('The AI response was not valid JSON.');
                  const data = JSON.parse(raw.slice(start, end + 1));
                  const title = String(data.title || '').trim().slice(0, 120);
                  const summary = String(data.summary || '').trim().slice(0, 1200);
                  if (!title || !summary) throw new Error('The AI proposal is missing its title or summary.');
                  const categories = ['political','conflict','discovery','disaster','cultural','economic','other'];
                  const category = categories.includes(String(data.category || '').toLowerCase()) ? String(data.category).toLowerCase() : 'other';
                  const validCauseIds = new Set(recentHistory.map(x => x.id));
                  const causeEventIds = Array.isArray(data.relatedHistoryIds) ? [...new Set(data.relatedHistoryIds.map(String).filter(id => validCauseIds.has(id)))].slice(0, 3) : [];
                  const minute = Number(S.t) || 0;
                  sim.events.push({ id: `ai_world_${worldSimHash(`${title}|${summary}|${minute}|${sim.events.length}`).toString(36)}`, minute, clock: formatClock(S, minute), kind: `ai_${category}`, actor: title, location: String(data.location || S.char?.loc || 'Unknown region').trim().slice(0,160), canonStatus: 'unconfirmed', causeEventIds, summary, author: 'ai_proposal' });
                  sim.events = sim.events.slice(-120); sim.totalEvents++;
                  await this.save(); this.paint();
                } catch (err) { await uiAlert(`Could not generate a world event: ${err.message || err}`); }
              } }, '✧ AI Event Proposal'),
              ...(sim.history.length ? [...sim.history].reverse().slice(0, 30).map(entry => h('div', { class: 'card elev', style: 'padding:9px 10px;margin-bottom:7px' },
                h('div', { style: 'display:flex;justify-content:space-between;gap:8px;align-items:center' },
                  h('strong', {}, entry.actor || 'World event'),
                  h('span', { class: 'm', style: 'font-size:11px' }, entry.clock || formatClock(S, entry.minute || 0))
                ),
                h('div', { class: 'm', style: 'margin-top:4px' }, `${String(entry.kind || 'event').replace(/^player_/, '').replace(/_/g, ' ')}${entry.location ? ` · ${entry.location}` : ''}`),
                h('div', { style: 'margin-top:4px' }, entry.summary || 'Confirmed world event.'),
                ...(entry.causeEventIds?.length ? [h('div', { class: 'm', style: 'margin-top:5px' }, `Linked earlier events: ${entry.causeEventIds.map(id => sim.history.find(x => x.id === id)?.actor || id).join(' · ')}`)] : [])
              )) : [h('div', { class: 'm' }, 'No confirmed historical events yet. Confirm a report or draft an event to begin the chronicle.')])
            ),
            h('div', { class: 'card' },
              h('div', { class: 'hdr-kicker', style: 'margin-bottom:8px' }, 'NPC GOALS & SCHEDULES'),
              h('div', { class: 'm', style: 'margin-bottom:8px' }, 'Give known characters independent priorities and daily routines. Initiative, risk tolerance, sociability, behaviour and current focus shape their off-screen choices. The social simulator may propose friendships, rivalries and alliances between known NPCs; these become part of the campaign only when confirmed in the activity log.'),
              ...(knownNPCs.length ? knownNPCs.map((rel, index) => {
                const id = Object.keys(S.rel || {}).find(k => S.rel[k] === rel) || Object.keys(S.rel || {})[index];
                const profile = sim.npcProfiles[id] || {};
                return h('div', { class: 'card elev', style: 'padding:9px 10px;margin-bottom:7px' },
                  h('div', { style: 'display:flex;justify-content:space-between;gap:8px;align-items:center' },
                    h('strong', {}, rel.name),
                    h('span', { class: 'm', style: 'font-size:11px' }, rel.role || 'Known character')
                  ),
                  h('div', { class: 'm', style: 'margin-top:4px' }, `Goal: ${profile.goal || 'No individual goal set'} · Faction: ${profile.faction || 'Unspecified'}`),
                  h('div', { class: 'm', style: 'margin-top:3px' }, `Schedule: ${profile.schedule || 'Default routine'}`),
                  h('div', { class: 'm', style: 'margin-top:3px' }, `Behaviour: ${profile.behaviour || 'balanced'} · Initiative ${profile.initiative || 50} · Risk ${profile.riskTolerance || 50} · Social ${profile.sociability || 50} · Focus: ${profile.focus || 'Flexible'}`),
                  h('button', { type: 'button', class: 'btn g sm', style: 'margin-top:7px', onclick: async () => {
                    const goal = await uiPrompt(`Independent goal for ${rel.name}:`, profile.goal || '');
                    if (goal === null) return;
                    const schedule = await uiPrompt(`Daily schedule for ${rel.name}. Use: Morning: ...; Afternoon: ...; Evening: ...; Night: ...`, profile.schedule || 'Morning: personal duties; Afternoon: work and obligations; Evening: social or family matters; Night: rest and private study');
                    if (schedule === null) return;
                    const faction = await uiPrompt(`Faction or organization for ${rel.name}:`, profile.faction || '');
                    if (faction === null) return;
                    const behaviour = await uiPrompt(`Behaviour for ${rel.name} (balanced, ambitious, cautious, social, independent):`, profile.behaviour || 'balanced');
                    if (behaviour === null) return;
                    const focus = await uiPrompt(`Current focus for ${rel.name} (optional):`, profile.focus || '');
                    if (focus === null) return;
                    const initiative = await uiPrompt(`Initiative (1-100):`, String(profile.initiative || 50));
                    if (initiative === null) return;
                    const riskTolerance = await uiPrompt(`Risk tolerance (1-100):`, String(profile.riskTolerance || 50));
                    if (riskTolerance === null) return;
                    const sociability = await uiPrompt(`Sociability (1-100):`, String(profile.sociability || 50));
                    if (sociability === null) return;
                    const validBehaviour = ['balanced','ambitious','cautious','social','independent'].includes(behaviour.trim().toLowerCase()) ? behaviour.trim().toLowerCase() : 'balanced';
                    sim.npcProfiles[id] = { ...profile, goal: goal.trim().slice(0, 240), schedule: schedule.trim().slice(0, 320), faction: faction.trim().slice(0, 100), behaviour: validBehaviour, focus: focus.trim().slice(0, 160), initiative: cl(Number(initiative) || 50, 1, 100), riskTolerance: cl(Number(riskTolerance) || 50, 1, 100), sociability: cl(Number(sociability) || 50, 1, 100) };
                    await this.save(); this.paint();
                  } }, 'Edit NPC Profile')
                );
              }) : [h('div', { class: 'm' }, 'Known NPCs will appear here as relationships are established.')])
            ),
            h('div', { class: 'card' },
              h('div', { class: 'hdr-kicker', style: 'margin-bottom:8px' }, 'FACTION DOSSIERS'),
              h('div', { class: 'm', style: 'margin-bottom:8px' }, 'Track faction priorities, membership, leadership and relations. Political developments remain proposals until confirmed.'),
              ...Object.entries(sim.factions).map(([fid, faction]) => h('div', { class: 'card elev', style: 'padding:9px 10px;margin-bottom:7px' },
                h('strong', {}, faction.name),
                h('div', { class: 'm', style: 'margin-top:3px' }, `Priority: ${faction.goal || 'Not specified'} · Stance: ${faction.stance || 'neutral'} · Relation: ${faction.relation || 0}`),
                h('div', { class: 'm', style: 'margin-top:3px' }, `Members: ${(faction.members || []).map(id => S.rel?.[id]?.name || id).join(', ') || 'None recorded'} · Leader: ${S.rel?.[faction.leaderNpcId]?.name || 'Unassigned'}`),
                h('button', { type: 'button', class: 'btn g sm', style: 'margin-top:7px', onclick: async () => {
                  const known = Object.entries(S.rel || {}).filter(([id, r]) => r && r.name && String(r.status || 'Active').toLowerCase() !== 'deceased');
                  if (!known.length) { await uiAlert('Add known NPCs before managing faction membership.'); return; }
                  const roster = (faction.members || []).map(id => S.rel?.[id]?.name || id).join(', ') || 'None';
                  const action = await uiPrompt(`Manage ${faction.name}. Current members: ${roster}.
Enter JOIN or LEAVE:`, 'JOIN');
                  if (!action) return;
                  const person = await uiPrompt(`NPC name (choose from: ${known.map(([,r]) => r.name).join(' / ')}):`);
                  if (!person) return;
                  const entry = known.find(([,r]) => r.name.toLowerCase() === person.trim().toLowerCase());
                  if (!entry) { await uiAlert('NPC name not found.'); return; }
                  const join = action.trim().toLowerCase() === 'join';
                  if (!join && action.trim().toLowerCase() !== 'leave') { await uiAlert('Enter JOIN or LEAVE.'); return; }
                  const proposal = { id: `manual_membership_${Date.now()}`, minute: Number(S.t) || 0, clock: formatClock(S, Number(S.t) || 0), kind: 'faction_membership_proposal', actor: entry[1].name, canonStatus: 'unconfirmed', consequence: { type: 'faction_membership', action: join ? 'join' : 'leave', factionId: fid, npcId: entry[0] }, summary: `${entry[1].name} ${join ? 'joining' : 'leaving'} ${faction.name} is proposed for confirmation.` };
                  sim.events.push(proposal); sim.events = sim.events.slice(-120);
                  await this.save(); this.paint();
                } }, 'Manage Membership'),
                h('button', { type: 'button', class: 'btn g sm', style: 'margin-top:7px;margin-left:5px', onclick: async () => {
                  const members = (faction.members || []).filter(id => S.rel?.[id]);
                  if (!members.length) { await uiAlert('Record faction members first.'); return; }
                  const names = members.map(id => S.rel[id].name);
                  const chosen = await uiPrompt(`Choose leader for ${faction.name}: ${names.join(' / ')}`, S.rel?.[faction.leaderNpcId]?.name || names[0]);
                  if (!chosen) return;
                  const entry = members.find(id => S.rel[id].name.toLowerCase() === chosen.trim().toLowerCase());
                  if (!entry) { await uiAlert('Choose a recorded faction member.'); return; }
                  sim.events.push({ id: `manual_leader_${Date.now()}`, minute: Number(S.t) || 0, clock: formatClock(S, Number(S.t) || 0), kind: 'faction_leadership_proposal', actor: chosen, canonStatus: 'unconfirmed', consequence: { type: 'faction_leadership', factionId: fid, npcId: entry }, summary: `${chosen} is proposed as the leader of ${faction.name}. Confirm to establish the appointment.` });
                  sim.events = sim.events.slice(-120); await this.save(); this.paint();
                } }, 'Propose Leader'),
                h('button', { type: 'button', class: 'btn g sm', style: 'margin-top:7px', onclick: async () => {
                  const goal = await uiPrompt(`Strategic priority for ${faction.name}:`, faction.goal || '');
                  if (goal === null) return;
                  const stance = await uiPrompt(`Stance toward the player's faction (e.g. allied, neutral, wary, hostile):`, faction.stance || 'neutral');
                  if (stance === null) return;
                  const relationRaw = await uiPrompt(`Relationship score for ${faction.name} (-100 to 100):`, String(faction.relation || 0));
                  if (relationRaw === null) return;
                  const relation = Number(relationRaw);
                  sim.factions[fid] = { ...faction, goal: goal.trim().slice(0, 240), stance: stance.trim().slice(0, 40), relation: Number.isFinite(relation) ? cl(Math.round(relation), -100, 100) : faction.relation };
                  await this.save(); this.paint();
                } }, 'Edit Faction')
              )),
              h('button', { type: 'button', class: 'btn sm', style: 'margin-top:6px', onclick: async () => {
                const name = await uiPrompt('Faction or organization name:');
                if (!name || !name.trim()) return;
                const clean = name.trim().slice(0, 100), fid = worldSimFactionKey(clean);
                if (!sim.factions[fid]) sim.factions[fid] = { name: clean, goal: '', stance: 'neutral', relation: 0, lastActivityMinute: 0 };
                await this.save(); this.paint();
              } }, '＋ Add Faction')
            ),
            h('div', { class: 'card' },
              h('div', { class: 'hdr-kicker', style: 'margin-bottom:8px' }, 'DIPLOMATIC RELATIONS'),
              h('div', { class: 'm', style: 'margin-bottom:8px' }, 'Track bilateral relations independently of each faction’s stance toward the player. Scores range from -100 (open hostility) to +100 (close alignment).'),
              ...(Object.values(sim.diplomacy).length ? Object.values(sim.diplomacy).map(d => h('div', { class: 'card elev', style: 'padding:8px 10px;margin-bottom:7px' },
                h('strong', {}, `${d.aName} ↔ ${d.bName}`),
                h('div', { class: 'm' }, `Relation: ${d.score} / 100 · Updated: ${formatClock(S, d.updatedMinute || 0)}`)
              )) : [h('div', { class: 'm' }, 'No bilateral relations recorded yet.')]),
              h('button', { type: 'button', class: 'btn sm', style: 'margin-top:6px', onclick: async () => {
                const factions = Object.entries(sim.factions);
                if (factions.length < 2) { await uiAlert('Add at least two factions first.'); return; }
                const names = factions.map(([, f]) => f.name);
                const aName = await uiPrompt(`First faction: ${names.join(' / ')}`, names[0]);
                if (!aName) return;
                const bName = await uiPrompt(`Second faction: ${names.join(' / ')}`, names.find(n => n !== aName) || names[1]);
                if (!bName || bName === aName) return;
                const a = factions.find(([, f]) => f.name === aName), b = factions.find(([, f]) => f.name === bName);
                if (!a || !b) { await uiAlert('Choose faction names exactly as listed.'); return; }
                const key = worldSimDiplomacyKey(a[0], b[0]);
                const old = sim.diplomacy[key] || { score: 0 };
                const raw = await uiPrompt('Bilateral relation score (-100 to 100):', String(old.score || 0));
                if (raw === null) return;
                const score = Number(raw);
                if (!Number.isFinite(score)) { await uiAlert('Enter a valid number.'); return; }
                sim.diplomacy[key] = { aId: a[0], bId: b[0], aName: a[1].name, bName: b[1].name, score: cl(Math.round(score), -100, 100), updatedMinute: Number(S.t) || 0 };
                await this.save(); this.paint();
              } }, '＋ Set Diplomatic Relation')
            ),
            h('div', { class: 'card' },
              h('div', { class: 'hdr-kicker', style: 'margin-bottom:8px' }, 'SETTLEMENTS & TERRITORY'),
              h('div', { class: 'm', style: 'margin-bottom:8px' }, 'Record settlements, ownership and territorial claims. Prosperity and security are tracked separately; ownership proposals require confirmation.'),
              ...(Object.values(sim.settlements).length ? Object.values(sim.settlements).map(settlement => h('div', { class: 'card elev', style: 'padding:9px 10px;margin-bottom:7px' },
                h('strong', {}, settlement.name),
                h('div', { class: 'm', style: 'margin-top:3px' }, `${settlement.region} · Owner: ${sim.factions[settlement.ownerFactionId]?.name || 'Independent'} · Population: ${settlement.population.toLocaleString()}`),
                h('div', { class: 'm' }, `Prosperity: ${settlement.prosperity}/100 · Security: ${settlement.security}/100 · Treasury: ${Math.round(settlement.economy?.treasury || 0).toLocaleString()}`),
                h('div', { class: 'm' }, `Markets: ${Object.keys(settlement.economy?.resources || {}).length} resources · Infrastructure: ${settlement.economy?.infrastructure || 0}/100`),
                ...(Object.entries(settlement.economy?.resources || {}).length ? Object.entries(settlement.economy.resources).map(([rid, stock]) => h('div', { class: 'm' }, `${(S.worldConfig?.resources || []).find(r => r.id === rid)?.name || rid}: ${stock.stock.toFixed(1)} stock · ${stock.productionPerDay}/day produced · ${stock.consumptionPerDay}/day consumed · price ${stock.price.toFixed(2)}`)) : [h('div', { class: 'm' }, 'No market resources configured.')]),
                h('button', { type: 'button', class: 'btn g sm', style: 'margin-top:6px', onclick: async () => {
                  const name = await uiPrompt('Settlement name:', settlement.name); if (name === null) return;
                  const region = await uiPrompt('Region:', settlement.region); if (region === null) return;
                  const ownerChoices = ['Independent', ...Object.values(sim.factions).map(f => f.name)];
                  const ownerName = await uiPrompt(`Owner faction (choose exact name): ${ownerChoices.join(' / ')}`, sim.factions[settlement.ownerFactionId]?.name || 'Independent'); if (ownerName === null) return;
                  const owner = ownerName === 'Independent' ? '' : (Object.entries(sim.factions).find(([, f]) => f.name === ownerName)?.[0] || null);
                  if (owner === null) { await uiAlert('Unknown faction name.'); return; }
                  const populationRaw = await uiPrompt('Population:', String(settlement.population)); if (populationRaw === null) return;
                  const prosperityRaw = await uiPrompt('Prosperity (0–100):', String(settlement.prosperity)); if (prosperityRaw === null) return;
                  const securityRaw = await uiPrompt('Security (0–100):', String(settlement.security)); if (securityRaw === null) return;
                  const population = Number(populationRaw), prosperity = Number(prosperityRaw), security = Number(securityRaw);
                  if (![population, prosperity, security].every(Number.isFinite) || population < 0) { await uiAlert('Enter valid numeric values.'); return; }
                  settlement.name = name.trim().slice(0, 100) || settlement.name; settlement.region = region.trim().slice(0, 120) || settlement.region;
                  settlement.ownerFactionId = owner; settlement.population = cl(Math.floor(population), 0, 1000000000000);
                  settlement.prosperity = cl(Math.round(prosperity), 0, 100); settlement.security = cl(Math.round(security), 0, 100); settlement.updatedMinute = Number(S.t) || 0;
                  await this.save(); this.paint();
                } }, 'Edit Settlement'),
                h('button', { type: 'button', class: 'btn g sm', style: 'margin:6px 0 0 5px', onclick: async () => {
                  const eco = settlement.economy;
                  const treasuryRaw = await uiPrompt('Settlement treasury (can be negative):', String(eco.treasury || 0)); if (treasuryRaw === null) return;
                  const infrastructureRaw = await uiPrompt('Infrastructure level (0–100):', String(eco.infrastructure || 0)); if (infrastructureRaw === null) return;
                  const treasury = Number(treasuryRaw), infrastructure = Number(infrastructureRaw);
                  if (!Number.isFinite(treasury) || !Number.isFinite(infrastructure)) { await uiAlert('Enter valid numeric values.'); return; }
                  eco.treasury = cl(treasury, -1000000000000, 1000000000000); eco.infrastructure = cl(Math.round(infrastructure), 0, 100);
                  await this.save(); this.paint();
                } }, 'Economy'),
                h('button', { type: 'button', class: 'btn g sm', style: 'margin:6px 0 0 5px', onclick: async () => {
                  const defs = Array.isArray(S.worldConfig?.resources) ? S.worldConfig.resources : [];
                  const available = defs.map(r => `${r.id} (${r.name})`).join(' / ');
                  const resourceId = await uiPrompt(`Resource ID to add/edit. Available: ${available || 'No world resources defined; enter a custom ID.'}`);
                  if (!resourceId) return;
                  const rid = resourceId.trim();
                  const old = settlement.economy.resources[rid] || { stock: 0, productionPerDay: 0, consumptionPerDay: 0, basePrice: 1, price: 1 };
                  const stockRaw = await uiPrompt('Current stock:', String(old.stock)); if (stockRaw === null) return;
                  const productionRaw = await uiPrompt('Production per day:', String(old.productionPerDay)); if (productionRaw === null) return;
                  const consumptionRaw = await uiPrompt('Consumption per day:', String(old.consumptionPerDay)); if (consumptionRaw === null) return;
                  const priceRaw = await uiPrompt('Base unit price:', String(old.basePrice)); if (priceRaw === null) return;
                  const vals = [stockRaw, productionRaw, consumptionRaw, priceRaw].map(Number);
                  if (!vals.every(Number.isFinite) || vals.some(v => v < 0) || vals[3] <= 0) { await uiAlert('Enter non-negative values and a base price greater than zero.'); return; }
                  settlement.economy.resources[rid] = { stock: cl(vals[0], 0, 1000000000000), productionPerDay: cl(vals[1], 0, 1000000000), consumptionPerDay: cl(vals[2], 0, 1000000000), basePrice: cl(vals[3], 0.001, 1000000000), price: cl(vals[3], 0.001, 1000000000) };
                  await this.save(); this.paint();
                } }, 'Configure Market'),
                h('button', { type: 'button', class: 'btn g sm', style: 'margin:6px 0 0 5px', onclick: async () => {
                  const all = Object.values(sim.settlements);
                  if (all.length < 2) { await uiAlert('Add at least two settlements first.'); return; }
                  const labels = all.map(x => `${x.id} (${x.name})`);
                  const fromRaw = await uiPrompt(`Source settlement ID: ${labels.join(' / ')}`, settlement.id); if (!fromRaw) return;
                  const toRaw = await uiPrompt(`Destination settlement ID: ${labels.filter(x => !x.startsWith(`${fromRaw} `)).join(' / ')}`); if (!toRaw) return;
                  const from = sim.settlements[fromRaw.trim()], to = sim.settlements[toRaw.trim()];
                  if (!from || !to || from === to) { await uiAlert('Choose two different settlement IDs from the list.'); return; }
                  const resourceId = await uiPrompt('Resource ID to transport:'); if (!resourceId) return;
                  if (!from.economy.resources[resourceId.trim()] || !to.economy.resources[resourceId.trim()]) { await uiAlert('Configure this resource in both settlements first.'); return; }
                  const quantity = Number(await uiPrompt('Quantity transported per day:', '1'));
                  if (!Number.isFinite(quantity) || quantity <= 0) { await uiAlert('Enter a quantity greater than zero.'); return; }
                  sim.tradeRoutes.push({ id: `route_${worldSimHash(`${from.id}|${to.id}|${resourceId}|${Date.now()}`).toString(36)}`, name: `${from.name} → ${to.name}`, fromId: from.id, toId: to.id, resourceId: resourceId.trim(), quantityPerDay: cl(quantity, 0, 1000000000), active: true, lastTradeMinute: Number(S.t) || 0 });
                  await this.save(); this.paint();
                } }, '＋ Trade Route'),
                h('button', { type: 'button', class: 'btn g sm', style: 'margin:6px 0 0 5px', onclick: async () => { if (!await uiConfirm(`Remove ${settlement.name} from the settlement register?`)) return; delete sim.settlements[settlement.id]; sim.tradeRoutes = sim.tradeRoutes.filter(r => r.fromId !== settlement.id && r.toId !== settlement.id); await this.save(); this.paint(); } }, 'Remove')
              )) : [h('div', { class: 'm' }, 'No settlements registered yet.')]),
              h('button', { type: 'button', class: 'btn sm', style: 'margin-top:6px', onclick: async () => {
                const name = await uiPrompt('Settlement name:'); if (!name || !name.trim()) return;
                const region = await uiPrompt('Region:', S.char?.loc || 'Unknown region'); if (region === null) return;
                const id = `settlement_${worldSimHash(`${name.trim()}|${Date.now()}`).toString(36)}`;
                sim.settlements[id] = { id, name: name.trim().slice(0, 100), region: region.trim().slice(0, 120), ownerFactionId: '', population: 0, prosperity: 50, security: 50, updatedMinute: Number(S.t) || 0, economy: { treasury: 0, infrastructure: 0, resources: {}, lastEconomyMinute: Number(S.t) || 0 } };
                await this.save(); this.paint();
              } }, '＋ Add Settlement')
            ),
            h('div', { class: 'card' },
              h('div', { class: 'hdr-kicker', style: 'margin-bottom:8px' }, 'TRADE NETWORK'),
              h('div', { class: 'm', style: 'margin-bottom:8px' }, 'Active routes move configured resources automatically during background simulation. Source stock and destination stock are updated; settlement treasuries are debited/credited using the current average local price.'),
              ...(sim.tradeRoutes.length ? sim.tradeRoutes.map(route => h('div', { class: 'card elev', style: 'padding:8px 10px;margin-bottom:7px' },
                h('strong', {}, route.name),
                h('div', { class: 'm' }, `${sim.settlements[route.fromId]?.name || 'Missing source'} → ${sim.settlements[route.toId]?.name || 'Missing destination'} · ${route.resourceId} · ${route.quantityPerDay}/day · ${route.active ? 'Active' : 'Paused'}`),
                h('button', { type: 'button', class: 'btn g sm', style: 'margin-top:5px', onclick: async () => { route.active = !route.active; await this.save(); this.paint(); } }, route.active ? 'Pause' : 'Resume'),
                h('button', { type: 'button', class: 'btn g sm', style: 'margin:5px 0 0 5px', onclick: async () => { if (!await uiConfirm(`Remove ${route.name}?`)) return; sim.tradeRoutes = sim.tradeRoutes.filter(x => x.id !== route.id); await this.save(); this.paint(); } }, 'Remove')
              )) : [h('div', { class: 'm' }, 'No trade routes configured. Configure the same resource in two settlements, then add a route.')])
            ),
            h('div', { class: 'card' },
              h('div', { class: 'hdr-kicker', style: 'margin-bottom:8px' }, 'RECENT OFF-SCREEN ACTIVITY')
            )
          );
          const activityCard = main.lastChild;
          activityCard.append(...(events.length ? events.map(e => h('div', { class: 'card elev', style: 'padding:9px 10px;margin-bottom:7px' },
            h('div', { style: 'display:flex;justify-content:space-between;gap:8px;align-items:center' },
              h('strong', {}, e.actor || (e.kind === 'npc_activity' ? 'Known character' : 'World activity')),
              h('span', { class: 'm', style: 'font-size:11px' }, e.clock || formatClock(S, e.minute || 0))
            ),
            h('div', { class: 'm', style: 'margin-top:4px' }, e.summary || 'Activity recorded.'),
            ...(e.causeEventIds?.length ? [h('div', { class: 'm', style: 'margin-top:4px' }, `Possible context: ${e.causeEventIds.map(id => sim.history.find(x => x.id === id)?.actor || 'Earlier event').join(' · ')}`)] : []),
            e.canonStatus === 'unconfirmed' ? h('div', { style: 'display:flex;gap:6px;margin-top:7px' },
              h('button', { type: 'button', class: 'btn g sm', onclick: async () => {
                const campaignEventId = 'world:' + String(e.id || '').slice(0, 160);
                const campaignCauseEventIds = Array.isArray(e.causeEventIds) ? e.causeEventIds.filter(id => (S.campaignEvents?.history || []).some(item => item.id === id && item.status === 'applied')) : [];
                const queued = queueCampaignEvent(S, {
                  id: campaignEventId, type: 'world_sim.confirmed', minute: e.minute,
                  actorId: e.actorId || '', participantIds: Array.isArray(e.participantIds) ? e.participantIds : [],
                  visibility: 'public', causeEventIds: campaignCauseEventIds,
                  consequence: { type: 'world_sim', payload: e.consequence && typeof e.consequence === 'object' ? e.consequence : {} }
                });
                const processed = queued.ok ? processCampaignEvent(S, campaignEventId) : queued;
                const updatedSim = normalizeWorldSimulation(S);
                const savedEvent = updatedSim.events.find(item => item.id === e.id) || e;
                const retryable = ['handler_error','invalid_cause_event','invalid_event_shape','missing_stable_event_id','event_not_due','pending_event_limit_reached'].includes(processed.reason);
                savedEvent.canonStatus = retryable ? 'unconfirmed' : 'confirmed';
                savedEvent.confirmedAt = retryable ? null : (Number(S.t) || savedEvent.minute || 0);
                const consequenceOutcome = processed.result || processed.event?.outcome || {};
                savedEvent.consequenceApplied = !!processed.ok && consequenceOutcome.applied !== false && !!savedEvent.consequence?.type;
                savedEvent.consequenceError = String(consequenceOutcome.consequenceError || (processed.ok ? '' : (processed.reason || 'event_rejected')));
                savedEvent.campaignEventId = campaignEventId; savedEvent.campaignCauseEventIds = campaignCauseEventIds;
                recordWorldChronicle(updatedSim, savedEvent); await this.save(); this.paint();
              } }, 'Confirm as Canon'),
              h('button', { type: 'button', class: 'btn g sm', onclick: async () => { e.canonStatus = 'dismissed'; await this.save(); this.paint(); } }, 'Dismiss')
            ) : e.canonStatus === 'confirmed' ? h('div', { class: 'm', style: 'margin-top:6px' }, 'Confirmed as campaign canon') : null
          )) : [h('div', { class: 'm' }, 'No off-screen activity has been recorded yet. Advance in-world time through play to let the simulation run.') ]));
        } else if (this.tab === 'Atlas') {
          if (!S.atlas || typeof S.atlas !== 'object') S.atlas = { places: {}, routes: [], currentPlaceId: '' };
          if (!S.atlas.places || typeof S.atlas.places !== 'object') S.atlas.places = {};
          if (!Array.isArray(S.atlas.routes)) S.atlas.routes = [];
          const places = Object.values(S.atlas.places);
          const atlasTabs = Array.isArray(gDict.atlasTabs) ? gDict.atlasTabs : [];
          if (!atlasTabs.some(t => t.id === this.atlasMode)) this.atlasMode = atlasTabs[0]?.id || 'CHART';
          const mode = this.atlasMode;
          const selectedPlace = places.find(p => p.id === this.atlasSelectedPlaceId) || places.find(p => p.id === S.atlas.currentPlaceId) || places[0] || null;
          const placeById = id => S.atlas.places[id] || null;
          const placeLabel = id => placeById(id)?.name || 'Unknown place';
          appendNonNull(main,
            h('div', { class: 'hdr-banner' },
              h('div', { class: 'hdr-kicker' }, 'ATLAS · MAP · GEOGRAPHY'),
              h('div', { class: 'hdr-title' }, gDict.atlasTitle),
              h('div', { class: 'hdr-sub' }, gDict.atlasSub)
            ),
            renderSubtabStrip(atlasTabs, mode, id => { this.atlasMode = id; return this.paint(); }, 'atlas')
          );

          if (mode === 'CHART') {
            appendNonNull(main,
              h('div', { class: 'card' },
                h('div', { class: 'hdr-kicker' }, 'ATLAS OVERVIEW'),
                h('div', { class: 'row' },
                  ...[['Mapped places', places.length], ['Travel routes', S.atlas.routes.length], ['Regions', new Set(places.map(p => p.region || 'Unspecified region')).size], ['Controllers', new Set(places.map(p => p.controller || 'Unclaimed')).size]].map(([label, value]) => h('div', { class: 'card elev', style: 'margin:0;padding:9px 10px' }, h('div', { class: 'm' }, label), h('strong', {}, String(value))))
                ),
                h('div', { class: 'm', style: 'margin-top:8px' }, `Current location: ${S.char?.loc || 'Unknown'} · Select Map View to inspect the schematic map, or Geography to browse regions and terrain.`)
              ),
              renderDataCard('RECENTLY MAPPED LOCATIONS', places.slice().reverse().slice(0, 12).map(p => ({ title: p.name, meta: `${p.region || 'Unknown region'} · ${p.kind || 'Landmark'} · ${p.controller || 'Unclaimed'}`, detail: p.desc || '' })), 'No locations have been mapped yet.')
            );
          } else if (mode === 'MAP') {
            // interactive pan / zoom / nested map (src/ui/atlas-map.js)
            const mapEl = renderAtlasMap(this, S, {});
            appendNonNull(main, mapEl, renderAtlasSelectedCard(this, S, S.atlas.places[this.atlasSelectedPlaceId] || selectedPlace));
          } else if (mode === 'GEOGRAPHY') {
            const regions = {};
            for (const place of places) {
              const key = String(place.region || 'Unspecified region');
              (regions[key] ||= []).push(place);
            }
            const regionRows = Object.entries(regions).sort((a,b) => a[0].localeCompare(b[0])).map(([region, list]) => ({
              title: region,
              meta: `${list.length} mapped location${list.length === 1 ? '' : 's'} · ${[...new Set(list.map(p => p.kind || 'Landmark'))].join(', ')}`,
              detail: list.map(p => `${p.name} (${p.danger || 'Unknown danger'} danger)`).join(' · ')
            }));
            appendNonNull(main,
              renderDataCard('REGIONS & GEOGRAPHY', regionRows, 'No geographical regions have been recorded yet.'),
              renderDataCard('TERRAIN / LOCATION TYPES', Object.entries(places.reduce((acc,p) => { const k = p.kind || 'Landmark'; acc[k] = (acc[k] || 0) + 1; return acc; }, {})).map(([kind,count]) => ({ title: kind, meta: `${count} mapped location${count === 1 ? '' : 's'}` })), 'No terrain or location types have been recorded.'),
              renderDataCard('GEOGRAPHIC HIERARCHY', places.filter(p => p.parentId).map(p => ({ title: p.name, meta: `Within: ${placeLabel(p.parentId)}`, detail: p.region || '' })), 'No parent-region or nested-location relationships have been recorded.')
            );
          } else if (mode === 'ROUTES') {
            const fromSel = h('select', {}, ...places.map(p => h('option', { value: p.id }, p.name)));
            const toSel = h('select', {}, ...places.map(p => h('option', { value: p.id }, p.name)));
            if (places.length > 1) toSel.selectedIndex = 1;
            const addRoute = async () => {
              const from = fromSel.value, to = toSel.value;
              if (!from || !to || from === to) { notify('Choose two different locations.'); return; }
              const exists = S.atlas.routes.some(r => (r.from === from && r.to === to) || (r.from === to && r.to === from));
              if (!exists) S.atlas.routes.push({ from, to, kind: 'Route', notes: '' });
              await this.save(); this.paint();
            };
            appendNonNull(main,
              h('div', { class: 'card' },
                h('div', { class: 'hdr-kicker', style: 'margin-bottom:8px' }, 'ADD TRAVEL ROUTE'),
                places.length >= 2 ? h('div', { class: 'row' }, h('div', {}, h('label', {}, 'From'), fromSel), h('div', {}, h('label', {}, 'To'), toSel)) : h('div', { class: 'm' }, 'Map at least two locations before creating a route.'),
                h('button', { type: 'button', class: 'btn sm', disabled: places.length < 2, style: 'margin-top:8px', onclick: addRoute }, '+ Connect Locations')
              ),
              renderDataCard('TRAVEL ROUTES', S.atlas.routes.map((r, i) => ({ title: `${placeLabel(r.from)} ↔ ${placeLabel(r.to)}`, meta: r.kind || 'Route', detail: r.notes || '' })), 'No travel routes have been recorded yet.')
            );
          } else if (mode === 'DOMAINS') {
            const groups = {};
            for (const place of places) {
              const owner = String(place.controller || 'Unclaimed');
              (groups[owner] ||= []).push(place);
            }
            appendNonNull(main,renderDataCard('TERRITORIAL CONTROL & DOMAINS', Object.entries(groups).sort((a,b) => a[0].localeCompare(b[0])).map(([owner, list]) => ({ title: owner, meta: `${list.length} controlled location${list.length === 1 ? '' : 's'}`, detail: list.map(p => `${p.name} [${p.region || 'Unknown region'}]`).join(' · ') })), 'No territories or controllers have been recorded yet.'));
          } else if (mode === 'LOG_PLACE') {
            const nameIn = h('input', { type: 'text', maxlength: '120', placeholder: 'Location name' });
            const regionIn = h('input', { type: 'text', maxlength: '120', placeholder: 'Region / continent / sector' });
            const kindIn = h('input', { type: 'text', maxlength: '80', placeholder: 'City, mountain, dungeon, planet, ward...' });
            const controllerIn = h('input', { type: 'text', maxlength: '120', placeholder: 'Faction, organization, ruler, or Unclaimed' });
            const dangerSel = h('select', {}, ...['Safe','Low','Moderate','High','Extreme','Unknown'].map(x => h('option', { value: x }, x)));
            const descIn = h('textarea', { rows: '4', placeholder: 'Description, geography, notable features, climate, borders, or other details...' });
            const parentSel = h('select', {}, h('option', { value: '' }, 'No parent location'), ...places.map(p => h('option', { value: p.id }, p.name)));
            appendNonNull(main,h('div', { class: 'card' },
              h('div', { class: 'hdr-kicker', style: 'margin-bottom:8px' }, 'REGISTER A LOCATION'),
              h('label', {}, 'Name'), nameIn,
              h('div', { class: 'row' }, h('div', {}, h('label', {}, 'Region'), regionIn), h('div', {}, h('label', {}, 'Location type'), kindIn)),
              h('div', { class: 'row' }, h('div', {}, h('label', {}, 'Controller'), controllerIn), h('div', {}, h('label', {}, 'Danger level'), dangerSel)),
              h('label', {}, 'Parent location / geographical container'), parentSel,
              h('label', {}, 'Description & geographical notes'), descIn,
              h('button', { type: 'button', class: 'btn sm', style: 'margin-top:8px', onclick: async () => {
                const name = nameIn.value.trim();
                if (!name) { notify('Enter a location name.'); nameIn.focus(); return; }
                const place = registerAtlasPlace(S, { name, region: regionIn.value.trim() || 'Unspecified region', kind: kindIn.value.trim() || 'Landmark', controller: controllerIn.value.trim() || 'Unclaimed', danger: dangerSel.value, parentId: parentSel.value, desc: descIn.value.trim(), visited: false });
                if (place) { this.atlasSelectedPlaceId = place.id; await this.save(); this.atlasMode = 'CHART'; this.paint(); notify('Location added to Atlas.'); }
              } }, '＋ Add to Atlas')
            ));
          } else {
            appendNonNull(main,renderDataCard('ATLAS RECORDS', places.map(p => ({ title: p.name, meta: `${p.region || 'Unknown region'} · ${p.kind || 'Landmark'} · ${p.controller || 'Unclaimed'}`, detail: p.desc || '' })), 'No atlas records available.'));
          }
        } else if (this.tab === 'Codex') {
          const tabs = gDict.codexTabs || [];
          if (!tabs.some(t => t.id === this.codexMode)) this.codexMode = tabs[0]?.id || 'LIBRARY';
          const mode = this.codexMode;
          const rels = Object.values(S.rel || {});
          const entityRows = (ents || []).map(e => ({ title: e.name || e.id, meta: e.type || 'Entity', detail: e.description || e.notes || '' }));
          const itemRows = (S.inventory?.items || []).map(i => ({ title: i.name || 'Item', meta: `Quantity: ${i.qty || 1}`, detail: i.description || i.desc || '' }));
          const artRows = (S.inventory?.techniques || []).map(t => ({ title: t.name || 'Art', meta: `Mastery: ${t.mastery || 1}`, detail: t.description || t.desc || '' }));
          const placeRows = Object.values(S.atlas?.places || {}).map(p => ({ title: p.name, meta: `${p.region || 'Unknown region'} · Danger: ${p.danger ?? '—'}`, detail: p.desc || '' }));
          const sim = normalizeWorldSimulation(S);
          const factionRows = Object.values(sim.factions || {}).map(f => ({ title: f.name, meta: `${f.stance || 'neutral'} · Relation: ${f.relation ?? 0}`, detail: f.goal || '' }));
          const loreRows = (S.lorebook || []).map(l => ({ title: l.title, meta: l.enabled === false ? 'Disabled' : 'Lore entry', detail: l.content || '' }));
          const recents = (sim.events || []).slice().reverse().map(e => ({ title: e.actor || 'World event', meta: `${e.clock || ''} · ${e.canonStatus || 'recorded'}`, detail: e.summary || '' }));
          appendNonNull(main,
            h('div', { class: 'hdr-banner' }, h('div', { class: 'hdr-kicker' }, 'CODEX & KNOWLEDGE'), h('div', { class: 'hdr-title' }, gDict.codexTitle), h('div', { class: 'hdr-sub' }, gDict.codexSub)),
            renderSubtabStrip(tabs, mode, id => { this.codexMode = id; return this.paint(); }, 'codex')
          );
          const idx = Math.max(0, tabs.findIndex(t => t.id === mode));
          if (mode === 'GALLERY' || mode === 'COMPANIONS' || mode === 'OATHS') {
            appendNonNull(main,renderDataCard(tabs[idx]?.label || 'BONDS & KIN', [
              ...rels.map(r => ({ title: `${r.name} (${r.role || 'Known character'})`, meta: `Affection: ${r.affection ?? '—'} · Trust: ${r.trust ?? '—'}`, detail: r.notes || '' })),
              ...(S.family?.spouses || []).map(x => ({ title: x.name || 'Spouse', meta: x.role || 'Spouse' })),
              ...(S.family?.children || []).map(x => ({ title: x.name || 'Child', meta: 'Family member' }))
            ], 'No bonds or family records discovered yet.'));
          // S12: Hidden Household Ties — unrevealed family links with a Reveal toggle
          const hiddenLinks = (S.socialLinks || []).filter(x => x.revealed === false && (x.type === 'parent_child' || x.type === 'spouse' || x.type === 'sibling'));
          if (hiddenLinks.length) {
            appendNonNull(main, h('div', { class: 'card elev', style: 'margin-top:10px' },
              h('div', { class: 'hdr-kicker', style: 'margin-bottom:6px' }, 'HIDDEN HOUSEHOLD TIES'),
              h('div', { class: 'm', style: 'margin-bottom:6px' }, 'These family connections are on record but not yet revealed to the player. Tap Reveal to bring them into the open.'),
              ...hiddenLinks.map(link => h('div', { class: 'card elev', style: 'padding:8px 10px;margin-bottom:6px' },
                h('div', { style: 'display:flex;justify-content:space-between;gap:8px;align-items:center' },
                  h('strong', {}, `${socialParticipantName(S, link.fromId)} — ${link.type.replace('_', ' ')} — ${socialParticipantName(S, link.toId)}`),
                  h('button', { type: 'button', class: 'btn g sm', onclick: async () => {
                    link.revealed = true; link.updatedClock = formatClock(S, Number(S.t) || 0); await this.save(); this.paint();
                  } }, 'Reveal')
                ),
                link.notes ? h('div', { class: 'm', style: 'margin-top:4px' }, link.notes) : null,
                h('div', { class: 'm', style: 'margin-top:4px;font-size:11px' }, `Recorded: ${link.since || formatClock(S, 0)}`)
              ))
            ));
          }
          } else if (mode === 'LEDGER' || mode === 'TREASURES' || mode === 'ARTIFACTS' || mode === 'RELICS' || mode === 'HARDWARE' || mode === 'SALVAGE' || mode === 'WEAPONS' || mode === 'BLADES' || mode === 'ARMS' || mode === 'GRIMOIRES' || mode === 'CHARMS' || mode === 'MANUALS' || mode === 'TECHNIQUES' || mode === 'PILLS_ORES' || mode === 'ANCIENT_RELICS') {
            appendNonNull(main, uwSection(this, {
              id: 'cx-items', icon: '⚔️', title: tabs[idx]?.label || 'ITEMS & ARTS', open: true,
              summary: `${itemRows.length + artRows.length} entries`,
              body: [uwItemList([...itemRows, ...artRows], 'No items, equipment or arts recorded yet.')]
            }));
          } else if (mode === 'LOCATIONS' || mode === 'PLACES' || mode === 'FIEFS' || mode === 'ROADS' || mode === 'GATES' || mode === 'FLOORS' || mode === 'SECTORS' || mode === 'ZONES' || mode === 'FRONTS' || mode === 'WARDS') {
            appendNonNull(main,renderDataCard(tabs[idx]?.label || 'PLACES', placeRows, 'No places have been mapped yet.'));
          } else if (mode === 'FACTIONS' || mode === 'SECTS' || mode === 'GUILDS' || mode === 'HOUSES' || mode === 'CLANS' || mode === 'SYNDICATES' || mode === 'CABALS' || mode === 'ORDERS') {
            appendNonNull(main,renderDataCard(tabs[idx]?.label || 'FACTIONS', factionRows, 'No factions or organizations have been registered yet.'));
          } else if (mode === 'RUMORS' || mode === 'LORE' || mode === 'FABLES_BOOK' || mode === 'DATA_LOGS' || mode === 'INTEL' || mode === 'ROYAL_DECREES' || mode === 'CHRONICLES_BOOK') {
            appendNonNull(main,renderDataCard(tabs[idx]?.label || 'SECRETS & LORE', [...loreRows, ...recents], 'No lore entries or world reports recorded yet.'));
          } else if (mode === 'LIBRARY' || mode === 'SCROLLS' || mode === 'HUNTERS' || mode === 'CLIMBERS' || mode === 'NOBLES' || mode === 'DOSSIERS' || mode === 'SWORDSMEN' || mode === 'HEROES' || mode === 'SURVIVORS' || mode === 'FIGURES' || mode === 'CONTACTS') {
            appendNonNull(main,renderDataCard(tabs[idx]?.label || 'ENTITY LIBRARY', [...entityRows, ...rels.map(r => ({ title: r.name, meta: r.role || 'Known character', detail: r.notes || '' }))], 'No entities have been discovered yet.'));
          } else {
            const groups = [entityRows, [...itemRows, ...artRows], factionRows, placeRows, loreRows];
            appendNonNull(main,renderDataCard(tabs[idx]?.label || 'CODEX RECORDS', groups[idx % groups.length], 'No records in this category yet.'));
          }
          const activeCategory = codexKindFor(tabs[idx], idx);
          appendNonNull(main,renderCodexRecordPanel(activeCategory, codexRecords, tabs[idx]?.label || activeCategory));
        } else {
          const tabs = gDict.archiveTabs || [];
          if (!tabs.some(t => t.id === this.archiveMode)) this.archiveMode = tabs[0]?.id || 'TIMELINE';
          const mode = this.archiveMode;
          const milestones = S.char?.milestones || [];
          const places = Object.values(S.atlas?.places || {});
          const rels = Object.values(S.rel || {});
          const recaps = S.recaps || [];
          const turnRows = turns.map(t => ({ title: `Turn ${t.id}${t.clock ? ` · ${t.clock}` : ''}`, meta: t.input || '', detail: t.text || '' }));
          appendNonNull(main,
            h('div', { class: 'hdr-banner' }, h('div', { class: 'hdr-kicker' }, 'CHRONICLE & ARCHIVE'), h('div', { class: 'hdr-title' }, gDict.archiveTitle), h('div', { class: 'hdr-sub' }, gDict.archiveSub)),
            renderSubtabStrip(tabs, mode, id => { this.archiveMode = id; return this.paint(); }, 'archive')
          );
          if (mode === 'TIMELINE' || mode === 'HEAVENLY LOG' || mode === 'RAID LOG' || mode === 'FLOOR LOG' || mode === 'EPISODES' || mode === 'ANNALS' || mode === 'OP LOG' || mode === 'BALLADS' || mode === 'SURVIVAL LOG' || mode === 'ASH LOG' || mode === 'NIGHT LOG') {
            appendNonNull(main,renderDataCard(tabs.find(t => t.id === mode)?.label || 'TIMELINE', turnRows.slice().reverse(), 'No story turns have been recorded yet.'));
          } else if (mode === 'CATEGORIES' || mode === 'BREAKTHROUGHS' || mode === 'RANK UPS' || mode === 'FABLES' || mode === 'FATE LOG' || mode === 'DEEDS' || mode === 'MILESTONES') {
            appendNonNull(main, uwSection(this, {
              id: 'ar-milestones', icon: '🏅', title: gDict.archiveLabels?.categoryHeading || 'MILESTONES', open: true,
              summary: `${milestones.length} recorded`,
              body: [uwTimeline(milestones.slice().reverse().map(m => ({ title: m.title || 'Milestone', meta: m.clock || '', detail: m.detail || '' })), 'No milestones have been recorded yet.')]
            }));
          } else if (mode === 'PLACES') {
            appendNonNull(main,renderDataCard(tabs.find(t => t.id === mode)?.label || 'ATLAS LOG', places.map(p => ({ title: p.name, meta: `${p.region || 'Unknown region'} · Danger: ${p.danger ?? '—'}`, detail: p.desc || '' })), 'No places have been mapped yet.'));
          } else if (mode === 'CHRONICLE_STATS') {
            const sim = normalizeWorldSimulation(S);
            appendNonNull(main, uwSection(this, {
              id: 'ar-stats', icon: '📈', title: tabs.find(t => t.id === mode)?.label || 'WORLD RECORD', open: true,
              body: [
                uwStatGrid([
                  ['Turns', turns.length], ['Milestones', milestones.length], ['Known NPCs', rels.length],
                  ['Mapped Places', places.length], ['World Events', sim.totalEvents || 0], ['Recaps', recaps.length]
                ]),
                h('div', { class: 'm', style: 'margin-top:8px' }, `Current in-world time: ${formatClock(S, S.t || 0)} · Current location: ${S.char?.loc || 'Unknown'}`)
              ]
            }));
          } else if (mode === 'BONDS_LOG') {
            appendNonNull(main,renderDataCard(tabs.find(t => t.id === mode)?.label || 'BOND LEDGER', rels.map(r => ({ title: `${r.name} (${r.role || 'Known character'})`, meta: `Affection: ${r.affection ?? '—'} · Trust: ${r.trust ?? '—'} · ${r.stance || ''}`, detail: r.notes || '' })), 'No relationship records yet.'));
          } else if (mode === 'MEMORY_RECAPS') {
            appendNonNull(main,renderDataCard(tabs.find(t => t.id === mode)?.label || 'MEMORY & RECAPS', recaps.map(r => ({ title: `Turns ${r.fromTurn ?? '?'}–${r.toTurn ?? '?'}`, meta: `${r.clock || ''} · ${r.model || 'Recap'}`, detail: r.text || '' })), 'No recaps have been generated yet.'));
          } else {
            appendNonNull(main,renderDataCard(tabs.find(t => t.id === mode)?.label || 'ARCHIVE', turnRows.slice().reverse(), 'No records available in this archive section yet.'));
          }
        }

        root.append(main);

        const navOrder = ['Story', 'Status', 'Atlas', 'World', 'Codex', 'Archive'];
        const nav = h('nav', { class: 'bottom-nav' },
          ...navOrder.map(key => {
            const active = this.tab === key;
            return h('button', {
              class: 'nav-item' + (active ? ' active' : ''),
              onclick: () => { this.tab = key; this.paint(); }
            },
              h('span', { style: 'font-size:17px' }, gDict.navIcons[key] || (key === 'World' ? '🌐' : '•')),
              h('span', {}, gDict.navLabels[key] || key)
            );
          })
        );
        root.append(nav);
        // Restore scroll: stay at the bottom if you were there (follows new chat), otherwise return to the saved spot. Story defaults to the latest chat.
        const tabNow = this.tab;
        const savedY = this.scrollByTab[tabNow];
        // Anchor: while a turn is in flight and right after its reply lands, pin that turn's player message near the top so the
        // reply is read from its start (no jump to the end). Consumed once the finished reply is painted; later paints use the saved position.
        const lastTurnId = turns.length ? turns[turns.length - 1].id : null;
        const anchorSel = (tabNow === 'Story' && this.cfg.anchorPlayerTurn !== false)
          ? (this.busy && this.pendingInput && !String(this.pendingInput).startsWith('[BEGIN]') ? '[data-anchor="pending"]' : (!this.busy && this._anchorLatest && lastTurnId != null ? `[data-anchor="turn-${lastTurnId}"]` : ''))
          : '';
        const anchorEl = anchorSel ? root.querySelector(anchorSel) : null;
        if (!this.busy) this._anchorLatest = false;
        const followBottom = !anchorEl && ((prevTabPainted === tabNow && wasNearBottom) || (tabNow === 'Story' && !Number.isFinite(savedY)));
        this._paintedTab = tabNow;
        document.body.dataset.tab = tabNow;
        const restoreScroll = () => {
          if (anchorEl && anchorEl.isConnected) window.scrollTo(0, Math.max(0, window.scrollY + anchorEl.getBoundingClientRect().top - 58));
          else if (followBottom) window.scrollTo(0, document.documentElement.scrollHeight);
          else window.scrollTo(0, Number.isFinite(savedY) ? savedY : 0);
        };
        restoreScroll();
        requestAnimationFrame(() => { restoreScroll(); updateScrollButtons(); });
        const restoreMainSubtabScroll = () => {
          root.querySelectorAll('.subtab-strip[data-subtab-key]').forEach(strip => {
            const saved = this.subtabScrollPositions[strip.dataset.subtabKey];
            if (Number.isFinite(saved)) strip.scrollLeft = saved;
            strip.dataset.scrollRestoring = 'false';
          });
        };
        requestAnimationFrame(() => { restoreMainSubtabScroll(); requestAnimationFrame(restoreMainSubtabScroll); });
        setTimeout(restoreMainSubtabScroll, 60);
      }
    });
