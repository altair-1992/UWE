// app methods: chat-window actions that are new in v1.0a.
// -----------------------------------------------------------
    Object.assign(app, {
      // reverts the whole game (time, location, resources, notes, entities, codex) to just before the given turn; keeps up to 10 turns of history
      async undoToTurn(turnId) {
        if (this.busy) return;
        const turns = (await all('turns')).sort((a, b) => a.id - b.id);
        const idx = turns.findIndex(t => Number(t.id) === Number(turnId));
        if (idx < 0) { notify('That turn no longer exists'); return; }
        const target = turns[idx];
        if (String(target.input || '').startsWith('[BEGIN]')) { notify('The opening scene cannot be undone'); return; }
        const prefix = turns.slice(0, idx);
        const snapIdx = this.undoStack.findIndex(sn => Array.isArray(sn?.turns) && sn.turns.length === prefix.length && sn.turns.every((t, i) => Number(t.id) === Number(prefix[i].id)));
        if (snapIdx < 0) { notify('No snapshot for that turn (only the last 10 turns can be undone)'); return; }
        const count = turns.length - idx;
        if (count > 1 && !(await uiConfirm(`Undo ${count} turns? Time, location, resources and notes go back to before this action.`))) return;
        const snap = this.undoStack[snapIdx];
        for (const t of turns.slice(idx)) await del('turns', t.id);
        this.state = parseSnap(snap.state);
        if (snap.ents) await this.restoreEntities(snap.ents);
        if (snap.codex) await this.restoreCodex(snap.codex);
        this.undoStack.length = snapIdx;
        await this.saveUndoHistory();
        this.draft = String(target.input || '');
        this.err = ''; this.failedInput = '';
        await this.save();
        this.paint();
        notify(count > 1 ? `Undid ${count} turns` : 'Turn undone. Your action is back in the input box.');
      },

      // undoes the most recent turn
      async undoLastTurn() {
        const turns = (await all('turns')).sort((a, b) => a.id - b.id);
        if (turns.length) await this.undoToTurn(turns[turns.length - 1].id); else notify('Nothing to undo');
      },
    });
