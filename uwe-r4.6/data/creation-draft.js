// Shared, transient Creation Studio draft contract.
// Keep the legacy flat field names during v2.0 migration so existing UI adapters
// can move to this contract incrementally without changing campaign save data.

const CREATION_DRAFT_VERSION = 1;

const CREATION_DRAFT_TEXT_LIMITS = {
  worldName: 100, presetLabel: 100, namingConvention: 80, aiOutline: 12000,
  aiTone: 120, aiComplexity: 120, name: 120, gender: 60, appearance: 2000,
  body: 160, aptitude: 160, profession: 160, archetype: 160, temperament: 160,
  ambition: 500, coreValues: 1000, flawOrCode: 1000, traitA: 160, traitB: 160,
  originName: 160, factionName: 160, factionRank: 120, factionStance: 120,
  region: 200, place: 200, realmDanger: 100, houseName: 160, houseRank: 120,
  startingSpouse: 120, startingBondName: 120, startingBondRole: 100,
  startingItem: 200, startingTechnique: 200, startingAsset: 200,
  openingNotes: 12000, pacing: 120, difficulty: 120, worldRules: 30000,
  worldPremise: 20000
};

// Normalize a draft without removing extension fields used by preset schemas or
// future creator modules. This is intentionally not a campaign-state normalizer.
function normalizeCreationDraft(raw, preset) {
  const input = raw && typeof raw === 'object' && !Array.isArray(raw) ? clone(raw) : {};
  const out = { ...input, draftVersion: CREATION_DRAFT_VERSION };
  const activePresetId = String(preset?.id || input.presetId || 'blank');
  out.presetId = activePresetId;
  out.variantId = String(input.variantId || 'Standard').slice(0, 100);

  for (const [key, limit] of Object.entries(CREATION_DRAFT_TEXT_LIMITS)) {
    if (input[key] !== undefined && input[key] !== null) {
      out[key] = String(input[key]).slice(0, limit);
    }
  }

  const numeric = (key, fallback, min, max, integer = false) => {
    const value = Number(input[key]);
    const n = Number.isFinite(value) ? value : fallback;
    const bounded = cl(n, min, max);
    out[key] = integer ? Math.round(bounded) : bounded;
  };
  numeric('age', 18, 1, 100000, true);
  numeric('startYear', Number(preset?.calendar?.startYear) || 1000, -1000000, 1000000, true);
  numeric('resourceMult', 1, 0.2, 5);
  numeric('xpMult', 1, 0.2, 5);
  numeric('startingTension', 10, 0, 100, true);

  if (input.startingStageIdx === null || input.startingStageIdx === undefined || input.startingStageIdx === '') {
    out.startingStageIdx = null;
  } else {
    const maxStage = Math.max(0, (preset?.progression?.stages?.length || 1) - 1);
    const stage = Number(input.startingStageIdx);
    out.startingStageIdx = Number.isFinite(stage) ? cl(Math.floor(stage), 0, maxStage) : null;
  }

  out.originIdx = Math.max(0, Math.floor(Number(input.originIdx) || 0));
  out.extras = input.extras && typeof input.extras === 'object' && !Array.isArray(input.extras)
    ? Object.fromEntries(Object.entries(input.extras).slice(0, 100).map(([key, value]) => [String(key).slice(0, 100), String(value ?? '').slice(0, 1000)]))
    : {};
  out.importedLore = Array.isArray(input.importedLore) ? clone(input.importedLore).slice(0, 1000) : [];
  out.worldComposition = input.worldComposition && typeof input.worldComposition === 'object' && !Array.isArray(input.worldComposition) ? clone(input.worldComposition) : {};
  const legacyCheat=input.cheat&&typeof input.cheat==='object'?input.cheat:{};
  if (input.cheat && typeof input.cheat === 'object') { const c=input.cheat; out.cheat={...c,enabled:c.enabled===true,advantageId:String(c.advantageId||'').slice(0,100),presetId:String(c.presetId||'').slice(0,240),registryCategory:String(c.registryCategory||'').slice(0,40),type:String(c.type||'').slice(0,120),name:String(c.name||'').slice(0,120),description:String(c.description||'').slice(0,20000),capabilities:String(c.capabilities||'').slice(0,20000),activation:String(c.activation||'').slice(0,12000),resources:String(c.resources||'').slice(0,12000),sideEffects:String(c.sideEffects||'').slice(0,12000),unlocks:String(c.unlocks||'').slice(0,12000),discoveryRisks:String(c.discoveryRisks||'').slice(0,12000),limits:String(c.limits||'').slice(0,20000),trigger:String(c.trigger||'').slice(0,20000),stages:Array.isArray(c.stages)?c.stages.slice(0,8).map(x=>String(x).slice(0,40)):[],stage:String(c.stage||'').slice(0,40),full:String(c.full||'').slice(0,200000)}; } else out.cheat={enabled:false,advantageId:'',presetId:'',registryCategory:'',type:'',name:'',description:'',capabilities:'',activation:'',resources:'',sideEffects:'',unlocks:'',discoveryRisks:'',limits:'',trigger:'',stages:[],stage:'',full:''};
  const si=input.secretInheritance&&typeof input.secretInheritance==='object'?input.secretInheritance:{};
  out.secretInheritance={enabled:si.enabled===true||!!(legacyCheat.secretName||legacyCheat.secretSource),name:String(si.name||legacyCheat.secretName||'').slice(0,200),type:String(si.type||'').slice(0,120),source:String(si.source||legacyCheat.secretSource||'').slice(0,20000),history:String(si.history||'').slice(0,30000),nature:String(si.nature||'').slice(0,20000),inheritedAssets:String(si.inheritedAssets||'').slice(0,20000),capabilities:String(si.capabilities||'').slice(0,30000),restrictions:String(si.restrictions||'').slice(0,20000),awakeningConditions:String(si.awakeningConditions||'').slice(0,20000),hiddenTruths:String(si.hiddenTruths||'').slice(0,20000),knownBy:String(si.knownBy||legacyCheat.secretKnownBy||'').slice(0,10000),exposureRisk:String(si.exposureRisk||legacyCheat.secretRisk||'').slice(0,20000),full:String(si.full||'').slice(0,200000)};
  out.adaptiveCreationAnswers = input.adaptiveCreationAnswers && typeof input.adaptiveCreationAnswers === 'object' && !Array.isArray(input.adaptiveCreationAnswers)
    ? Object.fromEntries(Object.entries(input.adaptiveCreationAnswers).slice(0,100).map(([key,value]) => {
        const safeKey=String(key).slice(0,100);
        if (Array.isArray(value)) return [safeKey,value.slice(0,100).map(item=>String(item).slice(0,500))];
        if (typeof value === 'boolean') return [safeKey,value];
        if (typeof value === 'number') return [safeKey,Number.isFinite(value)?Math.max(-1000000000,Math.min(1000000000,value)):0];
        return [safeKey,String(value??'').slice(0,10000)];
      })) : {};
  out.worldComposition.narrativeStyles = Array.isArray(out.worldComposition.narrativeStyles) ? [...new Set(out.worldComposition.narrativeStyles.map(String))].slice(0,12) : [];
  out.worldComposition.narrativeControls = out.worldComposition.narrativeControls && typeof out.worldComposition.narrativeControls === 'object' ? Object.fromEntries(Object.entries(out.worldComposition.narrativeControls).filter(([key,value]) => /^[a-zA-Z][a-zA-Z0-9_]{0,39}$/.test(key) && Number.isFinite(Number(value))).slice(0,40).map(([key,value]) => [key,Math.max(0,Math.min(100,Number(value)))])) : {};
  out.partyConfiguration = typeof UWE_PARTY_CONFIGURATIONS !== 'undefined' && Object.prototype.hasOwnProperty.call(UWE_PARTY_CONFIGURATIONS, input.partyConfiguration) ? input.partyConfiguration : 'single';
  out.quickStartGenerated = input.quickStartGenerated === true;
  out.characterArchetypes = Array.isArray(input.characterArchetypes) ? [...new Set(input.characterArchetypes.map(String))].slice(0,20) : (input.archetype ? [String(input.archetype).toLowerCase().replace(/[^a-z0-9]+/g,'_')] : []);
  out.characterProfessions = Array.isArray(input.characterProfessions) ? clone(input.characterProfessions).slice(0,20) : (input.profession ? [{id:'legacy_custom_profession',name:String(input.profession),status:'current'}] : []);
  const normalizeDraftPartyCharacter=(raw,index,control)=>{
    const c=raw&&typeof raw==='object'?raw:{};
    const profile=typeof normalizeUweCharacter==='function'?normalizeUweCharacter({...clone(c),id:c.id||`character:${control==='ai'?'companion':'player'}-${index+1}`,control},{id:c.id||`character:${control==='ai'?'companion':'player'}-${index+1}`,control}):clone(c);
    profile.id=String(profile.id||`character:${control==='ai'?'companion':'player'}-${index+1}`).slice(0,120);profile.control=control;
    profile.identity=profile.identity&&typeof profile.identity==='object'?profile.identity:{};
    profile.background=profile.background&&typeof profile.background==='object'?profile.background:{notes:''};
    profile.appearance=profile.appearance&&typeof profile.appearance==='object'?profile.appearance:{description:''};
    profile.personality=profile.personality&&typeof profile.personality==='object'?profile.personality:{traits:[],notes:''};
    profile.archetypes=Array.isArray(profile.archetypes)?profile.archetypes:[];profile.professions=Array.isArray(profile.professions)?profile.professions:[];
    profile.motivations=Array.isArray(profile.motivations)?profile.motivations:[];profile.skills=Array.isArray(profile.skills)?profile.skills:[];
    profile.relationships=Array.isArray(profile.relationships)?profile.relationships:[];profile.affiliations=Array.isArray(profile.affiliations)?profile.affiliations:[];
    profile.resources=profile.resources&&typeof profile.resources==='object'?profile.resources:{entries:[],notes:''};profile.resources.entries=Array.isArray(profile.resources.entries)?profile.resources.entries:[];
    return profile;
  };
  out.protagonistRelationships = Array.isArray(input.protagonistRelationships) ? input.protagonistRelationships.slice(0,200).map((r,i)=>({id:String(r?.id||`protagonist_party_rel_${i+1}`).slice(0,120),targetCharacterId:String(r?.targetCharacterId||'').slice(0,120),name:String(r?.name||'').slice(0,120),type:String(r?.type||'Friend').slice(0,80),disposition:String(r?.disposition||'Neutral').slice(0,80),trustLevel:Math.max(0,Math.min(100,Number(r?.trustLevel??50)||0)),description:String(r?.description||'').slice(0,1500)})).filter(r=>r.targetCharacterId||r.name) : [];
  out.companions = Array.isArray(input.companions) ? input.companions.slice(0,20).map((c,i)=>normalizeDraftPartyCharacter(c,i,'ai')) : [];
  out.additionalPlayerCharacters = Array.isArray(input.additionalPlayerCharacters) ? input.additionalPlayerCharacters.slice(0,1).map((c,i)=>normalizeDraftPartyCharacter(c,i+1,'player')) : [];
  out.backgroundEntries = Array.isArray(input.backgroundEntries) ? [...new Set(input.backgroundEntries.map(String))].slice(0,40) : [];
  out.backgroundNotes = String(input.backgroundNotes || '').slice(0,3000);
  out.characterBackgroundDetails = input.characterBackgroundDetails && typeof input.characterBackgroundDetails === 'object' ? Object.fromEntries(['familyHistory','educationHistory','socialStanding','previousOccupations','previousAffiliations','achievements','failures','secrets','enemies','timeline'].map(key => [key,String(input.characterBackgroundDetails[key] || '').slice(0,3000)])) : {};
  out.characterSocialProfile = input.characterSocialProfile && typeof input.characterSocialProfile==='object' ? {standing:String(input.characterSocialProfile.standing||'').slice(0,500),class:String(input.characterSocialProfile.class||'').slice(0,120),title:String(input.characterSocialProfile.title||'').slice(0,120),inheritance:String(input.characterSocialProfile.inheritance||'').slice(0,300),legalStatus:String(input.characterSocialProfile.legalStatus||'').slice(0,120),positions:Array.isArray(input.characterSocialProfile.positions)?input.characterSocialProfile.positions.map(String).slice(0,40):[],notes:String(input.characterSocialProfile.notes||'').slice(0,1200)} : {standing:'',class:'',title:'',inheritance:'',legalStatus:'',positions:[],notes:''};
  const normalizeHistoryRecord = (record, index, kind) => {
    const item = record && typeof record === 'object' && !Array.isArray(record) ? record : {};
    const text = (key, limit = 1200) => String(item[key] ?? '').trim().slice(0, limit);
    const base = { id: text('id', 120) || `${kind}_${index + 1}`, name: text('name', 160), status: text('status', 80) || 'Unspecified', start: text('start', 80), end: text('end', 80), notes: text('notes', 1200) };
    if (kind === 'education') return { ...base, level: text('level', 120), mentor: text('mentor', 160), institution: text('institution', 180), field: text('field', 160) };
    return { ...base, type: text('type', 100) || 'Other', role: text('role', 160), organization: text('organization', 180), rank: text('rank', 120) };
  };
  out.characterEducationRecords = Array.isArray(input.characterEducationRecords) ? input.characterEducationRecords.slice(0,100).map((item,index)=>normalizeHistoryRecord(item,index,'education')).filter(item=>item.name) : [];
  out.characterServiceRecords = Array.isArray(input.characterServiceRecords) ? input.characterServiceRecords.slice(0,100).map((item,index)=>normalizeHistoryRecord(item,index,'service')).filter(item=>item.name) : [];
  for (const key of ['characterStatuses','characterNarrativeRoles','characterPartyRoles','characterGameplayRoles']) out[key]=Array.isArray(input[key])?[...new Set(input[key].map(String))].slice(0,60):[];
  out.characterTemporalIdentity = input.characterTemporalIdentity && typeof input.characterTemporalIdentity==='object' ? {kind:String(input.characterTemporalIdentity.kind||'').slice(0,120),origin:String(input.characterTemporalIdentity.origin||'').slice(0,300),entries:Array.isArray(input.characterTemporalIdentity.entries)?input.characterTemporalIdentity.entries.map(String).slice(0,60):[],notes:String(input.characterTemporalIdentity.notes||'').slice(0,1200)} : {kind:'',origin:'',entries:[],notes:''};
  out.upbringing = String(input.upbringing || '').slice(0,120);
  out.upbringingDetails = String(input.upbringingDetails || '').slice(0,2000);
  out.characterPersonality = input.characterPersonality && typeof input.characterPersonality === 'object' ? clone(input.characterPersonality) : {};
  out.characterPersonality.dimensions = out.characterPersonality.dimensions && typeof out.characterPersonality.dimensions === 'object' ? out.characterPersonality.dimensions : {};
  out.characterPersonality.traits = Array.isArray(out.characterPersonality.traits) ? [...new Set(out.characterPersonality.traits.map(String))].slice(0,40) : [];
  for (const key of ['strengths','weaknesses','fears','habits','beliefs']) out.characterPersonality[key] = Array.isArray(out.characterPersonality[key]) ? out.characterPersonality[key].map(String).slice(0,30) : [];
  out.characterMotivations = Array.isArray(input.characterMotivations) ? [...new Set(input.characterMotivations.map(String))].slice(0,40) : [];
  out.customCharacterCatalogues = {};
  const customCatalogueTypes = new Set(['archetypes','professions','backgrounds','personalityTraits','motivations','skills','potential']);
  if (input.customCharacterCatalogues && typeof input.customCharacterCatalogues === 'object' && !Array.isArray(input.customCharacterCatalogues)) {
    for (const [type, items] of Object.entries(input.customCharacterCatalogues)) {
      if (!customCatalogueTypes.has(type) || !items || typeof items !== 'object' || Array.isArray(items)) continue;
      const safeItems = {};
      for (const [id, item] of Object.entries(items).slice(0, 100)) {
        if (!/^custom_[a-z0-9_]{1,40}$/.test(id) || !item || typeof item !== 'object') continue;
        const name = String(item.name || '').trim().slice(0, 120);
        if (!name) continue;
        safeItems[id] = { id, name, category: String(item.category || 'custom').slice(0, 40), description: String(item.description || 'User-defined entry.').slice(0, 300), ...(item.compatibleWorlds ? { compatibleWorlds: '*' } : {}) };
      }
      out.customCharacterCatalogues[type] = safeItems;
    }
  }
  for (const key of ['species','lineage','nationality','civilization','birthplace','residence','socialStatus','legalIdentity']) out[key] = String(input[key] || '').slice(0,200);
  out.characterAppearance = input.characterAppearance && typeof input.characterAppearance === 'object' ? clone(input.characterAppearance) : {description:String(input.appearance||'')};
  if (!out.characterAppearance.description && input.appearance) out.characterAppearance.description=String(input.appearance);
  for (const [key,limit] of Object.entries({description:2000,height:80,build:120,hair:120,eyes:120,features:1000,marks:1000,clothing:1000,style:500,speciesDetails:1000})) out.characterAppearance[key]=String(out.characterAppearance[key]||'').slice(0,limit);
  out.attributeSystem = input.attributeSystem && typeof input.attributeSystem === 'object' ? clone(input.attributeSystem) : {};
  out.attributeSystem.model = ['numeric','descriptor','rank','freeform'].includes(out.attributeSystem.model) ? out.attributeSystem.model : 'freeform';
  out.attributeSystem.scaleMin = Number.isFinite(Number(out.attributeSystem.scaleMin)) ? Math.max(-100000,Math.min(100000,Number(out.attributeSystem.scaleMin))) : 0;
  out.attributeSystem.scaleMax = Number.isFinite(Number(out.attributeSystem.scaleMax)) ? Math.max(out.attributeSystem.scaleMin,Math.min(100000,Number(out.attributeSystem.scaleMax))) : 10;
  out.attributeSystem.scaleLabel = String(out.attributeSystem.scaleLabel||'').slice(0,80);
  out.attributeSystem.notes = String(out.attributeSystem.notes||'').slice(0,2000);
  out.characterAttributes = Array.isArray(input.characterAttributes) ? input.characterAttributes.slice(0,100).map((a,i)=>({id:String(a?.id||`attribute_${i+1}`).slice(0,100),name:String(a?.name||'').slice(0,120),category:String(a?.category||'Custom').slice(0,80),value:a?.value===undefined?'':String(a.value).slice(0,120),unit:String(a?.unit||'').slice(0,40),description:String(a?.description||'').slice(0,500)})).filter(a=>a.name) : [];
  out.characterSkills = Array.isArray(input.characterSkills) ? input.characterSkills.slice(0,200).map((skill,i)=>({id:String(skill?.id||`skill_${i+1}`).slice(0,120),name:String(skill?.name||'').slice(0,120),category:String(skill?.category||'Custom').slice(0,80),proficiency:['Untrained','Novice','Competent','Skilled','Expert','Master'].includes(skill?.proficiency)?skill.proficiency:'Untrained',experience:String(skill?.experience||'').slice(0,120),specialization:String(skill?.specialization||'').slice(0,200),linkedAttributes:Array.isArray(skill?.linkedAttributes)?[...new Set(skill.linkedAttributes.map(String))].slice(0,20):[],notes:String(skill?.notes||'').slice(0,1000)})).filter(skill=>skill.name) : [];
  out.characterRelationships = Array.isArray(input.characterRelationships) ? input.characterRelationships.slice(0,200).map((r,i)=>({id:String(r?.id||`relationship_${i+1}`).slice(0,120),name:String(r?.name||'').slice(0,120),type:String(r?.type||'Other').slice(0,80),role:String(r?.role||'').slice(0,120),strength:Math.max(0,Math.min(100,Number(r?.strength)||0)),trust:String(r?.trust||'').slice(0,80),history:String(r?.history||'').slice(0,1500),obligations:String(r?.obligations||'').slice(0,1000),notes:String(r?.notes||'').slice(0,1000)})) : [];
  out.characterAffiliations = Array.isArray(input.characterAffiliations) ? input.characterAffiliations.slice(0,100).map((a,i)=>({id:String(a?.id||`affiliation_${i+1}`).slice(0,120),name:String(a?.name||'').slice(0,160),type:String(a?.type||'Other').slice(0,100),role:String(a?.role||'').slice(0,120),status:String(a?.status||'Member').slice(0,80),loyalty:String(a?.loyalty||'').slice(0,80),notes:String(a?.notes||'').slice(0,1200)})) : [];
  out.characterPotential = input.characterPotential && typeof input.characterPotential === 'object' ? clone(input.characterPotential) : {};
  out.characterPotential.entries = Array.isArray(out.characterPotential.entries) ? out.characterPotential.entries.slice(0,100).map((item,i)=>({id:String(item?.id||`potential_${i+1}`).slice(0,120),name:String(item?.name||'').slice(0,120),category:String(item?.category||'Custom').slice(0,80),rating:String(item?.rating||'').slice(0,120),notes:String(item?.notes||'').slice(0,1000)})).filter(item=>item.name) : [];
  out.characterPotential.notes = String(out.characterPotential.notes||'').slice(0,2000);
  out.characterCreationMode = ['quick','guided','detailed','custom'].includes(input.characterCreationMode) ? input.characterCreationMode : 'guided';
  out.characterOverviewNotes = String(input.characterOverviewNotes||'').slice(0,3000);
  out.characterResources = input.characterResources && typeof input.characterResources === 'object' ? clone(input.characterResources) : {};
  out.characterResources.entries = typeof normalizeUweResourceEntries === 'function'
    ? normalizeUweResourceEntries(out.characterResources.entries)
    : (Array.isArray(out.characterResources.entries) ? out.characterResources.entries.slice(0,200).filter(item=>item&&String(item.name||'').trim()).map(item=>({...item})) : []);
  out.characterResources.notes = String(out.characterResources.notes||'').slice(0,3000);
  out.characterCustomFields = Array.isArray(input.characterCustomFields) ? input.characterCustomFields.slice(0,100).map((field,i)=>({
    id:String(field?.id||`custom_field_${i+1}`).slice(0,120),name:String(field?.name||'').trim().slice(0,120),
    value:String(field?.value??'').slice(0,2000),type:['text','number','boolean','date','longtext'].includes(field?.type)?field.type:'text',
    group:String(field?.group||'Custom').slice(0,80)
  })).filter(field=>field.name) : [];
  out.autoAtlasRoutes = input.autoAtlasRoutes !== false;
  out.autoBondSync = input.autoBondSync !== false;
  out.showOptionsPanel = input.showOptionsPanel !== false;
  return out;
}



