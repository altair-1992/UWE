// app methods: codex record CRUD.
// ------------------------------------------------------------
    // Codex record add/edit/delete/restore.
    // Attached to `app` so it lives in its own file; methods still run with `this` = app.
    Object.assign(app, {
      // prompt UI to add a codex record
      async addCodexRecord(category) {
        const title = await uiPrompt('Record name:');
        if (title === null || !title.trim()) return;
        const subtype = await uiPrompt('Type / subtype (optional):', 'General');
        if (subtype === null) return;
        const description = await uiPrompt('Description / canonical details (optional):', '');
        if (description === null) return;
        const rawTags = await uiPrompt('Tags, separated by commas (optional):', '');
        if (rawTags === null) return;
        const statusInput = await uiPrompt('Record status: canon, rumour, or draft', 'canon');
        if (statusInput === null) return;
        const status = ['canon', 'rumour', 'draft'].includes(statusInput.trim().toLowerCase()) ? statusInput.trim().toLowerCase() : 'canon';
        const id = (globalThis.crypto?.randomUUID?.() || `cdx_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 9)}`);
        const now = new Date().toISOString();
        await put('codex', { id, category, subtype: String(subtype).trim().slice(0, 80) || 'General', title: title.trim().slice(0, 120), description: description.trim().slice(0, 4000), tags: rawTags.split(',').map(x => x.trim()).filter(Boolean).slice(0, 20), status, createdAt: now, updatedAt: now });
        this.paint();
      },

      // edit a codex record
      async editCodexRecord(id) {
        const record = (await all('codex')).find(x => x.id === id);
        if (!record) return;
        const title = await uiPrompt('Record name:', record.title || '');
        if (title === null || !title.trim()) return;
        const subtype = await uiPrompt('Type / subtype:', record.subtype || 'General');
        if (subtype === null) return;
        const description = await uiPrompt('Description / canonical details:', record.description || '');
        if (description === null) return;
        const rawTags = await uiPrompt('Tags, separated by commas:', (record.tags || []).join(', '));
        if (rawTags === null) return;
        const statusInput = await uiPrompt('Record status: canon, rumour, or draft', record.status || 'canon');
        if (statusInput === null) return;
        const status = ['canon', 'rumour', 'draft'].includes(statusInput.trim().toLowerCase()) ? statusInput.trim().toLowerCase() : 'canon';
        await put('codex', { ...record, title: title.trim().slice(0, 120), subtype: subtype.trim().slice(0, 80) || 'General', description: description.trim().slice(0, 4000), tags: rawTags.split(',').map(x => x.trim()).filter(Boolean).slice(0, 20), status, updatedAt: new Date().toISOString() });
        this.paint();
      },

      // delete a codex record
      async deleteCodexRecord(id) {
        const record = (await all('codex')).find(x => x.id === id);
        if (!record || !await uiConfirm(`Delete codex record "${record.title}"?`)) return;
        await del('codex', id);
        this.paint();
      },

      // restore codex from an undo snapshot
      async restoreCodex(records = []) {
        for (const existing of await all('codex')) await del('codex', existing.id);
        for (const item of records) if (item?.id) await put('codex', item);
      },
    });
