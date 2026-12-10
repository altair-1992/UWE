// app methods: NPC dossier, development, life events, bonds, social links.
// ------------------------------------------------------------
    // NPC dossier, development, life-event, bond and social-link editors.
    // Attached to `app` so it lives in its own file; methods still run with `this` = app.
    Object.assign(app, {
      // Advisory name check against the whole campaign roster. Never blocks; returns
      // { issues, hard, suggestions }. Used to nudge the player/AI away from repeats.
      nameCheck(candidate, opts = {}) {
        const used = collectUsedNames(this.state);
        const banned = opts.banned || this.cfg?.styleRules?.bannedNames || [];
        const issues = nameCollisionReport(candidate, used, { ...opts, banned });
        return { issues, hard: issues.some(i => i.level === 'hard'), suggestions: issues.length ? suggestDistinctNames(candidate, used, 3) : [] };
      },

      // S7: after a turn, offer Keep / Rename for any new name that clashed with the roster.
      // Non-blocking: runs after the turn is already committed; Cancel keeps the name.
      async reviewNameClashes(clashes) {
        let changed = false;
        for (const item of (clashes || [])) {
          const hint = item.suggestions.length ? `\n\nDistinct alternatives: ${item.suggestions.join(', ')}.` : '';
          const rename = await uiConfirm(`New name "${item.name}" clashes with the existing roster:\n• ${item.issues.map(i => i.message).join('\n• ')}${hint}\n\nRename it? (Cancel keeps "${item.name}".)`);
          if (!rename) continue;
          const next = cleanLabel(await uiPrompt(`Rename "${item.name}" to:`, item.suggestions[0] || ''), 100);
          if (!next || next === item.name) continue;
          const oldLower = item.name.toLowerCase();
          // back a clash on a dossier with the full editor; otherwise rename the stored record in place
          if (item.entityId && this.state.npcRecords?.[item.entityId]) { await this.editNpcDossier(item.entityId); changed = true; continue; }
          const list = this.state.style?.names || (this.state.style ? (this.state.style.names = []) : []);
          const li = list.findIndex(x => String(x).toLowerCase() === oldLower);
          if (li >= 0) list[li] = next;
          for (const ch of (this.state.family?.children || [])) if (String(ch?.name || '').toLowerCase() === oldLower) ch.name = next;
          const slug = stableNameSlug(item.name, 'npc').replace(/^-|-$/g, '');
          const npcId = `npc:${slug}`;
          if (this.state.rel?.[npcId]) this.state.rel[npcId].name = next;
          if (this.state.npcRecords?.[npcId]) this.state.npcRecords[npcId].name = next;
          changed = true;
        }
        if (changed) { await this.save(); this.paint(); notify('Naming notice reviewed'); }
      },

      // add an NPC dossier
      async addNpcRecord() {
        const name = await uiPrompt('Character / NPC name:');
        const cleanInputName = cleanLabel(name, 120);
        if (!cleanInputName) return;
        const check = this.nameCheck(cleanInputName);
        if (check.issues.length) {
          const hint = check.suggestions.length ? `\n\nDistinct alternatives: ${check.suggestions.join(', ')}.` : '';
          const proceed = await uiConfirm(`"${cleanInputName}" clashes with the existing roster:\n• ${check.issues.map(i => i.message).join('\n• ')}${hint}\n\nAdd it anyway?`);
          if (!proceed) return;
        }
        const roleInput = await uiPrompt(`Relationship to ${this.state.char?.name || 'the protagonist'}: ${BOND_TYPES.join(', ')}`, 'acquaintance');
        if (roleInput === null) return;
        const role = BOND_TYPES.includes(roleInput.trim().toLowerCase()) ? roleInput.trim().toLowerCase() : 'acquaintance';
        const uid = globalThis.crypto?.randomUUID?.() || `${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
        const id = `npc_${uid}`;
        const cleanName = cleanInputName;
        this.state.rel[id] = { name: cleanName, role, stance: 'Unspecified', affection: 0, trust: 0, status: 'Known', manualRole: true, notes: '' };
        this.state.npcRecords[id] = { id, name: cleanName, age: null, gender: '', appearance: '', personality: '', ambition: '', background: '', progression: '', abilities: '', faction: '', location: '', history: '', status: 'Active', updatedClock: formatClock(this.state, this.state.t || 0) };
        await put('ents', { id, type: 'npc', name: cleanName });
        normalizeNpcDossiers(this.state);
        await this.save();
        this.paint();
        notify(`Added ${cleanName} to the character register`);
      },

      // edit an NPC dossier
      async editNpcDossier(id) {
        normalizeNpcDossiers(this.state);
        const dossier = this.state.npcRecords[id];
        if (!dossier) return;
        // A full shared character profile is created only when a previously minor
        // NPC is opened for detailed editing. Compact NPCs remain lazily represented.
        if (!dossier.characterProfile && typeof normalizeUweCharacter === 'function') {
          dossier.characterProfile = normalizeUweCharacter({
            id, entityId:id, control:'ai',
            identity:{name:dossier.name,age:dossier.age,gender:dossier.gender},
            appearance:{description:dossier.appearance||''},
            personality:{notes:dossier.personality||'',temperament:dossier.personality||''},
            motivations:dossier.ambition?[dossier.ambition]:[],
            background:{notes:dossier.background||''},
            progression:{stage:dossier.progression||''},
            skills:dossier.abilities?[{id:'legacy_npc_abilities',name:'Known abilities',category:'Custom',proficiency:'Untrained',notes:dossier.abilities}]:[],
            affiliations:dossier.faction?[{id:'legacy_npc_affiliation',name:dossier.faction,type:'Other',status:'Member'}]:[],
            history:dossier.history?[{type:'Legacy history',detail:dossier.history}]:[]
          },{id,entityId:id,control:'ai'});
        }
        const fields = [
          ['age', 'Age (leave blank if unknown):', dossier.age ?? ''],
          ['aliases', 'Also known as (comma separated nicknames or titles; these link to this entry):', dossier.aliases || ''],
          ['nameOrder', 'Name order: surname-first, given-first or none (blank = automatic):', dossier.nameOrder || ''],
          ['surname', 'Family surname (blank = infer from the name):', dossier.surname || ''],
          ['familyStatus', `Family status (${FAMILY_STATUSES.join(', ')}):`, dossier.familyStatus || ''],
          ['gender', 'Gender / identity:', dossier.gender],
          ['species', 'Species:', dossier.species || dossier.characterProfile?.identity?.species || ''],
          ['appearance', 'Appearance:', dossier.appearance],
          ['personality', 'Personality and temperament:', dossier.personality],
          ['ambition', 'Personal ambition / long-term goal:', dossier.ambition],
          ['background', 'Background and origin:', dossier.background],
          ['progression', 'Progression, realm, rank or level:', dossier.progression],
          ['abilities', 'Abilities, skills and notable capabilities:', dossier.abilities],
          ['faction', 'Faction / organization:', dossier.faction],
          ['location', 'Current known location:', dossier.location],
          ['history', 'Important personal history:', dossier.history],
          ['status', 'Current status (Active, Missing, Retired, Dead, Unknown, etc.):', dossier.status || 'Active']
        ];
        const updates = {};
        // One in-app form with every field instead of a chain of 12 separate prompts.
        const short = new Set(['aliases', 'nameOrder', 'surname', 'familyStatus', 'age', 'gender', 'species', 'progression', 'faction', 'location', 'status']);
        const configuredGenderChoices=this.state.worldConfig?.genderOptions||this.state.worldConfig?.characterOptions?.genderOptions||[];
        const genderChoices=[...(Array.isArray(configuredGenderChoices)?configuredGenderChoices:[]).map(String),'Unspecified','Woman','Man','Non-binary','Other','Prefer not to say',dossier.gender].filter(Boolean);
        const speciesChoices=[{value:'',label:'Unspecified'},...Object.values(UWE_SPECIES_LIBRARY).map(item=>({value:item.id,label:item.name})),...(dossier.species&&!UWE_SPECIES_LIBRARY[dossier.species]?[{value:dossier.species,label:dossier.species}]:[])];
        const formAnswers = await uiForm(`${dossier.name} — Dossier`, fields.map(([key, label, value]) => ({ key, label, value: value ?? '', multiline: !short.has(key), ...(key==='gender'?{options:[...new Set(genderChoices)]}:key==='species'?{options:speciesChoices,optionDescriptions:Object.fromEntries(Object.values(UWE_SPECIES_LIBRARY).map(item=>[item.id,item.description])),description:'Custom species. Define lineage and appearance details in the character profile.'}:{}) })));
        if (!formAnswers) return;
        for (const [key] of fields) {
          const answer = String(formAnswers[key] ?? '');
          if (key === 'age') {
            const trimmed = answer.trim();
            if (trimmed && (!Number.isFinite(Number(trimmed)) || Number(trimmed) < 0 || Number(trimmed) > 100000)) {
              notify('Age must be a non-negative number or blank');
              return;
            }
            updates.age = trimmed ? Math.floor(Number(trimmed)) : null;
            updates.ageBase = updates.age;
            updates.ageAnchorMinute = Math.max(0, Number(this.state.t) || 0);
          } else updates[key] = answer.trim();
        }
        const previousProgression = String(dossier.progression || '');
        Object.assign(dossier, updates, { updatedClock: formatClock(this.state, this.state.t || 0) });
        if (dossier.characterProfile && typeof normalizeUweCharacter === 'function') {
          const profile=dossier.characterProfile;
          profile.identity ||= {};profile.identity.name=dossier.name;profile.identity.age=dossier.age;profile.identity.gender=dossier.gender;profile.identity.species=dossier.species||'';
          profile.appearance ||= {};profile.appearance.description=dossier.appearance||'';
          profile.personality ||= {};profile.personality.notes=dossier.personality||'';profile.personality.temperament=dossier.personality||'';
          profile.motivations=dossier.ambition?[dossier.ambition]:[];
          profile.background ||= {};profile.background.notes=dossier.background||'';
          profile.progression ||= {};profile.progression.stage=dossier.progression||'';
          profile.skills=dossier.abilities?[{id:'legacy_npc_abilities',name:'Known abilities',category:'Custom',proficiency:'Untrained',notes:dossier.abilities}]:[];
          profile.affiliations=dossier.faction?[{id:'legacy_npc_affiliation',name:dossier.faction,type:'Other',status:'Member'}]:[];
          profile.history=dossier.history?[{type:'Legacy history',detail:dossier.history}]:[];
          dossier.characterProfile=normalizeUweCharacter(profile,{id,entityId:id,control:'ai'});
        }
        if (Object.prototype.hasOwnProperty.call(updates, 'progression') && updates.progression !== previousProgression) {
          const configuredStages = Array.isArray(getWorld(this.state).progression?.stages) ? getWorld(this.state).progression.stages : [];
          const matchedStageIndex = configuredStages.findIndex(stage => String(stage.name || '').trim().toLocaleLowerCase() === String(updates.progression || '').trim().toLocaleLowerCase());
          dossier.development = dossier.development || {};
          if (matchedStageIndex >= 0) {
            dossier.development.stageId = String(configuredStages[matchedStageIndex].id || `stage_${matchedStageIndex + 1}`);
            dossier.development.progress = 0;
            dossier.development.lastTickMinute = Math.max(0, Number(this.state.t) || 0);
          } else {
            dossier.development.enabled = false;
            dossier.development.stageId = '';
            dossier.development.progress = 0;
          }
        }
        const sim = normalizeWorldSimulation(this.state);
        const simProfile = sim.npcProfiles[id] || {};
        sim.npcProfiles[id] = { ...simProfile, goal: dossier.ambition || simProfile.goal || '', faction: dossier.faction || simProfile.faction || '' };
        await this.save();
        this.paint();
        notify(`${dossier.name}'s dossier updated`);
      },

      // edit NPC growth/stage data
      async editNpcDevelopment(id) {
        normalizeNpcDossiers(this.state);
        const dossier = this.state.npcRecords?.[id];
        if (!dossier) return;
        const stages = Array.isArray(getWorld(this.state).progression?.stages) ? getWorld(this.state).progression.stages : [];
        if (stages.length < 2) { notify('This world needs at least two progression stages before independent NPC advancement can be configured.'); return; }
        const currentIndex = npcDevelopmentStageIndex(this.state, dossier);
        const currentStage = currentIndex >= 0 ? stages[currentIndex] : null;
        const stageList = stages.map((stage, i) => `${i + 1}. ${stage.name || `Stage ${i + 1}`}`).join('\n');
        const selectedStage = await uiPrompt(`Current progression stage for ${dossier.name}:\n${stageList}\nEnter the exact stage name:`, currentStage?.name || dossier.progression || stages[0].name || '');
        if (selectedStage === null) return;
        const stageIndex = stages.findIndex(stage => String(stage.name || '').trim().toLocaleLowerCase() === selectedStage.trim().toLocaleLowerCase());
        if (stageIndex < 0) { notify('That stage does not match a configured progression stage. No changes were made.'); return; }
        const old = dossier.development || {};
        const progressInput = await uiPrompt(`Current progress toward the next stage for ${dossier.name} (0–99.99%):`, String(old.progress || 0));
        if (progressInput === null) return;
        const progress = Number(progressInput);
        if (!Number.isFinite(progress) || progress < 0 || progress >= 100) { notify('Progress must be between 0 and 99.99.'); return; }
        const aptitudeInput = await uiPrompt(`Aptitude (1–100) for ${dossier.name}:`, String(old.aptitude || 50));
        if (aptitudeInput === null) return;
        const aptitude = Number(aptitudeInput);
        const disciplineInput = await uiPrompt(`Discipline (1–100) for ${dossier.name}:`, String(old.discipline || 50));
        if (disciplineInput === null) return;
        const discipline = Number(disciplineInput);
        const hoursInput = await uiPrompt(`Training hours per in-world day (0–16) for ${dossier.name}:`, String(old.trainingHoursPerDay || 4));
        if (hoursInput === null) return;
        const trainingHoursPerDay = Number(hoursInput);
        const requiredInput = await uiPrompt(`Training hours required per stage for ${dossier.name}:`, String(old.requiredHoursPerStage || 160));
        if (requiredInput === null) return;
        const requiredHoursPerStage = Number(requiredInput);
        if (![aptitude, discipline, trainingHoursPerDay, requiredHoursPerStage].every(Number.isFinite)
          || aptitude < 1 || aptitude > 100 || discipline < 1 || discipline > 100
          || trainingHoursPerDay < 0 || trainingHoursPerDay > 16 || requiredHoursPerStage < 10 || requiredHoursPerStage > 100000) {
          notify('Invalid development values. Check aptitude, discipline, training hours and stage requirements.');
          return;
        }
        const enabled = await uiConfirm(`Enable autonomous advancement for ${dossier.name}?\n\nTheir progress will advance with in-world time using this world's configured progression stages.`);
        dossier.progression = String(stages[stageIndex].name || '');
        dossier.development = {
          enabled,
          stageId: String(stages[stageIndex].id || `stage_${stageIndex + 1}`),
          progress,
          aptitude: Math.round(aptitude),
          discipline: Math.round(discipline),
          trainingHoursPerDay,
          requiredHoursPerStage,
          lastTickMinute: Math.max(0, Number(this.state.t) || 0)
        };
        dossier.updatedClock = formatClock(this.state, this.state.t || 0);
        await this.save();
        this.paint();
        notify(enabled ? `${dossier.name}'s independent advancement enabled` : `${dossier.name}'s development profile saved; autonomous advancement paused`);
      },

      // log a life event for an NPC
      async recordNpcLifeEvent(id) {
        normalizeNpcDossiers(this.state);
        const dossier = this.state.npcRecords?.[id];
        const bond = this.state.rel?.[id];
        if (!dossier || !bond) return;
        const choices = 'Birth, Coming of age, Marriage / partnership, Progression breakthrough, Retirement, Missing, Death, Return, Other';
        const rawType = await uiPrompt(`Record a confirmed life event for ${dossier.name}.\nChoose: ${choices}`, 'Other');
        if (rawType === null) return;
        const typeMap = {
          'birth': 'Birth', 'coming of age': 'Coming of age', 'marriage': 'Marriage / partnership',
          'marriage / partnership': 'Marriage / partnership', 'progression breakthrough': 'Progression breakthrough',
          'breakthrough': 'Progression breakthrough', 'retirement': 'Retirement', 'missing': 'Missing',
          'death': 'Death', 'dead': 'Death', 'return': 'Return', 'other': 'Other'
        };
        const typeKey = rawType.trim().toLowerCase();
        const type = typeMap[typeKey];
        if (!type) { notify('Unrecognized life event type. No changes were made.'); return; }
        const detail = await uiPrompt(`Details for ${type} — ${dossier.name}:`, '');
        if (detail === null) return;
        let nextProgression = null;
        if (type === 'Progression breakthrough') {
          nextProgression = await uiPrompt(`New progression / realm / rank for ${dossier.name}:`, dossier.progression || '');
          if (nextProgression === null) return;
          nextProgression = cleanLabel(nextProgression, 160);
          if (!nextProgression) { notify('Enter the new progression value. No changes were made.'); return; }
        }
        const nowMinute = Math.max(0, Number(this.state.t) || 0);
        let minute = nowMinute;
        if (type === 'Birth') {
          const W = getWorld(this.state);
          const minutesPerYear = Math.max(1, Number(W.calendar?.minutesPerDay) || 1440) * Math.max(1, Number(W.calendar?.daysPerYear) || 365);
          const currentAge = npcAgeAt(this.state, id, nowMinute);
          const yearsAgoInput = await uiPrompt(`How many in-world years ago was ${dossier.name} born?`, String(currentAge ?? 0));
          if (yearsAgoInput === null) return;
          const yearsAgo = Number(yearsAgoInput);
          if (!Number.isFinite(yearsAgo) || yearsAgo < 0 || yearsAgo > 100000) { notify('Birth age must be a valid non-negative number.'); return; }
          dossier.age = Math.floor(yearsAgo);
          dossier.ageBase = Math.floor(yearsAgo);
          dossier.ageAnchorMinute = nowMinute;
          minute = Math.max(0, nowMinute - Math.floor(yearsAgo * minutesPerYear));
        }
        const clock = formatClock(this.state, minute);
        const event = {
          id: `life_${id}_${nowMinute}_${(dossier.lifeEvents || []).length + 1}`,
          type,
          minute,
          clock,
          detail: cleanLabel(detail, 600)
        };
        dossier.lifeEvents = [...(Array.isArray(dossier.lifeEvents) ? dossier.lifeEvents : []), event].slice(-40);
        dossier.history = [dossier.history, `${clock}: ${type}${event.detail ? ` — ${event.detail}` : ''}`].filter(Boolean).join('\n').slice(-2000);
        dossier.updatedClock = clock;

        if (type === 'Birth') {
          dossier.status = 'Active';
          bond.status = 'Active';
        } else if (type === 'Retirement') {
          dossier.status = 'Retired';
          bond.status = 'Retired';
        } else if (type === 'Missing') {
          dossier.status = 'Missing';
          bond.status = 'Missing';
        } else if (type === 'Death') {
          dossier.status = 'Deceased';
          bond.status = 'Deceased';
        } else if (type === 'Return') {
          dossier.status = 'Active';
          bond.status = 'Active';
        } else if (type === 'Progression breakthrough') {
          dossier.progression = nextProgression;
          const configuredStages = Array.isArray(getWorld(this.state).progression?.stages) ? getWorld(this.state).progression.stages : [];
          const matchedStageIndex = configuredStages.findIndex(stage => String(stage.name || '').trim().toLocaleLowerCase() === String(nextProgression).trim().toLocaleLowerCase());
          dossier.development = dossier.development || {};
          if (matchedStageIndex >= 0) {
            dossier.development.stageId = String(configuredStages[matchedStageIndex].id || `stage_${matchedStageIndex + 1}`);
            dossier.development.progress = 0;
            dossier.development.lastTickMinute = nowMinute;
          } else {
            dossier.development.enabled = false;
            dossier.development.stageId = '';
            dossier.development.progress = 0;
          }
        }

        const sim = normalizeWorldSimulation(this.state);
        sim.events.push({
          id: event.id, minute, clock, kind: 'npc_lifecycle', actorId: id, actor: dossier.name,
          canonStatus: 'confirmed', confirmedAt: nowMinute,
          summary: `${dossier.name}: ${type}${event.detail ? ` — ${event.detail}` : ''}${nextProgression ? ` New progression: ${nextProgression}.` : ''}`
        });
        sim.events = sim.events.slice(-120);
        sim.totalEvents = Math.max(0, Number(sim.totalEvents) || 0) + 1;
        await this.save();
        this.paint();
        notify(`${type} recorded for ${dossier.name}`);
      },

      // edit an NPC's bond with the player
      async editNpcBond(id) {
        const rel = this.state.rel?.[id];
        if (!rel) return;
        const roleInput = await uiPrompt(`Relationship role (${BOND_TYPES.join(', ')}):`, rel.role || 'acquaintance');
        if (roleInput === null) return;
        const affInput = await uiPrompt('Affection / regard (0–100):', String(rel.affection ?? 0));
        if (affInput === null) return;
        const trustInput = await uiPrompt('Trust (0–100):', String(rel.trust ?? 0));
        if (trustInput === null) return;
        const stance = await uiPrompt('Current stance:', rel.stance || 'Unspecified');
        if (stance === null) return;
        const notes = await uiPrompt('Relationship notes:', rel.notes || '');
        if (notes === null) return;
        const role = BOND_TYPES.includes(roleInput.trim().toLowerCase()) ? roleInput.trim().toLowerCase() : 'acquaintance';
        const aff = Number(affInput), trust = Number(trustInput);
        if (!Number.isFinite(aff) || !Number.isFinite(trust)) { notify('Affection and trust must be numeric'); return; }
        rel.role = role;
        rel.manualRole = true;
        rel.affection = cl(Math.round(aff), 0, 100);
        rel.trust = cl(Math.round(trust), 0, 100);
        rel.stance = stance.trim().slice(0, 100);
        rel.notes = notes.trim().slice(0, 1200);
        rel.status = rel.status || 'Known';
        normalizeNpcDossiers(this.state);
        await this.save();
        this.paint();
        notify(`Relationship with ${rel.name} updated`);
      },

      // add an NPC-to-NPC link
      async addSocialLink(familyOnly = false) {
        const S = this.state;
        normalizeNpcDossiers(S);
        syncLegacyFamilyLinks(S);
        const participants = [{ id: 'player', name: `${S.char?.name || 'Protagonist'} (Protagonist)` }, ...Object.entries(S.npcRecords || {}).map(([id, d]) => ({ id, name: d.name || id }))];
        if (participants.length < 2) { notify('Add at least one NPC before creating a relationship link.'); return; }
        const choices = participants.map((x, i) => `${i}: ${x.name}`).join('\n');
        const fromRaw = await uiPrompt(`Choose the FROM character by number:\n${choices}`, '0');
        if (fromRaw === null) return;
        const fromIndex = Number(fromRaw);
        if (!Number.isInteger(fromIndex) || !participants[fromIndex]) { notify('Invalid source character selection.'); return; }
        const toRaw = await uiPrompt(`Choose the TO character by number:\n${choices}`, participants.findIndex(x => x.id !== participants[fromIndex].id) >= 0 ? String(participants.findIndex(x => x.id !== participants[fromIndex].id)) : '1');
        if (toRaw === null) return;
        const toIndex = Number(toRaw);
        if (!Number.isInteger(toIndex) || !participants[toIndex] || toIndex === fromIndex) { notify('Choose a different, valid character.'); return; }
        const allowedTypes = familyOnly ? ['parent_child', 'spouse', 'sibling'] : SOCIAL_LINK_TYPES;
        const typeInput = await uiPrompt(`Relationship type: ${allowedTypes.join(', ')}\nFor parent_child, FROM is the parent and TO is the child.`, familyOnly ? 'parent_child' : 'friend');
        if (typeInput === null) return;
        const type = typeInput.trim().toLowerCase();
        if (!allowedTypes.includes(type)) { notify('Unsupported relationship type for this view.'); return; }
        const notes = await uiPrompt('Notes (optional):', '') ?? '';
        const a = participants[fromIndex], b = participants[toIndex];
        const undirected = ['spouse', 'sibling'].includes(type);
        const duplicate = (S.socialLinks || []).some(x => x.type === type && (undirected
          ? ((x.fromId === a.id && x.toId === b.id) || (x.fromId === b.id && x.toId === a.id))
          : (x.fromId === a.id && x.toId === b.id)));
        if (duplicate) { notify('That relationship link already exists.'); return; }
        const uid = globalThis.crypto?.randomUUID?.() || `${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 9)}`;
        S.socialLinks.push({ id: `social_${uid}`, fromId: a.id, toId: b.id, type, notes: notes.trim().slice(0, 1200), since: formatClock(S, S.t || 0), updatedClock: formatClock(S, S.t || 0) });
        normalizeSocialLinks(S);
        await this.save(); this.paint(); notify(`Recorded ${type.replace('_', ' ')} relationship: ${a.name} ↔ ${b.name}`);
      },

      // edit an NPC link
      async editSocialLink(id) {
        const link = (this.state.socialLinks || []).find(x => x.id === id);
        if (!link) return;
        const typeInput = await uiPrompt(`Relationship type (${SOCIAL_LINK_TYPES.join(', ')}):`, link.type);
        if (typeInput === null) return;
        const type = typeInput.trim().toLowerCase();
        if (!SOCIAL_LINK_TYPES.includes(type)) { notify('Unsupported relationship type.'); return; }
        const notes = await uiPrompt('Relationship details / notes:', link.notes || '');
        if (notes === null) return;
        link.type = type; link.notes = notes.trim().slice(0, 1200); link.updatedClock = formatClock(this.state, this.state.t || 0);
        normalizeSocialLinks(this.state); await this.save(); this.paint();
      },

      // delete an NPC link
      async deleteSocialLink(id) {
        const link = (this.state.socialLinks || []).find(x => x.id === id);
        if (!link) return;
        const label = `${socialParticipantName(this.state, link.fromId)} → ${socialParticipantName(this.state, link.toId)} (${link.type})`;
        if (!await uiConfirm(`Remove relationship link: ${label}? This will not delete either character.`)) return;
        this.state.socialLinks = this.state.socialLinks.filter(x => x.id !== id);
        await this.save(); this.paint(); notify('Relationship link removed.');
      },
    });
