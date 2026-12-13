// app methods: buildPrompt (what the model sees) and applyAIPatch (what the model's answer changes).
// ------------------------------------------------------------
    // Prompt assembly and AI patch application.
    // Attached to `app` so it lives in its own file; methods still run with `this` = app.
    Object.assign(app, {
      // BUILDS THE AI REQUEST {sys, msgs}. DEBUG: log it to see exactly what the model receives
      buildPrompt(input, turns, ents, codex = []) {
        const S = this.state;
        sanitizeCampaignState(S);
        const W = getWorld(S);
        const c = S.char;
        const st = getStage(S);
        const lenMap = {
          short: 'Keep the response concise (1–2 crisp paragraphs).',
          medium: 'Write a balanced narrative response (2–4 rich paragraphs).',
          long: 'Write an expansive, richly detailed scene (4–6 paragraphs).'
        };
        const customLen = String(this.cfg.customResponseLength || '').trim().slice(0, 180);
        const lenHint = this.cfg.responseLength === 'custom'
          ? (customLen
              ? `Custom response length: ${customLen}. Follow this length target as closely as practical without padding or sacrificing coherence.`
              : 'Use a moderately detailed response of approximately 3–5 paragraphs.')
          : (lenMap[this.cfg.responseLength] || lenMap.medium);

        const allPrompts = normalizeSystemPrompts(this.cfg.systemPrompts).filter(p => p.enabled && p.text.trim());
        const styleRules = ensureStyleRules(this.cfg);   // S19 defaults; safe for old saves
        const styleStaticOn = styleStaticCopiesActive(this.cfg);   // S20: static protocols enabled?
        const firstSysPrompts = allPrompts.filter(p => p.position === 'first' && p.role === 'system');
        const firstUserPrompts = allPrompts.filter(p => p.position === 'first' && p.role === 'user');
        const inChatPrompts = allPrompts.filter(p => p.position === 'in_chat');
        const lastSysPrompts = allPrompts.filter(p => p.position === 'last' && p.role === 'system');
        const lastUserPrompts = allPrompts.filter(p => p.position === 'last' && p.role === 'user');

        const activeRules = (S.worldRules || W.defaultRules || '').trim();
        const narrativePreferences=S.worldComposition?.selection?.narrativePreferences||S.worldComposition?.narrativePreferences||null;
        const agencyGuidance=({
          strict:'Only narrate actions, thoughts and decisions the player explicitly supplied; stop at every meaningful choice.',
          guided:'You may add brief sensory continuity and involuntary reactions, but never invent the protagonist’s intentional actions, thoughts or decisions.',
          cinematic:'You may describe the execution and sensory framing of player-declared actions, but never choose the action, its intent or bypass validated outcomes.'
        })[narrativePreferences?.playerAgency||'strict'];
        const narrativePreferencePrompt=narrativePreferences&&typeof narrativePreferences==='object'
          ? `Campaign narrative preferences (presentation only): ${JSON.stringify(narrativePreferences)}. ${agencyGuidance} Never bypass world rules/permissions or reveal information outside character knowledge.`
          : '';
        const extraMemBudget = cl(Math.round(Number(this.cfg.memoryMaxTokens) || 24000), 1024, 96000);
        const extraMemText = this.cfg.extraMemoryEnabled !== false && S.extraMemory?.text
          ? trimTextToTokenBudget(S.extraMemory.text, extraMemBudget)
          : '';
        const latestRecap = (S.recaps && S.recaps.length) ? S.recaps[0] : null;
        const promptScanText = `${input || ''}\n${(turns || []).slice(-4).map(t => `${t.input || ''} ${t.text || ''}`).join('\n')}`.toLowerCase();
        // cheat text budget: the short layer is always sent; the long "full details" only when relevant (mention, early turn, every 10th turn, or forced in Settings)
        const cheatCtx = (() => {
          const ch = S.char?.cheat; if (!ch) return {};
          const kw = [ch.name, ch.type, ch.secretName].join(' ').toLowerCase().split(/[^a-z0-9\u00c0-\uffff]+/).filter(w => w.length >= (/[\u3000-\u9fff]/.test(w) ? 2 : 4));
          const turnNo = Number(S.n) || 0;
          return { maxTokens: Number(this.cfg.cheatMaxTokens) || 800, fullMaxTokens: Number(this.cfg.cheatFullMaxTokens) || 12000,
            includeFull: this.cfg.cheatAlwaysFull === true || kw.some(w => promptScanText.includes(w)) || turnNo <= 2 || turnNo % 10 === 0 };
        })();
        const matchedLore = (S.lorebook || []).filter(entry => {
          if (!entry || entry.enabled === false || !entry.content.trim()) return false;
          const keys = String(entry.keywords || '').split(',').map(k => k.trim().toLowerCase()).filter(Boolean);
          if (!keys.length) return true;
          return keys.some(k => promptScanText.includes(k));
        });

        const sys = [
          firstSysPrompts.length
            ? firstSysPrompts.map(p => `[${p.title}]: ${p.text.trim()}`).join('\n')
            : '',
          `You are ${this.cfg.aiName || 'Narrator'}, the game master for "${W.name}" (${W.genre}).`,
          W.narrationDirective || '',
          S.worldPremise ? `World Premise: ${S.worldPremise}` : '',
          W.lore?.canon?.length ? `Preset Canon (fixed facts of this world; never contradict): ${W.lore.canon.join(' ')}` : '',
          W.lore?.tone ? `Tone: ${W.lore.tone}.${W.lore.tropes?.length ? ` Familiar tropes to draw on when fitting: ${W.lore.tropes.join(', ')}.` : ''}` : '',
          activeRules ? `World Rules & Canon: ${activeRules}` : '',
          narrativePreferencePrompt,
          c ? `Protagonist: ${c.name}, Age ${getAge(S)}, Origin: ${c.origin}, ${W.progression?.name || 'Stage'}: ${st.info.name}, Location: ${atlasLocationPath(S) || c.loc}, Naming Convention: ${S.options?.namingConvention || 'English'}.` : '',
          c?.persona ? `Persona & Build: ${c.persona.archetype || ''} (${c.persona.temperament || ''}) · Body: ${c.persona.body || '—'} · Aptitude: ${c.persona.aptitude || '—'} · Profession: ${c.persona.profession || '—'}. Ambition: ${c.persona.ambition || ''}.` : '',
          c ? `Traits: ${c.traitA || 'None'} / ${c.traitB || 'None'}.` : '',
          c && Object.keys(c.extras || {}).length ? `Genre-specific protagonist details: ${Object.values(c.extras).map(x => `${x.label}: ${x.value}`).join('; ')}.` : '',
          c?.cheat ? `Protagonist Special Cheat / Unique Advantage (player-authored canon): ${describeCheat(c.cheat, cheatCtx)}. Honor its stated rules, costs and limits; do not invent extra powers or advance its development except through its defined conditions or earned events.` : '',
          c?.secretInheritance?.enabled ? `Separate Secret Inheritance (not automatically a cheat or power): ${describeSecretInheritance(c.secretInheritance,{maxTokens:5000,fullMaxTokens:8000,includeFull:cheatCtx.includeFull})}. Preserve its lineage, history, claims, obligations and concealed truths. Keep undiscovered information hidden from characters who have no plausible way to know it.` : '',
          c ? `Attributes: ${JSON.stringify(c.attrs)}. Resources: ${JSON.stringify(c.res)}. Tension: ${c.tension}/100.` : '',
          c?.characterProfile?.abilities?.length ? `Character Ability Access (authoritative): ${c.characterProfile.abilities.map(a => `${a.name} [${typeof canUweCharacterUseAbility === 'function' && canUweCharacterUseAbility(c.characterProfile, a.id) ? 'AVAILABLE' : 'LOCKED'}${a.unlockRequirement ? '; requirement: ' + a.unlockRequirement : ''}]`).join('; ')}. Only use abilities marked AVAILABLE. LOCKED abilities cannot be activated, narrated as successfully used, or treated as owned until the game state explicitly unlocks them.` : '',
          S.family?.spouses?.length ? `Spouses/Partners: ${S.family.spouses.map(s => s.name).join(', ')}.` : '',
          Object.keys(S.rel || {}).length ? `Active Relationships: ${Object.values(S.rel).slice(0, 12).map(r => `${r.name} (${r.role}, aff:${r.affection ?? '—'}, trust:${r.trust ?? '—'})`).join(', ')}.` : '',
          (normalizeSocialLinks(S).length ? `NPC Social Network (these are established links; do not invent, reverse or alter family roles without a recorded event):\n${S.socialLinks.filter(x => x.revealed !== false).slice(0, 80).map(x => `• ${socialParticipantName(S, x.fromId)} — ${x.type.replace('_', ' ')} — ${socialParticipantName(S, x.toId)}${x.notes ? `; ${x.notes}` : ''}`).join('\n')}` : ''),
          surnameRuleLine(S) ? `Surnames: ${surnameRuleLine(S)}` : '',
          householdSeedLine(S, W, this.cfg) ? `Household Seeds: ${householdSeedLine(S, W, this.cfg)}` : '',
          Object.values(normalizeNpcDossiers(S)).length ? trimTextToTokenBudget(`Known Character Dossiers (treat blank fields as unknown; do not invent established biography or silently alter a recorded status):\n${Object.values(S.npcRecords).slice(0, 30).map(n => `• ${n.name} [${n.status || 'Active'}] — age: ${n.age ?? 'unknown'}; gender: ${n.gender || 'unknown'}; appearance: ${n.appearance || 'unknown'}; personality: ${n.personality || 'unknown'}; ambition: ${n.ambition || 'unknown'}; background: ${n.background || 'unknown'}; progression: ${n.progression || 'unknown'}; abilities: ${n.abilities || 'unknown'}; faction: ${n.faction || 'none recorded'}; location: ${n.location || 'unknown'}; history: ${n.history || 'none recorded'}`).join('\n')}`, 6000) : '',
          styleRules.names ? nameRosterPromptLine(S, 40, styleStaticOn, codex.filter(r => r && (r.category === 'ents' || r.category === 'bonds')).map(r => r.title)) : '',
          styleRules.names ? nameBankLine(S, { bannedNames: styleRules.bannedNames, allowlist: styleRules.allowlist, watchlist: styleRules.watchlist, allowlistMode: styleRules.allowlistMode }) : '',
          stylePromptBlock(S, W, this.cfg),
          titleRegistersFor(W) ? `Title Registers for this setting: ${titleRegistersFor(W).join(', ')}. ${SCENE_REGISTER_RULE}` : '',
          Object.keys(S.worldSim?.factions || {}).length ? `Known Factions: ${Object.values(S.worldSim.factions).map(f => `${f.name} [priority: ${f.goal || 'unspecified'}; stance: ${f.stance || 'neutral'}]`).join('; ')}.` : '',
          Object.keys(S.worldSim?.diplomacy || {}).length ? `Recorded Diplomacy (scores -100 to +100): ${Object.values(S.worldSim.diplomacy).map(d => `${d.aName} ↔ ${d.bName}: ${d.score}`).join('; ')}.` : '',
          Object.keys(S.worldSim?.settlements || {}).length ? `Known Settlements: ${Object.values(S.worldSim.settlements).map(x => `${x.name} (${x.region}; owner: ${S.worldSim.factions[x.ownerFactionId]?.name || 'independent'}; population: ${x.population}; prosperity: ${x.prosperity}/100; security: ${x.security}/100)`).join('; ')}.` : '',
          ents.length ? `Known Entities: ${ents.slice(0, 20).map(e => `${e.name} (${e.type})`).join(', ')}.` : '',
          codex.length ? `User-maintained Codex Records (canon = established fact; rumour = unverified information; draft = not yet established and must not be asserted as fact):\n${codex.slice(0, 60).map(r => `• [${r.category}/${r.subtype || 'General'}] ${r.title}: ${r.description || ''} [${r.status || 'canon'}]`).join('\n')}` : '',
          (S.worldSim?.events || []).filter(e => e.canonStatus === 'confirmed').length ? `Confirmed Off-Screen World Events (these are campaign canon):\n${S.worldSim.events.filter(e => e.canonStatus === 'confirmed').slice(-8).map(e => `• ${e.clock || formatClock(S, e.minute || 0)} — ${e.summary}`).join('\n')}` : '',
          (S.worldSim?.events || []).filter(e => !e.canonStatus || e.canonStatus === 'unconfirmed').length ? `Unconfirmed Off-Screen Reports (treat as rumours/proposals, not established facts; do not assume their consequences occurred):\n${S.worldSim.events.filter(e => !e.canonStatus || e.canonStatus === 'unconfirmed').slice(-5).map(e => `• ${e.clock || formatClock(S, e.minute || 0)} — ${e.summary}`).join('\n')}` : '',
          matchedLore.length ? `Active Lorebook Entries:\n${matchedLore.map(l => `• ${l.title}: ${l.content.trim()}`).join('\n')}` : '',
          latestRecap ? `Latest Chronicle Recap (Turns ${latestRecap.fromTurn}–${latestRecap.toTurn}):\n${latestRecap.text}` : '',
          extraMemText ? `Extra Long-Term Memory:\n${extraMemText}` : '',
          lenHint,
          this.cfg.customPrompt ? `Custom Style Directives: ${this.cfg.customPrompt}` : '',
          lastSysPrompts.length
            ? lastSysPrompts.map(p => `[${p.title}]: ${p.text.trim()}`).join('\n')
            : '',
          'Return vivid second-person narrative prose. Optionally end with a ```patch {...} ``` JSON block containing minutes (integer in-world elapsed minutes for this turn), xpDelta, tensionDelta, loc (current location name), locParent (the larger place that contains it, such as the dungeon, secret realm, gate or city; include it whenever the location is inside another place), res, attrs, items, techniques, bonds, milestones, cheat ({stage, note} only when the protagonist cheat genuinely advances), or nextChoices (2 to 4 concise, context-specific next actions for the player).'
        ].filter(Boolean).join('\n\n') + '\n\n' + promptExtras(this);

        const ctxCount = cl(Math.round(Number(this.cfg.contextTurns) || 3), 1, 20);
        const recent = turns.slice(-ctxCount);
        const msgs = [];

        for (const p of firstUserPrompts) {
          msgs.push({ role: 'user', content: `[${p.title}]\n${p.text.trim()}` });
        }

        const midIdx = Math.max(0, recent.length - 1);
        recent.forEach((t, idx) => {
          if (idx === midIdx && inChatPrompts.length) {
            const sysMid = inChatPrompts.filter(p => p.role === 'system').map(p => `[${p.title}]: ${p.text.trim()}`).join('\n');
            const usrMid = inChatPrompts.filter(p => p.role === 'user').map(p => `[${p.title}]: ${p.text.trim()}`).join('\n');
            if (sysMid) msgs.push({ role: 'user', content: `[SCENE CONTEXT NOTE]\n${sysMid}` });
            if (usrMid) msgs.push({ role: 'user', content: usrMid });
          }
          if (t.input) msgs.push({ role: 'user', content: t.input });
          if (t.text) msgs.push({ role: 'assistant', content: t.text });
        });

        if (!recent.length && inChatPrompts.length) {
          for (const p of inChatPrompts) {
            msgs.push({ role: 'user', content: `[${p.title}]\n${p.text.trim()}` });
          }
        }

        msgs.push({ role: 'user', content: input });

        for (const p of lastUserPrompts) {
          msgs.push({ role: 'user', content: `[${p.title}]\n${p.text.trim()}` });
        }

        return { sys, msgs };
      },

      // parses the reply's ```patch block, advances time, applies XP/resources/items/bonds. DEBUG: AI changes missing/odd start here
      async applyAIPatch(rawReply, userInput) {
        const S = this.state;
        const c = S.char;
        const log = [];
        const nameClashes = [];   // S7: new names to offer Keep/Rename after the turn
        const flagNameClash = (name, entityId) => {
          const chk = this.nameCheck(name);
          if (!chk.issues.length) return;
          log.push(`name⚠ ${name}: ${chk.issues.map(i => i.message).join('; ')}${chk.suggestions.length ? ` (try ${chk.suggestions.join(', ')})` : ''}`);
          nameClashes.push({ name, entityId: entityId || '', issues: chk.issues, suggestions: chk.suggestions, hard: chk.hard });
        };
        let cleanText = String(rawReply || '');
        let parsedPatch = null;

        // Pick the LAST fenced block that looks like a JSON object (so narrative
        // code fences are left alone), then drop any unterminated patch fence so a
        // truncated reply never leaks raw JSON into the story.
        let patchMatch = null;
        {
          const fenceRe = /```(patch|json)?\s*([\s\S]*?)```/gi;
          let fm;
          while ((fm = fenceRe.exec(cleanText))) {
            if (fm[2].trim().startsWith('{')) patchMatch = fm;
          }
        }
        if (patchMatch) {
          cleanText = cleanText.replace(patchMatch[0], '').trim();
          const rawJson = patchMatch[2].trim();
          try {
            parsedPatch = sanitizeAIPatch(S, JSON.parse(rawJson));
          } catch (_) {
            try { parsedPatch = sanitizeAIPatch(S, JSON.parse(rawJson.replace(/,\s*([}\]])/g, '$1'))); }
            catch (__) { parsedPatch = null; }
          }
        }
        cleanText = cleanText.replace(/```(?:patch|json)\s*\{[^`]*$/i, '').trim();

        const stepMins = estimateStepMins(userInput, cleanText, parsedPatch?.minutes, S);
        S.n = (S.n || 0) + 1;
        S.t = (S.t || 0) + stepMins;
        log.push(`+${stepMins}m`);
        const idleK = isIdleInput(userInput) ? MECHANIC_LIMITS.idleGainScale : 1;   // idle turns get tiny XP/resource gains

        if (parsedPatch && typeof parsedPatch === 'object') {
          const patchOperations = [];
          if (c && Number.isFinite(Number(parsedPatch.xpDelta))) {
            const delta = parsedPatch.xpDelta > 0 ? Math.round(parsedPatch.xpDelta * idleK) : parsedPatch.xpDelta;
            patchOperations.push({type:'character.xp_award',payload:{delta}});
          }
          if (c && Number.isFinite(Number(parsedPatch.tensionDelta))) {
            patchOperations.push({type:'character.tension_delta',payload:{delta:cl(Math.round(Number(parsedPatch.tensionDelta)),-25,25)}});
          }
          if (c && parsedPatch.loc && typeof parsedPatch.loc === 'string') {
            patchOperations.push({type:'atlas.place_register',payload:{name:parsedPatch.loc,parentName:parsedPatch.locParent||'',visited:true,setCurrent:true}});
          }
          if (c && parsedPatch.res && typeof parsedPatch.res === 'object') {
            for (const [resourceId, value] of Object.entries(parsedPatch.res)) {
              patchOperations.push({type:'character.resource_delta',payload:{resourceId,delta:value>0?Math.round(value*idleK):value}});
            }
          }
          if (c && parsedPatch.attrs && typeof parsedPatch.attrs === 'object') {
            for (const [attributeId, delta] of Object.entries(parsedPatch.attrs)) patchOperations.push({type:'character.attribute_delta',payload:{attributeId,delta}});
          }
          if (Array.isArray(parsedPatch.items)) {
            for (const item of parsedPatch.items) {
              const name=typeof item==='string'?item:item?.name;
              if(name)patchOperations.push({type:'inventory.item_add',payload:{name,category:item?.category||'Gear',powerBonus:item?.powerBonus,qty:item?.qty,equipped:item?.equipped}});
            }
          }
          if (Array.isArray(parsedPatch.techniques)) {
            for (const technique of parsedPatch.techniques) {
              const name=typeof technique==='string'?technique:technique?.name;
              if(name)patchOperations.push({type:'inventory.technique_add',payload:{name,kind:technique?.kind||'Art',rank:technique?.rank||'Tier I',mastery:technique?.mastery,powerBonus:technique?.powerBonus}});
            }
          }
          if (parsedPatch.marketMood) patchOperations.push({type:'economy.market_mood',payload:{mood:parsedPatch.marketMood}});

          let patchAccepted=true;
          if(patchOperations.length){
            const patchEventId=`gameplay:turn:${S.n}:patch`;
            const queued=queueCampaignEvent(S,{id:patchEventId,type:'gameplay.patch',minute:S.t,actorId:'character:protagonist',participantIds:['character:protagonist'],visibility:'private',consequence:{type:'gameplay.patch.batch',payload:{operations:patchOperations}}});
            const processed=queued.ok?processCampaignEvent(S,patchEventId):queued;
            patchAccepted=!!processed.ok;
            if(!patchAccepted)log.push(`patch:rejected:${processed.reason||'unknown'}`);
            else{
              for(const entry of processed.result?.results||[]){
                const result=entry.result||{};
                if(entry.type==='character.xp_award'&&result.amount)log.push(`xp${result.amount>=0?'+':''}${result.amount}`);
                else if(entry.type==='character.tension_delta'&&result.delta)log.push(`tension${result.delta>=0?'+':''}${result.delta}`);
                else if(entry.type==='character.resource_delta'&&result.delta)log.push(`${resLabel(S,patchOperations.find(op=>op.type===entry.type&&op.payload.resourceId)?.payload.resourceId||'resource')}${result.delta>=0?'+':''}${result.delta}`);
                else if(entry.type==='character.attribute_delta'&&result.delta)log.push(`${attrLabel(S,patchOperations.find(op=>op.type===entry.type&&op.payload.attributeId)?.payload.attributeId||'attribute')}${result.delta>=0?'+':''}${result.delta}`);
                else if(entry.type==='atlas.place_register')log.push(`loc:${result.name}`);
                else if(entry.type==='inventory.item_add'&&!result.duplicate)log.push(`item:+${result.name}`);
                else if(entry.type==='inventory.technique_add'&&!result.duplicate)log.push(`art:+${result.name}`);
                else if(entry.type==='economy.market_mood')log.push(`market:${result.mood}`);
              }
            }
          }
          if(patchAccepted){
          if (parsedPatch.cheat && S.char?.cheat) {
            // the AI may only move the cheat to a stage the player's list defines (case-insensitive match)
            const cheatStages = S.char.cheat.stages || CHEAT_DEFAULT_STAGES;
            const cheatHit = parsedPatch.cheat.stage ? cheatStages.find(x => x.toLowerCase() === String(parsedPatch.cheat.stage).toLowerCase()) : null;
            const currentIndex=cheatStages.findIndex(x=>String(x).toLowerCase()===String(S.char.cheat.stage||'').toLowerCase());
            const requestedIndex=cheatStages.indexOf(cheatHit);
            if (cheatHit && requestedIndex===currentIndex+1) { S.char.cheat.stage = cheatHit; log.push(`cheat:${cheatHit}`); }
            if (parsedPatch.cheat.note) addMilestone(S, `Cheat: ${S.char.cheat.name || S.char.cheat.type || 'Hidden Gift'}`, parsedPatch.cheat.note);
          }
          if (Array.isArray(parsedPatch.milestones)) {
            for (const m of parsedPatch.milestones) {
              const title = typeof m === 'string' ? m : m?.title;
              const detail = typeof m === 'object' ? (m?.detail || '') : '';
              if (title) addMilestone(S, title, detail);
            }
          }
          if (Array.isArray(parsedPatch.bonds)) {
            for (const b of parsedPatch.bonds) {
              const bName = cleanLabel(b?.name, 100);
              if (!bName) continue;
              const slug = stableNameSlug(bName, 'npc').replace(/^-|-$/g, '');
              if (!slug) continue;
              const npcId = `npc:${slug}`;
              const prev = S.rel[npcId] || {};
              if (!prev.name) flagNameClash(bName, npcId);
              const proposedRole = cleanLabel(b.role, 40).toLowerCase();
              const role = BOND_TYPES.includes(proposedRole)
                ? proposedRole
                : (prev.role || 'ally');
              const affDelta = Number(b.affectionDelta) || 0;
              const trDelta = Number(b.trustDelta) || 0;
              const nextAff = cl((Number(prev.affection) || 55) + affDelta, 0, 100);
              const nextTrust = cl((Number(prev.trust) || 55) + trDelta, 0, 100);
              const activeRole = prev.manualRole ? prev.role : role;
              S.rel[npcId] = {
                ...prev,
                name: prev.name || bName,
                role: activeRole,
                stance: cleanLabel(b.stance, 60) || relationshipText(prev.stance, ROMANTIC_BOND_ROLES.has(activeRole) ? 'Deeply Attached' : 'Allied'),
                affection: nextAff,
                trust: nextTrust,
                status: 'Active',
                notes: cleanLabel(b.note, 240) || relationshipText(prev.notes, ''),
                updatedClock: formatClock(S, S.t || 0)
              };
              if (activeRole === 'wife' || activeRole === 'spouse') {
                syncSpouseRecord(S, npcId, bName, activeRole === 'wife' ? 'Wife' : 'Spouse');
              }
              await put('ents', { id: npcId, type: 'npc', name: bName });
              log.push(`bond:${bName}(${activeRole})`);
              // S11: process family-tie entries -> stub dossier + hidden social link
              if (b?.family) {
                const tieId = ensureFamilyTie(S, npcId, b.family);
                if (tieId) log.push(`family:${b.family.name}(${b.family.relation || 'sibling'})`);
              }
            }
          }
          if (Array.isArray(parsedPatch.children)) {
            for (const ch of parsedPatch.children) {
              const cName = cleanLabel(typeof ch === 'string' ? ch : ch?.name, 100);
              if (cName && !S.family.children.some(x => String(x?.name || '').toLowerCase() === cName.toLowerCase())) {
                flagNameClash(cName, '');
                S.family.children.push({
                  name: cName,
                  age: Number(ch?.age) || 0,
                  aptitude: String(ch?.aptitude || 'Awakening')
                });
                log.push(`child:+${cName}`);
              }
            }
          }
          if (Array.isArray(parsedPatch.names)) {
            normalizeStyleState(S);   // S2: persist minor names the model introduced
            for (const nmRaw of parsedPatch.names) {
              const nm = cleanLabel(typeof nmRaw === 'string' ? nmRaw : nmRaw?.name, 100);
              if (!nm) continue;
              flagNameClash(nm, '');   // check before recording so it does not flag itself
              if (!S.style.names.includes(nm)) S.style.names.push(nm);
            }
          }
          if (Array.isArray(parsedPatch.nextChoices) && parsedPatch.nextChoices.length) {
            S.nextChoices = parsedPatch.nextChoices
              .map(x => String(x || '').trim())
              .filter(Boolean)
              .slice(0, 4);
          } else {
            S.nextChoices = [];
          }
          } else {
            S.nextChoices = [];
          }
        } else {
          S.nextChoices = [];
        }

        if (typeof processDueCampaignEvents === 'function') {
          try {
            const eventBatch = processDueCampaignEvents(S);
            if (eventBatch.processed) log.push(`events:+${eventBatch.processed}`);
            if (eventBatch.rejected) log.push(`events-rejected:${eventBatch.rejected}`);
          } catch (eventError) {
            log.push('events:deferred');
          }
        }

        if (nameClashes.length && this.cfg?.styleRules?.names !== false) this.pendingNameClash = nameClashes;
        return { text: cleanText, log };
      },
    });
