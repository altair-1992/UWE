// UWE v2.0 Beta 2 — Phase G1: reusable creation extension architecture.
// Definitions are data-only. This module does not execute gameplay effects.

const UWE_NARRATIVE_PROFILES = {
  character_driven:{id:'character_driven',name:'Character-Driven',description:'Prioritizes motivations, relationships, personal change and consequential choices.',tags:['character','relationships'],controls:{characterFocus:90,relationshipFocus:80,worldDetail:55,pacing:50}},
  cinematic:{id:'cinematic',name:'Cinematic',description:'Uses vivid scene framing, clear action beats and strong visual transitions.',tags:['visual','action'],controls:{sceneDetail:85,actionClarity:90,pacing:75}},
  literary:{id:'literary',name:'Literary',description:'Uses layered prose, thematic imagery and nuanced interiority.',tags:['prose','interiority'],controls:{proseDensity:85,internalMonologue:80,sceneDetail:80}},
  concise:{id:'concise',name:'Concise',description:'Keeps narration economical while preserving important decisions and consequences.',tags:['compact'],controls:{proseDensity:25,sceneDetail:35,pacing:75}},
  tactical:{id:'tactical',name:'Tactical',description:'Emphasizes positioning, resources, risks, options and readable action outcomes.',tags:['tactics','combat'],controls:{actionClarity:95,consequenceDetail:85,sceneDetail:45}},
  political_intrigue:{id:'political_intrigue',name:'Political Intrigue',description:'Highlights competing interests, leverage, secrets, institutions and shifting alliances.',tags:['politics','secrets'],controls:{factionFocus:95,subtext:85,relationshipFocus:70}},
  exploratory:{id:'exploratory',name:'Exploration & Discovery',description:'Prioritizes discovery, atmosphere, geography, mysteries and meaningful finds.',tags:['exploration','discovery'],controls:{worldDetail:95,mystery:65,sceneDetail:80}},
  slice_of_life:{id:'slice_of_life',name:'Slice of Life',description:'Gives ordinary routines, community, relationships and small developments narrative weight.',tags:['daily_life','relationships'],controls:{dailyLife:95,relationshipFocus:85,pacing:35}}
};
for (const legacy of Object.values(UWE_NARRATIVE_STYLES || {})) {
  UWE_NARRATIVE_PROFILES[legacy.id] ||= { ...legacy, description:legacy.description || `Legacy narrative style: ${legacy.name}.`, controls:{}, source:{type:'legacy_narrative_registry',id:legacy.id} };
}
for (const profile of Object.values(UWE_NARRATIVE_PROFILES)) {
  profile.tags = Array.isArray(profile.tags) ? [...new Set(profile.tags.map(String))].slice(0,20) : [];
  profile.controls = profile.controls && typeof profile.controls === 'object' ? { ...profile.controls } : {};
  // Keep the existing composition selector compatible with the expanded profiles.
  if (typeof UWE_NARRATIVE_STYLES !== 'undefined') UWE_NARRATIVE_STYLES[profile.id] ||= {id:profile.id,name:profile.name,type:'narrative_style',compatibleWorlds:'*',tags:[...profile.tags],description:profile.description};
}

// Canonical advantages are separate from legacy "cheat" records. Legacy entries
// are adapted without deleting or mutating their original definitions.
const UWE_SPECIAL_ADVANTAGES = {};
for (const [index, item] of (typeof CHEAT_LIBRARY !== 'undefined' ? CHEAT_LIBRARY : []).entries()) {
  const id = `legacy_cheat_${item.id}`;
  UWE_SPECIAL_ADVANTAGES[id] = {
    id, name:item.name, category:({Systems:'system', 'Spirits & Entities':'spiritual', 'Memory & Knowledge':'knowledge', 'Body & Blood':'physiology', 'Items & Spaces':'equipment', 'Time & Fate':'temporal', Companions:'companion', Growth:'talent'})[item.cat] || 'unique',
    description:item.details?.overview || `Migrated from the legacy advantage catalogue (${item.cat}).`, details:item.details ? {...item.details} : {}, suggestedLimits:item.limits || '', growthStages:Array.isArray(item.stages) ? [...item.stages] : [],
    compatibleWorlds:'*', conflictsWith:[], requires:[], effects:[], source:{type:'legacy_cheat_library',id:item.id,index}, custom:false
  };
}