// Party relationship labels are written from the source character's point of view.
// Directional labels have an explicit inverse on the other character's profile.
const UWE_PARTY_RELATIONSHIP_INVERSES = Object.freeze({
  Parent:'Child', Child:'Parent', 'Adoptive parent':'Adopted child', 'Adopted child':'Adoptive parent',
  'Foster parent':'Foster child', 'Foster child':'Foster parent', 'Step-parent':'Step-child', 'Step-child':'Step-parent',
  Mentor:'Student', Student:'Mentor', Master:'Disciple', Disciple:'Master', Servant:'Master', Lord:'Vassal', Vassal:'Lord',
  Guardian:'Ward', Ward:'Guardian', Employer:'Employee', Employee:'Employer', Commander:'Subordinate', Subordinate:'Commander'
});
function getUwePartyRelationshipInverseType(type) {
  return UWE_PARTY_RELATIONSHIP_INVERSES[String(type || 'Friend')] || String(type || 'Friend');
}

// Create a complete, persistent two-sided link in one operation. In particular,
// never create a blank row: CreationDraft normalisation intentionally removes
// relationship records that have neither a target ID nor a name.
function createUwePartyRelationship(profiles, sourceCharacterId, targetCharacterId, relationship = {}) {
  if (!Array.isArray(profiles) || !sourceCharacterId || !targetCharacterId || sourceCharacterId === targetCharacterId) return { ok:false, reason:'invalid_party_members' };
  const source = profiles.find(profile => profile && String(profile.id || '') === String(sourceCharacterId));
  const target = profiles.find(profile => profile && String(profile.id || '') === String(targetCharacterId));
  if (!source || !target) return { ok:false, reason:'party_member_not_found' };
  source.relationships = Array.isArray(source.relationships) ? source.relationships : [];
  const id = String(relationship.id || `party_rel_${Date.now().toString(36)}_${Math.random().toString(36).slice(2,9)}`);
  if (source.relationships.some(item => item?.id === id) || (Array.isArray(target.relationships) && target.relationships.some(item => item?.id === id))) return { ok:false, reason:'relationship_id_conflict' };
  const type = String(relationship.type || 'Friend');
  const targetName = String(target.identity?.name || target.name || 'Party member');
  const row = {
    id, targetCharacterId:String(targetCharacterId), name:targetName, type,
    disposition:String(relationship.disposition || 'Neutral'),
    trustLevel:Math.max(0,Math.min(100,Number(relationship.trustLevel ?? 50) || 0)),
    description:String(relationship.description || '')
  };
  source.relationships.push(row);
  if (!synchronizeUwePartyRelationship(profiles, sourceCharacterId, targetCharacterId, row, false)) {
    source.relationships.pop();
    return { ok:false, reason:'reciprocal_link_failed' };
  }
  return { ok:true, relationship:row };
}

