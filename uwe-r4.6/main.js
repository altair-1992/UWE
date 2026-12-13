// Core app file: wizard, render helpers and the `app` object's state fields. Methods live in src/app/*.js and src/ai/providers.js.
// DEBUG: in the browser console, `app.state` (campaign), `app.cfg` (settings), `await app.callTextModel(...)` all work. Errors show in the red overlay.
// ------------------------------------------------------------
    //@include core/util.js

    //@include core/storage.js

    //@include engine/library-registry.js

    //@include engine/package-format.js

    //@include engine/package-diagnostics.js

    //@include engine/package-dependency-resolver.js

    //@include engine/package-compatibility-resolver.js

    //@include engine/package-contribution-loader.js

    //@include engine/content-activation.js

    //@include engine/package-composer.js

    //@include data/package-format-builtins.js

    //@include engine/presentation-registry.js

    //@include data/presentation-builtins.js

    //@include data/creation-options.js

    //@include data/preset-creation-schema.js
    //@include data/cheat-library.js
    //@include data/creation-draft.js

    //@include data/presets.js

    //@include data/presets-extra.js

    //@include data/preset-variants.js

    //@include data/legacy-migration-map.js

    //@include engine/world-composition.js

    //@include engine/creation-extension-system.js

    //@include data/progression-frameworks.js

    //@include engine/progression-system.js

    //@include engine/effect-system.js
    //@include engine/mechanical-validation.js
    //@include engine/mechanical-completion.js
    //@include data/effect-registry-builtins.js

    //@include engine/character-system.js

    //@include data/character-library-migration.js

    //@include engine/background-consequences.js

    // Active archetype pickers use the canonical character library. Legacy mixed
    // personality/archetype labels are translated at the boundary, not offered again.
    function getCanonicalArchetypeOptions(schema = {}) {
      const canonical = Object.values(UWE_CHARACTER_ARCHETYPE_LIBRARY || {}).map(item => item.name);
      const legacy = typeof PERSONALITY_ARCHETYPES !== 'undefined' ? PERSONALITY_ARCHETYPES : [];
      const mapped = (schema.archetypes || []).map(label => {
        const id = UWE_LEGACY_ARCHETYPE_NAME_MAP?.[label];
        return id ? (UWE_CHARACTER_ARCHETYPE_LIBRARY?.[id]?.name || id) : label;
      }).filter(label => label && !legacy.includes(label));
      return [...new Set([...canonical, ...mapped])];
    }

    // User-authored modifier registry must load before Creation Studio renderers reference it.
    //@include engine/world-modifier-library.js

    //@include data/world-modifier-presets.js

    // starting bodies/aptitudes/techniques/professions offered for a preset
    function getPresetCreationPool(preset) {
      const id = preset?.id || 'blank';
      const extra = preset?.creationPool || PRESET_CREATION_EXTRAS[id] || PRESET_CREATION_EXTRAS.blank;
      const traitA = (preset?.traits?.optionsA || []).map(o => o.name);
      const traitB = (preset?.traits?.optionsB || []).map(o => o.name);
      return {
        namingConvention: extra.namingConvention || 'English',
        bodies: [...new Set([...(extra.bodies || []), ...STARTING_BODY_OPTIONS])],
        aptitudes: [...new Set([...traitA, ...(extra.aptitudes || []), ...STARTING_APTITUDE_OPTIONS])],
        techniques: [...new Set([...(extra.techniques || []), ...STARTING_TECHNIQUE_OPTIONS])],
        professions: [...new Set([...(extra.professions || []), ...STARTING_PROFESSION_OPTIONS])],
        traitsA: traitA.length ? traitA : STARTING_APTITUDE_OPTIONS,
        traitsB: traitB.length ? [...new Set([...traitB, ...(extra.bodies || [])])] : STARTING_BODY_OPTIONS,
        regions: extra.regions || ['Borderland Frontier', 'Central Hub', 'Outer Wilds'],
        places: extra.places || ['Starting Outpost', 'Central Square', 'Ancient Ruin']
      };
    }

    // pick a random full name from a convention pool, respecting the pool's order
    // ('surname' = "Surname Given", 'given' = "Given Surname").
    function randomConventionName(convention) {
      const pool = getConventionNamePool(convention);
      if (!pool) return '';
      const given = pool.given?.[Math.floor(Math.random() * pool.given.length)] || '';
      const surn = pool.surnames?.[Math.floor(Math.random() * pool.surnames.length)] || '';
      if (!given || !surn) return '';
      return pool.order === 'surname' ? `${surn} ${given}` : `${given} ${surn}`;
    }

    // pick a random mixed name: given name from one convention, surname from another
    // e.g. "John Wu" (English given + Chinese surname), "Peter Sato" (English given + Japanese surname).
    function randomMixedName() {
      const keys = Object.keys(CONVENTION_NAME_POOLS).filter(k => k !== 'All' && k !== 'Mixed');
      const a = keys[Math.floor(Math.random() * keys.length)];
      let b = keys[Math.floor(Math.random() * keys.length)];
      while (b === a) b = keys[Math.floor(Math.random() * keys.length)];
      const pa = getConventionNamePool(a);
      const pb = getConventionNamePool(b);
      const given = pa.given?.[Math.floor(Math.random() * pa.given.length)] || '';
      const surn = pb.surnames?.[Math.floor(Math.random() * pb.surnames.length)] || '';
      if (!given || !surn) return '';
      return `${given} ${surn}`;
    }

    function randomDraftName(draft, previous = '') {
      const convention = String(draft?.namingConvention || 'English');
      let candidate = convention === 'Mixed' ? randomMixedName() : randomConventionName(convention);
      if (!candidate) candidate = randomConventionName('English');
      if (candidate && candidate === previous) candidate = randomConventionName(convention === 'Mixed' ? 'Fantasy' : convention);
      return candidate || 'Avery Rowan';
    }

    function randomFrom(list, current = '') {
      const choices = (Array.isArray(list) ? list : []).map(x => typeof x === 'string' ? x : x?.name).filter(Boolean);
      if (!choices.length) return '';
      const alternatives = choices.filter(x => x !== current);
      const pool = alternatives.length ? alternatives : choices;
      return pool[Math.floor(Math.random() * pool.length)];
    }

    // default editable system-prompt blocks
    function createDefaultSystemPrompts() {
      return [
        {
          id: 'sp_agency',
          title: 'Player Agency & Consequence',
          enabled: true,
          role: 'system',
          position: 'first',
          text: 'Never speak or decide actions for the player character. Let every choice carry realistic world and relationship consequences.'
        },
        {
          id: 'sp_sensory',
          title: 'Atmospheric & Character Voice',
          enabled: true,
          role: 'system',
          position: 'first',
          text: 'Ground scenes in vivid sensory details, distinct character speech rhythms, and clear emotional subtext.'
        },
        {
          id: 'sp_pacing',
          title: 'Scene Momentum & Hooks',
          enabled: false,
          role: 'user',
          position: 'last',
          text: 'End scenes with concrete developments, immediate choices, or active hooks without deciding the player’s own actions.'
        }
      ];
    }

    // cleans a saved prompt list (ids, roles, positions)
    function normalizeSystemPrompts(list) {
      if (!Array.isArray(list) || !list.length) return createDefaultSystemPrompts();
      return list.map((item, idx) => {
        const role = item?.role === 'user' ? 'user' : 'system';
        const pos = ['first', 'in_chat', 'last'].includes(item?.position) ? item.position : 'first';
        return {
          id: item?.id || `sp_${idx + 1}`,
          title: String(item?.title || `Prompt Block ${idx + 1}`).trim() || `Prompt Block ${idx + 1}`,
          enabled: item?.enabled !== false,
          role,
          position: pos,
          collapsed: item?.collapsed === true,
          text: String(item?.text || '')
        };
      });
    }

    // active world definition for a state (custom config or PRESETS entry); used everywhere
    function getWorld(S) {
      if (S && S.worldConfig && typeof S.worldConfig === 'object') {
        return S.worldConfig;
      }
      return PRESETS.blank;
    }

    // Shared identity controls live at module scope because both the unified
    // character editor and the legacy wizard identity renderer use them.
    // Keeping these helpers outside either renderer prevents scope-dependent
    // ReferenceErrors when the user opens a different creation mode.
    function getSystemGenderOptions(state = app.state) {
      const world = getWorld(state);
      const configured = world?.genderOptions || world?.characterOptions?.genderOptions || world?.identity?.genderOptions || [];
      return Array.isArray(configured) && configured.length
        ? [...new Set([...configured.map(String), 'Unspecified', 'Other', 'Prefer not to say'])]
        : ['Unspecified', 'Woman', 'Man', 'Non-binary', 'Other', 'Prefer not to say'];
    }

    function makeGenderSelect(value, onChange, state = app.state) {
      const options = getSystemGenderOptions(state);
      if (value && !options.includes(value)) options.splice(1, 0, value);
      const element = h('select', { onchange: event => onChange(event.target.value) },
        ...options.map(item => h('option', { value: item }, item)));
      element.value = value || 'Unspecified';
      return element;
    }

    function makeSpeciesSelect(value, onChange) {
      const options = Object.values(UWE_SPECIES_LIBRARY || {});
      const known = options.some(item => item.id === value);
      const element = h('select', { onchange: event => onChange(event.target.value) },
        h('option', { value: '' }, 'Unspecified'),
        ...options.map(item => h('option', { value: item.id }, item.name)),
        ...(value && !known ? [h('option', { value }, value)] : []));
      element.value = value || '';
      return element;
    }

    function speciesDetailsCard(value) {
      const item = UWE_SPECIES_LIBRARY?.[value];
      return h('div', { class: 'uwe-species-detail-card' },
        h('strong', {}, item?.name || value || 'No species selected'),
        h('p', { class: 'm' }, item?.description || (value
          ? 'Custom species. Add lineage and species-specific appearance details below.'
          : 'Choose a species to view its description.')),
        item?.category ? h('small', {}, `Category · ${item.category}`) : null);
    }

    // Resolve canonical foundations through their retained legacy data source.
    // The foundation ID is the new identity; legacy preset/variant data remains
    // the authoritative content bundle until each field has been migrated.
    function foundationIdForWorld(world, draft = {}) {
      if (draft.worldFoundationId && UWE_WORLD_FOUNDATIONS[draft.worldFoundationId]) return draft.worldFoundationId;
      const baseId = basePresetIdOf(world || {});
      const variantId = String(draft.variantId || world?.variant?.id || '');
      const match = Object.values(UWE_WORLD_FOUNDATIONS).find(f =>
        f.legacyPresetId === baseId && ((f.legacyVariantId || '') === (variantId === 'Standard' ? '' : variantId))
      );
      if (match) return match.id;
      return Object.values(UWE_WORLD_FOUNDATIONS).find(f => f.legacyPresetId === baseId && !f.legacyVariantId)?.id || 'custom';
    }

    function getProfessionSpecializationGuidance(professionId, specialization, draft = {}) {
      const metadata = UWE_PROFESSION_LIBRARY?.[professionId]?.specializationMetadata?.[specialization];
      if (!metadata) return null;
      const foundationId = foundationIdForWorld(getWorld(app.state), draft);
      const foundationNames = (metadata.foundationIds || []).map(id => UWE_WORLD_FOUNDATIONS[id]?.name || id);
      if (metadata.foundationIds?.includes(foundationId)) {
        return { status: 'Recommended here', message: `This specialization appears in the ${UWE_WORLD_FOUNDATIONS[foundationId]?.name || foundationId} legacy option set.` };
      }
      if (!foundationNames.length) {
        return { status: 'General option', message: 'This specialization has no foundation-specific restriction.' };
      }
      return { status: 'Cross-world option', message: `Originally listed for ${foundationNames.join(', ')}; it remains selectable in this world.` };
    }

    function selectWorldFoundation(foundationId, draft) {
      const foundation = UWE_WORLD_FOUNDATIONS[foundationId];
      if (!foundation) return false;
      const basePreset = PRESETS[foundation.legacyPresetId] || PRESETS.blank;
      const variantId = foundation.legacyVariantId || 'Standard';
      const nextPreset = variantId === 'Standard'
        ? clone(basePreset)
        : resolveVariantPreset(clone(basePreset), variantId);
      const previousPreset = clone(getWorld(app.state));
      app.state.worldConfig = nextPreset;
      app.state._setupDraft = transitionCreationDraft(draft, previousPreset, nextPreset, variantId);
      app.state._setupDraft.worldFoundationId = foundationId;
      app.state._keepDraft = null;
      app.applyAppearance();
      app.paint();
      return true;
    }

    function updateCatalogueSearch(draft,key,event) {
      const input=event.target, value=input.value;
      const caret=typeof input.selectionStart==='number'?input.selectionStart:value.length;
      draft[key]=value;
      app.paint();
      const replacement=document.querySelector(`[data-qol-input="${key}"]`);
      if(replacement){replacement.focus();try{replacement.setSelectionRange(caret,caret);}catch(_){}}
    }

    function renderWorldFoundationPicker(draft) {
      const selectedId = foundationIdForWorld(getWorld(app.state), draft);
      const all = Object.values(UWE_WORLD_FOUNDATIONS);
      const categoryOf = item => {
        if (['cultivation','wuxia'].includes(item.id)) return 'Eastern & Martial';
        if (['low_fantasy','high_fantasy','grimdark','urban_fantasy'].includes(item.id)) return 'Fantasy';
        if (['post_apocalyptic','seafaring'].includes(item.id)) return 'Survival & Exploration';
        if (['scifi','system_gates','tower_trials'].includes(item.id)) return 'Technology & Structured Systems';
        return 'Custom';
      };
      const categoryNames = ['Eastern & Martial','Fantasy','Survival & Exploration','Technology & Structured Systems','Custom'];
      const query = String(draft.foundationSearch || '').trim().toLowerCase();
      const category = draft.foundationCategory || 'all';
      const sort = draft.foundationSort || 'name';
      const visible = all.filter(item => (!query || `${item.name} ${item.description} ${(item.tags||[]).join(' ')}`.toLowerCase().includes(query)) && (category === 'all' || categoryOf(item) === category));
      visible.sort((a,b) => sort === 'category' ? categoryOf(a).localeCompare(categoryOf(b)) || a.name.localeCompare(b.name) : a.name.localeCompare(b.name));
      const cards = visible.map(foundation => {
        const active = selectedId === foundation.id;
        return h('button', { type:'button', class:'uwe-foundation-card' + (active ? ' active' : ''), 'aria-pressed':active?'true':'false', 'data-foundation-id':foundation.id,
          onclick:() => selectWorldFoundation(foundation.id, draft) },
          h('span',{class:'uwe-foundation-card-check','aria-hidden':'true'},active?'✓':'+'),
          h('strong',{},foundation.name),h('small',{},foundation.description),
          h('span',{class:'uwe-catalogue-meta'},categoryOf(foundation))
        );
      });
      return h('section',{class:'uwe-foundation-picker','aria-label':'World foundations'},
        h('div',{class:'uwe-foundation-picker-heading'},h('div',{},h('div',{class:'hdr-kicker'},'WORLD FOUNDATION'),h('h3',{},'Choose the world’s underlying structure')),h('span',{class:'uwe-foundation-count'},`${all.length} foundations · ${visible.length} shown`)),
        h('p',{class:'m'},'This establishes the world’s baseline assumptions. Foundations can be combined with modifiers and story structures.'),
        h('div',{class:'uwe-catalogue-toolbar'},
          h('input',{type:'search',value:query,placeholder:'Search foundations, descriptions or tags…','aria-label':'Search world foundations','data-qol-input':'foundationSearch',oninput:e=>updateCatalogueSearch(draft,'foundationSearch',e)}),
          h('select',{value:category,'aria-label':'Filter foundation category',onchange:e=>{draft.foundationCategory=e.target.value;app.paint();}},h('option',{value:'all'},'All categories'),...categoryNames.map(x=>h('option',{value:x},x))),
          h('select',{value:sort,'aria-label':'Sort foundations',onchange:e=>{draft.foundationSort=e.target.value;app.paint();}},h('option',{value:'name'},'Sort: A–Z'),h('option',{value:'category'},'Sort: Category'))
        ),
        h('div',{class:'uwe-catalogue-selected'},h('strong',{},'Selected foundation'),h('span',{},UWE_WORLD_FOUNDATIONS[selectedId]?.name||'Not selected')),
        visible.length?h('div',{class:'uwe-foundation-grid'},...cards):h('div',{class:'uwe-catalogue-empty'},'No foundations match these filters. Clear the search or choose another category.')
      );
    }

    function renderCustomModifierTools(draft) {
      const custom = Object.values(UWE_USER_WORLD_MODIFIERS);
      const refresh = () => app.paint();
      const create = () => {
        const name = prompt('Modifier name:'); if (!name?.trim()) return;
        const description = prompt('Short description:') || '';
        const category = prompt('Category (metaphysical, society, technology, geography, politics, species, conflict, special):','custom') || 'custom';
        const compatibleText = prompt('Compatible foundation IDs, comma-separated; use * for all:', '*') || '*';
        const mechanicsText = prompt('Mechanic IDs, comma-separated (optional):','') || '';
        const requiresText = prompt('Required modifier/premise IDs, comma-separated (optional):','') || '';
        const conflictsText = prompt('Conflicting modifier IDs, comma-separated (optional):','') || '';
        const rulesText = prompt('World rule directives (separate multiple rules with |):','') || '';
        const id = normalizeUweModifierId(prompt('Stable ID (letters, numbers, _ or -):', name));
        const compatibleWorlds=compatibleText.trim()==='*'?'*':compatibleText.split(',').map(x=>x.trim()).filter(Boolean);
        const result = registerUweUserModifier({id,name,description,category,compatibleWorlds,compatibilityMode:'warning',addsMechanics:mechanicsText.split(',').map(x=>x.trim()).filter(Boolean),requires:requiresText.split(',').map(x=>x.trim()).filter(Boolean),conflictsWith:conflictsText.split(',').map(x=>x.trim()).filter(Boolean),ruleDirectives:rulesText.split('|').map(x=>x.trim()).filter(Boolean),parameters:{intensity:'moderate',scope:'global'}});
        if (!result.valid) notify(result.errors.join(' '),'error'); else { notify('Custom modifier created.'); refresh(); }
      };
      const importFile = async file => {
        if (!file) return;
        try {
          const parsed = parseUweModifierImport(await file.text(), file.name);
          if (!parsed.valid) { notify(parsed.errors.join(' '),'error'); return; }
          const summary = parsed.modifiers.map(x=>`• ${x.name} (${x.id})`).join('\n');
          if (!confirm(`Review ${parsed.modifiers.length} modifier(s):\n\n${summary}\n\nContinue to individual acceptance?`)) return;
          const failures=[]; let accepted=0; const chosen=[];
          for (const item of parsed.modifiers) {
            if (confirm(`Import this modifier?\n\n${item.name} (${item.id})\n${item.description || 'No description'}\n\nCategory: ${item.category}\nRules: ${(item.ruleDirectives||[]).join(' | ') || 'None'}`)) chosen.push(item);
          }
          const availableIds=new Set([...Object.keys(UWE_WORLD_MODIFIERS),...Object.keys(UWE_STORY_PREMISES),...Object.keys(UWE_USER_WORLD_MODIFIERS)]);
          let pending=[...chosen], progressed=true;
          while(pending.length&&progressed){progressed=false;const next=[];for(const item of pending){const missing=(item.requires||[]).filter(id=>!availableIds.has(id));if(missing.length){next.push(item);continue;}const result=registerUweUserModifier({...item,provenance:{sourceName:file.name}});if(!result.valid)failures.push(...result.errors);else{accepted++;availableIds.add(item.id);}progressed=true;}pending=next;}
          for(const item of pending)failures.push(`${item.name} skipped; unresolved or circular dependencies: ${(item.requires||[]).filter(id=>!availableIds.has(id)).join(', ') || 'dependency cycle'}.`);
          notify(failures.length ? `${failures.join(' ')} Imported ${accepted} modifier(s).` : `Imported ${accepted} modifier(s).`, failures.length?'error':undefined); refresh();
        } catch (error) { notify(`Import failed: ${error.message}`,'error'); }
      };
      const exportLibrary = () => {
        const blob = new Blob([JSON.stringify({schemaVersion:UWE_MODIFIER_SCHEMA_VERSION,modifiers:custom},null,2)],{type:'application/json'});
        const url=URL.createObjectURL(blob), a=document.createElement('a'); a.href=url; a.download='uwe-custom-modifiers.json'; a.click(); URL.revokeObjectURL(url);
      };
      const actions = custom.map(item => h('div',{class:'uwe-custom-modifier-row'},
        h('span',{},item.name),
        h('button',{type:'button',onclick:()=>{const description=prompt('Edit description:',item.description||'');if(description===null)return;const category=prompt('Edit category:',item.category||'custom');if(category===null)return;const compatible=prompt('Compatible foundation IDs or *:',item.compatibleWorlds==='*'?'*':(item.compatibleWorlds||[]).join(', '));if(compatible===null)return;const mechanics=prompt('Mechanic IDs (comma-separated):',(item.addsMechanics||[]).join(', '));if(mechanics===null)return;const rules=prompt('Rule directives (separate with |):',(item.ruleDirectives||[]).join(' | '));if(rules===null)return;const result=registerUweUserModifier({...item,description,category,compatibleWorlds:compatible.trim()==='*'?'*':compatible.split(',').map(x=>x.trim()).filter(Boolean),addsMechanics:mechanics.split(',').map(x=>x.trim()).filter(Boolean),ruleDirectives:rules.split('|').map(x=>x.trim()).filter(Boolean)},{replace:true});if(!result.valid)notify(result.errors.join(' '),'error');else refresh();}},'Edit'),
        h('button',{type:'button',onclick:()=>{const id=normalizeUweModifierId(prompt('New ID for duplicate:',`${item.id}_copy`));if(!id)return;const result=registerUweUserModifier({...item,id,name:`${item.name} (Copy)`});if(!result.valid)notify(result.errors.join(' '),'error');else refresh();}},'Duplicate'),
        h('button',{type:'button',onclick:()=>{if(!confirm(`Delete custom modifier “${item.name}” from your library? Existing campaign snapshots are not changed.`))return;const result=deleteUweUserModifier(item.id);if(!result.ok)notify(result.error,'error');else refresh();}},'Delete')
      ));
      const input = h('input',{type:'file',accept:'.json,.md,.txt,application/json,text/markdown,text/plain',hidden:true,onchange:event=>{const file=event.target.files?.[0];importFile(file);event.target.value='';}});
      return h('div',{class:'uwe-custom-modifier-tools'},
        h('div',{class:'uwe-custom-modifier-toolbar'},
          h('strong',{},`Your modifiers (${custom.length})`),
          h('button',{type:'button',onclick:create},'Create'),
          h('button',{type:'button',onclick:()=>input.click()},'Import JSON / Markdown'),
          h('button',{type:'button',onclick:exportLibrary,disabled:!custom.length},'Export JSON')
        ), input, ...actions
      );
    }

    function renderWorldModifierPicker(draft) {
      const worldId = draft.worldFoundationId || foundationIdForWorld(getWorld(app.state), draft);
      const composition = draft.worldComposition && typeof draft.worldComposition === 'object' ? draft.worldComposition : {};
      const selected = Array.isArray(composition.modifiers) ? [...composition.modifiers] : [];
      const result = resolveUweWorldComposition({ worldId, modifiers:selected, modifierParameters:composition.modifierParameters || {}, premises:composition.premises || [] });
      const modifierRegistry = { ...UWE_WORLD_MODIFIERS, ...UWE_USER_WORLD_MODIFIERS };
      const mainPresetId=basePresetIdOf(getWorld(app.state)||{});
      const currentVariantId=String(draft.variantId||getWorld(app.state)?.variant?.id||'Standard');
      const variantRecommendation=getUweRecommendedModifierPresetForVariant(mainPresetId,currentVariantId);
      const allPresetOptions=getUweWorldModifierPresetOptions();
      const presetOptions = [{id:'custom',name:'Manual selection'},...allPresetOptions];
      const currentPresetId = composition.modifierPresetId || 'custom';
      const selectedPreset = getUweWorldModifierPreset(currentPresetId);
      const presetOptionNodes=[
        h('option',{value:'custom'},'Manual selection'),
        variantRecommendation?h('optgroup',{label:`Recommended for ${variantRecommendation.variantName}`},h('option',{value:variantRecommendation.presetId},`★ ${variantRecommendation.preset.name}`)):null,
        h('optgroup',{label:'All modifier presets'},...allPresetOptions.filter(option=>option.id!==variantRecommendation?.presetId).map(option=>h('option',{value:option.id},option.name)))
      ].filter(Boolean);
      const presetSelect = h('select', {
        class:'uwe-modifier-preset-select',
        'aria-label':'Choose a world modifier preset',
        onchange:event => {
          const nextId = event.target.value;
          if(nextId==='custom') { draft.worldComposition={...composition,modifierPresetId:'',modifierPresetCustomized:false}; app.paint(); return; }
          const nextPreset = getUweWorldModifierPreset(nextId);
          if (!nextPreset) return;
          const currentIds = Array.isArray(composition.modifiers) ? composition.modifiers : [];
          const nextIds = [...nextPreset.modifiers];
          const added = nextIds.filter(id => !currentIds.includes(id));
          const removed = currentIds.filter(id => !nextIds.includes(id));
          const describe = ids => ids.map(id => getUweWorldModifier(id)?.name || id).join(', ') || 'None';
          if ((added.length || removed.length) && currentIds.length) {
            const message = `Apply “${nextPreset.name}”?\n\nAdded: ${describe(added)}\nRemoved: ${describe(removed)}\n\nYour current modifier selection will be replaced. You can continue to edit the selection after applying.`;
            if (!confirm(message)) { event.target.value = currentPresetId; return; }
          }
          const nextParameters = {};
          for (const id of nextIds) {
            nextParameters[id] = {
              ...(composition.modifierParameters?.[id] || {}),
              ...(nextPreset.modifierParameters?.[id] || {}),
              intensity: nextPreset.modifierParameters?.[id]?.intensity || composition.modifierParameters?.[id]?.intensity || 'moderate',
              scope: nextPreset.modifierParameters?.[id]?.scope || composition.modifierParameters?.[id]?.scope || 'global'
            };
          }
          draft.worldComposition = {
            ...composition,
            modifiers:nextIds,
            modifierParameters:nextParameters,
            modifierPresetId:nextId,
            modifierPresetCustomized:false
          };
          app.paint();
        }
      }, ...presetOptionNodes);
      presetSelect.value = presetOptions.some(option=>option.id===currentPresetId) ? currentPresetId : 'custom';
      const presetSaveButton = h('button',{type:'button',class:'uwe-modifier-preset-save',onclick:()=>{
        const name=prompt('Name for this modifier preset:','My World Modifier Preset');
        if(!name?.trim())return;
        const description=prompt('Explain what this preset is designed to create:','A custom combination of world modifiers.')||'';
        const presetId=name.toLowerCase().replace(/[^a-z0-9]+/g,'_').replace(/^_+|_+$/g,'').slice(0,54);
        if(UWE_CUSTOM_WORLD_MODIFIER_PRESETS[presetId]&&!confirm(`Replace your saved preset “${name}”?`))return;
        const saved=saveUweCustomWorldModifierPreset({name,description,modifiers:selected,modifierParameters:composition.modifierParameters||{}});
        if(!saved.valid){notify(saved.errors.join(' '),'error');return;}
        draft.worldComposition={...composition,modifierPresetId:saved.preset.id,modifierPresetCustomized:false};
        notify('Custom modifier preset saved.');app.paint();
      }},'Save current as preset');
      const recommendationNote=variantRecommendation?h('div',{class:'uwe-modifier-preset-recommendation',style:'margin-top:8px;padding:8px;border-left:3px solid var(--accent)'},
        h('strong',{},`Suggested for ${variantRecommendation.variantName}: ${variantRecommendation.preset.name}`),
        h('p',{},variantRecommendation.reason),
        h('small',{},'Choose this option in the dropdown to load its preselected modifiers. Your current selection is not changed automatically.')
      ):null;
      const presetSummary = selectedPreset ? h('div',{class:'uwe-modifier-preset-description'},
        h('strong',{},selectedPreset.name),
        h('p',{},selectedPreset.description),
        h('small',{},`${selectedPreset.modifiers.length ? `${selectedPreset.modifiers.length} preselected modifiers` : 'No preselected modifiers'}${composition.modifierPresetCustomized ? ' · manually customized' : ''}${variantRecommendation?.presetId===selectedPreset.id?' · recommended for this variant':''}`),
        variantRecommendation&&variantRecommendation.presetId!==selectedPreset.id?recommendationNote:null
      ) : h('div',{class:'uwe-modifier-preset-description'},
        h('p',{},'Custom modifier selection. Choose a preset to load a curated starting combination.'),
        recommendationNote
      );

      const statusOrder = ['recommended','available','caution','unavailable'];
      const statusLabels = { recommended:'Recommended', available:'Available', caution:'Add with Caution', unavailable:'Unavailable' };
      const grouped = Object.fromEntries(statusOrder.map(status => [status, []]));

      const classify = option => {
        const candidateModifiers = selected.includes(option.id) ? selected : [...selected, option.id];
        const candidate = resolveUweWorldComposition({
          worldId, modifiers:candidateModifiers,
          modifierParameters:composition.modifierParameters || {},
          premises:composition.premises || []
        });
        const relatedIssues = candidate.issues.filter(issue => issue.optionId === option.id || issue.relatedId === option.id || issue.conflictId === option.id || issue.requiredId === option.id);
        if (relatedIssues.some(issue => issue.severity === 'error')) return 'unavailable';
        if (relatedIssues.some(issue => issue.severity === 'warning')) return 'caution';
        if (option.compatibilityMode === 'blocked') return 'unavailable';
        if (option.compatibleWorlds !== '*' && Array.isArray(option.compatibleWorlds) && option.compatibleWorlds.includes(worldId)) return 'recommended';
        return 'available';
      };

      const cards = Object.values(modifierRegistry).map(option => {
        const checked = selected.includes(option.id);
        const status = classify(option);
        const blocked = status === 'unavailable';
        const requirementNames = (option.requires || []).map(id => getUweWorldModifier(id)?.name || UWE_STORY_PREMISES[id]?.name || id);
        const mechanicNames = (option.addsMechanics || []).map(id => id.replaceAll('_',' '));
        const reason = status === 'unavailable' ? 'Unavailable with the current selection · resolve its conflict or requirement.' :
          status === 'caution' ? 'Unusual combination · allowed, but review the resulting world rules.' :
          status === 'recommended' ? `Recommended for ${UWE_WORLD_FOUNDATIONS[worldId]?.name || 'this foundation'}.` :
          'Available as a general-purpose modifier.';
        return h('button', {
          type:'button',
          class:'uwe-modifier-card uwe-modifier-status-' + status + (checked ? ' active' : ''),
          'aria-pressed':checked ? 'true' : 'false',
          'aria-label':`${option.name}${checked ? ', selected' : ''}. ${statusLabels[status]}. ${reason}`,
          'data-modifier-status':status,
          'data-modifier-category':option.categoryGroup || 'special_conditions',
          'data-modifier-text':`${option.name} ${option.description || ''} ${option.category || ''} ${(option.tags||[]).join(' ')}`.toLowerCase(),
          disabled:blocked && !checked,
          onclick:() => {
            const next = new Set(selected);
            if (next.has(option.id)) next.delete(option.id); else next.add(option.id);
            draft.worldComposition = { ...composition, modifiers:[...next], modifierPresetCustomized:!!composition.modifierPresetId };
            app.paint();
          }
        },
          h('span', { class:'uwe-modifier-check', 'aria-hidden':'true' }, checked ? '✓' : '+'),
          h('span', { class:'uwe-modifier-copy' },
            h('strong', {}, option.name),
            h('small', {}, option.description || 'Adds a reusable world rule set.'),
            h('span', { class:'uwe-modifier-status-label' }, statusLabels[status]),
            requirementNames.length ? h('span', { class:'uwe-modifier-meta' }, `Requires: ${requirementNames.join(', ')}`) : null,
            h('span', { class:'uwe-modifier-meta' }, [option.categoryGroup?.replaceAll('_',' '), ...mechanicNames.slice(0,2)].filter(Boolean).join(' · ')),
            status === 'caution' || status === 'unavailable' ? h('em', { class:status === 'caution' ? 'uwe-modifier-guided-note' : '' }, reason) : null
          )
        );
      });
      cards.forEach(card => grouped[card.getAttribute('data-modifier-status')].push(card));
      const errors = result.issues.filter(issue => issue.severity === 'error');
      let activeStatus = 'recommended';
      const grids = {};
      const tabButtons = {};
      let categorySelect;
      const applyModifierFilter = () => {
        const query = String(searchInput.value || '').trim().toLowerCase();
        const category = categorySelect.value;
        for (const status of statusOrder) {
          const active = status === activeStatus;
          grids[status].hidden = !active;
          tabButtons[status].setAttribute('aria-pressed', active ? 'true' : 'false');
          tabButtons[status].classList.toggle('active', active);
          for (const card of grids[status].children) {
            const matchesText = !query || String(card.getAttribute('data-modifier-text') || '').includes(query);
            const matchesCategory = category === 'all' || card.getAttribute('data-modifier-category') === category;
            card.hidden = !(matchesText && matchesCategory);
          }
        }
      };
      const searchInput = h('input',{type:'search',class:'uwe-modifier-search',placeholder:'Search modifiers…','aria-label':'Search world modifiers',oninput:applyModifierFilter});
      categorySelect = h('select',{class:'uwe-modifier-category-filter','aria-label':'Filter modifier category',onchange:applyModifierFilter},
        h('option',{value:'all'},'All categories'),
        ...[['metaphysical','Metaphysical'],['civilization_society','Civilization & Society'],['technology','Technology'],['geography_environment','Geography & Environment'],['political_economic','Political & Economic'],['supernatural_species','Supernatural & Species'],['conflict_threats','Conflict & Threats'],['special_conditions','Special World Conditions']].map(([id,label])=>h('option',{value:id},label))
      );
      const statusTabs = h('div',{class:'uwe-modifier-status-tabs',role:'group','aria-label':'Modifier compatibility groups'},...statusOrder.map(status => {
        const button = h('button',{type:'button',class:'uwe-modifier-status-tab','aria-pressed':status === activeStatus ? 'true' : 'false',onclick:()=>{activeStatus=status;applyModifierFilter();}},
          h('span',{},statusLabels[status]),h('strong',{},String(grouped[status].length)));
        tabButtons[status]=button;
        return button;
      }));
      for (const status of statusOrder) grids[status] = h('div',{class:'uwe-modifier-grid uwe-modifier-group-grid',hidden:status !== activeStatus},...grouped[status]);
      const modifierGroups = h('div',{class:'uwe-modifier-groups'},...statusOrder.map(status=>grids[status]));
      return h('section', { class:'uwe-modifier-picker', 'aria-label':'Composable world modifiers' },
        h('div', { class:'uwe-modifier-heading' },
          h('div', {}, h('div', { class:'hdr-kicker' }, 'WORLD MODIFIERS'), h('h3', {}, 'Shape how this world works'),
            h('p', {}, 'Choose reusable systems and conditions. These extend the foundation; they do not replace it.')),
          h('span', { class:'uwe-modifier-count' }, `${selected.length} selected · ${cards.length} total`)
        ),
        selected.length ? h('div', { class:'uwe-modifier-selected' },
          h('span', { class:'uwe-modifier-selected-label' }, 'SELECTED'),
          ...selected.map(id => {
            const option=getUweWorldModifier(id), params=composition.modifierParameters?.[id] || option?.parameters || {intensity:'moderate',scope:'global'};
            const update=(key,value)=>{const modifierParameters={...(composition.modifierParameters||{}),[id]:{...params,[key]:value}};draft.worldComposition={...composition,modifierParameters,modifierPresetCustomized:!!composition.modifierPresetId};app.paint();};
            return h('div',{class:'uwe-modifier-selected-item'},
              h('button', { type:'button', class:'uwe-modifier-chip', 'aria-label':`Remove ${option?.name || id}`, onclick:() => {
                const modifierParameters={...(composition.modifierParameters||{})};delete modifierParameters[id];
                draft.worldComposition = { ...composition, modifiers:selected.filter(x => x !== id), modifierParameters, modifierPresetCustomized:!!composition.modifierPresetId }; app.paint();
              } }, h('span', {}, option?.name || id), h('span', { 'aria-hidden':'true' }, '×')),
              h('label',{},'Intensity',h('select',{value:params.intensity||'moderate',onchange:event=>update('intensity',event.target.value)},...['low','moderate','high','pervasive'].map(v=>h('option',{value:v,selected:(params.intensity||'moderate')===v},v)))),
              h('label',{},'Scope',h('select',{value:params.scope||'global',onchange:event=>update('scope',event.target.value)},...['local','regional','global'].map(v=>h('option',{value:v,selected:(params.scope||'global')===v},v))))
            );
          })
        ) : h('div', { class:'uwe-modifier-empty' }, 'No modifiers selected. Your foundation will define the baseline world rules.'),
        h('div',{class:'uwe-modifier-preset-panel'},
          h('label',{},'Modifier preset',presetSelect),
          presetSummary,
          presetSaveButton
        ),
        h('div',{class:'uwe-modifier-filters'},searchInput,categorySelect),
        statusTabs,
        modifierGroups,
        renderCustomModifierTools(draft),
        errors.length ? h('div', { class:'uwe-composition-issues', role:'alert' },
          h('strong', {}, 'Composition needs attention'),
          ...errors.map(issue => h('div', {}, issue.message))
        ) : h('div', { class:'uwe-composition-valid', role:'status' },
          selected.length ? `Composition valid · ${result.mechanics.length} mechanics contributed.` : 'Foundation only · ready to add optional systems.'
        ),
        result.warnings?.length ? h('div',{class:'uwe-composition-warnings',role:'status'},h('strong',{},'Guided compatibility notes'),...result.warnings.map(issue=>h('div',{},issue.message))) : null
      );
    }

    function renderStoryPremisePicker(draft) {
      const composition = draft.worldComposition && typeof draft.worldComposition === 'object' ? draft.worldComposition : {};
      const worldId = draft.worldFoundationId || foundationIdForWorld(getWorld(app.state), draft);
      const selected = Array.isArray(composition.premises) ? [...composition.premises] : [];
      const registry = Object.values(UWE_STORY_PREMISES);
      const statusOrder=['recommended','available','caution','unavailable'];
      const statusLabels={recommended:'Recommended',available:'Available',caution:'Add with Caution',unavailable:'Unavailable'};
      const classify=option=>{
        const candidate=resolveUweWorldComposition({worldId,modifiers:composition.modifiers||[],premises:selected.includes(option.id)?selected:[...selected,option.id]});
        const related=candidate.issues.filter(issue=>issue.optionId===option.id||issue.relatedId===option.id||issue.conflictId===option.id||issue.requiredId===option.id);
        if(related.some(issue=>issue.severity==='error')||option.compatibilityMode==='blocked')return 'unavailable';
        if(related.some(issue=>issue.severity==='warning'))return 'caution';
        if(option.compatibleWorlds==='*')return 'available';
        return Array.isArray(option.compatibleWorlds)&&option.compatibleWorlds.includes(worldId)?'recommended':'caution';
      };
      const query=String(draft.premiseSearch||'').trim().toLowerCase();
      const category=draft.premiseCategory||'all';
      const sort=draft.premiseSort||'name';
      const categoryNames={arrival:'Arrival & Identity',temporal:'Temporal',survival:'Survival & Adversity',ambition:'Personal Ambition',exploration:'Exploration & Discovery',political:'Political & Social',relationships:'Relationships & Community',conflict:'Large-Scale Conflict'};
      const categories=[...new Set(registry.map(x=>x.category||'general'))].sort();
      const filtered=registry.filter(option=>(category==='all'||(option.category||'general')===category)&&(!query||`${option.name} ${option.description||''} ${option.category||''} ${(option.tags||[]).join(' ')}`.toLowerCase().includes(query)));
      filtered.sort((a,b)=>sort==='category'?(String(categoryNames[a.category]||a.category).localeCompare(String(categoryNames[b.category]||b.category))||a.name.localeCompare(b.name)):a.name.localeCompare(b.name));
      const grouped=Object.fromEntries(statusOrder.map(x=>[x,[]]));
      const cards=filtered.map(option=>{
        const active=selected.includes(option.id),status=classify(option),blocked=status==='unavailable';
        const reason=blocked?'Hard conflict or unmet requirement with the current composition.':status==='caution'?'Unusual combination; allowed, but review the world rules.':status==='recommended'?'Compatible with the selected foundation.':'General-purpose premise available for this world.';
        const card=h('button',{type:'button',class:'uwe-premise-card uwe-premise-status-'+status+(active?' active':''),'aria-pressed':active?'true':'false','data-premise-status':status,disabled:blocked&&!active,onclick:()=>{const next=new Set(selected);if(next.has(option.id))next.delete(option.id);else next.add(option.id);draft.worldComposition={...composition,premises:[...next]};app.paint();}},
          h('span',{class:'uwe-premise-check','aria-hidden':'true'},active?'✓':'+'),h('span',{},h('strong',{},option.name),h('small',{},option.description||'Campaign narrative premise.'),h('span',{class:'uwe-catalogue-status'},statusLabels[status]),(status==='caution'||blocked)?h('em',{},reason):null));
        grouped[status].push(card);return card;
      });
      const errors=resolveUweWorldComposition({worldId,modifiers:composition.modifiers||[],premises:selected}).issues.filter(issue=>issue.severity==='error');
      const activeStatus=draft.premiseStatusTab||'recommended';
      const statusTabs=h('div',{class:'uwe-catalogue-status-tabs','role':'tablist','aria-label':'Premise compatibility'},...statusOrder.map(status=>h('button',{type:'button',class:'uwe-catalogue-status-tab'+(activeStatus===status?' active':''),'aria-pressed':activeStatus===status?'true':'false',onclick:()=>{draft.premiseStatusTab=status;app.paint();}},statusLabels[status],h('strong',{},grouped[status].length))));
      const shown=grouped[activeStatus]||[];
      return h('section',{class:'uwe-premise-picker','aria-label':'Story premises'},
        h('div',{class:'uwe-modifier-heading'},h('div',{},h('div',{class:'hdr-kicker'},'STORY PREMISE'),h('h3',{},'What drives this campaign?'),h('p',{},'Select one or more narrative engines. These describe the campaign situation, not the world itself.')),h('span',{class:'uwe-modifier-count'},`${selected.length} selected · ${registry.length} total`)),
        h('label',{},'Custom story premise (optional)'),h('textarea',{placeholder:'Describe a custom central story concept…',oninput:e=>{draft.worldComposition={...composition,customPremiseText:e.target.value.slice(0,2000)};},style:'min-height:72px'},composition.customPremiseText||''),
        h('div',{class:'uwe-catalogue-toolbar'},h('input',{type:'search',value:query,placeholder:'Search premises, descriptions or tags…','data-qol-input':'premiseSearch',oninput:e=>updateCatalogueSearch(draft,'premiseSearch',e)}),h('select',{value:category,onchange:e=>{draft.premiseCategory=e.target.value;app.paint();}},h('option',{value:'all'},'All categories'),...categories.map(id=>h('option',{value:id},categoryNames[id]||id))),h('select',{value:sort,onchange:e=>{draft.premiseSort=e.target.value;app.paint();}},h('option',{value:'name'},'Sort: A–Z'),h('option',{value:'category'},'Sort: Category'))),
        selected.length?h('div',{class:'uwe-catalogue-selected'},h('strong',{},`Selected premises (${selected.length})`),h('div',{class:'uwe-catalogue-chips'},...selected.map(id=>h('button',{type:'button',class:'uwe-catalogue-chip',onclick:()=>{draft.worldComposition={...composition,premises:selected.filter(x=>x!==id)};app.paint();}},`${UWE_STORY_PREMISES[id]?.name||id} ×`)))):h('div',{class:'uwe-catalogue-empty'},'No premises selected yet.'),
        statusTabs,shown.length?h('div',{class:'uwe-premise-grid'},...shown):h('div',{class:'uwe-catalogue-empty'},`No ${statusLabels[activeStatus].toLowerCase()} premises match these filters.`),
        errors.length?h('div',{class:'uwe-composition-issues',role:'alert'},h('strong',{},'Premise requirements'),...errors.map(issue=>h('div',{},issue.message))):null
      );
    }


    function renderCampaignObjectivePicker(draft) {
      const composition=draft.worldComposition&&typeof draft.worldComposition==='object'?draft.worldComposition:{};
      const selected=Array.isArray(composition.objectives)?[...composition.objectives]:[];
      const registry=Object.values(UWE_CAMPAIGN_OBJECTIVES);
      const categoryNames={personal:'Personal',advancement:'Power & Advancement',economic:'Wealth & Economy',political:'Political Ambition',exploration:'Exploration',survival:'Survival & Protection',freedom:'Freedom',community:'Community & Settlement',family:'Family & Legacy',justice:'Revenge & Justice',knowledge:'Knowledge & Discovery',world:'World-Changing',custom:'Custom'};
      const query=String(draft.objectiveSearch||'').trim().toLowerCase(),category=draft.objectiveCategory||'all',sort=draft.objectiveSort||'name';
      const categories=[...new Set(registry.map(x=>x.category||'general'))].sort();
      const visible=registry.filter(x=>(category==='all'||(x.category||'general')===category)&&(!query||`${x.name} ${x.description||''} ${x.category||''} ${(x.tags||[]).join(' ')}`.toLowerCase().includes(query)));
      visible.sort((a,b)=>sort==='category'?(String(categoryNames[a.category]||a.category).localeCompare(String(categoryNames[b.category]||b.category))||a.name.localeCompare(b.name)):a.name.localeCompare(b.name));
      const cards=visible.map(option=>{const index=selected.indexOf(option.id),active=index>=0;return h('article',{class:'uwe-story-option'+(active?' active':'')},h('button',{type:'button','aria-pressed':active?'true':'false',onclick:()=>{const next=[...selected];if(active)next.splice(index,1);else next.push(option.id);draft.worldComposition={...composition,objectives:next};app.paint();}},h('strong',{},option.name),h('small',{},option.description),h('span',{class:'uwe-story-option-state'},active?(index===0?'Primary objective':`Secondary objective ${index}`):'Add objective')),active?h('div',{class:'uwe-objective-card-actions'},index>0?h('button',{type:'button',class:'btn g sm',onclick:()=>{const next=[...selected];next.splice(index,1);next.unshift(option.id);draft.worldComposition={...composition,objectives:next};app.paint();}},'Make primary'):h('span',{class:'uwe-catalogue-status'},'Primary objective'),h('button',{type:'button',class:'btn sm',onclick:()=>{draft.worldComposition={...composition,objectives:selected.filter(id=>id!==option.id)};app.paint();}},'Remove')):null);});
      return h('section',{class:'uwe-story-picker','aria-label':'Campaign objectives'},h('div',{class:'hdr-kicker'},'CAMPAIGN OBJECTIVES'),h('h3',{},'What does the protagonist want to achieve?'),h('p',{},'Choose one primary objective and any number of secondary objectives. The first selected objective is primary.'),
        h('label',{},'Custom objective (optional)'),h('textarea',{placeholder:'Describe a custom campaign objective and what success means…',oninput:e=>{draft.worldComposition={...composition,customObjectiveText:e.target.value.slice(0,2000)};},style:'min-height:72px'},composition.customObjectiveText||''),
        h('div',{class:'uwe-catalogue-toolbar'},h('input',{type:'search',value:query,placeholder:'Search objectives, descriptions or tags…','data-qol-input':'objectiveSearch',oninput:e=>updateCatalogueSearch(draft,'objectiveSearch',e)}),h('select',{value:category,onchange:e=>{draft.objectiveCategory=e.target.value;app.paint();}},h('option',{value:'all'},'All categories'),...categories.map(id=>h('option',{value:id},categoryNames[id]||id))),h('select',{value:sort,onchange:e=>{draft.objectiveSort=e.target.value;app.paint();}},h('option',{value:'name'},'Sort: A–Z'),h('option',{value:'category'},'Sort: Category'))),
        selected.length?h('div',{class:'uwe-catalogue-selected'},h('strong',{},`Selected objectives (${selected.length})`),h('div',{class:'uwe-catalogue-chips'},...selected.map((id,i)=>h('button',{type:'button',class:'uwe-catalogue-chip',onclick:()=>{draft.worldComposition={...composition,objectives:selected.filter(x=>x!==id)};app.paint();}},`${i===0?'★ Primary: ':'Secondary: '}${UWE_CAMPAIGN_OBJECTIVES[id]?.name||id} ×`)))):h('div',{class:'uwe-catalogue-empty'},'No campaign objectives selected.'),
        visible.length?h('div',{class:'uwe-story-card-grid'},...cards):h('div',{class:'uwe-catalogue-empty'},'No objectives match these filters.'));
    }


    function renderOpeningEventPicker(draft) {
      const composition=draft.worldComposition&&typeof draft.worldComposition==='object'?draft.worldComposition:{};
      const selected=composition.openingEvent||'';
      const registry=Object.values(UWE_OPENING_EVENTS);
      const categoryNames={arrival:'Arrival',personal:'Personal & Family',mystery:'Mystery & Discovery',advancement:'Advancement',relationships:'Relationships',political:'Political',conflict:'Conflict',survival:'Survival',settlement:'Settlement',exploration:'Exploration',economic:'Economic',special:'Special Systems',temporal:'Temporal',custom:'Custom',ambition:'Ambition'};
      const query=String(draft.openingEventSearch||'').trim().toLowerCase(),category=draft.openingEventCategory||'all',sort=draft.openingEventSort||'name';
      const categories=[...new Set(registry.map(x=>x.category||'general'))].sort();
      const visible=registry.filter(x=>(category==='all'||(x.category||'general')===category)&&(!query||`${x.name} ${x.description||''} ${x.category||''} ${(x.tags||[]).join(' ')}`.toLowerCase().includes(query)));
      visible.sort((a,b)=>sort==='category'?(String(categoryNames[a.category]||a.category).localeCompare(String(categoryNames[b.category]||b.category))||a.name.localeCompare(b.name)):a.name.localeCompare(b.name));
      return h('section',{class:'uwe-story-picker','aria-label':'Opening events'},h('div',{class:'hdr-kicker'},'OPENING EVENT'),h('h3',{},'What actually sets the story in motion?'),h('p',{},'The starting scenario describes the protagonist’s circumstances. The opening event is the specific incident that begins the active narrative.'),
        selected?h('div',{class:'uwe-catalogue-selected'},h('strong',{},'Selected opening event'),h('span',{},UWE_OPENING_EVENTS[selected]?.name||selected),h('button',{type:'button',class:'btn sm',onclick:()=>{draft.worldComposition={...composition,openingEvent:''};app.paint();}},'Clear selection')):h('div',{class:'uwe-catalogue-empty'},'No preset opening event selected.'),
        h('label',{},'Custom opening event (optional)'),h('textarea',{placeholder:'Describe the inciting incident and its immediate consequences…',oninput:e=>{draft.worldComposition={...composition,customOpeningEventText:e.target.value.slice(0,2000)};},style:'min-height:68px'},composition.customOpeningEventText||''),
        h('div',{class:'uwe-catalogue-toolbar'},h('input',{type:'search',value:query,placeholder:'Search opening events, descriptions or tags…','data-qol-input':'openingEventSearch',oninput:e=>updateCatalogueSearch(draft,'openingEventSearch',e)}),h('select',{value:category,onchange:e=>{draft.openingEventCategory=e.target.value;app.paint();}},h('option',{value:'all'},'All categories'),...categories.map(id=>h('option',{value:id},categoryNames[id]||id))),h('select',{value:sort,onchange:e=>{draft.openingEventSort=e.target.value;app.paint();}},h('option',{value:'name'},'Sort: A–Z'),h('option',{value:'category'},'Sort: Category'))),
        visible.length?h('div',{class:'uwe-story-card-grid'},...visible.map(event=>h('button',{type:'button',class:'uwe-story-event'+(selected===event.id?' active':''),'aria-pressed':selected===event.id?'true':'false',onclick:()=>{draft.worldComposition={...composition,openingEvent:selected===event.id?'':event.id};app.paint();}},h('strong',{},event.name),h('small',{},event.description),h('span',{class:'uwe-catalogue-meta'},categoryNames[event.category]||event.category)))):h('div',{class:'uwe-catalogue-empty'},'No opening events match these filters.'));
    }



    //@include data/genre-ui-dictionary.js

    // genre-specific UI wording from GENRE_UI_DICTIONARY
    // Genre Forge blends carry uiBase = the lead genre, so their wording follows the lead's skin instead of falling back to generic.
    function getUIStrings(S) {
      const w = getWorld(S);
      // Older saves may contain a merged main__variant id without uiBase metadata.
      const id = w?.uiBase || w?.variant?.mainId || String(w?.id || 'blank').split('__')[0];
      const base = GENRE_UI_DICTIONARY[id] || GENRE_UI_DICTIONARY.generic;
      if (!w?.skin) return base;
      return deriveSkin(id, w.skin);
    }

    //@include engine/time-service.js

    //@include engine/world-sim.js
    //@include engine/relationship-schema.js

    //@include engine/relationship-events.js

    //@include engine/relationship-graph.js

    //@include engine/genealogy-engine.js

    //@include engine/relationship-kinship.js

    //@include engine/relationship-knowledge.js

    //@include engine/relationship-rumours.js
    //@include engine/relationship-audit.js

    //@include engine/relationship-reactions.js

    //@include engine/relationship-reproduction.js

    //@include engine/relationship-culture.js

    //@include engine/relationship-legitimacy.js

    //@include engine/relationship-dynasty.js

    //@include engine/campaign-events.js

    //@include engine/state.js

    //@include engine/campaign-state-contract.js
    //@include engine/name-registry.js
    //@include data/name-pools.js
    //@include engine/name-bank.js
    //@include data/style-household.js
    //@include data/style-titles.js
    //@include engine/household.js
    //@include data/style-watchlist.js
    //@include data/prompt-library.js
    //@include engine/style-rules.js

    //@include ui/dialogs.js
    //@include ui/components.js
    //@include ui/story-text.js
    //@include ui/entity-links.js
    //@include ui/scroll-buttons.js
    //@include ui/select.js
    //@include ui/atlas-map.js

    //@include engine/mechanics.js

    //@include engine/campaign-command-handlers.js
    //@include engine/narration-support.js

    //@include engine/campaign-creation.js

    // makes sure the wizard draft has every field
    function ensureSetupDraft(S) {
      const preset = getWorld(S);
      if (!S._setupDraft || S._setupDraft.presetId !== preset.id) {
        const pool = getPresetCreationPool(preset);
        const optsA = preset.traits?.optionsA || [];
        const optsB = preset.traits?.optionsB || [];
        const ranks = preset.factionRanks || ['Outsider', 'Initiate', 'Member', 'Senior', 'Elder', 'Leader'];
        const origins = preset.origins || [{ name: 'Wanderer' }];
        const schema = getCreationSchema(preset);
        const extrasDefaults = {};
        for (const f of schema.extras || []) extrasDefaults[f.id] = f.def ?? '';
        S._setupDraft = {
          presetId: preset.id,
          variantId: S._keepDraft?.variantId || 'Standard',
          worldName: preset.name || '',
          presetLabel: preset.presetLabel || preset.genre || '',
          namingConvention: pool.namingConvention || 'English',
          aiOutline: '',
          aiTone: 'Epic & Atmospheric',
          aiComplexity: 'Rich Factions, Bonds & Atlas',
          name: '',
          age: 18,
          gender: 'Unspecified',
          appearance: '',
          body: pool.bodies[0] || STARTING_BODY_OPTIONS[0],
          aptitude: pool.aptitudes[0] || STARTING_APTITUDE_OPTIONS[0],
          profession: pool.professions[0] || STARTING_PROFESSION_OPTIONS[0],
          archetype: getCanonicalArchetypeOptions(schema)[0] || 'Wanderer',
          temperament: (schema.temperaments || [])[0] || 'Measured & Observant',
          ambition: (schema.ambitions || [])[0] || 'Carve an unshakable place in the world',
          extras: extrasDefaults,
          cheat: emptyCheat(),
          coreValues: 'Autonomy, earned leverage, and clear-eyed survival',
          flawOrCode: 'Slow to trust without proof',
          traitA: optsA[0]?.name || pool.traitsA[0] || '',
          traitB: optsB[0]?.name || pool.traitsB[0] || '',
          originName: origins[0]?.name || 'Wanderer',
          originIdx: 0,
          factionName: '',
          factionRank: ranks[0] || 'Initiate',
          factionStance: 'Rising Member',
          region: pool.regions[0] || '',
          place: pool.places[0] || '',
          realmDanger: 'Moderate',
          houseName: '',
          houseRank: 'Founding Line',
          startingSpouse: '',
          startingBondName: '',
          startingBondRole: 'ally',
          startingItem: '',
          startingTechnique: pool.techniques[0] || STARTING_TECHNIQUE_OPTIONS[0],
          startingAsset: '',
          openingNotes: '',
          pacing: 'Balanced',
          difficulty: 'Standard',
          worldRules: preset.defaultRules || '',
          worldPremise: preset.lore?.premise || '',
          startYear: preset.calendar?.startYear ?? 1000,
          startingStageIdx: null,
          startingTension: 10,
          resourceMult: 1.0,
          xpMult: 1.0,
          autoAtlasRoutes: true,
          autoBondSync: true,
          showOptionsPanel: true
        };
      }
      if (S._keepDraft) { Object.assign(S._setupDraft, S._keepDraft); S._keepDraft = null; }
      S._setupDraft = normalizeCreationDraft(S._setupDraft, preset);
      if (!UWE_WORLD_FOUNDATIONS[S._setupDraft.worldFoundationId]) {
        S._setupDraft.worldFoundationId = foundationIdForWorld(preset, S._setupDraft);
      }
      // Transitional Phase I envelope wraps the existing authoritative draft;
      // all legacy controls continue editing this same payload object.
      syncCreationDraftEnvelope(S, S._setupDraft, app.setupMode || 'basic');
      if (S._creationDraftAutosaveSnapshot === undefined) S._creationDraftAutosaveSnapshot = JSON.stringify(S._setupDraft);
      return S._setupDraft;
    }

    // extracts JSON from an AI-built world reply
    function parseWorldBlueprintJSON(raw) {
      const text = String(raw || '').trim();
      const fenced = text.match(/```(?:json)?\s*([\s\S]*?)```/i);
      const candidate = fenced ? fenced[1].trim() : text;
      const start = candidate.indexOf('{');
      const end = candidate.lastIndexOf('}');
      if (start < 0 || end <= start) throw new Error('The model did not return a JSON world blueprint.');
      return JSON.parse(candidate.slice(start, end + 1));
    }

    // safe id from text
    function safeWorldId(value, fallback) {
      const id = String(value || '').normalize('NFKD').toLowerCase()
        .replace(/[^\p{L}\p{N}]+/gu, '_').replace(/^_+|_+$/g, '').slice(0, 48);
      return id || fallback;
    }

    // merges an AI world blueprint onto a base preset
    function applyGeneratedWorldBlueprint(basePreset, rawBlueprint) {
      const data = rawBlueprint && typeof rawBlueprint === 'object' ? rawBlueprint : {};
      const out = clone(basePreset);
      const textField = (key, max, fallback) => {
        const value = typeof data[key] === 'string' ? data[key].trim().slice(0, max) : '';
        return value || fallback;
      };
      out.id = basePreset.id || 'custom';
      out.name = textField('name', 100, out.name || 'Custom World');
      out.genre = textField('genre', 100, out.genre || 'Custom Narrative RPG');
      out.description = textField('description', 1200, out.description || 'A custom-generated world.');
      out.defaultRules = textField('defaultRules', 8000, out.defaultRules || 'Maintain consistent world rules and consequences.');
      out.narrationDirective = textField('narrationDirective', 3000, out.narrationDirective || 'Maintain coherent cause and effect, vivid scenes, and distinct character voices.');

      if (data.calendar && typeof data.calendar === 'object') {
        const cal = data.calendar;
        out.calendar = typeof uweNormalizeCalendarDefinition === 'function'
          ? uweNormalizeCalendarDefinition(cal, out.calendar)
          : {
              ...(out.calendar || {}),
              minutesPerDay: cl(Math.round(Number(cal.minutesPerDay) || out.calendar?.minutesPerDay || 1440), 60, 100000),
              daysPerYear: cl(Math.round(Number(cal.daysPerYear) || out.calendar?.daysPerYear || 365), 1, 10000),
              startYear: cl(Math.round(Number(cal.startYear) || out.calendar?.startYear || 1000), -1000000, 1000000)
            };
      }

      if (data.progression && typeof data.progression === 'object') {
        const p = data.progression;
        const stageInput = Array.isArray(p.stages) ? p.stages : [];
        const seen = new Set();
        const stages = stageInput.slice(0, 40).map((stage, index) => {
          const name = String(typeof stage === 'string' ? stage : stage?.name || '').trim().slice(0, 80);
          if (!name) return null;
          let id = safeWorldId(typeof stage === 'object' ? stage.id : name, `stage_${index + 1}`);
          if (seen.has(id)) id = `${id}_${index + 1}`;
          seen.add(id);
          return { ...(typeof stage === 'object' ? stage : {}), id, name };
        }).filter(Boolean);
        if (stages.length) {
          out.progression = {
            ...(out.progression || {}),
            name: textField('progressionName', 60, String(p.name || out.progression?.name || 'Tier')),
            baseNeed: cl(Math.round(Number(p.baseNeed) || out.progression?.baseNeed || 100), 1, 100000000),
            stages
          };
        }
      }

      const normalizeDefs = (list, type) => {
        if (!Array.isArray(list)) return null;
        const seen = new Set();
        return list.slice(0, 16).map((item, index) => {
          if (!item || typeof item !== 'object') return null;
          const name = String(item.name || '').trim().slice(0, 60);
          if (!name) return null;
          let id = safeWorldId(item.id || name, `${type}_${index + 1}`);
          if (seen.has(id)) id = `${id}_${index + 1}`;
          seen.add(id);
          const base = type === 'attribute' ? cl(Math.round(Number(item.base ?? 10) || 0), 0, 1000000)
            : cl(Math.round(Number(item.start ?? 0) || 0), 0, 1000000000);
          return type === 'attribute' ? { id, name, base } : { id, name, start: base };
        }).filter(Boolean);
      };
      const attrs = normalizeDefs(data.attributes, 'attribute');
      const resources = normalizeDefs(data.resources, 'resource');
      if (attrs?.length) out.attributes = attrs;
      if (resources?.length) out.resources = resources;

      if (Array.isArray(data.factionRanks)) {
        const ranks = [...new Set(data.factionRanks.map(x => String(x || '').trim().slice(0, 60)).filter(Boolean))].slice(0, 20);
        if (ranks.length) out.factionRanks = ranks;
      }
      if (Array.isArray(data.origins)) {
        const origins = data.origins.slice(0, 30).map((o, i) => {
          if (!o || typeof o !== 'object' || !String(o.name || '').trim()) return null;
          const origin = { name: String(o.name).trim().slice(0, 80), stage: cl(Math.round(Number(o.stage) || 0), 0, Math.max(0, (out.progression?.stages?.length || 1) - 1)), resources: {} };
          if (o.resources && typeof o.resources === 'object') {
            for (const r of out.resources || []) {
              const v = Number(o.resources[r.id]);
              if (Number.isFinite(v)) origin.resources[r.id] = cl(Math.round(v), 0, 1000000000);
            }
          }
          return origin;
        }).filter(Boolean);
        if (origins.length) out.origins = origins;
      }
      return out;
    }

    // asks the AI to build a world from the outline
    async function generateWorldFromAIOutline(draft) {
      const basePreset = clone(getWorld(app.state));
      const outline = String(draft.aiOutline || '').trim();
      if (!outline) throw new Error('Enter a world or campaign outline first.');
      if (!app.getEffectiveModel('narration')) throw new Error('Configure an AI provider and narration model in Settings before using AI world generation.');

      const system = [
        'You are a worldbuilding engine. Convert the user premise into a coherent, playable RPG world blueprint.',
        'Return ONLY valid JSON. Do not use markdown fences or add commentary.',
        'Use this exact top-level schema: {"name":"","genre":"","description":"","defaultRules":"","narrationDirective":"","calendar":{"minutesPerDay":1440,"daysPerYear":365,"startYear":1000},"progression":{"name":"","baseNeed":100,"stages":[{"id":"","name":""}]},"attributes":[{"id":"","name":"","base":10}],"resources":[{"id":"","name":"","start":0}],"factionRanks":[""],"origins":[{"name":"","stage":0,"resources":{}}]}.',
        'Create a complete, internally consistent setting matching the premise, tone, and requested depth. Do not copy the template setting unless the premise asks for it.',
        'Keep attributes and resources distinct and useful. Resource IDs must match the resource IDs used in origin resource maps. Origin stage values must be valid progression stage indexes.',
        'Use 4–12 progression stages, 3–10 attributes, 2–10 resources, 3–10 faction ranks, and 3–12 origins. Keep all names concise and IDs stable lowercase snake_case.'
      ].join('\n');
      const user = `USER WORLD PREMISE:\n${outline}\n\nTone: ${draft.aiTone || 'Epic & Atmospheric'}\nWorld depth: ${draft.aiComplexity || 'Rich Factions, Bonds & Atlas'}\n\nBASE TEMPLATE (structure reference only):\n${JSON.stringify({ name: basePreset.name, genre: basePreset.genre, calendar: basePreset.calendar, progression: basePreset.progression, attributes: basePreset.attributes, resources: basePreset.resources, factionRanks: basePreset.factionRanks, origins: basePreset.origins })}`;
      const result = await app.callTextModel('narration', system, [{ role: 'user', content: user }], 4200, null, { disableThinking: true });
      if (!result?.text) throw new Error('The AI returned an empty world blueprint.');
      const blueprint = parseWorldBlueprintJSON(result.text);
      const hasWorldContent = Boolean(
        (typeof blueprint.name === 'string' && blueprint.name.trim()) ||
        (typeof blueprint.description === 'string' && blueprint.description.trim()) ||
        (typeof blueprint.defaultRules === 'string' && blueprint.defaultRules.trim()) ||
        (Array.isArray(blueprint.progression?.stages) && blueprint.progression.stages.length)
      );
      if (!hasWorldContent) throw new Error('The AI response did not contain a usable world blueprint. Try again or simplify the outline.');
      // Return a detached proposal. Do not mutate the shared draft or active
      // world until the player explicitly accepts individual proposal fields.
      return applyGeneratedWorldBlueprint(basePreset, blueprint);
    }

    // Compact single-choice starter catalogue with inline search when the list grows.
    function makeOptionChips(options, getCurrentVal, setVal, onPicked) {
      const labels=(options||[]).map(opt=>typeof opt==='string'?opt:opt?.name).filter(Boolean);
      const list=h('div',{class:'uwe-option-chip-list',style:'display:flex;flex-wrap:wrap;gap:6px;margin:-4px 0 10px'});
      const buttons=labels.map(label=>{
        const active=(getCurrentVal()||'').toLowerCase()===label.toLowerCase();
        return h('button',{type:'button',class:'btn sm '+(active?'':'g'),style:'min-height:28px;padding:3px 9px;font-size:11.5px','data-option-search':label.toLowerCase(),onclick:ev=>{setVal(label);for(const b of ev.currentTarget.parentNode.children)b.classList.toggle('g',b.textContent.toLowerCase()!==label.toLowerCase());if(onPicked)onPicked(label);}},label);
      });
      list.append(...buttons);
      if(labels.length>8){
        const search=h('input',{type:'search',class:'uwe-option-chip-search',placeholder:'Search suggestions…','aria-label':'Search suggestions',oninput:e=>{const q=e.target.value.trim().toLowerCase();for(const button of list.children)button.hidden=!!q&&!button.getAttribute('data-option-search').includes(q);}});
        return h('div',{class:'uwe-option-chip-picker'},search,list);
      }
      return list;
    }


    // text box + picker combo control
    function makeDropdownWithTextInput(options, getCurrentVal, setVal, placeholder = 'Pick or type custom...', icon = '▾') {
      const labels = (options || [])
        .map(opt => typeof opt === 'string' ? opt : opt?.name)
        .filter(Boolean);
      const PICK_TOKEN = '__PICK__';

      const textIn = h('input', {
        value: getCurrentVal() || '',
        placeholder
      });

      const selectEl = h('select', {
        title: 'Choose an option to fill the textbox',
        'aria-label': 'Choose option'
      },
        h('option', { value: PICK_TOKEN }, icon),
        ...labels.map(lbl => h('option', { value: lbl }, lbl))
      );

      const boxWrap = h('div', { class: 'combo-box' }, textIn, selectEl);

      const syncFromValue = () => {
        selectEl.value = PICK_TOKEN;
      };

      syncFromValue();

      selectEl.onchange = () => {
        if (selectEl.value !== PICK_TOKEN) {
          textIn.value = selectEl.value;
          setVal(selectEl.value); selectEl.value = PICK_TOKEN; textIn.focus();
        } else {
          textIn.focus();
          setVal(textIn.value);
        }
      };

      textIn.oninput = () => {
        setVal(textIn.value);
        syncFromValue();
      };

      return {
        element: boxWrap,
        input: textIn,
        select: selectEl,
        setValue: (val) => {
          textIn.value = String(val || '');
          setVal(textIn.value);
          syncFromValue();
        }
      };
    }

    // Preset-specific creation fields only. Variant selection and its change summary
    // live once, in Universal Settings, to avoid duplicate controls and duplicate cards.
    function renderGenreForgeCard(draft, preset) {
      // Keep Genre Forge available for the blank/custom world path. This is a
      // distinct feature from preset variants and must remain visible in Stage 01.
      const blendCard = typeof renderGenreForgeBlendCard === 'function'
        ? renderGenreForgeBlendCard(draft, preset)
        : null;
      const schemaExtras03 = renderSchemaExtras(draft, preset, '03');
      const schemaExtras05 = renderSchemaExtras(draft, preset, '05');
      const schemaExtras06 = renderSchemaExtras(draft, preset, '06');
      return h('div', { class: 'card elev genre-card', style: 'margin-top:10px' },
        blendCard,
        schemaExtras03,
        schemaExtras05,
        schemaExtras06
      );
    }

    // UNIVERSAL settings card: world identity, naming, challenge, calendar, multipliers and world toggles.
    function renderUniversalSettingsCard(draft, preset, presetSel, withRules = false, flat = false) {
      const progressionSourceId=basePresetIdOf(preset)||preset.uiBase||preset.id||'blank';
      const selectedPrimaryId=draft.worldComposition?.progression?.primary||UWE_LEGACY_PROGRESSION_SOURCE_MAP[progressionSourceId]||UWE_LEGACY_PROGRESSION_SOURCE_MAP.blank;
      const selectedPrimaryFramework=UWE_PROGRESSION_FRAMEWORKS[selectedPrimaryId];
      const stages = selectedPrimaryFramework?.stages?.length?selectedPrimaryFramework.stages:(preset.progression?.stages || [{ name: 'Initiate' }]);
      const pool = getPresetCreationPool(preset);
      const wNameIn = h('input', { value: draft.worldName ?? preset.name ?? '', placeholder: 'Custom World Name...' });
      wNameIn.oninput = () => { draft.worldName = wNameIn.value; };
      const pNameIn = h('input', { value: draft.presetLabel ?? preset.presetLabel ?? preset.genre ?? '', placeholder: 'Custom Preset / Genre Label...' });
      pNameIn.oninput = () => { draft.presetLabel = pNameIn.value; };

      const namingOptions = Object.keys(typeof CONVENTION_NAME_POOLS !== 'undefined' ? CONVENTION_NAME_POOLS : { Chinese: 1, Korean: 1, Japanese: 1, English: 1, Fantasy: 1, All: 1, Mixed: 1 });
      const namingCombo = makeDropdownWithTextInput(
        namingOptions,
        () => draft.namingConvention || pool.namingConvention || 'English',
        (val) => { draft.namingConvention = val; },
        'Naming style (Chinese, Korean, Japanese, English, Fantasy, All, Mixed...)'
      );

      const diffOptions = ['Story / Narrative', 'Standard', 'Hardcore / High Risk'];
      const diffCombo = makeDropdownWithTextInput(
        diffOptions,
        () => draft.difficulty || 'Standard',
        (val) => { draft.difficulty = val; },
        'Custom challenge mode...'
      );

      const startYearIn = h('input', {
        type: 'number',
        value: String(draft.startYear ?? preset.calendar?.startYear ?? 1000)
      });
      startYearIn.oninput = () => { draft.startYear = Number(startYearIn.value) || 1000; };

      const stageSel = h('select', {},
        ...stages.map((st, idx) => h('option', { value: String(idx) }, `${idx + 1}. ${st.name}`))
      );
      stageSel.value = String(cl(Number(draft.startingStageIdx) || 0, 0, stages.length - 1));
      stageSel.onchange = () => { draft.startingStageIdx = Number(stageSel.value) || 0; };

      const tensionIn = h('input', {
        type: 'number',
        min: '0',
        max: '100',
        value: String(draft.startingTension ?? 10)
      });
      tensionIn.oninput = () => { draft.startingTension = cl(Number(tensionIn.value) || 0, 0, 100); };

      const resMultIn = h('input', {
        type: 'number',
        step: '0.1',
        min: '0.2',
        max: '5',
        value: String(draft.resourceMult ?? 1.0)
      });
      resMultIn.oninput = () => { draft.resourceMult = cl(Number(resMultIn.value) || 1.0, 0.2, 5); };

      const xpMultIn = h('input', {
        type: 'number',
        step: '0.1',
        min: '0.2',
        max: '5',
        value: String(draft.xpMult ?? 1.0)
      });
      xpMultIn.oninput = () => { draft.xpMult = cl(Number(xpMultIn.value) || 1.0, 0.2, 5); };

      const autoRouteChk = h('input', { type: 'checkbox', style: 'width:auto;min-height:0;margin:0' });
      autoRouteChk.checked = draft.autoAtlasRoutes !== false;
      autoRouteChk.onchange = () => { draft.autoAtlasRoutes = autoRouteChk.checked; };

      const autoBondChk = h('input', { type: 'checkbox', style: 'width:auto;min-height:0;margin:0' });
      autoBondChk.checked = draft.autoBondSync !== false;
      autoBondChk.onchange = () => { draft.autoBondSync = autoBondChk.checked; };

      const rulesTa = h('textarea', {
        style: 'min-height:85px',
        placeholder: 'World rules, laws, and canon notes...'
      }, draft.worldRules);
      rulesTa.oninput = () => { draft.worldRules = rulesTa.value; };

      const variantBaseId = basePresetIdOf(preset);
      const variantBasePreset = PRESETS[variantBaseId] || preset;
      const variants = getVariants(variantBaseId).slice().sort((a, b) => (a.id === 'high_fantasy' ? -1 : b.id === 'high_fantasy' ? 1 : 0));
      const variantSel = h('select', {}, h('option', { value: 'Standard' }, 'Standard (base preset)'), ...variants.map(v => h('option', { value: v.id }, `${v.id === 'high_fantasy' ? '★ FEATURED · ' : ''}${v.name} — ${v.tagline || ''}`)));
      variantSel.value = draft.variantId || 'Standard';
      variantSel.onchange = () => {
        const nextId = variantSel.value;
        draft.variantId = nextId;
        applyVariantToSetup(draft, nextId);
        app.paint();
      };

      return h('div', { class: 'card elev', style: 'margin-bottom:10px' },
        h('div', { class: 'hdr-kicker', style: 'margin-bottom:2px' }, '\u2699 UNIVERSAL SETTINGS'),
        h('div', { class: 'm', style: 'margin-bottom:6px;font-size:11px' }, 'These apply to every world. Genre-specific details are in the subtabs that follow.'),
        h('p', { class: 'm', style: 'margin-bottom:8px' }, preset.description),
        h('label', {}, 'Legacy preset source (compatibility)'),
        h('div', { class: 'row', style: 'margin-top:6px' },
          h('div', { style: 'flex:1' }, presetSel),
          h('div', { style: 'flex:0 0 220px;margin-left:8px' },
            h('label', { style: 'display:block;font-size:11px;color:var(--fg-muted);margin-bottom:2px' }, `Variant · ${variants.length} available`),
            variantSel,
            variantBaseId === 'medieval' ? h('small', { class: 'm', style: 'display:block;margin-top:4px;font-size:10px' }, 'High Fantasy Realm is featured at the top of this list.') : null)),
        ...(draft.variantId && draft.variantId !== 'Standard' ? [renderVariantChangesCard(variantBasePreset, draft.variantId)].filter(Boolean) : []),
        h('div', { class: 'row' },
          h('div', {}, h('label', {}, 'World Name'), wNameIn),
          h('div', {}, h('label', {}, 'Preset / Genre Label'), pNameIn),
          flat ? null : h('div', {}, h('label', {}, 'Naming Convention'), namingCombo.element)
        ),
                        h('div', { class: 'row' },
          h('div', {}, h('label', {}, 'Challenge & Consequence'), diffCombo.element)
        ),
        h('div', { class: 'row' },
          h('div', {}, h('label', {}, 'Starting Year'), startYearIn),
          h('div', {}, h('label', {}, `Starting ${preset.progression?.name || 'Stage'}`), stageSel),
          h('div', {}, h('label', {}, 'Initial Tension (0–100)'), tensionIn)
        ),
        h('div', { class: 'row' },
          h('div', {}, h('label', {}, 'Starting Resource Multiplier'), resMultIn),
          h('div', {}, h('label', {}, 'Progression Gain Multiplier'), xpMultIn)
        ),
        h('div', { class: 'row', style: 'margin-bottom:8px' },
          h('label', { style: 'display:inline-flex;align-items:center;gap:6px;margin:0;color:var(--fg);cursor:pointer' },
            autoRouteChk,
            h('span', {}, 'Auto-link Atlas routes on travel')
          ),
          h('label', { style: 'display:inline-flex;align-items:center;gap:6px;margin:0;color:var(--fg);cursor:pointer' },
            autoBondChk,
            h('span', {}, 'Auto-detect NPC bonds & spouses')
          )
        ),
        withRules ? h('label', {}, 'World Rules & Canon') : null,
        withRules ? rulesTa : null
      );
    }

    // V4: describe what a selected variant changes vs the base preset (field -> mode + summary).
    function variantChangeLines(preset, variant) {
      const merged = applyVariant(preset, variant);
      const lines = [];
      const push = (label, mode, detail) => lines.push({ label, mode, detail });
      if (variant.lore) {
        if (variant.lore.premise != null) push('World premise', 'replace', variant.lore.premise);
        if (variant.lore.tone != null) push('Tone', 'replace', variant.lore.tone);
        if (variant.lore.canon) push('Canon facts', variant.lore.canon.mode, `${variant.lore.canon.items.length} item(s)`);
        if (variant.lore.rules) push('World rules', variant.lore.rules.mode, `${variant.lore.rules.items.length} item(s)`);
        if (variant.lore.tropes) push('Tropes', variant.lore.tropes.mode, variant.lore.tropes.items.join(', '));
      }
      if (variant.progression) push('Progression ladder', 'replace', `${variant.progression.name || merged.progression?.name || 'Tier'} · ${(variant.progression.stages || []).length} stages`);
      if (variant.traits) {
        if (variant.traits.labelA != null) push('Primary trait label', 'replace', variant.traits.labelA);
        if (variant.traits.labelB != null) push('Secondary trait label', 'replace', variant.traits.labelB);
        if (variant.traits.optionsA) push('Primary traits', variant.traits.optionsA.mode, `${variant.traits.optionsA.items.length} added`);
        if (variant.traits.optionsB) push('Secondary traits', variant.traits.optionsB.mode, `${variant.traits.optionsB.items.length} added`);
      }
      if (variant.attributes != null) push('Attributes', variant.attributes === null ? 'removed' : 'replace', variant.attributes ? `${variant.attributes.length}` : '—');
      if (variant.resources != null) push('Resources', variant.resources === null ? 'removed' : 'replace', variant.resources ? `${variant.resources.length}` : '—');
      if (variant.factionRanks != null) push('Faction ranks', variant.factionRanks === null ? 'removed' : 'replace', variant.factionRanks ? `${variant.factionRanks.length}` : '—');
      if (variant.origins) push('Origins', variant.origins.mode, `${variant.origins.items.length} added`);
      if (variant.calendar) push('Calendar', 'replace', `${variant.calendar.minutesPerDay} min/day · ${variant.calendar.daysPerYear} days/yr`);
      if (variant.creation) {
        const c = variant.creation;
        if (c.labels) push('Creation labels', 'merge', Object.keys(c.labels).join(', '));
        for (const k of ['gear', 'factions', 'hooks', 'ambitions', 'temperaments', 'cheatTypes', 'extras']) {
          if (c[k]) push(k.charAt(0).toUpperCase() + k.slice(1), 'replace', `${c[k].length} item(s)`);
        }
      }
      if (variant.pool) {
        const p = variant.pool;
        const parts = Object.entries(p).filter(([, v]) => v).map(([k, v]) => `${k}:${v.length}`);
        if (parts.length) push('Starting pool', 'replace', parts.join(' · '));
      }
      if (variant.skin) {
        const bits = [];
        if (variant.skin.badge) bits.push('badge');
        if (variant.skin.emblem) bits.push('emblem');
        if (variant.skin.titles) bits.push(`titles(${Object.keys(variant.skin.titles).length})`);
        if (variant.skin.tabs) bits.push(`tabs(${Object.keys(variant.skin.tabs).length})`);
        if (bits.length) push('UI skin', 'overlay', bits.join(', '));
      }
      return lines;
    }

    // V4: "What this variant changes" card shown in the universal settings card.
    function renderVariantChangesCard(preset, variantId) {
      if (!variantId || variantId === 'Standard' || variantId === 'standard') return null;
      const variant = findVariantFor(preset.id, variantId);
      if (!variant) return null;
      const lines = variantChangeLines(preset, variant);
      if (!lines.length) return null;
      return h('div', { class: 'card elev', style: 'margin-top:10px' },
        h('div', { class: 'hdr-kicker', style: 'margin-bottom:6px' }, `WHAT ${variant.name.toUpperCase()} CHANGES`),
        h('ul', { style: 'margin:0;padding-left:16px;font-size:12px;line-height:1.5' },
          ...lines.map(l => h('li', {},
            h('span', { style: 'font-weight:600;color:var(--fg)' }, l.label),
            h('span', { style: 'opacity:0.7;font-size:11px;margin-left:6px' }, `[${l.mode}]`),
            l.detail ? h('span', { style: 'margin-left:6px' }, '— ' + l.detail) : null))
        )
      );
    }

    // renders the preset-specific extra fields of one wizard step (schema.extras entries whose step matches)
    function renderSchemaExtras(draft, preset, stepId) {
      const schema = getCreationSchema(preset);
      const validSteps = new Set(['01','02','03','04','05','06','07','08']);
      const list = (schema.extras || []).filter(x => stepId === 'unmapped' ? !validSteps.has(String(x.step || '')) : String(x.step) === String(stepId));
      if (!list.length) return null;
      draft.extras ||= {};
      return h('div', { class: 'card elev genre-card', style: 'margin-top:10px' },
        h('div', { class: 'hdr-kicker', style: 'margin-bottom:6px' }, `${String(preset.genre || 'Genre').toUpperCase()} \u00b7 SPECIFIC FIELDS`),
        ...list.map(f => {
          if (f.type === 'select') {
            const combo = makeDropdownWithTextInput(f.options || [], () => draft.extras[f.id] ?? f.def ?? '', (v) => { draft.extras[f.id] = v; }, `Custom ${String(f.label).toLowerCase()}...`);
            return h('div', {}, h('label', {}, f.label), combo.element);
          }
          const inp = h('input', { value: draft.extras[f.id] ?? f.def ?? '', placeholder: f.placeholder || '' });
          inp.oninput = () => { draft.extras[f.id] = inp.value; };
          return h('div', {}, h('label', {}, f.label), inp);
        })
      );
    }

    function wrapCreationSection(id, title, content, summary = '', icon = '▸', open = false) {
      return uwSection(app, { id: `creation-${id}`, icon, title, summary, open, body: [content] });
    }

    function renderAdaptiveCreationFields(draft, preset) {
      const selection=getUweAdaptiveCreationSelection(draft,preset);
      const resolved=resolveUweAdaptiveCreationFields(selection);
      draft.adaptiveCreationAnswers=draft.adaptiveCreationAnswers&&typeof draft.adaptiveCreationAnswers==='object'?draft.adaptiveCreationAnswers:{};
      const answers=draft.adaptiveCreationAnswers;
      const groupNames={identity:'Identity & Heritage',progression:'Progression',metaphysical:'Metaphysical',capabilities:'Capabilities',society:'Society & Affiliations',condition:'Condition',custom:'World-Specific',general:'Additional Details'};
      const sections=[];
      for(const group of resolved.groups){
        const fields=resolved.fields.filter(field=>(field.group||'general')===group);
        const controls=fields.map(field=>{
          const value=answers[field.id]??(field.type==='multi_select'?[]:field.type==='toggle'?false:'');
          const save=next=>{answers[field.id]=next;};
          let control;
          if(field.type==='textarea') control=h('textarea',{placeholder:field.placeholder||`Enter ${field.label.toLowerCase()}…`,style:'min-height:72px',oninput:e=>save(e.target.value)},String(value??''));
          else if(field.type==='select') control=h('select',{class:'uwe-select',onchange:e=>save(e.target.value)},h('option',{value:''},'— Select —'),...(field.options||[]).map(option=>h('option',{value:option},option))); 
          else if(field.type==='multi_select'){
            const selected=new Set(Array.isArray(value)?value:[]);
            const chips=(field.options||[]).map(option=>h('label',{class:'uwe-adaptive-chip'},h('input',{type:'checkbox',checked:selected.has(option),onchange:e=>{const next=new Set(Array.isArray(answers[field.id])?answers[field.id]:[]);e.target.checked?next.add(option):next.delete(option);save([...next]);}}),h('span',{},option)));
            control=h('div',{class:'uwe-adaptive-options'},...chips);
          } else if(field.type==='toggle') control=h('label',{class:'uwe-adaptive-toggle'},h('input',{type:'checkbox',checked:value===true,onchange:e=>save(e.target.checked)}),h('span',{},'Enabled'));
          else if(field.type==='number') control=h('input',{type:'number',min:field.min,max:field.max,step:field.step||1,value:value??'',placeholder:field.placeholder||'',oninput:e=>save(e.target.value===''?'':Number(e.target.value))});
          else if(field.type==='date') control=h('input',{type:'date',value:String(value||''),oninput:e=>save(e.target.value)});
          else control=h('input',{type:'text',value:String(value??''),placeholder:field.placeholder||`Enter ${field.label.toLowerCase()}…`,oninput:e=>save(e.target.value)});
          if(field.type==='select'&&value){control.value=String(value);}
          return h('div',{class:'uwe-adaptive-field'},h('label',{},field.label,field.visibility==='essential'?h('span',{class:'uwe-adaptive-required'},' · Essential'):field.visibility==='recommended'?h('span',{class:'uwe-adaptive-recommended'},' · Recommended'):null),control,field.description?h('small',{class:'m'},field.description):null);
        });
        sections.push(h('details',{class:'uwe-adaptive-group',open:fields.some(field=>field.visibility==='essential')},h('summary',{},`${groupNames[group]||group} (${fields.length})`),h('div',{class:'uwe-adaptive-group-fields'},...controls)));
      }
      const card=h('section',{class:'card uwe-adaptive-creation-card'},h('div',{class:'hdr-kicker'},'ADAPTIVE WORLD & CHARACTER DETAILS'),h('h3',{},'Details based on your selected world'),h('p',{class:'m'},'These fields are contributed by your foundation and selected systems. Optional fields can be left blank; changing selections will not erase saved answers.'),...sections);
      if(resolved.issues.length) card.append(h('div',{class:'m',style:'color:var(--warning)'},...resolved.issues.map(issue=>h('p',{},issue.message))));
      if(!sections.length)card.append(h('p',{class:'m'},'No additional adaptive fields are required for this configuration.'));
      const essentialCount=resolved.fields.filter(field=>field.visibility==='essential').length;
      return wrapCreationSection('adaptive-details','Adaptive World & Character Details',card,`${resolved.fields.length} fields · ${essentialCount} essential`,'🧩',essentialCount>0);
    }

    // Structured multi-select advantages coexist with the unrestricted legacy cheat editor.
    // Definitions remain data-only; this editor never executes arbitrary effect payloads.
    function renderSpecialAdvantagesEditor(draft, preset) {
      draft.specialAdvantages=Array.isArray(draft.specialAdvantages)?draft.specialAdvantages:[];
      const registry=typeof UWE_SPECIAL_ADVANTAGES!=='undefined'?UWE_SPECIAL_ADVANTAGES:{};
      const definitions=Object.values(registry).sort((a,b)=>String(a.category||'').localeCompare(String(b.category||''))||String(a.name||'').localeCompare(String(b.name||'')));
      const selectedIds=new Set(draft.specialAdvantages.map(item=>String(item?.definitionId||'')));
      const categoryLabels={knowledge:'Knowledge',talent:'Talent',physiology:'Physiology',spiritual:'Spiritual',equipment:'Equipment',authority:'Authority',system:'Systems',economic:'Economic',social:'Social',unique:'Unique',temporal:'Temporal',companion:'Companions'};
      const groups={};
      for(const definition of definitions)(groups[definition.category||'unique']||=[]).push(definition);
      const selector=h('select',{class:'uwe-select','aria-label':'Choose a special advantage'},h('option',{value:''},'Choose a registered advantage…'),...Object.entries(groups).map(([category,items])=>h('optgroup',{label:categoryLabels[category]||category},...items.map(item=>h('option',{value:item.id},item.name)))));
      const addSelected=()=>{
        const id=selector.value;if(!id)return;
        if(selectedIds.has(id)){notify('That special advantage is already selected.');return;}
        if(draft.cheat?.enabled&&draft.cheat.advantageId===id){notify('This advantage is already represented by the legacy cheat editor.');return;}
        const definition=registry[id];if(!definition){notify('That advantage definition is no longer available.');return;}
        const stages=Array.isArray(definition.growthStages)?definition.growthStages:(Array.isArray(definition.stages)?definition.stages:[]);
        draft.specialAdvantages.push({id:`special-advantage:${id}`,definitionId:id,name:definition.name||id,category:definition.category||'unique',startingStage:stages[0]||'',notes:'',overrides:{},customDefinition:definition.custom?clone(definition):null,source:definition.custom?'user_authored':'registry'});
        selector.value='';app.paint();
      };
      const cards=draft.specialAdvantages.map((record,index)=>{
        const definition=record.customDefinition||registry[record.definitionId]||{};
        const stages=Array.isArray(definition.growthStages)?definition.growthStages:(Array.isArray(definition.stages)?definition.stages:[]);
        const stageControl=stages.length?h('select',{value:record.startingStage||stages[0],onchange:event=>{record.startingStage=event.target.value;}} ,...stages.map(stage=>h('option',{value:stage},stage))):h('input',{value:record.startingStage||'',placeholder:'Starting stage / rank',oninput:event=>{record.startingStage=event.target.value;}});
        const notes=h('textarea',{style:'min-height:64px',value:record.notes||'',placeholder:'Personal notes, conditions or interpretation…',oninput:event=>{record.notes=event.target.value;}});
        const overrideDescription=h('textarea',{style:'min-height:64px',value:record.overrides?.description||'',placeholder:'Optional campaign-specific adaptation (does not change the registry definition)…',oninput:event=>{record.overrides={...(record.overrides||{}),description:event.target.value};}});
        const requirements=(definition.requires||[]).map(id=>registry[id]?.name||id).join(', ');
        const conflicts=(definition.conflictsWith||[]).map(id=>registry[id]?.name||id).join(', ');
        return h('article',{class:'card uwe-special-advantage-card',style:'padding:12px;margin:10px 0'},
          h('div',{class:'row',style:'align-items:center;justify-content:space-between'},h('div',{},h('strong',{},record.name||definition.name||record.definitionId),h('div',{class:'m',style:'font-size:11px'},categoryLabels[record.category||definition.category]||record.category||definition.category||'Unique')),h('button',{type:'button',class:'btn sm',onclick:()=>{draft.specialAdvantages.splice(index,1);app.paint();}},'Remove')),
          definition.description?h('p',{class:'m',style:'font-size:12px'},definition.description):null,
          requirements?h('p',{class:'m',style:'font-size:11px'},'Requires: '+requirements):null,
          conflicts?h('p',{class:'m',style:'font-size:11px'},'Incompatible with: '+conflicts):null,
          h('label',{},'Starting stage'),stageControl,
          h('label',{},'Personal notes'),notes,
          h('label',{},'Campaign-specific adaptation'),overrideDescription
        );
      });
      const composer=draft.specialAdvantageComposer&&typeof draft.specialAdvantageComposer==='object'?draft.specialAdvantageComposer:(draft.specialAdvantageComposer={name:'',category:'unique',description:''});
      const customName=h('input',{value:composer.name||'',placeholder:'Custom advantage name',oninput:event=>{composer.name=event.target.value;}});
      const categories=['knowledge','talent','physiology','spiritual','equipment','authority','system','economic','social','unique','temporal','companion'];
      const customCategory=h('select',{value:composer.category||'unique',onchange:event=>{composer.category=event.target.value;}},...categories.map(category=>h('option',{value:category},categoryLabels[category]||category)));
      const customDescription=h('textarea',{style:'min-height:72px',value:composer.description||'',placeholder:'Describe the custom advantage and its narrative scope…',oninput:event=>{composer.description=event.target.value;}});
      const createCustom=h('button',{type:'button',class:'btn',onclick:()=>{
        const name=String(composer.name||'').trim();if(!name){notify('Enter a name for the custom advantage.');return;}
        const base='custom_'+name.toLowerCase().replace(/[^a-z0-9]+/g,'_').replace(/^_+|_+$/g,'').slice(0,60);
        let id=base||'custom_advantage',suffix=2;while(registry[id])id=base+'_'+suffix++;
        const definition={id,name,category:categories.includes(composer.category)?composer.category:'unique',description:String(composer.description||'').slice(0,2000),compatibleWorlds:'*',requires:[],conflictsWith:[],growthStages:[],maxInstances:1,costs:[],effects:[],creationFields:[]};
        try{
          const registered=registerUweCustomAdvantage(definition);
          draft.specialAdvantages.push({id:'special-advantage:'+id,definitionId:id,name,category:registered.category,startingStage:'',notes:'',overrides:{},customDefinition:clone(registered),source:'user_authored'});
          draft.specialAdvantageComposer={name:'',category:'unique',description:''};app.paint();
        }catch(error){notify('Could not add custom advantage: '+(error?.message||String(error)));}
      }},'Add custom advantage');
      return h('section',{class:'card uwe-special-advantages-editor',style:'padding:12px;margin:10px 0'},
        h('div',{class:'hdr-kicker'},'REGISTERED & CUSTOM ADVANTAGES'),
        h('h3',{},'Starting advantages and exceptional permissions'),
        h('p',{class:'m',style:'font-size:12px'},'Select multiple registered advantages or create a bounded custom definition. Requirements and conflicts are validated before launch. Registry effects remain descriptive data unless a supported game system consumes them.'),
        h('div',{class:'row',style:'align-items:end'},h('div',{style:'flex:1'},h('label',{},'Advantage catalogue'),selector),h('button',{type:'button',class:'btn',onclick:addSelected},'Add selected')),
        cards.length?h('div',{},...cards):h('div',{class:'uwe-catalogue-empty'},'No structured special advantages selected yet.'),
        h('div',{class:'card',style:'padding:10px;margin-top:12px'},h('div',{class:'hdr-kicker'},'CREATE A CUSTOM ADVANTAGE'),h('label',{},'Name'),customName,h('label',{},'Category'),customCategory,h('label',{},'Description'),customDescription,createCustom)
      );
    }

    // Independent creation panels: unrestricted legacy-style custom cheat and secret inheritance.
    function renderCheatCard(draft, preset) {
      const schema = getCreationSchema(preset);
      draft.cheat = { ...emptyCheat(), ...(draft.cheat || {}) };
      draft.secretInheritance = normalizeSecretInheritance(draft.secretInheritance, draft.cheat);
      const c = draft.cheat, si = draft.secretInheritance;
      const cheatBody = h('div', { style:'margin-top:8px' });
      const secretBody = h('div', { style:'margin-top:8px' });
      const inputField = (obj,key,label,placeholder,multi=false,minHeight=64) => {
        const el = multi ? h('textarea',{style:`min-height:${minHeight}px`,placeholder},obj[key]||'') : h('input',{value:obj[key]||'',placeholder});
        el.oninput=()=>{obj[key]=el.value;};
        return h('div',{},h('label',{},label),el);
      };
      const drawCheat=()=>{
        cheatBody.innerHTML=''; if(!c.enabled) return;
        const presetSelect=h('select',{class:'uwe-select',style:'width:100%'});
        presetSelect.append(h('option',{value:''},'No preset — create a fully custom cheat'));
        for(const cat of CHEAT_LIBRARY_CATEGORIES){
          const group=h('optgroup',{label:cat});
          for(const item of CHEAT_LIBRARY.filter(x=>x.cat===cat)) group.append(h('option',{value:`legacy_cheat_${item.id}`},item.name));
          presetSelect.append(group);
        }
        const worldSuggestions=[...new Set(schema.cheatTypes||[])];
        if(worldSuggestions.length){const group=h('optgroup',{label:'World-specific suggestions'});for(const suggestion of worldSuggestions)group.append(h('option',{value:`schema:${suggestion}`},suggestion));presetSelect.append(group);}
        presetSelect.value=(c.presetId||c.advantageId||'');
        const presetDetail=h('div',{class:'card',style:'padding:10px;margin:8px 0;background:var(--panel2, var(--card))'});
        const detailRows=[['overview','Overview'],['capabilities','Capabilities'],['activation','Activation & operation'],['progression','Development & unlocks'],['resources','Resources & costs'],['risks','Risks & side effects'],['hooks','Story questions']];
        const renderPresetDetails=()=>{
          presetDetail.innerHTML='';const item=CHEAT_LIBRARY.find(x=>`legacy_cheat_${x.id}`===presetSelect.value);
          if(!item&&presetSelect.value.startsWith('schema:')){presetDetail.append(h('div',{class:'hdr-kicker'},'WORLD-SPECIFIC PRESET SUGGESTION'),h('strong',{},presetSelect.value.slice(7)),h('p',{class:'m',style:'font-size:12px'},schema.cheatHint||'A starting concept for this world. Define its actual abilities, operation, development, costs and consequences in the editable fields below.'),h('p',{class:'m',style:'font-size:11px'},'This is a suggested concept, not a fixed template or a Secret Inheritance record.'));return;}
          if(!item){presetDetail.append(h('strong',{},'Custom cheat'),h('p',{class:'m',style:'font-size:12px'},'No preset is selected. The freeform editor below is independent and unrestricted; you can define any system, bloodline power, artifact, gift or entirely original ability.'));return;}
          const d=item.details||{};presetDetail.append(h('div',{class:'hdr-kicker'},'SELECTED PRESET DETAILS'),h('strong',{},item.name),h('p',{class:'m',style:'font-size:12px'},d.overview||item.limits));
          for(const [key,label] of detailRows.slice(1)){const value=key==='progression'?`${d.progression||''} Suggested stages: ${item.stages.join(' → ')}`:key==='risks'?`${d.risks||''} Suggested caution: ${item.limits}`:d[key];if(value)presetDetail.append(h('div',{style:'margin-top:7px'},h('div',{class:'hdr-kicker'},label),h('div',{style:'font-size:12px;white-space:pre-wrap'},value)));}
          const compat=resolveUweAdvantageCompatibility(item.id?`legacy_cheat_${item.id}`:'',{worldId:draft.worldFoundationId||'custom'});
          presetDetail.append(h('div',{class:'m',style:'font-size:10px;margin-top:8px'},`Compatibility: ${compat.status}. Guidance only; you may adapt or ignore this template.`));
        };
        presetSelect.onchange=()=>{
          const previous=CHEAT_LIBRARY.find(x=>`legacy_cheat_${x.id}`===(c.presetId||c.advantageId));
          const previousSuggestion=String(c.presetId||'').startsWith('schema:')?String(c.presetId).slice(7):'';
          const item=CHEAT_LIBRARY.find(x=>`legacy_cheat_${x.id}`===presetSelect.value);
          const suggestion=presetSelect.value.startsWith('schema:')?presetSelect.value.slice(7):'';
          c.presetId=presetSelect.value;c.advantageId=item?`legacy_cheat_${item.id}`:'';
          if(suggestion){c.type=suggestion;if(!c.name||c.name===previous?.name||c.name===previousSuggestion)c.name=suggestion;c.registryCategory='world_suggestion';if(!c.description||c.description===previous?.details?.overview||c.description===schema.cheatHint)c.description=schema.cheatHint||'';if(previous){for(const [key,value] of Object.entries({capabilities:previous.details?.capabilities,activation:previous.details?.activation,resources:previous.details?.resources,sideEffects:previous.details?.risks,unlocks:previous.details?.progression,discoveryRisks:previous.details?.hooks,limits:previous.limits,trigger:previous.details?.activation}))if(c[key]===value)c[key]='';}c.stages=CHEAT_DEFAULT_STAGES.slice();c.stage=c.stages[0];}
          if(item){const d=item.details||{},old=previous?.details||{};c.type=item.name;if(!c.name||c.name===previous?.name||c.name===previousSuggestion)c.name=item.name;c.stages=item.stages.slice();c.stage=item.stages[0];c.registryCategory=item.cat;
            const apply=(key,value)=>{if(!c[key]||c[key]===old[key]||(previousSuggestion&&key==='description'&&c[key]===schema.cheatHint)||(key==='limits'&&c[key]===previous?.limits)||(key==='trigger'&&c[key]===old.activation))c[key]=value||'';};
            apply('description',d.overview);apply('capabilities',d.capabilities);apply('activation',d.activation);apply('resources',d.resources);apply('sideEffects',d.risks);apply('unlocks',d.progression);apply('discoveryRisks',d.hooks);apply('limits',item.limits);apply('trigger',d.activation);
          }
          drawCheat(); // Rebuild editable controls so newly applied preset details appear immediately.
        };
        renderPresetDetails();
        const stages=h('input',{value:(c.stages||CHEAT_DEFAULT_STAGES).join(', '),placeholder:'Custom stages, separated by commas'});
        stages.onchange=()=>{c.stages=cheatStageList(stages.value);if(!c.stages.includes(c.stage))c.stage=c.stages[0];};
        const full=h('textarea',{style:'min-height:190px',placeholder:'UNRESTRICTED CUSTOM CHEAT CANON\nWrite as much detail as needed: origin, complete rules, abilities, edge cases, interactions, progression, costs, restrictions, examples, exceptions, hidden functions and narrative behaviour. This is preserved as long-form canon.'},c.full||'');
        full.oninput=()=>{c.full=full.value;};
        cheatBody.append(
          h('div',{class:'card',style:'padding:10px;margin-bottom:8px'},h('div',{class:'hdr-kicker'},'PRESET CHEAT / SYSTEM · OPTIONAL TEMPLATE'),h('label',{},'Choose a preset'),presetSelect,presetDetail),
          h('div',{class:'row'},inputField(c,'type','Cheat type / classification','System, bloodline trait, artifact, gift, custom ability…'),h('div',{},h('label',{},'Current development stage'),makeDropdownWithTextInput(c.stages||CHEAT_DEFAULT_STAGES,()=>c.stage,v=>c.stage=v,'Starting stage').element)),
          inputField(c,'name','Cheat name','Any name you choose'),inputField(c,'description','Core effect / what it does','Describe the advantage',true),
          h('div',{class:'hdr-kicker',style:'margin-top:10px'},'FUNCTIONAL DETAILS'),
          inputField(c,'capabilities','Capabilities and functions','What can it actually do? List active and passive functions.',true,100),inputField(c,'activation','Activation and operation','How is it activated, controlled, accessed or used?',true,90),inputField(c,'resources','Resources and usage costs','Energy, charges, materials, time, lifespan, maintenance…',true,80),inputField(c,'sideEffects','Side effects and drawbacks','Physical, mental, spiritual, social or technical consequences',true,80),inputField(c,'unlocks','Development and unlocks','What becomes available at each stage or milestone?',true,90),inputField(c,'discoveryRisks','Secrecy, detection and story consequences','Who can detect it? What happens if it is discovered?',true,80),
          inputField(c,'limits','Costs, limits and weaknesses','Optional; leave blank for genuinely unrestricted powers',true),inputField(c,'trigger','Growth and unlock conditions','Optional development rules',true),h('div',{},h('label',{},'Custom development stages'),stages),
          h('div',{class:'hdr-kicker',style:'margin-top:12px'},'FULL CUSTOM CANON — UNRESTRICTED FREEFORM EDITOR'),h('p',{class:'m',style:'font-size:11px'},'This preserves the classic unlimited-style freeform cheat editor. Write a few lines or a complete multi-section specification. The saved field supports long-form content; AI context windows still impose a practical per-prompt sending budget.'),full
        );
      };
      const drawSecret=()=>{
        secretBody.innerHTML='';if(!si.enabled)return;
        secretBody.append(
          inputField(si,'name','Inheritance / hidden legacy name','e.g. Legacy of the First Star'),inputField(si,'type','Inheritance type','Bloodline, clan legacy, ancestral memory, sealed inheritance…'),inputField(si,'source','Origin and source','Who created, left, bestowed or concealed it',true,90),inputField(si,'history','History and lineage','Historical background, previous holders, events and chronology',true,120),inputField(si,'nature','True nature','What it really is, including misunderstood or concealed aspects',true,100),inputField(si,'inheritedAssets','Inherited assets','Manuals, territory, treasures, titles, keys, contacts, debts…',true,90),inputField(si,'capabilities','Inherited capabilities','Abilities or privileges granted by the inheritance',true,100),inputField(si,'restrictions','Restrictions and obligations','Conditions, taboos, duties, costs, incompatibilities',true,90),inputField(si,'awakeningConditions','Awakening / claiming conditions','What must happen to reveal or claim it',true,90),inputField(si,'hiddenTruths','Hidden truths and unresolved mysteries','Secrets the protagonist may not know yet',true,100),inputField(si,'knownBy','Who knows about it','Unknown, family, factions, enemies…',true,64),inputField(si,'exposureRisk','Consequences if exposed','Political, social, supernatural or personal consequences',true,90),inputField(si,'full','Additional long-form inheritance canon','Add any further detail; preserve custom lore and rules',true,220)
        );
      };
      const cheatToggle=h('input',{type:'checkbox',style:'width:auto;min-height:0;margin:0'});cheatToggle.checked=!!c.enabled;cheatToggle.onchange=()=>{c.enabled=cheatToggle.checked;drawCheat();};
      const secretToggle=h('input',{type:'checkbox',style:'width:auto;min-height:0;margin:0'});secretToggle.checked=!!si.enabled;secretToggle.onchange=()=>{si.enabled=secretToggle.checked;drawSecret();};
      drawCheat();drawSecret();
      const cheatCard=h('section',{class:'card elev cheat-card'},h('div',{class:'hdr-kicker'},'SPECIAL CHEAT / UNIQUE ADVANTAGE'),h('p',{class:'m',style:'font-size:11px'},schema.cheatHint||'Optional. Define any special ability, system, gift, artifact or rule-bending power.'),h('label',{style:'display:inline-flex;align-items:center;gap:6px;color:var(--fg)'},cheatToggle,'Enable custom cheat / advantage'),cheatBody);
      const inheritanceCard=h('section',{class:'card elev inheritance-card'},h('div',{class:'hdr-kicker'},'SECRET INHERITANCE — SEPARATE SYSTEM'),h('p',{class:'m',style:'font-size:11px'},'Independent from the cheat above. Use this for a detailed bloodline, ancestry, hidden identity, family legacy, inherited estate, ancient lineage or concealed obligation. It does not have to grant powers.'),h('label',{style:'display:inline-flex;align-items:center;gap:6px;color:var(--fg)'},secretToggle,'Give the protagonist a secret inheritance'),secretBody);
      return h('div',{class:'creation-advantage-panels',style:'display:grid;gap:10px;margin-top:10px'},
        wrapCreationSection('special-cheat','Special Cheat / Unique Advantage',cheatCard,()=>c.enabled?(c.name||'Enabled · configure details'):'Disabled','✦',!!c.enabled),
        wrapCreationSection('secret-inheritance','Secret Inheritance',inheritanceCard,()=>si.enabled?(si.name||'Enabled · configure lineage'):'Disabled','♜',!!si.enabled)
      );
    }

    // Basic mode: universal settings plus the main genre-specific fields in one stack
    function renderConsolidatedCreationOptionsCard(draft, preset, presetSel, parts = false) {
      const pool = getPresetCreationPool(preset);
      const schema = getCreationSchema(preset);
      const L = schema.labels;
      const mk = (opts, key, fallback, ph) => makeDropdownWithTextInput(opts, () => draft[key] || fallback, (val) => { draft[key] = val; }, ph);
      const bodyCombo = mk(pool.bodies, 'body', pool.bodies[0], `Custom ${L.body.toLowerCase()}...`);
      const aptCombo = mk(pool.aptitudes, 'aptitude', pool.aptitudes[0], `Custom ${L.aptitude.toLowerCase()}...`);
      const techCombo = mk(pool.techniques, 'startingTechnique', pool.techniques[0], `Custom ${L.technique.toLowerCase()}...`);
      const profCombo = mk(pool.professions, 'profession', pool.professions[0], `Custom ${L.profession.toLowerCase()}...`);
      const archetypeOptions = getCanonicalArchetypeOptions(schema);
      const persCombo = mk(archetypeOptions, 'archetype', archetypeOptions[0] || 'Wanderer', 'Custom archetype...');
      const genre = h('div', { class: 'card elev genre-card', style: 'margin-bottom:10px' },
        h('div', { class: 'hdr-kicker', style: 'margin-bottom:6px' }, `${String(preset.genre || 'Genre').toUpperCase()} \u00b7 PROTAGONIST FIELDS`),
        h('div', { class: 'row' }, h('div', {}, h('label', {}, L.body), bodyCombo.element), h('div', {}, h('label', {}, L.aptitude), aptCombo.element)),
        h('div', { class: 'row' }, h('div', {}, h('label', {}, L.technique), techCombo.element), h('div', {}, h('label', {}, L.profession), profCombo.element)),
        parts ? null : h('div', {}, h('label', {}, 'Personality / Archetype'), persCombo.element),   // in parts mode the archetype lives in Origin & Path
        renderSchemaExtras(draft, preset, '03'), renderSchemaExtras(draft, preset, '05'), renderSchemaExtras(draft, preset, '06')
      );
      if (parts) return { universal: renderUniversalSettingsCard(draft, preset, presetSel, true, true), genre };
      return h('div', {}, renderUniversalSettingsCard(draft, preset, presetSel, true), genre);
    }

    //@include import/lore-import.js

    // builds the first state from the wizard draft and starts play
    async function launchCampaignFromDraft(draft, overridePreset = null, modeOverride = null) {
      if(app._campaignLaunchPending)return;
      app._campaignLaunchPending=true;
      try {
      const draftMode=app.setupMode==='advanced'?'custom':app.setupMode==='ai'?'ai_assisted':'guided';
      if(typeof persistCurrentCreationDraft==='function') await persistCurrentCreationDraft(draft,modeOverride||draftMode,true);
      const previousState = clone(app.state);
      const previousUndo = clone(app.undoStack || []);
      const candidate = buildCampaignCandidateFromDraft(
        draft, overridePreset || getWorld(app.state), modeOverride || app.setupMode, previousState.lorebook || []
      );
      const { preset, freshState, candidateEntities, beginPrompt } = candidate;

      // Preserve codex records and atomically replace campaign records + state
      // where IndexedDB is available. Other backends use snapshot/rollback.
      let previousRecords;
      try {
        const candidateRecords = {
          turns: [],
          ents: candidateEntities,
          codex: await all('codex')
        };
        previousRecords = await replaceCampaignRecords(candidateRecords, freshState);

        // The in-memory campaign and undo history move only after persistence.
        app.state = freshState;
        app.undoStack = [];
        await app.saveUndoHistory();
        app.applyAppearance();
        await app.save();
      } catch (err) {
        const rollbackErrors = [];
        if (previousRecords) {
          try { await restoreCampaignRecords(previousRecords); }
          catch (rollbackErr) { rollbackErrors.push(rollbackErr?.message || String(rollbackErr)); }
        }
        app.state = previousState;
        app.undoStack = previousUndo;
        try { await app.saveUndoHistory(); }
        catch (rollbackErr) { rollbackErrors.push(`undo history: ${rollbackErr?.message || rollbackErr}`); }
        try { app.applyAppearance(); }
        catch (rollbackErr) { rollbackErrors.push(`appearance: ${rollbackErr?.message || rollbackErr}`); }
        if (rollbackErrors.length) {
          throw new Error(`Campaign launch failed (${err?.message || err}); rollback was incomplete (${rollbackErrors.join('; ')}). Do not close this tab; export a recovery backup before continuing.`);
        }
        throw new Error(`Campaign launch failed; the previous campaign was restored. ${err?.message || err}`);
      }

      await app.play(beginPrompt);
      } finally {
        app._campaignLaunchPending=false;
      }
    }


    // The main preset a world config came from (a merged variant id is 'main__variant').
    function basePresetIdOf(world) {
      const id = world?.id || 'blank';
      return id.includes('__') ? id.split('__')[0] : id;
    }

    // Applies the chosen variant to the live world config so the wizard dropdowns,
    // origins, traits and stage ladder all reflect the selection (mirrors the
    // Genre Forge blend flow). Profile fields the user already typed are kept.
    function applyVariantToSetup(draft, variantId) {
      const S = app.state;
      const previousPreset = clone(S.worldConfig || PRESETS.blank);
      const basePreset = PRESETS[basePresetIdOf(S.worldConfig)] || PRESETS.blank;
      const merged = resolveVariantPreset(clone(basePreset), variantId);
      S.worldConfig = clone(merged);
      // Keep the same shared draft and explicitly reconcile only preset-bound
      // selections. Guided/Custom/AI are views over this one object.
      S._setupDraft = transitionCreationDraft(draft, previousPreset, merged, variantId);
      S._setupDraft.worldFoundationId = foundationIdForWorld(merged, S._setupDraft);
      S._keepDraft = null;
      app.applyAppearance();
    }

    // Mode changes only select a presentation adapter; they never recreate the draft.
    function setCreationMode(mode) {
      const allowed = ['basic', 'advanced', 'ai'];
      if (!allowed.includes(mode)) return;
      const S = app.state;
      const draft = ensureSetupDraft(S);
      S._setupDraft = normalizeCreationDraft(draft, getWorld(S));
      app.setupMode = mode;
      syncCreationDraftEnvelope(S, S._setupDraft, mode);
      app.paint();
    }

    // Apply only explicitly accepted AI world fields. Protagonist and other
    // manually entered draft fields are deliberately outside this allowlist.
    const CREATION_PROPOSAL_FIELDS = [
      ['name', 'World name'], ['genre', 'Genre'], ['description', 'World description'],
      ['defaultRules', 'World rules'], ['narrationDirective', 'Narration direction'],
      ['calendar', 'Calendar'], ['progression', 'Progression system'],
      ['attributes', 'Attributes'], ['resources', 'Resources'],
      ['factionRanks', 'Faction ranks'], ['origins', 'Starting origins']
    ];

    function applyCreationProposal() {
      const proposal = app._creationProposal;
      if (!proposal?.preset) return;
      const selected = proposal.selected || {};
      const draft = ensureSetupDraft(app.state);
      const mode = app.setupMode === 'advanced' ? 'custom' : app.setupMode === 'ai' ? 'ai_assisted' : 'guided';
      const currentEnvelope = syncCreationDraftEnvelope(app.state, draft, mode);
      const baseEnvelope = uweCreationClone(currentEnvelope);
      baseEnvelope.revision = Number.isInteger(proposal.baseRevision) ? proposal.baseRevision : currentEnvelope.revision;
      baseEnvelope.payload = uweCreationClone(proposal.baseDraftPayload || draft);
      const proposedPayload = uweCreationClone(baseEnvelope.payload);
      const draftFieldForWorldField = { name: 'worldName', genre: 'presetLabel', defaultRules: 'worldRules', description: 'worldPremise' };
      for (const [worldKey, draftKey] of Object.entries(draftFieldForWorldField)) {
        if (selected[worldKey]) proposedPayload[draftKey] = String(proposal.preset[worldKey] || '');
      }
      const draftProposal = createCreationDraftProposal(baseEnvelope, proposedPayload, { label: 'AI world blueprint' });
      const rebased = rebaseCreationDraftProposalOntoEnvelope(currentEnvelope, draftProposal);
      if (rebased.conflicts.length && !proposal.conflictReviewOpen) {
        proposal.draftProposal = draftProposal;
        proposal.rebasePreview = rebased;
        proposal.conflictChoices = Object.fromEntries(rebased.conflicts.map(item => [item.path, 'local']));
        proposal.conflictReviewOpen = true;
        app.paint();
        notify('Some AI fields changed while generation was running. Resolve each conflict before applying the proposal.', 'info');
        return;
      }
      const resolved = rebased.conflicts.length
        ? resolveCreationDraftProposalConflicts(rebased, proposal.conflictChoices || {})
        : { payload: rebased.payload, decisions: [] };
      const nextWorld = clone(getWorld(app.state));
      for (const [key] of CREATION_PROPOSAL_FIELDS) {
        if (!selected[key]) continue;
        const draftKey = draftFieldForWorldField[key];
        const conflict = draftKey && rebased.conflicts.find(item => item.path === draftKey);
        if (conflict && proposal.conflictChoices?.[draftKey] !== 'proposed') continue;
        nextWorld[key] = clone(proposal.preset[key]);
      }
      for (const key of Object.keys(draft)) delete draft[key];
      Object.assign(draft, resolved.payload);
      app.state.worldConfig = nextWorld;
      draft.presetId = nextWorld.id || draft.presetId;
      draft.variantId = 'Standard';
      app._creationProposal = null;
      app._creationReviewOpen = true;
      app.applyAppearance();
      persistCurrentCreationDraft(draft, mode, true).catch(error => {
        app.state._creationDraftAutosaveError = error?.message || String(error);
        updateCreationDraftAutosaveStatus('Save failed · use Save draft to retry');
        console.warn('[CreationDraft] AI proposal save failed:', error);
      });
      app.paint();
      notify('Accepted AI fields were applied. Local conflict choices and unrelated character details were preserved.', 'success');
    }

    function openCreationReview() {
      app._creationReviewOpen = true;
      app.paint();
    }

    function renderCreationReviewCard(draft, preset) {
      const card = h('section', { class: 'uw-card uw-creation-review', style: 'margin-top:12px' });
      card.append(
        h('div', { class: 'hdr-kicker' }, 'FINAL CAMPAIGN REVIEW'),
        h('h3', { style: 'margin:4px 0 6px' }, 'Review before launch'),
        h('p', { class: 'm', style: 'margin:0 0 10px' }, 'This preview is built from the shared creation draft. Reviewing it does not replace your active campaign.')
      );
      if (app._creationProposal?.preset) {
        const proposal = app._creationProposal;
        const proposalBox = h('div', { class: 'card', style: 'margin:10px 0;padding:12px;border:1px solid var(--accent)' });
        proposalBox.append(
          h('div', { class: 'hdr-kicker' }, 'AI WORLD PROPOSAL'),
          h('p', { class: 'm' }, 'Choose which generated world fields to accept. Unchecked fields and all manually entered protagonist details remain unchanged.')
        );
        for (const [key, label] of CREATION_PROPOSAL_FIELDS) {
          const value = proposal.preset[key];
          if (value === undefined || value === null) continue;
          const preview = typeof value === 'string' ? value : JSON.stringify(value, null, 2);
          const row = h('label', { style: 'display:flex;align-items:flex-start;gap:9px;padding:7px 0;border-top:1px solid var(--bd);cursor:pointer' });
          const check = h('input', { type: 'checkbox', style: 'width:auto;min-height:0;margin-top:3px' });
          check.checked = proposal.selected?.[key] !== false;
          check.onchange = () => { proposal.selected[key] = check.checked; };
          row.append(check, h('span', { style: 'min-width:0;flex:1' },
            h('strong', {}, label),
            h('span', { class: 'm', style: 'display:block;white-space:pre-wrap;overflow-wrap:anywhere;font-size:11px;max-height:110px;overflow:auto' }, preview.slice(0, 1800))
          ));
          proposalBox.append(row);
        }
        if (proposal.conflictReviewOpen && proposal.rebasePreview?.conflicts?.length) {
          proposalBox.append(
            h('div', { class: 'hdr-kicker', style: 'margin-top:14px' }, 'FIELD CONFLICT REVIEW'),
            h('p', { class: 'm' }, 'These fields were edited locally after the AI proposal began. Choose which value to keep for each field. The default is to keep your local edit.')
          );
          for (const conflict of proposal.rebasePreview.conflicts) {
            const choice = h('select', { 'aria-label': 'Resolve conflict for ' + conflict.path, onchange: event => { proposal.conflictChoices[conflict.path] = event.target.value; } },
              h('option', { value: 'local' }, 'Keep my current value'),
              h('option', { value: 'proposed' }, 'Use AI proposal'));
            choice.value = proposal.conflictChoices?.[conflict.path] || 'local';
            const previewValue = value => value === undefined ? '(removed)' : typeof value === 'string' ? value : JSON.stringify(value, null, 2);
            proposalBox.append(h('div', { class: 'card', style: 'padding:10px;margin-top:8px' },
              h('strong', {}, conflict.path),
              h('div', { class: 'm', style: 'white-space:pre-wrap;overflow-wrap:anywhere' }, 'Your value: ' + previewValue(conflict.local)),
              h('div', { class: 'm', style: 'white-space:pre-wrap;overflow-wrap:anywhere' }, 'AI value: ' + previewValue(conflict.proposed)),
              choice
            ));
          }
        }
        proposalBox.append(h('div', { class: 'uw-toolbar', style: 'margin-top:10px' },
          h('button', { class: 'btn sm', type: 'button', onclick: () => applyCreationProposal() }, proposal.conflictReviewOpen ? 'Apply reviewed proposal' : 'Accept selected fields'),
          h('button', { class: 'btn g sm', type: 'button', onclick: () => { app._creationProposal = null; app.paint(); } }, 'Reject proposal')
        ));
        card.append(proposalBox);
      }

      const validationIssues=typeof validateCreationDraft==='function'?validateCreationDraft(draft,preset):[];
      const blockingIssues=validationIssues.filter(issue=>issue.level==='error');
      const reviewWarnings=validationIssues.filter(issue=>issue.level!=='error');
      const validationBox=h('div',{class:'card uwe-launch-validation',style:'padding:12px;margin:10px 0'},
        h('div',{class:'hdr-kicker'},'LAUNCH PREFLIGHT'),
        h('strong',{},blockingIssues.length?`${blockingIssues.length} blocking issue(s) need attention`:reviewWarnings.length?`No blockers · ${reviewWarnings.length} review note(s)`:'No blocking issues detected'),
        blockingIssues.length?h('div',{},h('div',{class:'hdr-kicker',style:'margin-top:8px;color:var(--danger)'},'BLOCKING ERRORS'),...blockingIssues.map(issue=>h('div',{class:'m',style:'padding:5px 0;border-top:1px solid var(--bd);color:var(--danger)'},issue.message))):null,
        reviewWarnings.length?h('div',{},h('div',{class:'hdr-kicker',style:'margin-top:8px'},'WARNINGS & COMPATIBILITY NOTES'),...reviewWarnings.map(issue=>h('div',{class:'m',style:'padding:5px 0;border-top:1px solid var(--bd)'},issue.message))):null,
        !blockingIssues.length&&!reviewWarnings.length?h('p',{class:'m',style:'margin:6px 0 0'},'Creation fields, starting references and world composition passed the current launch checks.'):null
      );
      card.append(validationBox);
      if(blockingIssues.length){
        card.append(h('p',{class:'m',style:'color:var(--danger)'},'Resolve the blocking items above before confirming launch. Your active campaign remains unchanged.'));
        return card;
      }
      let candidate;
      try {
        candidate = buildCampaignCandidateFromDraft(draft, preset, app.setupMode, app.state.lorebook || []);
      } catch (err) {
        card.append(h('p', { class: 'm', style: 'color:var(--danger)' }, `Review cannot be completed: ${err?.message || err}`));
        return card;
      }
      const state = candidate.freshState;
      const stage = state.worldConfig?.progression?.stages?.[state.char?.stage || 0]?.name || state.worldConfig?.progression?.stages?.[0]?.name || 'Starting stage';
      const rows = [
        ['World', state.worldConfig?.name || 'Unnamed world'],
        ['Genre / variant', `${state.worldConfig?.genre || 'Unspecified'} · ${draft.variantId || 'Standard'}`],
        ['Protagonist', `${state.char?.name || 'Nameless'} · age ${state.char?.age0 || draft.age} · ${state.char?.gender || 'Unspecified'}`],
        ['Origin & path', `${state.char?.origin || 'Newcomer'} · ${state.char?.persona?.archetype || 'Unspecified'}`],
        ['Profession', state.char?.persona?.profession || 'Wanderer'],
        ['Starting location', `${draft.place || draft.region || 'Unspecified'} · ${draft.region || 'Unspecified region'}`],
        ['Faction', `${state.options?.faction || 'Unaffiliated'} · ${state.options?.factionRank || 'Outsider'}`],
        ['Progression', `${state.worldConfig?.progression?.name || 'Progression'} · ${stage}`],
        ['World rules', String(state.worldRules || 'Preset defaults').slice(0, 500)],
        ['Starting party', [...(state.party?.playerCharacters||[]),...(state.party?.companions||[])].map(member=>member.identity?.name||member.name||member.id).filter(Boolean).join(' · ')||'Protagonist only'],
        ['Affiliations', (state.char?.characterProfile?.affiliations||[]).map(item=>[item.name,item.role].filter(Boolean).join(' · ')).join(' | ')||'None selected'],
        ['Initial relationships', (state.char?.characterProfile?.relationships||[]).map(item=>[item.name||item.targetCharacterId,item.type].filter(Boolean).join(' · ')).join(' | ')||'None selected'],
        ['Special advantages', (state.char?.characterProfile?.specialAdvantages||[]).map(item=>[item.name,item.startingStage].filter(Boolean).join(' · ')).join(' | ')||'No structured advantages'],
        ['Legacy special ability', state.char?.cheat?.enabled?(state.char.cheat.name||state.char.cheat.type||'Enabled'):'None'],
        ['Secret inheritance', state.char?.secretInheritance?.enabled?(state.char.secretInheritance.name||state.char.secretInheritance.type||'Enabled'):'None'],
        ['Starting resources', (state.char?.characterProfile?.resources?.entries||[]).map(item=>[item.name,item.amount?'amount '+item.amount:'',item.quantity!==undefined?'qty '+item.quantity:''].filter(Boolean).join(' · ')).join(' | ')||'No structured resources'],
        ['Starting assets & equipment', [...(state.economy?.assets||[]).map(item=>item.name),...(state.inventory?.items||[]).map(item=>item.name)].filter(Boolean).join(' · ')||'None recorded'],
        ['Starting item & technique', [draft.startingItem,draft.startingTechnique].filter(Boolean).join(' · ')||'None selected'],
        ['Opening scenario & event', [state.worldComposition?.startingScenario,state.worldComposition?.openingEvent].filter(Boolean).join(' · ')||'Unspecified'],
        ['Narrative preferences', (()=>{const p=state.worldComposition?.narrativePreferences||{};return [p.perspective,p.tense,p.viewpoint,p.dialogueStyle,'agency: '+(p.playerAgency||'strict')].filter(Boolean).join(' · ');})()],
        ['Opening notes', String(draft.openingNotes || 'No additional opening notes').slice(0, 500)]
      ];
      const summary = h('div', { class: 'uw-grid', style: 'grid-template-columns:repeat(auto-fit,minmax(min(100%,240px),1fr));gap:8px' });
      for (const [label, value] of rows) summary.append(h('div', { class: 'card', style: 'padding:10px;min-width:0' },
        h('div', { class: 'hdr-kicker' }, label), h('div', { style: 'white-space:pre-wrap;overflow-wrap:anywhere;font-size:13px' }, value)
      ));
      card.append(summary,
        h('div', { class: 'uw-actionbar' }, h('button', { class: 'btn', type: 'button', style: 'width:100%', disabled:!!app._campaignLaunchPending, onclick: async event => {
          const button=event.currentTarget;button.disabled=true;const label=button.textContent;button.textContent='Validating & Starting…';
          try{await launchCampaignFromDraft(draft,preset);}
          catch(error){notify(error?.message||String(error),'error');}
          finally{if(button.isConnected){button.disabled=false;button.textContent=label;}}
        } }, 'Confirm & Start Campaign'))
      );
      return card;
    }

    function renderCharacterArchitectureControls(draft, stageScope = null) {
      // Per-draft catalogue overlays: custom entries must never mutate global registries
      // or leak from one unsaved draft into another campaign/session.
      const characterLibraries = {
        archetypes: { ...UWE_CHARACTER_ARCHETYPE_LIBRARY }, professions: { ...UWE_PROFESSION_LIBRARY },
        backgrounds: { ...UWE_BACKGROUND_LIBRARY }, personalityTraits: { ...UWE_PERSONALITY_TRAIT_LIBRARY },
        motivations: { ...UWE_MOTIVATION_LIBRARY }, skills: { ...UWE_SKILL_LIBRARY }, potential: { ...UWE_POTENTIAL_LIBRARY }
      };
      const archetypeLibrary = characterLibraries.archetypes;
      const professionLibrary = characterLibraries.professions;
      const backgroundLibrary = characterLibraries.backgrounds;
      const personalityTraitLibrary = characterLibraries.personalityTraits;
      const motivationLibrary = characterLibraries.motivations;
      const skillLibrary = characterLibraries.skills;
      const potentialLibrary = characterLibraries.potential;
      draft.characterArchetypes = Array.isArray(draft.characterArchetypes) ? draft.characterArchetypes : (draft.archetype ? [String(draft.archetype).toLowerCase().replace(/[^a-z0-9]+/g,'_')] : []);
      draft.characterProfessions = Array.isArray(draft.characterProfessions) ? draft.characterProfessions : (draft.profession ? [{id:'legacy_custom_profession',name:draft.profession,status:'current'}] : []);
      draft.companions = Array.isArray(draft.companions) ? draft.companions : [];
      draft.additionalPlayerCharacters = Array.isArray(draft.additionalPlayerCharacters) ? draft.additionalPlayerCharacters : [];
      draft.customCharacterCatalogues = draft.customCharacterCatalogues && typeof draft.customCharacterCatalogues === 'object' ? draft.customCharacterCatalogues : {};
      for (const [type,registry] of [['archetypes',archetypeLibrary],['professions',professionLibrary],['backgrounds',backgroundLibrary],['personalityTraits',personalityTraitLibrary],['motivations',motivationLibrary],['skills',skillLibrary],['potential',potentialLibrary]]) {
        const saved=draft.customCharacterCatalogues[type];
        if(saved&&typeof saved==='object') for(const [id,item] of Object.entries(saved)) if(item&&typeof item==='object'&&item.id===id&&item.name) registry[id]={...item};
      }
      draft.partyConfiguration ||= 'single';
      const selectedArch = draft.characterArchetypes;
      const selectedProf = draft.characterProfessions;
      const partyConfiguration = UWE_PARTY_CONFIGURATIONS[draft.partyConfiguration] || UWE_PARTY_CONFIGURATIONS.single;
      const companionsEnabled = !!partyConfiguration.companions;
      const multiplePlayersEnabled = partyConfiguration.playerCharacters > 1;
      if (!companionsEnabled && draft.characterEditorTab === 'companions') draft.characterEditorTab = 'protagonist';
      if (!multiplePlayersEnabled && draft.characterEditorTab === 'player2') draft.characterEditorTab = 'protagonist';
      const activeTab = ['protagonist','player2','companions'].includes(draft.characterEditorTab) ? draft.characterEditorTab : 'protagonist';
      const selectedArchNames = selectedArch.map(id=>archetypeLibrary[id]?.name||id);
      const selectedProfNames = selectedProf.map(p=>typeof p==='string'?(professionLibrary[p]?.name||p):(p.name||professionLibrary[p.id]?.name||p.id));
      selectedProf.forEach((p,i)=>{if(typeof p==='string')selectedProf[i]={id:p,name:professionLibrary[p]?.name||p,status:'current',specialization:''};});
      const toggleArch = id => {
        const i=selectedArch.indexOf(id); if(i>=0) selectedArch.splice(i,1); else selectedArch.push(id);
        draft.archetype=selectedArch.length?(archetypeLibrary[selectedArch[0]]?.name||selectedArch[0]):'';
        app.paint();
      };
      const toggleProf = id => {
        const i=selectedProf.findIndex(p=>(typeof p==='string'?p:p.id)===id);
        if(i>=0) selectedProf.splice(i,1); else selectedProf.push({id,name:professionLibrary[id]?.name||id,status:'current',specialization:''});
        draft.profession=selectedProf[0]?(typeof selectedProf[0]==='string'?selectedProf[0]:selectedProf[0].name):'';
        app.paint();
      };
      const renderLibrary=(registry,selected,groups,onToggle,kind)=>{
        const search=String(draft[`character${kind}Search`]||'').trim().toLowerCase();
        const category=draft[`character${kind}Category`]||'all';
        const sort=draft[`character${kind}Sort`]||'name';
        let visible=Object.values(registry).filter(item=>(category==='all'||item.category===category)&&(!search||`${item.name} ${item.description} ${item.category}`.toLowerCase().includes(search)));
        visible.sort((a,b)=>sort==='category'?(String(groups[a.category]||a.category).localeCompare(String(groups[b.category]||b.category))||a.name.localeCompare(b.name)):a.name.localeCompare(b.name));
        const tools=h('div',{class:'uwe-character-library-tools'},
          h('input',{type:'search',value:draft[`character${kind}Search`]||'',placeholder:`Search ${kind.toLowerCase()}…`,'data-qol-input':`character${kind}Search`,oninput:e=>updateCatalogueSearch(draft,`character${kind}Search`,e)}),
          h('select',{value:category,onchange:e=>{draft[`character${kind}Category`]=e.target.value;app.paint();}},h('option',{value:'all'},'All categories'),...Object.entries(groups).map(([id,label])=>h('option',{value:id},label))),
          h('select',{value:sort,onchange:e=>{draft[`character${kind}Sort`]=e.target.value;app.paint();}},h('option',{value:'name'},'Sort: A–Z'),h('option',{value:'category'},'Sort: Category'))
        );
        const grouped={}; for(const item of visible)(grouped[item.category]||= []).push(item);
        const cards=h('div',{class:'uwe-character-library'},...Object.entries(grouped).map(([key,items])=>h('details',{class:'uwe-character-category',open:!!search||items.some(x=>selected.includes(x.id))},h('summary',{},`${groups[key]||key} · ${items.length}`),h('div',{class:'uwe-character-card-grid'},...items.map(item=>{
          const active=selected.includes(item.id);return h('button',{type:'button',class:'uwe-character-option'+(active?' active':''),'aria-pressed':active?'true':'false',onclick:()=>onToggle(item.id)},h('strong',{},item.name),h('small',{},item.description),Array.isArray(item.specializations)&&item.specializations.length?h('small',{class:'uwe-character-specializations'},`Specializations · ${item.specializations.join(' · ')}`):null,h('span',{class:'uwe-character-option-state'},active?'Selected · Remove':'＋ Add'));
        })))));
        const selectedNames=selected.map(id=>registry[id]?.name||id);
        const selectedBox=h('div',{class:'uwe-character-selected'},h('strong',{},`Selected (${selected.length})`),selected.length?h('div',{class:'uwe-character-chips'},...selected.map(id=>h('button',{type:'button',class:'uwe-character-chip',title:`Remove ${registry[id]?.name||id}`,onclick:()=>onToggle(id)},`${registry[id]?.name||id} ×`))):h('p',{class:'m'},`No ${kind.toLowerCase()} selected yet.`));
        return h('div',{},tools,selectedBox,visible.length?cards:h('div',{class:'uwe-character-empty'},'No matching entries. Try another search or category.'));
      };
      const addCustom=(kind)=>{
        const isArch=kind==='archetype'; const field=isArch?'customArchetypeName':'customProfessionName'; const name=String(draft[field]||'').trim(); if(!name)return;
        const id='custom_'+name.toLowerCase().replace(/[^a-z0-9]+/g,'_').slice(0,40);
        if(isArch){const item={id,name,category:'custom',description:'User-defined character archetype.',compatibleWorlds:'*'};archetypeLibrary[id]=item;(draft.customCharacterCatalogues.archetypes||={})[id]=item;if(!selectedArch.includes(id))selectedArch.push(id);draft.archetype=name;}
        else{const item={id,name,category:'custom',description:'User-defined occupation.'};professionLibrary[id]=item;(draft.customCharacterCatalogues.professions||={})[id]=item;if(!selectedProf.some(x=>(typeof x==='string'?x:x.id)===id))selectedProf.push({id,name,status:'current'});draft.profession=selectedProf[0]?.name||name;}
        draft[field]='';app.paint();
      };
      const archPanel=h('section',{class:'card uwe-character-builder-panel'},h('div',{class:'hdr-kicker'},'4B · ARCHETYPES'),h('h3',{},'Narrative role and character concept'),h('p',{class:'m'},'Archetypes describe the role or fantasy of the character. They do not lock professions, skills or progression.'),renderLibrary(archetypeLibrary,selectedArch,UWE_ARCHETYPE_CATEGORIES,toggleArch,'Archetype'),h('div',{class:'row uwe-character-custom-row'},h('input',{value:draft.customArchetypeName||'',placeholder:'Add a custom archetype…',oninput:e=>{draft.customArchetypeName=e.target.value;}}),h('button',{type:'button',class:'btn sm',onclick:()=>addCustom('archetype')},'Add custom')));
      const professionStatusRows=selectedProf.map((p,i)=>{
        const id=typeof p==='string'?p:p.id;
        const status=typeof p==='string'?'current':p.status||'current';
        const specialization=typeof p==='string'?'':p.specialization||'';
        const guidance=specialization?getProfessionSpecializationGuidance(id,specialization,draft):null;
        return h('label',{class:'uwe-character-status-row'},professionLibrary[id]?.name||p.name||id,
          h('select',{value:status,onchange:e=>{if(typeof selectedProf[i]==='string')selectedProf[i]={id,name:professionLibrary[id]?.name||id,status:e.target.value,specialization:''};else selectedProf[i].status=e.target.value;app.paint();}},h('option',{value:'current'},'Current'),h('option',{value:'former'},'Former'),h('option',{value:'aspirational'},'Aspirational')),
          Array.isArray(professionLibrary[id]?.specializations)&&professionLibrary[id].specializations.length?h('select',{value:specialization,onchange:e=>{if(typeof selectedProf[i]==='string')selectedProf[i]={id,name:professionLibrary[id]?.name||id,status,specialization:e.target.value};else selectedProf[i].specialization=e.target.value;app.paint();}},h('option',{value:''},'General practice'),...professionLibrary[id].specializations.map(value=>h('option',{value},value))):null,
          guidance?h('small',{class:'uwe-specialization-guidance'},`${guidance.status} · ${guidance.message}`):null);
      });
      const profPanel=h('section',{class:'card uwe-character-builder-panel'},h('div',{class:'hdr-kicker'},'4C · PROFESSIONS'),h('h3',{},'Occupation and expertise'),h('p',{class:'m'},'Professions describe what the character does or has done. Multiple current, former and aspirational professions are supported. Specialization guidance reflects legacy foundation usage, but unusual cross-world choices remain available.'),renderLibrary(professionLibrary,selectedProf.map(p=>typeof p==='string'?p:p.id),UWE_PROFESSION_CATEGORIES,toggleProf,'Profession'),h('div',{class:'uwe-character-profession-status'},...professionStatusRows),h('div',{class:'row uwe-character-custom-row'},h('input',{value:draft.customProfessionName||'',placeholder:'Add a custom profession…',oninput:e=>{draft.customProfessionName=e.target.value;}}),h('button',{type:'button',class:'btn sm',onclick:()=>addCustom('profession')},'Add custom')));
      // Phase 04D-04F: identity, background/upbringing and personality/motivation.
      // All catalogues share the system-wide search/category/sort/selection pattern.
      const renderMultiCatalogue=(registry,selected,categoryMap,key,label,onToggle)=>{
        const search=String(draft[`${key}Search`]||'').trim().toLowerCase();
        const category=draft[`${key}Category`]||'all';
        const sort=draft[`${key}Sort`]||'name';
        const visible=Object.values(registry).filter(item=>(category==='all'||item.category===category)&&(!search||`${item.name} ${item.description||''} ${item.category}`.toLowerCase().includes(search))).sort((a,b)=>sort==='category'?(String(categoryMap[a.category]||a.category).localeCompare(String(categoryMap[b.category]||b.category))||a.name.localeCompare(b.name)):a.name.localeCompare(b.name));
        const grouped={};for(const item of visible)(grouped[item.category]||=[]).push(item);
        const tools=h('div',{class:'uwe-character-library-tools'},
          h('input',{type:'search',value:draft[`${key}Search`]||'',placeholder:`Search ${label.toLowerCase()}…`,'data-qol-input':`${key}Search`,oninput:e=>updateCatalogueSearch(draft,`${key}Search`,e)}),
          h('select',{value:category,onchange:e=>{draft[`${key}Category`]=e.target.value;app.paint();}},h('option',{value:'all'},'All categories'),...Object.entries(categoryMap).map(([id,name])=>h('option',{value:id},name))),
          h('select',{value:sort,onchange:e=>{draft[`${key}Sort`]=e.target.value;app.paint();}},h('option',{value:'name'},'Sort: A–Z'),h('option',{value:'category'},'Sort: Category'))
        );
        const categoryCards=Object.entries(grouped).map(([cat,items])=>{
          const itemCards=items.map(item=>{
            const active=selected.includes(item.id);
            return h('button',{type:'button',class:'uwe-character-option'+(active?' active':''),'aria-pressed':active?'true':'false',onclick:()=>onToggle(item.id)},h('strong',{},item.name),h('small',{},item.description||''),h('span',{class:'uwe-character-option-state'},active?'Selected · Remove':'＋ Add'));
          });
          return h('details',{class:'uwe-character-category',open:!!search||items.some(item=>selected.includes(item.id))},h('summary',{},`${categoryMap[cat]||cat} · ${items.length}`),h('div',{class:'uwe-character-card-grid'},...itemCards));
        });
        const cards=visible.length?h('div',{class:'uwe-character-library'},...categoryCards):h('div',{class:'uwe-character-empty'},`No matching ${label.toLowerCase()}. Try another search or category.`);
        const chips=selected.length?h('div',{class:'uwe-character-chips'},...selected.map(id=>h('button',{type:'button',class:'uwe-character-chip',onclick:()=>onToggle(id)},`${registry[id]?.name||id} ×`))):h('p',{class:'m'},`No ${label.toLowerCase()} selected.`);
        return h('div',{},tools,h('div',{class:'uwe-character-selected'},h('strong',{},`Selected (${selected.length})`),chips),cards);
      };
      draft.backgroundEntries=Array.isArray(draft.backgroundEntries)?draft.backgroundEntries:[];
      draft.characterPersonality=draft.characterPersonality&&typeof draft.characterPersonality==='object'?draft.characterPersonality:{};
      draft.characterPersonality.traits=Array.isArray(draft.characterPersonality.traits)?draft.characterPersonality.traits:[];
      draft.characterMotivations=Array.isArray(draft.characterMotivations)?draft.characterMotivations:[];
      const toggleBackground=id=>{const i=draft.backgroundEntries.indexOf(id);if(i>=0)draft.backgroundEntries.splice(i,1);else draft.backgroundEntries.push(id);app.paint();};
      const toggleTrait=id=>{const i=draft.characterPersonality.traits.indexOf(id);if(i>=0)draft.characterPersonality.traits.splice(i,1);else draft.characterPersonality.traits.push(id);app.paint();};
      const toggleMotivation=id=>{const i=draft.characterMotivations.indexOf(id);if(i>=0)draft.characterMotivations.splice(i,1);else draft.characterMotivations.push(id);app.paint();};
      // Shared identity controls are module-scoped and reused by the legacy wizard.
      const systemGenderOptions = getSystemGenderOptions(app.state);
      const speciesGroups={Humanoid:'Humanoid','Non-corporeal & Supernatural':'Non-corporeal & Supernatural','Artificial & Constructed':'Artificial & Constructed',Other:'Other',Custom:'Custom'};
      const speciesPanel=h('section',{class:'card uwe-character-builder-panel'},h('div',{class:'hdr-kicker'},'4D · IDENTITY, SPECIES & LINEAGE'),h('h3',{},'Who is this character?'),h('p',{class:'m'},'Gender and species use consistent dropdowns throughout UWE. Species details appear directly below the selector; lineage remains a separate field.'),
        h('div',{class:'uwe-companion-fields'},
          h('label',{},'Species',makeSpeciesSelect(draft.species,value=>{draft.species=value;app.paint();})),
          h('label',{},'Gender',makeGenderSelect(draft.gender,value=>{draft.gender=value;app.paint();}))
        ),
        speciesDetailsCard(draft.species),
        h('details',{class:'uw-sec'},h('summary',{},'Custom species name'),h('div',{class:'row uwe-character-custom-row'},h('input',{value:draft.customSpeciesName||'',placeholder:'Enter a species not in the list…',oninput:e=>{draft.customSpeciesName=e.target.value;}}),h('button',{type:'button',class:'btn sm',onclick:()=>{const value=String(draft.customSpeciesName||'').trim();if(value){draft.species=value;draft.customSpeciesName='';app.paint();}}},'Use custom species'))),
        h('div',{class:'uwe-companion-fields'},...[["lineage","Lineage / subspecies","Clan, bloodline, strain or subspecies"],["nationality","Nationality / people","Nation, citizenship or people"],["civilization","Civilization / culture","Cultural or civilizational identity"],["birthplace","Birthplace","Place of birth"],["residence","Current residence","Where the character lives"],["socialStatus","Social status","Class, rank or social standing"],["legalIdentity","Legal identity","Titles, papers or recognized identity"]].map(([key,label,placeholder])=>h('label',{},label,h('input',{value:draft[key]||'',placeholder,oninput:e=>{draft[key]=e.target.value;}}))))
      );
      const backgroundGroups={'Family & social':'Family & social','Education & work':'Education & work','Service & conflict':'Service & conflict','Belief & culture':'Belief & culture','Place & circumstance':'Place & circumstance',Economic:'Economic',Unusual:'Unusual',Custom:'Custom'};
      const backgroundPanel=h('section',{class:'card uwe-character-builder-panel'},h('div',{class:'hdr-kicker'},'4E · BACKGROUND & UPBRINGING'),h('h3',{},'Life before the campaign'),h('p',{class:'m'},'Choose multiple formative circumstances. They are descriptive history, not mandatory character classes or mechanical restrictions.'),
        renderMultiCatalogue(backgroundLibrary,draft.backgroundEntries,backgroundGroups,'background','Backgrounds',toggleBackground),
        h('div',{class:'row uwe-character-custom-row'},h('input',{value:draft.customBackgroundName||'',placeholder:'Add a custom background…',oninput:e=>{draft.customBackgroundName=e.target.value;}}),h('button',{type:'button',class:'btn sm',onclick:()=>{const name=String(draft.customBackgroundName||'').trim().slice(0,120);if(name){const base='custom_'+name.toLowerCase().replace(/[^a-z0-9]+/g,'_').replace(/^_+|_+$/g,'').slice(0,36);if(!base||base==='custom_'){notify('Enter a valid background name.','error');return;}let id=base,n=2;while(backgroundLibrary[id]&&backgroundLibrary[id].name.toLowerCase()!==name.toLowerCase())id=`${base.slice(0,36)}_${n++}`;const item={id,name,category:'Custom',description:'User-defined formative background.'};backgroundLibrary[id]=item;(draft.customCharacterCatalogues.backgrounds||={})[id]=item;if(!draft.backgroundEntries.includes(id))draft.backgroundEntries.push(id);draft.customBackgroundName='';app.paint();}}},'Add custom')),
        h('label',{},'Background notes',h('textarea',{rows:'3',value:draft.backgroundNotes||'',placeholder:'Family history, formative events, education, hardships, achievements…',oninput:e=>{draft.backgroundNotes=e.target.value;}})),
        h('details',{class:'uw-sec uwe-background-details'},h('summary',{},'Detailed personal history · Optional'),h('p',{class:'m'},'Add only the details that matter. Lists use one entry per line; leave unknown or irrelevant fields empty.'),h('div',{class:'uwe-companion-fields'},...UWE_BACKGROUND_PROFILE_FIELDS.map(field=>h('label',{},field.label,h('small',{class:'m'},field.description),field.kind==='list'?h('textarea',{rows:'2',value:draft.characterBackgroundDetails?.[field.id]||'',placeholder:'One item per line',oninput:e=>{draft.characterBackgroundDetails||={};draft.characterBackgroundDetails[field.id]=e.target.value;}}):h('textarea',{rows:'2',value:draft.characterBackgroundDetails?.[field.id]||'',placeholder:'Optional details…',oninput:e=>{draft.characterBackgroundDetails||={};draft.characterBackgroundDetails[field.id]=e.target.value;}}))))),
        h('h4',{},'Upbringing'),h('p',{class:'m'},'Who or what raised the character? This is separate from broader background circumstances.'),
        h('div',{class:'uwe-character-library-tools'},h('input',{type:'search',value:draft.upbringingSearch||'',placeholder:'Search upbringing…','data-qol-input':'upbringingSearch',oninput:e=>updateCatalogueSearch(draft,'upbringingSearch',e)}),h('select',{value:draft.upbringingCategory||'all',onchange:e=>{draft.upbringingCategory=e.target.value;app.paint();}},h('option',{value:'all'},'All categories'),...['Family','Institution','Independent','Unusual','Custom'].map(x=>h('option',{value:x},x))),h('select',{value:draft.upbringingSort||'name',onchange:e=>{draft.upbringingSort=e.target.value;app.paint();}},h('option',{value:'name'},'Sort: A–Z'),h('option',{value:'category'},'Sort: Category'))),
        (()=>{const options=Object.values(UWE_UPBRINGING_LIBRARY).filter(x=>(draft.upbringingCategory||'all')==='all'||x.category===draft.upbringingCategory).filter(x=>!String(draft.upbringingSearch||'').trim()||`${x.name} ${x.category}`.toLowerCase().includes(String(draft.upbringingSearch).toLowerCase())).sort((a,b)=>(draft.upbringingSort==='category'?a.category.localeCompare(b.category)||a.name.localeCompare(b.name):a.name.localeCompare(b.name)));return options.length?h('div',{class:'uwe-character-card-grid'},...options.map(item=>h('button',{type:'button',class:'uwe-character-option'+(draft.upbringing===item.id?' active':''),onclick:()=>{draft.upbringing=item.id;app.paint();}},h('strong',{},item.name),h('small',{},item.category),h('span',{class:'uwe-character-option-state'},draft.upbringing===item.id?'Selected':'＋ Select')))):h('div',{class:'uwe-character-empty'},'No matching upbringing options. Try another search or category.');})(),
        h('div',{class:'uwe-character-selected'},h('strong',{},`Selected upbringing: ${UWE_UPBRINGING_LIBRARY[draft.upbringing]?.name||draft.upbringing||'Not specified'}`),h('button',{type:'button',class:'btn sm',onclick:()=>{draft.upbringing='';app.paint();}},'Clear')),
        h('label',{},'Upbringing details',h('textarea',{rows:'2',value:draft.upbringingDetails||'',placeholder:'Describe important people, places and circumstances…',oninput:e=>{draft.upbringingDetails=e.target.value;}})),
        h('label',{},'Custom upbringing',h('input',{value:draft.customUpbringing||'',placeholder:'Optional custom upbringing',oninput:e=>{draft.customUpbringing=e.target.value;}}),h('button',{type:'button',class:'btn sm',onclick:()=>{if(String(draft.customUpbringing||'').trim()){draft.upbringing=draft.customUpbringing.trim();draft.customUpbringing='';app.paint();}}},'Use custom'))
      );
      const creationBackgroundProposal=app._phaseEBackgroundProposal?.key==='creation-protagonist'?app._phaseEBackgroundProposal.proposal:null;
      const openRuleBackgroundPreview=()=>{app._phaseEBackgroundProposal={key:'creation-protagonist',proposal:buildUweBackgroundProposalFromRules(buildUweProfileFromCreationDraft(draft))};app.paint();};
      const openAIBackgroundProposal=async()=>{try{notify('Generating a character background proposal…','info');const proposal=await requestUweBackgroundProposal(buildUweProfileFromCreationDraft(draft),{foundation:draft.worldFoundationId,premise:draft.worldPremise,direction:'Build a distinctive but internally consistent personal history. Respect all supplied facts.'});app._phaseEBackgroundProposal={key:'creation-protagonist',proposal};app.paint();notify('Background proposal ready. Review each field before accepting.','success');}catch(error){notify(error?.message||'Background generation failed.','error');}};
      const creationBackgroundTools=h('div',{class:'uwe-background-tools'},h('div',{class:'uw-toolbar'},h('button',{type:'button',class:'btn sm g',onclick:openRuleBackgroundPreview},'Preview background consequences'),h('button',{type:'button',class:'btn sm',onclick:openAIBackgroundProposal},'Generate AI background')),creationBackgroundProposal?renderUweBackgroundProposalPanel(creationBackgroundProposal,()=>{applyUweBackgroundProposalToDraft(draft,creationBackgroundProposal);app._phaseEBackgroundProposal=null;app.paint();notify('Selected background details and consequences were added. Review them before launch.','success');},()=>{app._phaseEBackgroundProposal=null;app.paint();},async(field,value)=>requestUweBackgroundFieldProposal(buildUweProfileFromCreationDraft(draft),field,value,{direction:'Stay consistent with the world and existing character history.'})):null);
      const creationIdentityProfile=buildUweProfileFromCreationDraft(draft);
      backgroundPanel.append(renderUweStructuredIdentityEditor(creationIdentityProfile,profile=>syncUweStructuredIdentityToDraft(draft,profile)),creationBackgroundTools);
      const personalityGroups={Cognitive:'Cognitive',Temperament:'Temperament',Social:'Social',Conduct:'Conduct',Expression:'Expression',Custom:'Custom'};
      const dimensionFields=Object.entries(UWE_PERSONALITY_DIMENSIONS).map(([id,values])=>h('label',{},id.replace(/[A-Z]/g,m=>' '+m).replace(/^./,m=>m.toUpperCase()),h('select',{value:draft.characterPersonality.dimensions?.[id]||'Balanced',onchange:e=>{draft.characterPersonality.dimensions||={};draft.characterPersonality.dimensions[id]=e.target.value;}},...values.map(value=>h('option',{value},value)))));
      const personalityPanel=h('section',{class:'card uwe-character-builder-panel'},h('div',{class:'hdr-kicker'},'4F · PERSONALITY & MOTIVATIONS'),h('h3',{},'How does this character think and act?'),h('p',{class:'m'},'Personality describes behavioural tendencies, not commands. Conflicting traits and motivations are allowed; the simulation should interpret them in context.'),
        h('div',{class:'uwe-companion-fields'},...dimensionFields),
        renderMultiCatalogue(personalityTraitLibrary,draft.characterPersonality.traits,personalityGroups,'personalityTrait','Personality traits',toggleTrait),
        h('div',{class:'row uwe-character-custom-row'},h('input',{value:draft.customPersonalityTrait||'',placeholder:'Add a custom personality trait…',oninput:e=>{draft.customPersonalityTrait=e.target.value;}}),h('button',{type:'button',class:'btn sm',onclick:()=>{const name=String(draft.customPersonalityTrait||'').trim();if(name){const id='custom_'+name.toLowerCase().replace(/[^a-z0-9]+/g,'_').slice(0,36);const item={id,name,category:'Custom',description:'User-defined personality trait.'};personalityTraitLibrary[id]=item;(draft.customCharacterCatalogues.personalityTraits||={})[id]=item;if(!draft.characterPersonality.traits.includes(id))draft.characterPersonality.traits.push(id);draft.customPersonalityTrait='';app.paint();}}},'Add custom')),
        h('div',{class:'uwe-companion-fields'},...['strengths','weaknesses','fears','habits','beliefs'].map(key=>h('label',{},key[0].toUpperCase()+key.slice(1),h('input',{value:(draft.characterPersonality[key]||[]).join(', '),placeholder:`Comma-separated ${key}`,onchange:e=>{draft.characterPersonality[key]=e.target.value.split(',').map(x=>x.trim()).filter(Boolean);}})))),
        h('h4',{},'Motivations'),h('p',{class:'m'},'Motivations are personal drives and can differ from campaign objectives. Select several if they compete or conflict.'),
        renderMultiCatalogue(motivationLibrary,draft.characterMotivations,Object.fromEntries([...new Set(Object.values(motivationLibrary).map(x=>x.category))].map(x=>[x,x])),'motivation','Motivations',toggleMotivation),
        h('div',{class:'row uwe-character-custom-row'},h('input',{value:draft.customMotivation||'',placeholder:'Add a custom motivation…',oninput:e=>{draft.customMotivation=e.target.value;}}),h('button',{type:'button',class:'btn sm',onclick:()=>{const name=String(draft.customMotivation||'').trim();if(name){const id='custom_'+name.toLowerCase().replace(/[^a-z0-9]+/g,'_').slice(0,36);const item={id,name,category:'Custom',description:'User-defined motivation.'};motivationLibrary[id]=item;(draft.customCharacterCatalogues.motivations||={})[id]=item;if(!draft.characterMotivations.includes(id))draft.characterMotivations.push(id);draft.customMotivation='';app.paint();}}},'Add custom'))
      );


      // Phase 04G — configurable attributes and skills. No fixed RPG stat block is imposed.
      draft.characterAttributes=Array.isArray(draft.characterAttributes)?draft.characterAttributes:[];
      draft.characterSkills=Array.isArray(draft.characterSkills)?draft.characterSkills:[];
      draft.characterAbilities=Array.isArray(draft.characterAbilities)?draft.characterAbilities:[];
      draft.attributeSystem=draft.attributeSystem&&typeof draft.attributeSystem==='object'?draft.attributeSystem:{model:'freeform',scaleMin:0,scaleMax:10,scaleLabel:'',notes:''};
      const selectedSkillIds=draft.characterSkills.map(item=>item.id);
      const toggleSkill=id=>{const index=draft.characterSkills.findIndex(item=>item.id===id);if(index>=0)draft.characterSkills.splice(index,1);else{const item=skillLibrary[id];if(item)draft.characterSkills.push({id:item.id,name:item.name,category:item.category,proficiency:'Untrained',acquisitionState:'starting',unlockRequirement:'',progressionTrack:'',experience:'',specialization:'',linkedAttributes:[],notes:''});}app.paint();};
      const attributeGroups={Physical:'Physical',Cognitive:'Cognitive',Mental:'Mental',Social:'Social',Survival:'Survival',Technical:'Technical',Supernatural:'Supernatural',Potential:'Potential',Custom:'Custom'};
      const selectedAttributeIds=draft.characterAttributes.map(item=>item.id);
      const toggleAttribute=id=>{const index=draft.characterAttributes.findIndex(item=>item.id===id);if(index>=0)draft.characterAttributes.splice(index,1);else{const item=UWE_ATTRIBUTE_SUGGESTIONS[id];if(item)draft.characterAttributes.push({...item,value:''});}app.paint();};
      const addCustomAttribute=()=>{const name=String(draft.customAttributeName||'').trim();if(!name)return;const id='custom_'+name.toLowerCase().replace(/[^a-z0-9]+/g,'_').slice(0,36);if(!draft.characterAttributes.some(item=>item.id===id))draft.characterAttributes.push({id,name,category:String(draft.customAttributeCategory||'Custom'),value:String(draft.customAttributeValue||''),unit:String(draft.customAttributeUnit||''),description:''});draft.customAttributeName='';draft.customAttributeValue='';draft.customAttributeUnit='';app.paint();};
      const abilityCards=draft.characterAbilities.map((ability,index)=>h('article',{class:'uwe-character-record'},h('div',{class:'uwe-character-record-head'},h('strong',{},ability.name),h('button',{type:'button',class:'btn sm danger',onclick:()=>{draft.characterAbilities.splice(index,1);app.paint();}},'Remove')),h('div',{class:'uwe-companion-fields'},h('label',{},'Availability',h('select',{value:ability.acquisitionState||'starting',onchange:e=>{ability.acquisitionState=e.target.value;app.paint();}},h('option',{value:'starting'},'Available at campaign start'),h('option',{value:'future'},'Earned through progression'),h('option',{value:'locked'},'Locked / undiscovered'))),h('label',{},'Unlock requirement',h('input',{value:ability.unlockRequirement||'',disabled:ability.acquisitionState==='starting',oninput:e=>{ability.unlockRequirement=e.target.value;}})),h('label',{},'Advancement track',h('input',{value:ability.progressionTrack||'',placeholder:'Optional track / framework',oninput:e=>{ability.progressionTrack=e.target.value;}})),h('label',{},'Notes',h('input',{value:ability.notes||'',oninput:e=>{ability.notes=e.target.value;}})))));
      const abilityPlanner=h('details',{class:'uw-sec uwe-ability-planner',open:draft.characterCreationMode==='detailed'},h('summary',{},'Starting abilities & future unlocks'),h('p',{class:'m'},'Record discrete powers, techniques, talents or special capabilities separately from general skills. Future and locked abilities are plans, not starting grants.'),h('div',{class:'uwe-companion-fields'},h('label',{},'Ability name',h('input',{value:draft.customAbilityName||'',oninput:e=>{draft.customAbilityName=e.target.value;}})),h('label',{},'Category',h('input',{value:draft.customAbilityCategory||'General',oninput:e=>{draft.customAbilityCategory=e.target.value;}})),h('label',{},'Availability',h('select',{value:draft.customAbilityState||'starting',onchange:e=>{draft.customAbilityState=e.target.value;app.paint();}},h('option',{value:'starting'},'Available at campaign start'),h('option',{value:'future'},'Earned through progression'),h('option',{value:'locked'},'Locked / undiscovered'))),h('label',{},'Unlock requirement',h('input',{value:draft.customAbilityRequirement||'',placeholder:'Training, quest, level, mentor…',oninput:e=>{draft.customAbilityRequirement=e.target.value;}})),h('button',{type:'button',class:'btn sm g',onclick:()=>{const name=String(draft.customAbilityName||'').trim();if(!name)return;const id='ability_'+name.toLowerCase().replace(/[^a-z0-9]+/g,'_').slice(0,36);if(!draft.characterAbilities.some(x=>x.id===id))draft.characterAbilities.push({id,name,category:String(draft.customAbilityCategory||'General').slice(0,80),acquisitionState:draft.customAbilityState||'starting',unlockRequirement:String(draft.customAbilityRequirement||''),progressionTrack:'',description:'',notes:''});draft.customAbilityName='';draft.customAbilityRequirement='';app.paint();}},'Add ability')),abilityCards.length?h('div',{class:'uwe-character-record-list'},...abilityCards):h('div',{class:'uwe-character-empty'},'No abilities recorded yet.'));
      const attributePanel=h('section',{class:'card uwe-character-builder-panel'},h('div',{class:'hdr-kicker'},'4G · ATTRIBUTES, SKILLS & EXPERTISE'),h('h3',{},'How is capability represented?'),h('p',{class:'m'},'Choose a representation that fits this world. Attributes are optional and the suggested list is a starting point, not a mandatory stat block.'),
        h('div',{class:'uwe-companion-fields'},
          h('label',{},'Attribute model',h('select',{value:draft.attributeSystem.model||'freeform',onchange:e=>{draft.attributeSystem.model=e.target.value;app.paint();}},h('option',{value:'freeform'},'Freeform / descriptive'),h('option',{value:'numeric'},'Numeric scale'),h('option',{value:'descriptor'},'Narrative descriptors'),h('option',{value:'rank'},'Ranks / tiers'))),
          h('label',{},'Scale minimum',h('input',{type:'number',value:draft.attributeSystem.scaleMin??0,onchange:e=>{draft.attributeSystem.scaleMin=Number(e.target.value)||0;}})),
          h('label',{},'Scale maximum',h('input',{type:'number',value:draft.attributeSystem.scaleMax??10,onchange:e=>{draft.attributeSystem.scaleMax=Math.max(Number(draft.attributeSystem.scaleMin)||0,Number(e.target.value)||0);}})),
          h('label',{},'Scale label',h('input',{value:draft.attributeSystem.scaleLabel||'',placeholder:'e.g. Grade, Rank, Points',oninput:e=>{draft.attributeSystem.scaleLabel=e.target.value;}}))
        ),
        h('section',{class:'uwe-character-allocation'},
          h('label',{class:'uwe-inline-toggle'},h('input',{type:'checkbox',checked:draft.attributeSystem.allocationEnabled===true,onchange:e=>{draft.attributeSystem.allocationEnabled=e.target.checked;if(e.target.checked){draft.attributeSystem.model='numeric';draft.characterAttributes.forEach(item=>{if(item.value===''||item.value===null||item.value===undefined)item.value=String(draft.attributeSystem.scaleMin??0);});}app.paint();}}),'Use a starting point budget'),
          draft.attributeSystem.allocationEnabled===true?h('div',{class:'uwe-companion-fields'},
            h('label',{},'Starting point budget',h('input',{type:'number',min:'0',step:'1',value:draft.attributeSystem.pointBudget??20,onchange:e=>{draft.attributeSystem.pointBudget=Math.max(0,Math.min(100000,Math.floor(Number(e.target.value)||0)));app.paint();}})),
            h('div',{class:'uwe-character-allocation-summary'},(()=>{const min=Number(draft.attributeSystem.scaleMin)||0;const spent=draft.characterAttributes.reduce((sum,item)=>{const n=Number(item.value);return sum+(Number.isFinite(n)?Math.max(0,n-min):0);},0);const remaining=(Number(draft.attributeSystem.pointBudget)||0)-spent;return h('strong',{},'Points spent: '+spent+' · Remaining: '+remaining);})()),
            h('small',{class:'m'},'Each attribute point above the scale minimum costs one point. Unspent points are allowed; exceeding the budget blocks launch.')
          ):h('p',{class:'m'},'Optional point-buy allocation. Disabled by default so descriptive and legacy character sheets remain unchanged.')
        ),
        h('details',{class:'uw-sec',open:draft.characterCreationMode==='detailed'},h('summary',{},'Browse suggested attributes'),h('p',{class:'m'},'Select only the attributes relevant to this setting. Add custom attributes for unique mechanics.'),renderMultiCatalogue(UWE_ATTRIBUTE_SUGGESTIONS,selectedAttributeIds,attributeGroups,'attributeSuggestion','Suggested attributes',toggleAttribute)),
        h('div',{class:'uwe-character-selected'},h('strong',{},`Configured attributes (${draft.characterAttributes.length})`),draft.characterAttributes.length?h('div',{class:'uwe-character-chips'},...draft.characterAttributes.map(item=>h('button',{type:'button',class:'uwe-character-chip',onclick:()=>{draft.characterAttributes=draft.characterAttributes.filter(x=>x.id!==item.id);app.paint();}},`${item.name} ×`))):h('p',{class:'m'},'No attributes configured.')), 
        draft.characterAttributes.length?h('div',{class:'uwe-character-record-list'},...draft.characterAttributes.map((item,index)=>h('article',{class:'uwe-character-record'},h('div',{class:'uwe-character-record-head'},h('strong',{},item.name),h('button',{type:'button',class:'btn sm danger',onclick:()=>{draft.characterAttributes.splice(index,1);app.paint();}},'Remove')),h('div',{class:'uwe-companion-fields'},h('label',{},'Value / descriptor',h('input',{type:draft.attributeSystem.allocationEnabled===true?'number':'text',min:draft.attributeSystem.allocationEnabled===true?String(draft.attributeSystem.scaleMin??0):undefined,max:draft.attributeSystem.allocationEnabled===true?String(draft.attributeSystem.scaleMax??10):undefined,step:draft.attributeSystem.allocationEnabled===true?'1':undefined,value:item.value??'',placeholder:draft.attributeSystem.model==='numeric'?'Enter value':'Describe current level',oninput:e=>{item.value=e.target.value;},onchange:()=>{if(draft.attributeSystem.allocationEnabled===true)app.paint();}})),h('label',{},'Unit (optional)',h('input',{value:item.unit||'',placeholder:'e.g. points, grade',oninput:e=>{item.unit=e.target.value;}})))))):null,
        h('details',{class:'uw-sec',open:draft.characterCreationMode==='detailed'},h('summary',{},'Add custom attribute'),h('div',{class:'uwe-companion-fields'},h('label',{},'Name',h('input',{value:draft.customAttributeName||'',oninput:e=>{draft.customAttributeName=e.target.value;}})),h('label',{},'Category',h('select',{value:draft.customAttributeCategory||'Custom',onchange:e=>{draft.customAttributeCategory=e.target.value;}},...Object.keys(attributeGroups).map(x=>h('option',{value:x},x)))),h('label',{},'Initial value',h('input',{value:draft.customAttributeValue||'',oninput:e=>{draft.customAttributeValue=e.target.value;}})),h('label',{},'Unit',h('input',{value:draft.customAttributeUnit||'',oninput:e=>{draft.customAttributeUnit=e.target.value;}})),h('button',{type:'button',class:'btn sm g',onclick:addCustomAttribute},'Add attribute'))),
        h('label',{},'Attribute-system notes',h('textarea',{rows:'2',value:draft.attributeSystem.notes||'',placeholder:'Explain how this world interprets attributes, limits or derived values…',oninput:e=>{draft.attributeSystem.notes=e.target.value;}})),
        h('h4',{},'Skills and expertise'),h('p',{class:'m'},'Skills can be linked to attributes, professions or specializations. Proficiency labels are descriptive and can be adapted by the world.'),
        renderMultiCatalogue(skillLibrary,selectedSkillIds,UWE_SKILL_CATEGORIES,'skill','Skills',toggleSkill),
        h('details',{class:'uw-sec',open:draft.characterCreationMode==='detailed'},h('summary',{},'Add custom skill'),h('div',{class:'uwe-companion-fields'},h('label',{},'Skill name',h('input',{value:draft.customSkillName||'',oninput:e=>{draft.customSkillName=e.target.value;}})),h('label',{},'Category',h('select',{value:draft.customSkillCategory||'Custom',onchange:e=>{draft.customSkillCategory=e.target.value;}},...Object.keys(UWE_SKILL_CATEGORIES).map(x=>h('option',{value:x},x)))),h('button',{type:'button',class:'btn sm g',onclick:()=>{const name=String(draft.customSkillName||'').trim();if(!name)return;const id='custom_'+name.toLowerCase().replace(/[^a-z0-9]+/g,'_').slice(0,36);const item={id,name,category:draft.customSkillCategory||'Custom',description:'User-defined skill or expertise.'};skillLibrary[id]=item;(draft.customCharacterCatalogues.skills||={})[id]=item;if(!draft.characterSkills.some(x=>x.id===id))draft.characterSkills.push({id,name,category:item.category,proficiency:'Untrained',acquisitionState:'starting',unlockRequirement:'',progressionTrack:'',experience:'',specialization:'',linkedAttributes:[],notes:''});draft.customSkillName='';app.paint();}},'Add skill'))),
        draft.characterSkills.length?h('div',{class:'uwe-character-record-list'},...draft.characterSkills.map((skill,index)=>h('article',{class:'uwe-character-record'},h('div',{class:'uwe-character-record-head'},h('strong',{},skill.name),h('button',{type:'button',class:'btn sm danger',onclick:()=>{draft.characterSkills.splice(index,1);app.paint();}},'Remove')),h('div',{class:'uwe-companion-fields'},h('label',{},'Acquisition',h('select',{value:skill.acquisitionState||'starting',onchange:e=>{skill.acquisitionState=e.target.value;app.paint();}},h('option',{value:'starting'},'Available at campaign start'),h('option',{value:'future'},'Earned through progression'),h('option',{value:'locked'},'Locked / undiscovered'))),h('label',{},'Proficiency',h('select',{value:skill.proficiency||'Untrained',disabled:skill.acquisitionState==='future'||skill.acquisitionState==='locked',onchange:e=>{skill.proficiency=e.target.value;app.paint();}},...UWE_SKILL_PROFICIENCY_LEVELS.map(x=>h('option',{value:x},x)))),h('label',{},'Unlock requirement',h('input',{value:skill.unlockRequirement||'',placeholder:'Training, quest, level, mentor…',disabled:skill.acquisitionState==='starting',oninput:e=>{skill.unlockRequirement=e.target.value;}})),h('label',{},'Advancement track',h('input',{value:skill.progressionTrack||'',placeholder:'Optional track / framework',oninput:e=>{skill.progressionTrack=e.target.value;}})),h('label',{},'Specialization',h('input',{value:skill.specialization||'',placeholder:'Optional focus',oninput:e=>{skill.specialization=e.target.value;}})),h('label',{},'Experience / evidence',h('input',{value:skill.experience||'',placeholder:'Training, years, notable use…',oninput:e=>{skill.experience=e.target.value;}})),h('label',{},'Linked attributes',h('input',{value:(skill.linkedAttributes||[]).join(', '),placeholder:'Attribute names or IDs',onchange:e=>{skill.linkedAttributes=e.target.value.split(',').map(x=>x.trim()).filter(Boolean);}})))))):h('div',{class:'uwe-character-empty'},'No skills selected yet. Search the library or add a custom skill.'),
        abilityPlanner      );

      // Phase 04H — legacy free-text relationship rows remain preserved for migration;
      // new party-to-party links are edited only in Starting Situation & Affiliations.
      draft.characterRelationships=Array.isArray(draft.characterRelationships)?draft.characterRelationships:[];
      draft.characterAffiliations=Array.isArray(draft.characterAffiliations)?draft.characterAffiliations:[];
      const affiliationCards=draft.characterAffiliations.map((item,index)=>h('article',{class:'uwe-character-record'},
        h('div',{class:'uwe-character-record-head'},h('strong',{},item.name||`Affiliation ${index+1}`),h('button',{type:'button',class:'btn sm danger',onclick:()=>{draft.characterAffiliations.splice(index,1);app.paint();}},'Remove')),
        h('div',{class:'uwe-companion-fields'},
          h('label',{},'Organization / group',h('input',{value:item.name||'',oninput:e=>{item.name=e.target.value;}})),
          h('label',{},'Organization type',h('select',{value:item.type||'Other',onchange:e=>{item.type=e.target.value;}},...UWE_AFFILIATION_TYPES.map(x=>h('option',{value:x},x)))),
          h('label',{},'Role / rank',h('input',{value:item.role||'',oninput:e=>{item.role=e.target.value;}})),
          h('label',{},'Membership status',h('select',{value:item.status||'Member',onchange:e=>{item.status=e.target.value;}},...['Member','Leader','Founder','Officer','Probationary','Former','Honorary','Independent associate'].map(x=>h('option',{value:x},x)))),
          h('label',{},'Loyalty',h('select',{value:item.loyalty||'',onchange:e=>{item.loyalty=e.target.value;}},h('option',{value:''},'Unspecified'),...['Low','Conditional','Moderate','Strong','Absolute','Conflicted'].map(x=>h('option',{value:x},x))))
        ),
        h('details',{class:'uw-sec',open:draft.characterCreationMode==='detailed'},h('summary',{},'Affiliation notes'),h('textarea',{rows:'2',value:item.notes||'',oninput:e=>{item.notes=e.target.value;}}))
      ));
      const affiliationsPanel=h('section',{class:'card uwe-character-builder-panel'},
        h('div',{class:'hdr-kicker'},'4H · AFFILIATIONS'),h('h3',{},'Organizations and groups'),h('p',{class:'m'},'Memberships, ranks and organizational obligations are recorded separately from person-to-person relationships. The unified relationship editor is in Starting Situation & Affiliations.'),
        h('div',{class:'uwe-character-record-head'},h('h4',{},`Affiliations (${draft.characterAffiliations.length})`),h('button',{type:'button',class:'btn sm g',onclick:()=>{draft.characterAffiliations.push({id:`affiliation_${Date.now()}`,name:'',type:'Other',role:'',status:'Member',loyalty:'',notes:''});app.paint();}},'＋ Add affiliation')),
        affiliationCards.length?h('div',{class:'uwe-character-record-list'},...affiliationCards):h('div',{class:'uwe-character-empty'},'No organizational affiliations defined yet.')
      );

      // Phase 04I — descriptive appearance and optional, progression-aware potential.
      draft.characterAppearance=draft.characterAppearance&&typeof draft.characterAppearance==='object'?draft.characterAppearance:{};
      draft.characterPotential=draft.characterPotential&&typeof draft.characterPotential==='object'?draft.characterPotential:{entries:[],notes:''};
      draft.characterPotential.entries=Array.isArray(draft.characterPotential.entries)?draft.characterPotential.entries:[];
      const potentialIds=draft.characterPotential.entries.map(item=>item.id);
      const togglePotential=id=>{const index=draft.characterPotential.entries.findIndex(item=>item.id===id);if(index>=0)draft.characterPotential.entries.splice(index,1);else{const item=potentialLibrary[id];if(item)draft.characterPotential.entries.push({id:item.id,name:item.name,category:item.category,rating:'Unassessed',notes:''});}app.paint();};
      const appearanceFields=[['height','Height / size','Optional physical scale'],['build','Build / form','Body or structural form'],['hair','Hair / covering','Hair, fur, plating, surface'],['eyes','Eyes / sensors','Eyes, optics or sensory organs'],['features','Distinctive features','Notable visible features'],['marks','Scars, marks or identifiers','Scars, tattoos, brands, serial marks'],['clothing','Clothing / equipment worn','Typical attire or worn equipment'],['style','Presentation / style','Manner of presentation'],['speciesDetails','Species-specific appearance','Features relevant to this species']];
      const appearancePanel=h('section',{class:'card uwe-character-builder-panel'},h('div',{class:'hdr-kicker'},'4I · APPEARANCE & POTENTIAL'),h('h3',{},'How does the character appear, and what might they become?'),h('p',{class:'m'},'Appearance is descriptive by default. Potential is optional and should only use concepts supported by the selected world and progression framework.'),
        h('label',{},'Overall appearance',h('textarea',{rows:'3',value:draft.characterAppearance.description||'',placeholder:'A concise overall visual description…',oninput:e=>{draft.characterAppearance.description=e.target.value;}})),
        h('details',{class:'uw-sec',open:draft.characterCreationMode==='detailed'},h('summary',{},'Detailed appearance'),h('div',{class:'uwe-companion-fields'},...appearanceFields.map(([key,label,placeholder])=>h('label',{},label,h('input',{value:draft.characterAppearance[key]||'',placeholder,oninput:e=>{draft.characterAppearance[key]=e.target.value;}}))))),
        h('h4',{},'Potential and aptitudes'),h('p',{class:'m'},'Select only relevant potential areas. A rating can be a number, rank, descriptor or left unassessed.'),
        renderMultiCatalogue(potentialLibrary,potentialIds,UWE_POTENTIAL_CATEGORIES,'potential','Potential areas',togglePotential),
        draft.characterPotential.entries.length?h('div',{class:'uwe-character-record-list'},...draft.characterPotential.entries.map((item,index)=>h('article',{class:'uwe-character-record'},h('div',{class:'uwe-character-record-head'},h('strong',{},item.name),h('button',{type:'button',class:'btn sm danger',onclick:()=>{draft.characterPotential.entries.splice(index,1);app.paint();}},'Remove')),h('div',{class:'uwe-companion-fields'},h('label',{},'Potential / aptitude rating',h('input',{value:item.rating||'',placeholder:'Unassessed, latent, high, Grade 3…',oninput:e=>{item.rating=e.target.value;}})),h('label',{},'Notes',h('input',{value:item.notes||'',oninput:e=>{item.notes=e.target.value;}})))))):null,
        h('details',{class:'uw-sec',open:draft.characterCreationMode==='detailed'},h('summary',{},'Potential notes and custom aptitude'),h('label',{},'Notes',h('textarea',{rows:'2',value:draft.characterPotential.notes||'',oninput:e=>{draft.characterPotential.notes=e.target.value;}})),h('div',{class:'uwe-companion-fields'},h('label',{},'Custom potential name',h('input',{value:draft.customPotentialName||'',oninput:e=>{draft.customPotentialName=e.target.value;}})),h('label',{},'Category',h('select',{value:draft.customPotentialCategory||'Custom',onchange:e=>{draft.customPotentialCategory=e.target.value;}},...Object.keys(UWE_POTENTIAL_CATEGORIES).map(x=>h('option',{value:x},x)))),h('button',{type:'button',class:'btn sm g',onclick:()=>{const name=String(draft.customPotentialName||'').trim();if(!name)return;const id='custom_'+name.toLowerCase().replace(/[^a-z0-9]+/g,'_').slice(0,36);const item={id,name,category:draft.customPotentialCategory||'Custom',description:'User-defined potential or aptitude.'};potentialLibrary[id]=item;(draft.customCharacterCatalogues.potential||={})[id]=item;if(!draft.characterPotential.entries.some(x=>x.id===id))draft.characterPotential.entries.push({id,name,category:item.category,rating:'Unassessed',notes:''});draft.customPotentialName='';app.paint();}},'Add custom potential')))
      );

      // Phase 04J — resource library and editable starting-resource records.
      draft.characterResources=draft.characterResources&&typeof draft.characterResources==='object'?draft.characterResources:{entries:[],notes:''};
      draft.characterResources.entries=Array.isArray(draft.characterResources.entries)?draft.characterResources.entries:[];
      const resourceEntries=draft.characterResources.entries;
      const resourceSearch=String(draft.characterResourceSearch||'').trim().toLowerCase();
      const resourceCategory=draft.characterResourceCategory||'all';
      const resourceSort=draft.characterResourceSort||'name';
      const visibleResources=Object.values(UWE_STARTING_RESOURCE_LIBRARY).filter(item=>(resourceCategory==='all'||item.category===resourceCategory)&&(!resourceSearch||`${item.name} ${item.description} ${item.category}`.toLowerCase().includes(resourceSearch))).sort((a,b)=>resourceSort==='category'?(a.category.localeCompare(b.category)||a.name.localeCompare(b.name)):a.name.localeCompare(b.name));
      const resourceGroups={};for(const item of visibleResources)(resourceGroups[item.category]||=[]).push(item);
      const toggleResource=id=>{const index=resourceEntries.findIndex(item=>item.id===id);if(index>=0)resourceEntries.splice(index,1);else{const item=UWE_STARTING_RESOURCE_LIBRARY[id];if(item)resourceEntries.push({id:item.id,name:item.name,category:item.category,kind:item.kind,amount:item.kind==='currency'?'': '',unit:item.kind==='currency'?'units':'',quantity:1,condition:'Good',ownership:'Owned',value:'',income:'',upkeep:'',scope:'',level:'',description:item.description,notes:''});}app.paint();};
      const resourceTools=h('div',{class:'uwe-character-library-tools'},h('input',{type:'search',value:draft.characterResourceSearch||'',placeholder:'Search resources…','data-qol-input':'characterResourceSearch',oninput:e=>updateCatalogueSearch(draft,'characterResourceSearch',e)}),h('select',{value:resourceCategory,onchange:e=>{draft.characterResourceCategory=e.target.value;app.paint();}},h('option',{value:'all'},'All resource categories'),...Object.entries(UWE_RESOURCE_CATEGORIES).map(([id,label])=>h('option',{value:id},label))),h('select',{value:resourceSort,onchange:e=>{draft.characterResourceSort=e.target.value;app.paint();}},h('option',{value:'name'},'Sort: A–Z'),h('option',{value:'category'},'Sort: Category')));
      const resourceCards = visibleResources.length
        ? h('div',{class:'uwe-character-library'},
            ...Object.entries(resourceGroups).map(([category,items]) =>
              h('details',{class:'uwe-character-category',open:!!resourceSearch||items.some(item=>resourceEntries.some(entry=>entry.id===item.id))},
                h('summary',{},`${UWE_RESOURCE_CATEGORIES[category]||category} · ${items.length}`),
                h('div',{class:'uwe-character-card-grid'},
                  ...items.map(item=>{
                    const active=resourceEntries.some(entry=>entry.id===item.id);
                    return h('button',{type:'button',class:'uwe-character-option'+(active?' active':''),'aria-pressed':active?'true':'false',onclick:()=>toggleResource(item.id)},
                      h('strong',{},item.name),h('small',{},item.description),h('span',{class:'uwe-character-option-state'},active?'Selected · Remove':'＋ Add'));
                  })
                )
              )
            )
          )
        : h('div',{class:'uwe-character-empty'},'No matching resources. Try another search or category.');
      const resourceSelected=h('div',{class:'uwe-character-selected'},h('strong',{},`Selected resources (${resourceEntries.length})`),resourceEntries.length?h('div',{class:'uwe-character-chips'},...resourceEntries.map(item=>h('button',{type:'button',class:'uwe-character-chip',onclick:()=>{const index=resourceEntries.indexOf(item);if(index>=0)resourceEntries.splice(index,1);app.paint();}},`${item.name} ×`))):h('p',{class:'m'},'No starting resources selected.'));
      const resourceEditor = resourceEntries.length
        ? h('div',{class:'uwe-character-record-list'},
            ...resourceEntries.map((item,index)=>{
              const fields=[];
              if(['currency','obligation'].includes(item.kind)) fields.push(h('label',{},'Amount',h('input',{value:item.amount||'',placeholder:'e.g. 250',oninput:e=>{item.amount=e.target.value;}})));
              else fields.push(h('label',{},'Quantity',h('input',{type:'number',min:'0',value:item.quantity??1,oninput:e=>{item.quantity=Math.max(0,Number(e.target.value)||0);}})));
              fields.push(h('label',{},'Unit / denomination',h('input',{value:item.unit||'',placeholder:'coins, credits, pieces…',oninput:e=>{item.unit=e.target.value;}})));
              if(['asset','possession','information'].includes(item.kind)) fields.push(h('label',{},'Condition / ownership',h('input',{value:item.kind==='asset'?(item.ownership||''):(item.condition||''),placeholder:'Owned, Good, leased…',oninput:e=>{if(item.kind==='asset')item.ownership=e.target.value;else item.condition=e.target.value;}})));
              if(item.kind==='asset'){
                fields.push(h('label',{},'Value',h('input',{value:item.value||'',oninput:e=>{item.value=e.target.value;}})));
                fields.push(h('label',{},'Income per cycle',h('input',{value:item.income||'',oninput:e=>{item.income=e.target.value;}})));
                fields.push(h('label',{},'Upkeep per cycle',h('input',{value:item.upkeep||'',oninput:e=>{item.upkeep=e.target.value;}})));
              }
              if(['influence','privilege'].includes(item.kind)) fields.push(h('label',{},'Scope / level',h('input',{value:item.scope||item.level||'',placeholder:'Local, regional, high…',oninput:e=>{item.scope=e.target.value;}})));
              fields.push(h('label',{},'Notes',h('input',{value:item.notes||'',oninput:e=>{item.notes=e.target.value;}})));
              return h('article',{class:'uwe-character-record'},
                h('div',{class:'uwe-character-record-head'},h('strong',{},item.name),h('button',{type:'button',class:'btn sm danger',onclick:()=>{resourceEntries.splice(index,1);app.paint();}},'Remove')),
                h('div',{class:'uwe-companion-fields'},...fields)
              );
            })
          )
        : h('div',{class:'uwe-character-empty'},'Add resources from the library above.');
      const resourcePanel=h('section',{class:'card uwe-character-builder-panel'},h('div',{class:'hdr-kicker'},'4J · STARTING RESOURCES'),h('h3',{},'What does the character begin with?'),h('p',{class:'m'},'Resources can be material, financial, social, informational or obligation-based. Categories are descriptive and do not impose mechanics.'),resourceTools,resourceSelected,resourceCards,resourceEditor,
        h('details',{class:'uw-sec',open:draft.characterCreationMode==='detailed'},h('summary',{},'Custom resource and additional notes'),h('div',{class:'uwe-companion-fields'},h('label',{},'Resource name',h('input',{value:draft.customResourceName||'',placeholder:'Custom item, asset, debt, privilege…',oninput:e=>{draft.customResourceName=e.target.value;}})),h('label',{},'Category',h('select',{value:draft.customResourceCategory||'Custom',onchange:e=>{draft.customResourceCategory=e.target.value;}} ,...Object.keys(UWE_RESOURCE_CATEGORIES).map(id=>h('option',{value:id},UWE_RESOURCE_CATEGORIES[id]))))),h('button',{type:'button',class:'btn sm g',onclick:()=>{const name=String(draft.customResourceName||'').trim();if(!name)return;const category=draft.customResourceCategory||'Custom';const kind=category==='Currency'?'currency':['Property','Business'].includes(category)?'asset':category==='Influence'?'influence':category==='Privilege'?'privilege':category==='Information'?'information':category==='Obligation'?'obligation':'possession';resourceEntries.push({id:`custom_resource_${Date.now()}_${resourceEntries.length}`,name,category,kind,amount:'',unit:'',quantity:1,condition:'',ownership:'Owned',value:'',income:'',upkeep:'',scope:'',level:'',description:'User-defined starting resource.',notes:''});draft.customResourceName='';app.paint();}},'Add custom resource'),h('label',{},'Resource notes',h('textarea',{rows:'2',value:draft.characterResources.notes||'',oninput:e=>{draft.characterResources.notes=e.target.value;}}))));

      // Phase 04K — compact character overview with direct navigation to each editor section.
      draft.characterCustomFields=Array.isArray(draft.characterCustomFields)?draft.characterCustomFields:[];
      const overviewName=String(draft.name||'Unnamed character').trim()||'Unnamed character';
      const overviewSections=[['identity','Identity',[draft.name,draft.age,draft.gender,draft.species,draft.lineage].filter(Boolean).length],['background','Background',(draft.backgroundEntries?.length||0)+(draft.upbringing?1:0)+(draft.backgroundNotes?1:0)+Object.values(draft.characterBackgroundDetails||{}).filter(value=>String(value||'').trim()).length],['personality','Personality',(Object.keys(draft.characterPersonality?.dimensions||{}).length)+(draft.characterPersonality?.traits?.length||0)+(draft.characterMotivations?.length||0)],['roles','Archetypes & Professions',(draft.characterArchetypes?.length||0)+(draft.characterProfessions?.length||0)],['attributes','Attributes & Skills',(draft.characterAttributes?.length||0)+(draft.characterSkills?.length||0)],['affiliations','Affiliations',(draft.characterAffiliations?.length||0)],['appearance','Appearance & Potential',(draft.characterAppearance?.description?1:0)+(draft.characterPotential?.entries?.length||0)],['resources','Starting Resources',draft.characterResources.entries.length]];
      const overviewComplete=overviewSections.filter(section=>section[2]>0).length;
      const overviewPanel=h('section',{class:'card uwe-character-builder-panel uwe-character-overview'},h('div',{class:'hdr-kicker'},'4K · CHARACTER OVERVIEW'),h('h3',{},overviewName),h('p',{class:'m'},'Review the character at a glance. Select any section to continue editing; nothing is locked by this overview.'),h('div',{class:'uwe-character-overview-progress'},h('strong',{},`${overviewComplete} / ${overviewSections.length} sections populated`),h('div',{class:'uwe-character-overview-track'},h('span',{style:`width:${Math.round(overviewComplete/overviewSections.length*100)}%` }))),h('div',{class:'uwe-character-overview-grid'},...overviewSections.map(([id,label,count])=>h('button',{type:'button',class:'uwe-character-overview-card',onclick:()=>{if(draft.characterCreationMode==='quick'&&!['overview','roles','resources'].includes(id))draft.characterCreationMode='guided';draft.characterSectionTab=id;app.paint();}},h('strong',{},label),h('span',{},`${count} entr${count===1?'y':'ies'} added`),h('small',{},id==='identity'?[draft.age?`Age ${draft.age}`:'',draft.gender||'',draft.species||''].filter(Boolean).join(' · ')||'Not specified':id==='roles'?[draft.characterArchetypes?.length?`${draft.characterArchetypes.length} archetype(s)`:null,draft.characterProfessions?.length?`${draft.characterProfessions.length} profession(s)`:null].filter(Boolean).join(' · ')||'Not specified':id==='resources'?`${draft.characterResources.entries.length} starting resource(s)`:id==='attributes'?`${draft.characterAttributes?.length||0} attributes · ${draft.characterSkills?.length||0} skills`:id==='relationships'?`${draft.characterRelationships?.length||0} relationships · ${draft.characterAffiliations?.length||0} affiliations`:'Open section to review')))),
        h('details',{class:'uw-sec',open:draft.characterCreationMode==='detailed'},h('summary',{},'Character notes and custom fields'),h('label',{},'Overview notes',h('textarea',{rows:'2',value:draft.characterOverviewNotes||'',oninput:e=>{draft.characterOverviewNotes=e.target.value;}}))));

      // Phase 04L — four presentations over the same shared character draft.
      const characterModes=[['quick','Quick Creation','Essential details; sensible defaults fill the rest.'],['guided','Guided Creation','Step-by-step sections with explanations and recommendations.'],['detailed','Detailed Creation','Full profile controls and optional details.'],['custom','Custom Creation','Full controls plus user-defined character fields.']];
      draft.characterCreationMode=['quick','guided','detailed','custom'].includes(draft.characterCreationMode)?draft.characterCreationMode:'guided';
      const modeSelector=h('section',{class:'card uwe-character-mode-picker'},h('div',{class:'hdr-kicker'},'4L · CHARACTER CREATION MODE'),h('h3',{},'Choose how much detail to configure'),h('div',{class:'uwe-character-mode-grid'},...characterModes.map(([id,name,description])=>h('button',{type:'button',class:'uwe-character-mode-card'+(draft.characterCreationMode===id?' active':''),'aria-pressed':draft.characterCreationMode===id?'true':'false',onclick:()=>{draft.characterCreationMode=id;draft.characterSectionTab='overview';app.paint();}},h('strong',{},name),h('small',{},description),h('span',{},draft.characterCreationMode===id?'Selected':'Select mode')))));
      const customFieldsPanel=h('section',{class:'card uwe-character-builder-panel'},h('div',{class:'hdr-kicker'},'CUSTOM CHARACTER FIELDS'),h('h3',{},'Extend the character profile'),h('p',{class:'m'},'Add fields that belong to this world or campaign. These values are stored separately from fixed character mechanics.'),draft.characterCustomFields.length?h('div',{class:'uwe-character-record-list'},...draft.characterCustomFields.map((field,index)=>h('article',{class:'uwe-character-record'},h('div',{class:'uwe-character-record-head'},h('strong',{},field.name),h('button',{type:'button',class:'btn sm danger',onclick:()=>{draft.characterCustomFields.splice(index,1);app.paint();}},'Remove')),h('div',{class:'uwe-companion-fields'},h('label',{},'Field name',h('input',{value:field.name,oninput:e=>{field.name=e.target.value;}})),h('label',{},'Type',h('select',{value:field.type,onchange:e=>{field.type=e.target.value;app.paint();}},...['text','number','boolean','date','longtext'].map(type=>h('option',{value:type},type)))),h('label',{},'Group',h('input',{value:field.group||'Custom',oninput:e=>{field.group=e.target.value;}})),h('label',{},'Value',field.type==='longtext'?h('textarea',{rows:'2',value:field.value,oninput:e=>{field.value=e.target.value;}}):field.type==='boolean'?h('input',{type:'checkbox',checked:field.value==='true',onchange:e=>{field.value=String(e.target.checked);}}):h('input',{type:field.type==='number'?'number':field.type==='date'?'date':'text',value:field.value,oninput:e=>{field.value=e.target.value;}})))))):h('div',{class:'uwe-character-empty'},'No custom fields defined yet.'),h('details',{class:'uw-sec',open:draft.characterCreationMode==='detailed'},h('summary',{},'Add a custom field'),h('div',{class:'uwe-companion-fields'},h('label',{},'Field name',h('input',{value:draft.newCustomCharacterFieldName||'',oninput:e=>{draft.newCustomCharacterFieldName=e.target.value;}})),h('label',{},'Type',h('select',{value:draft.newCustomCharacterFieldType||'text',onchange:e=>{draft.newCustomCharacterFieldType=e.target.value;}},...['text','number','boolean','date','longtext'].map(type=>h('option',{value:type},type)))),h('label',{},'Group',h('input',{value:draft.newCustomCharacterFieldGroup||'Custom',oninput:e=>{draft.newCustomCharacterFieldGroup=e.target.value;}})),h('button',{type:'button',class:'btn sm g',onclick:()=>{const name=String(draft.newCustomCharacterFieldName||'').trim();if(!name)return;draft.characterCustomFields.push({id:`custom_field_${Date.now()}_${draft.characterCustomFields.length}`,name,value:'',type:draft.newCustomCharacterFieldType||'text',group:draft.newCustomCharacterFieldGroup||'Custom'});draft.newCustomCharacterFieldName='';app.paint();}},'Add field'))));

      const partySelect=h('select',{},...Object.values(UWE_PARTY_CONFIGURATIONS).map(c=>h('option',{value:c.id},c.name)));partySelect.value=draft.partyConfiguration;partySelect.onchange=()=>{draft.partyConfiguration=partySelect.value;const next=UWE_PARTY_CONFIGURATIONS[draft.partyConfiguration]||UWE_PARTY_CONFIGURATIONS.single;if(!next.companions&&draft.characterEditorTab==='companions')draft.characterEditorTab='protagonist';if(next.playerCharacters<2&&draft.characterEditorTab==='player2')draft.characterEditorTab='protagonist';app.paint();};
      const partyConfigurationPanel=h('section',{class:'card uwe-character-builder-panel uwe-party-configuration-panel'},h('div',{class:'hdr-kicker'},'PLAYER PARTY CONFIGURATION'),h('h3',{},'Who will the player control?'),h('p',{class:'m'},'Choose a single protagonist or a shared-player story with a second protagonist. Companions are separate AI-controlled characters and can be enabled independently. Changing this setting never deletes the profiles already entered.'),h('label',{},'Party structure',partySelect));
      const tabs=h('div',{class:'uwe-character-tabs','role':'tablist','aria-label':'Character editor'},
        h('button',{type:'button',class:'uwe-character-tab'+(activeTab==='protagonist'?' active':''),role:'tab','aria-selected':activeTab==='protagonist'?'true':'false',onclick:()=>{draft.characterEditorTab='protagonist';app.paint();}},'Protagonist'),
        multiplePlayersEnabled?h('button',{type:'button',class:'uwe-character-tab'+(activeTab==='player2'?' active':''),role:'tab','aria-selected':activeTab==='player2'?'true':'false',onclick:()=>{draft.characterEditorTab='player2';app.paint();}},'Protagonist 2'):null,
        companionsEnabled?h('button',{type:'button',class:'uwe-character-tab'+(activeTab==='companions'?' active':''),role:'tab','aria-selected':activeTab==='companions'?'true':'false',onclick:()=>{draft.characterEditorTab='companions';app.paint();}},`Companions (${draft.companions.length})`):null
      );
      const quickRolesPanel=h('section',{class:'card uwe-character-builder-panel'},h('div',{class:'hdr-kicker'},'QUICK CHARACTER ROLE'),h('h3',{},'Choose a role and occupation'),h('p',{class:'m'},'Quick Creation keeps role selection compact. You can add more archetypes and professions in Guided or Detailed Creation.'),h('div',{class:'uwe-companion-fields'},h('label',{},'Primary archetype',h('select',{value:draft.characterArchetypes[0]||'',onchange:e=>{draft.characterArchetypes=e.target.value?[e.target.value]:[];draft.archetype=archetypeLibrary[e.target.value]?.name||'';app.paint();}},h('option',{value:''},'Use world default'),...Object.values(archetypeLibrary).filter(item=>item.id!=='custom').map(item=>h('option',{value:item.id},item.name)))),h('label',{},'Primary profession',h('select',{value:(typeof draft.characterProfessions[0]==='string'?draft.characterProfessions[0]:(draft.characterProfessions[0]?.id||'')),onchange:e=>{const item=professionLibrary[e.target.value];draft.characterProfessions=item?[{id:item.id,name:item.name,status:'current'}]:[];draft.profession=item?.name||'';app.paint();}},h('option',{value:''},'Use world default'),...Object.values(professionLibrary).filter(item=>item.id!=='custom').map(item=>h('option',{value:item.id},item.name))))));
      const characterSections=[
        ['overview','Overview',overviewPanel],['identity','Identity',speciesPanel],['background','Background',backgroundPanel],['personality','Personality',personalityPanel],['roles','Archetypes & Professions',draft.characterCreationMode==='quick'?quickRolesPanel:h('div',{},archPanel,profPanel)],['attributes','Attributes & Skills',attributePanel],['affiliations','Affiliations',affiliationsPanel],['appearance','Appearance & Potential',appearancePanel],['resources','Resources',resourcePanel],...(draft.characterCreationMode==='custom'?[['custom','Custom Fields',customFieldsPanel]]:[])
      ];
      const quickSectionIds=new Set(['overview','roles','resources']);
      const visibleCharacterSections=draft.characterCreationMode==='quick'?characterSections.filter(item=>quickSectionIds.has(item[0])):characterSections;
      const validCharacterSections=new Set(visibleCharacterSections.map(item=>item[0]));
      if(!validCharacterSections.has(draft.characterSectionTab))draft.characterSectionTab='overview';
      const protagonistSectionTabs=h('div',{class:'uwe-character-tabs uwe-character-subtabs','role':'tablist','aria-label':'Protagonist profile sections'},...visibleCharacterSections.map(([id,label])=>h('button',{type:'button',class:'uwe-character-tab'+(draft.characterSectionTab===id?' active':''),role:'tab','aria-selected':draft.characterSectionTab===id?'true':'false',onclick:()=>{draft.characterSectionTab=id;app.paint();}},label)));
      const activeCharacterSection=visibleCharacterSections.find(item=>item[0]===draft.characterSectionTab)?.[2]||overviewPanel;
      const modeGuidance=draft.characterCreationMode==='quick'?h('p',{class:'uwe-character-mode-guidance'},'Quick Creation: the basic identity fields above plus one role and one profession are enough. Unconfigured details remain optional and can be edited later.'):draft.characterCreationMode==='guided'?h('p',{class:'uwe-character-mode-guidance'},'Guided Creation: work through the sections in order. Explanations and suggested catalogues help you make compatible choices without making fields mandatory.'):draft.characterCreationMode==='detailed'?h('p',{class:'uwe-character-mode-guidance'},'Detailed Creation: all profile sections and optional details are available. Use disclosures to expand secondary fields when needed.'):h('p',{class:'uwe-character-mode-guidance'},'Custom Creation: all profile sections are available, plus user-defined fields that are saved with the character.');
      const protagonistPanel=h('div',{class:'uwe-character-tab-panel'},modeGuidance,protagonistSectionTabs,activeCharacterSection);
      const companionCount=Math.max(1,Math.min(5,Number(draft.companionGenerateCount)||2));
      const player2=draft.additionalPlayerCharacters[0]||(draft.additionalPlayerCharacters[0]={id:'character:player-2',control:'player',identity:{name:'',age:18,gender:'Unspecified',species:'',lineage:''},archetypes:[],professions:[],background:{notes:''},personality:{notes:''},attributes:{model:'freeform',entries:[]},skills:[],resources:{entries:[],notes:''},relationships:[],overviewNotes:''});
      player2.identity ||= {};player2.archetypes ||= [];player2.professions ||= [];player2.background ||= {};player2.personality ||= {};player2.relationships ||= [];
      // Relationship rows must live on the persistent CreationDraft, not on a
      // temporary protagonist profile rebuilt every render. Otherwise the first
      // repaint discards the newly-added row and the Link Party Member control
      // appears not to work.
      draft.protagonistRelationships=Array.isArray(draft.protagonistRelationships)?draft.protagonistRelationships:[];
      player2.id=String(player2.id||'character:player-2');
      const primaryCharacter={id:'character:protagonist',identity:{name:draft.name||'Main Protagonist'},relationships:draft.protagonistRelationships};
      const activeCompanionProfiles=companionsEnabled?draft.companions:[];
      activeCompanionProfiles.forEach((profile,index)=>{
        if(profile&&typeof profile==='object'){
          profile.id=String(profile.id||`character:companion-${index+1}`);
          profile.relationships=Array.isArray(profile.relationships)?profile.relationships:[];
        }
      });
      const partyProfiles=[primaryCharacter,...(multiplePlayersEnabled?[player2]:[]),...activeCompanionProfiles];
      // Build the picker from the exact profile objects used by the reciprocal
      // synchronizer so an absent/legacy ID cannot produce an unresolvable option.
      const partyRoster=partyProfiles.map((profile,index)=>({
        id:String(profile.id),
        name:String(profile.identity?.name|| (index===0?'Main Protagonist':index===1&&multiplePlayersEnabled?'Protagonist 2':`Companion ${index+1}`)),
        type:profile.control==='player'||index===0|| (multiplePlayersEnabled&&index===1)?'Player protagonist':'AI companion'
      }));
      const relationshipEditor=(character,label)=>{
        character.relationships=Array.isArray(character.relationships)?character.relationships:[];
        const available=partyRoster.filter(member=>member.id!==character.id);
        const relationshipGroups=[
          {label:'Family & lineage',values:['Parent','Child','Adoptive parent','Adopted child','Foster parent','Foster child','Step-parent','Step-child','Sibling','Half-sibling','Cousin','Aunt / uncle','Niece / nephew','Grandparent','Grandchild']},
          {label:'Marriage & partnership',values:['Spouse','Former spouse','Betrothed','Romantic partner']},
          {label:'Friendship & social',values:['Friend','Best friend','Ally','Rival','Enemy','Colleague','Business partner']},
          {label:'Guidance & hierarchy',values:['Mentor','Student','Master','Disciple','Lord','Vassal','Guardian','Ward','Employer','Employee','Commander','Subordinate']},
          {label:'Other',values:['Other']}
        ];
        const removeReciprocal=(targetId,linkId)=>synchronizeUwePartyRelationship(partyProfiles,character.id,targetId,{id:linkId},true);
        const syncReciprocal=(targetId,rel)=>synchronizeUwePartyRelationship(partyProfiles,character.id,targetId,rel,false);
        const rows=character.relationships.map((rel,index)=>{
          const target=available.find(member=>member.id===rel.targetCharacterId);
          return h('article',{class:'uwe-character-record'},
            h('div',{class:'uwe-character-record-head'},h('strong',{},target?`${target.name} · ${rel.type||'Connection'}`:`Unlinked relationship ${index+1}`),h('button',{type:'button',class:'btn sm danger',onclick:()=>{removeReciprocal(rel.targetCharacterId,rel.id);character.relationships.splice(index,1);app.paint();}},'Remove')),
            h('div',{class:'uwe-companion-fields'},
              h('label',{},'Connect to party member',h('select',{value:rel.targetCharacterId||'',onchange:e=>{const previous=rel.targetCharacterId;rel.targetCharacterId=e.target.value;const found=partyRoster.find(x=>x.id===e.target.value);rel.name=found?.name||'';if(previous&&previous!==rel.targetCharacterId)removeReciprocal(previous,rel.id);if(rel.targetCharacterId)syncReciprocal(rel.targetCharacterId,rel);app.paint();}},h('option',{value:''},'Choose a character'),...available.map(member=>h('option',{value:member.id},`${member.name} · ${member.type}`)))),
              h('label',{},'Relationship type',h('select',{value:rel.type||'Friend',onchange:e=>{rel.type=e.target.value;if(rel.targetCharacterId)syncReciprocal(rel.targetCharacterId,rel);app.paint();}},...relationshipGroups.map(group=>h('optgroup',{label:group.label},...group.values.map(value=>h('option',{value},value)))))),
              h('small',{class:'uwe-relationship-reciprocal-preview'},`Your role: ${rel.type||'Friend'} · ${target?.name||'Other member'}’s role: ${getUwePartyRelationshipInverseType(rel.type||'Friend')}`),
              h('label',{},'Disposition',h('select',{value:rel.disposition||'Neutral',onchange:e=>{rel.disposition=e.target.value;if(rel.targetCharacterId)syncReciprocal(rel.targetCharacterId,rel);}},...['Hostile','Unfriendly','Wary','Neutral','Friendly','Affectionate','Devoted','Conflicted'].map(value=>h('option',{value},value)))),
              h('label',{},'Trust · 0–100',h('input',{type:'number',min:'0',max:'100',value:rel.trustLevel??50,oninput:e=>{rel.trustLevel=Math.max(0,Math.min(100,Number(e.target.value)||0));if(rel.targetCharacterId)syncReciprocal(rel.targetCharacterId,rel);}}))
            ),
            h('label',{},'Relationship context',h('textarea',{rows:'2',value:rel.description||'',placeholder:'How they know each other; history, boundaries, tension…',oninput:e=>{rel.description=e.target.value;if(rel.targetCharacterId)syncReciprocal(rel.targetCharacterId,rel);}})),
            !target&&rel.targetCharacterId?h('small',{class:'uwe-character-warning'},'The linked party member is no longer present. This relationship is retained until you remove or relink it.'):null
          );
        });
        const pendingLink=draft.pendingPartyRelationship?.sourceCharacterId===character.id?draft.pendingPartyRelationship:null;
        const linkComposer=pendingLink?h('div',{class:'uwe-relationship-link-composer'},
          h('label',{},'Party member',h('select',{value:pendingLink.targetCharacterId||'',onchange:e=>{pendingLink.targetCharacterId=e.target.value;app.paint();}},h('option',{value:''},'Choose a party member'),...available.map(member=>h('option',{value:member.id},`${member.name} · ${member.type}`)))),
          h('label',{},'Relationship',h('select',{value:pendingLink.type||'Friend',onchange:e=>{pendingLink.type=e.target.value;app.paint();}},...relationshipGroups.map(group=>h('optgroup',{label:group.label},...group.values.map(value=>h('option',{value},value)))))),
          h('div',{class:'uwe-character-record-actions'},
            h('button',{type:'button',class:'btn sm g',disabled:!available.some(member=>member.id===pendingLink.targetCharacterId),onclick:()=>{const target=available.find(member=>member.id===pendingLink.targetCharacterId);if(!target){notify('Choose an available party member first.','warning');return;}const result=createUwePartyRelationship(partyProfiles,character.id,target.id,{type:pendingLink.type||'Friend',disposition:'Friendly',trustLevel:50});if(!result.ok){notify(`Could not link party member: ${result.reason}`,'error');return;}draft.pendingPartyRelationship=null;app.paint();notify(`Linked ${label} and ${target.name}.`,'success');}},'Create link'),
            h('button',{type:'button',class:'btn sm',onclick:()=>{draft.pendingPartyRelationship=null;app.paint();}},'Cancel'))
        ):null;
        return h('section',{class:'uwe-compact-subsection'},h('div',{class:'uwe-character-record-head'},h('strong',{},`Relationships · ${rows.length}`),h('button',{type:'button',class:'btn sm g',disabled:!available.length,onclick:()=>{draft.pendingPartyRelationship={sourceCharacterId:character.id,targetCharacterId:'',type:'Friend'};app.paint();}},'＋ Link party member')),h('p',{class:'m'},'Relationship labels are from this character’s point of view. The other character automatically receives the reciprocal role (for example, Master ↔ Disciple or Parent ↔ Child).'),!available.length?h('p',{class:'m'},'No other active party members are available. Enable a second player character or add a companion to create a relationship.'):null,linkComposer,rows.length?h('div',{class:'uwe-character-record-list'},...rows):h('p',{class:'m'},`No relationships linked for ${label}.`));
      };
      const renderCompactBackgroundTools=(character,key)=>{
        character.background=character.background&&typeof character.background==='object'?character.background:{};
        const keys=['familyHistory','educationHistory','socialStanding','previousOccupations','previousAffiliations','achievements','failures','secrets','enemies','timeline'];
        const labels={familyHistory:'Family history',educationHistory:'Education and mentors',socialStanding:'Social standing',previousOccupations:'Previous occupations',previousAffiliations:'Previous affiliations',achievements:'Achievements',failures:'Failures and losses',secrets:'Secrets',enemies:'Enemies and rivalries',timeline:'Life timeline'};
        const listKeys=new Set(['previousOccupations','previousAffiliations','achievements','failures','secrets','enemies','timeline']);
        const proposal=app._phaseEBackgroundProposal?.key===key?app._phaseEBackgroundProposal.proposal:null;
        const openRules=()=>{app._phaseEBackgroundProposal={key,proposal:buildUweBackgroundProposalFromRules(normalizeUweCharacter(character))};app.paint();};
        const openAI=async()=>{try{notify('Generating a character background proposal…','info');const result=await requestUweBackgroundProposal(normalizeUweCharacter(character),{foundation:draft.worldFoundationId,premise:draft.worldPremise,direction:'Build a distinctive compact character history and useful optional connections.'});app._phaseEBackgroundProposal={key,proposal:result};app.paint();notify('Background proposal ready for review.','success');}catch(error){notify(error?.message||'Background generation failed.','error');}};
        return h('details',{class:'uw-sec uwe-compact-background'},h('summary',{},'Structured history & background consequences'),h('div',{class:'uwe-companion-fields'},...keys.map(field=>h('label',{},labels[field],listKeys.has(field)?h('textarea',{rows:'2',value:(Array.isArray(character.background[field])?character.background[field]:[]).map(x=>typeof x==='string'?x:x?.name||'').join('\n'),placeholder:'One item per line',oninput:e=>{character.background[field]=e.target.value.split(/\r?\n/).map(x=>x.trim()).filter(Boolean);}}):h('textarea',{rows:'2',value:character.background[field]||'',placeholder:'Optional details…',oninput:e=>{character.background[field]=e.target.value;}}))),h('div',{class:'uw-toolbar'},h('button',{type:'button',class:'btn sm g',onclick:openRules},'Preview consequences'),h('button',{type:'button',class:'btn sm',onclick:openAI},'Generate AI background')),proposal?renderUweBackgroundProposalPanel(proposal,()=>{Object.assign(character,applyUweBackgroundProposalToProfile(character,proposal));app._phaseEBackgroundProposal=null;app.paint();notify('Selected background suggestions were added.','success');},()=>{app._phaseEBackgroundProposal=null;app.paint();},async(field,value)=>requestUweBackgroundFieldProposal(normalizeUweCharacter(character),field,value,{direction:'Stay consistent with the established compact character profile.'})):null));
      };
      const addCompanion=()=>{const n=draft.companions.length+1;draft.companions.push({id:`character:companion-${Date.now()}-${n}`,control:'ai',identity:{name:'',age:18,gender:'Unspecified',species:'',lineage:''},appearance:{description:''},archetypes:[],professions:[],personality:{traits:[],notes:''},background:{notes:''},motivations:[],skills:[],partyRole:'Specialist',relationships:[],resources:{entries:[],notes:''}});app.paint();};
      const companionTools=h('div',{class:'uwe-companion-generator'},h('div',{},h('strong',{},'Companion randomizer'),h('p',{class:'m'},'Generate compact, editable AI-controlled companions. You can also add one manually.')),h('div',{class:'uwe-companion-generator-actions'},h('select',{value:String(companionCount),onchange:e=>{draft.companionGenerateCount=Number(e.target.value);}},...Array.from({length:5},(_,i)=>h('option',{value:String(i+1)},`${i+1} companion${i?'s':''}`))),h('button',{type:'button',class:'btn g',onclick:()=>{const count=Math.max(1,Math.min(5,Number(draft.companionGenerateCount)||2));const existing=new Set(draft.companions.map(c=>c.identity?.name).filter(Boolean));for(let i=0;i<count;i++){let name=randomDraftName(draft,'');let tries=0;while(existing.has(name)&&tries++<8)name=randomDraftName(draft,name);existing.add(name);const arch=Object.keys(archetypeLibrary).filter(id=>id!=='custom');const prof=Object.keys(professionLibrary).filter(id=>id!=='custom');const pick=a=>a[Math.floor(Math.random()*a.length)];draft.companions.push({id:`character:companion-${Date.now()}-${i}-${Math.random().toString(36).slice(2,7)}`,control:'ai',identity:{name,age:18+Math.floor(Math.random()*35),gender:randomFrom(systemGenderOptions),species:'',lineage:''},appearance:{description:''},archetypes:[pick(arch)],professions:[{id:pick(prof),status:'current'}],personality:{traits:[],temperament:randomFrom(['Measured & Observant','Bold & Impulsive','Warm & Sociable','Reserved & Cautious']),notes:''},background:{notes:''},motivations:[],skills:[],partyRole:'Specialist',relationships:[],resources:{entries:[],notes:''},recruitmentCircumstances:''});}draft.characterEditorTab='companions';app.paint();notify(`${count} companion${count===1?'':'s'} generated. Review and edit their compact profiles.`,'success');}},'🎲 Generate companions'),h('button',{type:'button',class:'btn sm',onclick:addCompanion},'＋ Add companion')));
      const companionCards=draft.companions.length?h('div',{class:'uwe-companion-list'},...draft.companions.map((companion,index)=>{
        companion.identity ||= {};companion.appearance ||= {};companion.archetypes ||= [];companion.professions ||= [];companion.personality ||= {traits:[],notes:''};companion.background ||= {};companion.motivations ||= [];companion.skills ||= [];companion.resources ||= {entries:[],notes:''};
        const archetypeValue=companion.archetypes[0]||'';const professionValue=typeof companion.professions[0]==='string'?companion.professions[0]:(companion.professions[0]?.id||'');const professionSpecializations=professionLibrary[professionValue]?.specializations||[];
        const textField=(label,key,placeholder='')=>h('label',{},label,h('input',{value:companion[key]||'',placeholder,oninput:e=>{companion[key]=e.target.value;}}));
        return h('article',{class:'uwe-companion-card'},
          h('div',{class:'uwe-companion-card-head'},h('div',{},h('strong',{},companion.identity.name||`Companion ${index+1}`),h('small',{},`${companion.partyRole||'Party member'} · AI-controlled`)),h('button',{type:'button',class:'btn sm danger',onclick:()=>{draft.companions.splice(index,1);app.paint();}},'Remove')),
          h('div',{class:'uwe-companion-fields'},
            h('label',{},'Name',h('input',{value:companion.identity.name||'',oninput:e=>{companion.identity.name=e.target.value;}})),
            h('label',{},'Age',h('input',{type:'number',min:'0',max:'100000',value:companion.identity.age??18,oninput:e=>{companion.identity.age=Math.max(0,Number(e.target.value)||0);}})),
            h('label',{},'Gender',makeGenderSelect(companion.identity.gender,value=>{companion.identity.gender=value;})),
            h('label',{},'Species',makeSpeciesSelect(companion.identity.species,value=>{companion.identity.species=value;app.paint();})),
            h('label',{},'Lineage',h('input',{value:companion.identity.lineage||'',placeholder:'Optional',oninput:e=>{companion.identity.lineage=e.target.value;}})),
            speciesDetailsCard(companion.identity.species),
            h('label',{},'Archetype',h('select',{value:archetypeValue,onchange:e=>{companion.archetypes=e.target.value?[e.target.value]:[];app.paint();}},h('option',{value:''},'Unspecified'),...Object.values(archetypeLibrary).map(item=>h('option',{value:item.id},item.name)))),
            h('label',{},'Profession',h('select',{value:professionValue,onchange:e=>{const item=professionLibrary[e.target.value];companion.professions=item?[{id:item.id,name:item.name,status:'current'}]:[];app.paint();}},h('option',{value:''},'Unspecified'),...Object.values(professionLibrary).map(item=>h('option',{value:item.id},item.name)))),professionSpecializations.length?h('label',{},'Profession specialization',h('select',{value:companion.professions[0]?.specialization||'',onchange:e=>{if(companion.professions[0])companion.professions[0].specialization=e.target.value;app.paint();}},h('option',{value:''},'General practice'),...professionSpecializations.map(value=>h('option',{value},value))),companion.professions[0]?.specialization&&getProfessionSpecializationGuidance(professionValue,companion.professions[0].specialization,draft)?h('small',{class:'uwe-specialization-guidance'},`${getProfessionSpecializationGuidance(professionValue,companion.professions[0].specialization,draft).status} · ${getProfessionSpecializationGuidance(professionValue,companion.professions[0].specialization,draft).message}`):null):null,
            h('label',{},'Party role',h('select',{value:companion.partyRole||'Specialist',onchange:e=>{companion.partyRole=e.target.value;}},...['Combatant','Defender','Support','Healer','Scout','Specialist','Leader','Utility','Other'].map(value=>h('option',{value},value))))
          ),
          h('details',{class:'uw-sec'},h('summary',{},'Appearance, personality and background'),
            h('label',{},'Appearance',h('textarea',{rows:'2',value:companion.appearance.description||'',placeholder:'Distinctive physical appearance…',oninput:e=>{companion.appearance.description=e.target.value;}})),
            h('label',{},'Personality · 2–3 traits',h('input',{value:(companion.personality.traits||[]).join(', '),placeholder:'e.g. loyal, cautious, curious',oninput:e=>{companion.personality.traits=e.target.value.split(',').map(x=>x.trim()).filter(Boolean).slice(0,8);}})),
            h('label',{},'Short background',h('textarea',{rows:'2',value:companion.background.notes||'',oninput:e=>{companion.background.notes=e.target.value;}})),
            h('label',{},'Motivation',h('textarea',{rows:'2',value:(companion.motivations||[]).join(', '),oninput:e=>{companion.motivations=e.target.value.split(',').map(x=>x.trim()).filter(Boolean).slice(0,10);}})),
            renderUweStructuredIdentityEditor(companion),renderCompactBackgroundTools(companion,`companion:${companion.id}`)
          ),
          h('details',{class:'uw-sec'},h('summary',{},'Abilities, equipment and recruitment'),
            h('label',{},'Key abilities / skills',h('textarea',{rows:'2',value:(companion.skills||[]).map(x=>typeof x==='string'?x:x.name).join(', '),oninput:e=>{companion.skills=e.target.value.split(',').map(x=>x.trim()).filter(Boolean).map(name=>({id:`skill_${name.toLowerCase().replace(/[^a-z0-9]+/g,'_')}`,name,proficiency:'Untrained'}));}})),
            h('label',{},'Starting equipment',h('textarea',{rows:'2',value:(companion.resources?.entries||[]).map(x=>x.name).join(', '),oninput:e=>{companion.resources.entries=e.target.value.split(',').map(x=>x.trim()).filter(Boolean).map((name,i)=>({id:`companion_item_${i+1}`,name,category:'Possession',kind:'possession',quantity:1}));}})),
            h('label',{},'Recruitment circumstances',h('textarea',{rows:'2',value:companion.recruitmentCircumstances||'',oninput:e=>{companion.recruitmentCircumstances=e.target.value;}}))
          ),
        );
      })):h('div',{class:'uwe-character-empty'},'No companions yet. Add one manually or generate a starting group.');
      const companionPanel=h('section',{class:'card uwe-character-builder-panel uwe-companions-panel'},h('div',{class:'hdr-kicker'},'AI-CONTROLLED PARTY MEMBERS'),h('h3',{},'Companions'),h('p',{class:'m'},'Each companion starts with a compact profile. Detailed attributes, history and progression can be expanded during gameplay.'),companionTools,companionCards);
      const player2Panel=h('section',{class:'card uwe-character-builder-panel uwe-player-character-panel'},
        h('div',{class:'hdr-kicker'},'PLAYER-CONTROLLED CHARACTER 2'),h('h3',{},'Second protagonist'),h('p',{class:'m'},'A more detailed starting profile than a companion, without requiring a complete biography. Remaining details can be developed during gameplay.'),
        h('div',{class:'uwe-companion-fields'},
          h('label',{},'Name',h('input',{value:player2.identity.name||'',oninput:e=>{player2.identity.name=e.target.value;}})),
          h('label',{},'Age',h('input',{type:'number',min:'0',max:'100000',value:player2.identity.age??18,oninput:e=>{player2.identity.age=Math.max(0,Number(e.target.value)||0);}})),
          h('label',{},'Gender',makeGenderSelect(player2.identity.gender,value=>{player2.identity.gender=value;})),
          h('label',{},'Species',makeSpeciesSelect(player2.identity.species,value=>{player2.identity.species=value;app.paint();})),
          h('label',{},'Lineage',h('input',{value:player2.identity.lineage||'',placeholder:'Optional',oninput:e=>{player2.identity.lineage=e.target.value;}})),speciesDetailsCard(player2.identity.species),
          h('label',{},'Primary archetype',h('select',{value:player2.archetypes[0]||'',onchange:e=>{player2.archetypes=e.target.value?[e.target.value]:[];app.paint();}},h('option',{value:''},'Unspecified'),...Object.values(archetypeLibrary).map(item=>h('option',{value:item.id},item.name)))),
          h('label',{},'Secondary archetype',h('select',{value:player2.archetypes[1]||'',onchange:e=>{player2.archetypes[1]=e.target.value;if(!e.target.value)player2.archetypes=player2.archetypes.slice(0,1);app.paint();}},h('option',{value:''},'Unspecified'),...Object.values(archetypeLibrary).map(item=>h('option',{value:item.id},item.name)))),
          h('label',{},'Primary profession',h('select',{value:player2.professions[0]?.id||'',onchange:e=>{const item=professionLibrary[e.target.value];player2.professions=item?[{id:item.id,name:item.name,status:'current'}]:[];app.paint();}},h('option',{value:''},'Unspecified'),...Object.values(professionLibrary).map(item=>h('option',{value:item.id},item.name)))),(professionLibrary[player2.professions[0]?.id]?.specializations||[]).length?h('label',{},'Profession specialization',h('select',{value:player2.professions[0]?.specialization||'',onchange:e=>{if(player2.professions[0])player2.professions[0].specialization=e.target.value;app.paint();}},h('option',{value:''},'General practice'),...(professionLibrary[player2.professions[0]?.id]?.specializations||[]).map(value=>h('option',{value},value))),player2.professions[0]?.specialization&&getProfessionSpecializationGuidance(player2.professions[0].id,player2.professions[0].specialization,draft)?h('small',{class:'uwe-specialization-guidance'},`${getProfessionSpecializationGuidance(player2.professions[0].id,player2.professions[0].specialization,draft).status} · ${getProfessionSpecializationGuidance(player2.professions[0].id,player2.professions[0].specialization,draft).message}`):null):null
        ),
        h('details',{class:'uw-sec'},h('summary',{},'Appearance, background and upbringing'),
          h('label',{},'Appearance',h('textarea',{rows:'2',value:player2.appearance?.description||'',oninput:e=>{player2.appearance||={};player2.appearance.description=e.target.value;}})),
          h('label',{},'Short background',h('textarea',{rows:'3',value:player2.background.notes||'',oninput:e=>{player2.background.notes=e.target.value;}})),
          h('label',{},'Upbringing',h('textarea',{rows:'2',value:player2.upbringingDetails||'',oninput:e=>{player2.upbringingDetails=e.target.value;}})),
          renderUweStructuredIdentityEditor(player2),renderCompactBackgroundTools(player2,'creation-player2')
        ),
        h('details',{class:'uw-sec'},h('summary',{},'Personality, motivations and abilities'),
          h('label',{},'Personality traits',h('input',{value:(player2.personality.traits||[]).join(', '),oninput:e=>{player2.personality.traits=e.target.value.split(',').map(x=>x.trim()).filter(Boolean);}})),
          h('label',{},'Strengths and weaknesses',h('textarea',{rows:'2',value:player2.personality.notes||'',oninput:e=>{player2.personality.notes=e.target.value;}})),
          h('label',{},'Personal goals',h('textarea',{rows:'2',value:(player2.motivations||[]).join(', '),oninput:e=>{player2.motivations=e.target.value.split(',').map(x=>x.trim()).filter(Boolean);}})),
          h('label',{},'Key skills / abilities',h('textarea',{rows:'2',value:(player2.skills||[]).map(x=>typeof x==='string'?x:x.name).join(', '),oninput:e=>{player2.skills=e.target.value.split(',').map(name=>name.trim()).filter(Boolean).map(name=>({id:`skill_${name.toLowerCase().replace(/[^a-z0-9]+/g,'_')}`,name,proficiency:'Untrained'}));}})),
          h('label',{},'Starting progression / rank',h('input',{value:player2.progression?.rank||'',placeholder:'Optional; world-specific',oninput:e=>{player2.progression||={};player2.progression.rank=e.target.value;}}))
        ),
        h('details',{class:'uw-sec'},h('summary',{},'Starting resources and personal notes'),
          h('label',{},'Starting equipment / resources',h('textarea',{rows:'2',value:(player2.resources?.entries||[]).map(x=>x.name).join(', '),oninput:e=>{player2.resources||={entries:[],notes:''};player2.resources.entries=e.target.value.split(',').map((name,i)=>name.trim()).filter(Boolean).map((name,i)=>({id:`player2_item_${i+1}`,name,category:'Possession',kind:'possession',quantity:1}));}})),
          h('label',{},'Personal notes',h('textarea',{rows:'2',value:player2.overviewNotes||'',oninput:e=>{player2.overviewNotes=e.target.value;}}))
        )
      );
      const activePanel=activeTab==='companions'?companionPanel:activeTab==='player2'?player2Panel:h('div',{},modeSelector,protagonistPanel);
      // Phase I3 Increment 2: semantic stages request only the controls they own.
      // Archetypes and identity/background are rendered independently while the
      // legacy all-in-one editor remains available to older entry points.
      if (stageScope === 'archetype') {
        return h('section',{class:'uwe-character-architecture uwe-character-stage-archetype'},
          h('section',{class:'card uwe-character-builder-panel'},h('div',{class:'hdr-kicker'},'04 · PROTAGONIST ARCHETYPE'),h('h3',{},'Choose the protagonist’s narrative role'),h('p',{class:'m'},'An archetype describes the protagonist’s narrative role or character fantasy. It does not determine identity, species, lineage, profession, skills or progression.'),archPanel)
        );
      }
      if (stageScope === 'identity') {
        const identityCorePanel=h('section',{class:'card uwe-character-builder-panel'},h('div',{class:'hdr-kicker'},'05 · CHARACTER IDENTITY'),h('h3',{},'Who is the protagonist?'),h('p',{class:'m'},'Identity is independent of the protagonist archetype and occupation.'),h('div',{class:'uwe-companion-fields'},
          h('label',{},'Name',h('input',{value:draft.name||'',maxLength:120,placeholder:'Character name',oninput:e=>{draft.name=e.target.value;}})),
          h('label',{},'Age',h('input',{type:'number',min:1,max:100000,value:draft.age??18,oninput:e=>{draft.age=Math.max(1,Math.min(100000,Number(e.target.value)||1));}})),
          h('label',{},'Appearance notes',h('textarea',{rows:3,value:draft.appearance||'',placeholder:'Describe appearance, aura or signature features…',oninput:e=>{draft.appearance=e.target.value.slice(0,2000);}}))
        ));
        return h('section',{class:'uwe-character-architecture uwe-character-stage-identity'},
          identityCorePanel, partyConfigurationPanel,
          multiplePlayersEnabled ? player2Panel : null,
          speciesPanel, backgroundPanel, personalityPanel, profPanel
        );
      }
      if (stageScope === 'affiliations') {
        return h('section',{class:'uwe-character-architecture uwe-character-stage-affiliations'},affiliationsPanel);
      }
      if (stageScope === 'resources') {
        return h('section',{class:'uwe-character-architecture uwe-character-stage-resources'},resourcePanel);
      }
      if (stageScope === 'companions') {
        const companionAvailability = companionsEnabled
          ? companionPanel
          : h('section',{class:'card uwe-character-builder-panel uwe-companions-disabled'},h('div',{class:'hdr-kicker'},'OPTIONAL AI-CONTROLLED PARTY MEMBERS'),h('h3',{},'Companions are not enabled'),h('p',{class:'m'},'Choose a party structure that includes companions in the party configuration above to add starting companions. Existing companion profiles remain saved in this draft if you switch party structure.'));
        return h('section',{class:'uwe-character-architecture uwe-character-stage-companions'},partyConfigurationPanel,companionAvailability);
      }
      if (stageScope === 'relationships') {
        const relationshipEditors = partyProfiles.map(profile => {
          const member = partyRoster.find(item => item.id === profile.id);
          return relationshipEditor(profile, member?.name || profile.identity?.name || 'Party member');
        });
        return h('section',{class:'uwe-character-architecture uwe-character-stage-relationships'},
          partyConfigurationPanel,
          h('section',{class:'card uwe-character-builder-panel'},
            h('div',{class:'hdr-kicker'},'STARTING RELATIONSHIP NETWORK'),
            h('h3',{},'Relationships between starting characters'),
            h('p',{class:'m'},'Create each bond once by linking two identified party members. UWE keeps the reciprocal view synchronized. This is the only Creation Studio relationship editor; character profiles and companion cards no longer have separate link controls.'),
            ...relationshipEditors
          )
        );
      }
      return h('section',{class:'uwe-character-architecture'},h('section',{class:'card uwe-character-builder-panel'},h('div',{class:'hdr-kicker'},'4A · CHARACTER & PARTY MODEL'),h('h3',{},'Party configuration'),h('p',{class:'m'},'Choose how many characters you directly control. Each player-controlled character has a separate editor tab; AI companions appear only when enabled.'),h('label',{},'Party structure'),partySelect),h('div',{},tabs,activePanel));
    }

    // draws the whole setup/wizard screen

    function applyLoadedCreationDraftEnvelope(envelope) {
      const payload = uweCreationClone(envelope.payload);
      const basePreset = clone(PRESETS[payload.presetId] || PRESETS.blank);
      const variantId = String(payload.variantId || 'Standard');
      app.state.worldConfig = variantId !== 'Standard' ? resolveVariantPreset(basePreset, variantId) : basePreset;
      app.state._setupDraft = payload;
      envelope.payload = payload;
      app.state._creationDraftEnvelope = envelope;
      app.setupMode = envelope.mode === 'custom' ? 'advanced' : envelope.mode === 'ai_assisted' ? 'ai' : 'basic';
      app._keepDraft = null;
      return payload;
    }

    function updateCreationDraftAutosaveStatus(message, state = app.state) {
      if (state) state._creationDraftAutosaveStatus = message;
      const node = document.querySelector('[data-uwe-draft-autosave-status]');
      if (node) node.textContent = message;
    }

    async function persistCurrentCreationDraft(draft, mode, quiet = true) {
      const state = app.state;
      const snapshot = JSON.stringify(draft);
      if (state._creationDraftAutosaveSnapshot === snapshot) {
        updateCreationDraftAutosaveStatus(state._creationDraftAutosaveAt ? `Saved · ${new Date(state._creationDraftAutosaveAt).toLocaleTimeString()}` : 'No unsaved changes', state);
        return false;
      }
      updateCreationDraftAutosaveStatus('Saving…', state);
      let envelope = syncCreationDraftEnvelope(state, draft, mode);
      envelope = reviseCreationDraftEnvelope(envelope, { payload: draft }, { now: new Date().toISOString() });
      envelope.payload = draft;
      state._creationDraftEnvelope = envelope;
      await persistCreationDraftEnvelope(envelope);
      state._creationDraftAutosaveSnapshot = snapshot;
      state._creationDraftAutosavePendingSnapshot = null;
      state._creationDraftAutosaveError = null;
      state._creationDraftAutosaveAt = envelope.updatedAt;
      updateCreationDraftAutosaveStatus(`Saved · ${new Date(envelope.updatedAt).toLocaleTimeString()}`, state);
      if (!quiet) notify('Creation draft saved.');
      return true;
    }
    function scheduleCreationDraftAutosave(draft, mode) {
      if (app._creationDraftAutosaveTimer) clearTimeout(app._creationDraftAutosaveTimer);
      app.state._creationDraftAutosavePendingSnapshot = JSON.stringify(draft);
      updateCreationDraftAutosaveStatus('Unsaved changes · saving shortly');
      app._creationDraftAutosaveTimer = setTimeout(async () => {
        try { await persistCurrentCreationDraft(draft, mode, true); }
        catch (error) {
          app.state._creationDraftAutosaveError = error?.message || String(error);
          app.state._creationDraftAutosavePendingSnapshot = null;
          updateCreationDraftAutosaveStatus('Save failed · use Save draft to retry');
          console.warn('[CreationDraft] Autosave failed:', error);
        }
      }, 900);
    }

    function scheduleCreationDraftRecoveryCheck() {
      const state = app.state;
      if (state._creationDraftRecoveryChecked) return;
      state._creationDraftRecoveryChecked = true;
      Promise.resolve().then(async () => {
        try {
          const currentId = state._creationDraftEnvelope?.draftId;
          const saved = await listCreationDraftEnvelopes();
          const recoverable = findRecoverableCreationDraftEnvelopes(saved, currentId, 5);
          if (!recoverable.length || app.state !== state) return;
          state._creationDraftRecovery = recoverable;
          app.paint();
        } catch (error) {
          state._creationDraftRecoveryError = error?.message || String(error);
          console.warn('[CreationDraft] Recovery scan failed:', error);
        }
      });
    }

    function renderCreationDraftLifecycleTools(draft) {
      const mode = app.setupMode === 'advanced' ? 'custom' : app.setupMode === 'ai' ? 'ai_assisted' : 'guided';
      const section = h('section', { class: 'card uwe-draft-lifecycle-tools' },
        h('div', { class: 'hdr-kicker' }, 'DRAFT MANAGEMENT'),
        h('h3', {}, 'Save, restore and reuse your creation'),
        h('p', { class: 'm' }, 'Drafts and checkpoints are stored in browser storage. Templates preserve a reusable copy without changing your current draft.'),
        app.state._creationDraftRecovery?.length ? h('section', { class: 'card uwe-draft-recovery', role: 'region', 'aria-label': 'Recover saved creation draft', style: 'margin:10px 0;border:1px solid var(--accent)' },
          h('div', { class: 'hdr-kicker' }, 'RECOVER A PREVIOUS SESSION'),
          h('strong', {}, 'Saved creation drafts are available'),
          h('p', { class: 'm' }, 'Choose a saved draft to continue from an earlier session, or dismiss this notice to keep the current draft.'),
          ...app.state._creationDraftRecovery.map(item => h('div', { class: 'uw-toolbar', style: 'justify-content:space-between;border-top:1px solid var(--bd);padding:8px 0' },
            h('span', {}, `${item.payload?.worldName || item.payload?.name || 'Untitled draft'} · ${new Date(item.updatedAt).toLocaleString()} · revision ${item.revision}`),
            h('button', { type: 'button', class: 'btn sm', onclick: () => {
              applyLoadedCreationDraftEnvelope(item);
              app.state._creationDraftAutosaveSnapshot = JSON.stringify(app.state._setupDraft);
              app.state._creationDraftAutosaveAt = item.updatedAt;
              app.state._creationDraftRecovery = null;
              app.paint();
              notify('Previous creation session restored.');
            } }, 'Restore')
          )),
          h('button', { type: 'button', class: 'btn g sm', onclick: () => { app.state._creationDraftRecovery = null; app.paint(); } }, 'Keep current draft')
        ) : null,
        h('p', { class: 'm uwe-draft-autosave-status', 'data-uwe-draft-autosave-status': 'true', role: 'status', 'aria-live': 'polite' },
          app.state._creationDraftAutosaveError ? 'Save failed · use Save draft to retry' :
          app.state._creationDraftAutosaveAt ? `Saved · ${new Date(app.state._creationDraftAutosaveAt).toLocaleTimeString()}` : 'Autosave is ready'),
        h('div', { class: 'uw-toolbar uwe-draft-lifecycle-actions' },
          h('button', { type: 'button', class: 'btn g', onclick: async event => {
            const button = event.currentTarget; button.disabled = true;
            try {
              await persistCurrentCreationDraft(draft, mode, false);
            } catch (error) { notify(error?.message || String(error), 'error'); }
            finally { button.disabled = false; }
          } }, 'Save draft'),
          h('button', { type: 'button', class: 'btn g', onclick: async event => {
            const button = event.currentTarget; button.disabled = true;
            try {
              const drafts = await listCreationDraftEnvelopes();
              if (!drafts.length) { notify('No saved creation drafts found.'); return; }
              const choice = prompt('Load which saved draft? Enter its number:\n' + drafts.map((item, index) => `${index + 1}. ${item.payload?.worldName || item.payload?.name || 'Untitled'} · ${new Date(item.updatedAt).toLocaleString()}`).join('\n'));
              if (choice === null) return;
              const selected = drafts[Number(choice) - 1];
              if (!selected) { notify('That draft number is not valid.', 'error'); return; }
              applyLoadedCreationDraftEnvelope(selected);
              app.state._creationDraftAutosaveSnapshot = JSON.stringify(app.state._setupDraft);
              app.paint();
              notify('Saved creation draft loaded.');
            } catch (error) { notify(error?.message || String(error), 'error'); }
            finally { button.disabled = false; }
          } }, 'Load draft'),
          h('button', { type: 'button', class: 'btn g', onclick: async event => {
            const button = event.currentTarget; button.disabled = true;
            try {
              const drafts = await listCreationDraftEnvelopes();
              if (!drafts.length) { notify('No saved creation drafts found.'); return; }
              const choice = prompt('Manage which saved draft? Enter its number:\n' + drafts.map((item, index) => `${index + 1}. ${item.payload?.worldName || item.payload?.name || 'Untitled'}`).join('\n'));
              if (choice === null) return;
              const selected = drafts[Number(choice) - 1];
              if (!selected) { notify('That draft number is not valid.', 'error'); return; }
              const action = prompt('Enter R to rename or D to delete this saved draft:', 'R');
              if (action === null) return;
              if (action.trim().toLowerCase() === 'r') {
                const name = prompt('New draft name:', selected.payload?.worldName || selected.payload?.name || 'Untitled');
                if (name === null) return;
                selected.payload.worldName = String(name).trim().slice(0, 120) || selected.payload.worldName;
                selected.revision += 1; selected.updatedAt = new Date().toISOString();
                await persistCreationDraftEnvelope(selected);
              } else if (action.trim().toLowerCase() === 'd') {
                if (!confirm(`Delete saved draft \"${selected.payload?.worldName || selected.payload?.name || 'Untitled'}\"?`)) return;
                await deleteCreationDraftEnvelope(selected.draftId);
              } else { notify('Choose R to rename or D to delete.', 'error'); return; }
              app.state._creationDraftRecovery = (app.state._creationDraftRecovery || []).filter(item => item.draftId !== selected.draftId);
              notify('Saved draft management changes completed.'); app.paint();
            } catch (error) { notify(error?.message || String(error), 'error'); }
            finally { button.disabled = false; }
          } }, 'Manage saved drafts'),
          h('button', { type: 'button', class: 'btn g', onclick: async event => {
            const button = event.currentTarget; button.disabled = true;
            try {
              const label = prompt('Checkpoint name:', 'Before changes');
              if (label === null) return;
              const envelope = syncCreationDraftEnvelope(app.state, draft, mode);
              const result = await saveCreationDraftCheckpoint(envelope, label);
              result.envelope.payload = draft;
              app.state._creationDraftEnvelope = result.envelope;
              notify('Checkpoint saved.');
              app.paint();
            } catch (error) { notify(error?.message || String(error), 'error'); }
            finally { button.disabled = false; }
          } }, 'Save checkpoint'),
          h('button', { type: 'button', class: 'btn g', onclick: async event => {
            const button = event.currentTarget; button.disabled = true;
            try {
              const envelope = syncCreationDraftEnvelope(app.state, draft, mode);
              const checkpoints = envelope.checkpoints || [];
              if (!checkpoints.length) { notify('This draft has no checkpoints yet.'); return; }
              const choice = prompt('Restore which checkpoint? Enter its number:\n' + checkpoints.map((item, index) => `${index + 1}. ${item.label} · revision ${item.revision}`).join('\n'));
              if (choice === null) return;
              const selected = checkpoints[Number(choice) - 1];
              if (!selected) { notify('That checkpoint number is not valid.', 'error'); return; }
              const restored = restoreCreationDraftCheckpoint(envelope, selected.checkpointId);
              applyLoadedCreationDraftEnvelope(restored);
              app.state._creationDraftAutosaveSnapshot = JSON.stringify(app.state._setupDraft);
              app.paint();
              notify('Checkpoint restored.');
            } catch (error) { notify(error?.message || String(error), 'error'); }
            finally { button.disabled = false; }
          } }, 'Restore checkpoint'),
          h('button', { type: 'button', class: 'btn g', onclick: async event => {
            const button = event.currentTarget; button.disabled = true;
            try {
              const envelope = syncCreationDraftEnvelope(app.state, draft, mode);
              const checkpoints = envelope.checkpoints || [];
              if (!checkpoints.length) { notify('This draft has no checkpoints yet.'); return; }
              const choice = prompt('Manage which checkpoint? Enter its number:\n' + checkpoints.map((item, index) => `${index + 1}. ${item.label}`).join('\n'));
              if (choice === null) return;
              const selected = checkpoints[Number(choice) - 1];
              if (!selected) { notify('That checkpoint number is not valid.', 'error'); return; }
              const action = prompt('Enter R to rename or D to delete this checkpoint:', 'R');
              if (action === null) return;
              if (action.trim().toLowerCase() === 'r') {
                const label = prompt('New checkpoint name:', selected.label);
                if (label === null) return;
                selected.label = String(label).trim().slice(0, 100) || selected.label;
              } else if (action.trim().toLowerCase() === 'd') {
                if (!confirm(`Delete checkpoint \"${selected.label}\"?`)) return;
                envelope.checkpoints = checkpoints.filter(item => item.checkpointId !== selected.checkpointId);
              } else { notify('Choose R to rename or D to delete.', 'error'); return; }
              envelope.updatedAt = new Date().toISOString();
              app.state._creationDraftEnvelope = envelope;
              await persistCreationDraftEnvelope(envelope);
              notify('Checkpoint changes saved.');
              app.paint();
            } catch (error) { notify(error?.message || String(error), 'error'); }
            finally { button.disabled = false; }
          } }, 'Manage checkpoints'),
          h('button', { type: 'button', class: 'btn g', onclick: async event => {
            const button = event.currentTarget; button.disabled = true;
            try {
              const name = prompt('Template name:', draft.worldName || draft.name || 'My campaign template');
              if (name === null) return;
              const envelope = syncCreationDraftEnvelope(app.state, draft, mode);
              const template = createCampaignCreationTemplate(envelope, { name });
              await persistCampaignCreationTemplate(template);
              notify('Campaign template saved.');
            } catch (error) { notify(error?.message || String(error), 'error'); }
            finally { button.disabled = false; }
          } }, 'Save template'),
          h('button', { type: 'button', class: 'btn g', onclick: async event => {
            const button = event.currentTarget; button.disabled = true;
            try {
              const templates = await listCampaignCreationTemplates();
              if (!templates.length) { notify('No saved campaign templates found.'); return; }
              const choice = prompt('Load which template? Enter its number:\n' + templates.map((item, index) => `${index + 1}. ${item.name}`).join('\n'));
              if (choice === null) return;
              const selected = templates[Number(choice) - 1];
              if (!selected) { notify('That template number is not valid.', 'error'); return; }
              const loaded = instantiateCampaignCreationTemplate(selected, { mode });
              applyLoadedCreationDraftEnvelope(loaded);
              app.state._creationDraftAutosaveSnapshot = JSON.stringify(app.state._setupDraft);
              app.paint();
              notify('Campaign template loaded into a new draft.');
            } catch (error) { notify(error?.message || String(error), 'error'); }
            finally { button.disabled = false; }
          } }, 'Load template'),
          h('button', { type: 'button', class: 'btn g', onclick: async event => {
            const button = event.currentTarget; button.disabled = true;
            try {
              const templates = await listCampaignCreationTemplates();
              if (!templates.length) { notify('No saved campaign templates found.'); return; }
              const choice = prompt('Delete which template? Enter its number:\n' + templates.map((item, index) => `${index + 1}. ${item.name}`).join('\n'));
              if (choice === null) return;
              const selected = templates[Number(choice) - 1];
              if (!selected) { notify('That template number is not valid.', 'error'); return; }
              if (!confirm(`Delete template \"${selected.name}\"?`)) return;
              await deleteCampaignCreationTemplate(selected.templateId);
              notify('Campaign template deleted.');
            } catch (error) { notify(error?.message || String(error), 'error'); }
            finally { button.disabled = false; }
          } }, 'Delete template')
        )
      );
      return section;
    }

    function renderWizard() {
      const S = app.state;
      const draft = ensureSetupDraft(S);
      // Autosave listeners below must use the active Creation Studio mode.
      // Keep the mapping local to this render so event callbacks never depend
      // on an undeclared/free `mode` identifier.
      const mode = app.setupMode === 'advanced' ? 'custom' : app.setupMode === 'ai' ? 'ai_assisted' : 'guided';
      const preset = getWorld(S);
      const foundation = UWE_WORLD_FOUNDATIONS[draft.worldFoundationId] || UWE_WORLD_FOUNDATIONS[foundationIdForWorld(preset, draft)];
      const pool = getPresetCreationPool(preset);
      const gDict = getUIStrings(S);
      const schema = getCreationSchema(preset);
      const L = schema.labels;
      const archetypeList = getCanonicalArchetypeOptions(schema);
      const box = h('div');

      box.className = 'uwe-creation-studio';
      const modeCopy = app.setupMode === 'basic'
        ? ['GUIDED BUILDER', 'A step-by-step ten-stage path with curated prompts and sensible defaults. Complete stages in order, and revisit earlier choices whenever you like.']
        : app.setupMode === 'advanced'
          ? ['CUSTOM BUILDER', 'A free-navigation workspace. Jump to any stage, configure details in your preferred order, and control every available setting.']
          : ['AI WORLD DESIGNER', 'Describe the campaign you want. Generated world details stay proposals until you accept them.'];
      box.append(
        h('section', { class: 'uwe-studio-hero' },
          h('div', { class: 'uwe-studio-hero-top' },
            h('div', { class: 'uwe-studio-mark' }, 'UWE'),
            h('div', { class: 'uwe-studio-kicker' }, 'CAMPAIGN CREATION · V2.0 BETA')
          ),
          h('h1', { class: 'uwe-studio-title' }, 'Creation Studio'),
          h('p', { class: 'uwe-studio-subtitle' }, 'Shape a world, create its protagonists and companions, and define the first moment of your story.'),
          h('div', { class: 'uwe-studio-context' },
            h('span', {}, `${foundation?.name || 'Custom World'} · ${draft.worldName || preset.name || 'Untitled'}`),
            h('span', {}, 'ONE SHARED CAMPAIGN DRAFT')
          )
        ),
        h('section', { class: 'uwe-studio-mode-panel' },
          h('div', { class: 'uwe-studio-mode-heading' },
            h('div', {}, h('div', { class: 'hdr-kicker' }, 'CHOOSE YOUR WORKFLOW'), h('div', { class: 'uwe-studio-mode-title' }, modeCopy[0])),
            h('p', { class: 'm' }, modeCopy[1])
          ),
          h('div', { class: 'uwe-studio-modebar' },
            h('button', { class: 'uwe-studio-mode' + (app.setupMode === 'basic' ? ' active' : ''), onclick: () => setCreationMode('basic') },
              h('span', { class: 'uwe-studio-mode-icon' }, '✦'), h('span', {}, h('strong', {}, 'Guided'), h('small', {}, 'Step-by-step'))),
            h('button', { class: 'uwe-studio-mode' + (app.setupMode === 'advanced' ? ' active' : ''), onclick: () => setCreationMode('advanced') },
              h('span', { class: 'uwe-studio-mode-icon' }, '⚙'), h('span', {}, h('strong', {}, 'Custom'), h('small', {}, 'Free navigation'))),
            h('button', { class: 'uwe-studio-mode' + (app.setupMode === 'ai' ? ' active' : ''), onclick: () => setCreationMode('ai') },
              h('span', { class: 'uwe-studio-mode-icon' }, '✧'), h('span', {}, h('strong', {}, 'AI-assisted'), h('small', {}, 'Build from a brief')))
          )
        )
      );

      box.append(renderCreationDraftLifecycleTools(draft));
      scheduleCreationDraftRecoveryCheck();

      const _listed = new Set(PRESET_CATEGORIES.flatMap(c => c.ids));
      const _groups = [...PRESET_CATEGORIES, { label: 'Other', ids: Object.keys(PRESETS).filter(id => !_listed.has(id)) }].filter(c => c.ids.some(id => PRESETS[id]));
      const presetSel = h('select', {}, ..._groups.map(c => h('optgroup', { label: c.label }, ...c.ids.filter(id => PRESETS[id]).map(id => h('option', { value: id }, `${PRESETS[id].name} \u2014 ${PRESETS[id].genre}`)))));
      presetSel.value = preset.id === 'custom_blend' ? 'blank' : (basePresetIdOf(preset) || 'blank');
      presetSel.onchange = () => {
        const previousPreset = clone(getWorld(S));
        const previousSourceId=basePresetIdOf(previousPreset)||'blank';
        const nextPreset = clone(PRESETS[presetSel.value] || PRESETS.blank);
        S.worldConfig = nextPreset;
        S._setupDraft = transitionCreationDraft(draft, previousPreset, nextPreset, 'Standard');
        S._setupDraft.worldFoundationId = foundationIdForWorld(nextPreset, S._setupDraft);
        const progression=S._setupDraft.worldComposition?.progression||{};
        const oldDefault=UWE_LEGACY_PROGRESSION_SOURCE_MAP[previousSourceId]||UWE_LEGACY_PROGRESSION_SOURCE_MAP.blank;
        if(!progression.primary||progression.primary===oldDefault){
          S._setupDraft.worldComposition={...(S._setupDraft.worldComposition||{}),progression:{...progression,primary:UWE_LEGACY_PROGRESSION_SOURCE_MAP[presetSel.value]||UWE_LEGACY_PROGRESSION_SOURCE_MAP.blank}};
        }
        S._keepDraft = null;
        app.applyAppearance();
        app.paint();
      };

      const quickStartEntry = h('section',{class:'card uwe-quick-start-entry'},
        h('div',{},h('div',{class:'hdr-kicker'},'SEPARATE FAST PATHWAY'),h('h2',{},'Quick Start'),h('p',{class:'m'},'Choose a name, age, gender and world. UWE fills a balanced starting profile and opens the campaign immediately.')),
        h('button',{type:'button',class:'btn',onclick:()=>{app._quickStartActive=true;app.paint();}},'Start with Quick Start')
      );
      if (app._quickStartActive) {
        // Quick Start is a separate route, not another Creation Studio mode.
        if (box.children?.[1]) box.children[1].remove();
        const nameInput=h('input',{type:'text',maxlength:'120',value:draft.name||'',placeholder:'Character name',autocomplete:'off',oninput:e=>{draft.name=e.target.value;}});
        const ageInput=h('input',{type:'number',min:'1',max:'100000',step:'1',value:String(draft.age||18),oninput:e=>{draft.age=e.target.value;}});
        const genderOptions=getSystemGenderOptions(S);
        if(draft.gender&&!genderOptions.includes(draft.gender))genderOptions.splice(1,0,draft.gender);
        const genderInput=h('select',{onchange:e=>{draft.gender=e.target.value;}},...genderOptions.map(value=>h('option',{value},value)));genderInput.value=draft.gender||'Unspecified';
        const quickCard=h('section',{class:'card uwe-quick-start-card'},
          h('div',{class:'hdr-kicker'},'QUICK START · FOUR CHOICES'),h('h2',{},'Begin a new campaign'),
          h('p',{class:'m'},'No archetype, profession, skills, modifiers, objectives or background configuration is required. Generated details remain editable after launch.'),
          h('div',{class:'uwe-quick-start-fields'},
            h('label',{},'Character name',nameInput),
            h('label',{},'Age',ageInput),
            h('label',{},'Gender',genderInput)
          ),
          renderWorldFoundationPicker(draft),
          h('div',{class:'uw-toolbar uwe-quick-start-actions'},
            h('button',{type:'button',class:'btn g',onclick:()=>{app._quickStartActive=false;app.paint();}},'Back to Creation Studio'),
            h('button',{type:'button',class:'btn',onclick:async event=>{
              const name=String(nameInput.value||'').trim();
              const age=Number(ageInput.value);
              if(!name){notify('Enter a character name to continue.','error');nameInput.focus();return;}
              if(!Number.isFinite(age)||age<1||age>100000){notify('Age must be between 1 and 100,000.','error');ageInput.focus();return;}
              const worldId=foundationIdForWorld(getWorld(app.state),draft);
              if(!UWE_WORLD_FOUNDATIONS[worldId]){notify('Choose a valid world foundation.','error');return;}
              const ready=prepareUweQuickStartDraft(draft,getWorld(app.state),{name,age,gender:genderInput.value,foundationId:worldId});
              app.state._setupDraft=ready;
              const button=event.currentTarget;button.disabled=true;button.textContent='Preparing campaign…';
              try{app._quickStartActive=false;await launchCampaignFromDraft(ready,getWorld(app.state),'quick_start');}
              catch(error){app._quickStartActive=true;button.disabled=false;button.textContent='Start Campaign';notify(error?.message||String(error),'error');app.paint();}
            }},'Start Campaign')
          )
        );
        box.append(quickCard);
        return box;
      }
      box.append(quickStartEntry);

      const extraAmbitions = [...new Set([...(schema.ambitions || []), ...CORE_AMBITIONS])];
      const extraTemperaments = [...new Set([...(schema.temperaments || []), ...CORE_TEMPERAMENTS])];

      if (app.setupMode === 'advanced' || app.setupMode === 'basic') {
        const guided = app.setupMode === 'basic';
        // Explicit stage catalogue: independent of genre skins and legacy gridTopics.
        // Guided mode changes the amount of guidance, never hides creation sections.
        const topics = [
          { id:'foundation', icon:'🌍', name:'World Foundation', hint:'Choose the underlying foundation and define its universal identity, scale and tone.' },
          { id:'modifiers', icon:'⚙️', name:'World Modifiers', hint:'Add optional systems, conditions and genre modifiers to the foundation.' },
          { id:'premise', icon:'📖', name:'Story Premise', hint:'Choose the campaign premise and objectives; define world premise, rules and canon.' },
          { id:'archetype', icon:'🎭', name:'Protagonist Archetype', hint:'Choose the protagonist role and core build direction.' },
          { id:'identity', icon:'🧑', name:'Character Identity & Background', hint:'Set name, age, identity, appearance, personality and background.' },
          { id:'progression', icon:'📈', name:'Progression & Abilities', hint:'Configure advancement, attributes, abilities, techniques and starting gear.' },
          { id:'starting_situation', icon:'🧭', name:'Starting Situation & Affiliations', hint:'Choose starting location, origin, affiliations, party relationships and opening circumstances.' },
          { id:'advantages', icon:'✦', name:'Special Advantages', hint:'Configure unique advantages, custom character/world options and special permissions.' },
          { id:'narrative', icon:'✍️', name:'Narrative Configuration', hint:'Set narrative style, prose preferences, pacing and scene emphasis.' },
          { id:'review', icon:'✓', name:'Review & Launch', hint:'Review the campaign blueprint and validate it before launch.' }
        ];
        const legacyStageMap = { world:'foundation', canon:'premise', abilities:'progression', location:'starting_situation', origin:'starting_situation', bonds:'starting_situation', opening:'starting_situation' };
        if (legacyStageMap[app.setupStep]) app.setupStep = legacyStageMap[app.setupStep];
        if (!topics.some(t => t.id === app.setupStep)) app.setupStep = 'foundation';
        const stageNames = Object.fromEntries(topics.map(t => [t.id, [t.name, t.hint, t.icon]]));
        const activeTopic = topics.find(t => t.id === app.setupStep) || topics[0];
        const stepIdx = topics.findIndex(t => t.id === app.setupStep);
        const stepNo = stepIdx + 1;
        const stageNav = h('nav', { class: 'uwe-stage-nav', 'aria-label': 'Campaign creation stages' },
          h('div', { class: 'uwe-stage-nav-head' },
            h('span', { class: 'hdr-kicker' }, guided ? 'GUIDED JOURNEY' : 'CUSTOM WORKSPACE'),
            h('strong', {}, `${stepNo} of ${topics.length} stages`)
          ),
          ...topics.map((t, i) => {
            const meta = stageNames[t.id] || [t.name, t.hint, t.icon || '•'];
            return h('button', { type: 'button', disabled: guided && i > stepIdx, 'aria-disabled': guided && i > stepIdx ? 'true' : 'false', title: guided && i > stepIdx ? 'Continue through the guided steps to unlock this stage.' : `Open ${t.name}`, class: 'uwe-stage-link' + (app.setupStep === t.id ? ' active' : '') + (i < stepIdx ? ' visited' : '') + (guided && i > stepIdx ? ' locked' : ''), onclick: () => { if (guided && i > stepIdx) return; app.setupStep = t.id; app.paint(); } },
              h('span', { class: 'uwe-stage-number' }, i < stepIdx ? '✓' : String(i + 1).padStart(2, '0')),
              h('span', { class: 'uwe-stage-link-copy' }, h('strong', {}, meta[0]), h('small', {}, meta[1])),
              h('span', { class: 'uwe-stage-icon' }, meta[2])
            );
          }),
          h('div', { class: 'uwe-stage-nav-foot' }, guided ? 'Guided path · complete each stage in sequence; previous stages stay editable' : 'Custom workspace · jump to any stage and configure in any order')
        );
        const stageHeading = h('div', { class: 'uwe-stage-heading' },
          h('div', {}, h('div', { class: 'hdr-kicker' }, `STAGE ${String(stepNo).padStart(2,'0')} / ${String(topics.length).padStart(2,'0')} · ${guided ? 'GUIDED' : 'CUSTOM'}`),
            h('h2', {}, (stageNames[app.setupStep] || [activeTopic.name])[0]),
            h('p', {}, (stageNames[app.setupStep] || [null, activeTopic.hint])[1]),
            h('p', { class: 'uwe-workflow-mode-note' }, guided ? 'Guided mode: follow the recommended order, use curated prompts and defaults, and move forward one stage at a time. You can revisit completed stages.' : 'Custom mode: jump directly to any stage, configure details in your preferred order, and resolve choices yourself.')),
          h('div', { class: 'uwe-stage-heading-icon' }, (stageNames[app.setupStep] || [null,null,activeTopic.icon])[2] || '✦')
        );
        const panel = h('div', { class: 'uw-card', style: 'margin-bottom:var(--sp-2)' },
          h('div', { class: 'hdr-kicker' }, `${activeTopic.name.toUpperCase()} \u00b7 STEP ${stepNo}/${topics.length}`),
          uwProgress(stepNo, topics.length, 'steps'),
          h('div', { class: 'm', style: 'margin-bottom:10px' }, activeTopic.hint)
        );

        // Each stage owns its renderer. The shared draft is the only data contract.
        const factionCombo = makeDropdownWithTextInput(
          schema.factions,
          () => draft.factionName,
          (val) => { draft.factionName = val; },
          'Custom faction / sect / guild...'
        );
        const factionRanks = preset.factionRanks || ['Outsider', 'Initiate', 'Member', 'Senior', 'Elder', 'Leader'];
        const rankCombo = makeDropdownWithTextInput(
          factionRanks,
          () => draft.factionRank,
          (val) => { draft.factionRank = val; },
          'Custom starting rank...'
        );
        const stageRenderers = {
          foundation: () => {
          appendNonNull(panel,
            wrapCreationSection('world-foundation','World Foundation',renderWorldFoundationPicker(draft),UWE_WORLD_FOUNDATIONS[foundationIdForWorld(getWorld(app.state),draft)]?.name||'Choose the underlying world','🌍',true),
            wrapCreationSection('universal-settings','Universal World Settings',renderUniversalSettingsCard(draft, preset, presetSel, false),'Scale, tone and baseline settings','☷',false),
            wrapCreationSection('genre-forge','Genre & Foundation Details',renderGenreForgeCard(draft, preset),'Custom genre-specific configuration','✧',false)
          );
          },
          modifiers: () => {
            appendNonNull(panel,
              wrapCreationSection('world-modifiers','World Modifiers & Systems',renderWorldModifierPicker(draft),'Optional rules, conditions and world systems','⚙️',true)
            );
          },
          premise: () => {
          const rulesTa = h('textarea', { style: 'min-height:150px', placeholder: 'Write or customize world rules, magic/tech laws, and canon...' }, draft.worldRules);
          rulesTa.oninput = () => { draft.worldRules = rulesTa.value; };
          const premiseTa = h('textarea', { style: 'min-height:96px', placeholder: 'The campaign premise and setting overview...' }, draft.worldPremise || '');
          premiseTa.oninput = () => { draft.worldPremise = premiseTa.value; };
          const lore = preset.lore || null;
          appendNonNull(panel,
            wrapCreationSection('story-premises','Story Premises',renderStoryPremisePicker(draft),'Narrative engines and campaign setup','📖',true),
            wrapCreationSection('campaign-objectives','Campaign Objectives',renderCampaignObjectivePicker(draft),'Primary and secondary goals','🎯',false),
            wrapCreationSection('world-premise','World Premise',h('div',{},h('label',{},'World Premise (Custom)'),premiseTa),'Custom setting overview and premise','🧭',true),
            lore?.canon?.length ? wrapCreationSection('preset-canon','Preset Canon & Lore',h('div', { class: 'card elev genre-card', style: 'margin:10px 0;padding:10px' },
              h('div', { class: 'hdr-kicker', style: 'margin-bottom:4px' }, `${String(preset.genre || 'Genre').toUpperCase()} \u00b7 PRESET CANON`),
              h('div', { class: 'm', style: 'margin-bottom:6px;font-size:11px' }, 'Fixed facts of this world. The narrator always receives them; write your own rules below to extend or override.'),
              h('ul', { style: 'margin:0;padding-left:18px;font-size:12px;line-height:1.5' }, ...lore.canon.map(x => h('li', {}, x))),
              lore.tone ? h('div', { class: 'm', style: 'margin-top:6px' }, h('strong', {}, 'Tone: '), lore.tone) : null,
              lore.tropes?.length ? h('div', { class: 'm', style: 'margin-top:2px' }, h('strong', {}, 'Common tropes: '), lore.tropes.join(' \u00b7 ')) : null
            ),`${lore.canon.length} canon entries`,'📜',false) : null,
            wrapCreationSection('world-rules','World Rules, Laws & Canon',h('div',{},h('label',{},'World Rules, Laws & Canon (Custom)'),rulesTa,h('button', {
              class: 'btn g sm',
              onclick: () => {
                rulesTa.value = preset.defaultRules || '';
                draft.worldRules = rulesTa.value;
                premiseTa.value = preset.lore?.premise || '';
                draft.worldPremise = premiseTa.value;
                notify('Reset premise and rules to preset default');
              }
            }, 'Restore Preset Premise & Rules')),'Custom rules, laws and overrides','📜',false),
            wrapCreationSection('world-document-import','Import World from Document',h('div', { class: 'card elev', style: 'margin-top:12px;padding:10px' },
              h('div', { class: 'hdr-kicker' }, 'IMPORT WORLD FROM DOCUMENT'),
              h('div', { class: 'm', style: 'margin:4px 0 8px' }, 'Import a JSON, DOCX, Markdown or TXT world bible. JSON keys and document headings become keyed lore entries; premise and rules sections also populate the world blueprint.'),
              (() => {
                const importInput = h('input', { type: 'file', accept: '.json,.docx,.md,.markdown,.txt,application/json,text/plain', style: 'display:none' });
                const status = h('div', { class: 'm', style: 'margin-top:6px;font-size:11px' }, 'No document imported in this setup yet.');
                importInput.onchange = async () => {
                  const file = importInput.files?.[0]; if (!file) return;
                  try {
                    if (Number(file.size) > 20 * 1024 * 1024) throw new Error('Document exceeds the 20 MB import limit.');
                    const sections = await extractDocumentSections(file);
                    if (!sections.length) throw new Error('No readable sections found.');
                    const { premise, rules } = classifyImportedSections(sections);
                    if (premise.length) draft.worldPremise = appendUniqueCanon(draft.worldPremise, premise);
                    if (rules.length) draft.worldRules = appendUniqueCanon(draft.worldRules, rules);
                    const prepared = makeLoreRecords(sections, file.name);
                    const merged = mergeUniqueLore(draft.importedLore || [], prepared);
                    draft.importedLore = merged.list;
                    if (premise.length && !draft.openingNotes?.trim()) draft.openingNotes = `World premise:\n${premise.join('\n\n')}`;
                    rulesTa.value = draft.worldRules || '';
                    status.textContent = `${sections.length} sections read; ${merged.added.length} new keyed lore entries prepared. Premise and rules were added to the blueprint where matching sections were found.`;
                    notify(`Imported ${sections.length} world sections`);
                  } catch (err) { status.textContent = `Import failed: ${err.message}`; notify(`Document import failed: ${err.message}`); }
                  finally { importInput.value = ''; }
                };
                return h('div', {},
                  h('button', { type: 'button', class: 'btn sm', onclick: () => importInput.click() }, '📄 Import World Document'),
                  importInput, status
                );
              })()
            ),'JSON, DOCX, Markdown or TXT world bible','📄',false)
          );
        
          },
          progression: () => {
          const optsA = preset.traits?.optionsA || [];
          const optsB = preset.traits?.optionsB || [];

          const bodyCombo = makeDropdownWithTextInput(
            pool.bodies,
            () => draft.body,
            (val) => { draft.body = val; },
            'Custom starting body...'
          );
          const aptCombo = makeDropdownWithTextInput(
            pool.aptitudes,
            () => draft.aptitude,
            (val) => { draft.aptitude = val; },
            'Custom starting aptitude...'
          );
          const techCombo = makeDropdownWithTextInput(
            pool.techniques,
            () => draft.startingTechnique,
            (val) => { draft.startingTechnique = val; },
            'Custom starting technique...'
          );

          const comboA = makeDropdownWithTextInput(
            pool.traitsA,
            () => draft.traitA,
            (val) => { draft.traitA = val; },
            `Custom ${preset.traits?.labelA || 'primary trait'}...`
          );
          const comboB = makeDropdownWithTextInput(
            pool.traitsB,
            () => draft.traitB,
            (val) => { draft.traitB = val; },
            `Custom ${preset.traits?.labelB || 'secondary trait'}...`
          );

          // Phase F: progression is selected as independent primary, secondary and social frameworks.
          const baseProgressionSource=basePresetIdOf(preset)||preset.uiBase||preset.id||'blank';
          const foundationId=draft.worldFoundationId||foundationIdForWorld(getWorld(app.state),draft)||'custom';
          const foundationProgression=UWE_WORLD_FOUNDATIONS?.[foundationId]?.progression||[];
          const recommendedFrameworks=foundationProgression.map(id=>UWE_PROGRESSION_FRAMEWORKS[id]).filter(Boolean);
          const recommendedPrimary=recommendedFrameworks.find(item=>item.trackType==='primary'&&item.advancement?.method==='experience');
          const recommendedSecondary=recommendedFrameworks.find(item=>item.trackType==='secondary');
          const recommendedSocial=recommendedFrameworks.find(item=>item.trackType==='social');
          const progressionSelection={...(draft.worldComposition?.progression||{})};
          if(!progressionSelection.primary) progressionSelection.primary=recommendedPrimary?.id||UWE_LEGACY_PROGRESSION_SOURCE_MAP[baseProgressionSource]||UWE_LEGACY_PROGRESSION_SOURCE_MAP.blank;
          if(!progressionSelection.secondary) progressionSelection.secondary=recommendedSecondary?.id||'skill_mastery';
          if(!progressionSelection.social&&recommendedSocial) progressionSelection.social=recommendedSocial.id;
          draft.worldComposition={...(draft.worldComposition||{}),progression:progressionSelection};
          const progressionFrameworks=Object.values(UWE_PROGRESSION_FRAMEWORKS||{});
          const primaryFrameworks=progressionFrameworks.filter(item=>item.trackType==='primary'&&item.advancement?.method==='experience').sort((a,b)=>a.name.localeCompare(b.name));
          const secondaryFrameworks=progressionFrameworks.filter(item=>item.trackType==='secondary').sort((a,b)=>a.name.localeCompare(b.name));
          const socialFrameworks=progressionFrameworks.filter(item=>item.trackType==='social').sort((a,b)=>a.name.localeCompare(b.name));
          const updateProgressionSlot=(slot,value)=>{const current=draft.worldComposition||{};draft.worldComposition={...current,progression:{...(current.progression||progressionSelection),[slot]:value}};app.paint();};
          const progressionSelect=(slot,label,options,emptyLabel='')=>{
            const value=progressionSelection[slot]||'';
            const selected=progressionFrameworks.find(item=>item.id===value);
            const select=h('select',{onchange:e=>updateProgressionSlot(slot,e.target.value)},...(emptyLabel?[h('option',{value:''},emptyLabel)]:[]),...options.map(item=>h('option',{value:item.id},item.name)));
            select.value=value;
            return h('div',{class:'uwe-progression-select'},h('label',{},label),select,selected?h('small',{class:'m'},`${selected.description||'No description.'} · ${selected.stages.length?`${selected.stages.length} stages`:'Open-ended'} · ${selected.advancement.method.replace(/_/g,' ')}`):h('small',{class:'m'},'No framework selected.'));
          };
          const progressionPanel=h('section',{class:'card uwe-progression-picker'},h('div',{class:'hdr-kicker'},'PHASE F · PROGRESSION ARCHITECTURE'),h('h3',{},'How does advancement work in this world?'),h('p',{class:'m'},'Primary advancement, individual skill mastery and institutional standing are separate systems. You can change each independently.'),
            progressionSelect('primary','Primary progression · character advancement',primaryFrameworks),
            progressionSelect('secondary','Secondary progression · skill and technique mastery',secondaryFrameworks),
            progressionSelect('social','Social progression · rank or reputation',socialFrameworks,'No social progression selected'),
            h('p',{class:'uwe-progression-note'},'Beta 2 currently runs experience-based primary advancement. Non-XP methods (practice, resource cost, achievement, examination, trial, recognition, hybrid and manual) are registered, but require the redesigned gameplay engine before they can drive primary advancement.')
          );

          appendNonNull(panel,
            wrapCreationSection('progression-frameworks','Progression Frameworks',progressionPanel,'Primary, skill and social progression','📈',true),
            wrapCreationSection('starting-attributes','Starting Attributes & Traits',h('div',{},
              h('div', { class: 'row' },
              h('div', {}, h('label', {}, L.body), bodyCombo.element),
              h('div', {}, h('label', {}, L.aptitude), aptCombo.element)
            ),
            h('div', { class: 'row' },
              h('div', {}, h('label', {}, L.technique), techCombo.element)
            ),
            h('label', {}, `${preset.traits?.labelA || 'Primary Trait'}`),
            comboA.element,
            h('label', {}, `${preset.traits?.labelB || 'Secondary Trait'}`),
            comboB.element,
            h('button', {
              class: 'btn g sm',
              style: 'margin-bottom:10px',
              onclick: () => {
                if (optsA.length) comboA.setValue(pickWeighted(optsA).name);
                else if (pool.traitsA.length) comboA.setValue(pool.traitsA[Math.floor(Math.random() * pool.traitsA.length)]);
                if (optsB.length) comboB.setValue(pickWeighted(optsB).name);
                else if (pool.traitsB.length) comboB.setValue(pool.traitsB[Math.floor(Math.random() * pool.traitsB.length)]);
                bodyCombo.setValue(pool.bodies[Math.floor(Math.random() * pool.bodies.length)]);
                aptCombo.setValue(pool.aptitudes[Math.floor(Math.random() * pool.aptitudes.length)]);
                notify('Rolled random body, aptitude & traits');
              }
            }, '🎲 Roll Random Body & Aptitudes'),
            renderSchemaExtras(draft, preset, '03')
            ),'Body, aptitude, profession, techniques and starting gear','✦',true)
          );
        
          },
          location: () => {
          const regCombo = makeDropdownWithTextInput(
            pool.regions,
            () => draft.region,
            (val) => { draft.region = val; },
            'Custom starting region or sector...'
          );
          const placeCombo = makeDropdownWithTextInput(
            pool.places,
            () => draft.place,
            (val) => { draft.place = val; },
            'Custom starting landmark, hall, or district...'
          );
          const dangerOptions = ['Safe', 'Low', 'Moderate', 'High', 'Forbidden / Extreme'];
          const dangCombo = makeDropdownWithTextInput(
            dangerOptions,
            () => draft.realmDanger || 'Moderate',
            (val) => { draft.realmDanger = val; },
            'Custom danger level...'
          );

          const rollLocationBtn = h('button', { class: 'btn g sm', type: 'button', onclick: () => { regCombo.setValue(randomFrom(pool.regions, draft.region)); placeCombo.setValue(randomFrom(pool.places, draft.place)); notify('Rolled a new starting region and place'); } }, '🎲 Randomize location');
          appendNonNull(panel,
            wrapCreationSection('starting-location','Starting Location & Danger',h('div',{},
              h('label', {}, L.region),regCombo.element,h('label', {}, L.place),placeCombo.element,rollLocationBtn,
              h('label', {}, 'Region Danger Level'),dangCombo.element,renderSchemaExtras(draft, preset, '04')
            ),'Region, place and danger level','📍',true)
          );
        
          },
          identity: () => {
          const nameIn = h('input', { value: draft.name, placeholder: 'Type character name or callsign...' });
          nameIn.oninput = () => { draft.name = nameIn.value; };
          const ageIn = h('input', { type: 'number', value: String(draft.age ?? 18) });
          ageIn.oninput = () => { draft.age = ageIn.value; };
          const genCombo = {element:makeGenderSelect(draft.gender,val=>{draft.gender=val;})};
          const archCombo = makeDropdownWithTextInput(
            archetypeList,
            () => draft.archetype,
            (val) => { draft.archetype = val; },
            'Custom personality / archetype...'
          );
          const tempCombo = makeDropdownWithTextInput(
            extraTemperaments,
            () => draft.temperament,
            (val) => { draft.temperament = val; },
            'Custom temperament...'
          );
          const ambCombo = makeDropdownWithTextInput(
            extraAmbitions,
            () => draft.ambition,
            (val) => { draft.ambition = val; },
            'Custom ambition...'
          );
          const appIn = h('input', { value: draft.appearance, placeholder: 'Describe appearance, aura, or signature look (custom)...' });
          appIn.oninput = () => { draft.appearance = appIn.value; };

          const rollNameBtn = h('button', { class: 'btn g sm', type: 'button', title: 'Generate a name using the selected naming convention', onclick: () => { const name = randomDraftName(draft, draft.name); nameIn.value = name; draft.name = name; notify(`Generated name: ${name}`); } }, '🎲 Random name');
          const basicIdentityFields=h('div',{class:'row'},
            h('div',{style:'flex:2;min-width:220px'},h('label',{},'Name (Custom)'),nameIn,rollNameBtn),
            h('div',{},h('label',{},'Age'),ageIn),
            h('div',{},h('label',{},'Gender'),genCombo.element)
          );
          if(draft.characterCreationMode==='quick') {
            appendNonNull(panel,
              wrapCreationSection('identity-profile','Identity & Personality',basicIdentityFields,'Name, age and gender','👤',true),
              wrapCreationSection('character-architecture','Character Structure & Party',renderCharacterArchitectureControls(draft),'Protagonist and party configuration','👥',false)
            );
          } else {
            appendNonNull(panel,
              wrapCreationSection('identity-profile','Identity & Personality',h('div',{},basicIdentityFields,
                h('div',{class:'row'},h('div',{},h('label',{},'Personality / Archetype'),archCombo.element),h('div',{},h('label',{},'Temperament'),tempCombo.element)),
                h('label',{},'Core Ambition'),ambCombo.element,
                h('label',{},'Appearance Notes (Custom)'),appIn,
                renderSchemaExtras(draft,preset,'05')
              ),'Name, age, gender, personality and appearance','👤',true),
              wrapCreationSection('character-architecture','Character Structure & Party',renderCharacterArchitectureControls(draft),'Protagonist and party configuration','👥',false)
            );
          }
        
          },
          origin: () => {
          const origins = preset.origins || [{ name: 'Newcomer' }];
          const origCombo = makeDropdownWithTextInput(
            origins,
            () => draft.originName,
            (val) => { draft.originName = val; },
            'Custom starting origin...'
          );
          appendNonNull(panel,
            wrapCreationSection('origin-background','Origin & Background',h('div',{},
              h('label', {}, L.origin),origCombo.element,
              renderSchemaExtras(draft, preset, '06')
            ),'Personal origin, upbringing and background','🧭',true)
          );
        
          },
          bonds: () => {
          const houseIn = h('input', { value: draft.houseName, placeholder: 'Type clan, house, family, or crew name (custom)...' });
          houseIn.oninput = () => { draft.houseName = houseIn.value; };
          const spIn = h('input', { value: draft.startingSpouse, placeholder: 'Type starting spouse or partner name (custom)...' });
          spIn.oninput = () => { draft.startingSpouse = spIn.value; };
          const bondIn = h('input', { value: draft.startingBondName, placeholder: 'Type ally, mentor, or rival name (custom)...' });
          bondIn.oninput = () => { draft.startingBondName = bondIn.value; };
          const roleCombo = makeDropdownWithTextInput(
            BOND_TYPES,
            () => draft.startingBondRole || 'ally',
            (val) => { draft.startingBondRole = val; },
            'Custom relationship role...'
          );
          const assetIn = h('input', { value: draft.startingAsset, placeholder: 'Type starting estate, workshop, ship, or venture (custom)...' });
          assetIn.oninput = () => { draft.startingAsset = assetIn.value; };
          const startingGear = makeDropdownWithTextInput(schema.gear, () => draft.startingItem, val => { draft.startingItem = val; }, 'Custom starting gear / relic...');

          const rollSpouseBtn = h('button', { class: 'btn g sm', type: 'button', onclick: () => { spIn.value = randomDraftName(draft, draft.startingSpouse); draft.startingSpouse = spIn.value; } }, '🎲 Random name');
          const rollBondBtn = h('button', { class: 'btn g sm', type: 'button', onclick: () => { bondIn.value = randomDraftName(draft, draft.startingBondName); draft.startingBondName = bondIn.value; } }, '🎲 Random name');
          appendNonNull(panel,
            wrapCreationSection('starting-family-bonds','Family & Personal Bonds',h('div',{},
              h('label', {}, L.house),houseIn,h('label', {}, 'Starting Spouse / Partner (Custom)'),spIn,rollSpouseBtn,
              h('div', { class: 'row' },h('div', {}, h('label', {}, L.bond), bondIn, rollBondBtn),h('div', {}, h('label', {}, 'Bond Type'), roleCombo.element))
            ),'Family, partners, allies, mentors and rivals','🤝',true),
            wrapCreationSection('starting-assets','Starting Assets & Equipment',h('div',{},
              h('label', {}, L.venture),assetIn,h('label',{},L.gear),startingGear.element,renderSchemaExtras(draft, preset, '07')
            ),'Holdings, property, ventures and starting equipment','🎒',true)
          );
        
          },
          opening: () => {
          const hookOptions = schema.hooks;
          const notesTa = h('textarea', { style: 'min-height:130px', placeholder: 'Type your custom opening scene, inciting hook, or immediate situation...' }, draft.openingNotes);
          notesTa.oninput = () => { draft.openingNotes = notesTa.value; };
          const scenarioSelection = draft.worldComposition?.startingScenario || '';
          const scenarioRegistry = Object.values(UWE_STARTING_SCENARIOS);
          const scenarioCategoryNames = {ordinary:'Ordinary Life',arrival:'Extraordinary Arrival',temporal:'Temporal',survival:'Survival',conflict:'Conflict',political:'Political',exploration:'Exploration',economic:'Economic',settlement:'Settlement',supernatural:'Supernatural',mystery:'Mystery',underworld:'Criminal & Underworld',organization:'Organizations'};
          const scenarioQuery=String(draft.scenarioSearch||'').trim().toLowerCase(),scenarioCategory=draft.scenarioCategory||'all',scenarioSort=draft.scenarioSort||'name';
          const scenarioCategories=[...new Set(scenarioRegistry.map(x=>x.category||'general'))].sort();
          const visibleScenarios=scenarioRegistry.filter(x=>(scenarioCategory==='all'||(x.category||'general')===scenarioCategory)&&(!scenarioQuery||`${x.name} ${x.description||''} ${x.category||''} ${(x.tags||[]).join(' ')}`.toLowerCase().includes(scenarioQuery)));
          visibleScenarios.sort((a,b)=>scenarioSort==='category'?(String(scenarioCategoryNames[a.category]||a.category).localeCompare(String(scenarioCategoryNames[b.category]||b.category))||a.name.localeCompare(b.name)):a.name.localeCompare(b.name));
          const scenarioCards = visibleScenarios.map(scenario => {
            const compatible = scenario.compatibleWorlds === '*' || scenario.compatibleWorlds.includes(draft.worldFoundationId || foundationIdForWorld(getWorld(app.state), draft));
            const active = scenarioSelection === scenario.id;
            const blocked = !compatible && scenario.compatibilityMode === 'blocked';
            const guidedWarning = !compatible && !blocked;
            return h('button', { type:'button', class:'uwe-scenario-card' + (active ? ' active' : '') + (blocked ? ' incompatible' : '') + (guidedWarning ? ' guided-warning' : ''), 'aria-pressed':active?'true':'false', disabled:blocked&&!active,
              onclick:() => { const current=draft.worldComposition||{};draft.worldComposition={...current,startingScenario:active?'':scenario.id};app.paint(); }
            },h('strong',{},scenario.name),h('small',{},scenario.description),h('span',{class:'uwe-catalogue-meta'},scenarioCategoryNames[scenario.category]||scenario.category),scenario.requires?.length?h('em',{},`Requires ${scenario.requires.map(id=>UWE_STORY_PREMISES[id]?.name||UWE_WORLD_MODIFIERS[id]?.name||id).join(', ')}`):null,
              blocked?h('em',{},'Blocked for this foundation'):guidedWarning?h('em',{class:'uwe-modifier-guided-note'},'Unusual opening · allowed with review'):null);
          });
          const scenarioResult = resolveUweWorldComposition({ ...(draft.worldComposition || {}), worldId:draft.worldFoundationId || foundationIdForWorld(getWorld(app.state), draft) });
          const scenarioErrors = scenarioResult.issues.filter(issue => issue.severity === 'error');
          appendNonNull(panel,
            wrapCreationSection('starting-scenario','Starting Scenario',h('section', { class:'uwe-scenario-picker', 'aria-label':'Starting scenarios' },
              h('div', { class:'hdr-kicker' }, 'STARTING SCENARIO'), h('h3', {}, 'Where does the story begin?'),
              h('p', {}, 'Choose one opening situation, or leave it unset and write your own.'),
              h('label',{},'Custom starting situation (optional)'),
              h('textarea',{placeholder:'Describe the protagonist’s initial circumstances...',oninput:event=>{draft.worldComposition={...(draft.worldComposition||{}),customStartingScenarioText:event.target.value.slice(0,2000)};},style:'min-height:68px'},draft.worldComposition?.customStartingScenarioText||''),
              scenarioSelection ? h('div',{class:'uwe-catalogue-selected'},h('strong',{},'Selected starting scenario'),h('span',{},UWE_STARTING_SCENARIOS[scenarioSelection]?.name||scenarioSelection),h('button',{type:'button',class:'btn sm',onclick:()=>{draft.worldComposition={...(draft.worldComposition||{}),startingScenario:''};app.paint();}},'Clear selection')) : h('div',{class:'uwe-catalogue-empty'},'No starting scenario selected.'),
              h('div',{class:'uwe-catalogue-toolbar'},h('input',{type:'search',value:scenarioQuery,placeholder:'Search starting scenarios, descriptions or tags…','data-qol-input':'scenarioSearch',oninput:e=>updateCatalogueSearch(draft,'scenarioSearch',e)}),h('select',{value:scenarioCategory,onchange:e=>{draft.scenarioCategory=e.target.value;app.paint();}},h('option',{value:'all'},'All categories'),...scenarioCategories.map(id=>h('option',{value:id},scenarioCategoryNames[id]||id))),h('select',{value:scenarioSort,onchange:e=>{draft.scenarioSort=e.target.value;app.paint();}},h('option',{value:'name'},'Sort: A–Z'),h('option',{value:'category'},'Sort: Category'))),
              scenarioCards.length?h('div',{class:'uwe-scenario-grid'},...scenarioCards):h('div',{class:'uwe-catalogue-empty'},'No starting scenarios match these filters.'),
              scenarioErrors.length ? h('div', { class:'uwe-composition-issues', role:'alert' }, h('strong', {}, 'Starting scenario requirements'), ...scenarioErrors.map(issue => h('div', {}, issue.message))) :
                (scenarioSelection ? h('div', { class:'uwe-composition-valid', role:'status' }, 'Starting scenario requirements satisfied.') : null),
              scenarioResult.warnings?.length ? h('div',{class:'uwe-composition-warnings',role:'status'},h('strong',{},'Starting scenario guidance'),...scenarioResult.warnings.map(issue=>h('div',{},issue.message))) : null
            ),'Choose an opening situation','🎬',true),
            wrapCreationSection('opening-event','Opening Event',renderOpeningEventPicker(draft),'The incident that starts the active story','⚡',false),
            wrapCreationSection('opening-hook-notes','Custom Opening Hook & Scene',h('div',{},
              h('label', {}, L.hook),makeOptionChips(hookOptions, () => notesTa.value, (val) => { notesTa.value = val; draft.openingNotes = val; }),
              h('button', { class: 'btn g sm', type: 'button', onclick: () => { const hook = randomFrom(hookOptions, draft.openingNotes); if (hook) { notesTa.value = hook; draft.openingNotes = hook; } } }, '🎲 Random opening hook'),notesTa,renderSchemaExtras(draft, preset, '08')
            ),'Custom opening scene and hook details','✍️',true)
          );
        
          },
        };
        // Until the remaining mixed legacy sections are fully separated, keep their
        // existing controls reachable under the closest semantic stage. The first
        // three stages above are genuinely split and no longer share a renderer.
        stageRenderers.archetype = () => appendNonNull(panel,
          renderCharacterArchitectureControls(draft, 'archetype')
        );
        stageRenderers.identity = () => appendNonNull(panel,
          renderCharacterArchitectureControls(draft, 'identity')
        );
        stageRenderers.starting_situation = () => {
          stageRenderers.location();
          stageRenderers.origin();
          stageRenderers.bonds();
          appendNonNull(panel,
            wrapCreationSection('starting-affiliations','Organizational Affiliations',h('div',{},
              h('p',{class:'m'},'Record memberships, organizational roles and standing separately from personal relationships.'),
              h('label',{},L.faction),factionCombo.element,
              h('label',{},L.rank),rankCombo.element,
              renderSchemaExtras(draft, preset, 'unmapped'),
              renderCharacterArchitectureControls(draft,'affiliations')
            ),'Factions, guilds, houses, institutions and other memberships','🏛️',true),
            wrapCreationSection('starting-resources','Starting Resources',renderCharacterArchitectureControls(draft,'resources'),'Currency, property, equipment, services, obligations and other starting resources','💰',true),
            wrapCreationSection('starting-companions','Starting Companions',renderCharacterArchitectureControls(draft,'companions'),'Optional AI-controlled companions who begin with the party','👥',true),
            wrapCreationSection('starting-relationships','Starting Relationships',renderCharacterArchitectureControls(draft,'relationships'),'One unified editor for relationships among player characters and companions','💞',true)
          );
          stageRenderers.opening();
        };
        // Special advantages have their own semantic owner. Starting family,
        // social bonds and holdings remain with the starting situation.
        stageRenderers.advantages = () => appendNonNull(panel,
          renderSpecialAdvantagesEditor(draft,preset),
          renderAdaptiveCreationFields(draft,preset),
          renderCheatCard(draft,preset)
        );
        stageRenderers.narrative = () => {
            const paceOptions = ['Brisk & Action-Driven', 'Balanced', 'Slow-Burn & Intrigue', 'High-Stakes Survival'];
            const paceCombo = makeDropdownWithTextInput(
              paceOptions,
              () => draft.pacing || 'Balanced',
              (val) => { draft.pacing = val; },
              'Custom pacing...'
            );
            const narrativeState = draft.worldComposition || {};
            const narrativePrefs=narrativeState.narrativePreferences&&typeof narrativeState.narrativePreferences==='object'?narrativeState.narrativePreferences:{perspective:'second_person',tense:'present',viewpoint:'protagonist_limited',dialogueStyle:'natural',playerAgency:'strict',content:{violence:'moderate',romance:'fade_to_black',horror:'atmospheric',language:'natural'},avoidThemes:[],notes:''};
            const updateNarrativePreference=(key,value)=>{draft.worldComposition={...(draft.worldComposition||{}),narrativePreferences:{...(draft.worldComposition?.narrativePreferences||narrativePrefs),[key]:value}};app.paint();};
            const narrativeSelect=(label,key,options)=>h('label',{},label,h('select',{value:narrativePrefs[key]||options[0][0],onchange:event=>updateNarrativePreference(key,event.target.value)},...options.map(([value,name])=>h('option',{value},name))));
            const contentSelect=(label,key,options)=>h('label',{},label,h('select',{value:narrativePrefs.content?.[key]||options[0][0],onchange:event=>{draft.worldComposition={...(draft.worldComposition||{}),narrativePreferences:{...narrativePrefs,content:{...(narrativePrefs.content||{}),[key]:event.target.value}}};app.paint();}},...options.map(([value,name])=>h('option',{value},name))));
            const avoidThemes=h('textarea',{style:'min-height:72px',value:(narrativePrefs.avoidThemes||[]).join('\n'),placeholder:'One theme per line to avoid or keep off-screen…',oninput:event=>{draft.worldComposition={...(draft.worldComposition||{}),narrativePreferences:{...narrativePrefs,avoidThemes:event.target.value.split(/\r?\n/).map(x=>x.trim()).filter(Boolean).slice(0,20)}};}});
            const narrativeNotes=h('textarea',{style:'min-height:72px',value:narrativePrefs.notes||'',placeholder:'Additional campaign-specific narrative boundaries or preferences…',oninput:event=>{draft.worldComposition={...(draft.worldComposition||{}),narrativePreferences:{...narrativePrefs,notes:event.target.value.slice(0,2000)}};}});
            const narrativePreferencesSection=h('section',{class:'card uwe-narrative-preferences',style:'padding:12px'},
              h('div',{class:'hdr-kicker'},'CAMPAIGN NARRATIVE CONTRACT'),
              h('p',{class:'m',style:'font-size:12px'},'These settings guide presentation and content boundaries for this campaign. They do not change simulation rules, character permissions or what the engine can commit.'),
              h('div',{class:'row'},
                narrativeSelect('Point of view','perspective',[['second_person','Second person (you)'],['first_person','First person (I)'],['third_person','Third person']]),
                narrativeSelect('Tense','tense',[['present','Present'],['past','Past']])
              ),
              h('div',{class:'row'},
                narrativeSelect('Viewpoint scope','viewpoint',[['protagonist_limited','Protagonist-limited'],['rotating_limited','Rotating limited viewpoints'],['omniscient','Omniscient narrator']]),
                narrativeSelect('Dialogue style','dialogueStyle',[['natural','Natural'],['formal','Formal'],['stylized','Stylized'],['minimal','Minimal']])
              ),
              narrativeSelect('Player agency','playerAgency',[['strict','Strict — never invent protagonist choices'],['guided','Guided — connective details only'],['cinematic','Cinematic — frame actions after player intent']]),
              h('p',{class:'m',style:'font-size:11px'},'All modes preserve the hard rule: the narrator never chooses the protagonist’s intentional actions or bypasses engine validation.'),
              h('div',{class:'hdr-kicker',style:'margin-top:12px'},'CONTENT PREFERENCES'),
              h('div',{class:'row'},
                contentSelect('Violence','violence',[['offscreen','Off-screen / implied'],['moderate','Moderate detail'],['intense','Intense fictional detail']]),
                contentSelect('Romance','romance',[['none','None'],['fade_to_black','Fade to black'],['on_page','On-page romance']])
              ),
              h('div',{class:'row'},
                contentSelect('Horror','horror',[['none','None'],['atmospheric','Atmospheric'],['intense','Intense']]),
                contentSelect('Language','language',[['clean','Clean'],['natural','Natural'],['strong','Strong']])
              ),
              h('label',{},'Themes to avoid or keep off-screen (one per line)'),avoidThemes,
              h('label',{},'Additional narrative notes'),narrativeNotes
            );
            const selectedNarrativeIds = Array.isArray(narrativeState.narrativeStyles) ? narrativeState.narrativeStyles : [];
            const narrativeProfiles = Object.values(UWE_NARRATIVE_PROFILES || {}).sort((a,b)=>a.name.localeCompare(b.name));
            const narrativeCards = narrativeProfiles.map(profile => {
              const active = selectedNarrativeIds.includes(profile.id);
              return h('button',{type:'button',class:'uwe-scenario-card'+(active?' active':''),'aria-pressed':active?'true':'false',onclick:()=>{const ids=new Set(selectedNarrativeIds);active?ids.delete(profile.id):ids.add(profile.id);draft.worldComposition={...(draft.worldComposition||{}),narrativeStyles:[...ids].slice(0,12)};app.paint();}},h('strong',{},profile.name),h('small',{},profile.description||''),h('span',{class:'uwe-catalogue-meta'},(profile.tags||[]).join(' · ')));
            });
            const narrativeDimensions = [...new Set(selectedNarrativeIds.flatMap(id=>Object.keys(UWE_NARRATIVE_PROFILES?.[id]?.controls||{})))].sort();
            const narrativeControlInputs = narrativeDimensions.map(key=>{
              const defaultValue = Math.round(selectedNarrativeIds.reduce((sum,id)=>sum+(Number(UWE_NARRATIVE_PROFILES?.[id]?.controls?.[key])||50),0)/Math.max(1,selectedNarrativeIds.filter(id=>UWE_NARRATIVE_PROFILES?.[id]?.controls?.[key]!==undefined).length));
              const current = Number(narrativeState.narrativeControls?.[key] ?? defaultValue);
              const label = key.replace(/([A-Z])/g,' $1').replace(/^./,x=>x.toUpperCase());
              const input = h('input',{type:'range',min:0,max:100,step:5,value:current,'aria-label':label,oninput:e=>{draft.worldComposition={...(draft.worldComposition||{}),narrativeControls:{...(draft.worldComposition?.narrativeControls||{}),[key]:Number(e.target.value)}};const out=e.target.parentElement.querySelector('output');if(out)out.textContent=e.target.value;}});
              return h('label',{class:'uwe-narrative-control'},h('span',{},label),input,h('output',{},String(current)));
            });
            const narrativeSection = h('section',{class:'uwe-scenario-picker uwe-narrative-picker','aria-label':'Narrative style'},h('div',{class:'hdr-kicker'},'NARRATIVE STYLE'),h('h3',{},'How should the story be told?'),h('p',{},'Select one or more presentation styles. These guide prose, pacing and scene emphasis; they do not alter simulation rules or outcomes.'),selectedNarrativeIds.length?h('div',{class:'uwe-catalogue-selected'},h('strong',{},'Selected styles'),h('span',{},selectedNarrativeIds.map(id=>UWE_NARRATIVE_PROFILES?.[id]?.name||id).join(' · ')),h('button',{type:'button',class:'btn sm',onclick:()=>{draft.worldComposition={...(draft.worldComposition||{}),narrativeStyles:[],narrativeControls:{}};app.paint();}},'Clear')):h('div',{class:'uwe-catalogue-empty'},'No style selected; balanced default will be used.'),h('div',{class:'uwe-scenario-grid'},...narrativeCards),narrativeControlInputs.length?h('div',{class:'uwe-narrative-controls'},h('strong',{},'Fine-tune selected styles'),...narrativeControlInputs):null);
            appendNonNull(panel,
              wrapCreationSection('narrative-preferences','Narrative Preferences',narrativePreferencesSection,'Viewpoint, player agency and content boundaries','🧭',true),
              wrapCreationSection('narrative-pacing','Narrative Pacing',h('div',{},
                h('p',{class:'m'},'Set the overall tempo of story progression. This affects narrative delivery, not simulation speed or world time.'),
                h('label',{},'Pacing Profile'),paceCombo.element
              ),draft.pacing||'Balanced','⏱️',true),
              wrapCreationSection('narrative-style','Narrative Style',narrativeSection,`${selectedNarrativeIds.length} selected`,'✍️',selectedNarrativeIds.length>0)
            );
        };
        stageRenderers.review = () => { openCreationReview(); };
        const renderActiveStage = stageRenderers[app.setupStep];
        if (renderActiveStage) renderActiveStage();

        const summaryCard = h('aside', { class: 'uwe-blueprint-rail' },
          h('div', { class: 'uwe-blueprint-head' }, h('span', { class: 'hdr-kicker' }, 'LIVE BLUEPRINT'), h('strong', {}, 'Your campaign at a glance'), h('small', {}, 'Updates as you make choices')),
          h('div', { class: 'uwe-blueprint-world' }, h('span', {}, 'WORLD FOUNDATION'), h('strong', {}, draft.worldName || preset.name || 'Untitled world'), h('small', {}, `${foundation?.name || 'Custom World'} · ${draft.variantId || 'Standard'}`)),
          h('div', { class: 'uwe-blueprint-facts' },
            ...[
              ['WORLD SYSTEMS', (draft.worldComposition?.modifiers || []).map(id => UWE_WORLD_MODIFIERS[id]?.name || id).join(' · ') || 'Foundation defaults'],
              ['STORY PREMISE', (draft.worldComposition?.premises || []).map(id => UWE_STORY_PREMISES[id]?.name || id).join(' · ') || 'Open premise'],
              ['CAMPAIGN OBJECTIVES', (draft.worldComposition?.objectives || []).map((id,i) => `${i===0?'Primary':'Secondary'}: ${UWE_CAMPAIGN_OBJECTIVES[id]?.name || id}`).join(' · ') || 'Not selected'],
              ['STARTING SCENARIO', UWE_STARTING_SCENARIOS[draft.worldComposition?.startingScenario]?.name || 'Custom / undecided'],
              ['OPENING EVENT', UWE_OPENING_EVENTS[draft.worldComposition?.openingEvent]?.name || 'Custom / undecided'],
              ['PROTAGONIST', draft.name || 'Not named yet'], ['ROLE', draft.profession || draft.archetype || 'To be chosen'],
              ['ABILITIES', [draft.body, draft.aptitude, draft.traitA].filter(Boolean).join(' · ') || 'Preset defaults'],
              ['PROGRESSION', [UWE_PROGRESSION_FRAMEWORKS[draft.worldComposition?.progression?.primary]?.name, UWE_PROGRESSION_FRAMEWORKS[draft.worldComposition?.progression?.secondary]?.name, UWE_PROGRESSION_FRAMEWORKS[draft.worldComposition?.progression?.social]?.name].filter(Boolean).join(' · ') || 'Foundation defaults'],
              ['STARTING PLACE', [draft.place, draft.region].filter(Boolean).join(', ') || 'Not selected'], ['ORIGIN', draft.originName || 'Not selected'],
              ['FIRST SCENE', draft.openingNotes?.trim() ? 'Custom hook drafted' : 'Ready for a hook']
            ].map(([label, value]) => h('div', { class: 'uwe-blueprint-fact' }, h('small', {}, label), h('strong', {}, value)))
          ),
          h('div', { class: 'uwe-blueprint-note' }, h('span', {}, '✦'), h('p', {}, 'Nothing is locked in yet. You can revisit any stage before launch.'))
        );
        const navBar = h('div', { class: 'uwe-stage-actions' },
          stepIdx > 0 ? h('button', { class: 'btn g', type: 'button', onclick: () => { app.setupStep = topics[stepIdx - 1].id; app.paint(); } }, '← Previous stage') : h('span', { class: 'uwe-stage-start-note' }, guided ? 'Begin with your world foundation' : 'Choose any stage from the workspace'),
          stepIdx < topics.length - 1 ? h('button', { class: 'btn', type: 'button', onclick: () => { app.setupStep = topics[stepIdx + 1].id; app.paint(); } }, guided ? 'Continue guided setup →' : 'Next stage →') : h('button', { class: 'btn', type: 'button', onclick: () => openCreationReview() }, 'Review complete campaign →'));
        const stageWorkspace = h('div', { class: 'uwe-stage-workspace' }, stageNav, h('section', { class: 'uwe-stage-main' }, stageHeading, panel, navBar), summaryCard);
        box.append(stageWorkspace);
      } else {
        const outlineStarters = [
          'A low-born outsider rises through rival factions and ancient ruins to reshape the continent.',
          'A rogue operative navigates corporate espionage, orbital stations, and deep-space mysteries.',
          'A quiet master of forbidden arts steps out of seclusion as dynasties fracture.'
        ];
        const toneOptions = ['Epic & Atmospheric', 'Dark & Gritty', 'High-Octane & Tactical', 'Mystic & Intrigue'];
        const compOptions = ['Lean & Focused', 'Rich Factions, Bonds & Atlas'];

        const outlineTa = h('textarea', {
          style: 'min-height:140px',
          placeholder: 'Type your custom campaign outline, world premise, tone, factions, or opening hook...'
        }, draft.aiOutline);
        outlineTa.oninput = () => { draft.aiOutline = outlineTa.value; };
        const toneCombo = makeDropdownWithTextInput(
          toneOptions,
          () => draft.aiTone || 'Epic & Atmospheric',
          (val) => { draft.aiTone = val; },
          'Custom tone...'
        );
        const compCombo = makeDropdownWithTextInput(
          compOptions,
          () => draft.aiComplexity || 'Rich Factions, Bonds & Atlas',
          (val) => { draft.aiComplexity = val; },
          'Custom world depth...'
        );

        // v1.2a: the AI tab uses the same section cards and sticky action bar as Basic and Advanced
        const aiProg = uwProgress(0, 3, 'sections reviewed');
        const aiDefs = [
          { id: 'ai-outline', icon: '\ud83d\udcdc', title: 'Outline', open: true, summary: () => String(outlineTa.value || 'Write or pick an outline').slice(0, 60),
            body: [h('p', { class: 'm' }, 'Pick a starter outline or write your own premise, tone and scope. The AI builds the world, rules and opening from it.'),
              uwField('General Campaign Outline (Starter Chips or Custom Text)', h('div', {}, makeOptionChips(outlineStarters, () => outlineTa.value, (val) => { outlineTa.value = val; draft.aiOutline = val; outlineTa.dispatchEvent(new Event('input', { bubbles: true })); }), outlineTa))] },
          { id: 'ai-tone', icon: '\ud83c\udfad', title: 'Tone & Depth', summary: () => `${draft.aiTone || 'Epic & Atmospheric'} \u00b7 ${draft.aiComplexity || 'Rich Factions, Bonds & Atlas'}`,
            body: [h('div', { class: 'uw-grid' }, uwField('Tone', toneCombo.element), uwField('World Depth', compCombo.element))] },
          { id: 'ai-options', icon: '\u2699\ufe0f', title: 'Preset & Campaign Options', summary: () => String(draft.worldName ?? preset.name ?? 'Preset'),
            body: [renderConsolidatedCreationOptionsCard(draft, preset, presetSel)] }
        ];
        const aiSeen = () => aiDefs.filter(d => app.wizSeen?.[d.id]).length;
        const aiEls = aiDefs.map(d => uwSection(app, { ...d, onSeen: () => aiProg.update(aiSeen(), aiDefs.length) }));
        aiProg.update(aiSeen(), aiDefs.length);
        box.append(
          h('div', { class: 'uw-card', style: 'margin-bottom:var(--sp-2)' }, h('div', { class: 'hdr-kicker', style: 'margin-bottom:6px' }, 'LET AI BUILD IT FROM OUTLINE'), aiProg),
          ...aiEls,
          h('div', { class: 'uw-actionbar' }, h('button', {
            class: 'btn',
            style: 'width:100%',
            onclick: async (ev) => {
              draft.aiOutline = outlineTa.value;
              const baseEnvelope = syncCreationDraftEnvelope(app.state, draft, app.setupMode === 'advanced' ? 'custom' : app.setupMode === 'ai' ? 'ai_assisted' : 'guided');
              const proposalBasePayload = uweCreationClone(draft);
              const proposalBaseRevision = baseEnvelope.revision;
              const btn = ev.currentTarget;
              const oldLabel = btn.textContent;
              btn.disabled = true;
              btn.textContent = 'Generating World Blueprint\u2026';
              try {
                const builtPreset = await generateWorldFromAIOutline(draft);
                app._creationProposal = {
                  preset: builtPreset,
                  baseDraftPayload: proposalBasePayload,
                  baseRevision: proposalBaseRevision,
                  selected: Object.fromEntries(CREATION_PROPOSAL_FIELDS.map(([key]) => [key, true])),
                  conflictChoices: {}
                };
                app._creationReviewOpen = true;
                app.paint();
                notify('AI world proposal is ready. Review and accept individual fields before launch.', 'success');
              } catch (err) {
                notify(`\u26a0 World generation failed: ${err?.message || err}`, 'error');   // the setup screen has no error card, so use the popup
              } finally {
                btn.disabled = false;
                btn.textContent = oldLabel;
              }
            }
          }, '\u2728 Generate World Proposal'))
        );
      }

      const reviewToggle = h('div', { class: 'uw-toolbar', style: 'margin-top:14px;justify-content:flex-end' },
        h('button', { class: 'btn g', type: 'button', onclick: () => { app._creationReviewOpen = !app._creationReviewOpen; app.paint(); } }, app._creationReviewOpen ? 'Hide Campaign Review' : 'Review Campaign Before Launch')
      );
      box.append(reviewToggle);
      if (app._creationReviewOpen || app._creationProposal) box.append(renderCreationReviewCard(draft, preset));
      box.addEventListener('input', () => scheduleCreationDraftAutosave(draft, mode));
      box.addEventListener('change', () => scheduleCreationDraftAutosave(draft, mode));
      if (!app._creationDraftAutosaveMonitor) {
        app._creationDraftAutosaveMonitor = setInterval(() => {
          const current = app.state?._setupDraft;
          if (!current || !document.querySelector('.uwe-creation-studio')) return;
          const snapshot = JSON.stringify(current);
          if (snapshot !== app.state._creationDraftAutosaveSnapshot && snapshot !== app.state._creationDraftAutosavePendingSnapshot) {
            scheduleCreationDraftAutosave(current, app.setupMode === 'advanced' ? 'custom' : app.setupMode === 'ai' ? 'ai_assisted' : 'guided');
          }
        }, 1500);
      }
      if (!app._creationDraftAutosavePageHook) {
        app._creationDraftAutosavePageHook = true;
        window.addEventListener('pagehide', () => {
          if (app._creationDraftAutosaveMonitor) clearInterval(app._creationDraftAutosaveMonitor);
          if (app._creationDraftAutosaveTimer) clearTimeout(app._creationDraftAutosaveTimer);
          const current = app.state?._setupDraft;
          if (current) {
            const currentMode = app.setupMode === 'advanced' ? 'custom' : app.setupMode === 'ai' ? 'ai_assisted' : 'guided';
            persistCurrentCreationDraft(current, currentMode, true).catch(error => console.warn('[CreationDraft] Final save failed:', error));
          }
        });
      }
      return box;
    }

    // remembers a subtab strip's scroll position
    function trackSubtabScroll(strip, stripKey) {
      let pointerStart = null;
      strip.addEventListener('pointerdown', event => {
        pointerStart = { x: event.clientX, y: event.clientY };
        strip.dataset.pointerScroll = String(strip.scrollLeft);
        app.subtabScrollPositions[stripKey] = strip.scrollLeft;
      }, true);
      strip.addEventListener('pointermove', event => {
        if (pointerStart && (Math.abs(event.clientX - pointerStart.x) > 8 || Math.abs(event.clientY - pointerStart.y) > 8)) {
          pointerStart = null;
          delete strip.dataset.pointerScroll;
        }
      }, true);
      strip.addEventListener('pointerup', () => { setTimeout(() => { pointerStart = null; delete strip.dataset.pointerScroll; }, 0); }, true);
      strip.addEventListener('pointercancel', () => { pointerStart = null; delete strip.dataset.pointerScroll; }, true);
      strip.addEventListener('scroll', () => {
        if (strip.isConnected) app.subtabScrollPositions[stripKey] = strip.scrollLeft;
      }, { passive: true });
      return strip;
    }

    // scrolls a pill horizontally into the middle of its strip; remembers the position under saveKey
    function centerPillInStrip(pill, strip, saveKey) {
      const el = strip || (pill && pill.closest('.subtab-strip'));
      if (!pill || !el) return 0;
      const pr = pill.getBoundingClientRect(), sr = el.getBoundingClientRect();
      const target = el.scrollLeft + (pr.left - sr.left) - (el.clientWidth - pill.clientWidth) / 2;
      const left = Math.max(0, Math.min(target, Math.max(0, el.scrollWidth - el.clientWidth)));
      el.scrollLeft = left;
      if (saveKey) app.subtabScrollPositions[saveKey] = left;
      return left;
    }

    // draws a pill tab strip
    function renderSubtabStrip(tabs, selected, onSelect, stripKey = 'generic') {
      const safeTabs = Array.isArray(tabs) ? tabs : [];
      const strip = h('div', { class: 'subtab-strip', role: 'tablist', 'data-subtab-key': stripKey },
        ...safeTabs.map(tab => h('button', {
          type: 'button',
          role: 'tab',
          'aria-selected': selected === tab.id ? 'true' : 'false',
          class: 'subtab-pill' + (selected === tab.id ? ' active' : ''),
          onclick: (event) => {
            // center the tapped pill before repainting, then restore that centered position after
            const pill = event.currentTarget;
            const stripEl = pill.closest('.subtab-strip');
            const target = centerPillInStrip(pill, stripEl, stripKey);
            const result = onSelect(tab.id);
            const restore = () => {
              const current = [...document.querySelectorAll('.subtab-strip[data-subtab-key]')].find(x => x.dataset.subtabKey === stripKey);
              if (current) current.scrollLeft = Number.isFinite(app.subtabScrollPositions[stripKey]) ? app.subtabScrollPositions[stripKey] : target;
            };
            Promise.resolve(result).then(() => {
              requestAnimationFrame(() => { restore(); requestAnimationFrame(restore); });
              setTimeout(restore, 100);
            }, restore);
          }
        },
          h('span', { class: 'subtab-ico' }, tab.icon || '•'),
          h('span', {}, tab.label || tab.id)
        ))
      );
      return trackSubtabScroll(strip, stripKey);
    }

    // simple titled rows card
    function renderDataCard(title, rows, emptyText = 'Nothing recorded yet.') {
      const list = Array.isArray(rows) ? rows : [];
      return h('div', { class: 'card' },
        h('div', { class: 'hdr-kicker', style: 'margin-bottom:8px' }, title),
        ...(list.length ? list.map(row => h('div', { class: 'card elev', style: 'padding:9px 10px;margin-bottom:7px' },
          h('strong', {}, String(row.title || row.name || row.label || 'Record')),
          row.meta ? h('div', { class: 'm', style: 'margin-top:3px' }, String(row.meta)) : null,
          row.detail ? h('div', { class: 'm', style: 'margin-top:4px;white-space:pre-wrap' }, String(row.detail)) : null
        )) : [h('div', { class: 'm' }, emptyText)])
      );
    }

    // draws the family tree
    function renderFamilyTreeBoard(S, familyLinks) {
      const links = Array.isArray(familyLinks) ? familyLinks : [];
      const ids = new Set();
      for (const link of links) { if (link?.fromId) ids.add(link.fromId); if (link?.toId) ids.add(link.toId); }
      if (!ids.size) return h('div', { class: 'card' },
        h('div', { class: 'hdr-kicker' }, 'FAMILY TREE VIEW'),
        h('div', { class: 'm' }, 'Add parent-child, spouse or sibling links to build a visual family tree.')
      );
      const parentMap = new Map();
      for (const link of links.filter(x => x?.type === 'parent_child')) {
        if (!parentMap.has(link.toId)) parentMap.set(link.toId, new Set());
        parentMap.get(link.toId).add(link.fromId);
      }
      const spouseMap = new Map();
      for (const link of links.filter(x => x?.type === 'spouse')) {
        if (!spouseMap.has(link.fromId)) spouseMap.set(link.fromId, new Set());
        if (!spouseMap.has(link.toId)) spouseMap.set(link.toId, new Set());
        spouseMap.get(link.fromId).add(link.toId);
        spouseMap.get(link.toId).add(link.fromId);
      }
      const depthMemo = new Map();
      const depthOf = (id, visiting = new Set()) => {
        if (depthMemo.has(id)) return depthMemo.get(id);
        if (visiting.has(id)) return 0; // break malformed cycles safely
        const nextVisiting = new Set(visiting); nextVisiting.add(id);
        const parents = [...(parentMap.get(id) || [])].filter(pid => ids.has(pid));
        const depth = parents.length ? Math.min(8, 1 + Math.max(...parents.map(pid => depthOf(pid, nextVisiting)))) : 0;
        depthMemo.set(id, depth);
        return depth;
      };
      const generations = new Map();
      for (const id of ids) {
        const depth = depthOf(id);
        if (!generations.has(depth)) generations.set(depth, []);
        generations.get(depth).push(id);
      }
      const nameOf = id => socialParticipantName(S, id);
      const node = id => {
        const dossier = S.npcRecords?.[id] || {};
        const parents = [...(parentMap.get(id) || [])].map(nameOf);
        const partners = [...(spouseMap.get(id) || [])].map(nameOf);
        const meta = [dossier.age != null ? `Age ${dossier.age}` : '', dossier.progression || '', dossier.status || (id === 'player' ? 'Protagonist' : '')].filter(Boolean).join(' · ');
        return h('div', { class: 'family-tree-node' + (id === 'player' ? ' player' : '') },
          h('div', { class: 'family-tree-node-name' }, nameOf(id)),
          h('div', { class: 'family-tree-node-meta' }, meta || (id === 'player' ? 'Protagonist' : 'Character')),
          parents.length ? h('div', { class: 'family-tree-node-links' }, `Parent${parents.length > 1 ? 's' : ''}: ${parents.join(', ')}`) : null,
          partners.length ? h('div', { class: 'family-tree-node-links' }, `Partner${partners.length > 1 ? 's' : ''}: ${partners.join(', ')}`) : null
        );
      };
      return h('div', { class: 'card' },
        h('div', { class: 'hdr-kicker' }, 'VISUAL FAMILY TREE'),
        h('div', { class: 'm', style: 'margin:4px 0 10px' }, 'Generations are arranged from older ancestors to descendants. Scroll horizontally on smaller screens. Parent → child direction follows the recorded family links.'),
        h('div', { class: 'family-tree-board' },
          ...[...generations.entries()].sort((a, b) => a[0] - b[0]).map(([depth, members]) => h('div', { class: 'family-tree-generation' },
            h('div', { class: 'family-tree-generation-title' }, depth === 0 ? 'Founding / Unlinked generation' : `Generation ${depth + 1}`),
            h('div', { class: 'family-tree-nodes' }, ...members.sort((a, b) => nameOf(a).localeCompare(nameOf(b))).map(node))
          ))
        )
      );
    }

    // draws one codex category list
    function renderCodexRecordPanel(category, records, title) {
      const rows = (records || []).filter(r => r.category === category).sort((a, b) => String(a.title || '').localeCompare(String(b.title || '')));
      return h('div', { class: 'card' },
        h('div', { style: 'display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:8px' },
          h('div', { class: 'hdr-kicker' }, `CUSTOM ${String(title || category).toUpperCase()} RECORDS`),
          h('button', { class: 'btn sm', type: 'button', onclick: () => app.addCodexRecord(category) }, '+ Add')
        ),
        ...(rows.length ? rows.map(record => h('div', { class: 'card elev', style: 'padding:9px 10px;margin-bottom:7px' },
          h('div', { style: 'display:flex;justify-content:space-between;align-items:flex-start;gap:8px' },
            h('strong', {}, record.title || 'Untitled record'),
            h('div', { style: 'display:flex;gap:5px;flex-shrink:0' },
              h('button', { class: 'btn g sm', type: 'button', onclick: () => app.editCodexRecord(record.id) }, 'Edit'),
              h('button', { class: 'btn danger sm', type: 'button', onclick: () => app.deleteCodexRecord(record.id) }, 'Delete')
            )
          ),
          h('div', { class: 'm', style: 'margin-top:3px' }, `${record.subtype || 'General'} · ${record.status || 'Canon'}${record.tags?.length ? ' · ' + record.tags.join(', ') : ''}`),
          record.description ? h('div', { class: 'm', style: 'margin-top:4px;white-space:pre-wrap' }, record.description) : null
        )) : [h('div', { class: 'm' }, 'No custom records in this category yet. Use + Add to create one.')])
      );
    }

    const app = {
      state: normalizeState({}),
      cfg: {
        prov: 'openai',
        url: '',
        key: '',
        model: '',
        narrationModel: '',
        recapModel: '',
        memoryModel: '',
        fetchedModels: [],
        aiName: 'Narrator',
        temperature: 0.8,
        topK: 0,
        topP: 1.0,
        repetitionPenalty: 1.0,
        frequencyPenalty: 0,
        presencePenalty: 0,
        thinkingLevel: 'off',
        thinkingEnabled: false,
        thinkingBudget: 2048,
        maxTokens: 2200,
        recapMaxTokens: 1600,
        memoryMaxTokens: 24000,
        extraMemoryEnabled: true,
        extraMemoryInterval: 3,
        storyVisibleTurns: 30,
        contextTurns: 3,
        storageBackend: 'indexeddb',
        responseLength: 'medium',
        customResponseLength: '',
        customPrompt: '',
        systemPrompts: createDefaultSystemPrompts(),
        themeMode: 'dark',
        genreThemeSync: true,
        accentColor: '',
        fontFamily: 'sans',
        textStyle: 'classic',
        streaming: true,
        fontSize: 15,
        lineHeight: 1.55,
        compactTurns: false,
        showMechanicsLog: true,
        enterToSend: false,
        autoSave: true,
        slotAutosave: true,
        slotAutosaveKeep: 3,
        slotAutosaveActive: false,
        anchorPlayerTurn: true,
        simAdvanceMinutes: 20,
        backgroundSim: true,
        backgroundSimRate: 6,
        maxCatchupDays: 14,
        styleRules: {
          names: true,
          cooldown: true,
          bans: true,
          cooldownTurns: 18,
          watchlist: [...DEFAULT_WATCHLIST],
          bannedNames: [...DEFAULT_BANNED_NAMES],
          allowlist: []
        }
      },
      profile: {
        displayName: 'Traveler',
        bio: ''
      },
      tab: 'Story',
      settingsSubtab: 'ai_models',
      storyShowAllTurns: false,
      setupMode: 'basic',
      _creationReviewOpen: false,
      _creationProposal: null,
      _quickStartActive: false,
      setupStep: 'foundation',
      statusMode: 'OVERVIEW',
      relSubtab: 'ALL_ROMANTIC',
      archiveMode: 'TIMELINE',
      codexMode: 'LIBRARY',
      atlasMode: 'CHART',
      atlasSelectedPlaceId: '',
      atlasScopePlaceId: '',
      atlasZoom: 1,
      subtabScrollPositions: {},
      draft: '',
      busy: false,
      err: '',
      undoStack: [],











    };

    //@include ai/providers.js

    //@include app/background-tools.js

    //@include app/undo-and-lore-save.js

    //@include app/codex-editor.js

    //@include app/npc-social-editor.js

    //@include app/character-profile-editor.js
    //@include app/character-relationship-dossier.js
    //@include app/rgs-relationship-manager.js
    //@include app/rgs-knowledge-evidence-manager.js
    //@include app/rgs-integrity-audit-panel.js

    //@include app/family-tree.js

    //@include app/dynasty-management.js
    //@include app/dynasty-overview.js

    //@include app/memory-recap.js

    //@include app/lifecycle.js

    //@include app/prompt-and-patch.js

    //@include app/turns.js

    //@include app/save-io.js

    //@include app/settings-popup.js

    //@include app/paint.js
    //@include app/chat-actions.js
    //@include app/dossier-autofill.js
    //@include app/profiles.js
    //@include app/genre-forge.js
    //@include app/repair.js
//@include app/cheat-editor.js

    //@include engine/legacy-library-adapter.js

    //@include engine/legacy-presentation-adapter.js

    // Read-only compatibility mirror; H5 performs the audited extraction into JSON libraries.
    try {
      window.UWE_LEGACY_LIBRARY_BRIDGE = window.UWE_LEGACY_LIBRARY_ADAPTER.createRuntimeBridge({
        presets: typeof PRESETS !== 'undefined' ? PRESETS : {},
        foundations: typeof UWE_WORLD_FOUNDATIONS !== 'undefined' ? UWE_WORLD_FOUNDATIONS : {},
        variants: typeof VARIANTS !== 'undefined' ? VARIANTS : {},
        modifiers: typeof UWE_WORLD_MODIFIERS !== 'undefined' ? UWE_WORLD_MODIFIERS : {},
        storyPremises: typeof UWE_STORY_PREMISES !== 'undefined' ? UWE_STORY_PREMISES : {},
        progression: typeof UWE_PROGRESSION_FRAMEWORKS !== 'undefined' ? UWE_PROGRESSION_FRAMEWORKS : {},
        narrative: typeof UWE_NARRATIVE_PROFILES !== 'undefined' ? UWE_NARRATIVE_PROFILES : {},
        advantages: typeof UWE_SPECIAL_ADVANTAGES !== 'undefined' ? UWE_SPECIAL_ADVANTAGES : {},
        cheats: typeof CHEAT_LIBRARY !== 'undefined' ? CHEAT_LIBRARY : []
      });
      window.UWE_LIBRARY_REGISTRY = window.UWE_LEGACY_LIBRARY_BRIDGE.registry;
    } catch (libraryBridgeError) {
      window.UWE_LEGACY_LIBRARY_BRIDGE_ERROR = String(libraryBridgeError?.message || libraryBridgeError);
      console.error('UWE legacy library bridge initialization failed:', libraryBridgeError);
    }

    // Read-only presentation mirror. Existing CSS and genre dictionary remain authoritative until H5.
    try {
      const presentationValidator = new window.UWE_LIBRARY_REGISTRY_API.UWESchemaValidator(UWE_PRESENTATION_SCHEMA_CATALOG || {});
      const presentationRegistry = new window.UWE_PRESENTATION_REGISTRY_API.UWEPresentationRegistry({
        validator: presentationValidator,
        schemaIndex: UWE_PRESENTATION_SCHEMA_INDEX || {},
        requireSchema: true
      });
      window.UWE_PRESENTATION_BRIDGE = window.UWE_LEGACY_PRESENTATION_ADAPTER.createRuntimeBridge({
        registry: presentationRegistry,
        themes: typeof UWE_BUILTIN_PRESENTATION_PACKAGES !== 'undefined' ? UWE_BUILTIN_PRESENTATION_PACKAGES : [],
        uiDictionary: typeof GENRE_UI_DICTIONARY !== 'undefined' ? GENRE_UI_DICTIONARY : {},
        variants: typeof VARIANTS !== 'undefined' ? VARIANTS : {},
        textStyles: typeof TEXT_STYLES !== 'undefined' ? TEXT_STYLES : [],
        genreAccentPackage: typeof UWE_LEGACY_GENRE_ACCENT_PACKAGE !== 'undefined' ? UWE_LEGACY_GENRE_ACCENT_PACKAGE : null
      });
      window.UWE_PRESENTATION_REGISTRY = window.UWE_PRESENTATION_BRIDGE.registry;
      window.UWE_PRESENTATION_COMPOSER = (layers, options) => window.UWE_PRESENTATION_REGISTRY.compose(layers, options);
    } catch (presentationBridgeError) {
      window.UWE_PRESENTATION_BRIDGE_ERROR = String(presentationBridgeError?.message || presentationBridgeError);
      console.error('UWE presentation bridge initialization failed:', presentationBridgeError);
    }

    window.app = app;
    app.init();