const UWE_ADAPTIVE_CREATION_FIELDS = {
  cultivation:[
    {id:'cultivation_realm',label:'Cultivation Realm',type:'select',group:'progression',visibility:'essential',optionsSource:'primary_progression_stages'},
    {id:'spiritual_root',label:'Spiritual Root / Affinity',type:'multi_select',group:'metaphysical',visibility:'recommended',options:['Single Element','Dual Element','Five Elements','Heavenly Root','Mutated Root','No Conventional Root']},
    {id:'physique',label:'Constitution / Physique',type:'text',group:'identity',visibility:'recommended'}
  ],
  wuxia:[
    {id:'martial_school',label:'Martial School / Lineage',type:'text',group:'identity',visibility:'recommended'},
    {id:'internal_energy',label:'Internal Energy',type:'select',group:'progression',visibility:'recommended',options:['None','Beginning','Established','Advanced','Profound']},
    {id:'weapon_style',label:'Weapon Style',type:'text',group:'capabilities',visibility:'optional'}
  ],
  low_fantasy:[{id:'social_station',label:'Social Station',type:'select',group:'society',visibility:'recommended',options:['Commoner','Guild Member','Retainer','Minor Noble','Major Noble','Clergy','Outsider']}],
  high_fantasy:[
    {id:'magical_affinity',label:'Magical Affinity',type:'multi_select',group:'metaphysical',visibility:'recommended',options:['Arcane','Elemental','Divine','Nature','Shadow','Light','Blood','None']},
    {id:'heritage',label:'Ancestral Heritage',type:'text',group:'identity',visibility:'recommended'}
  ],
  post_apocalyptic:[
    {id:'survival_specialty',label:'Survival Specialty',type:'select',group:'capabilities',visibility:'recommended',options:['Scavenging','Medicine','Engineering','Hunting','Security','Negotiation','Agriculture']},
    {id:'exposure_status',label:'Exposure / Infection Status',type:'text',group:'condition',visibility:'optional'}
  ],
  grimdark:[{id:'oath_or_burden',label:'Oath, Burden or Compromise',type:'text',group:'identity',visibility:'recommended'}],
  urban_fantasy:[
    {id:'mundane_identity',label:'Public / Mundane Identity',type:'text',group:'identity',visibility:'recommended'},
    {id:'supernatural_affiliation',label:'Hidden-World Affiliation',type:'text',group:'society',visibility:'optional'}
  ],
  scifi:[
    {id:'technical_specialty',label:'Technical Specialty',type:'select',group:'capabilities',visibility:'recommended',options:['Engineering','Medicine','Computing','Piloting','Research','Security','Diplomacy']},
    {id:'augmentation',label:'Cybernetics / Augmentations',type:'text',group:'condition',visibility:'optional'}
  ],
  system_gates:[
    {id:'hunter_rank',label:'Hunter / System Rank',type:'text',group:'progression',visibility:'essential'},
    {id:'system_role',label:'Combat / Support Role',type:'select',group:'capabilities',visibility:'recommended',options:['Assault','Tank','Support','Control','Scout','Specialist']}
  ],
  tower_trials:[
    {id:'current_floor',label:'Starting Floor',type:'number',group:'progression',visibility:'essential',min:1,max:100000},
    {id:'sponsor_status',label:'Sponsor Status',type:'select',group:'society',visibility:'optional',options:['Unclaimed','Observed','Sponsored','Bound','Rejected']}
  ],
  seafaring:[
    {id:'ship_affiliation',label:'Ship / Crew Affiliation',type:'text',group:'society',visibility:'recommended'},
    {id:'maritime_specialty',label:'Maritime Specialty',type:'select',group:'capabilities',visibility:'recommended',options:['Navigation','Sailing','Gunnery','Boarding','Trade','Cartography','Sea Lore']}
  ],
  custom:[{id:'custom_world_details',label:'World-Specific Character Details',type:'textarea',group:'custom',visibility:'optional'}]
};