// Keep party-member relationship links reciprocal while retaining one stable link ID.
// Profiles are draft-owned objects; this helper never mutates campaign state.
function synchronizeUwePartyRelationship(profiles, sourceCharacterId, targetCharacterId, relationship, remove = false) {
  if (!Array.isArray(profiles) || !sourceCharacterId || !targetCharacterId || sourceCharacterId === targetCharacterId || !relationship?.id) return false;
  const source = profiles.find(profile => profile && String(profile.id || '') === String(sourceCharacterId));
  const target = profiles.find(profile => profile && String(profile.id || '') === String(targetCharacterId));
  if (!source || !target) return false;
  target.relationships = Array.isArray(target.relationships) ? target.relationships : [];
  const index = target.relationships.findIndex(item => item?.id === relationship.id);
  if (remove) {
    if (index >= 0) target.relationships.splice(index, 1);
    return true;
  }
  const sourceName = String(source?.identity?.name || source?.name || 'Party member');
  const reverse = index >= 0 ? target.relationships[index] : { id: relationship.id };
  Object.assign(reverse, {
    id: relationship.id,
    targetCharacterId: sourceCharacterId,
    name: sourceName,
    type: getUwePartyRelationshipInverseType(relationship.type),
    disposition: String(relationship.disposition || 'Neutral'),
    trustLevel: Math.max(0, Math.min(100, Number(relationship.trustLevel ?? 50) || 0)),
    description: String(relationship.description || '')
  });
  if (index < 0) target.relationships.push(reverse);
  return true;
}

