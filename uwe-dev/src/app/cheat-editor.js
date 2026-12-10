// app methods: protagonist cheat / secret inheritance card (Status -> Overview) and its editor. New in v1.1.
// DEBUG: card missing -> `app.state.char.cheat` (null = none defined); edits not saved -> editCheat() calls this.save().
// -----------------------------------------------------------
    Object.assign(app, {
      // Status overview keeps special cheat and secret inheritance visibly independent.
      renderCheatCard() {
        const c=this.state?.char?.cheat, si=normalizeSecretInheritance(this.state?.char?.secretInheritance,c);
        const summary=(title,record,kind)=>{
          if(!record)return h('div',{class:'card elev'},h('div',{class:'hdr-kicker'},title),h('div',{class:'m'},`No ${kind} defined.`),h('button',{class:'btn g sm',type:'button',onclick:()=>kind==='cheat'?this.editCheat():this.editSecretInheritance()},`+ Add ${title}`));
          const row=(label,val)=>val?h('div',{class:'m',style:'margin-top:4px'},h('strong',{},label+': '),String(val).slice(0,900)):null;
          return h('div',{class:'card elev'},h('div',{class:'hdr-kicker'},title),h('strong',{},record.name||record.type||`Unnamed ${kind}`),row('Type',record.type),row('Stage',record.stage),row('Effect',record.description),row('Origin',record.source),row('History',record.history),row('Capabilities',record.capabilities),row('Known by',record.knownBy),row('Exposure risk',record.exposureRisk),record.full?h('div',{class:'m'},`Long-form canon: ${record.full.length.toLocaleString()} characters`):null,h('div',{class:'row',style:'margin-top:8px'},h('button',{class:'btn g sm',type:'button',onclick:()=>kind==='cheat'?this.editCheat():this.editSecretInheritance()},'Edit'),kind==='cheat'?h('button',{class:'btn g sm',type:'button',onclick:()=>this.condenseCheat().catch(e=>notify('⚠ '+(e?.message||e),'error'))},'✨ Condense'):null,h('button',{class:'btn g sm',type:'button',onclick:()=>kind==='cheat'?this.removeCheat():this.removeSecretInheritance()},'Remove')));
        };
        return h('div',{class:'status-special-advantages',style:'display:grid;gap:10px'},summary('SPECIAL CHEAT / UNIQUE ADVANTAGE',c,'cheat'),summary('SECRET INHERITANCE',si.enabled?si:null,'inheritance'));
      },

      // opens the cheat form (add or edit) and saves the result
      async editCheat() {
        const S = this.state; if (!S?.char) return;
        const c = { ...emptyCheat(), ...(S.char.cheat || {}) };
        const res = await uiForm(S.char.cheat ? 'Edit Cheat' : 'Add Cheat / Secret Inheritance', [
          { key: 'name', label: 'Cheat name', value: c.name },
          { key: 'type', label: 'Type', value: c.type },
          { key: 'stage', label: 'Stage (' + (c.stages || CHEAT_DEFAULT_STAGES).join(' \u2192 ') + ')', value: c.stage },
          { key: 'stages', label: 'Growth stages in order (comma separated)', value: (c.stages || CHEAT_DEFAULT_STAGES).join(', ') },
          { key: 'description', label: 'What it does', value: c.description, multiline: true, rows: 3 },
          { key: 'limits', label: 'Limits, cost & weaknesses', value: c.limits, multiline: true, rows: 2 },
          { key: 'trigger', label: 'How it grows / unlock conditions', value: c.trigger, multiline: true, rows: 2 },
          { key: 'summary', label: 'Short version (always sent to the narrator; \u2728 Condense can draft it)', value: c.summary, multiline: true, rows: 3 },
          { key: 'full', label: 'Full details (any length: one line to several pages)', value: c.full, multiline: true, rows: 8 },
        ]);
        if (!res) return;
        S.char.cheat = normalizeCheat({ ...res, enabled: true });
        await this.save();
        this.paint();
        notify(S.char.cheat ? 'Cheat saved' : 'Nothing to save');
      },

      // AI drafts the short always-sent version from the whole cheat (long fields and full details); stored in cheat.summary and editable
      async condenseCheat() {
        const c = this.state?.char?.cheat; if (!c) return;
        if (!this.getEffectiveModel('narration') || !(this.cfg.key || '').trim()) { notify('Set up an AI model first (\ud83e\udd16)'); return; }
        notify('Condensing cheat...');
        const src = [`Name: ${c.name}`, `Type: ${c.type}`, `Effect: ${c.description}`, `Limits: ${c.limits}`, `Growth: ${c.trigger}`, c.full ? `Full details:\n${c.full}` : ''].filter(Boolean).join('\n');
        const res = await this.callTextModel('memory', 'You condense an RPG protagonist cheat ability for a narrator prompt. Output ONLY a faithful summary of at most 150 words that keeps every rule, limit, cost, growth condition and secret that matters. No preface.', [{ role: 'user', content: src.slice(0, 120000) }], 600, null, { disableThinking: true });
        const text = String(res?.text || '').trim();
        if (!text) throw new Error('The AI returned nothing to use as a summary.');
        const live = this.state.char?.cheat; if (!live) return;
        live.summary = text.slice(0, 6000);
        await this.save(); this.paint(); notify('Short version saved');
      },

      async editSecretInheritance() {
        const S=this.state;if(!S?.char)return;
        const c=normalizeSecretInheritance(S.char.secretInheritance,S.char.cheat);
        const res=await uiForm(c.enabled?'Edit Secret Inheritance':'Add Secret Inheritance',[
          {key:'name',label:'Inheritance name',value:c.name},{key:'type',label:'Type',value:c.type},
          {key:'source',label:'Origin / source',value:c.source,multiline:true,rows:3},{key:'history',label:'History and lineage',value:c.history,multiline:true,rows:5},
          {key:'nature',label:'True nature',value:c.nature,multiline:true,rows:4},{key:'inheritedAssets',label:'Inherited assets / claims / obligations',value:c.inheritedAssets,multiline:true,rows:4},
          {key:'capabilities',label:'Capabilities (if any)',value:c.capabilities,multiline:true,rows:4},{key:'restrictions',label:'Restrictions and duties',value:c.restrictions,multiline:true,rows:4},
          {key:'awakeningConditions',label:'Awakening / claiming conditions',value:c.awakeningConditions,multiline:true,rows:3},{key:'hiddenTruths',label:'Hidden truths and mysteries',value:c.hiddenTruths,multiline:true,rows:4},
          {key:'knownBy',label:'Who knows',value:c.knownBy,multiline:true,rows:2},{key:'exposureRisk',label:'Consequences if exposed',value:c.exposureRisk,multiline:true,rows:3},{key:'full',label:'Additional full inheritance canon',value:c.full,multiline:true,rows:10}
        ]);
        if(!res)return;S.char.secretInheritance=normalizeSecretInheritance({...res,enabled:true});await this.save();this.paint();notify('Secret inheritance saved independently');
      },
      async removeSecretInheritance(){if(!(await uiConfirm('Remove this secret inheritance?')))return;this.state.char.secretInheritance=emptySecretInheritance();await this.save();this.paint();},

      // removes the cheat after confirmation
      async removeCheat() {
        if (!(await uiConfirm('Remove this cheat from the protagonist?'))) return;
        this.state.char.cheat = null;
        await this.save();
        this.paint();
      }
    });