const UWE_CREATION_EXTENSION_LIMITS = {id:100,name:120,description:2000,options:100,effects:40,fields:100};
function validateUweCreationField(raw) {
  const issues=[];
  if(!raw || typeof raw!=='object' || Array.isArray(raw)) return {valid:false,issues:['Field must be an object.']};
  const id=String(raw.id||'');
  if(!/^[a-z][a-z0-9_]{1,79}$/.test(id)) issues.push('Field id must be a lowercase identifier.');
  if(!String(raw.label||'').trim()) issues.push('Field label is required.');
  if(!['text','textarea','number','select','multi_select','toggle','date'].includes(raw.type)) issues.push('Unsupported field type.');
  if(!['essential','recommended','optional'].includes(raw.visibility||'optional')) issues.push('Invalid field visibility.');
  if(raw.options!==undefined && (!Array.isArray(raw.options)||raw.options.length>100||raw.options.some(x=>typeof x!=='string'||x.length>160))) issues.push('Field options must be a string array of at most 100 items.');
  if(raw.type==='number' && ((raw.min!==undefined&&!Number.isFinite(Number(raw.min)))||(raw.max!==undefined&&!Number.isFinite(Number(raw.max)))||(raw.min!==undefined&&raw.max!==undefined&&Number(raw.min)>Number(raw.max)))) issues.push('Invalid numeric bounds.');
  return {valid:issues.length===0,issues};
}
function validateUweCreationExtension(raw, kind='advantage') {
  const issues=[];
  if(!raw||typeof raw!=='object'||Array.isArray(raw)) return {valid:false,issues:['Definition must be an object.']};
  if(!/^custom_[a-z0-9_]{1,70}$/.test(String(raw.id||''))) issues.push('Custom definition id must use the custom_ namespace.');
  if(!String(raw.name||'').trim()||String(raw.name).length>UWE_CREATION_EXTENSION_LIMITS.name) issues.push('A valid name is required.');
  if(String(raw.description||'').length>UWE_CREATION_EXTENSION_LIMITS.description) issues.push('Description exceeds the size limit.');
  if(kind==='advantage'&&!['knowledge','talent','physiology','spiritual','equipment','authority','system','economic','social','unique','temporal','companion'].includes(raw.category)) issues.push('Unsupported advantage category.');
  if(kind==='narrative'&&(!Array.isArray(raw.tags)||raw.tags.length>20)) issues.push('Narrative tags must be an array of at most 20 items.');
  if(raw.effects!==undefined&&(!Array.isArray(raw.effects)||raw.effects.length>UWE_CREATION_EXTENSION_LIMITS.effects||raw.effects.some(e=>!e||typeof e!=='object'||Array.isArray(e)))) issues.push('Effects must be bounded data-only objects.');
  for(const key of ['requires','conflictsWith']) if(raw[key]!==undefined&&(!Array.isArray(raw[key])||raw[key].length>40||raw[key].some(id=>typeof id!=='string'||!/^[a-z][a-z0-9_]{1,119}$/.test(id)))) issues.push(`${key} must be a bounded list of stable advantage IDs.`);
  if(raw.compatibleWorlds!==undefined&&raw.compatibleWorlds!=='*'&&(!Array.isArray(raw.compatibleWorlds)||raw.compatibleWorlds.length>40||raw.compatibleWorlds.some(id=>typeof id!=='string'||id.length>100))) issues.push('compatibleWorlds must be * or a bounded list of world IDs.');
  if(raw.growthStages!==undefined&&(!Array.isArray(raw.growthStages)||raw.growthStages.length>20||raw.growthStages.some(stage=>typeof stage!=='string'||stage.length>80))) issues.push('growthStages must be a bounded list of stage names.');
  if(raw.maxInstances!==undefined&&(!Number.isInteger(Number(raw.maxInstances))||Number(raw.maxInstances)<1||Number(raw.maxInstances)>100)) issues.push('maxInstances must be an integer from 1 to 100.');
  if(raw.costs!==undefined&&(!Array.isArray(raw.costs)||raw.costs.length>20||raw.costs.some(cost=>!cost||typeof cost!=='object'||Array.isArray(cost)||!String(cost.resourceId||cost.name||'').trim()||!Number.isFinite(Number(cost.amount))||Number(cost.amount)<0))) issues.push('Costs must be bounded records with a resource name/ID and a non-negative numeric amount.');
  if(raw.creationFields!==undefined){if(!Array.isArray(raw.creationFields)||raw.creationFields.length>UWE_CREATION_EXTENSION_LIMITS.fields) issues.push('creationFields must be a bounded array.');else for(const f of raw.creationFields){const v=validateUweCreationField(f);if(!v.valid)issues.push(...v.issues);}}
  return {valid:issues.length===0,issues};
}
function registerUweCustomAdvantage(raw) {
  const v=validateUweCreationExtension(raw,'advantage'); if(!v.valid) throw new Error(v.issues.join(' '));
  if(UWE_SPECIAL_ADVANTAGES[raw.id]) throw new Error(`Advantage already exists: ${raw.id}`);
  const safe=JSON.parse(JSON.stringify(raw)); safe.custom=true; safe.source={type:'user_authored'}; UWE_SPECIAL_ADVANTAGES[safe.id]=safe; return safe;
}
function registerUweCustomNarrativeProfile(raw) {
  const v=validateUweCreationExtension(raw,'narrative'); if(!v.valid) throw new Error(v.issues.join(' '));
  if(UWE_NARRATIVE_PROFILES[raw.id]) throw new Error(`Narrative profile already exists: ${raw.id}`);
  const safe=JSON.parse(JSON.stringify(raw)); safe.custom=true; safe.source={type:'user_authored'}; UWE_NARRATIVE_PROFILES[safe.id]=safe; UWE_NARRATIVE_STYLES[safe.id]={id:safe.id,name:safe.name,type:'narrative_style',compatibleWorlds:safe.compatibleWorlds||'*',tags:[...safe.tags],description:safe.description,custom:true}; return safe;
}
function getUweAdaptiveCreationSelection(draft={}, preset={}) {
  const composition=draft.worldComposition&&typeof draft.worldComposition==='object'?draft.worldComposition:{};
  const progression=composition.progression&&typeof composition.progression==='object'?composition.progression:{};
  const advantageIds=[...(Array.isArray(draft.specialAdvantages)?draft.specialAdvantages.map(item=>String(item?.definitionId||'')).filter(Boolean):[])];
  if(draft.cheat?.enabled&&draft.cheat.advantageId&&!advantageIds.includes(String(draft.cheat.advantageId))) advantageIds.push(String(draft.cheat.advantageId));
  const customAdvantageDefinitions=(Array.isArray(draft.specialAdvantages)?draft.specialAdvantages:[])
    .filter(item=>item?.customDefinition&&item.definitionId&&!UWE_SPECIAL_ADVANTAGES[item.definitionId])
    .map(item=>item.customDefinition);
  return {
    worldId:String(draft.worldFoundationId|| (typeof foundationIdForWorld==='function'?foundationIdForWorld(preset,draft):'custom') || 'custom'),
    modifierIds:Array.isArray(composition.modifiers)?composition.modifiers:[],
    premiseIds:Array.isArray(composition.premises)?composition.premises:[],
    archetypeIds:Array.isArray(draft.characterArchetypes)?draft.characterArchetypes:[],
    progressionIds:[progression.primary,progression.secondary,progression.social].filter(Boolean),
    advantageIds,
    customAdvantageDefinitions
  };
}