// Transition the shared draft when the selected preset or variant changes.
// Values that were selected from the old preset's option pools are reset only
// when the new preset does not offer them; custom/free-form values are retained.
function transitionCreationDraft(raw, fromPreset, toPreset, nextVariantId = 'Standard') {
  const draft = clone(raw && typeof raw === 'object' ? raw : {});
  if (!toPreset || typeof toPreset !== 'object') return draft;

  const list = values => (Array.isArray(values) ? values : []).map(value =>
    typeof value === 'string' ? value : String(value?.name ?? value?.label ?? value?.id ?? '')
  ).filter(Boolean);
  const chooseCompatible = (key, oldOptions, newOptions, fallback) => {
    const current = String(draft[key] ?? '');
    const oldList = list(oldOptions);
    const newList = list(newOptions);
    if (!current) { draft[key] = fallback ?? newList[0] ?? ''; return; }
    // Keep custom entries. Only reset a value known to be an old-preset option
    // when that option is absent from the new preset.
    if (oldList.includes(current) && !newList.includes(current)) {
      draft[key] = fallback ?? newList[0] ?? '';
    }
  };

  const oldPool = fromPreset ? getPresetCreationPool(fromPreset) : {};
  const newPool = getPresetCreationPool(toPreset);
  const oldSchema = fromPreset ? getCreationSchema(fromPreset) : {};
  const newSchema = getCreationSchema(toPreset);

  chooseCompatible('body', oldPool.bodies, newPool.bodies, newPool.bodies?.[0] || STARTING_BODY_OPTIONS[0]);
  chooseCompatible('aptitude', oldPool.aptitudes, newPool.aptitudes, newPool.aptitudes?.[0] || STARTING_APTITUDE_OPTIONS[0]);
  chooseCompatible('profession', oldPool.professions, newPool.professions, newPool.professions?.[0] || STARTING_PROFESSION_OPTIONS[0]);
  chooseCompatible('startingTechnique', oldPool.techniques, newPool.techniques, newPool.techniques?.[0] || STARTING_TECHNIQUE_OPTIONS[0]);
  chooseCompatible('region', oldPool.regions, newPool.regions, newPool.regions?.[0] || '');
  chooseCompatible('place', oldPool.places, newPool.places, newPool.places?.[0] || '');
  chooseCompatible('traitA', oldPool.traitsA || fromPreset?.traits?.optionsA, newPool.traitsA || toPreset?.traits?.optionsA, newPool.traitsA?.[0] || '');
  chooseCompatible('traitB', oldPool.traitsB || fromPreset?.traits?.optionsB, newPool.traitsB || toPreset?.traits?.optionsB, newPool.traitsB?.[0] || '');
  chooseCompatible('archetype', oldSchema.archetypes, newSchema.archetypes, newSchema.archetypes?.[0] || Object.values(UWE_CHARACTER_ARCHETYPE_LIBRARY || {})[0]?.name || 'Wanderer');
  chooseCompatible('temperament', oldSchema.temperaments, newSchema.temperaments, newSchema.temperaments?.[0] || 'Measured & Observant');
  chooseCompatible('ambition', oldSchema.ambitions, newSchema.ambitions, newSchema.ambitions?.[0] || 'Carve an unshakable place in the world');

  const oldOrigins = fromPreset?.origins || [];
  const newOrigins = toPreset.origins || [{ name: 'Wanderer' }];
  const oldOriginNames = list(oldOrigins);
  const newOriginNames = list(newOrigins);
  const currentOrigin = String(draft.originName || '');
  if (!currentOrigin || (oldOriginNames.includes(currentOrigin) && !newOriginNames.includes(currentOrigin))) {
    draft.originIdx = 0;
    draft.originName = newOriginNames[0] || 'Wanderer';
  } else {
    const found = newOriginNames.findIndex(name => name.toLowerCase() === currentOrigin.toLowerCase());
    if (found >= 0) draft.originIdx = found;
  }

  const oldRanks = fromPreset?.factionRanks || ['Outsider', 'Initiate', 'Member', 'Senior', 'Elder', 'Leader'];
  const newRanks = toPreset.factionRanks || ['Outsider', 'Initiate', 'Member', 'Senior', 'Elder', 'Leader'];
  chooseCompatible('factionRank', oldRanks, newRanks, newRanks[0] || 'Initiate');

  // Preserve user-authored world text, but replace untouched defaults with the
  // target preset's defaults so a preset switch does not carry unrelated canon.
  if (!String(draft.worldRules || '').trim() || draft.worldRules === fromPreset?.defaultRules) {
    draft.worldRules = toPreset.defaultRules || '';
  }
  if (!String(draft.worldPremise || '').trim() || draft.worldPremise === fromPreset?.lore?.premise) {
    draft.worldPremise = toPreset.lore?.premise || '';
  }
  if (!String(draft.worldName || '').trim() || draft.worldName === fromPreset?.name) draft.worldName = toPreset.name || '';
  if (!String(draft.presetLabel || '').trim() || draft.presetLabel === (fromPreset?.presetLabel || fromPreset?.genre)) {
    draft.presetLabel = toPreset.presetLabel || toPreset.genre || '';
  }

  const extras = { ...(draft.extras && typeof draft.extras === 'object' ? draft.extras : {}) };
  for (const field of newSchema.extras || []) {
    if (!(field.id in extras)) extras[field.id] = field.def ?? '';
  }
  draft.extras = extras;
  draft.presetId = String(toPreset.id || 'blank');
  draft.variantId = String(nextVariantId || 'Standard');
  return normalizeCreationDraft(draft, toPreset);
}

// Issues are structured so Guided/Custom/AI-assisted views can share one review
// surface. Most creator fields are intentionally optional and free-form.
function validateCreationDraft(draft, preset) {
  const issues = [];
  if (!draft || typeof draft !== 'object' || Array.isArray(draft)) {
    return [{ level: 'error', code: 'draft.invalid', message: 'Creation draft is missing or invalid.' }];
  }
  if (!preset || typeof preset !== 'object') {
    issues.push({ level: 'error', code: 'preset.missing', message: 'Select a valid world preset before launching.' });
  }
  const age = Number(draft.age);
  if (!Number.isFinite(age) || age < 1 || age > 100000) {
    issues.push({ level: 'error', code: 'protagonist.age', message: 'Starting age must be between 1 and 100,000.' });
  }
  if (typeof validateUwePartyDraft === 'function') {
    for (const issue of validateUwePartyDraft({ configuration:draft.partyConfiguration || 'single', members:[] })) {
      if (issue.level === 'error') issues.push({ level:'error', code:issue.code, message:issue.message });
    }
  }
  if (typeof UWE_PARTY_CONFIGURATIONS !== 'undefined' && (UWE_PARTY_CONFIGURATIONS[draft.partyConfiguration]?.playerCharacters || 1) > 1) {
    const second = draft.additionalPlayerCharacters?.[0];
    if (!String(second?.identity?.name || '').trim()) issues.push({level:'error',code:'party.player2_name',message:'Name the second player-controlled protagonist or switch to a single-protagonist party.'});
  }
  if (Array.isArray(draft.characterArchetypes)) for (const id of draft.characterArchetypes) {
    if (typeof UWE_CHARACTER_ARCHETYPE_LIBRARY !== 'undefined' && !UWE_CHARACTER_ARCHETYPE_LIBRARY[id]) issues.push({level:'error',code:'character.unknown_archetype',message:`Unknown archetype: ${id}`});
  }
  if (Array.isArray(draft.characterProfessions)) for (const item of draft.characterProfessions) {
    const id = typeof item === 'string' ? item : item?.id;
    if (id && typeof UWE_PROFESSION_LIBRARY !== 'undefined' && !UWE_PROFESSION_LIBRARY[id] && id !== 'legacy_custom_profession') issues.push({level:'error',code:'character.unknown_profession',message:`Unknown profession: ${id}`});
  }
  const extras = draft.extras;
  if (extras !== undefined && (!extras || typeof extras !== 'object' || Array.isArray(extras))) {
    issues.push({ level: 'error', code: 'draft.extras', message: 'Preset-specific creation fields must be a key/value object.' });
  }
  if (typeof resolveUweAdaptiveCreationFields === 'function' && typeof getUweAdaptiveCreationSelection === 'function') {
    const adaptive=resolveUweAdaptiveCreationFields(getUweAdaptiveCreationSelection(draft,preset));
    if (!adaptive.valid) for (const issue of adaptive.issues.filter(x=>x.severity==='error')) issues.push({level:'error',code:'adaptive.field_definition',message:issue.message});
    const allowed=new Map(adaptive.fields.map(field=>[field.id,field]));
    for (const [id,value] of Object.entries(draft.adaptiveCreationAnswers||{})) {
      const field=allowed.get(id); if(!field) continue;
      if(field.type==='number' && value!=='' && (!Number.isFinite(Number(value)) || (field.min!==undefined&&Number(value)<Number(field.min)) || (field.max!==undefined&&Number(value)>Number(field.max)))) issues.push({level:'error',code:'adaptive.number',message:`${field.label} must be within its configured numeric range.`});
      if(field.type==='select' && Array.isArray(field.options) && value && !field.options.includes(String(value))) issues.push({level:'warning',code:'adaptive.option',message:`${field.label} contains a custom value outside the suggested options.`});
      if(field.type==='multi_select' && !Array.isArray(value) && value!=='' && value!==null) issues.push({level:'warning',code:'adaptive.multi',message:`${field.label} has an unexpected value format and will be normalized.`});
    }
  }
  return issues;
}

