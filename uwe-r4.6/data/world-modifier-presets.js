// Curated world-modifier presets. These are a convenience layer over the canonical
// modifier registry; they do not replace foundations, legacy variants or modifier data.
// Variant-to-modifier recommendations are suggestions only. Changing a variant never
// silently replaces a user's existing modifier selection.
const UWE_VARIANT_MODIFIER_PRESET_DEFAULTS = {
  post_apocalyptic:'monster_apocalypse',isekai:'high_magic',cultivation:'cultivation_world',wuxia:'cultivation_world',
  urban_fantasy:'high_magic',scifi:'technological_advancement',medieval:'political_intrigue',grimdark:'dark_fantasy',
  system_gates:'monster_apocalypse',tower_trials:'high_magic',seafaring:'balanced_world',time_timelines:'balanced_world',shounen:'high_magic'
};
const UWE_VARIANT_MODIFIER_PRESET_OVERRIDES = {
  'post_apocalyptic:alien':'technological_advancement','post_apocalyptic:resource_wars':'political_intrigue','post_apocalyptic:eco_collapse':'balanced_world','post_apocalyptic:cryo_revival':'technological_advancement',
  'isekai:slowlife':'balanced_world','isekai:villain_reincarnation':'political_intrigue','isekai:demon_lord':'dark_fantasy','isekai:merchant_reincarnation':'political_intrigue','isekai:frontier_settler':'balanced_world','isekai:divine_chosen':'divine_conflict',
  'cultivation:demonic_path':'dark_fantasy','cultivation:hidden_realm':'mythological_world','cultivation:qi_deviation':'dark_fantasy','cultivation:tribulation_breakthrough':'divine_conflict','cultivation:sect_war':'political_intrigue','cultivation:modern_cultivation':'high_magic',
  'wuxia:beggar_gang':'political_intrigue','wuxia:oath_blade':'dark_fantasy','wuxia:mountain_hermit':'balanced_world','wuxia:jianghu_dispatch':'political_intrigue',
  'urban_fantasy:night_court':'political_intrigue','urban_fantasy:veil_hunter':'dark_fantasy','urban_fantasy:covens_war':'political_intrigue','urban_fantasy:midnight_detective':'dark_fantasy','urban_fantasy:veil_horror':'dark_fantasy','urban_fantasy:cold_case_detective':'balanced_world','urban_fantasy:veil_exorcist':'divine_conflict',
  'scifi:corp_agent':'political_intrigue','scifi:rim_smuggler':'balanced_world','scifi:drift_colonist':'balanced_world','scifi:android_witness':'technological_advancement','scifi:station_commander':'technological_advancement',
  'medieval:hedge_knight':'balanced_world','medieval:royal_inquisitor':'divine_conflict','medieval:court_spymaster':'political_intrigue','medieval:monk_scribe':'balanced_world','medieval:wandering_minstrel':'balanced_world','medieval:blacksmith_guildmaster':'balanced_world','medieval:forest_outlaw':'dark_fantasy','medieval:templar_knight':'divine_conflict','medieval:village_healer':'balanced_world','medieval:merchant_prince':'political_intrigue','medieval:grave_robber':'dark_fantasy','medieval:high_fantasy':'mythological_world',
  'grimdark:relic_inquisitor':'divine_conflict','grimdark:ash_reaver':'dark_fantasy','grimdark:iron_inquisitor':'dark_fantasy','grimdark:plague_doctor':'dark_fantasy',
  'system_gates:shadow_sovereign':'dark_fantasy','system_gates:hunters_academy':'high_magic','system_gates:guild_war':'political_intrigue',
  'tower_trials:sponsor_backed':'political_intrigue','tower_trials:floor_guardian':'monster_apocalypse','tower_trials:team_synergy':'balanced_world','tower_trials:patron_favored':'divine_conflict',
  'seafaring:pirate_code':'political_intrigue','seafaring:navy_privateer':'political_intrigue','seafaring:sea_witch':'mythological_world',
  'time_timelines:paradox_self':'mythological_world','time_timelines:timeline_split':'mythological_world',
  'shounen:club_rival':'balanced_world','shounen:power_of_friendship':'balanced_world','shounen:academy_tournament':'high_magic','shounen:awakening_prodigy':'high_magic','shounen:vmmorpg':'technological_advancement'
};
function getUweRecommendedModifierPresetForVariant(mainPresetId,variantId) {
  const mainId=String(mainPresetId||''),variant=String(variantId||'');
  if(!variant||variant==='Standard'||variant==='standard')return null;
  const presetId=UWE_VARIANT_MODIFIER_PRESET_OVERRIDES[`${mainId}:${variant}`]||UWE_VARIANT_MODIFIER_PRESET_DEFAULTS[mainId]||'';
  const preset=presetId?getUweWorldModifierPreset(presetId):null;
  if(!preset)return null;
  const variantRecord=typeof getVariant==='function'?getVariant(mainId,variant):null;
  return {presetId:preset.id,preset,variantId:variant,variantName:variantRecord?.name||variant.replace(/_/g,' '),reason:`Suggested for ${variantRecord?.name||variant.replace(/_/g,' ')}. ${preset.description}`};
}

