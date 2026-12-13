// app methods: NPC dossier, development, life events, bonds, social links.
// ------------------------------------------------------------
    // NPC dossier, development, life-event, bond and social-link editors.
    // Attached to `app` so it lives in its own file; methods still run with `this` = app.
    Object.assign(app, {
      commitSocialMutation(type,payload) {
        const S=this.state,snapshot=clone(S),minute=Math.max(0,Math.floor(Number(S.t)||0)),revision=Math.max(0,Number(S.campaignEvents?.revision)||0);
        const key=stableNameSlug(payload.relationshipId||[payload.fromCharacterId,payload.toCharacterId].filter(Boolean).join('-')||'relationship','relationship');
        const eventId=`manual-social:${key}:${minute}:${revision}`;
        try {
          const queued=queueCampaignEvent(S,{id:eventId,type:'gameplay.manual_social_mutation',minute,actorId:'character:protagonist',participantIds:['character:protagonist',payload.fromCharacterId,payload.toCharacterId].filter(Boolean),visibility:'private',consequence:{type,payload}});
          if(!queued?.ok)throw new Error(queued?.reason||'event_queue_rejected');
          const applied=processCampaignEvent(S,eventId);if(!applied?.ok)throw new Error(applied?.reason||'event_processing_rejected');
          return {ok:true,eventId};
        } catch(error) { this.state=snapshot;return {ok:false,reason:String(error?.message||error).slice(0,180)}; }
      },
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
          const dossier = this.state.npcRecords?.[npcId];
          if (dossier) {
            const S = this.state, snapshot = clone(S);
            const minute = Math.max(0, Math.floor(Number(S.t) || 0));
            const revision = Math.max(0, Number(S.campaignEvents?.revision) || 0);
            const eventId = `manual-npc-rename:${stableNameSlug(npcId, 'npc')}:${minute}:${revision}`;
            try {
              const queued = queueCampaignEvent(S, {
                id:eventId, type:'gameplay.npc_name_clash_rename', minute,
                actorId:'character:protagonist', participantIds:['character:protagonist', npcId],
                visibility:'private',
                consequence:{type:'gameplay.patch.batch',payload:{operations:[{
                  type:'npc.dossier_update',
                  payload:{npcId,updates:{name:next,updatedClock:formatClock(S,S.t||0)}}
                }]}}
              });
              if (!queued?.ok) throw new Error(queued?.reason || 'event_queue_rejected');
              const applied = processCampaignEvent(S,eventId);
              if (!applied?.ok) throw new Error(applied?.reason || 'event_processing_rejected');
            } catch (error) {
              this.state = snapshot;
              notify(`NPC rename failed: ${error?.message || error}. The change was rolled back.`,'error');
              continue;
            }
          } else if (this.state.rel?.[npcId]) {
            this.state.rel[npcId].name = next;
          }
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
        const revision = Math.max(0, Number(this.state.campaignEvents?.revision) || 0);
        const minute = Math.max(0, Math.floor(Number(this.state.t) || 0));
        const eventId = `manual-npc-create:${stableNameSlug(id, 'npc')}:${minute}:${revision}`;
        const snapshot = clone(this.state);
        try {
          const queued = queueCampaignEvent(this.state, {
            id:eventId,type:'gameplay.manual_npc_create',minute,actorId:'character:protagonist',
            participantIds:['character:protagonist',id],visibility:'private',
            consequence:{type:'gameplay.patch.batch',payload:{operations:[{type:'npc.dossier_create',payload:{npcId:id,name:cleanName,role,clock:formatClock(this.state,this.state.t||0)}}]}}
          });
          if (!queued?.ok) throw new Error(queued?.reason || 'event_queue_rejected');
          const applied = processCampaignEvent(this.state,eventId);
          if (!applied?.ok) throw new Error(applied?.reason || 'event_processing_rejected');
          normalizeNpcDossiers(this.state);
          await this.save();
          this.paint();
          notify(`Added ${cleanName} to the character register`);
        } catch (error) {
          this.state = snapshot;
          notify(`NPC creation failed: ${error?.message || error}. The unsaved change was rolled back.`, 'error');
        }
      },

      // edit an NPC dossier
      async editNpcDossier(id) {
        normalizeNpcDossiers(this.state);
        const dossier = this.state.npcRecords[id];
        if (!dossier) return;
        // A full shared character profile is created only when a previously minor
        // NPC is opened for detailed editing. Compact NPCs remain lazily represented.
        // Build a missing shared profile locally. Do not mutate campaign state before
        // the user confirms the form and the typed dossier command commits.
        let baseProfile = dossier.characterProfile || null;
        if (!baseProfile && typeof normalizeUweCharacter === 'function') {
          baseProfile = normalizeUweCharacter({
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
          ['status', 'Current status (Active, Missing, Retired, Deceased, Unknown, Archived):', dossier.status || 'Active']
        ];
        const updates = {};
        // One in-app form with every field instead of a chain of 12 separate prompts.
        const short = new Set(['aliases', 'nameOrder', 'surname', 'familyStatus', 'age', 'gender', 'species', 'progression', 'faction', 'location', 'status']);
        const configuredGenderChoices=this.state.worldConfig?.genderOptions||this.state.worldConfig?.characterOptions?.genderOptions||[];
        const genderChoices=[...(Array.isArray(configuredGenderChoices)?configuredGenderChoices:[]).map(String),'Unspecified','Woman','Man','Non-binary','Other','Prefer not to say',dossier.gender].filter(Boolean);
        const speciesChoices=[{value:'',label:'Unspecified'},...Object.values(UWE_SPECIES_LIBRARY).map(item=>({value:item.id,label:item.name})),...(dossier.species&&!UWE_SPECIES_LIBRARY[dossier.species]?[{value:dossier.species,label:dossier.species}]:[])];
        const formAnswers = await uiForm(`${dossier.name} — Dossier`, fields.map(([key, label, value]) => ({ key, label, value: value ?? '', multiline: !short.has(key), ...(key==='status'?{options:['Active','Missing','Retired','Deceased','Unknown','Archived']}:key==='gender'?{options:[...new Set(genderChoices)]}:key==='species'?{options:speciesChoices,optionDescriptions:Object.fromEntries(Object.values(UWE_SPECIES_LIBRARY).map(item=>[item.id,item.description])),description:'Custom species. Define lineage and appearance details in the character profile.'}:{}) })));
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
        const nextDossier = { ...dossier, ...updates, updatedClock: formatClock(this.state, this.state.t || 0) };
        let nextProfile = baseProfile;
        if (nextProfile && typeof normalizeUweCharacter === 'function') {
          const profile=clone(nextProfile);
          profile.identity ||= {};profile.identity.name=nextDossier.name;profile.identity.age=nextDossier.age;profile.identity.gender=nextDossier.gender;profile.identity.species=nextDossier.species||'';
          profile.appearance ||= {};profile.appearance.description=nextDossier.appearance||'';
          profile.personality ||= {};profile.personality.notes=nextDossier.personality||'';profile.personality.temperament=nextDossier.personality||'';
          profile.motivations=nextDossier.ambition?[nextDossier.ambition]:[];
          profile.background ||= {};profile.background.notes=nextDossier.background||'';
          profile.progression ||= {};profile.progression.stage=nextDossier.progression||'';
          profile.skills=nextDossier.abilities?[{id:'legacy_npc_abilities',name:'Known abilities',category:'Custom',proficiency:'Untrained',notes:nextDossier.abilities}]:[];
          profile.affiliations=nextDossier.faction?[{id:'legacy_npc_affiliation',name:nextDossier.faction,type:'Other',status:'Member'}]:[];
          profile.history=nextDossier.history?[{type:'Legacy history',detail:nextDossier.history}]:[];
          nextProfile=normalizeUweCharacter(profile,{id,entityId:id,control:'ai'});
        }
        let nextDevelopment = dossier.development ? clone(dossier.development) : undefined;
        if (Object.prototype.hasOwnProperty.call(updates, 'progression') && updates.progression !== previousProgression) {
          const configuredStages = Array.isArray(getWorld(this.state).progression?.stages) ? getWorld(this.state).progression.stages : [];
          const matchedStageIndex = configuredStages.findIndex(stage => String(stage.name || '').trim().toLocaleLowerCase() === String(updates.progression || '').trim().toLocaleLowerCase());
          nextDevelopment = nextDevelopment || {};
          if (matchedStageIndex >= 0) {
            nextDevelopment.stageId = String(configuredStages[matchedStageIndex].id || `stage_${matchedStageIndex + 1}`);
            nextDevelopment.progress = 0;
            nextDevelopment.lastTickMinute = Math.max(0, Number(this.state.t) || 0);
          } else {
            nextDevelopment.enabled = false;
            nextDevelopment.stageId = '';
            nextDevelopment.progress = 0;
          }
        }
        const snapshot = clone(this.state);
        const revision = Math.max(0, Number(this.state.campaignEvents?.revision) || 0);
        const minute = Math.max(0, Math.floor(Number(this.state.t) || 0));
        const eventId = `manual-npc-dossier:${stableNameSlug(id, 'npc')}:${minute}:${revision}`;
        try {
          const queued = queueCampaignEvent(this.state, {
            id:eventId,type:'gameplay.manual_npc_dossier_edit',minute,actorId:'character:protagonist',
            participantIds:['character:protagonist',id],visibility:'private',
            consequence:{type:'gameplay.patch.batch',payload:{operations:[{type:'npc.dossier_update',payload:{npcId:id,updates:{...updates,updatedClock:formatClock(this.state,this.state.t||0)},...(nextProfile?{characterProfile:nextProfile}:{}),...(nextDevelopment?{development:nextDevelopment}:{})}}]}}
          });
          if (!queued?.ok) throw new Error(queued?.reason || 'event_queue_rejected');
          const applied = processCampaignEvent(this.state,eventId);
          if (!applied?.ok) throw new Error(applied?.reason || 'event_processing_rejected');
          await this.save();
          this.paint();
          notify(`${dossier.name}'s dossier updated`);
        } catch (error) {
          this.state = snapshot;
          notify(`NPC dossier update failed: ${error?.message || error}. The unsaved change was rolled back.`, 'error');
        }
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
        const snapshot = clone(this.state);
        const revision = Math.max(0, Number(this.state.campaignEvents?.revision) || 0);
        const minute = Math.max(0, Math.floor(Number(this.state.t) || 0));
        const eventId = `manual-npc-development:${stableNameSlug(id, 'npc')}:${minute}:${revision}`;
        try {
          const queued = queueCampaignEvent(this.state, {
            id:eventId,type:'gameplay.manual_npc_development_edit',minute,actorId:'character:protagonist',
            participantIds:['character:protagonist',id],visibility:'private',
            consequence:{type:'gameplay.patch.batch',payload:{operations:[{type:'npc.development_update',payload:{
              npcId:id,progression:String(stages[stageIndex].name||''),
              development:{enabled,stageId:String(stages[stageIndex].id||`stage_${stageIndex+1}`),progress,aptitude:Math.round(aptitude),discipline:Math.round(discipline),trainingHoursPerDay,requiredHoursPerStage,lastTickMinute:minute},
              updatedClock:formatClock(this.state,this.state.t||0)
            }}]}}
          });
          if (!queued?.ok) throw new Error(queued?.reason || 'event_queue_rejected');
          const applied = processCampaignEvent(this.state,eventId);
          if (!applied?.ok) throw new Error(applied?.reason || 'event_processing_rejected');
          await this.save();
          this.paint();
          notify(enabled ? `${dossier.name}'s independent advancement enabled` : `${dossier.name}'s development profile saved; autonomous advancement paused`);
        } catch (error) {
          this.state = snapshot;
          notify(`NPC development update failed: ${error?.message || error}. The unsaved change was rolled back.`, 'error');
        }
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
        const nowMinute = Math.max(0, Number(this.state.t) || 0);
        let minute = nowMinute;
        let age = undefined;
        if (type === 'Birth') {
          const W = getWorld(this.state);
          const minutesPerYear = Math.max(1, Number(W.calendar?.minutesPerDay) || 1440) * Math.max(1, Number(W.calendar?.daysPerYear) || 365);
          const currentAge = npcAgeAt(this.state, id, nowMinute);
          const yearsAgoInput = await uiPrompt(`How many in-world years ago was ${dossier.name} born?`, String(currentAge ?? 0));
          if (yearsAgoInput === null) return;
          const yearsAgo = Number(yearsAgoInput);
          if (!Number.isFinite(yearsAgo) || yearsAgo < 0 || yearsAgo > 100000) { notify('Birth age must be a valid non-negative number.'); return; }
          age = Math.floor(yearsAgo);
          minute = Math.max(0, nowMinute - Math.floor(age * minutesPerYear));
        }
        let nextProgression = '';
        let stageId = '';
        if (type === 'Progression breakthrough') {
          nextProgression = await uiPrompt(`New progression / realm / rank for ${dossier.name}:`, dossier.progression || '');
          if (nextProgression === null) return;
          nextProgression = cleanLabel(nextProgression, 160);
          if (!nextProgression) { notify('Enter the new progression value. No changes were made.'); return; }
          const configuredStages = Array.isArray(getWorld(this.state).progression?.stages) ? getWorld(this.state).progression.stages : [];
          const matchedStageIndex = configuredStages.findIndex(stage => String(stage.name || '').trim().toLocaleLowerCase() === nextProgression.trim().toLocaleLowerCase());
          if (matchedStageIndex >= 0) stageId = String(configuredStages[matchedStageIndex].id || `stage_${matchedStageIndex + 1}`);
        }
        const clock = formatClock(this.state, minute);
        const revision = Math.max(0, Number(this.state.campaignEvents?.revision) || 0);
        const eventId = `manual-npc-life:${stableNameSlug(id, 'npc')}:${nowMinute}:${revision}`;
        const snapshot = clone(this.state);
        try {
          const queued = queueCampaignEvent(this.state, {
            id:eventId,type:'gameplay.manual_npc_lifecycle',minute:nowMinute,
            actorId:'character:protagonist',participantIds:['character:protagonist',id],visibility:'private',
            consequence:{type:'gameplay.patch.batch',payload:{operations:[{type:'npc.lifecycle_record',payload:{npcId:id,type,minute,clock,detail:cleanLabel(detail,600),...(age!==undefined?{age}:{}),...(nextProgression?{progression:nextProgression,stageId}:{})}}]}}
          });
          if (!queued?.ok) throw new Error(queued?.reason || 'event_queue_rejected');
          const applied = processCampaignEvent(this.state,eventId);
          if (!applied?.ok) throw new Error(applied?.reason || 'event_processing_rejected');
          await this.save();
          this.paint();
          notify(`${type} recorded for ${dossier.name}`);
        } catch (error) {
          this.state = snapshot;
          notify(`NPC life-event update failed: ${error?.message || error}. The unsaved change was rolled back.`, 'error');
        }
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
        const S=this.state,snapshot=clone(S),minute=Math.max(0,Math.floor(Number(S.t)||0)),revision=Math.max(0,Number(S.campaignEvents?.revision)||0);
        const eventId=`manual-npc-bond:${stableNameSlug(id,'npc')}:${minute}:${revision}`;
        try{
          const queued=queueCampaignEvent(S,{id:eventId,type:'gameplay.manual_npc_bond_update',minute,actorId:'character:protagonist',participantIds:['character:protagonist',id],visibility:'private',consequence:{type:'npc.bond_update',payload:{npcId:id,role,affection:cl(Math.round(aff),0,100),trust:cl(Math.round(trust),0,100),stance:stance.trim().slice(0,100),notes:notes.trim().slice(0,1200)}}});
          if(!queued?.ok)throw new Error(queued?.reason||'event_queue_rejected');
          const applied=processCampaignEvent(S,eventId);if(!applied?.ok)throw new Error(applied?.reason||'event_processing_rejected');
          await this.save();this.paint();notify(`Relationship with ${rel.name} updated`);
        }catch(error){this.state=snapshot;notify(`Relationship update failed: ${error?.message||error}. The change was rolled back.`,'error');}
      },

      // Add a link between any registered campaign characters: protagonist,
      // additional player-controlled characters, companions or independent NPCs.
      async addSocialLink(familyOnly = false) {
        const S = this.state;
        normalizeNpcDossiers(S);
        if (typeof rgsNormalizeState === 'function') rgsNormalizeState(S);
        const participants = [{ id: 'player', name: `${S.char?.name || 'Protagonist'} (Protagonist)` }];
        const seenParticipantIds = new Set(['character:protagonist', 'player']);
        for (const profile of [...(S.party?.playerControlled || []), ...(S.party?.companions || [])]) {
          const id = String(profile?.id || '').trim();
          if (!id || seenParticipantIds.has(id)) continue;
          seenParticipantIds.add(id);
          participants.push({ id, name: profile.identity?.name || profile.name || id });
        }
        for (const [id, dossier] of Object.entries(S.npcRecords || {})) {
          const resolved = typeof rgsResolveCharacterId === 'function' ? rgsResolveCharacterId(S, id) : { ok: true, id };
          const canonicalId = resolved.ok ? resolved.id : id;
          if (seenParticipantIds.has(canonicalId)) continue;
          seenParticipantIds.add(canonicalId);
          participants.push({ id: canonicalId, name: dossier?.name || S.rel?.[id]?.name || canonicalId });
        }
        if (participants.length < 2) { notify('Add another player character, companion or NPC before creating a relationship link.'); return; }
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
        const a = participants[fromIndex], b = participants[toIndex];
        const isPartnership = ['spouse', 'romantic', 'betrothed'].includes(type);
        let result;
        if (type === 'parent_child') {
          const assertionInput = await uiPrompt('Parentage assertion: confirmed, proposed, disputed, unknown', 'confirmed');
          if (assertionInput === null) return;
          const assertion = assertionInput.trim().toLowerCase();
          if (!['confirmed', 'proposed', 'disputed', 'unknown'].includes(assertion)) { notify('Choose confirmed, proposed, disputed or unknown.'); return; }
          const parentageTypeInput = await uiPrompt(`Parentage type (${RGS_PARENTAGE_TYPES.join(', ')}):`, 'biological');
          if (parentageTypeInput === null) return;
          const parentageType = parentageTypeInput.trim().toLowerCase();
          if (!RGS_PARENTAGE_TYPES.includes(parentageType)) { notify('Unsupported parentage type.'); return; }
          const source = await uiPrompt(assertion === 'confirmed' ? 'Source / provenance for this parentage:' : 'Source / provenance for this claim (optional):', '');
          if (source === null) return;
          const evidenceInput = await uiPrompt('Evidence references, separated by semicolons:', '');
          if (evidenceInput === null) return;
          const evidence = evidenceInput.split(';').map(x => x.trim()).filter(Boolean);
          result = this.commitSocialMutation(assertion === 'confirmed' ? 'parentage.create' : 'parentage.claim', assertion === 'confirmed'
            ? { parentCharacterId:a.id, childCharacterId:b.id, type:parentageType, certainty:'confirmed', source:source.trim(), evidence, assertedByCharacterId:'character:protagonist' }
            : { childCharacterId:b.id, parentCharacterId:assertion === 'unknown' ? '' : a.id, assertedByCharacterId:assertion === 'unknown' ? a.id : 'character:protagonist', type:parentageType, state:assertion, certainty:assertion === 'proposed' ? 'probable' : assertion, source:source.trim(), evidence });
          if (!result.ok) { notify(`Could not record parentage (${result.reason}).`); return; }
          await this.save(); this.paint(); notify(assertion === 'confirmed' ? `Recorded ${parentageType} parentage: ${a.name} → ${b.name}` : `Recorded ${assertion} parentage claim for ${b.name}.`); return;
        }
        if (isPartnership) {
          const arrangementInput = await uiPrompt('Partnership arrangement (exclusive, non_exclusive, open, unspecified):', 'unspecified');
          if (arrangementInput === null) return;
          const secrecyInput = await uiPrompt('Visibility (public, private, secret, unknown):', 'public');
          if (secrecyInput === null) return;
          const legalInput = await uiPrompt('Legal recognition (recognised, unrecognised, contested, unknown):', 'unknown');
          if (legalInput === null) return;
          const culturalInput = await uiPrompt('Cultural recognition (recognised, unrecognised, contested, unknown):', 'unknown');
          if (culturalInput === null) return;
          const notes = await uiPrompt('Notes (optional):', '') ?? '';
          const arrangement = arrangementInput.trim().toLowerCase();
          const secrecy = secrecyInput.trim().toLowerCase();
          const legalRecognition = legalInput.trim().toLowerCase();
          const culturalRecognition = culturalInput.trim().toLowerCase();
          if (!['exclusive','non_exclusive','open','unspecified'].includes(arrangement) || !['public','private','secret','unknown'].includes(secrecy) || !['recognised','unrecognised','contested','unknown'].includes(legalRecognition) || !['recognised','unrecognised','contested','unknown'].includes(culturalRecognition)) {
            notify('Invalid partnership arrangement, visibility or recognition value.'); return;
          }
          result = this.commitSocialMutation('relationship.create',{fromCharacterId:a.id,toCharacterId:b.id,type,notes:notes.trim().slice(0,1200),start:formatClock(S,S.t||0),partnership:{kind:type==='spouse'?'marriage':type==='betrothed'?'betrothal':'romantic',arrangement,secrecy:{level:secrecy},legalRecognition,culturalRecognition,publicRecognition:{status:culturalRecognition}}});
        } else {
          const notes = await uiPrompt('Notes (optional):', '') ?? '';
          result = this.commitSocialMutation('relationship.create',{fromCharacterId:a.id,toCharacterId:b.id,type,notes:notes.trim().slice(0,1200),start:formatClock(S,S.t||0),status:'active'});
        }
        if (!result?.ok) { notify(result?.reason === 'duplicate_relationship' ? 'That relationship link already exists.' : `Could not record relationship (${result?.reason||'transaction_failed'}).`); return; }
        await this.save(); this.paint(); notify(`Recorded ${type.replace('_', ' ')} relationship: ${a.name} ↔ ${b.name}`);
      },

      // edit an NPC link
      async editSocialLink(id) {
        rgsNormalizeState(this.state);
        const link = this.state.rgs?.relationshipsById?.[id];
        const parentage = this.state.rgs?.parentageById?.[id];
        if (parentage && ['active', 'disputed'].includes(parentage.status)) {
          const actionInput = await uiPrompt('Parentage action: edit, dispute, correct', parentage.status === 'disputed' ? 'correct' : 'edit');
          if (actionInput === null) return;
          const action = actionInput.trim().toLowerCase();
          if (action === 'dispute') {
            const alternative = await uiPrompt('Alternative parent character ID (leave blank if unknown):', '');
            if (alternative === null) return;
            const source = await uiPrompt('Dispute source / provenance:', '');
            if (source === null) return;
            const evidenceInput = await uiPrompt('Evidence references, separated by semicolons:', '');
            if (evidenceInput === null) return;
            const result = this.commitSocialMutation('parentage.dispute', { parentageId:id,
              alternativeParentCharacterId:alternative.trim(), source:source.trim(),
              evidence:evidenceInput.split(';').map(x => x.trim()).filter(Boolean)
            });
            if (!result.ok) { notify(`Could not dispute parentage (${result.reason}).`); return; }
            await this.save(); this.paint(); notify('Parentage marked disputed; it is excluded from active genealogy until resolved.'); return;
          }
          if (action === 'correct') {
            const participants = [
              { id: 'character:protagonist', name: `${this.state.char?.name || 'Protagonist'} (Protagonist)` },
              ...(this.state.party?.playerControlled || []).map(p => ({ id: p.id, name: p.identity?.name || p.name || p.id })),
              ...(this.state.party?.companions || []).map(p => ({ id: p.id, name: p.identity?.name || p.name || p.id })),
              ...Object.entries(this.state.npcRecords || {}).map(([characterId, p]) => ({ id: characterId, name: p?.name || characterId }))
            ].filter((p, index, all) => p.id && all.findIndex(x => x.id === p.id) === index);
            const choices = participants.map((p, index) => `${index}: ${p.name} [${p.id}]`).join('\n');
            const parentRaw = await uiPrompt(`Corrected parent — choose character number:\n${choices}`, '0');
            if (parentRaw === null) return;
            const parentIndex = Number(parentRaw);
            if (!Number.isInteger(parentIndex) || !participants[parentIndex]) { notify('Invalid parent selection.'); return; }
            const typeInput = await uiPrompt(`Corrected parentage type (${RGS_PARENTAGE_TYPES.join(', ')}):`, parentage.type);
            if (typeInput === null) return;
            const type = typeInput.trim().toLowerCase();
            if (!RGS_PARENTAGE_TYPES.includes(type)) { notify('Unsupported parentage type.'); return; }
            const reason = await uiPrompt('Correction reason:', '');
            if (reason === null || !reason.trim()) { notify('A correction reason is required.'); return; }
            const evidenceInput = await uiPrompt('Evidence references, separated by semicolons:', '');
            if (evidenceInput === null) return;
            const result = this.commitSocialMutation('parentage.correct', { parentageId:id,
              parentCharacterId:participants[parentIndex].id, type, reason:reason.trim(),
              evidence:evidenceInput.split(';').map(x => x.trim()).filter(Boolean),
              source:'campaign_relationship_editor'
            });
            if (!result.ok) { notify(`Could not correct parentage (${result.reason}).`); return; }
            await this.save(); this.paint(); notify('Parentage correction recorded; previous assertion retained in history.'); return;
          }
          if (action !== 'edit') { notify('Choose edit, dispute or correct.'); return; }
          const notes = await uiPrompt('Parentage details / notes (type changes require Correct so history is preserved):', parentage.notes || '');
          if (notes === null) return;
          const result = this.commitSocialMutation('parentage.update', { parentageId:id, changes:{notes:notes.trim().slice(0,1200)} });
          if (!result.ok) { notify(`Could not update parentage (${result.reason}).`); return; }
          await this.save(); this.paint(); notify('Parentage updated.'); return;
        }
        if (!link || link.status !== 'active') return;
        const typeInput = await uiPrompt(`Relationship type (${RGS_RELATIONSHIP_TYPES.join(', ')}):`, link.type);
        if (typeInput === null) return;
        const type = typeInput.trim().toLowerCase();
        if (!RGS_RELATIONSHIP_TYPES.includes(type)) { notify('Unsupported relationship type.'); return; }
        const notes = await uiPrompt('Relationship details / notes:', link.notes || '');
        if (notes === null) return;
        const changes = { type, notes: notes.trim().slice(0, 1200) };
        if (link.partnership || ['spouse','romantic','betrothed'].includes(type)) {
          const kind = type === 'spouse' ? 'marriage' : type === 'betrothed' ? 'betrothal' : 'romantic';
          const current = link.partnership || {};
          const arrangementInput = await uiPrompt('Partnership arrangement (exclusive, non_exclusive, open, unspecified):', current.arrangement || 'unspecified');
          if (arrangementInput === null) return;
          const legalInput = await uiPrompt('Legal recognition (recognised, unrecognised, contested, unknown):', current.legalRecognition || 'unknown');
          if (legalInput === null) return;
          const culturalInput = await uiPrompt('Cultural recognition (recognised, unrecognised, contested, unknown):', current.culturalRecognition || 'unknown');
          if (culturalInput === null) return;
          const arrangement = arrangementInput.trim().toLowerCase(), legalRecognition = legalInput.trim().toLowerCase(), culturalRecognition = culturalInput.trim().toLowerCase();
          if (!['exclusive','non_exclusive','open','unspecified'].includes(arrangement) || !['recognised','unrecognised','contested','unknown'].includes(legalRecognition) || !['recognised','unrecognised','contested','unknown'].includes(culturalRecognition)) { notify('Invalid partnership arrangement or recognition value.'); return; }
          changes.partnership = { ...current, kind, arrangement, legalRecognition, culturalRecognition };
        } else if (link.partnership) {
          changes.partnership = null;
        }
        const result = this.commitSocialMutation('relationship.update',{relationshipId:id,changes});
        if (!result.ok) { notify(`Could not update relationship (${result.reason}).`); return; }
        await this.save(); this.paint();
      },

      // delete an NPC link
      async deleteSocialLink(id) {
        rgsNormalizeState(this.state);
        const link = this.state.rgs?.relationshipsById?.[id];
        const parentage = this.state.rgs?.parentageById?.[id];
        if ((!link || link.status !== 'active') && (!parentage || parentage.status !== 'active')) return;
        const fromId = parentage?.parentCharacterId || link?.fromCharacterId;
        const toId = parentage?.childCharacterId || link?.toCharacterId;
        const type = parentage ? 'parent-child' : link.type;
        const label = `${socialParticipantName(this.state, fromId === 'character:protagonist' ? 'player' : fromId)} → ${socialParticipantName(this.state, toId === 'character:protagonist' ? 'player' : toId)} (${type})`;
        let result;
        if (link?.partnership) {
          const action = await uiPrompt('Partnership status: separated, former (divorced / ended), annulled:', 'former');
          if (action === null) return;
          const status = action.trim().toLowerCase();
          if (!['separated','former','annulled'].includes(status)) { notify('Choose separated, former or annulled.'); return; }
          if (!await uiConfirm(`Mark partnership ${status}: ${label}? The historical record will be retained.`)) return;
          result = this.commitSocialMutation('relationship.partnership_status', { relationshipId:id, status });
        } else {
          if (!await uiConfirm(`End relationship link: ${label}? The historical record will be retained and neither character will be deleted.`)) return;
          result = this.commitSocialMutation(parentage ? 'parentage.end' : 'relationship.end', parentage ? { parentageId:id } : { relationshipId:id });
        }
        if (!result.ok) { notify(`Could not remove relationship (${result.reason}).`); return; }
        await this.save(); this.paint(); notify('Relationship link removed.');
      },
    });
