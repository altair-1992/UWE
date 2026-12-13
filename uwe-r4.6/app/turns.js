// app methods: play (one turn end-to-end), redo, edit-and-continue.
// ------------------------------------------------------------
    // Play, redo, and edit-and-continue turn flow.
    // Attached to `app` so it lives in its own file; methods still run with `this` = app.
    Object.assign(app, {
      // ONE TURN: build prompt -> call model (or Local Engine) -> apply patch -> world sim -> save -> repaint
      async play(input, opts = {}) {
        const cleanInput = String(input || '').trim();
        if (!cleanInput || this.busy) return;
        this.busy = true;
        this.err = '';
        let transactionSnapshot = null;
        this.pendingInput = cleanInput;
        this.failedInput = '';   // show the player's message on screen right away
        this.paint();

        try {
          // Read the pre-turn stores once. The storage API already returns detached
          // records, so the same checkpoint arrays can safely back rollback and undo.
          // Only the undo-stack array itself is shallow-copied; its historical entries
          // are immutable snapshots and do not need to be deep-cloned every turn.
          const turns = (await all('turns')).sort((a, b) => a.id - b.id);
          const ents = await all('ents');
          const codex = await all('codex');
          const undoBefore = (this.undoStack || []).slice();
          transactionSnapshot = {
            state: clone(this.state), turns, ents, codex,
            undoStack: undoBefore
          };
          if (!opts.skipUndo) {
            this.undoStack = undoBefore.slice();
            this.undoStack.push({
              state: slimSnap(this.state),
              turns, ents, codex
            });
            if (this.undoStack.length > 10) this.undoStack.splice(0, this.undoStack.length - 10);
            await this.saveUndoHistory();
          }
          // Optional structured player intent is validated before model narration or
          // any turn-side effects. Ordinary free-text turns remain backward compatible.
          let validatedPlayerActionIntent = null;
          if (opts.actionIntent !== undefined && opts.actionIntent !== null) {
            const actionEventId = 'gameplay:turn:' + (Math.max(0, Math.floor(Number(this.state.n) || 0)) + 1) + ':player-action-intent';
            const queuedAction = queueCampaignEvent(this.state, {
              id: actionEventId, type: 'gameplay.player_action', minute: Math.max(0, Number(this.state.t) || 0),
              actorId: 'character:protagonist', participantIds: ['character:protagonist'], visibility: 'private',
              consequence: { type: 'gameplay.player_action.validate', payload: { intent: opts.actionIntent } }
            });
            const checkedAction = queuedAction.ok ? processCampaignEvent(this.state, actionEventId) : queuedAction;
            if (!checkedAction.ok || !checkedAction.result?.validated) {
              throw new Error('Player action was rejected: ' + String(checkedAction.reason || checkedAction.result?.reason || 'invalid_action_intent'));
            }
            validatedPlayerActionIntent = checkedAction.result.intent;
          }
          const { sys, msgs } = this.buildPrompt(cleanInput, turns, ents, codex);

          const hasKey = Boolean((this.cfg.key || '').trim());
          const effectiveNarrationModel = this.getEffectiveModel('narration');
          let outText = '';
          let outThinking = '';
          let outLog = [];
          if (validatedPlayerActionIntent) outLog.push('action:validated:' + validatedPlayerActionIntent.actionType);

          if (hasKey && effectiveNarrationModel) {
            let shownText = '', shownThink = '', liveTextNode = null, liveThinkNode = null;
            const onStream = this.cfg.streaming ? (partialText, partialThink) => {
              const box = document.getElementById('stream-live');
              if (!box) return;
              if (!liveTextNode) {
                box.replaceChildren();
                if (partialThink) {
                  const details = h('details', { class: 'thinking-box', open: 'open' },
                    h('summary', {}, '🧠 Thinking Process (Live)...'));
                  liveThinkNode = h('pre', {});
                  details.append(liveThinkNode);
                  box.append(details);
                }
                liveTextNode = document.createTextNode('');
                box.append(liveTextNode);
              }
              // Stream callbacks contain cumulative text; append only the new suffix.
              if (partialText.startsWith(shownText)) liveTextNode.textContent += partialText.slice(shownText.length);
              else liveTextNode.textContent = partialText;
              if (liveThinkNode) {
                if (partialThink.startsWith(shownThink)) liveThinkNode.textContent += partialThink.slice(shownThink.length);
                else liveThinkNode.textContent = partialThink;
              }
              shownText = partialText;
              shownThink = partialThink;
            } : null;

            const aiRes = await this.callTextModel('narration', sys, msgs, this.cfg.maxTokens, onStream);
            const applied = await this.applyAIPatch(aiRes?.text || '', cleanInput);
            outText = String(applied.text || '').trim();
            if (!outText) throw new Error('The AI returned no usable narrative. The turn was not advanced.');
            outThinking = aiRes?.thinking || '';
            outLog = applied.log;
          } else {
            const localRes = await generateLocalNarrativeTurn(this.state, cleanInput);
            outText = String(localRes.text || '').trim();
            if (!outText) throw new Error('The local engine returned no narrative. The turn was not advanced.');
            outLog = localRes.log;
          }

          // Post-turn progression is applied by the same canonical event processor
          // used for AI proposals. A rejected handler cannot leak partial XP/mastery.
          const progressionEventId = 'gameplay:turn:' + (Math.max(0, Math.floor(Number(this.state.n) || 0)) + 1) + ':post-turn-progression';
          const progressionQueued = queueCampaignEvent(this.state, {
            id: progressionEventId, type: 'gameplay.post_turn.progression',
            minute: Math.max(0, Number(this.state.t) || 0),
            actorId: 'character:protagonist',
            participantIds: ['character:protagonist'], visibility: 'private',
            consequence: { type: 'gameplay.post_turn.progression', payload: {
              input: cleanInput.slice(0, 12000), allowPractice: !cleanInput.startsWith('[BEGIN]')
            }}
          });
          if (!progressionQueued.ok) throw new Error('Post-turn progression could not be queued: ' + String(progressionQueued.reason || 'unknown'));
          const progressionApplied = processCampaignEvent(this.state, progressionEventId);
          if (!progressionApplied.ok) throw new Error('Post-turn progression was rejected: ' + String(progressionApplied.reason || 'unknown'));
          const progressionResult = progressionApplied.result || {};
          for (const event of (progressionResult.progressionEvents || []).filter(item => item?.type === 'stage_advanced' || item?.metadata?.abilityId)) {
            if (typeof notify === 'function') notify(event.description || (event.metadata?.abilityId ? 'A new ability has been unlocked.' : 'A skill mastery stage advanced.'), 'success');
          }
          if (Array.isArray(progressionResult.log)) outLog.push(...progressionResult.log);
          scanStyleCooldown(this.state, outText, this.cfg);   // S16: record watched words used this turn

          if (this.state.options?.autoBondSync !== false && !outLog.some(entry => String(entry).startsWith('bond:'))) {
            const relUpdates = await syncRelationshipsFromTurn(this.state, cleanInput, outText);
            if (relUpdates.length) {
              outLog.push(`bonds:${relUpdates.join(', ')}`);
            }
          }

          const simEvents = simulateWorldElapsed(this.state, this.state.t || 0, this.cfg);
          if (simEvents.length) outLog.push(`world:${simEvents.length} off-screen event${simEvents.length === 1 ? '' : 's'}`);

          const nextId = (turns.length ? Math.max(...turns.map(t => Number(t.id) || 0)) : 0) + 1;
          this.state.n = nextId;
          const newTurn = {
            id: nextId,
            input: cleanInput,
            text: outText,
            thinking: outThinking,
            log: outLog,
            clock: formatClock(this.state, this.state.t || 0)
          };
          await put('turns', newTurn);

          // The turn list is already known; avoid a second full IndexedDB read.
          // Entity records may have been patched by the model, so refresh that store.
          const updatedTurns = turns.concat(newTurn);
          const updatedEnts = await all('ents');

          if (this.cfg.extraMemoryEnabled !== false) {
            const interval = cl(Math.round(Number(this.cfg.extraMemoryInterval) || 3), 1, 20);
            const lastSync = Number(this.state.extraMemory?.lastSyncTurn) || 0;
            if ((nextId - lastSync) >= interval || nextId === 1) {
              this.state.extraMemory = {
                text: buildExtraMemorySnapshot(this.state, updatedTurns, updatedEnts, Number(this.cfg.memoryMaxTokens) || 24000),
                lastSyncTurn: nextId,
                updatedClock: formatClock(this.state, this.state.t || 0)
              };
            }
          }

          if (!Array.isArray(this.state.nextChoices) || !this.state.nextChoices.length) {
            this.state.nextChoices = deriveDynamicSuggestions(this.state, updatedTurns, updatedEnts).map(s => s.action);
          }

          // Background: fill blank dossiers of NPCs mentioned this turn (one per turn, only if a model is configured).
          if (this.cfg.autoDossier !== false && hasKey && effectiveNarrationModel) {
            this.autoFillMentionedDossiers(outText).catch(() => {});
          }

          if (this.cfg.autoSave !== false) {
            await this.save();
          }
          this._anchorLatest = true;   // paint() pins this turn's player message after the reply lands
          this.scheduleSlotAutosave();

          // S7: offer Keep/Rename for any new name that clashed with the roster (after the turn is saved)
          const clashes = this.pendingNameClash;
          this.pendingNameClash = null;
          if (clashes?.length) setTimeout(() => { this.reviewNameClashes(clashes).catch(() => {}); }, 500);
        } catch (err) {
          this.err = err?.message || String(err);
          this.failedInput = cleanInput;   // stays on screen (red) so it can be retried or edited
          if (transactionSnapshot) {
            try {
              this.state = normalizeState(transactionSnapshot.state);
              for (const t of await all('turns')) await del('turns', t.id);
              for (const t of transactionSnapshot.turns) await put('turns', t);
              await this.restoreEntities(transactionSnapshot.ents);
              await this.restoreCodex(transactionSnapshot.codex);
              this.undoStack = transactionSnapshot.undoStack;
              await this.saveUndoHistory();
              await this.save();
            } catch (rollbackErr) {
              this.err += ` | Rollback warning: ${rollbackErr?.message || rollbackErr}`;
            }
          }
        } finally {
          this.busy = false;
          this.pendingInput = '';
          this.paint();
        }
      },

      // undoes and regenerates the last turn
      async redoLastTurn() {
        if (this.busy) return;
        const turns = (await all('turns')).sort((a, b) => a.id - b.id);
        const last = turns[turns.length - 1];
        if (!last) {
          notify('No turn to regenerate');
          return;
        }
        const outer = {
          state: clone(this.state), turns: clone(turns),
          ents: clone(await all('ents')), codex: clone(await all('codex')),
          undoStack: clone(this.undoStack || [])
        };
        try {
          const savedInput = last.input;
          await del('turns', last.id);
          if (this.undoStack.length) {
            const snap = this.undoStack.pop();
            this.state = parseSnap(snap.state);
            if (snap.ents) await this.restoreEntities(snap.ents);
            if (snap.codex) await this.restoreCodex(snap.codex);
            await this.saveUndoHistory();
          }
          this.err = '';
          await this.play(savedInput);
          if (this.err) throw new Error(this.err);
        } catch (err) {
          this.state = normalizeState(outer.state);
          for (const t of await all('turns')) await del('turns', t.id);
          for (const t of outer.turns) await put('turns', t);
          await this.restoreEntities(outer.ents);
          await this.restoreCodex(outer.codex);
          this.undoStack = outer.undoStack;
          await this.saveUndoHistory();
          await this.save();
          this.err = `Turn regeneration was rolled back: ${err?.message || err}`;
          this.paint();
        }
      },

      // edits an earlier input and replays from there
      async editTurnAndContinue(turnId, newInputText) {
        if (this.busy) return;
        const targetId = Number(turnId);
        const turns = (await all('turns')).sort((a, b) => a.id - b.id);
        const targetIndex = turns.findIndex(t => Number(t.id) === targetId);
        if (targetIndex < 0) {
          notify('That turn no longer exists');
          return;
        }
        const prefix = turns.slice(0, targetIndex);
        const samePrefix = snap => Array.isArray(snap?.turns) &&
          snap.turns.length === prefix.length &&
          snap.turns.every((t, i) => Number(t.id) === Number(prefix[i]?.id));
        const snapIndex = (this.undoStack || []).findIndex(samePrefix);
        if (snapIndex < 0) {
          notify('Cannot safely edit this turn: its pre-turn state is outside the retained undo history.');
          return;
        }
        // Keep a second checkpoint around the destructive edit itself. play() has
        // its own turn-level rollback, but that checkpoint is taken after this
        // method removes the edited turn and all later turns.
        const outer = {
          state: clone(this.state), turns: clone(turns),
          ents: clone(await all('ents')), codex: clone(await all('codex')),
          undoStack: clone(this.undoStack || [])
        };
        try {
          const snap = this.undoStack[snapIndex];
          this.state = parseSnap(snap.state);
          await this.restoreEntities(snap.ents || []);
          if (Array.isArray(snap.codex)) await this.restoreCodex(snap.codex);
          for (const t of turns) if (Number(t.id) >= targetId) await del('turns', t.id);
          this.undoStack = this.undoStack.slice(0, snapIndex);
          await this.saveUndoHistory();
          this.err = '';
          await this.play(newInputText);
          if (this.err) throw new Error(this.err);
        } catch (err) {
          this.state = normalizeState(outer.state);
          for (const t of await all('turns')) await del('turns', t.id);
          for (const t of outer.turns) await put('turns', t);
          await this.restoreEntities(outer.ents);
          await this.restoreCodex(outer.codex);
          this.undoStack = outer.undoStack;
          await this.saveUndoHistory();
          await this.save();
          this.err = `Turn edit was rolled back: ${err?.message || err}`;
          this.paint();
        }
      },
    });