const UWE_WORLD_MODIFIER_PRESET_STORAGE_KEY = 'uwe_custom_world_modifier_presets_v1';
const UWE_WORLD_MODIFIER_PRESET_SCHEMA_VERSION = 1;

const UWE_BUILTIN_WORLD_MODIFIER_PRESETS = {
  balanced_world: { id:'balanced_world', name:'Balanced World', description:'A living setting with ongoing world activity but without forcing a specific genre or power system.', modifiers:['living_world','world_quests'], modifierParameters:{living_world:{intensity:'moderate',scope:'global'},world_quests:{intensity:'moderate',scope:'regional'}} },
  high_magic: { id:'high_magic', name:'High Magic', description:'Magic is established and accessible, supported by leyline routes, mana sources and elemental phenomena.', modifiers:['high_magic','leyline_network','mana_wells','elemental_world'], modifierParameters:{high_magic:{intensity:'high',scope:'global'},leyline_network:{intensity:'moderate',scope:'global'},mana_wells:{intensity:'moderate',scope:'regional'},elemental_world:{intensity:'moderate',scope:'regional'}} },
  low_magic: { id:'low_magic', name:'Low Magic', description:'Supernatural power is scarce and difficult to access; spiritual resources are limited.', modifiers:['low_magic','spiritual_energy_scarce','sealed_ancient_threat'], modifierParameters:{low_magic:{intensity:'moderate',scope:'global'},spiritual_energy_scarce:{intensity:'high',scope:'global'},sealed_ancient_threat:{intensity:'low',scope:'regional'}} },
  political_intrigue: { id:'political_intrigue', name:'Political Intrigue', description:'Competing houses, fragmented authority, commercial influence and covert factional tension shape public life.', modifiers:['noble_houses','fragmented_authority','merchant_hegemony','faction_cold_war','guild_charters'], modifierParameters:{noble_houses:{intensity:'high',scope:'regional'},fragmented_authority:{intensity:'high',scope:'global'},merchant_hegemony:{intensity:'moderate',scope:'regional'},faction_cold_war:{intensity:'moderate',scope:'global'},guild_charters:{intensity:'moderate',scope:'regional'}} },
  ancient_civilization: { id:'ancient_civilization', name:'Ancient Civilization', description:'Old lineages, lost knowledge and sealed remnants of an earlier age influence the present.', modifiers:['ancient_bloodlines','ancient_races','lost_technology','sealed_ancient_threat','living_world'], modifierParameters:{ancient_bloodlines:{intensity:'moderate',scope:'global'},ancient_races:{intensity:'moderate',scope:'regional'},lost_technology:{intensity:'high',scope:'regional'},sealed_ancient_threat:{intensity:'moderate',scope:'regional'},living_world:{intensity:'moderate',scope:'global'}} },
  monster_apocalypse: { id:'monster_apocalypse', name:'Monster Apocalypse', description:'Dangerous creatures, escalating waves and survival pressure threaten settlements and infrastructure.', modifiers:['monster_ecology','monster_waves','survival_pressure','apocalypse_cycle','corrupted_regions'], modifierParameters:{monster_ecology:{intensity:'high',scope:'global'},monster_waves:{intensity:'high',scope:'regional'},survival_pressure:{intensity:'high',scope:'global'},apocalypse_cycle:{intensity:'moderate',scope:'global'},corrupted_regions:{intensity:'moderate',scope:'regional'}} },
  divine_conflict: { id:'divine_conflict', name:'Divine Conflict', description:'Divine beings, intervention, spiritual entities and religious institutions compete for influence.', modifiers:['divine_beings','divine_intervention','spirit_entities','religious_institutions','karmic_balance'], modifierParameters:{divine_beings:{intensity:'high',scope:'global'},divine_intervention:{intensity:'moderate',scope:'regional'},spirit_entities:{intensity:'moderate',scope:'regional'},religious_institutions:{intensity:'high',scope:'global'},karmic_balance:{intensity:'moderate',scope:'global'}} },
  technological_advancement: { id:'technological_advancement', name:'Technological Advancement', description:'Advanced automation, cybernetics and bioengineering reshape society and capability.', modifiers:['advanced_ai','cybernetics','biotechnology','nanotechnology','robotic_workforce','genetic_engineering'], modifierParameters:{advanced_ai:{intensity:'high',scope:'global'},cybernetics:{intensity:'moderate',scope:'global'},biotechnology:{intensity:'moderate',scope:'regional'},nanotechnology:{intensity:'moderate',scope:'global'},robotic_workforce:{intensity:'high',scope:'regional'},genetic_engineering:{intensity:'moderate',scope:'regional'}} },
  cultivation_world: { id:'cultivation_world', name:'Cultivation World', description:'Spiritual energy, sects, martial lineages, tribulations and karmic forces define advancement and society.', modifiers:['spiritual_energy_rich','leyline_network','martial_clans','sect_society','heavenly_tribulations','ancient_bloodlines','karmic_balance','demon_domains'], modifierParameters:{spiritual_energy_rich:{intensity:'high',scope:'global'},leyline_network:{intensity:'high',scope:'global'},martial_clans:{intensity:'high',scope:'regional'},sect_society:{intensity:'high',scope:'global'},heavenly_tribulations:{intensity:'moderate',scope:'global'},ancient_bloodlines:{intensity:'moderate',scope:'regional'},karmic_balance:{intensity:'moderate',scope:'global'},demon_domains:{intensity:'moderate',scope:'regional'}} },
  dark_fantasy: { id:'dark_fantasy', name:'Dark Fantasy', description:'Scarce magic, corruption, undead societies, war and sealed threats make power costly.', modifiers:['low_magic','world_corruption','undead_societies','constant_warfare','sealed_ancient_threat','corrupted_regions'], modifierParameters:{low_magic:{intensity:'moderate',scope:'global'},world_corruption:{intensity:'high',scope:'regional'},undead_societies:{intensity:'moderate',scope:'regional'},constant_warfare:{intensity:'high',scope:'global'},sealed_ancient_threat:{intensity:'moderate',scope:'regional'},corrupted_regions:{intensity:'moderate',scope:'regional'}} },
  mythological_world: { id:'mythological_world', name:'Mythological World', description:'Gods, spirits, dragons, elemental forces and fate shape a world of legends.', modifiers:['divine_beings','spirit_entities','dragon_dominance','ancient_bloodlines','fate_destiny','elemental_world'], modifierParameters:{divine_beings:{intensity:'high',scope:'global'},spirit_entities:{intensity:'high',scope:'regional'},dragon_dominance:{intensity:'moderate',scope:'regional'},ancient_bloodlines:{intensity:'moderate',scope:'global'},fate_destiny:{intensity:'moderate',scope:'global'},elemental_world:{intensity:'moderate',scope:'regional'}} }
};