// Phase I2 lifecycle envelope. The existing normalized flat draft remains the
// payload during the staged UI migration; campaign saves are not changed here.
const UWE_CREATION_ENVELOPE_SCHEMA = 'uwe.creation-draft';
const UWE_CREATION_ENVELOPE_VERSION = 2;
const UWE_CREATION_STAGE_IDS = Object.freeze([
  'foundation', 'modifiers', 'premise', 'archetype', 'identity',
  'progression', 'starting_situation', 'advantages', 'narrative', 'review'
]);
const UWE_CREATION_MODE_IDS = Object.freeze(['guided', 'custom', 'ai_assisted', 'quick_start']);

function uweCreationClone(value) {
  if (value === undefined) return undefined;
  return JSON.parse(JSON.stringify(value));
}
function uweCreationId(prefix = 'draft') {
  const random = Math.random().toString(36).slice(2, 10);
  return `${prefix}:${Date.now().toString(36)}:${random}`;
}
function createCreationDraftEnvelope(payload, options = {}) {
  const now = options.now || new Date().toISOString();
  return {
    schema: UWE_CREATION_ENVELOPE_SCHEMA,
    schemaVersion: UWE_CREATION_ENVELOPE_VERSION,
    draftId: String(options.draftId || uweCreationId()),
    revision: 0,
    createdAt: now,
    updatedAt: now,
    mode: UWE_CREATION_MODE_IDS.includes(options.mode) ? options.mode : 'guided',
    activeStage: UWE_CREATION_STAGE_IDS.includes(options.activeStage) ? options.activeStage : 'foundation',
    payload: uweCreationClone(payload && typeof payload === 'object' && !Array.isArray(payload) ? payload : {}),
    metadata: {
      source: ['user', 'template', 'quick_start', 'ai_proposal', 'restored'].includes(options.source) ? options.source : 'user',
      templateId: options.templateId || null,
      parentDraftId: options.parentDraftId || null
    },
    checkpoints: [],
    proposals: []
  };
}
function validateCreationDraftEnvelope(envelope) {
  const issues = [];
  if (!envelope || typeof envelope !== 'object' || Array.isArray(envelope))
    return [{ level: 'error', code: 'creation.envelope.invalid', message: 'Creation draft envelope is missing or invalid.' }];
  if (envelope.schema !== UWE_CREATION_ENVELOPE_SCHEMA) issues.push({ level: 'error', code: 'creation.envelope.schema', message: 'Unsupported creation draft envelope schema.' });
  if (envelope.schemaVersion !== UWE_CREATION_ENVELOPE_VERSION) issues.push({ level: 'error', code: 'creation.envelope.version', message: 'Unsupported creation draft envelope version.' });
  if (!String(envelope.draftId || '').trim()) issues.push({ level: 'error', code: 'creation.envelope.id', message: 'Draft ID is required.' });
  if (!Number.isInteger(envelope.revision) || envelope.revision < 0) issues.push({ level: 'error', code: 'creation.envelope.revision', message: 'Draft revision must be a non-negative integer.' });
  if (!UWE_CREATION_MODE_IDS.includes(envelope.mode)) issues.push({ level: 'error', code: 'creation.envelope.mode', message: 'Creation mode is invalid.' });
  if (!UWE_CREATION_STAGE_IDS.includes(envelope.activeStage)) issues.push({ level: 'error', code: 'creation.envelope.stage', message: 'Active stage is invalid.' });
  if (!envelope.payload || typeof envelope.payload !== 'object' || Array.isArray(envelope.payload)) issues.push({ level: 'error', code: 'creation.envelope.payload', message: 'Draft payload must be an object.' });
  if (!Array.isArray(envelope.checkpoints) || !Array.isArray(envelope.proposals)) issues.push({ level: 'error', code: 'creation.envelope.collections', message: 'Checkpoint and proposal collections must be arrays.' });
  return issues;
}

