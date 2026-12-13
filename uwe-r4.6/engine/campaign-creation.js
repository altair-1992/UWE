// Pure campaign-candidate construction. This function does not read or mutate live campaign state,
// write storage, change undo history, or start AI. The caller owns the commit boundary.
function buildCampaignCandidateFromDraft(rawDraft, basePreset, setupMode = 'basic', existingLore = []) {
  const preset = clone(basePreset);
  let draft = clone(rawDraft);
  draft = normalizeCreationDraft(draft, preset);
      const draftIssues = validateCreationDraft(draft, preset);
      const draftErrors = draftIssues.filter(issue => issue.level === 'error');
      if (draftErrors.length) throw new Error(draftErrors.map(issue => issue.message).join(' '));
      const worldCompositionSelection = draft.worldComposition && typeof draft.worldComposition === 'object' ? draft.worldComposition : {};
      const worldComposition = typeof resolveUweWorldComposition === 'function'
        ? resolveUweWorldComposition({ ...worldCompositionSelection, worldId:draft.worldFoundationId || 'custom' })
        : null;
      if (worldComposition && !worldComposition.valid) throw new Error(worldComposition.issues.filter(issue => issue.severity === 'error').map(issue => issue.message).join(' '));
      const adaptiveSelection=typeof getUweAdaptiveCreationSelection==='function'?getUweAdaptiveCreationSelection(draft,preset):{};
      const adaptiveCreation=typeof resolveUweAdaptiveCreationFields==='function'?resolveUweAdaptiveCreationFields(adaptiveSelection):{fields:[],issues:[]};
      const adaptiveAnswers=Object.fromEntries((adaptiveCreation.fields||[]).filter(field=>Object.prototype.hasOwnProperty.call(draft.adaptiveCreationAnswers||{},field.id)).map(field=>[field.id,clone(draft.adaptiveCreationAnswers[field.id])]));
      const adaptiveSnapshot={version:1,worldId:adaptiveCreation.worldId||adaptiveSelection.worldId||'custom',fields:clone(adaptiveCreation.fields||[]),answers:adaptiveAnswers,sources:clone(adaptiveCreation.sources||[]),issues:clone(adaptiveCreation.issues||[])};
      const variantId = draft && draft.variantId ? draft.variantId : 'Standard';
      const resolvedPreset = resolveVariantPreset(preset, variantId);
      Object.assign(preset, resolvedPreset);
      const selectedPrimaryFrameworkId=worldComposition?.selection?.progression?.primary||'';
      const selectedPrimaryFramework=selectedPrimaryFrameworkId?UWE_PROGRESSION_FRAMEWORKS[selectedPrimaryFrameworkId]:null;
      if (selectedPrimaryFramework) {
        if (selectedPrimaryFramework.trackType!=='primary') throw new Error(`${selectedPrimaryFramework.name} is not a primary progression framework.`);
        if (selectedPrimaryFramework.advancement?.method!=='experience') throw new Error('This Beta 2 gameplay runtime currently supports experience-based primary progression. Non-XP primary advancement methods are registered for later engine integration.');
        preset.progression={frameworkId:selectedPrimaryFramework.id,name:selectedPrimaryFramework.name,baseNeed:selectedPrimaryFramework.advancement.baseNeed||100,stages:selectedPrimaryFramework.stages.map(stage=>({...clone(stage)}))};
      }
      if ((draft.worldName || '').trim()) {
        preset.name = draft.worldName.trim();
      }
      if ((draft.presetLabel || '').trim()) {
        preset.presetLabel = draft.presetLabel.trim();
        preset.genre = draft.presetLabel.trim();
      }
      if (draft.startYear !== undefined && Number.isFinite(Number(draft.startYear))) {
        preset.calendar = {
          ...(preset.calendar || { minutesPerDay: 1440, daysPerYear: 365 }),
          startYear: Number(draft.startYear)
        };
      }
      const origins = preset.origins || [{ name: 'Newcomer', stage: 0, resources: {} }];
      const chosenOriginText = (draft.originName || '').trim() || origins[Number(draft.originIdx) || 0]?.name || 'Newcomer';
      const matchedOrigin = origins.find(o => o.name.toLowerCase() === chosenOriginText.toLowerCase()) || origins[Number(draft.originIdx) || 0] || origins[0];
      const originName = chosenOriginText;

      const resMult = cl(Number(draft.resourceMult) || 1.0, 0.2, 5);
      const res = {};
      for (const r of preset.resources || []) {
        res[r.id] = Math.round((Number(r.start ?? 0)) * resMult);
      }
      for (const [rk, rv] of Object.entries(matchedOrigin?.resources || {})) {
        res[rk] = Math.round((Number(rv) || 0) * resMult);
      }

      const attrs = {};
      for (const a of preset.attributes || []) attrs[a.id] = a.base ?? 10;

      const cleanFacName = (draft.factionName || '').trim() || 'Unaffiliated';
      const cleanFacRank = cleanFacName === 'Unaffiliated' ? 'Outsider' : ((draft.factionRank || '').trim() || 'Initiate');
      const startRegion = (draft.region || '').trim() || 'Starting Frontier';
      const startPlace = (draft.place || '').trim() || startRegion;
      const charName = (draft.name || '').trim() || 'Nameless';
      const startAge = cl(Number(draft.age) || 18, 1, 100000);
      const maxStageIdx = Math.max(0, (preset.progression?.stages?.length || 1) - 1);
      const chosenStage = draft.startingStageIdx !== undefined && draft.startingStageIdx !== null
        ? cl(Number(draft.startingStageIdx) || 0, 0, maxStageIdx)
        : cl(Number(matchedOrigin?.stage) || 0, 0, maxStageIdx);

      // Build all candidate records in memory. Nothing in the active campaign
      // stores or live campaign state is changed until the replacement commit succeeds.
      const candidateEntities = [];
      const stageCandidateEntity = row => {
        const existingIndex = candidateEntities.findIndex(item => item.id === row.id);
        if (existingIndex >= 0) candidateEntities[existingIndex] = row;
        else candidateEntities.push(row);
      };

      const chosenBody = (draft.body || STARTING_BODY_OPTIONS[0]).trim();
      const chosenAptitude = (draft.aptitude || STARTING_APTITUDE_OPTIONS[0]).trim();
      const chosenProfession = (draft.profession || (draft.characterProfessions?.[0]?.name) || STARTING_PROFESSION_OPTIONS[0]).trim();
      const selectedArchetypeIds = Array.isArray(draft.characterArchetypes) ? draft.characterArchetypes.filter(id => typeof UWE_CHARACTER_ARCHETYPE_LIBRARY !== 'undefined' && UWE_CHARACTER_ARCHETYPE_LIBRARY[id]) : [];
      const chosenArchetype = (draft.archetype || (typeof UWE_CHARACTER_ARCHETYPE_LIBRARY !== 'undefined' ? UWE_CHARACTER_ARCHETYPE_LIBRARY[selectedArchetypeIds[0]]?.name : '') || PERSONALITY_ARCHETYPES[0]).trim();
      const chosenTechnique = (draft.startingTechnique || '').trim();
      const chosenNaming = (draft.namingConvention || getPresetCreationPool(preset).namingConvention || 'English').trim();
      const launchSchema = getCreationSchema(preset);
      const charExtras = {};
      for (const f of launchSchema.extras || []) {
        const v = String((draft.extras || {})[f.id] ?? f.def ?? '').trim();
        if (v) charExtras[f.id] = { label: f.label, value: v.slice(0, 300) };
      }
      const charCheat = normalizeCheat(draft.cheat && draft.cheat.enabled ? draft.cheat : null);
      const charSecretInheritance = typeof normalizeSecretInheritance === 'function' ? normalizeSecretInheritance(draft.secretInheritance, draft.cheat) : (draft.secretInheritance || { enabled:!!(draft.cheat?.secretName||draft.cheat?.secretSource), name:draft.cheat?.secretName||'', source:draft.cheat?.secretSource||'', knownBy:draft.cheat?.secretKnownBy||'', exposureRisk:draft.cheat?.secretRisk||'' });

      const freshState = normalizeState({
        t: 0,
        n: 0,
        worldConfig: preset,
        worldRules: (draft.worldRules || preset.defaultRules || '').trim(),
        worldPremise: String(draft.worldPremise || '').trim(),
        ...(worldComposition ? { worldComposition: {
          version:2,
          foundationId:worldComposition.worldId,
          modifiers:[...worldComposition.selection.modifiers],
          modifierParameters:clone(worldComposition.selection.modifierParameters || {}),
          modifierDefinitions:worldComposition.options.filter(option=>option.source==='user').map(option=>clone(option)),
          premises:[...worldComposition.selection.premises],
          customPremiseText:worldComposition.selection.customPremiseText || '',
          customStartingScenarioText:worldComposition.selection.customStartingScenarioText || '',
          customOpeningEventText:worldComposition.selection.customOpeningEventText || '',
          objectives:[...(worldComposition.selection.objectives || [])],
          customObjectiveText:worldComposition.selection.customObjectiveText || '',
          startingScenario:worldComposition.selection.startingScenario || '',
          openingEvent:worldComposition.selection.openingEvent || '',
          narrativeStyles:[...(worldComposition.selection.narrativeStyles || [])],
          narrativeControls:clone(worldComposition.selection.narrativeControls || {}),
          narrativePreferences:clone(worldComposition.selection.narrativePreferences || {}),
          progression:clone(worldComposition.selection.progression || {primary:'',secondary:'',social:''}),
          mechanics:[...worldComposition.mechanics],
          rules:[...worldComposition.rules],
          compatibilityNotes:[...(worldComposition.compatibilityNotes || [])]
        } } : {}),
        options: {
          pacing: draft.pacing || 'Balanced',
          difficulty: draft.difficulty || 'Standard',
          namingConvention: chosenNaming,
          body: chosenBody,
          aptitude: chosenAptitude,
          profession: chosenProfession,
          resourceMult: resMult,
          xpMult: cl(Number(draft.xpMult) || 1.0, 0.2, 5),
          autoAtlasRoutes: draft.autoAtlasRoutes !== false,
          autoBondSync: draft.autoBondSync !== false, faction: cleanFacName, factionRank: cleanFacRank
        },
        rel: {},
        npcRecords: {},
        socialLinks: [],
        atlas: { places: {}, routes: [], currentPlaceId: '' },
        family: {
          houseName: (draft.houseName || '').trim(),
          houseRank: (draft.houseRank || 'Founding Line').trim(),
          housePrestige: (draft.houseName || '').trim() ? 25 : 10,
          spouses: [],
          children: []
        },
        inventory: {
          items: (draft.startingItem || '').trim()
            ? [{ id: 'item_start', name: draft.startingItem.trim(), category: 'Gear', powerBonus: 6, qty: 1, equipped: true }]
            : [],
          techniques: chosenTechnique
            ? [{ id: 'tech_start', name: chosenTechnique, kind: chosenProfession || 'Signature Art', rank: originName, mastery: 1, powerBonus: 8 }]
            : []
        },
        economy: {
          assets: (draft.startingAsset || '').trim()
            ? [{ id: 'asset_start', name: draft.startingAsset.trim(), kind: 'Venture', incomePerCycle: 30, upkeepPerCycle: 5 }]
            : [],
          marketMood: 'Balanced'
        },
        char: {
          name: charName,
          age0: startAge,
          t0: 0,
          gender: (draft.gender || 'Unspecified').trim(),
          appearance: (draft.appearance || '').trim(),
          origin: originName,
          persona: {
            archetype: chosenArchetype,
            body: chosenBody,
            aptitude: chosenAptitude,
            profession: chosenProfession,
            temperament: (draft.temperament || 'Measured & Observant').trim(),
            ambition: (draft.ambition || 'Carve an unshakable place in the world').trim(),
            coreValues: (draft.coreValues || 'Autonomy and earned leverage').trim(),
            flawOrCode: (draft.flawOrCode || 'Slow to trust without proof').trim()
          },
          extras: charExtras,
          cheat: charCheat,
          secretInheritance: charSecretInheritance.enabled ? charSecretInheritance : null,
          adaptiveCreation:clone(adaptiveSnapshot),
          traitA: (draft.traitA || chosenAptitude).trim(),
          traitB: (draft.traitB || chosenBody).trim(),
          stage: chosenStage,
          xp: 0,
          tension: cl(Math.round(Number(draft.startingTension) || 0), 0, 100),
          loc: startPlace,
          attrs,
          res,
          milestones: [{ title: `Journey Begun: ${originName}`, detail: `Started in ${startRegion} (${chosenProfession})`, clock: formatClock({ worldConfig: preset }, 0) }]
        }
      });

      const partyRegistry = typeof UWE_PARTY_CONFIGURATIONS !== 'undefined' ? UWE_PARTY_CONFIGURATIONS : {single:{id:'single',playerCharacters:1,companions:false}};
      const partyConfig = partyRegistry[draft.partyConfiguration] || partyRegistry.single;
      const professionRecords = Array.isArray(draft.characterProfessions) ? draft.characterProfessions.map(item => typeof item === 'string' ? {id:item,name:(typeof UWE_PROFESSION_LIBRARY !== 'undefined' ? UWE_PROFESSION_LIBRARY[item]?.name : '')||item,status:'current'} : {...item}) : [];
      if (draft.profession && (!professionRecords.length || String(professionRecords[0].name || '') !== chosenProfession)) {
        const knownProfession = typeof UWE_PROFESSION_LIBRARY !== 'undefined' ? Object.values(UWE_PROFESSION_LIBRARY).find(item => item.name.toLowerCase() === chosenProfession.toLowerCase()) : null;
        const primaryRecord = {id:knownProfession?.id || 'legacy_custom_profession',name:chosenProfession,status:'current'};
        if (professionRecords.length) professionRecords[0] = primaryRecord; else professionRecords.push(primaryRecord);
      }
      const characterProfileData = {
        id:'character:protagonist',control:'player',creationMode:draft.characterCreationMode||'guided',
        identity:{name:charName,age:startAge,gender:freshState.char.gender,species:draft.species||'',lineage:draft.lineage||'',nationality:draft.nationality||'',civilization:draft.civilization||'',birthplace:draft.birthplace||'',residence:draft.residence||'',socialStatus:draft.socialStatus||'',legalIdentity:draft.legalIdentity||''},
        appearance:{...(draft.characterAppearance&&typeof draft.characterAppearance==='object'?clone(draft.characterAppearance):{}),description:String(draft.characterAppearance?.description||freshState.char.appearance||'')},
        archetypes:selectedArchetypeIds.length?selectedArchetypeIds:(chosenArchetype?[chosenArchetype.toLowerCase().replace(/[^a-z0-9]+/g,'_')]:[]),
        primaryArchetype:selectedArchetypeIds[0]||'',
        professions:professionRecords.length?professionRecords:[{id:'legacy_custom_profession',name:chosenProfession,status:'current'}],
        background:{origin:originName,entries:Array.isArray(draft.backgroundEntries)?draft.backgroundEntries:[],notes:String(draft.backgroundNotes||''),familyHistory:String(draft.characterBackgroundDetails?.familyHistory||''),educationHistory:String(draft.characterBackgroundDetails?.educationHistory||''),socialStanding:String(draft.characterBackgroundDetails?.socialStanding||''),previousOccupations:String(draft.characterBackgroundDetails?.previousOccupations||'').split(/\r?\n/).map(x=>x.trim()).filter(Boolean),previousAffiliations:String(draft.characterBackgroundDetails?.previousAffiliations||'').split(/\r?\n/).map(x=>x.trim()).filter(Boolean),achievements:String(draft.characterBackgroundDetails?.achievements||'').split(/\r?\n/).map(x=>x.trim()).filter(Boolean),failures:String(draft.characterBackgroundDetails?.failures||'').split(/\r?\n/).map(x=>x.trim()).filter(Boolean),secrets:String(draft.characterBackgroundDetails?.secrets||'').split(/\r?\n/).map(x=>x.trim()).filter(Boolean),enemies:String(draft.characterBackgroundDetails?.enemies||'').split(/\r?\n/).map(x=>x.trim()).filter(Boolean),timeline:String(draft.characterBackgroundDetails?.timeline||'').split(/\r?\n/).map(x=>x.trim()).filter(Boolean)},upbringing:draft.upbringing||'',upbringingDetails:draft.upbringingDetails||'',personality:{temperament:freshState.char.persona.temperament,values:freshState.char.persona.coreValues,flawOrCode:freshState.char.persona.flawOrCode,dimensions:clone(draft.characterPersonality?.dimensions||{}),traits:Array.isArray(draft.characterPersonality?.traits)?draft.characterPersonality.traits:[],strengths:Array.isArray(draft.characterPersonality?.strengths)?draft.characterPersonality.strengths:[],weaknesses:Array.isArray(draft.characterPersonality?.weaknesses)?draft.characterPersonality.weaknesses:[],fears:Array.isArray(draft.characterPersonality?.fears)?draft.characterPersonality.fears:[],habits:Array.isArray(draft.characterPersonality?.habits)?draft.characterPersonality.habits:[],beliefs:Array.isArray(draft.characterPersonality?.beliefs)?draft.characterPersonality.beliefs:[]},motivations:[...((Array.isArray(draft.characterMotivations)?draft.characterMotivations:[]).map(id=>(typeof UWE_MOTIVATION_LIBRARY!=='undefined'?UWE_MOTIVATION_LIBRARY[id]?.name:'')||id)),freshState.char.persona.ambition].filter(Boolean),customCatalogues:clone(draft.customCharacterCatalogues||{}),attributes:{...attrs,model:draft.attributeSystem?.model||'freeform',scaleMin:draft.attributeSystem?.scaleMin??0,scaleMax:draft.attributeSystem?.scaleMax??10,scaleLabel:draft.attributeSystem?.scaleLabel||'',notes:draft.attributeSystem?.notes||'',entries:clone(draft.characterAttributes||[])},skills:clone(draft.characterSkills||[]),abilities:clone(draft.characterAbilities||[]),relationships:[...clone(draft.characterRelationships||[]),...clone(draft.protagonistRelationships||[])],affiliations:clone(draft.characterAffiliations||[]),socialProfile:clone(draft.characterSocialProfile||{standing:draft.socialStatus||'',positions:[]}),educationRecords:clone(draft.characterEducationRecords||[]),serviceRecords:clone(draft.characterServiceRecords||[]),characterStatuses:clone(draft.characterStatuses||[]),narrativeRoles:clone(draft.characterNarrativeRoles||[]),partyRoles:clone(draft.characterPartyRoles||[]),temporalIdentity:clone(draft.characterTemporalIdentity||{}),gameplayRoles:clone(draft.characterGameplayRoles||[]),potential:clone(draft.characterPotential||{entries:[],notes:''}),progression:{stage:chosenStage},resources:{...(clone(draft.characterResources||{entries:[],notes:''})),balances:clone(res)},customFields:clone(draft.characterCustomFields||[]),adaptiveCreation:clone(adaptiveSnapshot),specialAdvantages:(Array.isArray(draft.specialAdvantages)?draft.specialAdvantages:[]).map(record=>{
          const definition=record?.customDefinition||(typeof UWE_SPECIAL_ADVANTAGES!=='undefined'?UWE_SPECIAL_ADVANTAGES[record?.definitionId]:null)||{};
          return {...clone(definition),...clone(record),definitionId:String(record?.definitionId||''),definition:clone(definition),source:record?.source||definition.source?.type||'registry'};
        }),overviewNotes:draft.characterOverviewNotes||'',history:freshState.char.milestones
      };
      const characterProfile = typeof normalizeUweCharacter === 'function' ? normalizeUweCharacter(characterProfileData) : characterProfileData;
      freshState.char.characterProfile = characterProfile;
      const startingResourceEntries = Array.isArray(draft.characterResources?.entries) ? draft.characterResources.entries : [];
      for (const item of startingResourceEntries) {
        const record = {id:String(item.id||`resource:${candidateEntities.length+1}`),sourceResourceId:String(item.id||''),name:String(item.name||'').trim(),category:item.category||'Custom',description:item.description||'',qty:Math.max(0,Number(item.quantity??1)||0),notes:item.notes||''};
        if (!record.name) continue;
        if (item.kind === 'currency') {
          const amount=Number(String(item.amount||'').replace(/,/g,''));
          if(Number.isFinite(amount)){freshState.char.res ||= {};const key=`currency_${String(item.id||record.name).toLowerCase().replace(/[^a-z0-9]+/g,'_').slice(0,48)}`;freshState.char.res[key]=amount;}
        } else if (item.kind === 'asset') {
          freshState.economy.assets.push({id:record.id,sourceResourceId:record.sourceResourceId,name:record.name,kind:item.category||'Asset',ownership:item.ownership||'Owned',value:item.value||'',incomePerCycle:Number(item.income)||0,upkeepPerCycle:Number(item.upkeep)||0,description:record.description,notes:record.notes});
        } else if (['possession','information'].includes(item.kind)) {
          freshState.inventory.items.push({...record,kind:item.kind,condition:item.condition||'',equipped:false});
        }
      }
      const additionalPlayerProfiles = partyConfig.playerCharacters > 1 && Array.isArray(draft.additionalPlayerCharacters)
        ? draft.additionalPlayerCharacters.slice(0, partyConfig.playerCharacters - 1).map((raw,index) => typeof normalizeUweCharacter === 'function'
          ? normalizeUweCharacter({ ...raw, id:raw.id||`character:player-${index+2}`, control:'player' }, { id:`character:player-${index+2}`, control:'player' })
          : { ...raw, id:raw.id||`character:player-${index+2}`, control:'player' })
        : [];
      const companionProfiles = partyConfig.companions && Array.isArray(draft.companions)
        ? draft.companions.slice(0,20).map((companion,index) => {
            const profile = typeof normalizeUweCharacter === 'function'
              ? normalizeUweCharacter({ ...companion, id:companion.id||`character:companion-${index+1}`, control:'ai' }, { id:`character:companion-${index+1}`, control:'ai' })
              : { ...companion, id:companion.id||`character:companion-${index+1}`, control:'ai' };
            const slug = stableNameSlug(profile.identity?.name || `companion-${index+1}`, 'companion').replace(/[^a-z0-9_-]+/gi,'_').slice(0,48);
            const entityId = String(profile.entityId || `npc:companion_${slug}_${index+1}`);
            profile.entityId = entityId;
            const name = profile.identity?.name || `Companion ${index+1}`;
            freshState.rel[entityId] = { name, role:'companion', stance:'Allied', affection:0, trust:50, status:'Known', notes:'AI-controlled party companion.' };
            freshState.npcRecords[entityId] = {
              id:entityId,name,age:profile.identity?.age??null,gender:profile.identity?.gender||'',
              appearance:profile.appearance?.description||'',personality:profile.personality?.temperament||'',
              ambition:(profile.motivations||[]).join(', '),background:profile.background?.notes||'',
              progression:String(profile.progression?.stage||''),abilities:(profile.skills||[]).map(skill=>skill.name).join(', '),
              faction:(profile.affiliations||[]).map(item=>item.name).join(', '),location:startPlace,history:'',status:'Active',characterProfile:profile
            };
            stageCandidateEntity({id:entityId,type:'npc',name});
            return profile;
          })
        : [];
      freshState.party = {
        schemaVersion:typeof UWE_CHARACTER_SCHEMA_VERSION !== 'undefined' ? UWE_CHARACTER_SCHEMA_VERSION : 1,
        configuration:partyConfig.id,
        playerControlled:[characterProfile,...additionalPlayerProfiles],
        companions:companionProfiles,
        companionsEnabled:partyConfig.companions
      };
      if (typeof normalizeUweProgressionState === 'function') {
        freshState.progressionState = normalizeUweProgressionState(freshState.progressionState || {}, {
          worldConfig:freshState.worldConfig, legacyStage:freshState.char.stage, legacyXp:freshState.char.xp, legacyOrigin:originName,
          primaryFrameworkId:worldComposition?.selection?.progression?.primary, secondaryFrameworkId:worldComposition?.selection?.progression?.secondary, socialFrameworkId:worldComposition?.selection?.progression?.social,
          characterProfile, playerControlled:freshState.party.playerControlled, companions:freshState.party.companions
        });
        const worldSourceId=String(freshState.worldConfig?.uiBase||freshState.worldConfig?.id||'blank').split('__')[0];
        const selectedSocialFrameworkId=worldComposition?.selection?.progression?.social||'';
        const socialFrameworkId=selectedSocialFrameworkId || `legacy_${worldSourceId}_institutional_ranks`;
        if ((cleanFacName !== 'Unaffiliated' || selectedSocialFrameworkId) && UWE_PROGRESSION_FRAMEWORKS[socialFrameworkId]) {
          const socialFramework=UWE_PROGRESSION_FRAMEWORKS[socialFrameworkId];
          const matchedRankIndex=socialFramework.stages.findIndex(stage=>stage.name.toLowerCase()===cleanFacRank.toLowerCase());
          const rankIndex=Math.max(0,matchedRankIndex);
          const institutionId=cleanFacName !== 'Unaffiliated'?`institution:${stableNameSlug(cleanFacName,'institution')}`:'social:general';
          const socialTrack=addUweInstitutionalProgressionTrack(freshState.progressionState,'character:protagonist',socialFrameworkId,institutionId,{stageIndex:rankIndex,currentStageId:matchedRankIndex>=0?socialFramework.stages[rankIndex].id:'custom_rank',status:matchedRankIndex>=0?'active':'custom',metadata:{institutionName:cleanFacName==='Unaffiliated'?'General Reputation':cleanFacName,rankLabel:cleanFacRank,customRank:matchedRankIndex<0,source:selectedSocialFrameworkId?'creation_selection':'legacy_faction_rank_template'}});
        }
      }

      registerAtlasPlace(freshState, {
        name: startPlace,
        region: startRegion,
        kind: 'Starting Locale',
        danger: (draft.realmDanger || 'Moderate').trim(),
        controller: cleanFacName,
        visited: true
      });

      if ((draft.startingSpouse || '').trim()) {
        const spName = draft.startingSpouse.trim();
        const spId = 'npc:' + stableNameSlug(spName, 'npc');
        freshState.family.spouses.push({ entityId: spId, name: spName, title: 'Spouse / Partner' });
        freshState.rel[spId] = { name: spName, role: 'spouse', stance: 'Devoted' };
        stageCandidateEntity({ id: spId, type: 'npc', name: spName });
      }
      if ((draft.startingBondName || '').trim()) {
        const bName = draft.startingBondName.trim();
        const bId = 'npc:' + stableNameSlug(bName, 'npc');
        freshState.rel[bId] = { name: bName, role: (draft.startingBondRole || 'ally').trim(), stance: draft.factionStance || 'Connected' };
        stageCandidateEntity({ id: bId, type: 'npc', name: bName });
      }


  // The initial normalizeState call runs before the wizard party is assembled.
  // Re-run RGS normalization now so Stage 7 party-profile links become canonical
  // campaign relationship/parentage facts before the candidate is persisted.
  if (typeof rgsNormalizeState === 'function') rgsNormalizeState(freshState);

  const keepLore = clone(Array.isArray(existingLore) ? existingLore : []);
  const draftLore = Array.isArray(draft.importedLore) ? clone(draft.importedLore) : [];
  freshState.lorebook = [...keepLore, ...draftLore.filter(e => !keepLore.some(old => old.id === e.id))];

  const narrativeAgencyMode=worldComposition?.selection?.narrativePreferences?.playerAgency||'strict';
  const narrativeAgencyGuidance=({
    strict:'Only narrate actions, thoughts and decisions the player explicitly supplied; stop at meaningful choices.',
    guided:'Brief sensory continuity and involuntary reactions are allowed, but never invent the protagonist’s intentional actions, thoughts or decisions.',
    cinematic:'Describe the execution and sensory framing of player-declared actions only; never choose the action or bypass validated outcomes.'
  })[narrativeAgencyMode];
  const compositionPrompt = worldComposition
    ? ` Narrative direction (presentation only; never changes world mechanics or outcomes): ${(worldComposition.selection.narrativeStyles || []).map(id => UWE_NARRATIVE_PROFILES?.[id]?.name || UWE_NARRATIVE_STYLES?.[id]?.name || id).join(', ') || 'Balanced default'}. Apply these style profiles as prose and scene-framing guidance. Control overrides (0–100): ${Object.entries(worldComposition.selection.narrativeControls || {}).map(([key,value]) => `${key}=${value}`).join(', ') || 'Use profile defaults'}. Campaign narrative preferences (presentation only): ${JSON.stringify(worldComposition.selection.narrativePreferences || {})}. ${narrativeAgencyGuidance} Never bypass world rules, permissions or knowledge boundaries. Canonical foundation: ${worldComposition.foundation?.name || worldComposition.worldId}. World modifiers: ${worldComposition.options.filter(option => option.type === 'world_modifier').map(option => option.name).join(', ') || 'None'}. Story premises: ${worldComposition.options.filter(option => option.type === 'story_premise').map(option => option.name).join(', ') || 'None'}${worldComposition.selection.customPremiseText ? `; Custom premise: ${worldComposition.selection.customPremiseText}` : ''}. Campaign objectives (first is primary): ${(worldComposition.selection.objectives || []).map((id,index) => `${index===0?'Primary':'Secondary'}: ${UWE_CAMPAIGN_OBJECTIVES?.[id]?.name || id}`).join('; ') || 'Unspecified'}${worldComposition.selection.customObjectiveText ? `; Custom: ${worldComposition.selection.customObjectiveText}` : ''}. Starting scenario: ${UWE_STARTING_SCENARIOS?.[worldComposition.selection.startingScenario]?.name || 'Custom / unspecified'}${worldComposition.selection.customStartingScenarioText ? `; Custom situation: ${worldComposition.selection.customStartingScenarioText}` : ''}. Opening event: ${UWE_OPENING_EVENTS?.[worldComposition.selection.openingEvent]?.name || 'Custom / unspecified'}${worldComposition.selection.customOpeningEventText ? `; Custom event: ${worldComposition.selection.customOpeningEventText}` : ''}. Progression frameworks: Primary ${UWE_PROGRESSION_FRAMEWORKS[worldComposition.selection.progression?.primary]?.name||'foundation default'}; Secondary ${UWE_PROGRESSION_FRAMEWORKS[worldComposition.selection.progression?.secondary]?.name||'Skill Mastery'}; Social ${UWE_PROGRESSION_FRAMEWORKS[worldComposition.selection.progression?.social]?.name||'not selected'}. Mechanic declarations are world-rule guidance for narrative consistency, not proof that a matching executable system is active. Do not claim a mechanic has changed campaign state unless a supported engine system performs and validates that transition. Declared mechanics: ${worldComposition.mechanics.join(', ') || 'No additional mechanics'}. Composition rules: ${worldComposition.rules.join(' | ') || 'No additional rules'}. Compatibility guidance: ${worldComposition.compatibilityNotes.join(' | ') || 'No unusual combinations selected'}.`
    : '';
  const capabilityPrompt = ` Character capabilities: attribute model ${draft.attributeSystem?.model || 'freeform'}; configured attributes ${(draft.characterAttributes||[]).map(item=>`${item.name}: ${item.value || 'unspecified'}${item.unit ? ` ${item.unit}` : ''}`).join(', ') || 'none'}. Attribute-system notes: ${draft.attributeSystem?.notes || 'None'}. Skills ${(draft.characterSkills||[]).map(item=>`${item.name} (${item.proficiency || 'Untrained'}${item.specialization ? `; specialization ${item.specialization}` : ''}${item.experience ? `; experience ${item.experience}` : ''})`).join(', ') || 'none specified'}. Relationships ${(draft.characterRelationships||[]).map(item=>`${item.name} (${item.type}; ${item.role || 'role unspecified'}; strength ${item.strength ?? 0}/100; trust ${item.trust || 'unspecified'}${item.history ? `; history ${item.history}` : ''}${item.obligations ? `; obligations ${item.obligations}` : ''})`).join(', ') || 'none specified'}. Affiliations ${(draft.characterAffiliations||[]).map(item=>`${item.name} (${item.type}; ${item.role || item.status || 'member'}; status ${item.status || 'unspecified'}; loyalty ${item.loyalty || 'unspecified'}${item.notes ? `; notes ${item.notes}` : ''})`).join(', ') || 'none specified'}. Appearance: ${draft.characterAppearance?.description || draft.appearance || 'unspecified'}; details ${Object.entries(draft.characterAppearance||{}).filter(([key,value])=>key!=='description'&&String(value||'').trim()).map(([key,value])=>`${key}: ${value}`).join(', ') || 'none'}. Potential ${(draft.characterPotential?.entries||[]).map(item=>`${item.name}: ${item.rating || 'unassessed'}${item.notes ? ` (${item.notes})` : ''}`).join(', ') || 'not specified'}. Starting resources ${(draft.characterResources?.entries||[]).map(item=>`${item.name} (${item.category}; ${['currency','obligation'].includes(item.kind)?(item.amount||'unspecified amount')+' '+(item.unit||''):item.quantity??1}${item.condition?'; '+item.condition:''}${item.notes?'; '+item.notes:''})`).join(', ')||'not specified'}. Resource notes: ${draft.characterResources?.notes||'None'}. Character overview notes: ${draft.characterOverviewNotes||'None'}. Custom character fields ${(draft.characterCustomFields||[]).map(field=>`${field.name}: ${field.value}`).join('; ')||'none'}. These details describe capabilities and connections; do not invent fixed mechanics where the world has not defined them.`;
  const companionsPrompt = (freshState.party?.companions || []).length ? ` AI-controlled companions: ${freshState.party.companions.map(c=>`${c.identity?.name || 'Unnamed companion'} (age ${c.identity?.age ?? 'unknown'}, ${c.identity?.gender || 'unspecified'}, species ${c.identity?.species || 'unspecified'}; appearance: ${c.appearance?.description || 'unspecified'}; party role: ${c.partyRole || 'unspecified'}; archetypes: ${(c.archetypes||[]).map(id=>(typeof UWE_CHARACTER_ARCHETYPE_LIBRARY!=='undefined'?UWE_CHARACTER_ARCHETYPE_LIBRARY[id]?.name:'')||id).join(', ')||'unspecified'}; professions: ${(c.professions||[]).map(p=>p.name||((typeof UWE_PROFESSION_LIBRARY!=='undefined'?UWE_PROFESSION_LIBRARY[p.id]?.name:'')||p.id)).join(', ')||'unspecified'}; personality: ${(c.personality?.traits||[]).join(', ')||c.personality?.temperament||'unspecified'}; background: ${c.background?.notes || 'unspecified'}; structured history: ${JSON.stringify({familyHistory:c.background?.familyHistory,educationHistory:c.background?.educationHistory,previousOccupations:c.background?.previousOccupations,previousAffiliations:c.background?.previousAffiliations,achievements:c.background?.achievements,failures:c.background?.failures,secrets:c.background?.secrets,enemies:c.background?.enemies,timeline:c.background?.timeline})}; social standing: ${JSON.stringify(c.socialProfile||{})}; education records: ${JSON.stringify(c.educationRecords||[])}; service/rank records: ${JSON.stringify(c.serviceRecords||[])}; motivation: ${(c.motivations||[]).join(', ')||'unspecified'}; recruitment: ${c.recruitmentCircumstances || 'unspecified'}; relationships: ${(c.relationships||[]).map(r=>`${r.type||'connection'} to ${r.name||r.targetCharacterId||'party member'} (${r.disposition||'unspecified'}, trust ${r.trustLevel??'unknown'})`).join(', ')||'unspecified'})`).join('; ')}. Treat these as established AI-controlled party members, not player-controlled protagonists.` : '';
  const additionalPlayersPrompt = (freshState.party?.playerControlled || []).length > 1 ? ` Additional player-controlled protagonists: ${freshState.party.playerControlled.slice(1).map(c=>`${c.identity?.name || 'Unnamed player character'} (age ${c.identity?.age ?? 'unknown'}, ${c.identity?.gender || 'unspecified'}, species ${c.identity?.species || 'unspecified'}; appearance: ${c.appearance?.description || 'unspecified'}; background: ${c.background?.notes || 'unspecified'}; structured history: ${JSON.stringify({familyHistory:c.background?.familyHistory,educationHistory:c.background?.educationHistory,previousOccupations:c.background?.previousOccupations,previousAffiliations:c.background?.previousAffiliations,achievements:c.background?.achievements,failures:c.background?.failures,secrets:c.background?.secrets,enemies:c.background?.enemies,timeline:c.background?.timeline})}; social standing: ${JSON.stringify(c.socialProfile||{})}; education records: ${JSON.stringify(c.educationRecords||[])}; service/rank records: ${JSON.stringify(c.serviceRecords||[])}; upbringing: ${c.upbringingDetails || c.upbringing || 'unspecified'}; personality: ${(c.personality?.traits||[]).join(', ')||c.personality?.notes||'unspecified'}; goals: ${(c.motivations||[]).join(', ')||'unspecified'}; archetypes: ${(c.archetypes||[]).map(id=>(UWE_CHARACTER_ARCHETYPE_LIBRARY?.[id]?.name)||id).join(', ')||'unspecified'}; professions: ${(c.professions||[]).map(p=>p.name||UWE_PROFESSION_LIBRARY?.[p.id]?.name||p.id).join(', ')||'unspecified'}; relationships: ${(c.relationships||[]).map(r=>`${r.type||'connection'} to ${r.name||r.targetCharacterId||'party member'} (${r.disposition||'unspecified'}, trust ${r.trustLevel??'unknown'})`).join(', ')||'unspecified'})`).join('; ')}. These characters are controlled by the player; never decide their actions or dialogue without player input.` : '';
  const backgroundPrompt = ` Character identity: species ${draft.species || 'unspecified'}; lineage ${draft.lineage || 'unspecified'}; nationality ${draft.nationality || 'unspecified'}; civilization ${draft.civilization || 'unspecified'}; birthplace ${draft.birthplace || 'unspecified'}; residence ${draft.residence || 'unspecified'}; social status ${draft.socialStatus || 'unspecified'}. Structured social profile: ${JSON.stringify(draft.characterSocialProfile||{})}. Education records: ${JSON.stringify(draft.characterEducationRecords||[])}. Service and rank records: ${JSON.stringify(draft.characterServiceRecords||[])}. Character statuses: ${(draft.characterStatuses||[]).join(', ')||'none'}. Narrative roles: ${(draft.characterNarrativeRoles||[]).join(', ')||'none'}. Party roles: ${(draft.characterPartyRoles||[]).join(', ')||'none'}. Temporal identity: ${JSON.stringify(draft.characterTemporalIdentity||{})}. Gameplay roles: ${(draft.characterGameplayRoles||[]).join(', ')||'none'}. Formative background: ${(draft.backgroundEntries||[]).map(id=>(typeof UWE_BACKGROUND_LIBRARY!=='undefined'?UWE_BACKGROUND_LIBRARY[id]?.name:'')||id).join(', ') || 'unspecified'}. Background notes: ${draft.backgroundNotes || 'None'}. Structured history: ${Object.entries(draft.characterBackgroundDetails||{}).filter(([,value])=>String(value||'').trim()).map(([key,value])=>`${key}: ${value}`).join('; ')||'none supplied'}. Upbringing: ${draft.upbringing || 'unspecified'}; ${draft.upbringingDetails || 'No additional details'}. Personality traits: ${(draft.characterPersonality?.traits||[]).map(id=>(typeof UWE_PERSONALITY_TRAIT_LIBRARY!=='undefined'?UWE_PERSONALITY_TRAIT_LIBRARY[id]?.name:'')||id).join(', ') || 'unspecified'}. Personality dimensions: ${Object.entries(draft.characterPersonality?.dimensions||{}).map(([key,value])=>`${key}: ${value}`).join(', ') || 'unspecified'}. Additional motivations: ${(draft.characterMotivations||[]).map(id=>(typeof UWE_MOTIVATION_LIBRARY!=='undefined'?UWE_MOTIVATION_LIBRARY[id]?.name:'')||id).join(', ') || 'None'}. Interpret personality and motivations as tendencies and competing drives, not deterministic commands.`;
  const adaptivePrompt = Object.entries(adaptiveAnswers || {}).filter(([,value]) => value !== '' && value !== null && !(Array.isArray(value) && !value.length)).map(([id,value]) => `${id}: ${Array.isArray(value)?value.join(', '):String(value)}`).join('; ');
  const beginPrompt = `[BEGIN] Mode: ${setupMode}. Genre: ${preset.genre}. Naming Convention: ${chosenNaming}. Origin: ${originName}. Body: ${chosenBody}. Aptitude: ${chosenAptitude}. Profession: ${chosenProfession}. Additional professions: ${professionRecords.slice(1).map(item=>`${item.name} (${item.status||'current'})`).join(', ') || 'None'}. Technique: ${chosenTechnique || 'None'}. Archetype: ${chosenArchetype}. Additional archetypes: ${selectedArchetypeIds.slice(1).map(id=>(typeof UWE_CHARACTER_ARCHETYPE_LIBRARY !== 'undefined' ? UWE_CHARACTER_ARCHETYPE_LIBRARY[id]?.name : '')||id).join(', ') || 'None'}. Party configuration: ${partyConfig.name || partyConfig.id}. Temperament: ${freshState.char.persona.temperament}. Traits: ${freshState.char.traitA || 'None'} / ${freshState.char.traitB || 'None'}. Ambition: ${freshState.char.persona.ambition}. Faction: ${cleanFacName} (${cleanFacRank}). Region: ${startRegion}. Place: ${startPlace}. Pacing: ${draft.pacing || 'Balanced'}. Challenge: ${draft.difficulty || 'Standard'}.${Object.values(charExtras).length ? ' Genre details: ' + Object.values(charExtras).map(x => `${x.label}: ${x.value}`).join('; ') + '.' : ''}${adaptivePrompt ? ' Adaptive foundation and extension details (preserve as character canon; do not invent mechanical effects beyond defined rules): ' + adaptivePrompt.slice(0,10000) + '.' : ''}${charCheat ? ' Protagonist special advantage (respect its defined rules; reveal appropriately): ' + (charCheat.advantageId ? `Registry ID ${charCheat.advantageId}; category ${charCheat.registryCategory || 'custom'}. ` : '') + describeCheat(charCheat) + '.' : ''}${charSecretInheritance?.enabled ? ' Separate secret inheritance canon (do not assume it is itself a power; preserve lineage, ownership, history, obligations and hidden truths; reveal only when discovered or narratively appropriate): ' + describeSecretInheritance(charSecretInheritance,{maxTokens:6000,fullMaxTokens:8000,includeFull:true}) + '.' : ''}${backgroundPrompt}${capabilityPrompt}${additionalPlayersPrompt}${companionsPrompt}${compositionPrompt} World premise: ${draft.worldPremise || ''}. ${draft.openingNotes || ''}`;
  return { draft, preset, freshState, candidateEntities, chosenNaming, beginPrompt };
}
