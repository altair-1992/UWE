// State shape, migrations and normalizers. normalizeState runs on every load; sanitizeCampaignState before saves.
// DEBUG: a field missing after load -> give it a default in normalizeState.
// Canonical campaign aggregate schema version. Save-envelope versions remain
// separate: this version tracks the normalized in-memory campaign state itself.
const UWE_CAMPAIGN_STATE_SCHEMA_VERSION = 1;
function normalizeCampaignStateVersion(state) {
  if(!state||typeof state!=='object'||Array.isArray(state))throw new Error('Campaign state must be a plain object.');
  const incoming=Math.max(0,Math.floor(Number(state.campaignStateVersion)||0));
  if(incoming>UWE_CAMPAIGN_STATE_SCHEMA_VERSION)throw new Error(`Campaign state version ${incoming} is newer than this runtime supports (current ${UWE_CAMPAIGN_STATE_SCHEMA_VERSION}).`);
  state.campaignStateVersion=UWE_CAMPAIGN_STATE_SCHEMA_VERSION;
  return state;
}

// ------------------------------------------------------------
    // protagonist age from birth year and S.t
    function getAge(S) {
      const c = S?.char;
      if (!c) return 0;
      const elapsedMinutes = Math.max(0, (Number(S.t) || 0) - (Number(c.t0) || 0));
      const elapsedYears = typeof uweCalendarElapsedYears === 'function'
        ? uweCalendarElapsedYears(elapsedMinutes, S)
        : elapsedMinutes / (1440 * 365);
      return Math.floor((Number(c.age0) || 18) + elapsedYears);
    }

    // current progression stage object + index
    function getStage(S) {
      const stages = getWorld(S).progression?.stages || [{ name: 'Initiate' }];
      const idx = cl(Math.floor(Number(S?.char?.stage) || 0), 0, stages.length - 1);
      return { idx, total: stages.length, info: stages[idx] };
    }

    // XP required for the next stage
    function xpNeeded(S) {
      const st = getStage(S);
      const base = Number(getWorld(S).progression?.baseNeed) || 100;
      return Math.round(base * Math.pow(1.65, st.idx));
    }

    // adds a milestone to the timeline (deduped)
    function addMilestone(S, title, detail = '') {
      if (!S?.char) return;
      if (!Array.isArray(S.char.milestones)) S.char.milestones = [];
      const cleanTitle = String(title || '').trim();
      if (!cleanTitle) return;
      if (!S.char.milestones.some(m => m.title === cleanTitle)) {
        S.char.milestones.push({
          title: cleanTitle,
          detail: String(detail || '').trim(),
          clock: formatClock(S, S.t || 0)
        });
      }
    }

    // Repair malformed/legacy relationship rows before they reach filters or UI.
    // Some older AI/import paths can leave the literal strings "null"/"undefined"
    // in name or role fields; these must never be rendered as real character data.
    // coerces a relationship value to clean text
    function relationshipText(value, fallback = '') {
      if (value === null || value === undefined || typeof value === 'object') return fallback;
      const text = String(value).trim();
      return (!text || isPlaceholderText(text)) ? fallback : text;
    }

    // Clean every legacy relationship source, not just S.rel. Older imports can
    // contain literal placeholder strings in dossiers, household rows or graph links.
    // repairs family relationship records
    function normalizeFamilyRelationshipRecords(S) {
      if (!S || typeof S !== 'object') return;
      if (!S.family || typeof S.family !== 'object' || Array.isArray(S.family)) S.family = {};
      const cleanRows = (rows, fallbackRole) => (Array.isArray(rows) ? rows : []).filter(x => x && typeof x === 'object' && !Array.isArray(x)).map(x => {
        const name = relationshipText(x.name, '');
        if (!name) return null;
        const row = { ...x, name: name.slice(0, 120) };
        for (const key of ['role', 'title', 'notes', 'description', 'entityId', 'id']) {
          if (row[key] !== undefined) row[key] = relationshipText(row[key], key === 'role' || key === 'title' ? fallbackRole : '');
        }
        return row;
      }).filter(Boolean);
      S.family.spouses = cleanRows(S.family.spouses, 'Spouse');
      S.family.children = cleanRows(S.family.children, 'Child');
    }

    // repairs S.rel bond records
    function normalizeRelationshipRecords(S) {
      if (!S || typeof S !== 'object') return {};
      if (!S.rel || typeof S.rel !== 'object' || Array.isArray(S.rel)) S.rel = {};
      for (const [id, raw] of Object.entries(S.rel)) {
        if (!raw || typeof raw !== 'object' || Array.isArray(raw)) { delete S.rel[id]; continue; }
        const dossierName = relationshipText(S.npcRecords?.[id]?.name, '');
        const name = relationshipText(raw.name, dossierName);
        if (!name) { delete S.rel[id]; continue; }
        raw.name = name.slice(0, 120);
        const role = relationshipText(raw.role, 'acquaintance').toLowerCase();
        raw.role = role || 'acquaintance';
        raw.stance = relationshipText(raw.stance, 'Unspecified').slice(0, 100) || 'Unspecified';
        raw.status = relationshipText(raw.status, 'Known').slice(0, 60) || 'Known';
        raw.notes = relationshipText(raw.notes, '').slice(0, 1200);
        for (const key of ['affection', 'trust']) {
          if (raw[key] !== null && raw[key] !== undefined && raw[key] !== '') {
            const n = Number(raw[key]);
            raw[key] = Number.isFinite(n) ? cl(Math.round(n), 0, 100) : null;
          }
        }
      }
      return S.rel;
    }

    // Controlled vocabulary for a person's family/relationship status (blank = not recorded).
    const FAMILY_STATUSES = ['single', 'dating', 'partnered', 'engaged', 'married', 'divorced', 'widowed', 'separated'];
    // coerces a family-status value to the controlled vocabulary ('' when unknown)
    function normalizeFamilyStatus(value) {
      const v = relationshipText(value, '').toLowerCase();
      return FAMILY_STATUSES.includes(v) ? v : '';
    }

    // Structured NPC dossiers are campaign-owned records. Relationship scores remain
    // in S.rel; descriptive identity, personality and life details live here.
    // repairs NPC dossiers (blank fields stay unknown)
    function normalizeNpcDossiers(S) {
      if (!S || typeof S !== 'object') return {};
      if (!S.npcRecords || typeof S.npcRecords !== 'object' || Array.isArray(S.npcRecords)) S.npcRecords = {};
      const clean = (value, max = 1200) => relationshipText(value, '').slice(0, max);
      for (const [id, rel] of Object.entries(S.rel || {})) {
        if (!rel || typeof rel !== 'object' || !clean(rel.name, 120)) continue;
        const old = S.npcRecords[id] && typeof S.npcRecords[id] === 'object' ? S.npcRecords[id] : {};
        const simProfile = S.worldSim?.npcProfiles?.[id] || {};
        S.npcRecords[id] = {
          id,
          name: clean(old.name, 120) || clean(rel.name, 120),
          age: old.age === null || old.age === undefined || old.age === '' ? null : cl(Math.floor(Number(old.age) || 0), 0, 100000),
          ageBase: old.ageBase === null || old.ageBase === undefined || old.ageBase === ''
            ? (old.age === null || old.age === undefined || old.age === '' ? null : cl(Math.floor(Number(old.age) || 0), 0, 100000))
            : cl(Math.floor(Number(old.ageBase) || 0), 0, 100000),
          ageAnchorMinute: Number.isFinite(Number(old.ageAnchorMinute)) ? Math.max(0, Number(old.ageAnchorMinute)) : Math.max(0, Number(S.t) || 0),
          lifeEvents: Array.isArray(old.lifeEvents) ? old.lifeEvents.filter(e => e && typeof e === 'object').slice(-40).map((e, i) => ({
            id: clean(e.id, 100) || `life_${id}_${i + 1}`,
            type: clean(e.type, 60) || 'Life event',
            minute: Math.max(0, Number(e.minute) || 0),
            clock: clean(e.clock, 100),
            detail: clean(e.detail, 600)
          })) : [],
          gender: clean(old.gender, 60),
          appearance: clean(old.appearance, 800),
          personality: clean(old.personality, 1000),
          ambition: clean(old.ambition || simProfile.goal, 800),
          background: clean(old.background, 1600),
          progression: clean(old.progression, 160),
          development: (() => {
            const dev = old.development && typeof old.development === 'object' ? old.development : {};
            const stages = Array.isArray(getWorld(S).progression?.stages) ? getWorld(S).progression.stages : [];
            const matchingStage = stages.findIndex(stage => String(stage?.name || '').trim().toLocaleLowerCase() === clean(old.progression, 160).toLocaleLowerCase());
            const stageId = clean(dev.stageId, 100) || (matchingStage >= 0 ? String(stages[matchingStage].id || `stage_${matchingStage + 1}`) : '');
            return {
              enabled: dev.enabled === true,
              stageId,
              progress: cl(Number(dev.progress) || 0, 0, 99.99),
              aptitude: cl(Math.round(Number(dev.aptitude) || 50), 1, 100),
              discipline: cl(Math.round(Number(dev.discipline) || 50), 1, 100),
              trainingHoursPerDay: cl(Number(dev.trainingHoursPerDay) || 0, 0, 16),
              requiredHoursPerStage: cl(Number(dev.requiredHoursPerStage) || 160, 10, 100000),
              lastTickMinute: Math.max(0, Number.isFinite(Number(dev.lastTickMinute)) ? Number(dev.lastTickMinute) : (Number(S.t) || 0))
            };
          })(),
          abilities: clean(old.abilities, 1000),
          faction: clean(old.faction || simProfile.faction, 160),
          location: clean(old.location, 180),
          history: clean(old.history, 2000),
          status: clean(old.status || 'Active', 60),
          aliases: clean(old.aliases, 300),   // "also known as": nicknames/titles that should link to this entry
          nameOrder: (() => { const o = String(old.nameOrder || '').toLowerCase(); return o.includes('surname') ? 'surname' : o.includes('given') ? 'given' : (o.includes('none') || o.includes('single')) ? 'none' : ''; })(),   // '' = automatic from naming convention
          surname: clean(old.surname, 80),         // family surname shared by the household (may differ from the display name's token)
          maidenSurname: clean(old.maidenSurname, 80),   // pre-marriage/birth surname when it differs from the current one
          householdId: clean(old.householdId, 80),       // shared id linking relatives into one household unit
          familyStatus: normalizeFamilyStatus(old.familyStatus),
          updatedClock: clean(old.updatedClock, 100),
          // Full character profiles are lazy: minor NPCs retain the compact dossier only.
          characterProfile: old.characterProfile && typeof normalizeUweCharacter === 'function'
            ? normalizeUweCharacter(old.characterProfile, { id, control:'ai', entityId:id })
            : null
        };
      }
      // Retain dossier-only records even if a relationship is temporarily inactive.
      for (const [id, raw] of Object.entries(S.npcRecords)) {
        if (!raw || typeof raw !== 'object') { delete S.npcRecords[id]; continue; }
        raw.id = id;
        raw.name = clean(raw.name, 120) || clean(S.rel?.[id]?.name, 120);
        // A dossier without a usable identity cannot safely participate in the graph.
        if (!raw.name) { delete S.npcRecords[id]; continue; }
        raw.age = raw.age === null || raw.age === undefined || raw.age === '' || relationshipText(raw.age, '') === '' ? null : cl(Math.floor(Number(raw.age) || 0), 0, 100000);
        raw.ageBase = raw.ageBase === null || raw.ageBase === undefined || raw.ageBase === ''
          ? raw.age : cl(Math.floor(Number(raw.ageBase) || 0), 0, 100000);
        raw.ageAnchorMinute = raw.ageAnchorMinute !== null && raw.ageAnchorMinute !== undefined && raw.ageAnchorMinute !== '' && Number.isFinite(Number(raw.ageAnchorMinute)) ? Math.max(0, Number(raw.ageAnchorMinute)) : Math.max(0, Number(S.t) || 0);
        raw.lifeEvents = Array.isArray(raw.lifeEvents) ? raw.lifeEvents.filter(e => e && typeof e === 'object').slice(-40).map((e, i) => ({
          id: clean(e.id, 100) || `life_${id}_${i + 1}`,
          type: clean(e.type, 60) || 'Life event',
          minute: Math.max(0, Number(e.minute) || 0),
          clock: clean(e.clock, 100),
          detail: clean(e.detail, 600)
        })) : [];
        for (const [key, max] of Object.entries({ gender:60, appearance:800, personality:1000, ambition:800, background:1600, progression:160, abilities:1000, faction:160, location:180, history:2000, status:60, surname:80, maidenSurname:80, householdId:80, updatedClock:100 })) raw[key] = clean(raw[key], max);
        raw.familyStatus = normalizeFamilyStatus(raw.familyStatus);
        raw.characterProfile = raw.characterProfile && typeof normalizeUweCharacter === 'function'
          ? normalizeUweCharacter(raw.characterProfile, { id, control:'ai', entityId:id })
          : null;
        const dev = raw.development && typeof raw.development === 'object' ? raw.development : {};
        const stages = Array.isArray(getWorld(S).progression?.stages) ? getWorld(S).progression.stages : [];
        const matchingStage = stages.findIndex(stage => String(stage?.name || '').trim().toLocaleLowerCase() === String(raw.progression || '').trim().toLocaleLowerCase());
        raw.development = {
          enabled: dev.enabled === true,
          stageId: clean(dev.stageId, 100) || (matchingStage >= 0 ? String(stages[matchingStage].id || `stage_${matchingStage + 1}`) : ''),
          progress: cl(Number(dev.progress) || 0, 0, 99.99),
          aptitude: cl(Math.round(Number(dev.aptitude) || 50), 1, 100),
          discipline: cl(Math.round(Number(dev.discipline) || 50), 1, 100),
          trainingHoursPerDay: cl(Number(dev.trainingHoursPerDay) || 0, 0, 16),
          requiredHoursPerStage: cl(Number(dev.requiredHoursPerStage) || 160, 10, 100000),
          lastTickMinute: Math.max(0, Number.isFinite(Number(dev.lastTickMinute)) ? Number(dev.lastTickMinute) : (Number(S.t) || 0))
        };
      }
      return S.npcRecords;
    }

    // MAIN save loader: fills defaults/migrates old saves. DEBUG: missing field after load -> add default here
    function normalizeState(raw = {}) {
      const s = (raw && typeof raw === 'object') ? scrubPlaceholderData(clone(raw)) : {};
      normalizeCampaignStateVersion(s);
      s.t = Math.max(0, Number(s.t) || 0);
      s.n = Math.max(0, Math.floor(Number(s.n) || 0));
      if (!s.worldConfig || typeof s.worldConfig !== 'object') s.worldConfig = clone(PRESETS.blank);
      normalizeWorldSimulation(s);
      if (!s.atlas || typeof s.atlas !== 'object') s.atlas = { places: {}, routes: [], currentPlaceId: '' };
      if (!s.atlas.places || typeof s.atlas.places !== 'object') s.atlas.places = {};
      if (!Array.isArray(s.atlas.routes)) s.atlas.routes = [];
      if (!s.family || typeof s.family !== 'object') {
        s.family = { houseName: '', houseRank: 'Founding Line', housePrestige: 10, spouses: [], children: [] };
      }
      if (!Array.isArray(s.family.spouses)) s.family.spouses = [];
      if (!Array.isArray(s.family.children)) s.family.children = [];
      normalizeFamilyRelationshipRecords(s);
      if (!s.rel || typeof s.rel !== 'object' || Array.isArray(s.rel)) s.rel = {};
      normalizeRelationshipRecords(s);
      normalizeNpcDossiers(s);
      normalizeStyleState(s);
      if (!s.inventory || typeof s.inventory !== 'object') s.inventory = { items: [], techniques: [] };
      if (!Array.isArray(s.inventory.items)) s.inventory.items = [];
      if (!Array.isArray(s.inventory.techniques)) s.inventory.techniques = [];
      if (!s.economy || typeof s.economy !== 'object') s.economy = { assets: [], marketMood: 'Balanced' };
      if (!Array.isArray(s.economy.assets)) s.economy.assets = [];
      if (!Array.isArray(s.nextChoices)) s.nextChoices = [];
      s.worldPremise = String(s.worldPremise || '');
      s.worldRules = String(s.worldRules || '');
      if (!Array.isArray(s.lorebook)) s.lorebook = [];
      s.lorebook = s.lorebook
        .filter(e => e && typeof e === 'object')
        .map((e, i) => ({
          id: String(e.id || `lore_${i + 1}`),
          title: String(e.title || `Lore Entry ${i + 1}`).trim() || `Lore Entry ${i + 1}`,
          keywords: String(e.keywords || '').trim(),
          enabled: e.enabled !== false,
          content: String(e.content || ''),
          source: String(e.source || '')
        }));
      if (!Array.isArray(s.recaps)) s.recaps = [];
      if (!s.extraMemory || typeof s.extraMemory !== 'object') {
        s.extraMemory = { text: '', lastSyncTurn: 0, updatedClock: '' };
      } else {
        s.extraMemory.text = String(s.extraMemory.text || '');
        s.extraMemory.lastSyncTurn = Math.max(0, Math.floor(Number(s.extraMemory.lastSyncTurn) || 0));
        s.extraMemory.updatedClock = String(s.extraMemory.updatedClock || '');
      }

      // Repair malformed custom progression definitions before any stage lookup.
      if (!s.worldConfig.progression || typeof s.worldConfig.progression !== 'object') {
        s.worldConfig.progression = clone(PRESETS.blank.progression);
      }
      if (!Array.isArray(s.worldConfig.progression.stages) || !s.worldConfig.progression.stages.length) {
        s.worldConfig.progression.stages = clone(PRESETS.blank.progression.stages);
      }
      const usedStageIds = new Set();
      s.worldConfig.progression.stages = s.worldConfig.progression.stages
        .filter(stage => stage && typeof stage === 'object')
        .map((stage, i) => {
          let id = String(stage.id || `stage_${i + 1}`).trim() || `stage_${i + 1}`;
          if (usedStageIds.has(id)) id = `${id}_${i + 1}`;
          usedStageIds.add(id);
          return { ...stage, id, name: String(stage.name || `Stage ${i + 1}`).trim() || `Stage ${i + 1}` };
        });
      if (!s.worldConfig.progression.stages.length) s.worldConfig.progression.stages = clone(PRESETS.blank.progression.stages);
      s.worldConfig.progression.baseNeed = cl(finiteNumber(s.worldConfig.progression.baseNeed, 100), 1, 100000000);
      const normalizeDefs = (list, fallback) => {
        const seen = new Set();
        return list.filter(x => x && typeof x === 'object').map((x, i) => {
          let id = String(x.id || `${fallback}_${i + 1}`).trim() || `${fallback}_${i + 1}`;
          if (seen.has(id)) id = `${id}_${i + 1}`;
          seen.add(id);
          return { ...x, id, name: String(x.name || `${fallback} ${i + 1}`).trim() || `${fallback} ${i + 1}` };
        });
      };
      if (!Array.isArray(s.worldConfig.resources)) s.worldConfig.resources = [];
      if (!Array.isArray(s.worldConfig.attributes)) s.worldConfig.attributes = [];
      s.worldConfig.resources = normalizeDefs(s.worldConfig.resources, 'resource');
      s.worldConfig.attributes = normalizeDefs(s.worldConfig.attributes, 'attribute');

      if (s.char && typeof s.char === 'object') {
        s.char.age0 = cl(Number(s.char.age0 ?? s.char.age ?? 18) || 18, 1, 100000);
        s.char.t0 = Math.max(0, Number(s.char.t0) || 0);
        s.char.tension = cl(Math.round(Number(s.char.tension) || 0), 0, 100);
        s.char.stage = cl(Math.floor(Number(s.char.stage) || 0), 0, Math.max(0, (s.worldConfig.progression?.stages?.length || 1) - 1));
        s.char.xp = Math.max(0, Number(s.char.xp) || 0);
        s.char.loc = String(s.char.loc || 'Starting Frontier');
        if (!s.char.attrs || typeof s.char.attrs !== 'object') s.char.attrs = {};
        for (const a of s.worldConfig.attributes || []) {
          if (s.char.attrs[a.id] === undefined) s.char.attrs[a.id] = a.base ?? 10;
        }
        if (!s.char.res || typeof s.char.res !== 'object') s.char.res = {};
        for (const r of s.worldConfig.resources || []) {
          if (s.char.res[r.id] === undefined) s.char.res[r.id] = r.start ?? 0;
        }
        const legacyCheatRecord = s.char.cheat;
        s.char.secretInheritance = typeof normalizeSecretInheritance === 'function' ? normalizeSecretInheritance(s.char.secretInheritance, legacyCheatRecord) : (s.char.secretInheritance || (legacyCheatRecord?.secretName || legacyCheatRecord?.secretSource ? { enabled:true, name:String(legacyCheatRecord.secretName||''), source:String(legacyCheatRecord.secretSource||''), knownBy:String(legacyCheatRecord.secretKnownBy||''), exposureRisk:String(legacyCheatRecord.secretRisk||'') } : null));
        s.char.cheat = normalizeCheat(legacyCheatRecord);
        if (!s.char.extras || typeof s.char.extras !== 'object' || Array.isArray(s.char.extras)) s.char.extras = {};
        for (const [k, v] of Object.entries(s.char.extras)) {
          if (!v || typeof v !== 'object') { delete s.char.extras[k]; continue; }
          s.char.extras[k] = { label: String(v.label || k).slice(0, 80), value: String(v.value ?? '').slice(0, 300) };
        }
        if (!Array.isArray(s.char.milestones)) s.char.milestones = [];
        s.char.milestones = s.char.milestones.map(m =>
          typeof m === 'string' ? { title: m, detail: '', clock: formatClock(s, s.t) } : m
        );
        if (typeof normalizeUweCharacter === 'function') {
          s.char.characterProfile = s.char.characterProfile
            ? normalizeUweCharacter(s.char.characterProfile,{id:'character:protagonist',control:'player'})
            : (typeof migrateLegacyUweCharacterRecord==='function'
              ? migrateLegacyUweCharacterRecord(s.char,{id:'character:protagonist',control:'player'})
              : normalizeUweCharacter({id:'character:protagonist',control:'player',identity:{name:s.char.name||'',age:s.char.age0,gender:s.char.gender||'Unspecified'},appearance:{description:s.char.appearance||''},progression:{stage:s.char.stage},history:Array.isArray(s.char.milestones)?s.char.milestones:[]},{id:'character:protagonist',control:'player'}));
          s.party = typeof normalizeUwePartyState === 'function'
            ? normalizeUwePartyState(s.party||{},s.char.characterProfile)
            : (s.party||{configuration:'single',playerControlled:[s.char.characterProfile],companions:[],companionsEnabled:false});
          for (const companion of s.party.companions||[]) {
            const id=String(companion.entityId||`npc:companion_${String(companion.identity?.name||companion.id).toLowerCase().replace(/[^a-z0-9]+/g,'_').slice(0,48)}`);
            companion.entityId=id;
            const name=String(companion.identity?.name||'Unnamed companion');
            s.rel[id] ||= {name,role:'companion',stance:'Allied',status:'Known',notes:'AI-controlled party companion.'};
            s.npcRecords[id] ||= {id,name,age:companion.identity?.age??null,gender:companion.identity?.gender||'',appearance:companion.appearance?.description||'',personality:companion.personality?.temperament||'',ambition:(companion.motivations||[]).join(', '),background:companion.background?.notes||'',progression:String(companion.progression?.stage||''),abilities:(companion.skills||[]).map(skill=>skill.name).join(', '),faction:'',location:s.char.loc||'',history:'',status:'Active',characterProfile:companion};
          }
          normalizeNpcDossiers(s);
        }
        if (typeof normalizeUweProgressionState === 'function') {
          s.progressionState = normalizeUweProgressionState(s.progressionState || {}, {
            worldConfig:s.worldConfig, legacyStage:s.char?.stage, legacyXp:s.char?.xp, legacyOrigin:s.char?.origin,
            primaryFrameworkId:s.worldComposition?.progression?.primary, secondaryFrameworkId:s.worldComposition?.progression?.secondary, socialFrameworkId:s.worldComposition?.progression?.social,
            characterProfile:s.char?.characterProfile,
            playerControlled:s.party?.playerControlled, companions:s.party?.companions
          });
        }
      }
      if (typeof rgsNormalizeState === 'function') rgsNormalizeState(s);
      normalizeSocialLinks(s);
      if (typeof normalizeCampaignEventState === 'function') normalizeCampaignEventState(s);
      if (typeof validateUweCampaignStateContract === 'function') {
        const contract = validateUweCampaignStateContract(s);
        if (!contract.valid) throw new Error('Campaign state contract failed: ' + contract.issues.filter(issue => issue.level === 'error').map(issue => issue.path + ': ' + issue.message).join('; '));
      }
      return s;
    }

    // label for the 0-100 tension value
    function getTensionLabel(S) {
      const world = getWorld(S);
      const id = world?.uiBase || (typeof basePresetIdOf === 'function' ? basePresetIdOf(world) : (world?.id || 'blank'));
      if (id === 'cultivation') return 'Tribulation & Meridian Strain';
      if (id === 'hunter_gate') return 'Gate Mana & Break Pressure';
      if (id === 'tower_climbing') return 'Spire Trial & Sponsor Heat';
      if (id === 'isekai') return 'Court Scrutiny & Fate Strain';
      if (id === 'medieval') return 'Realm Unrest & Supply Strain';
      if (id === 'scifi') return 'Cyberware Heat & Trace Alert';
      if (id === 'murim') return 'Qi Deviation & Jianghu Grudge';
      if (id === 'wuxia') return 'Duel Heat & Oath Tension';
      if (id === 'post_apocalyptic') return 'Radiation, Scarcity & Threat';
      if (id === 'grimdark') return 'Blight, Despair & Dread';
      if (id === 'urban_fantasy') return 'Veil Exposure & Pact Strain';
      return 'World Tension & Strain';
    }

    // stable id slug from a name
    function stableNameSlug(value, fallback = 'entity') {
      const raw = String(value || '').normalize('NFKC').trim().toLocaleLowerCase();
      const slug = raw.replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-|-$/g, '');
      if (slug) return slug;
      let hash = 2166136261;
      for (const ch of raw) hash = Math.imul(hash ^ ch.codePointAt(0), 16777619) >>> 0;
      return `${fallback}-${hash.toString(36)}`;
    }

    // NPC social graph: links are campaign-owned and reference stable participant IDs.
    // 'player' is the protagonist; all other endpoints must resolve to a known NPC.
    const SOCIAL_LINK_TYPES = ['parent_child', 'spouse', 'romantic', 'betrothed', 'sibling', 'friend', 'ally', 'mentor', 'rival', 'enemy', 'colleague', 'other'];
    // display name for a social-link participant id
    function socialParticipantName(S, id) {
      if (id === 'player' || id === 'character:protagonist') return relationshipText(S.char?.name, 'Protagonist');
      const dossierName = relationshipText(S.npcRecords?.[id]?.name, relationshipText(S.rel?.[id]?.name, ''));
      if (dossierName) return dossierName;
      for (const profile of [...(S.party?.playerControlled || []), ...(S.party?.companions || [])]) {
        if ([profile?.id, profile?.entityId].filter(Boolean).map(String).includes(String(id))) {
          const name = profile.identity?.name || profile.name;
          if (relationshipText(name, '')) return relationshipText(name, 'Unknown character');
        }
      }
      return 'Unknown character';
    }
    // repairs/dedupes the NPC social network
    function normalizeSocialLinks(S) {
      if (!S || typeof S !== 'object') return [];
      if (!Array.isArray(S.socialLinks)) S.socialLinks = [];
      const seen = new Set();
      S.socialLinks = S.socialLinks.filter(x => x && typeof x === 'object').map((x, i) => {
        const fromId = String(x.fromId || '').trim();
        const toId = String(x.toId || '').trim();
        const type = SOCIAL_LINK_TYPES.includes(String(x.type || '').toLowerCase()) ? String(x.type).toLowerCase() : 'other';
        if (!fromId || !toId || fromId === toId) return null;
        const fromKnown = typeof rgsResolveCharacterId === 'function' ? rgsResolveCharacterId(S, fromId).ok : (fromId === 'player' || !!S.npcRecords?.[fromId] || !!S.rel?.[fromId]);
        const toKnown = typeof rgsResolveCharacterId === 'function' ? rgsResolveCharacterId(S, toId).ok : (toId === 'player' || !!S.npcRecords?.[toId] || !!S.rel?.[toId]);
        if (!fromKnown || !toKnown) return null;
        const undirected = ['spouse', 'romantic', 'betrothed', 'sibling'].includes(type);
        const pair = undirected ? [fromId, toId].sort().join('|') : `${fromId}|${toId}`;
        const key = `${type}|${pair}`;
        if (seen.has(key)) return null;
        seen.add(key);
        const uid = String(x.id || `social_${i + 1}_${stableNameSlug(pair, 'link')}`);
        return { id: uid, fromId, toId, type, notes: relationshipText(x.notes, '').slice(0, 1200), since: relationshipText(x.since, '').slice(0, 100), updatedClock: relationshipText(x.updatedClock, '').slice(0, 100), revealed: x.revealed === false || x.secrecy?.level === 'secret' ? false : true };
      }).filter(Boolean);
      return S.socialLinks;
    }

    // In-place sanitizer used at render, prompt, save and export boundaries. It
    // preserves the campaign root object so active UI operations keep valid refs.
    // final cleanup pass on state before save/export
    function sanitizeCampaignState(S) {
      if (!S || typeof S !== 'object') return S;
      scrubPlaceholderData(S);
      normalizeCampaignStateVersion(S);
      normalizeFamilyRelationshipRecords(S);
      normalizeRelationshipRecords(S);
      normalizeNpcDossiers(S);
      if (typeof rgsNormalizeState === 'function') rgsNormalizeState(S);
      normalizeSocialLinks(S);
      return S;
    }

    // Compatibility migration for explicitly identified legacy family rows only.
    // Name-only rows are retained for review; identity is never guessed from a name.
    function syncLegacyFamilyLinks(S) {
      if (typeof rgsNormalizeState === 'function') rgsNormalizeState(S);
      return S?.socialLinks || [];
    }

    // creates/updates a spouse NPC record and link
    function syncSpouseRecord(S, npcId, name, title = 'Spouse / Partner') {
      if (!S.family) S.family = { houseName: '', houseRank: 'Founding Line', housePrestige: 10, spouses: [], children: [] };
      if (!Array.isArray(S.family.spouses)) S.family.spouses = [];
      const cleanName = String(name || '').trim();
      if (!cleanName) return;
      const idx = S.family.spouses.findIndex(sp =>
        (npcId && sp.entityId === npcId) || String(sp.name || '').toLowerCase() === cleanName.toLowerCase()
      );
      const rec = { entityId: npcId || `npc:${stableNameSlug(cleanName, 'npc')}`, name: cleanName, title };
      if (idx >= 0) S.family.spouses[idx] = { ...S.family.spouses[idx], ...rec };
      else S.family.spouses.push(rec);
      if (npcId && typeof rgsCreateRelationship === 'function') {
        rgsNormalizeState(S);
        const result = rgsCreateRelationship(S, {
          id: `family_spouse_${stableNameSlug(npcId, 'character')}`,
          fromCharacterId: 'character:protagonist', toCharacterId: npcId, type: 'spouse',
          notes: 'Confirmed partnership recorded by the campaign relationship system.',
          start: formatClock(S, S.t || 0), status: 'active'
        });
        if (!result.ok && result.reason !== 'duplicate_relationship') return;
      }
    }

    // Link types that define a family (kin) tie; used to derive households.
    const FAMILY_LINK_TYPES = new Set(['parent_child', 'spouse', 'sibling']);
    // Groups people joined by kin links into family units (households). Purely derived;
    // it never mutates state. Each unit = { id, members: [participantId], surnames: [..] }.
    function deriveFamilyUnits(S) {
      normalizeSocialLinks(S);
      const adj = new Map();
      const touch = id => { if (!adj.has(id)) adj.set(id, new Set()); return adj.get(id); };
      for (const l of S.socialLinks || []) {
        if (!FAMILY_LINK_TYPES.has(l.type)) continue;
        touch(l.fromId).add(l.toId);
        touch(l.toId).add(l.fromId);
      }
      const seen = new Set(), units = [];
      for (const start of adj.keys()) {
        if (seen.has(start)) continue;
        seen.add(start);
        const stack = [start], members = [];
        while (stack.length) {
          const id = stack.pop();
          members.push(id);
          for (const nb of adj.get(id) || []) if (!seen.has(nb)) { seen.add(nb); stack.push(nb); }
        }
        if (members.length < 2) continue;   // a lone person is not a household
        const sorted = members.slice().sort();
        const surnames = [];
        for (const id of sorted) {
          const rec = S.npcRecords?.[id];
          const name = socialParticipantName(S, id);
          const sn = nameFold(rec?.surname || splitNameParts(name, rec?.nameOrder || '', S.options?.namingConvention || 'English').surname);
          if (sn) surnames.push(sn);
        }
        units.push({ id: `house_${stableNameSlug(sorted.join('-'), 'unit')}`, members: sorted, surnames });
      }
      return units;
    }
    // most frequent surname within a family unit ('' when there is no clear majority)
    function familyUnitDominantSurname(unit) {
      if (!unit || !Array.isArray(unit.surnames) || !unit.surnames.length) return '';
      const counts = new Map();
      for (const sn of unit.surnames) counts.set(sn, (counts.get(sn) || 0) + 1);
      let best = '', bestN = 0, tie = false;
      for (const [sn, n] of counts) { if (n > bestN) { best = sn; bestN = n; tie = false; } else if (n === bestN) tie = true; }
      return tie ? '' : best;
    }

    // ids of a place's containers, nearest first (loop-safe)
    function atlasAncestors(S, id) {
      const out = [], seen = new Set([id]);
      let cur = S.atlas?.places?.[id]?.parentId;
      while (cur && S.atlas.places[cur] && !seen.has(cur)) { out.push(cur); seen.add(cur); cur = S.atlas.places[cur].parentId; }
      return out;
    }

    // places directly inside a container ('' = top level; places whose parent no longer exists count as top level)
    function atlasChildrenOf(S, parentId) {
      return Object.values(S.atlas?.places || {}).filter(p => parentId ? p.parentId === parentId : (!p.parentId || !S.atlas.places[p.parentId]));
    }

    // "Jade Gate (inside Secret Realm > Azure Peaks)" for the prompt
    function atlasLocationPath(S) {
      const p = S.atlas?.places?.[S.atlas?.currentPlaceId];
      if (!p) return '';
      const up = atlasAncestors(S, p.id).map(i => S.atlas.places[i].name);
      return up.length ? `${p.name} (inside ${up.join(' > ')})` : p.name;
    }

    // adds or updates a place on the Atlas
    function registerAtlasPlace(S, info = {}) {
      const name = String(info.name || '').trim();
      if (!name) return null;
      const slug = stableNameSlug(name, 'place');
      const id = 'place:' + slug;
      const hash = [...id].reduce((acc, ch) => ((acc * 31) + ch.charCodeAt(0)) % 997, 7);
      const prev = S.atlas.places[id];
      const place = {
        id,
        name,
        region: info.region || prev?.region || 'Frontier',
        kind: info.kind || prev?.kind || 'Landmark',
        danger: info.danger || prev?.danger || 'Low',
        controller: info.controller || prev?.controller || 'Unclaimed',
        parentId: info.parentId !== undefined ? String(info.parentId || '') : (prev?.parentId || ''),
        desc: info.desc || prev?.desc || '',
        visited: !!(info.visited || prev?.visited),
        coords: prev?.coords || {
          x: cl(14 + (hash % 72), 12, 86),
          y: cl(14 + (Math.floor(hash / 7) % 72), 12, 86)
        }
      };
      S.atlas.places[id] = place;
      if (place.parentId && (place.parentId === id || atlasAncestors(S, place.parentId).includes(id))) place.parentId = '';   // never create a containment loop
      if (info.visited) {
        if (S.options?.autoAtlasRoutes !== false && S.atlas.currentPlaceId && S.atlas.currentPlaceId !== id && S.atlas.places[S.atlas.currentPlaceId]) {
          const exists = S.atlas.routes.some(r =>
            (r.from === S.atlas.currentPlaceId && r.to === id) || (r.from === id && r.to === S.atlas.currentPlaceId)
          );
          if (!exists) S.atlas.routes.push({ from: S.atlas.currentPlaceId, to: id });
        }
        S.atlas.currentPlaceId = id;
        if (S.char) S.char.loc = name;
      }
      return place;
    }