function loadUweCustomWorldModifierPresets() {
  try {
    const raw=localStorage.getItem(UWE_WORLD_MODIFIER_PRESET_STORAGE_KEY);
    const parsed=raw?JSON.parse(raw):[];
    if(!Array.isArray(parsed))return {};
    return Object.fromEntries(parsed.map(item=>validateUweWorldModifierPreset(item,{allowBuiltinIds:false})).filter(x=>x.valid).map(x=>[x.preset.id,x.preset]));
  } catch (_) { return {}; }
}
const UWE_CUSTOM_WORLD_MODIFIER_PRESETS = loadUweCustomWorldModifierPresets();

function validateUweWorldModifierPreset(raw,{allowBuiltinIds=true}={}) {
  const errors=[];
  if(!raw||typeof raw!=='object'||Array.isArray(raw))return {valid:false,errors:['Preset must be an object.']};
  if(raw.schemaVersion!==undefined&&raw.schemaVersion!==UWE_WORLD_MODIFIER_PRESET_SCHEMA_VERSION)errors.push('Unsupported preset schema version: '+raw.schemaVersion+'.');
  const id=String(raw.id||'').trim().toLowerCase();
  const name=String(raw.name||'').trim().slice(0,100);
  const description=String(raw.description||'').trim().slice(0,1200);
  const modifiers=Array.isArray(raw.modifiers)?[...new Set(raw.modifiers.map(String))]:[];
  if(!/^[a-z][a-z0-9_-]{1,63}$/.test(id))errors.push('Preset ID must be 2–64 lowercase letters, numbers, underscores or hyphens.');
  if(!name)errors.push('Preset name is required.');
  if(!description)errors.push('Preset explanation is required.');
  if(modifiers.length>100)errors.push('A preset cannot contain more than 100 modifiers.');
  const registry={...UWE_WORLD_MODIFIERS,...(typeof UWE_USER_WORLD_MODIFIERS==='object'?UWE_USER_WORLD_MODIFIERS:{})};
  for(const modifierId of modifiers)if(!registry[modifierId])errors.push(`Unknown modifier ID: ${modifierId}.`);
  const modifierParameters={};
  for(const modifierId of modifiers){
    const source=raw.modifierParameters?.[modifierId]||{};
    const intensity=['low','moderate','high','pervasive'].includes(source.intensity)?source.intensity:'moderate';
    const scope=['local','regional','global'].includes(source.scope)?source.scope:'global';
    modifierParameters[modifierId]={intensity,scope};
  }
  const preset={id,name,description,modifiers,modifierParameters,source:raw.source==='user'?'user':'builtin',schemaVersion:UWE_WORLD_MODIFIER_PRESET_SCHEMA_VERSION};
  if(!allowBuiltinIds&&UWE_BUILTIN_WORLD_MODIFIER_PRESETS[id])errors.push(`Preset ID is reserved: ${id}.`);
  if(!allowBuiltinIds&&preset.source!=='user')preset.source='user';
  return {valid:errors.length===0,errors,preset};
}