function resolveUweAdaptiveCreationFields(selection={}) {
  const worldId=String(selection.worldId||'custom');
  const fields=[...(UWE_ADAPTIVE_CREATION_FIELDS[worldId]||UWE_ADAPTIVE_CREATION_FIELDS.custom)];
  const sources=[];
  const addOptionFields=(registry,ids,sourceType)=>{
    for(const id of Array.isArray(ids)?ids:[]){const option=registry?.[id];if(!option)continue;for(const field of option.creationFields||[])fields.push({...field});sources.push({id,sourceType});}
  };
  addOptionFields(UWE_WORLD_MODIFIERS,selection.modifierIds,'modifier');
  addOptionFields(UWE_STORY_PREMISES,selection.premiseIds,'premise');
  addOptionFields(UWE_CHARACTER_ARCHETYPES,selection.archetypeIds,'archetype');
  addOptionFields(UWE_PROGRESSION_FRAMEWORKS,selection.progressionIds,'progression');
  addOptionFields(UWE_SPECIAL_ADVANTAGES,selection.advantageIds,'advantage');
  for(const definition of Array.isArray(selection.customAdvantageDefinitions)?selection.customAdvantageDefinitions:[]){for(const field of Array.isArray(definition?.creationFields)?definition.creationFields:[])fields.push({...field,source:'custom_advantage'});if(definition?.id)sources.push({id:definition.id,sourceType:'custom_advantage'});}
  const seen=new Set(),resolved=[],issues=[];
  for(const raw of fields){const v=validateUweCreationField(raw);if(!v.valid){issues.push(...v.issues.map(message=>({severity:'error',message,fieldId:raw?.id||''})));continue;}if(seen.has(raw.id)){issues.push({severity:'warning',message:`Duplicate adaptive field '${raw.id}' was merged; the first definition wins.`,fieldId:raw.id});continue;}seen.add(raw.id);resolved.push({...raw,source:raw.source||'foundation'});}
  return {valid:!issues.some(x=>x.severity==='error'),worldId,fields:resolved,sources,issues,groups:[...new Set(resolved.map(f=>f.group||'general'))]};
}