function diffCreationDraftPayload(base, next, path = '') {
  const changes = [];
  const isObject = value => value !== null && typeof value === 'object' && !Array.isArray(value);
  if (isObject(base) && isObject(next)) {
    const keys = [...new Set([...Object.keys(base), ...Object.keys(next)])].sort();
    for (const key of keys) {
      const childPath = path ? path + '.' + key : key;
      if (!(key in next)) changes.push({ path: childPath, before: uweCreationClone(base[key]), after: undefined, kind: 'removed' });
      else if (!(key in base)) changes.push({ path: childPath, before: undefined, after: uweCreationClone(next[key]), kind: 'added' });
      else changes.push(...diffCreationDraftPayload(base[key], next[key], childPath));
    }
    return changes;
  }
  if (JSON.stringify(base) !== JSON.stringify(next))
    changes.push({ path: path || '
  const issues = validateCreationDraftEnvelope(envelope);
  if (issues.length) throw new Error(issues.map(issue => issue.message).join(' '));
  const next = uweCreationClone(envelope);
  if (patch.payload !== undefined) next.payload = uweCreationClone(patch.payload);
  if (patch.mode !== undefined) {
    if (!UWE_CREATION_MODE_IDS.includes(patch.mode)) throw new Error('Invalid creation mode.');
    next.mode = patch.mode;
  }
  if (patch.activeStage !== undefined) {
    if (!UWE_CREATION_STAGE_IDS.includes(patch.activeStage)) throw new Error('Invalid creation stage.');
    next.activeStage = patch.activeStage;
  }
  next.revision += 1;
  next.updatedAt = options.now || new Date().toISOString();
  return next;
}
function createCreationDraftCheckpoint(envelope, label = 'Checkpoint', options = {}) {
  const issues = validateCreationDraftEnvelope(envelope);
  if (issues.length) throw new Error(issues.map(issue => issue.message).join(' '));
  const checkpoint = {
    checkpointId: uweCreationId('checkpoint'),
    label: String(label || 'Checkpoint').trim().slice(0, 100) || 'Checkpoint',
    revision: envelope.revision,
    createdAt: options.now || new Date().toISOString(),
    activeStage: envelope.activeStage,
    mode: envelope.mode,
    payload: uweCreationClone(envelope.payload)
  };
  const next = uweCreationClone(envelope);
  next.checkpoints.push(checkpoint);
  next.updatedAt = checkpoint.createdAt;
  return { envelope: next, checkpoint: uweCreationClone(checkpoint) };
}
function restoreCreationDraftCheckpoint(envelope, checkpointId, options = {}) {
  const issues = validateCreationDraftEnvelope(envelope);
  if (issues.length) throw new Error(issues.map(issue => issue.message).join(' '));
  const checkpoint = envelope.checkpoints.find(item => item.checkpointId === checkpointId);
  if (!checkpoint) throw new Error('Checkpoint was not found.');
  const next = reviseCreationDraftEnvelope(envelope, {
    payload: checkpoint.payload, mode: checkpoint.mode, activeStage: checkpoint.activeStage
  }, options);
  next.metadata = { ...next.metadata, source: 'restored' };
  return next;
}
function createCampaignCreationTemplate(envelope, options = {}) {
  const issues = validateCreationDraftEnvelope(envelope);
  if (issues.length) throw new Error(issues.map(issue => issue.message).join(' '));
  return {
    schema: 'uwe.creation-template', schemaVersion: 1,
    templateId: String(options.templateId || uweCreationId('template')),
    name: String(options.name || 'Untitled campaign template').trim().slice(0, 120),
    createdAt: options.now || new Date().toISOString(),
    sourceDraftId: envelope.draftId,
    payload: uweCreationClone(envelope.payload)
  };
}
function instantiateCampaignCreationTemplate(template, options = {}) {
  if (!template || template.schema !== 'uwe.creation-template' || template.schemaVersion !== 1 || !template.payload || typeof template.payload !== 'object' || Array.isArray(template.payload))
    throw new Error('Campaign creation template is invalid or unsupported.');
  return createCreationDraftEnvelope(template.payload, {
    mode: options.mode || 'guided', activeStage: 'foundation', source: 'template',
    templateId: template.templateId, parentDraftId: template.sourceDraftId, now: options.now
  });
}


const UWE_CREATION_DRAFT_STORAGE_PREFIX = 'uwe_creation_draft_';
const UWE_CREATION_TEMPLATE_STORAGE_PREFIX = 'uwe_creation_template_';

function creationDraftStorageKey(draftId) {
  return UWE_CREATION_DRAFT_STORAGE_PREFIX + String(draftId || '').replace(/[^a-zA-Z0-9:_-]/g, '_').slice(0, 180);
}
function creationTemplateStorageKey(templateId) {
  return UWE_CREATION_TEMPLATE_STORAGE_PREFIX + String(templateId || '').replace(/[^a-zA-Z0-9:_-]/g, '_').slice(0, 180);
}
async function persistCreationDraftEnvelope(envelope) {
  const issues = validateCreationDraftEnvelope(envelope);
  if (issues.length) throw new Error(issues.map(issue => issue.message).join(' '));
  if (typeof put !== 'function') throw new Error('UWE storage is unavailable; draft was not saved.');
  const record = { k: creationDraftStorageKey(envelope.draftId), v: uweCreationClone(envelope) };
  await put('kv', record);
  return uweCreationClone(record.v);
}
async function loadCreationDraftEnvelope(draftId) {
  if (typeof get !== 'function') throw new Error('UWE storage is unavailable; saved drafts cannot be loaded.');
  const record = await get('kv', creationDraftStorageKey(draftId));
  if (!record?.v) return null;
  const issues = validateCreationDraftEnvelope(record.v);
  if (issues.length) throw new Error('Saved creation draft is invalid: ' + issues.map(issue => issue.message).join(' '));
  return uweCreationClone(record.v);
}
async function listCreationDraftEnvelopes() {
  if (typeof all !== 'function') throw new Error('UWE storage is unavailable; saved drafts cannot be listed.');
  const records = await all('kv');
  return records.filter(row => String(row?.k || '').startsWith(UWE_CREATION_DRAFT_STORAGE_PREFIX) && row?.v)
    .map(row => row.v).filter(envelope => validateCreationDraftEnvelope(envelope).length === 0)
    .sort((a, b) => String(b.updatedAt || '').localeCompare(String(a.updatedAt || '')))
    .map(uweCreationClone);
}
async function deleteCreationDraftEnvelope(draftId) {
  if (typeof del !== 'function') throw new Error('UWE storage is unavailable; saved draft cannot be deleted.');
  await del('kv', creationDraftStorageKey(draftId));
  return true;
}
async function saveCreationDraftCheckpoint(envelope, label = 'Checkpoint', options = {}) {
  const result = createCreationDraftCheckpoint(envelope, label, options);
  await persistCreationDraftEnvelope(result.envelope);
  return result;
}
async function persistCampaignCreationTemplate(template) {
  if (!template || template.schema !== 'uwe.creation-template' || template.schemaVersion !== 1 || !template.templateId || !template.payload || typeof template.payload !== 'object')
    throw new Error('Campaign creation template is invalid or unsupported.');
  if (typeof put !== 'function') throw new Error('UWE storage is unavailable; template was not saved.');
  await put('kv', { k: creationTemplateStorageKey(template.templateId), v: uweCreationClone(template) });
  return uweCreationClone(template);
}
async function loadCampaignCreationTemplate(templateId) {
  if (typeof get !== 'function') throw new Error('UWE storage is unavailable; saved templates cannot be loaded.');
  const record = await get('kv', creationTemplateStorageKey(templateId));
  const template = record?.v;
  if (!template || template.schema !== 'uwe.creation-template' || template.schemaVersion !== 1 || !template.payload || typeof template.payload !== 'object')
    return null;
  return uweCreationClone(template);
}
async function listCampaignCreationTemplates() {
  if (typeof all !== 'function') throw new Error('UWE storage is unavailable; saved templates cannot be listed.');
  const records = await all('kv');
  return records.filter(row => String(row?.k || '').startsWith(UWE_CREATION_TEMPLATE_STORAGE_PREFIX) && row?.v?.schema === 'uwe.creation-template')
    .map(row => row.v).sort((a, b) => String(b.createdAt || '').localeCompare(String(a.createdAt || ''))).map(uweCreationClone);
}
async function deleteCampaignCreationTemplate(templateId) {
  if (typeof del !== 'function') throw new Error('UWE storage is unavailable; saved template cannot be deleted.');
  await del('kv', creationTemplateStorageKey(templateId));
  return true;
}

// Keep the envelope's payload reference synchronized with the existing shared
// draft object. This bridge is deliberately transitional and does not persist
// campaign data or introduce a second mutable draft store.
function syncCreationDraftEnvelope(state, draft, mode = 'guided') {
  if (!state || !draft || typeof draft !== 'object') return null;
  const modeMap = { basic: 'guided', advanced: 'custom', ai: 'ai_assisted' };
  const canonicalMode = UWE_CREATION_MODE_IDS.includes(mode) ? mode : (modeMap[mode] || 'guided');
  let envelope = state._creationDraftEnvelope;
  if (!envelope || envelope.schema !== UWE_CREATION_ENVELOPE_SCHEMA || envelope.payload !== draft) {
    const previous = envelope;
    envelope = createCreationDraftEnvelope(draft, {
      draftId: previous?.draftId,
      mode: canonicalMode,
      activeStage: previous?.activeStage,
      source: previous?.metadata?.source || 'user'
    });
    envelope.payload = draft;
    if (previous) {
      envelope.createdAt = previous.createdAt;
      envelope.revision = previous.revision + 1;
      envelope.checkpoints = uweCreationClone(previous.checkpoints || []);
      envelope.proposals = uweCreationClone(previous.proposals || []);
    }
    state._creationDraftEnvelope = envelope;
  } else if (envelope.mode !== canonicalMode) {
    state._creationDraftEnvelope = reviseCreationDraftEnvelope(envelope, { mode: canonicalMode });
    state._creationDraftEnvelope.payload = draft;
  }
  return state._creationDraftEnvelope;
}
, before: uweCreationClone(base), after: uweCreationClone(next), kind: 'changed' });
  return changes;
}
function rebaseCreationDraftProposal(basePayload, localPayload, proposedPayload) {
  const baseToProposal = diffCreationDraftPayload(basePayload, proposedPayload);
  const baseToLocal = diffCreationDraftPayload(basePayload, localPayload);
  const conflicts = [];
  const safe = [];
  const overlaps = (a, b) => a === b || a.startsWith(b + '.') || b.startsWith(a + '.');
  for (const change of baseToProposal) {
    const localChange = baseToLocal.find(item => overlaps(item.path, change.path));
    if (localChange && JSON.stringify(localChange.after) !== JSON.stringify(change.after)) {
      conflicts.push({ path: change.path, base: change.before, local: localChange.after, proposed: change.after });
    } else safe.push(change);
  }
  const rebased = uweCreationClone(localPayload);
  for (const change of safe) {
    const parts = change.path.split('.');
    if (parts[0] === '
  const issues = validateCreationDraftEnvelope(envelope);
  if (issues.length) throw new Error(issues.map(issue => issue.message).join(' '));
  const next = uweCreationClone(envelope);
  if (patch.payload !== undefined) next.payload = uweCreationClone(patch.payload);
  if (patch.mode !== undefined) {
    if (!UWE_CREATION_MODE_IDS.includes(patch.mode)) throw new Error('Invalid creation mode.');
    next.mode = patch.mode;
  }
  if (patch.activeStage !== undefined) {
    if (!UWE_CREATION_STAGE_IDS.includes(patch.activeStage)) throw new Error('Invalid creation stage.');
    next.activeStage = patch.activeStage;
  }
  next.revision += 1;
  next.updatedAt = options.now || new Date().toISOString();
  return next;
}
function createCreationDraftCheckpoint(envelope, label = 'Checkpoint', options = {}) {
  const issues = validateCreationDraftEnvelope(envelope);
  if (issues.length) throw new Error(issues.map(issue => issue.message).join(' '));
  const checkpoint = {
    checkpointId: uweCreationId('checkpoint'),
    label: String(label || 'Checkpoint').trim().slice(0, 100) || 'Checkpoint',
    revision: envelope.revision,
    createdAt: options.now || new Date().toISOString(),
    activeStage: envelope.activeStage,
    mode: envelope.mode,
    payload: uweCreationClone(envelope.payload)
  };
  const next = uweCreationClone(envelope);
  next.checkpoints.push(checkpoint);
  next.updatedAt = checkpoint.createdAt;
  return { envelope: next, checkpoint: uweCreationClone(checkpoint) };
}
function restoreCreationDraftCheckpoint(envelope, checkpointId, options = {}) {
  const issues = validateCreationDraftEnvelope(envelope);
  if (issues.length) throw new Error(issues.map(issue => issue.message).join(' '));
  const checkpoint = envelope.checkpoints.find(item => item.checkpointId === checkpointId);
  if (!checkpoint) throw new Error('Checkpoint was not found.');
  const next = reviseCreationDraftEnvelope(envelope, {
    payload: checkpoint.payload, mode: checkpoint.mode, activeStage: checkpoint.activeStage
  }, options);
  next.metadata = { ...next.metadata, source: 'restored' };
  return next;
}
function createCampaignCreationTemplate(envelope, options = {}) {
  const issues = validateCreationDraftEnvelope(envelope);
  if (issues.length) throw new Error(issues.map(issue => issue.message).join(' '));
  return {
    schema: 'uwe.creation-template', schemaVersion: 1,
    templateId: String(options.templateId || uweCreationId('template')),
    name: String(options.name || 'Untitled campaign template').trim().slice(0, 120),
    createdAt: options.now || new Date().toISOString(),
    sourceDraftId: envelope.draftId,
    payload: uweCreationClone(envelope.payload)
  };
}
function instantiateCampaignCreationTemplate(template, options = {}) {
  if (!template || template.schema !== 'uwe.creation-template' || template.schemaVersion !== 1 || !template.payload || typeof template.payload !== 'object' || Array.isArray(template.payload))
    throw new Error('Campaign creation template is invalid or unsupported.');
  return createCreationDraftEnvelope(template.payload, {
    mode: options.mode || 'guided', activeStage: 'foundation', source: 'template',
    templateId: template.templateId, parentDraftId: template.sourceDraftId, now: options.now
  });
}


const UWE_CREATION_DRAFT_STORAGE_PREFIX = 'uwe_creation_draft_';
const UWE_CREATION_TEMPLATE_STORAGE_PREFIX = 'uwe_creation_template_';

function creationDraftStorageKey(draftId) {
  return UWE_CREATION_DRAFT_STORAGE_PREFIX + String(draftId || '').replace(/[^a-zA-Z0-9:_-]/g, '_').slice(0, 180);
}
function creationTemplateStorageKey(templateId) {
  return UWE_CREATION_TEMPLATE_STORAGE_PREFIX + String(templateId || '').replace(/[^a-zA-Z0-9:_-]/g, '_').slice(0, 180);
}
async function persistCreationDraftEnvelope(envelope) {
  const issues = validateCreationDraftEnvelope(envelope);
  if (issues.length) throw new Error(issues.map(issue => issue.message).join(' '));
  if (typeof put !== 'function') throw new Error('UWE storage is unavailable; draft was not saved.');
  const record = { k: creationDraftStorageKey(envelope.draftId), v: uweCreationClone(envelope) };
  await put('kv', record);
  return uweCreationClone(record.v);
}
async function loadCreationDraftEnvelope(draftId) {
  if (typeof get !== 'function') throw new Error('UWE storage is unavailable; saved drafts cannot be loaded.');
  const record = await get('kv', creationDraftStorageKey(draftId));
  if (!record?.v) return null;
  const issues = validateCreationDraftEnvelope(record.v);
  if (issues.length) throw new Error('Saved creation draft is invalid: ' + issues.map(issue => issue.message).join(' '));
  return uweCreationClone(record.v);
}
async function listCreationDraftEnvelopes() {
  if (typeof all !== 'function') throw new Error('UWE storage is unavailable; saved drafts cannot be listed.');
  const records = await all('kv');
  return records.filter(row => String(row?.k || '').startsWith(UWE_CREATION_DRAFT_STORAGE_PREFIX) && row?.v)
    .map(row => row.v).filter(envelope => validateCreationDraftEnvelope(envelope).length === 0)
    .sort((a, b) => String(b.updatedAt || '').localeCompare(String(a.updatedAt || '')))
    .map(uweCreationClone);
}
async function deleteCreationDraftEnvelope(draftId) {
  if (typeof del !== 'function') throw new Error('UWE storage is unavailable; saved draft cannot be deleted.');
  await del('kv', creationDraftStorageKey(draftId));
  return true;
}
async function saveCreationDraftCheckpoint(envelope, label = 'Checkpoint', options = {}) {
  const result = createCreationDraftCheckpoint(envelope, label, options);
  await persistCreationDraftEnvelope(result.envelope);
  return result;
}
async function persistCampaignCreationTemplate(template) {
  if (!template || template.schema !== 'uwe.creation-template' || template.schemaVersion !== 1 || !template.templateId || !template.payload || typeof template.payload !== 'object')
    throw new Error('Campaign creation template is invalid or unsupported.');
  if (typeof put !== 'function') throw new Error('UWE storage is unavailable; template was not saved.');
  await put('kv', { k: creationTemplateStorageKey(template.templateId), v: uweCreationClone(template) });
  return uweCreationClone(template);
}
async function loadCampaignCreationTemplate(templateId) {
  if (typeof get !== 'function') throw new Error('UWE storage is unavailable; saved templates cannot be loaded.');
  const record = await get('kv', creationTemplateStorageKey(templateId));
  const template = record?.v;
  if (!template || template.schema !== 'uwe.creation-template' || template.schemaVersion !== 1 || !template.payload || typeof template.payload !== 'object')
    return null;
  return uweCreationClone(template);
}
async function listCampaignCreationTemplates() {
  if (typeof all !== 'function') throw new Error('UWE storage is unavailable; saved templates cannot be listed.');
  const records = await all('kv');
  return records.filter(row => String(row?.k || '').startsWith(UWE_CREATION_TEMPLATE_STORAGE_PREFIX) && row?.v?.schema === 'uwe.creation-template')
    .map(row => row.v).sort((a, b) => String(b.createdAt || '').localeCompare(String(a.createdAt || ''))).map(uweCreationClone);
}
async function deleteCampaignCreationTemplate(templateId) {
  if (typeof del !== 'function') throw new Error('UWE storage is unavailable; saved template cannot be deleted.');
  await del('kv', creationTemplateStorageKey(templateId));
  return true;
}

// Keep the envelope's payload reference synchronized with the existing shared
// draft object. This bridge is deliberately transitional and does not persist
// campaign data or introduce a second mutable draft store.
function syncCreationDraftEnvelope(state, draft, mode = 'guided') {
  if (!state || !draft || typeof draft !== 'object') return null;
  const modeMap = { basic: 'guided', advanced: 'custom', ai: 'ai_assisted' };
  const canonicalMode = UWE_CREATION_MODE_IDS.includes(mode) ? mode : (modeMap[mode] || 'guided');
  let envelope = state._creationDraftEnvelope;
  if (!envelope || envelope.schema !== UWE_CREATION_ENVELOPE_SCHEMA || envelope.payload !== draft) {
    const previous = envelope;
    envelope = createCreationDraftEnvelope(draft, {
      draftId: previous?.draftId,
      mode: canonicalMode,
      activeStage: previous?.activeStage,
      source: previous?.metadata?.source || 'user'
    });
    envelope.payload = draft;
    if (previous) {
      envelope.createdAt = previous.createdAt;
      envelope.revision = previous.revision + 1;
      envelope.checkpoints = uweCreationClone(previous.checkpoints || []);
      envelope.proposals = uweCreationClone(previous.proposals || []);
    }
    state._creationDraftEnvelope = envelope;
  } else if (envelope.mode !== canonicalMode) {
    state._creationDraftEnvelope = reviseCreationDraftEnvelope(envelope, { mode: canonicalMode });
    state._creationDraftEnvelope.payload = draft;
  }
  return state._creationDraftEnvelope;
}
) continue;
    let target = rebased;
    for (const part of parts.slice(0, -1)) {
      if (!target[part] || typeof target[part] !== 'object' || Array.isArray(target[part])) target[part] = {};
      target = target[part];
    }
    const leaf = parts[parts.length - 1];
    if (change.kind === 'removed') delete target[leaf];
    else target[leaf] = uweCreationClone(change.after);
  }
  return { payload: rebased, applied: safe.map(item => item.path), conflicts };
}
function createCreationDraftProposal(envelope, proposedPayload, options = {}) {
  const issues = validateCreationDraftEnvelope(envelope);
  if (issues.length) throw new Error(issues.map(issue => issue.message).join(' '));
  return {
    proposalId: uweCreationId('proposal'),
    label: String(options.label || 'AI proposal').slice(0, 100),
    createdAt: options.now || new Date().toISOString(),
    baseRevision: envelope.revision,
    basePayload: uweCreationClone(envelope.payload),
    proposedPayload: uweCreationClone(proposedPayload)
  };
}
function rebaseCreationDraftProposalOntoEnvelope(envelope, proposal, options = {}) {
  const result = rebaseCreationDraftProposal(proposal.basePayload, envelope.payload, proposal.proposedPayload);
  if (result.conflicts.length) return { ...result, envelope: uweCreationClone(envelope) };
  const next = reviseCreationDraftEnvelope(envelope, { payload: result.payload }, options);
  next.proposals = (next.proposals || []).filter(item => item.proposalId !== proposal.proposalId);
  return { ...result, envelope: next };
}

