// app methods: undo stack and lore autosave.
// ------------------------------------------------------------
    // Undo history, entity restore, lore autosave.
    // Attached to `app` so it lives in its own file; methods still run with `this` = app.
    Object.assign(app, {
      // debounced save of lorebook edits
      scheduleLoreSave() {
        clearTimeout(this._loreSaveTimer);
        this._loreSaveTimer = setTimeout(() => this.save().catch(err => notify(`Lore save failed: ${err.message}`)), 250);
      },

      // persists the undo stack
      async saveUndoHistory() {
        this.undoStack = (this.undoStack || []).slice(-10);
        await put('kv', { k: 'undo', v: this.undoStack });
      },

      // restores entities from an undo snapshot
      async restoreEntities(entsSnapshot = []) {
        if (!Array.isArray(entsSnapshot)) return;
        for (const existing of await all('ents')) {
          await del('ents', existing.id);
        }
        for (const item of entsSnapshot) {
          if (item && item.id) await put('ents', item);
        }
      },
    });