function validateUweSpecialAdvantageSelection(draft={}, preset={}) {
  const issues=[];
  const add=(level,code,message)=>issues.push({level,code,message});
  const records=draft.specialAdvantages;
  if(records!==undefined&&!Array.isArray(records)){add('error','advantages.collection','Special advantages must be a list.');return issues;}
  const selected=Array.isArray(records)?records:[];
  const definitions={...UWE_SPECIAL_ADVANTAGES};
  const seenRecordIds=new Set(),seenDefinitionIds=new Set(),counts=new Map();
  selected.forEach((record,index)=>{
    if(!record||typeof record!=='object'||Array.isArray(record)){add('error','advantages.record',`Special advantage ${index+1} must be a record.`);return;}
    const recordId=String(record.id||'').trim(),definitionId=String(record.definitionId||'').trim();
    if(!recordId)add('error','advantages.id',`Special advantage ${index+1} needs a stable selection ID.`);
    else if(seenRecordIds.has(recordId))add('error','advantages.duplicate_id',`Special advantage selection ID ${recordId} is duplicated.`);
    seenRecordIds.add(recordId);
    if(!definitionId){add('error','advantages.definition_id',`Special advantage ${index+1} must reference a registered or embedded custom definition.`);return;}
    if(seenDefinitionIds.has(definitionId))add('error','advantages.duplicate_definition',`Advantage definition ${definitionId} is selected more than once.`);
    seenDefinitionIds.add(definitionId);counts.set(definitionId,(counts.get(definitionId)||0)+1);
    let definition=definitions[definitionId];
    if(record.customDefinition){
      const custom=record.customDefinition;
      const validation=validateUweCreationExtension(custom,'advantage');
      if(!validation.valid)add('error','advantages.custom_definition',`Custom advantage ${definitionId}: ${validation.issues.join(' ')}`);
      else if(String(custom.id)!==definitionId)add('error','advantages.custom_definition_id',`Embedded custom advantage ID must match ${definitionId}.`);
      else definition=custom;
    }
    if(!definition){add('error','advantages.unknown_definition',`Unknown special advantage definition: ${definitionId}.`);return;}
    if(!String(record.name||definition.name||'').trim())add('error','advantages.name',`Special advantage ${definitionId} needs a display name.`);
    if(record.overrides!==undefined&&(!record.overrides||typeof record.overrides!=='object'||Array.isArray(record.overrides)))add('error','advantages.overrides',`Overrides for ${definitionId} must be a key/value object.`);
    const stages=Array.isArray(definition.growthStages)?definition.growthStages:(Array.isArray(definition.stages)?definition.stages:[]);
    const stage=String(record.startingStage||'').trim();
    if(stage&&stages.length&&!stages.includes(stage))add('error','advantages.stage',`Starting stage “${stage}” is not defined for ${definition.name||definitionId}.`);
    if(definition.maxInstances!==undefined&&counts.get(definitionId)>Number(definition.maxInstances))add('error','advantages.max_instances',`${definition.name||definitionId} allows at most ${definition.maxInstances} selection(s).`);
    const costs=record.costs??definition.costs;
    if(costs!==undefined&&(!Array.isArray(costs)||costs.length>20||costs.some(cost=>!cost||typeof cost!=='object'||Array.isArray(cost)||!String(cost.resourceId||cost.name||'').trim()||!Number.isFinite(Number(cost.amount))||Number(cost.amount)<0)))add('error','advantages.costs',`Costs for ${definition.name||definitionId} must contain a resource name/ID and a non-negative numeric amount.`);
  });
  const selectedIds=new Set(seenDefinitionIds);
  if(draft.cheat?.enabled&&draft.cheat.advantageId)selectedIds.add(String(draft.cheat.advantageId));
  const worldId=String(draft.worldFoundationId||preset?.id||'custom');
  for(const id of selectedIds){
    const definition=definitions[id]||selected.find(record=>record.definitionId===id)?.customDefinition;
    if(!definition)continue;
    for(const required of Array.isArray(definition.requires)?definition.requires:[])if(!selectedIds.has(required))add('error','advantages.requirement',`${definition.name||id} requires ${definitions[required]?.name||required} to also be selected.`);
    for(const conflict of Array.isArray(definition.conflictsWith)?definition.conflictsWith:[])if(selectedIds.has(conflict))add('error','advantages.conflict',`${definition.name||id} conflicts with ${definitions[conflict]?.name||conflict}.`);
    const compatible=definition.compatibleWorlds;
    if(Array.isArray(compatible)&&!compatible.includes('*')&&!compatible.includes(worldId))add('warning','advantages.world_compatibility',`${definition.name||id} is not designed for the ${worldId} foundation; review its adaptation.`);
  }
  return issues;
}

function resolveUweAdvantageCompatibility(advantageId, selection = {}) {
  const advantage = UWE_SPECIAL_ADVANTAGES[advantageId];
  if (!advantage) return { valid:false, status:'unavailable', issues:['Unknown advantage.'], warnings:[] };
  const foundation = String(selection.worldId || selection.foundationId || 'custom');
  const selected = Array.isArray(selection.advantageIds) ? selection.advantageIds.filter(id => id !== advantageId) : [];
  const issues = []; const warnings = [];
  const worlds = advantage.compatibleWorlds;
  if (Array.isArray(worlds) && !worlds.includes('*') && !worlds.includes(foundation)) warnings.push(`Not designed for the ${foundation} foundation; adapt its explanation before use.`);
  for (const required of advantage.requires || []) if (!selected.includes(required)) warnings.push(`Usually requires ${UWE_SPECIAL_ADVANTAGES[required]?.name || required}.`);
  for (const conflict of advantage.conflictsWith || []) if (selected.includes(conflict)) issues.push(`Conflicts with ${UWE_SPECIAL_ADVANTAGES[conflict]?.name || conflict}.`);
  return { valid:issues.length===0, status:issues.length?'unavailable':warnings.length?'caution':'available', issues, warnings, advantage };
}