function reviseCreationDraftEnvelope(envelope, patch = {}, options = {}) {
  const issues = validateCreationDraftEnvelope(envelope);
  if (issues.length) throw new Error(issues.map(issue => issue.message).join(' '));
  const next = uweCreationClone(envelope);
  if (patch.payload !== undefined) next.payload = uweCreationClone(patch.payload);
  if (patch.mode !== undefined) {
    if (!UWE_CREATION_MODE_IDS.includes(patch.mode)) throw new Error('Invalid creation mode.');
    next.mode = patch.mode;
  }
  if (patch.activeStage !== undefined) {
    if (!UWE_CREATION_STAGE_IDS.includes(patch.activeStage)) throw new Error('Invalid creation stage.');
    next.activeStage = patch.activeStage;
  }
  next.revision += 1;
  next.updatedAt = options.now || new Date().toISOString();
  return next;
}
function createCreationDraftCheckpoint(envelope, label = 'Checkpoint', options = {}) {
  const issues = validateCreationDraftEnvelope(envelope);
  if (issues.length) throw new Error(issues.map(issue => issue.message).join(' '));
  const checkpoint = {
    checkpointId: uweCreationId('checkpoint'),
    label: String(label || 'Checkpoint').trim().slice(0, 100) || 'Checkpoint',
    revision: envelope.revision,
    createdAt: options.now || new Date().toISOString(),
    activeStage: envelope.activeStage,
    mode: envelope.mode,
    payload: uweCreationClone(envelope.payload)
  };
  const next = uweCreationClone(envelope);
  next.checkpoints.push(checkpoint);
  next.updatedAt = checkpoint.createdAt;
  return { envelope: next, checkpoint: uweCreationClone(checkpoint) };
}
function restoreCreationDraftCheckpoint(envelope, checkpointId, options = {}) {
  const issues = validateCreationDraftEnvelope(envelope);
  if (issues.length) throw new Error(issues.map(issue => issue.message).join(' '));
  const checkpoint = envelope.checkpoints.find(item => item.checkpointId === checkpointId);
  if (!checkpoint) throw new Error('Checkpoint was not found.');
  const next = reviseCreationDraftEnvelope(envelope, {
    payload: checkpoint.payload, mode: checkpoint.mode, activeStage: checkpoint.activeStage
  }, options);
  next.metadata = { ...next.metadata, source: 'restored' };
  return next;
}
function createCampaignCreationTemplate(envelope, options = {}) {
  const issues = validateCreationDraftEnvelope(envelope);
  if (issues.length) throw new Error(issues.map(issue => issue.message).join(' '));
  return {
    schema: 'uwe.creation-template', schemaVersion: 1,
    templateId: String(options.templateId || uweCreationId('template')),
    name: String(options.name || 'Untitled campaign template').trim().slice(0, 120),
    createdAt: options.now || new Date().toISOString(),
    sourceDraftId: envelope.draftId,
    payload: uweCreationClone(envelope.payload)
  };
}
function instantiateCampaignCreationTemplate(template, options = {}) {
  if (!template || template.schema !== 'uwe.creation-template' || template.schemaVersion !== 1 || !template.payload || typeof template.payload !== 'object' || Array.isArray(template.payload))
    throw new Error('Campaign creation template is invalid or unsupported.');
  return createCreationDraftEnvelope(template.payload, {
    mode: options.mode || 'guided', activeStage: 'foundation', source: 'template',
    templateId: template.templateId, parentDraftId: template.sourceDraftId, now: options.now
  });
}


