// app method: the Settings popup UI and every settings subtab.
// ------------------------------------------------------------
    // Settings popup (providers, prompts, lore, appearance, subtabs).
    // Attached to `app` so it lives in its own file; methods still run with `this` = app.
    Object.assign(app, {
      // builds the Settings popup (non-AI preferences)
      openSettingsPopup(initialSubtab = null) {
        this.popMode = 'settings';
        return this.renderPop(initialSubtab);
      },
      // v1.4: the in-app AI hub — models, prompts and memory/recaps, moved out of Settings
      openAiHub(initialSubtab = null) {
        this.popMode = 'ai';
        return this.renderPop(initialSubtab);
      },
      // builds the shared in-app popup (#pop) for either the AI hub or general Settings
      renderPop(initialSubtab = null) {
        const mode = this.popMode === 'ai' ? 'ai' : 'settings';
        if (initialSubtab) this.settingsSubtab = initialSubtab;
        const pop = $('#pop');
        if (!pop) return;
        const previousSettingsStrip = pop.querySelector('.subtab-strip[data-subtab-key="settings"]');
        if (previousSettingsStrip && (previousSettingsStrip.scrollLeft > 0 || !Number.isFinite(this.subtabScrollPositions.settings))) this.subtabScrollPositions.settings = previousSettingsStrip.scrollLeft;
        pop.hidden = false;
        pop.innerHTML = '';

        const S = this.state;
        const AI_TABS = [
          { id: 'ai_models', icon: '🤖', label: 'AI' },
          { id: 'story_prompts', icon: '📝', label: 'Prompts' },
          { id: 'memory_recap', icon: '🧠', label: 'Memory & Recap' }
        ];
        const SETTINGS_TABS = [
          { id: 'lorebook', icon: '📚', label: 'Lorebook' },
          { id: 'profiles', icon: '👤', label: 'Profiles & Saves' },
          { id: 'appearance', icon: '🎨', label: 'Appearance' },
          { id: 'style_rules', icon: '🎭', label: 'Style & Rules' },
          { id: 'gameplay', icon: '⚙️', label: 'Gameplay & Data' },
          { id: 'about', icon: 'ℹ️', label: 'About' }
        ];
        const subtabs = mode === 'ai' ? AI_TABS : SETTINGS_TABS;
        if (!subtabs.some(st => st.id === this.settingsSubtab)) {
          this.settingsSubtab = mode === 'ai' ? 'ai_models' : 'appearance';
        }

        const header = h('div', {
          style: 'display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:10px'
        },
          h('div', {},
            h('div', { class: 'hdr-kicker' }, mode === 'ai' ? 'UNIVERSAL WORLD ENGINE · AI HUB' : 'UNIVERSAL WORLD ENGINE · SETTINGS'),
            h('div', { style: 'font-size:18px;font-weight:700' }, mode === 'ai' ? 'AI Models, Prompts & Memory' : 'Preferences, Lore, Profiles & Data')
          ),
          h('button', {
            class: 'btn g sm',
            onclick: () => { pop.hidden = true; this.paint(); }
          }, '✕ Close')
        );

        const strip = h('div', { class: 'subtab-strip', 'data-subtab-key': 'settings' },
          ...subtabs.map((st, idx) => h('button', {
            class: 'subtab-pill' + (this.settingsSubtab === st.id ? ' active' : ''),
            onclick: (event) => { centerPillInStrip(event.currentTarget, event.currentTarget.closest('.subtab-strip'), 'settings'); this.settingsSubtab = st.id; this.renderPop(); }
          },
            h('span', { class: 'subtab-ico' }, st.icon),
            h('span', {}, st.label)
          ))
        );

        trackSubtabScroll(strip, 'settings');
        const body = h('div', { style: 'min-width:0;width:100%;box-sizing:border-box' });

        if (this.settingsSubtab === 'ai_models') {
          const provSel = h('select', {},
            h('option', { value: 'openai' }, 'OpenAI / OpenRouter / Custom Compatible'),
            h('option', { value: 'anthropic' }, 'Anthropic Claude'),
            h('option', { value: 'gemini' }, 'Google Gemini')
          );
          provSel.value = this.cfg.prov || 'openai';
          provSel.onchange = () => {
            this.cfg.prov = provSel.value;
            if (provSel.value === 'gemini' && !this.cfg.url) urlIn.placeholder = 'https://generativelanguage.googleapis.com/v1beta';
            else if (provSel.value === 'anthropic' && !this.cfg.url) urlIn.placeholder = 'https://api.anthropic.com/v1';
            else urlIn.placeholder = 'https://openrouter.ai/api/v1 (leave blank for default)';
          };

          const urlIn = h('input', {
            value: this.cfg.url || '',
            placeholder: 'https://openrouter.ai/api/v1 (leave blank for default)'
          });
          urlIn.oninput = () => { this.cfg.url = urlIn.value; };

          const keyIn = h('input', {
            type: 'password',
            value: this.cfg.key || '',
            placeholder: 'sk-... / AIza... / sk-ant-...'
          });
          keyIn.oninput = () => { this.cfg.key = keyIn.value; };

          const modelIn = h('input', {
            value: this.cfg.model || '',
            placeholder: 'e.g. google/gemini-2.5-pro, gpt-4o, claude-sonnet-4-20250514'
          });
          modelIn.oninput = () => { this.cfg.model = modelIn.value; };

          const fetchedList = Array.isArray(this.cfg.fetchedModels) ? this.cfg.fetchedModels : [];
          const fetchedSel = h('select', { style: 'margin-bottom:8px' },
            h('option', { value: '' }, fetchedList.length
              ? `— Select from ${fetchedList.length} loaded models —`
              : '— Click "Fetch Models" to load from endpoint —'),
            ...fetchedList.map(m => h('option', { value: m }, m))
          );
          if (fetchedList.includes(this.cfg.model)) fetchedSel.value = this.cfg.model;
          fetchedSel.onchange = () => {
            if (fetchedSel.value) {
              modelIn.value = fetchedSel.value;
              this.cfg.model = fetchedSel.value;
              notify(`Selected model: ${fetchedSel.value}`);
            }
          };

          const statusBox = h('div', {
            class: 'card',
            style: 'display:none;margin-top:8px;margin-bottom:8px;font-size:12.5px;border-color:var(--bd-strong)'
          });

          const fetchBtn = h('button', {
            type: 'button',
            class: 'btn g sm',
            onclick: async () => {
              fetchBtn.disabled = true;
              fetchBtn.textContent = '⏳ Calling Models...';
              statusBox.style.display = 'block';
              statusBox.style.color = 'var(--mut)';
              statusBox.textContent = 'Querying provider /models endpoint...';
              try {
                const models = await this.fetchAvailableModels(provSel.value, urlIn.value, keyIn.value);
                this.cfg.fetchedModels = models;
                await this.save();
                statusBox.style.color = 'var(--ac)';
                statusBox.textContent = `✓ Loaded ${models.length} models from ${provSel.value.toUpperCase()}.`;
                notify(`Loaded ${models.length} models`);
                this.openAiHub('ai_models');
              } catch (err) {
                statusBox.style.color = '#ff7b89';
                statusBox.textContent = `✕ Failed to fetch models: ${err.message || err}`;
              } finally {
                fetchBtn.disabled = false;
                fetchBtn.textContent = '📡 Fetch Models';
              }
            }
          }, '📡 Fetch Models');

          const testBtn = h('button', {
            type: 'button',
            class: 'btn sm',
            onclick: async () => {
              testBtn.disabled = true;
              testBtn.textContent = '⏳ Testing...';
              statusBox.style.display = 'block';
              statusBox.style.color = 'var(--mut)';
              statusBox.textContent = `Sending test call to ${modelIn.value || this.getEffectiveModel('narration') || 'model'}...`;
              try {
                const res = await this.testModelConnection({
                  prov: provSel.value,
                  url: urlIn.value,
                  key: keyIn.value,
                  model: modelIn.value
                });
                statusBox.style.color = 'var(--ac)';
                statusBox.textContent = `✓ Success (${res.ms} ms): ${res.text}`;
                notify(`Model test passed (${res.ms}ms)`);
              } catch (err) {
                statusBox.style.color = '#ff7b89';
                statusBox.textContent = `✕ Test failed: ${err.message || err}`;
              } finally {
                testBtn.disabled = false;
                testBtn.textContent = '⚡ Test Model';
              }
            }
          }, '⚡ Test Model');

          const narrModelIn = h('input', {
            value: this.cfg.narrationModel || '',
            placeholder: 'Optional override for story turns (blank = Primary Model)'
          });
          narrModelIn.oninput = () => { this.cfg.narrationModel = narrModelIn.value; };

          const recapModelIn = h('input', {
            value: this.cfg.recapModel || '',
            placeholder: 'Optional model for recaps (e.g. fast/cheap model)'
          });
          recapModelIn.oninput = () => { this.cfg.recapModel = recapModelIn.value; };

          const memModelIn = h('input', {
            value: this.cfg.memoryModel || '',
            placeholder: 'Optional model for Extra Memory rollup'
          });
          memModelIn.oninput = () => { this.cfg.memoryModel = memModelIn.value; };

          const tempIn = h('input', {
            type: 'number',
            step: '0.05',
            min: '0',
            max: '2',
            value: String(this.cfg.temperature ?? 0.8)
          });
          tempIn.oninput = () => { this.cfg.temperature = cl(num(tempIn.value, 0.8), 0, 2); };

          const topKIn = h('input', {
            type: 'number',
            step: '1',
            min: '0',
            max: '500',
            value: String(this.cfg.topK ?? 0)
          });
          topKIn.oninput = () => { this.cfg.topK = Math.max(0, Math.round(num(topKIn.value, 0))); };

          const topPIn = h('input', {
            type: 'number',
            step: '0.05',
            min: '0',
            max: '1',
            value: String(this.cfg.topP ?? 1.0)
          });
          topPIn.oninput = () => { this.cfg.topP = cl(num(topPIn.value, 1.0), 0, 1); };

          const repPenIn = h('input', {
            type: 'number',
            step: '0.05',
            min: '0.5',
            max: '2.0',
            value: String(this.cfg.repetitionPenalty ?? 1.0)
          });
          repPenIn.oninput = () => { this.cfg.repetitionPenalty = cl(num(repPenIn.value, 1.0), 0.5, 2.0); };

          const freqPenIn = h('input', {
            type: 'number',
            step: '0.1',
            min: '-2',
            max: '2',
            value: String(this.cfg.frequencyPenalty ?? 0)
          });
          freqPenIn.oninput = () => { this.cfg.frequencyPenalty = cl(num(freqPenIn.value, 0), -2, 2); };

          const presPenIn = h('input', {
            type: 'number',
            step: '0.1',
            min: '-2',
            max: '2',
            value: String(this.cfg.presencePenalty ?? 0)
          });
          presPenIn.oninput = () => { this.cfg.presencePenalty = cl(num(presPenIn.value, 0), -2, 2); };

          const maxTokIn = h('input', {
            type: 'number',
            min: '256',
            max: '96000',
            value: String(this.cfg.maxTokens ?? 2200)
          });
          maxTokIn.oninput = () => { this.cfg.maxTokens = cl(Math.round(num(maxTokIn.value, 2200)), 256, 96000); };

          const thinkLevelSel = h('select', {},
            h('option', { value: 'off' }, 'Off (Disabled)'),
            h('option', { value: 'low' }, 'Low (1,024 tokens)'),
            h('option', { value: 'medium' }, 'Medium (4,096 tokens)'),
            h('option', { value: 'high' }, 'High (12,288 tokens)')
          );
          thinkLevelSel.value = this.cfg.thinkingLevel || (this.cfg.thinkingEnabled ? 'medium' : 'off');
          thinkLevelSel.onchange = () => {
            this.cfg.thinkingLevel = thinkLevelSel.value;
            this.cfg.thinkingEnabled = thinkLevelSel.value !== 'off';
            const map = { low: 1024, medium: 4096, high: 12288 };
            if (map[thinkLevelSel.value]) {
              this.cfg.thinkingBudget = map[thinkLevelSel.value];
              thinkBudgetIn.value = String(this.cfg.thinkingBudget);
            }
          };

          const streamChk = h('input', { type: 'checkbox', style: 'width:auto;min-height:0;margin:0' });
          streamChk.checked = this.cfg.streaming !== false;
          streamChk.onchange = () => { this.cfg.streaming = streamChk.checked; };

          const thinkBudgetIn = h('input', {
            type: 'number',
            min: '256',
            max: '32768',
            step: '256',
            value: String(this.cfg.thinkingBudget ?? 2048)
          });
          thinkBudgetIn.oninput = () => { this.cfg.thinkingBudget = cl(Math.round(num(thinkBudgetIn.value, 2048)), 256, 32768); };

          body.append(
            h('div', { class: 'card' },
              h('div', { class: 'hdr-kicker', style: 'margin-bottom:6px' }, 'AI PROVIDER, MODEL CALLING & TESTING'),
              h('label', {}, 'API Provider'), provSel,
              h('label', {}, 'Base URL (optional)'), urlIn,
              h('label', {}, 'API Key'), keyIn,
              h('label', {}, 'Primary Model ID'), modelIn,
              fetchedSel,
              h('div', { style: 'display:flex;gap:8px;flex-wrap:wrap;margin-bottom:6px' },
                fetchBtn,
                testBtn,
                fetchedList.length ? h('button', {
                  type: 'button',
                  class: 'btn g sm',
                  onclick: () => {
                    this.cfg.fetchedModels = [];
                    this.openAiHub('ai_models');
                  }
                }, 'Clear List') : null
              ),
              statusBox
            ),
            h('div', { class: 'card' },
              h('div', { class: 'hdr-kicker', style: 'margin-bottom:6px' }, 'SAMPLING PARAMETERS, THINKING & STREAMING'),
              h('div', { class: 'row' },
                h('div', {}, h('label', {}, 'Temperature (0–2)'), tempIn),
                h('div', {}, h('label', {}, 'Top-K (0 = off)'), topKIn),
                h('div', {}, h('label', {}, 'Top-P (0–1)'), topPIn)
              ),
              h('div', { class: 'row' },
                h('div', {}, h('label', {}, 'Repetition Penalty'), repPenIn),
                h('div', {}, h('label', {}, 'Frequency Penalty'), freqPenIn),
                h('div', {}, h('label', {}, 'Presence Penalty'), presPenIn)
              ),
              h('div', { class: 'row' },
                h('div', {}, h('label', {}, 'Max Output Tokens'), maxTokIn),
                h('div', {}, h('label', {}, '🧠 Thinking Level'), thinkLevelSel),
                h('div', {}, h('label', {}, 'Custom Thinking Budget'), thinkBudgetIn)
              ),
              h('div', { class: 'row', style: 'margin-top:4px;margin-bottom:0' },
                h('label', { style: 'display:inline-flex;align-items:center;gap:6px;margin:0;color:var(--fg);cursor:pointer' },
                  streamChk,
                  h('span', {}, '⚡ Enable Streaming Responses')
                )
              )
            ),
            h('div', { class: 'card' },
              h('div', { class: 'hdr-kicker', style: 'margin-bottom:6px' }, 'TASK-SPECIFIC MODEL ROUTING (OPTIONAL)'),
              h('label', {}, 'Narration Model Override'), narrModelIn,
              h('div', { class: 'row' },
                h('div', {}, h('label', {}, 'Recap Model'), recapModelIn),
                h('div', {}, h('label', {}, 'Extra Memory Model'), memModelIn)
              )
            )
          );
        } else if (this.settingsSubtab === 'story_prompts') {
          this.cfg.systemPrompts = normalizeSystemPrompts(this.cfg.systemPrompts);

          const aiNameIn = h('input', { value: this.cfg.aiName || 'Narrator', placeholder: 'Narrator / Game Master name...' });
          aiNameIn.oninput = () => { this.cfg.aiName = aiNameIn.value; };

          const lenSel = h('select', {},
            h('option', { value: 'short' }, 'Short (1–2 paragraphs)'),
            h('option', { value: 'medium' }, 'Medium (2–4 paragraphs)'),
            h('option', { value: 'long' }, 'Long (4–6 paragraphs)'),
            h('option', { value: 'custom' }, 'Custom length…')
          );
          lenSel.value = ['short', 'medium', 'long', 'custom'].includes(this.cfg.responseLength) ? this.cfg.responseLength : 'medium';
          const customLenIn = h('input', {
            type: 'text',
            maxlength: '180',
            value: String(this.cfg.customResponseLength || ''),
            placeholder: 'e.g. 800–1,000 words, 8–10 paragraphs, or 3 concise paragraphs'
          });
          customLenIn.oninput = () => { this.cfg.customResponseLength = customLenIn.value.slice(0, 180); };
          const customLenWrap = h('div', { style: 'margin-top:8px;display:' + (lenSel.value === 'custom' ? 'block' : 'none') },
            h('label', {}, 'Custom Response Length'),
            customLenIn,
            h('div', { class: 'm', style: 'font-size:11px;margin-top:4px' }, 'Describe the target in words, paragraphs, or another clear format. The model output-token limit still applies.')
          );
          lenSel.onchange = () => {
            this.cfg.responseLength = lenSel.value;
            customLenWrap.style.display = lenSel.value === 'custom' ? 'block' : 'none';
          };

          const customTa = h('textarea', {
            style: 'min-height:80px',
            placeholder: 'Additional style, tone, or formatting directives...'
          }, this.cfg.customPrompt || '');
          customTa.oninput = () => { this.cfg.customPrompt = customTa.value; };

          const promptsBox = h('div', {});
          const renderPromptList = () => {
            promptsBox.innerHTML = '';
            this.cfg.systemPrompts.forEach((sp, idx) => {
              const chk = h('input', { type: 'checkbox', style: 'width:auto;min-height:0;margin:0' });
              chk.checked = sp.enabled !== false;
              chk.onchange = () => { sp.enabled = chk.checked; };

              const titleIn = h('input', {
                value: sp.title || '',
                placeholder: 'Prompt title...',
                style: 'margin-bottom:0;min-height:32px;font-size:13px;font-weight:600'
              });
              titleIn.oninput = () => { sp.title = titleIn.value; };

              const roleSel = h('select', { style: 'margin-bottom:0;min-height:32px;font-size:12px' },
                h('option', { value: 'system' }, 'Role: System'),
                h('option', { value: 'user' }, 'Role: User')
              );
              roleSel.value = sp.role === 'user' ? 'user' : 'system';
              roleSel.onchange = () => { sp.role = roleSel.value; };

              const posSel = h('select', { style: 'margin-bottom:0;min-height:32px;font-size:12px' },
                h('option', { value: 'first' }, 'Send: First (Top)'),
                h('option', { value: 'in_chat' }, 'Send: In Chat (Context)'),
                h('option', { value: 'last' }, 'Send: Last (Post-History)')
              );
              posSel.value = ['first', 'in_chat', 'last'].includes(sp.position) ? sp.position : 'first';
              posSel.onchange = () => { sp.position = posSel.value; };

              const textTa = h('textarea', {
                style: 'min-height:66px;margin-top:8px;margin-bottom:0;font-size:13px',
                placeholder: 'Prompt instructions...'
              }, sp.text || '');
              textTa.oninput = () => { sp.text = textTa.value; };

              const total = this.cfg.systemPrompts.length;
              const move = (delta) => {
                const j = idx + delta;
                if (j < 0 || j >= total) return;
                const list = this.cfg.systemPrompts;
                [list[idx], list[j]] = [list[j], list[idx]];
                renderPromptList();
              };
              const collapsed = sp.collapsed === true;
              const posLabel = { first: 'First', in_chat: 'In Chat', last: 'Last' }[sp.position] || 'First';
              const toggleBtn = h('button', {
                type: 'button', class: 'btn g sm prompt-toggle', 'aria-expanded': String(!collapsed),
                title: collapsed ? 'Expand' : 'Collapse',
                onclick: () => { sp.collapsed = !collapsed; renderPromptList(); }
              }, collapsed ? '▸' : '▾');
              const upBtn = h('button', { type: 'button', class: 'btn g sm', title: 'Move up', 'aria-label': 'Move up', onclick: () => move(-1) }, '▲');
              const downBtn = h('button', { type: 'button', class: 'btn g sm', title: 'Move down', 'aria-label': 'Move down', onclick: () => move(1) }, '▼');
              if (idx === 0) upBtn.disabled = true;
              if (idx === total - 1) downBtn.disabled = true;
              const delBtn = h('button', {
                type: 'button', class: 'btn g sm', title: 'Delete prompt',
                onclick: () => { this.cfg.systemPrompts.splice(idx, 1); renderPromptList(); }
              }, '✕');
              promptsBox.append(
                h('div', { class: 'card elev prompt-block' + (collapsed ? ' collapsed' : ''), style: 'padding:9px 10px;margin-bottom:8px' },
                  h('div', { style: 'display:flex;align-items:center;gap:6px;margin-bottom:' + (collapsed ? '0' : '6px') },
                    toggleBtn,
                    chk,
                    titleIn,
                    upBtn, downBtn, delBtn
                  ),
                  collapsed ? h('div', { class: 'm', style: 'margin-top:5px;padding-left:2px' },
                    `#${idx + 1} · ${sp.role === 'user' ? 'User' : 'System'} · ${posLabel} · ${(sp.text || '').trim().length} chars${sp.enabled === false ? ' · off' : ''}`) : null,
                  collapsed ? null : h('div', { class: 'row', style: 'margin-bottom:0' },
                    h('div', {}, roleSel),
                    h('div', {}, posSel)
                  ),
                  collapsed ? null : textTa
                )
              );
            });
          };
          renderPromptList();

          body.append(
            h('div', { class: 'card' },
              h('div', { class: 'hdr-kicker', style: 'margin-bottom:6px' }, 'NARRATOR & RESPONSE STYLE'),
              h('div', { class: 'row' },
                h('div', {}, h('label', {}, 'Narrator Name'), aiNameIn),
                h('div', {}, h('label', {}, 'Response Length'), lenSel)
              ),
              customLenWrap,
              h('label', {}, 'Global Custom Directive'),
              customTa
            ),
            h('div', { class: 'card' },
              h('div', { style: 'display:flex;justify-content:space-between;align-items:center;margin-bottom:8px' },
                h('div', { class: 'hdr-kicker' }, 'MODULAR PROMPT BLOCKS (ROLE & PLACEMENT)'),
                h('button', {
                  type: 'button',
                  class: 'btn sm',
                  onclick: () => {
                    this.cfg.systemPrompts.push({
                      id: `sp_${Date.now()}`,
                      title: `Custom Prompt ${this.cfg.systemPrompts.length + 1}`,
                      enabled: true,
                      role: 'system',
                      position: 'first',
                      collapsed: false,
                      text: ''
                    });
                    renderPromptList();
                  }
                }, '+ Add Prompt')
              ),
              h('p', { class: 'm', style: 'margin-top:0;margin-bottom:8px' },
                'Choose whether each prompt acts as System or User, and whether it is injected First, In Chat (right before the latest turn), or Last. Prompts with the same placement are sent in the order shown here; use ▲ ▼ to reorder and ▾ to collapse.'
              ),
              h('div', { style: 'display:flex;gap:6px;margin-bottom:8px' },
                h('button', { type: 'button', class: 'btn g sm', onclick: () => { this.cfg.systemPrompts.forEach(p => { p.collapsed = true; }); renderPromptList(); } }, 'Collapse all'),
                h('button', { type: 'button', class: 'btn g sm', onclick: () => { this.cfg.systemPrompts.forEach(p => { p.collapsed = false; }); renderPromptList(); } }, 'Expand all')
              ),
              promptsBox
            )
          );
        } else if (this.settingsSubtab === 'memory_recap') {
          const ctxTurnsIn = h('input', {
            type: 'number',
            min: '1',
            max: '20',
            value: String(this.cfg.contextTurns ?? 3)
          });
          ctxTurnsIn.oninput = () => { this.cfg.contextTurns = cl(Math.round(num(ctxTurnsIn.value, 3)), 1, 20); };

          const visTurnsIn = h('input', {
            type: 'number',
            min: '5',
            max: '200',
            value: String(this.cfg.storyVisibleTurns ?? 30)
          });
          visTurnsIn.oninput = () => { this.cfg.storyVisibleTurns = cl(Math.round(num(visTurnsIn.value, 30)), 5, 200); };

          const extraChk = h('input', { type: 'checkbox', style: 'width:auto;min-height:0;margin:0' });
          extraChk.checked = this.cfg.extraMemoryEnabled !== false;
          extraChk.onchange = () => { this.cfg.extraMemoryEnabled = extraChk.checked; };

          const memTokIn = h('input', {
            type: 'number',
            min: '1024',
            max: '96000',
            value: String(this.cfg.memoryMaxTokens ?? 24000)
          });
          memTokIn.oninput = () => { this.cfg.memoryMaxTokens = cl(Math.round(num(memTokIn.value, 24000)), 1024, 96000); };

          const memTa = h('textarea', {
            style: 'min-height:140px;font-size:12.5px',
            placeholder: 'Persistent long-term memory summary...'
          }, S.extraMemory?.text || '');
          memTa.oninput = () => {
            S.extraMemory.text = memTa.value;
          };

          body.append(
            h('div', { class: 'card' },
              h('div', { class: 'hdr-kicker', style: 'margin-bottom:6px' }, 'CONTEXT WINDOW & RECAPS'),
              h('div', { class: 'row' },
                h('div', {}, h('label', {}, 'Recent Turns in AI Context'), ctxTurnsIn),
                h('div', {}, h('label', {}, 'Visible Turns on Story Screen'), visTurnsIn),
                h('div', {}, h('label', {}, 'Extra Memory Budget (tokens)'), memTokIn)
              ),
              h('label', { style: 'display:inline-flex;align-items:center;gap:6px;margin:4px 0 10px;color:var(--fg);cursor:pointer' },
                extraChk,
                h('span', {}, 'Auto-sync Long-Term Extra Memory')
              ),
              h('div', { style: 'display:flex;gap:8px;flex-wrap:wrap;margin-bottom:8px' },
                h('button', {
                  type: 'button',
                  class: 'btn sm',
                  onclick: async () => {
                    const m = await this.syncExtraMemory(true);
                    if (m) {
                      memTa.value = m.text;
                      notify('Extra Memory synced');
                    }
                  }
                }, '🔄 Sync Extra Memory Now'),
                h('button', {
                  type: 'button',
                  class: 'btn g sm',
                  onclick: async () => {
                    const r = await this.generateRecap(12);
                    if (r) notify(`Recap generated (${r.tokens} tokens)`);
                  }
                }, '📜 Generate Recap (Last 12 Turns)')
              ),
              h('label', {}, 'Long-Term Extra Memory Buffer'),
              memTa
            )
          );
        } else if (this.settingsSubtab === 'lorebook') {
          const loreBox = h('div');
          const premiseTa = h('textarea', { style: 'min-height:92px', placeholder: 'The campaign premise, setting overview, and foundational context...' }, S.worldPremise || '');
          premiseTa.oninput = () => { S.worldPremise = premiseTa.value; this.scheduleLoreSave(); };
          const rulesTa = h('textarea', { style: 'min-height:130px', placeholder: 'Campaign rules, canon, magic/cultivation/technology laws, limits and continuity constraints...' }, S.worldRules || S.worldConfig?.defaultRules || '');
          rulesTa.oninput = () => { S.worldRules = rulesTa.value; this.scheduleLoreSave(); };
          const renderLoreList = () => {
            loreBox.innerHTML = '';
            (S.lorebook || []).forEach((entry, idx) => {
              const chk = h('input', { type: 'checkbox', style: 'width:auto;min-height:0;margin:0' });
              chk.checked = entry.enabled !== false;
              chk.onchange = () => { entry.enabled = chk.checked; this.scheduleLoreSave(); };
              const tIn = h('input', { value: entry.title || '', placeholder: 'Entry Title...', style: 'margin-bottom:0;min-height:32px' });
              tIn.oninput = () => { entry.title = tIn.value; this.scheduleLoreSave(); };
              const kIn = h('input', { value: entry.keywords || '', placeholder: 'Trigger keywords (comma-separated, blank = always active)...', style: 'margin-top:6px;margin-bottom:6px;min-height:32px;font-size:12.5px' });
              kIn.oninput = () => { entry.keywords = kIn.value; this.scheduleLoreSave(); };
              const cTa = h('textarea', { style: 'min-height:64px;margin-bottom:0;font-size:13px', placeholder: 'Lore text injected when keywords match...' }, entry.content || '');
              cTa.oninput = () => { entry.content = cTa.value; this.scheduleLoreSave(); };
              loreBox.append(
                h('div', { class: 'card elev', style: 'padding:9px 10px' },
                  h('div', { style: 'display:flex;align-items:center;gap:8px;min-width:0' },
                    chk, tIn,
                    h('button', { type: 'button', class: 'btn g sm', onclick: () => { S.lorebook.splice(idx, 1); this.scheduleLoreSave(); renderLoreList(); } }, '✕')
                  ), kIn, cTa
                )
              );
            });
            if (!(S.lorebook || []).length) loreBox.append(h('div', { class: 'm' }, 'No campaign lore entries yet. Add one or import a world document.'));
          };
          const loreImportInput = h('input', { type: 'file', accept: '.json,.docx,.md,.markdown,.txt,application/json,text/plain', style: 'display:none' });
          const loreImportStatus = h('div', { class: 'm', style: 'font-size:11px;margin:6px 0' }, 'Import JSON, DOCX, Markdown or TXT. Headings and JSON keys become separate keyword-triggered entries. Imported entries are saved with this campaign.');
          loreImportInput.onchange = async () => {
            const file = loreImportInput.files?.[0]; if (!file) return;
            try {
              const entries = await importLoreDocument(file, 'campaign');
              premiseTa.value = S.worldPremise || '';
              rulesTa.value = S.worldRules || S.worldConfig?.defaultRules || '';
              renderLoreList();
              loreImportStatus.textContent = `Imported ${entries.length} permanent campaign lore entries from ${file.name}.`;
              notify(`Imported ${entries.length} lore entries`);
            } catch (err) { loreImportStatus.textContent = `Import failed: ${err.message}`; notify(`Lore import failed: ${err.message}`); }
            finally { loreImportInput.value = ''; }
          };
          const addLoreEntry = () => {
            S.lorebook.push({ id: `lore_${Date.now()}_${Math.random().toString(36).slice(2,7)}`, title: `Lore Entry ${(S.lorebook?.length || 0) + 1}`, keywords: '', enabled: true, content: '' });
            this.scheduleLoreSave(); renderLoreList();
          };
          renderLoreList();
          body.append(
            h('div', { class: 'card', style: 'min-width:0' },
              h('div', { class: 'hdr-kicker', style: 'margin-bottom:8px' }, 'CAMPAIGN PREMISE & CANON RULES'),
              h('label', {}, 'World Premise / Setting Overview'), premiseTa,
              h('label', {}, 'Campaign Rules & Canon'), rulesTa,
              h('div', { class: 'm', style: 'margin:4px 0 12px' }, 'These fields remain part of the campaign state and are included in story context. You can revise them at any point during play.'),
              h('div', { class: 'hdr-kicker', style: 'margin:12px 0 8px' }, 'WORLD LOREBOOK & KEYWORD TRIGGERS'),
              h('div', { style: 'display:flex;gap:6px;flex-wrap:wrap;align-items:center' },
                h('button', { type: 'button', class: 'btn g sm', onclick: () => loreImportInput.click() }, '📄 Import JSON / Document'),
                loreImportInput,
                h('button', { type: 'button', class: 'btn sm', onclick: addLoreEntry }, '+ Add Lore Entry')
              ),
              loreImportStatus,
              loreBox
            )
          );
        } else if (this.settingsSubtab === 'profiles') {
          this.renderProfilesPanel(body);
        } else if (this.settingsSubtab === 'appearance') {
          const allThemes = [
            ['dark', 'Emerald Dark (Default)'],
            ['light', 'Parchment Light'],
            ['cyber-neon', 'Cyber Neon'],
            ['crimson-dark', 'Crimson Dark'],
            ['obsidian-slate', 'Obsidian Slate'],
            ...MORE_THEMES
          ];
          const themeSel = h('select', {},
            ...allThemes.map(([id, lbl]) => h('option', { value: id }, lbl))
          );
          themeSel.value = this.cfg.themeMode || 'dark';
          themeSel.onchange = () => { this.cfg.themeMode = themeSel.value; this.applyAppearance(); };

          const styleSel = h('select', {},
            ...TEXT_STYLES.map(([id, lbl]) => h('option', { value: id }, lbl))
          );
          styleSel.value = this.cfg.textStyle || 'classic';
          styleSel.onchange = () => { this.cfg.textStyle = styleSel.value; this.applyAppearance(); };

          const chatSel = h('select', {},
            ...[['classic', 'Classic cards'], ['bubbles', 'Chat bubbles'], ['terminal', 'Terminal log'], ['novel', 'Novel page']].map(([id, lbl]) => h('option', { value: id }, lbl))
          );
          chatSel.value = this.cfg.chatStyle || 'classic';
          chatSel.onchange = () => { this.cfg.chatStyle = chatSel.value; this.applyAppearance(); };
          const sysSel = h('select', {},
            ...[['window', 'System window'], ['banner', 'Banner'], ['plain', 'Plain text']].map(([id, lbl]) => h('option', { value: id }, lbl))
          );
          sysSel.value = this.cfg.sysStyle || 'window';
          sysSel.onchange = () => { this.cfg.sysStyle = sysSel.value; this.applyAppearance(); };

          const fontSel = h('select', {},
            h('option', { value: 'sans' }, 'Sans-Serif (Inter / System)'),
            h('option', { value: 'serif' }, 'Serif (Georgia)'),
            h('option', { value: 'mono' }, 'Monospace')
          );
          fontSel.value = this.cfg.fontFamily || 'sans';
          fontSel.onchange = () => { this.cfg.fontFamily = fontSel.value; this.applyAppearance(); };

          const sizeIn = h('input', { type: 'number', min: '12', max: '22', value: String(this.cfg.fontSize ?? 15) });
          sizeIn.oninput = () => { this.cfg.fontSize = cl(Number(sizeIn.value) || 15, 12, 22); this.applyAppearance(); };

          const genreSyncChk = h('input', { type: 'checkbox', style: 'width:auto;min-height:0;margin:0' });
          genreSyncChk.checked = this.cfg.genreThemeSync !== false;
          genreSyncChk.onchange = () => { this.cfg.genreThemeSync = genreSyncChk.checked; this.applyAppearance(); };

          body.append(
            h('div', { class: 'card' },
              h('div', { class: 'hdr-kicker', style: 'margin-bottom:6px' }, 'THEME & TYPOGRAPHY'),
              h('div', { class: 'row' },
                h('div', {}, h('label', {}, 'Color Theme'), themeSel),
                h('div', {}, h('label', {}, 'Prose Layout Style'), styleSel),
                h('div', {}, h('label', {}, 'Chat Display Style'), chatSel),
                h('div', {}, h('label', {}, 'System Message Style'), sysSel)
              ),
              h('div', { class: 'row' },
                h('div', {}, h('label', {}, 'Font Family'), fontSel),
                h('div', {}, h('label', {}, 'Font Size (px)'), sizeIn)
              ),
              h('label', { style: 'display:inline-flex;align-items:center;gap:6px;margin-top:4px;color:var(--fg);cursor:pointer' },
                genreSyncChk,
                h('span', {}, 'Sync accent & frame styling with active world genre')
              )
            )
          );
        } else if (this.settingsSubtab === 'style_rules') {
          const rules = ensureStyleRules(this.cfg);
          const persist = () => { this.save(); };

          // S1: copy the library protocols into the modular prompt blocks (update in place on re-import)
          const importLibrary = (mode) => {
            const list = normalizeSystemPrompts(this.cfg.systemPrompts);
            let added = 0, updated = 0;
            for (const b of buildStyleLibraryPrompts(mode)) {
              const existing = list.find(p => p.id === b.id);
              if (existing) { existing.text = b.text; existing.title = b.title; existing.enabled = true; updated++; }
              else { list.push(b); added++; }
            }
            this.cfg.systemPrompts = list;
            persist();
            notify(`Style protocols imported (${added} added, ${updated} updated)`);
            this.renderPop();
          };

          const libOn = styleStaticCopiesActive(this.cfg);
          const namesChk = h('input', { type: 'checkbox', style: 'width:auto;min-height:0;margin:0' });
          namesChk.checked = rules.names !== false;
          namesChk.onchange = () => { rules.names = namesChk.checked; persist(); };

          const coolChk = h('input', { type: 'checkbox', style: 'width:auto;min-height:0;margin:0' });
          coolChk.checked = rules.cooldown !== false;
          coolChk.onchange = () => { rules.cooldown = coolChk.checked; persist(); };

          const coolTurnsIn = h('input', { type: 'number', min: '1', max: '200', value: String(rules.cooldownTurns ?? 18) });
          coolTurnsIn.oninput = () => { rules.cooldownTurns = cl(Math.round(num(coolTurnsIn.value, 18)), 1, 200); persist(); };

          const bansChk = h('input', { type: 'checkbox', style: 'width:auto;min-height:0;margin:0' });
          bansChk.checked = rules.bans !== false;
          bansChk.onchange = () => { rules.bans = bansChk.checked; persist(); };

          // S15: editable overused-word watchlist
          const watchBox = h('div', { style: 'display:flex;flex-wrap:wrap;gap:6px;margin:8px 0' });
          const renderWatch = () => {
            watchBox.innerHTML = '';
            rules.watchlist.forEach((w, i) => {
              watchBox.append(h('span', {
                class: 'card elev',
                title: WATCHLIST_RULES[w] || 'Custom watched word',
                style: 'display:inline-flex;align-items:center;gap:6px;padding:3px 7px;margin:0;font-size:12px;cursor:help'
              },
                h('span', {}, w),
                h('button', {
                  type: 'button', class: 'btn g sm', title: 'Remove word',
                  style: 'min-height:0;padding:0 6px;line-height:1.2',
                  onclick: () => { rules.watchlist.splice(i, 1); persist(); renderWatch(); }
                }, '✕')
              ));
            });
            if (!rules.watchlist.length) watchBox.append(h('span', { class: 'm' }, 'No watched words. The model may use any power word freely.'));
          };
          renderWatch();
          const watchIn = h('input', { placeholder: 'Add an overused word…', style: 'margin-bottom:0;min-height:32px;max-width:240px' });
          const addWatch = () => {
            const w = watchIn.value.trim().toLowerCase();
            if (!w) return;
            if (!rules.watchlist.includes(w)) { rules.watchlist.push(w); persist(); renderWatch(); }
            watchIn.value = '';
          };
          watchIn.onkeydown = (e) => { if (e.key === 'Enter') { e.preventDefault(); addWatch(); } };

          // S6: editable banned stock names
          const banBox = h('div', { style: 'display:flex;flex-wrap:wrap;gap:6px;margin:8px 0' });
          const renderBans = () => {
            banBox.innerHTML = '';
            rules.bannedNames.forEach((w, i) => {
              banBox.append(h('span', {
                class: 'card elev',
                style: 'display:inline-flex;align-items:center;gap:6px;padding:3px 7px;margin:0;font-size:12px'
              },
                h('span', {}, w),
                h('button', {
                  type: 'button', class: 'btn g sm', title: 'Remove name',
                  style: 'min-height:0;padding:0 6px;line-height:1.2',
                  onclick: () => { rules.bannedNames.splice(i, 1); persist(); renderBans(); }
                }, '✕')
              ));
            });
            if (!rules.bannedNames.length) banBox.append(h('span', { class: 'm' }, 'No banned names.'));
          };
          renderBans();
          const banIn = h('input', { placeholder: 'Add a banned given name…', style: 'margin-bottom:0;min-height:32px;max-width:240px' });
          const addBan = () => {
            const w = banIn.value.trim();
            if (!w) return;
            if (!rules.bannedNames.some(n => n.toLowerCase() === w.toLowerCase())) { rules.bannedNames.push(w); persist(); renderBans(); }
            banIn.value = '';
          };
          banIn.onkeydown = (e) => { if (e.key === 'Enter') { e.preventDefault(); addBan(); } };

          // read-only roster of every name already in play (S2/S6 feedback)
          const used = collectUsedNames(this.state);
          const roster = [...new Set(used.people.map(p => p.name))].filter(Boolean);
          const rosterBox = h('div', { style: 'display:flex;flex-wrap:wrap;gap:6px;margin-top:6px' },
            ...(roster.length
              ? roster.map(n => h('span', { class: 'card', style: 'display:inline-block;padding:2px 8px;margin:0;font-size:12px' }, n))
              : [h('span', { class: 'm' }, 'No named characters recorded yet.')])
          );

          // S21: campaign style report (read-only snapshot)
          const reportOut = h('div', { style: 'margin-top:8px;font-size:12px;color:var(--mut);white-space:pre-wrap' });
          const renderReport = () => {
            const rep = styleReport(this.state, this.cfg);
            const lines = [`Turn ${rep.turn} · ${rep.wordsUsed}/${rep.wordsTracked} watched words used`];
            for (const w of rep.watchlist) {
              lines.push(`• ${w.word}: ${w.used ? `${w.uses} use${w.uses !== 1 ? 's' : ''}, last ${w.turnsAgo} turn${w.turnsAgo !== 1 ? 's' : ''} ago` : 'never used'}`);
            }
            lines.push('');
            lines.push(`Names: ${rep.names.people} people · ${rep.names.distinctGiven} distinct given · ${rep.names.distinctSurnames} distinct surnames`);
            lines.push(`Banned names: ${rep.names.bannedNames} · Allowlisted: ${rep.names.allowlisted} (${rep.names.allowlistMode})`);
            reportOut.textContent = lines.join('\n');
          };

          // S17: show the ban profile active for the current setting
          const banProfile = styleBanProfileFor(getWorld(this.state));
          const profileBanWords = STYLE_BAN_PROFILES[banProfile] || [];

          // S18: editable allowlist of proper nouns exempt from banned-name checks
          const allowBox = h('div', { style: 'display:flex;flex-wrap:wrap;gap:6px;margin:8px 0' });
          const renderAllow = () => {
            allowBox.innerHTML = '';
            rules.allowlist.forEach((w, i) => {
              allowBox.append(h('span', {
                class: 'card elev',
                style: 'display:inline-flex;align-items:center;gap:6px;padding:3px 7px;margin:0;font-size:12px'
              },
                h('span', {}, w),
                h('button', {
                  type: 'button', class: 'btn g sm', title: 'Remove word',
                  style: 'min-height:0;padding:0 6px;line-height:1.2',
                  onclick: () => { rules.allowlist.splice(i, 1); persist(); renderAllow(); }
                }, '✕')
              ));
            });
            if (!rules.allowlist.length) allowBox.append(h('span', { class: 'm' }, 'No allowlisted words.'));
          };
          renderAllow();
          const allowIn = h('input', { placeholder: 'Add a proper noun…', style: 'margin-bottom:0;min-height:32px;max-width:240px' });
          const addAllow = () => {
            const w = allowIn.value.trim();
            if (!w) return;
            if (!rules.allowlist.some(a => a.toLowerCase() === w.toLowerCase())) { rules.allowlist.push(w); persist(); renderAllow(); }
            allowIn.value = '';
          };
          allowIn.onkeydown = (e) => { if (e.key === 'Enter') { e.preventDefault(); addAllow(); } };
          const modeSel = h('select', {},
            h('option', { value: 'soft' }, 'Soft — allowlisted names bypass banned-name checks'),
            h('option', { value: 'strict' }, 'Strict — same bypass, plus watched words are blocked as candidate names unless allowlisted')
          );
          modeSel.value = rules.allowlistMode;
          modeSel.onchange = () => { rules.allowlistMode = modeSel.value; persist(); };

          body.append(
            h('div', { class: 'card' },
              h('div', { class: 'hdr-kicker', style: 'margin-bottom:6px' }, 'STYLE PROMPT LIBRARY (S1)'),
              h('p', { class: 'm', style: 'margin-top:0;margin-bottom:8px' },
                'Import the three attached style protocols as editable prompt blocks. Condensed keeps per-turn token cost low; Verbatim ships the full protocol text. They are added to the Prompts tab and can be re-imported to refresh.'),
              h('div', { class: 'm', style: 'font-size:11px;margin-bottom:8px;color:' + (libOn ? 'var(--ac)' : 'var(--mut)') },
                libOn ? '✓ A static style protocol is enabled (dynamic roster prose is trimmed to avoid duplication).' : '○ No library protocol enabled yet.'),
              h('div', { style: 'display:flex;gap:8px;flex-wrap:wrap' },
                h('button', { type: 'button', class: 'btn sm', onclick: () => importLibrary('condensed') }, 'Import Condensed Protocols'),
                h('button', { type: 'button', class: 'btn g sm', onclick: () => importLibrary('verbatim') }, 'Import Verbatim Protocols')
              )
            ),
            h('div', { class: 'card' },
              h('div', { class: 'hdr-kicker', style: 'margin-bottom:6px' }, 'NAMING DISCIPLINE (S6 / S20)'),
              h('label', { style: 'display:inline-flex;align-items:center;gap:6px;margin:0;color:var(--fg);cursor:pointer' },
                namesChk,
                h('span', {}, 'Inject the live character-name roster and enforce distinct new names')
              ),
              h('div', { class: 'm', style: 'font-size:11px;margin:6px 0' }, 'When a library protocol is enabled above, the roster is sent as data only (no duplicated rule prose).'),
              h('label', { style: 'margin-top:8px' }, 'Banned stock names'),
              banBox,
              h('div', { style: 'display:flex;gap:6px;flex-wrap:wrap' }, banIn, h('button', { type: 'button', class: 'btn g sm', onclick: addBan }, '+ Add')),
              h('label', { style: 'margin-top:8px' }, 'Allowlist (exempt from banned-name checks)'),
              allowBox,
              h('div', { style: 'display:flex;gap:6px;flex-wrap:wrap' }, allowIn, h('button', { type: 'button', class: 'btn g sm', onclick: addAllow }, '+ Add')),
              h('div', { style: 'display:flex;align-items:center;gap:6px;margin-top:6px' }, h('label', {}, 'Allowlist mode'), modeSel),
              h('label', { style: 'margin-top:12px' }, `Names already in play (${roster.length})`),
              rosterBox
            ),
            h('div', { class: 'card' },
              h('div', { class: 'hdr-kicker', style: 'margin-bottom:6px' }, 'OVERUSED-WORD COOLDOWN (S15 / S16)'),
              h('label', { style: 'display:inline-flex;align-items:center;gap:6px;margin:0;color:var(--fg);cursor:pointer' },
                coolChk,
                h('span', {}, 'Track watched power words and ask the model to rest them')
              ),
              h('div', { class: 'row', style: 'margin-top:8px' },
                h('div', {}, h('label', {}, 'Cooldown window (turns)'), coolTurnsIn)
              ),
              h('label', { style: 'margin-top:8px' }, 'Watched words (hover for the earned-use rule)'),
              watchBox,
              h('div', { style: 'display:flex;gap:6px;flex-wrap:wrap' }, watchIn, h('button', { type: 'button', class: 'btn g sm', onclick: addWatch }, '+ Add'))
            ),
            h('div', { class: 'card' },
              h('div', { class: 'hdr-kicker', style: 'margin-bottom:6px' }, 'SETTING-GATED WORD BANS (S17)'),
              h('label', { style: 'display:inline-flex;align-items:center;gap:6px;margin:0;color:var(--fg);cursor:pointer' },
                bansChk,
                h('span', {}, 'Ban magical/divine power words that do not fit grounded settings')
              ),
              h('div', { class: 'm', style: 'font-size:12px;margin-top:8px' },
                `Active profile: ${banProfile}. ${profileBanWords.length ? `Banned here: ${profileBanWords.join(', ')}.` : 'No words are banned in this setting — mythic words may be used when earned.'}`)
            ),
            h('div', { class: 'card' },
              h('div', { class: 'hdr-kicker', style: 'margin-bottom:6px' }, 'STYLE REPORT (S21)'),
              h('p', { class: 'm', style: 'margin-top:0;margin-bottom:8px' },
                'Read-only snapshot of this campaign: watchlist word usage and name statistics. Watchlist usage is recorded by the turn tracker each time a watched word appears in a reply.'),
              h('button', { type: 'button', class: 'btn sm', onclick: renderReport }, 'Generate Style Report'),
              reportOut
            )
          );
        } else if (this.settingsSubtab === 'about') {
          const VERSION = 'v2.0 Beta 2';
const BUILD_DATE = '2026-12-08';
          body.append(
            h('div', { class: 'card elev', style: 'max-width:460px;margin:0 auto' },
              h('div', { style: 'text-align:center;margin-bottom:14px' },
                h('div', { style: 'font-size:42px;line-height:1' }, 'ℹ️'),
                h('div', { class: 'hdr-kicker', style: 'margin-top:10px' }, 'ABOUT UNIVERSAL WORLD ENGINE'),
                h('div', { style: 'font-weight:700;font-size:15px;margin-top:4px' }, `Universal World Engine ${VERSION}`)
              ),
              h('div', { style: 'display:flex;flex-direction:column;gap:8px;font-size:12px;color:var(--fg-muted)' },
                h('div', { style: 'display:flex;justify-content:space-between;padding:6px 0;border-bottom:1px solid var(--bd)' },
                  h('span', {}, 'Creator'),
                  h('span', { style: 'font-weight:600' }, 'Altair')
                ),
                h('div', { style: 'display:flex;justify-content:space-between;padding:6px 0;border-bottom:1px solid var(--bd)' },
                  h('span', {}, 'Version'),
                  h('span', { style: 'font-weight:600' }, VERSION)
                ),
                h('div', { style: 'display:flex;justify-content:space-between;padding:6px 0' },
                  h('span', {}, 'Build date'),
                  h('span', { style: 'font-weight:600' }, BUILD_DATE)
                ),
                h('div', { style: 'margin-top:10px;font-size:11px;color:var(--fg-muted);font-style:italic' },
                  'A single-file world-simulation RPG engine. Build your world, name your cast, and let the story unfold.'
                )
              )
            )
          );
        } else {
          const mechChk = h('input', { type: 'checkbox', style: 'width:auto;min-height:0;margin:0' });
          mechChk.checked = this.cfg.showMechanicsLog !== false;
          mechChk.onchange = () => { this.cfg.showMechanicsLog = mechChk.checked; };

          const anchorChk = h('input', { type: 'checkbox', style: 'width:auto;min-height:0;margin:0' });
          anchorChk.checked = this.cfg.anchorPlayerTurn !== false;
          anchorChk.onchange = () => { this.cfg.anchorPlayerTurn = anchorChk.checked; };

          const enterChk = h('input', { type: 'checkbox', style: 'width:auto;min-height:0;margin:0' });
          enterChk.checked = !!this.cfg.enterToSend;
          enterChk.onchange = () => { this.cfg.enterToSend = enterChk.checked; };
          const autoDosChk = h('input', { type: 'checkbox', style: 'width:auto;min-height:0;margin:0' });
          autoDosChk.checked = this.cfg.autoDossier !== false;
          autoDosChk.onchange = () => { this.cfg.autoDossier = autoDosChk.checked; };
          const cheatFullChk = h('input', { type: 'checkbox', style: 'width:auto;min-height:0;margin:0' });
          cheatFullChk.checked = this.cfg.cheatAlwaysFull === true;
          cheatFullChk.onchange = () => { this.cfg.cheatAlwaysFull = cheatFullChk.checked; };

          const worldSimChk = h('input', { type: 'checkbox', style: 'width:auto;min-height:0;margin:0' });
          worldSimChk.checked = this.cfg.backgroundSim !== false;
          worldSimChk.onchange = () => { this.cfg.backgroundSim = worldSimChk.checked; };
          const worldSimRate = h('select', {},
            ...[1, 3, 6, 12, 24].map(v => h('option', { value: String(v) }, `${v} in-world hour${v === 1 ? '' : 's'}`))
          );
          worldSimRate.value = String(cl(Math.round(Number(this.cfg.backgroundSimRate) || 6), 1, 24));
          worldSimRate.onchange = () => { this.cfg.backgroundSimRate = cl(Number(worldSimRate.value) || 6, 1, 24); };
          const catchupIn = h('input', { type: 'number', min: '1', max: '90', value: String(cl(Number(this.cfg.maxCatchupDays) || 14, 1, 90)) });
          catchupIn.onchange = () => { this.cfg.maxCatchupDays = cl(Math.round(Number(catchupIn.value) || 14), 1, 90); };

          const storSel = h('select', {},
            h('option', { value: 'indexeddb' }, 'IndexedDB + LocalStorage Mirror (Recommended)'),
            h('option', { value: 'indexeddb_only' }, 'IndexedDB Only (High Capacity)'),
            h('option', { value: 'localstorage' }, 'LocalStorage Only')
          );
          storSel.value = this.cfg.storageBackend || 'indexeddb';
          storSel.onchange = async () => {
            const previous = this.cfg.storageBackend || 'indexeddb';
            const requested = storSel.value;
            try {
              await syncMemStoreToBackend(requested);
              this.cfg.storageBackend = requested;
              try { localStorage.setItem('uwe_storage_backend', requested); } catch (_) {}
              await this.save();
              notify(`Storage set to ${requested}`);
            } catch (err) {
              this.cfg.storageBackend = previous;
              storSel.value = previous;
              try { localStorage.setItem('uwe_storage_backend', previous); } catch (_) {}
              notify(`Storage change failed: ${err?.message || err}`);
            }
          };

          const fileIn = h('input', { type: 'file', accept: '.json,application/json', style: 'display:none' });
          fileIn.onchange = async () => {
            if (fileIn.files?.[0]) {
              try {
                await this.importJSON(fileIn.files[0]);
                pop.hidden = true;
              } catch (err) {
                notify(`Import failed: ${err.message}`);
              }
            }
          };

          body.append(
            h('div', { class: 'card' },
              h('div', { class: 'hdr-kicker', style: 'margin-bottom:6px' }, 'BACKGROUND WORLD SIMULATION'),
              h('label', { style: 'display:inline-flex;align-items:center;gap:6px;margin:0;color:var(--fg);cursor:pointer' },
                worldSimChk, h('span', {}, 'Enable off-screen world activity')
              ),
              h('div', { class: 'row', style: 'margin-top:8px' },
                h('div', {}, h('label', {}, 'Simulation interval'), worldSimRate),
                h('div', {}, h('label', {}, 'Maximum catch-up (days)'), catchupIn)
              ),
              h('div', { class: 'm', style: 'font-size:11px' }, 'The simulation uses known NPC goals, schedules, personalities and recorded affiliations to propose off-screen activity and NPC-to-NPC social developments. Social bonds and world consequences remain unconfirmed until you mark them as campaign canon; no relationship, rank, inventory or resource changes are applied silently.')
            ),
            h('div', { class: 'card' },
              h('div', { class: 'hdr-kicker', style: 'margin-bottom:6px' }, 'CONTROLS, STORAGE & BACKUPS'),
              h('label', {}, 'Persistence Backend'), storSel,
              h('div', { class: 'row', style: 'margin-top:6px' },
                h('label', { style: 'display:inline-flex;align-items:center;gap:6px;margin:0;color:var(--fg);cursor:pointer' },
                  mechChk,
                  h('span', {}, 'Show turn mechanics log chips')
                ),
                h('label', { style: 'display:inline-flex;align-items:center;gap:6px;margin:0;color:var(--fg);cursor:pointer' },
                  enterChk,
                  h('span', {}, 'Press Enter to send action')
                ),
                h('label', { style: 'display:inline-flex;align-items:center;gap:6px;margin:0;color:var(--fg);cursor:pointer' },
                  anchorChk,
                  h('span', {}, 'After a reply, keep the view at my message (do not jump to the end)')
                ),
                h('label', { style: 'display:inline-flex;align-items:center;gap:6px;margin:0;color:var(--fg);cursor:pointer' },
                  autoDosChk,
                  h('span', {}, 'Auto-fill blank NPC dossiers with AI (uses 1 extra call per new NPC)')
                ),
                h('label', { style: 'display:inline-flex;align-items:center;gap:6px;margin:0;color:var(--fg);cursor:pointer' },
                  cheatFullChk,
                  h('span', {}, 'Always send my cheat\u2019s full details every turn (more tokens; default is only when relevant)')
                )
              ),
              h('div', { style: 'display:flex;gap:8px;flex-wrap:wrap;margin-top:10px' },
                h('button', { type: 'button', class: 'btn sm', onclick: () => this.exportJSON() }, '⬇ Export Save JSON'),
                h('button', { type: 'button', class: 'btn g sm', onclick: () => fileIn.click() }, '⬆ Import Save JSON'),
                ...(this._recoveryMode ? [h('button', { type: 'button', class: 'btn danger sm', onclick: () => this.exportRecoveryBackup() }, '🛟 Export Recovery Backup')] : []),
                fileIn,
                h('button', {
                  type: 'button',
                  class: 'btn g sm',
                  onclick: async () => {
                    this.state.char = null;
                    await this.save();
                    pop.hidden = true;
                    this.paint();
                  }
                }, '✨ New World / Setup')
              )
            ),
            h('div', { class: 'card' },
              h('div', { class: 'hdr-kicker', style: 'margin-bottom:6px' }, 'REPAIR & DIAGNOSTICS'),
              h('div', { class: 'm', style: 'margin-bottom:9px' }, 'Scan for and fix common breakage — clock drift, duplicated or malformed inventory, relationships, milestones, world-simulation records, lore ids and atlas links. Story turns are never modified.'),
              h('div', { style: 'display:flex;gap:8px;flex-wrap:wrap' },
                h('button', { type: 'button', class: 'btn sm', onclick: () => this.openRepairReport() }, '🩺 Run Diagnostics'),
                h('button', { type: 'button', class: 'btn g sm', onclick: async () => {
                  const report = await this.runRepair('all');
                  notify(report.length ? `Repaired ${report.length} group(s)` : 'Nothing needed repair');
                } }, '🛠 Full Repair')
              ),
              h('div', { class: 'm', style: 'margin-top:9px;font-size:11px' }, 'Individual tools:'),
              h('div', { style: 'display:flex;gap:6px;flex-wrap:wrap;margin-top:5px' },
                ...REPAIR_TASKS.map(task => h('button', {
                  type: 'button',
                  class: 'btn g sm',
                  onclick: async () => {
                    const report = await this.runRepair(task.id);
                    notify(report.length ? report.join(' · ') : `${task.label}: nothing to fix`);
                  }
                }, task.label))
              )
            )
          );
        }

        const footer = h('div', { style: 'display:flex;justify-content:flex-end;gap:8px;margin-top:10px' },
          h('button', {
            class: 'btn',
            onclick: async () => {
              await this.save();
              pop.hidden = true;
              this.paint();
              notify('Settings saved');
            }
          }, 'Save & Close')
        );

        pop.append(header, strip, body, footer);
        const restoreSettingsScroll = () => {
          const current = pop.querySelector('.subtab-strip[data-subtab-key="settings"]');
          if (current && Number.isFinite(this.subtabScrollPositions.settings)) current.scrollLeft = this.subtabScrollPositions.settings;
        };
        requestAnimationFrame(() => { restoreSettingsScroll(); requestAnimationFrame(restoreSettingsScroll); });
        setTimeout(restoreSettingsScroll, 60);
      },
    });