function getUweWorldModifierPreset(id) {
  return UWE_BUILTIN_WORLD_MODIFIER_PRESETS[id]||UWE_CUSTOM_WORLD_MODIFIER_PRESETS[id]||null;
}
function getUweWorldModifierPresetOptions() {
  return [...Object.values(UWE_BUILTIN_WORLD_MODIFIER_PRESETS),...Object.values(UWE_CUSTOM_WORLD_MODIFIER_PRESETS)].map(preset=>({id:preset.id,name:preset.name}));
}
function saveUweCustomWorldModifierPreset(raw) {
  const name=String(raw?.name||'').trim();
  const id=name.toLowerCase().replace(/[^a-z0-9]+/g,'_').replace(/^_+|_+$/g,'').slice(0,54);
  const checked=validateUweWorldModifierPreset({...raw,id,source:'user'},{allowBuiltinIds:false});
  if(!checked.valid)return checked;
  const previous=UWE_CUSTOM_WORLD_MODIFIER_PRESETS[id];
  UWE_CUSTOM_WORLD_MODIFIER_PRESETS[id]=checked.preset;
  try{
    const serialized=JSON.stringify(Object.values(UWE_CUSTOM_WORLD_MODIFIER_PRESETS));
    if(serialized.length>200000)throw new Error('Custom modifier presets exceed the 200 KB storage limit.');
    localStorage.setItem(UWE_WORLD_MODIFIER_PRESET_STORAGE_KEY,serialized);
    return {valid:true,preset:checked.preset};
  }catch(error){if(previous)UWE_CUSTOM_WORLD_MODIFIER_PRESETS[id]=previous;else delete UWE_CUSTOM_WORLD_MODIFIER_PRESETS[id];return {valid:false,errors:[error.message||'Could not save custom preset.']};}
}

function resolveUweWorldModifierPreset(id,worldId='custom') {
  const preset=getUweWorldModifierPreset(id);
  if(!preset)return {valid:false,errors:[`Unknown modifier preset: ${id}`],preset:null,composition:null};
  const composition=resolveUweWorldComposition({worldId,modifiers:preset.modifiers,modifierParameters:preset.modifierParameters});
  return {valid:composition.valid,errors:composition.issues.filter(x=>x.severity==='error').map(x=>x.message),warnings:composition.issues.filter(x=>x.severity==='warning').map(x=>x.message),preset,composition};
}

// Validate built-ins against the real modifier registry during startup/build tests.
function auditUweBuiltinWorldModifierPresets() {
  return Object.values(UWE_BUILTIN_WORLD_MODIFIER_PRESETS).map(preset=>{
    const checked=validateUweWorldModifierPreset(preset);
    const composition=resolveUweWorldComposition({worldId:'custom',modifiers:preset.modifiers,modifierParameters:preset.modifierParameters});
    const errors=[...checked.errors,...composition.issues.filter(issue=>issue.severity==='error').map(issue=>issue.message)];
    return {id:preset.id,name:preset.name,valid:errors.length===0,errors,modifierCount:preset.modifiers.length};
  });
}