const UWE_CREATION_DRAFT_STORAGE_PREFIX = 'uwe_creation_draft_';
const UWE_CREATION_TEMPLATE_STORAGE_PREFIX = 'uwe_creation_template_';

function creationDraftStorageKey(draftId) {
  return UWE_CREATION_DRAFT_STORAGE_PREFIX + String(draftId || '').replace(/[^a-zA-Z0-9:_-]/g, '_').slice(0, 180);
}
function creationTemplateStorageKey(templateId) {
  return UWE_CREATION_TEMPLATE_STORAGE_PREFIX + String(templateId || '').replace(/[^a-zA-Z0-9:_-]/g, '_').slice(0, 180);
}
async function persistCreationDraftEnvelope(envelope) {
  const issues = validateCreationDraftEnvelope(envelope);
  if (issues.length) throw new Error(issues.map(issue => issue.message).join(' '));
  if (typeof put !== 'function') throw new Error('UWE storage is unavailable; draft was not saved.');
  const record = { k: creationDraftStorageKey(envelope.draftId), v: uweCreationClone(envelope) };
  await put('kv', record);
  return uweCreationClone(record.v);
}
async function loadCreationDraftEnvelope(draftId) {
  if (typeof get !== 'function') throw new Error('UWE storage is unavailable; saved drafts cannot be loaded.');
  const record = await get('kv', creationDraftStorageKey(draftId));
  if (!record?.v) return null;
  const issues = validateCreationDraftEnvelope(record.v);
  if (issues.length) throw new Error('Saved creation draft is invalid: ' + issues.map(issue => issue.message).join(' '));
  return uweCreationClone(record.v);
}
async function listCreationDraftEnvelopes() {
  if (typeof all !== 'function') throw new Error('UWE storage is unavailable; saved drafts cannot be listed.');
  const records = await all('kv');
  return records.filter(row => String(row?.k || '').startsWith(UWE_CREATION_DRAFT_STORAGE_PREFIX) && row?.v)
    .map(row => row.v).filter(envelope => validateCreationDraftEnvelope(envelope).length === 0)
    .sort((a, b) => String(b.updatedAt || '').localeCompare(String(a.updatedAt || '')))
    .map(uweCreationClone);
}
async function deleteCreationDraftEnvelope(draftId) {
  if (typeof del !== 'function') throw new Error('UWE storage is unavailable; saved draft cannot be deleted.');
  await del('kv', creationDraftStorageKey(draftId));
  return true;
}
async function saveCreationDraftCheckpoint(envelope, label = 'Checkpoint', options = {}) {
  const result = createCreationDraftCheckpoint(envelope, label, options);
  await persistCreationDraftEnvelope(result.envelope);
  return result;
}
async function persistCampaignCreationTemplate(template) {
  if (!template || template.schema !== 'uwe.creation-template' || template.schemaVersion !== 1 || !template.templateId || !template.payload || typeof template.payload !== 'object')
    throw new Error('Campaign creation template is invalid or unsupported.');
  if (typeof put !== 'function') throw new Error('UWE storage is unavailable; template was not saved.');
  await put('kv', { k: creationTemplateStorageKey(template.templateId), v: uweCreationClone(template) });
  return uweCreationClone(template);
}
async function loadCampaignCreationTemplate(templateId) {
  if (typeof get !== 'function') throw new Error('UWE storage is unavailable; saved templates cannot be loaded.');
  const record = await get('kv', creationTemplateStorageKey(templateId));
  const template = record?.v;
  if (!template || template.schema !== 'uwe.creation-template' || template.schemaVersion !== 1 || !template.payload || typeof template.payload !== 'object')
    return null;
  return uweCreationClone(template);
}
async function listCampaignCreationTemplates() {
  if (typeof all !== 'function') throw new Error('UWE storage is unavailable; saved templates cannot be listed.');
  const records = await all('kv');
  return records.filter(row => String(row?.k || '').startsWith(UWE_CREATION_TEMPLATE_STORAGE_PREFIX) && row?.v?.schema === 'uwe.creation-template')
    .map(row => row.v).sort((a, b) => String(b.createdAt || '').localeCompare(String(a.createdAt || ''))).map(uweCreationClone);
}
async function deleteCampaignCreationTemplate(templateId) {
  if (typeof del !== 'function') throw new Error('UWE storage is unavailable; saved template cannot be deleted.');
  await del('kv', creationTemplateStorageKey(templateId));
  return true;
}

// Keep the envelope's payload reference synchronized with the existing shared
// draft object. This bridge is deliberately transitional and does not persist
// campaign data or introduce a second mutable draft store.
function syncCreationDraftEnvelope(state, draft, mode = 'guided') {
  if (!state || !draft || typeof draft !== 'object') return null;
  const modeMap = { basic: 'guided', advanced: 'custom', ai: 'ai_assisted' };
  const canonicalMode = UWE_CREATION_MODE_IDS.includes(mode) ? mode : (modeMap[mode] || 'guided');
  let envelope = state._creationDraftEnvelope;
  if (!envelope || envelope.schema !== UWE_CREATION_ENVELOPE_SCHEMA || envelope.payload !== draft) {
    const previous = envelope;
    envelope = createCreationDraftEnvelope(draft, {
      draftId: previous?.draftId,
      mode: canonicalMode,
      activeStage: previous?.activeStage,
      source: previous?.metadata?.source || 'user'
    });
    envelope.payload = draft;
    if (previous) {
      envelope.createdAt = previous.createdAt;
      envelope.revision = previous.revision + 1;
      envelope.checkpoints = uweCreationClone(previous.checkpoints || []);
      envelope.proposals = uweCreationClone(previous.proposals || []);
    }
    state._creationDraftEnvelope = envelope;
  } else if (envelope.mode !== canonicalMode) {
    state._creationDraftEnvelope = reviseCreationDraftEnvelope(envelope, { mode: canonicalMode });
    state._creationDraftEnvelope.payload = draft;
  }
  return state._creationDraftEnvelope;
}
