// UWE Beta 2 Phase F — progression framework, track and event architecture.
// Legacy progression definitions are preserved as source-backed framework packages.
const UWE_PROGRESSION_SCHEMA_VERSION = 1;
const UWE_PROGRESSION_TRACK_TYPES = Object.freeze(['primary','secondary','social']);
const UWE_PROGRESSION_ADVANCEMENT_METHODS = Object.freeze([
  'experience','practice','resource_cost','achievement','examination','trial','recognition','hybrid','manual'
]);

const UWE_LEGACY_PROGRESSION_FRAMEWORKS = Object.create(null);
const UWE_LEGACY_SOCIAL_FRAMEWORKS = Object.create(null);
const UWE_LEGACY_PROGRESSION_SOURCE_MAP = Object.create(null);
const UWE_PROGRESSION_FRAMEWORK_AUDIT = [];

function uweProgressionSlug(value, fallback='stage') {
  const s=String(value||'').normalize('NFKC').toLowerCase().replace(/[^a-z0-9]+/g,'_').replace(/^_+|_+$/g,'');
  return s || fallback;
}
function uweProgressionClone(value) {
  if (typeof structuredClone === 'function') { try { return structuredClone(value); } catch (_) {} }
  return JSON.parse(JSON.stringify(value));
}
function uweProgressionStages(rawStages, prefix='stage') {
  const used=new Set();
  return (Array.isArray(rawStages)?rawStages:[]).filter(x=>x&&typeof x==='object').map((raw,index)=>{
    let id=String(raw.id||`${prefix}_${uweProgressionSlug(raw.name,`step_${index+1}`)}`);
    if(used.has(id)) id=`${id}_${index+1}`;
    used.add(id);
    return {...uweProgressionClone(raw),id,name:String(raw.name||`Stage ${index+1}`),order:index,requirements:Array.isArray(raw.requirements)?uweProgressionClone(raw.requirements):[],costs:Array.isArray(raw.costs)?uweProgressionClone(raw.costs):[],rewards:Array.isArray(raw.rewards)?uweProgressionClone(raw.rewards):[]};
  });
}
function uweProgressionFramework(raw={}) {
  const stages=uweProgressionStages(raw.stages,raw.id||'stage');
  return {
    schemaVersion:UWE_PROGRESSION_SCHEMA_VERSION,
    id:String(raw.id||''),name:String(raw.name||raw.id||'Unnamed progression'),description:String(raw.description||''),
    domain:String(raw.domain||'general'),trackType:UWE_PROGRESSION_TRACK_TYPES.includes(raw.trackType)?raw.trackType:'primary',
    category:raw.trackType==='social'?'social':raw.trackType==='secondary'?'secondary':'primary',
    advancement:{method:UWE_PROGRESSION_ADVANCEMENT_METHODS.includes(raw.advancement?.method)?raw.advancement.method:'manual',baseNeed:Math.max(1,Number(raw.advancement?.baseNeed)||100),growthRate:Math.max(1,Number(raw.advancement?.growthRate)||1.65),...uweProgressionClone(raw.advancement||{})},
    structure:['linear','branching','open_ended'].includes(raw.structure)?raw.structure:'linear',
    stages,compatibleWorlds:raw.compatibleWorlds??'*',source:raw.source?uweProgressionClone(raw.source):{type:'builtin'},
    dependencies:Array.isArray(raw.dependencies)?[...raw.dependencies]:[],conflicts:Array.isArray(raw.conflicts)?[...raw.conflicts]:[],
    tags:Array.isArray(raw.tags)?[...raw.tags]:[],custom:raw.custom===true
  };
}
function registerUweProgressionFramework(raw,options={}) {
  const framework=uweProgressionFramework(raw);
  if(!framework.id) throw new Error('Progression framework requires a stable id.');
  if(UWE_PROGRESSION_FRAMEWORKS[framework.id]&&!options.replace) throw new Error(`Progression framework ID already exists: ${framework.id}`);
  if(!framework.stages.length && framework.structure!=='open_ended') throw new Error(`Progression framework ${framework.id} requires at least one stage.`);
  UWE_PROGRESSION_FRAMEWORKS[framework.id]={...(UWE_PROGRESSION_FRAMEWORKS[framework.id]||{}),...framework};
  return UWE_PROGRESSION_FRAMEWORKS[framework.id];
}

// Preserve every base preset's original primary ladder and faction-rank ladder.
// Isekai, Time Timelines and Shounen remain valid legacy content sources, not new foundations.
for (const [presetId,preset] of Object.entries(typeof UWE_LEGACY_PROGRESSION_DEFINITIONS!=='undefined'?UWE_LEGACY_PROGRESSION_DEFINITIONS:{})) {
  const source={type:'legacy_preset',presetId,presetName:String(preset.presetName||presetId)};
  const raw=preset.progression||{};
  const primaryId=`legacy_${presetId}_progression`;
  const primary=registerUweProgressionFramework({
    id:primaryId,name:String(raw.name||`${preset.presetName||presetId} Progression`),description:`Preserved progression ladder from the ${preset.presetName||presetId} legacy preset.`,
    domain:presetId,trackType:'primary',structure:'linear',compatibleWorlds:'*',
    advancement:{method:'experience',baseNeed:Number(raw.baseNeed)||100,growthRate:1.65,legacyFormula:'round(baseNeed * 1.65 ^ currentStageIndex)',manualPromotion:false},
    stages:(raw.stages||[]).map((stage,index)=>({...stage,id:stage.id||`${presetId}_stage_${index+1}`})),source
  });
  UWE_LEGACY_PROGRESSION_FRAMEWORKS[presetId]=primary;
  UWE_LEGACY_PROGRESSION_SOURCE_MAP[presetId]=primaryId;

  const ranks=Array.isArray(preset.factionRanks)?preset.factionRanks:[];
  const socialId=`legacy_${presetId}_institutional_ranks`;
  const social=registerUweProgressionFramework({
    id:socialId,name:`${preset.presetName||presetId} Institutional Rank`,description:`Legacy faction-rank ladder retained as a template. Clone it per institution; separate organizations must not share one live rank track.`,
    domain:'institutional_standing',trackType:'social',structure:'linear',compatibleWorlds:'*',
    advancement:{method:'recognition',baseNeed:0,growthRate:1,manualPromotion:true},
    stages:ranks.map((name,index)=>({id:`${presetId}_rank_${index+1}_${uweProgressionSlug(name)}`,name})),source:{...source,field:'factionRanks',usage:'institution_template'}
  });
  UWE_LEGACY_SOCIAL_FRAMEWORKS[presetId]=social;
  UWE_PROGRESSION_FRAMEWORK_AUDIT.push({presetId,presetName:preset.presetName||presetId,primaryFrameworkId:primaryId,primaryStageCount:primary.stages.length,baseNeed:primary.advancement.baseNeed,socialFrameworkId:socialId,socialStageCount:social.stages.length,originCount:Array.isArray(preset.origins)?preset.origins.length:0});
}

// Preserve the 178 technique-pool entries contributed by the 88 legacy variants as a
// separate secondary-skill catalogue. These are abilities, not progression ladders.
const UWE_LEGACY_TECHNIQUE_LIBRARY = Object.entries(UWE_LEGACY_TECHNIQUE_POOLS||{}).flatMap(([basePresetId,variants])=>Object.entries(variants||{}).flatMap(([variantId,names])=>(Array.isArray(names)?names:[]).map((name,index)=>({
  id:`legacy_technique_${basePresetId}_${variantId}_${uweProgressionSlug(name,`technique_${index+1}`)}`,
  name:String(name),kind:'technique',source:{type:'legacy_variant_pool',basePresetId,variantId,field:'pool.techniques',index}
}))));
function findUweLegacyTechniqueDefinition(S,technique) {
  const basePresetId=String(S?.worldConfig?.uiBase||S?.worldConfig?.variant?.mainId||S?.worldConfig?.id||'').split('__')[0];
  const variantId=String(S?.worldConfig?.variant?.variantId||'');
  const name=String(technique?.name||'').trim().toLowerCase();
  return UWE_LEGACY_TECHNIQUE_LIBRARY.find(item=>item.source.basePresetId===basePresetId&&(!variantId||item.source.variantId===variantId)&&item.name.toLowerCase()===name)
    || UWE_LEGACY_TECHNIQUE_LIBRARY.find(item=>item.source.basePresetId===basePresetId&&item.name.toLowerCase()===name)
    || null;
}

// Expand the existing selectable frameworks into typed definitions without changing their IDs.
const UWE_PROGRESSION_BUILTIN_DETAILS={
  cultivation_realm:{domain:'cultivation',trackType:'primary',advancement:{method:'experience',baseNeed:UWE_LEGACY_PROGRESSION_DEFINITIONS.cultivation?.progression?.baseNeed||120,growthRate:1.65},stages:UWE_LEGACY_PROGRESSION_DEFINITIONS.cultivation?.progression?.stages||[],source:{type:'builtin',foundationId:'cultivation',legacySource:'cultivation'}},
  martial_mastery:{domain:'martial',trackType:'primary',advancement:{method:'practice'},stages:[{id:'martial_novice',name:'Novice'},{id:'martial_practitioner',name:'Practitioner'},{id:'martial_adept',name:'Adept'},{id:'martial_master',name:'Master'},{id:'martial_grandmaster',name:'Grandmaster'}],source:{type:'builtin'}},
  system_rank:{domain:'hunter_rank',trackType:'primary',advancement:{method:'examination',baseNeed:UWE_LEGACY_PROGRESSION_DEFINITIONS.system_gates?.progression?.baseNeed||100,growthRate:1.65},stages:UWE_LEGACY_PROGRESSION_DEFINITIONS.system_gates?.progression?.stages||[],source:{type:'builtin',foundationId:'system_gates',legacySource:'system_gates'}},
  tower_floor:{domain:'tower_advancement',trackType:'primary',advancement:{method:'trial',baseNeed:UWE_LEGACY_PROGRESSION_DEFINITIONS.tower_trials?.progression?.baseNeed||110,growthRate:1.65},stages:UWE_LEGACY_PROGRESSION_DEFINITIONS.tower_trials?.progression?.stages||[],source:{type:'builtin',foundationId:'tower_trials',legacySource:'tower_trials'}},
  arcane_mastery:{domain:'arcane',trackType:'secondary',advancement:{method:'practice'},stages:[{id:'arcane_novice',name:'Novice'},{id:'arcane_apprentice',name:'Apprentice'},{id:'arcane_adept',name:'Adept'},{id:'arcane_expert',name:'Expert'},{id:'arcane_master',name:'Master'}],source:{type:'builtin'}},
  technical_mastery:{domain:'technical',trackType:'secondary',advancement:{method:'practice'},stages:[{id:'technical_novice',name:'Novice'},{id:'technical_trained',name:'Trained'},{id:'technical_specialist',name:'Specialist'},{id:'technical_expert',name:'Expert'},{id:'technical_master',name:'Master'}],source:{type:'builtin'}},
  survival_skills:{domain:'survival',trackType:'secondary',advancement:{method:'practice'},stages:[{id:'survival_novice',name:'Novice'},{id:'survival_capable',name:'Capable'},{id:'survival_seasoned',name:'Seasoned'},{id:'survival_expert',name:'Expert'},{id:'survival_master',name:'Master'}],source:{type:'builtin'}},
  skill_mastery:{domain:'general_skill',trackType:'secondary',structure:'open_ended',advancement:{method:'practice'},stages:[{id:'skill_novice',name:'Novice'},{id:'skill_practiced',name:'Practiced'},{id:'skill_competent',name:'Competent'},{id:'skill_expert',name:'Expert'},{id:'skill_master',name:'Master'}],source:{type:'builtin'}},
  social_reputation:{domain:'reputation',trackType:'social',structure:'open_ended',advancement:{method:'recognition'},stages:[],source:{type:'builtin'}},
  maritime_reputation:{domain:'maritime_standing',trackType:'social',structure:'open_ended',advancement:{method:'recognition'},stages:[],source:{type:'builtin'}}
};
for(const [id,detail] of Object.entries(UWE_PROGRESSION_BUILTIN_DETAILS)){
  const current=UWE_PROGRESSION_FRAMEWORKS[id];
  if(current) registerUweProgressionFramework({...current,...detail,stages:Array.isArray(current.stages)&&current.stages.length?current.stages:(detail.stages||[]),source:detail.source},{replace:true});
}

// Reusable framework templates. They do not overwrite preset-specific progression definitions.
registerUweProgressionFramework({id:'practice_mastery',name:'Practice-Based Mastery',description:'Advancement through deliberate practice, demonstrated competence and mastery.',domain:'skill_mastery',trackType:'secondary',structure:'open_ended',advancement:{method:'practice',manualPromotion:false},stages:[{id:'novice',name:'Novice'},{id:'practiced',name:'Practiced'},{id:'competent',name:'Competent'},{id:'expert',name:'Expert'},{id:'master',name:'Master'}],compatibleWorlds:'*'});
registerUweProgressionFramework({id:'institutional_rank',name:'Institutional Rank',description:'A rank ladder cloned for one specific sect, guild, military, corporation or other organization.',domain:'institutional_standing',trackType:'social',advancement:{method:'recognition',manualPromotion:true},stages:[{id:'outsider',name:'Outsider'},{id:'member',name:'Member'},{id:'senior',name:'Senior Member'},{id:'officer',name:'Officer'},{id:'leader',name:'Leader'}],compatibleWorlds:'*'});
registerUweProgressionFramework({id:'reputation_standing',name:'Reputation & Standing',description:'An open-ended social standing measure; distinct from formal institutional rank.',domain:'reputation',trackType:'social',structure:'open_ended',advancement:{method:'recognition',manualPromotion:false},stages:[],compatibleWorlds:'*'});

function validateUweProgressionFramework(raw) {
  const errors=[];const f=raw&&typeof raw==='object'?raw:{};
  const id=String(f.id||'').trim();
  if(!id) errors.push('Framework ID is required.');
  if(!String(f.name||'').trim()) errors.push('Framework name is required.');
  if(!UWE_PROGRESSION_TRACK_TYPES.includes(f.trackType||f.category)) errors.push('Framework track type must be primary, secondary or social.');
  const method=f.advancement?.method||'manual';
  if(!UWE_PROGRESSION_ADVANCEMENT_METHODS.includes(method)) errors.push('Unknown advancement method.');
  const structure=f.structure||'linear';
  if(!['linear','branching','open_ended'].includes(structure)) errors.push('Structure must be linear, branching or open_ended.');
  const advancement=f.advancement||{};
  if(advancement.baseNeed!==undefined&&(!Number.isFinite(Number(advancement.baseNeed))||Number(advancement.baseNeed)<0)) errors.push('Advancement baseNeed must be a finite non-negative number.');
  if(advancement.growthRate!==undefined&&(!Number.isFinite(Number(advancement.growthRate))||Number(advancement.growthRate)<1)) errors.push('Advancement growthRate must be a finite number greater than or equal to 1.');
  if(advancement.method==='experience'&&Number(advancement.baseNeed??100)<=0) errors.push('Experience advancement requires baseNeed greater than zero.');
  if(!Array.isArray(f.stages)) errors.push('Framework stages must be an array.');
  const ids=new Set();for(const [i,stage] of (Array.isArray(f.stages)?f.stages:[]).entries()){
    if(!stage||typeof stage!=='object'){errors.push(`Stage ${i+1} must be an object.`);continue;}
    if(!String(stage.name||'').trim()) errors.push(`Stage ${i+1} requires a name.`);
    const stageId=String(stage.id||'');if(!stageId)errors.push(`Stage ${i+1} requires an ID.`);else if(ids.has(stageId))errors.push(`Duplicate stage ID: ${stageId}`);ids.add(stageId);
    for(const field of ['requirements','costs','rewards']) if(stage[field]!==undefined&&!Array.isArray(stage[field])) errors.push(`Stage ${stageId||i+1} ${field} must be an array.`);
    if(stage.nextStageIds!==undefined&&!Array.isArray(stage.nextStageIds)) errors.push(`Stage ${stageId||i+1} nextStageIds must be an array.`);
    for(const field of ['requirements','costs','rewards']) for(const [j,item] of (Array.isArray(stage[field])?stage[field]:[]).entries()) if(!item||typeof item!=='object'||Array.isArray(item)) errors.push(`Stage ${stageId||i+1} ${field}[${j}] must be an object.`);
  }
  if(structure!=='open_ended'&&Array.isArray(f.stages)&&!f.stages.length)errors.push('A finite progression framework requires at least one stage.');
  if(Array.isArray(f.stages)){for(const stage of f.stages){for(const nextId of Array.isArray(stage?.nextStageIds)?stage.nextStageIds:[]){if(!ids.has(String(nextId)))errors.push(`Stage ${stage.id} references unknown next stage ${nextId}.`);}}}
  for(const field of ['dependencies','conflicts']) if(f[field]!==undefined&&!Array.isArray(f[field])) errors.push(`Framework ${field} must be an array.`);
  for(const field of ['dependencies','conflicts']) for(const ref of (Array.isArray(f[field])?f[field]:[])) if(typeof ref!=='string'||!ref.trim()) errors.push(`Framework ${field} entries must be non-empty strings.`);
  if(f.compatibleWorlds!==undefined&&f.compatibleWorlds!=='*'&&!Array.isArray(f.compatibleWorlds)) errors.push('compatibleWorlds must be * or an array of foundation IDs.');
  if(Array.isArray(f.compatibleWorlds)&&f.compatibleWorlds.some(x=>typeof x!=='string'||!x.trim())) errors.push('compatibleWorlds entries must be non-empty strings.');
  return [...new Set(errors)];
}
function getUweProgressionRequirement(frameworkId,stageIndex) {
  const framework=UWE_PROGRESSION_FRAMEWORKS[String(frameworkId||'')];
  if(!framework) return null;
  const method=framework.advancement.method;
  if(method!=='experience'&&method!=='practice') return null;
  const index=Math.max(0,Math.floor(Number(stageIndex)||0));
  const baseNeed=Math.max(1,Number(framework.advancement.baseNeed)||100);
  const growthRate=Math.max(1,Number(framework.advancement.growthRate)||1.65);
  return Math.round(baseNeed*Math.pow(growthRate,index));
}
function registerUweCustomProgressionFramework(raw) {
  const candidate={...uweProgressionClone(raw||{}),custom:true,source:{type:'user_authored'}};
  const errors=validateUweProgressionFramework(candidate);if(errors.length)throw new Error(errors.join(' '));
  if(!String(candidate.id||'').startsWith('custom_'))throw new Error('Custom progression framework IDs must begin with custom_.');
  return registerUweProgressionFramework(candidate);
}
function createUweProgressionTrack(frameworkId,options={}) {
  const framework=UWE_PROGRESSION_FRAMEWORKS[String(frameworkId||'')];
  if(!framework) throw new Error(`Unknown progression framework: ${frameworkId}`);
  const stageIndex=Math.max(0,Math.min(framework.stages.length-1,Math.floor(Number(options.stageIndex)||0)));
  const stage=framework.stages[stageIndex];
  return {id:String(options.id||`track:${framework.id}:${Math.random().toString(36).slice(2,9)}`),frameworkId:framework.id,trackType:framework.trackType,ownerId:String(options.ownerId||'character:protagonist'),institutionId:String(options.institutionId||''),currentStageId:String(options.currentStageId||stage?.id||''),stageIndex,level:Math.max(0,Number(options.level??stageIndex)||0),xp:Math.max(0,Number(options.xp)||0),progress:Math.max(0,Number(options.progress)||0),status:String(options.status||'active'),createdAt:String(options.createdAt||new Date().toISOString()),updatedAt:String(options.updatedAt||new Date().toISOString()),metadata:options.metadata&&typeof options.metadata==='object'?uweProgressionClone(options.metadata):{}};
}
function normalizeUweProgressionTrack(raw,frameworkId,defaults={}) {
  const source=raw&&typeof raw==='object'?raw:{};const fid=String(source.frameworkId||frameworkId||'');const framework=UWE_PROGRESSION_FRAMEWORKS[fid];
  if(!framework)return null;
  const stageIndex=Math.max(0,Math.min(Math.max(0,framework.stages.length-1),Math.floor(Number(source.stageIndex??defaults.stageIndex)||0)));
  return createUweProgressionTrack(fid,{...defaults,...source,stageIndex,currentStageId:source.currentStageId||framework.stages[stageIndex]?.id||'',id:source.id||defaults.id});
}
function getUweProgressionNextStages(track) {
  const framework=UWE_PROGRESSION_FRAMEWORKS[String(track?.frameworkId||'')];if(!framework)return [];
  if(framework.structure==='open_ended')return [];
  const current=framework.stages.find(stage=>stage.id===track.currentStageId)||framework.stages[Number(track.stageIndex)||0];if(!current)return [];
  if(Array.isArray(current.nextStageIds)&&current.nextStageIds.length)return current.nextStageIds.map(id=>framework.stages.find(stage=>stage.id===id)).filter(Boolean);
  const next=framework.stages[(framework.stages.indexOf(current))+1];return next?[next]:[];
}
function addUweInstitutionalProgressionTrack(progressionState,ownerId,frameworkId,institutionId,options={}) {
  const framework=UWE_PROGRESSION_FRAMEWORKS[String(frameworkId||'')];if(!framework||framework.trackType!=='social')throw new Error('Institutional progression requires a social framework.');
  const state=progressionState&&typeof progressionState==='object'?progressionState:{};if(!state.characters||typeof state.characters!=='object')state.characters={};
  const owner=String(ownerId||'character:protagonist');const institution=String(institutionId||'').trim();if(!institution)throw new Error('Institution ID is required for a social progression track.');
  const record=state.characters[owner]||(state.characters[owner]={ownerId:owner,control:'player',primary:null,secondary:[],social:[]});if(!Array.isArray(record.social))record.social=[];
  const existing=record.social.find(track=>track.institutionId===institution);if(existing){if(existing.frameworkId!==frameworkId){const replacement=createUweProgressionTrack(frameworkId,{...existing,...options,id:existing.id,ownerId:owner,institutionId:institution,metadata:{...existing.metadata,...(options.metadata||{}),frameworkReplacedFrom:existing.frameworkId}});Object.assign(existing,replacement);}return existing;}
  const track=createUweProgressionTrack(frameworkId,{...options,id:options.id||`track:${owner}:institution:${uweProgressionSlug(institution,'institution')}`,ownerId:owner,institutionId});record.social.push(track);return track;
}
function setUweInstitutionalProgressionRank(progressionState,ownerId,institutionId,stageId,options={}) {
  const owner=String(ownerId||'character:protagonist');const institution=String(institutionId||'').trim();
  if(!institution)throw new Error('Institution ID is required.');
  const record=progressionState?.characters?.[owner];if(!record)throw new Error(`Unknown progression owner: ${owner}`);
  const track=record.social?.find(item=>item.institutionId===institution);if(!track)throw new Error(`No social progression track for institution: ${institution}`);
  const framework=UWE_PROGRESSION_FRAMEWORKS[track.frameworkId];if(!framework)throw new Error(`Unknown social framework: ${track.frameworkId}`);
  const index=framework.stages.findIndex(stage=>stage.id===String(stageId||''));
  const fromStageId=track.currentStageId||'';
  if(index<0){if(options.allowCustom!==true)throw new Error(`Unknown rank stage: ${stageId}`);track.currentStageId=String(stageId||'custom_rank');track.status='custom';}
  else {track.stageIndex=index;track.level=index;track.currentStageId=framework.stages[index].id;track.status='active';}
  track.updatedAt=new Date().toISOString();track.metadata={...track.metadata,...(options.metadata||{})};
  return {track,event:{type:'rank_awarded',trackId:track.id,ownerId:owner,frameworkId:track.frameworkId,fromStageId,toStageId:track.currentStageId,description:String(options.description||`Institutional standing updated for ${institution}.`),source:String(options.source||'social_progression_adapter'),metadata:{institutionId:institution}}};
}
function awardUweInstitutionalRank(S,ownerId,institutionId,stageId,options={}) {
  if(!S)throw new Error('Campaign state is required.');
  if(!S.progressionState||typeof S.progressionState!=='object')S.progressionState=normalizeUweProgressionState({}, {worldConfig:S.worldConfig,legacyStage:S.char?.stage,legacyXp:S.char?.xp,legacyOrigin:S.char?.origin,primaryFrameworkId:S.worldComposition?.progression?.primary,secondaryFrameworkId:S.worldComposition?.progression?.secondary,socialFrameworkId:S.worldComposition?.progression?.social,characterProfile:S.char?.characterProfile,playerControlled:S.party?.playerControlled,companions:S.party?.companions});
  const result=setUweInstitutionalProgressionRank(S.progressionState,ownerId,institutionId,stageId,options);
  const event=appendUweProgressionEvent(S,result.event);
  return {track:result.track,event};
}
function createUweProgressionEvent(raw={}) {
  const type=String(raw.type||'');const allowed=['xp_awarded','practice','stage_advanced','rank_awarded','resource_spent','achievement','exam_passed','trial_completed','manual_adjustment','technique_mastered'];
  if(!allowed.includes(type)) throw new Error(`Unsupported progression event: ${type}`);
  return {id:String(raw.id||`progression-event:${Date.now()}:${Math.random().toString(36).slice(2,7)}`),type,trackId:String(raw.trackId||''),ownerId:String(raw.ownerId||'character:protagonist'),frameworkId:String(raw.frameworkId||''),amount:Number.isFinite(Number(raw.amount))?Number(raw.amount):0,fromStageId:String(raw.fromStageId||''),toStageId:String(raw.toStageId||''),description:String(raw.description||'').slice(0,500),source:String(raw.source||'system'),turn:Math.max(0,Math.floor(Number(raw.turn)||0)),createdAt:String(raw.createdAt||new Date().toISOString()),metadata:raw.metadata&&typeof raw.metadata==='object'?uweProgressionClone(raw.metadata):{}};
}
function normalizeUweProgressionState(raw={},context={}) {
  const state=raw&&typeof raw==='object'?uweProgressionClone(raw):{};
  state.schemaVersion=UWE_PROGRESSION_SCHEMA_VERSION;
  if(!state.characters||typeof state.characters!=='object'||Array.isArray(state.characters))state.characters={};
  if(!Array.isArray(state.events))state.events=[];
  if(!state.frameworkSnapshots||typeof state.frameworkSnapshots!=='object'||Array.isArray(state.frameworkSnapshots))state.frameworkSnapshots={};
  for(const [id,snapshot] of Object.entries(state.frameworkSnapshots)){if(!UWE_PROGRESSION_FRAMEWORKS[id]&&snapshot&&snapshot.custom===true){try{registerUweProgressionFramework(snapshot)}catch(_){}}}
  const world=context.worldConfig||{};const worldId=String(world.uiBase||world.id||'blank').split('__')[0];
  const fallbackFrameworkId=String(context.primaryFrameworkId||UWE_LEGACY_PROGRESSION_SOURCE_MAP[worldId]||UWE_LEGACY_PROGRESSION_SOURCE_MAP.blank);
  const profiles=[];
  if(context.characterProfile)profiles.push({profile:context.characterProfile,control:'player'});
  for(const profile of context.playerControlled||[])if(profile&&profile.id!=='character:protagonist')profiles.push({profile,control:'player'});
  for(const profile of context.companions||[])if(profile)profiles.push({profile,control:'ai'});
  const protagonist={id:'character:protagonist',control:'player',progression:{stage:context.legacyStage||0}};
  if(!profiles.some(item=>item.profile?.id==='character:protagonist'))profiles.unshift({profile:context.characterProfile||protagonist,control:'player'});
  for(const item of profiles){
    const profile=item.profile;
    if(!profile||!profile.id)continue;
    const ownerId=String(profile.id);const existing=state.characters[ownerId]&&typeof state.characters[ownerId]==='object'?state.characters[ownerId]:{};
    const profileProgress=profile.progression&&typeof profile.progression==='object'?profile.progression:{};
    const primaryId=String(existing.primary?.frameworkId||profileProgress.frameworkId||fallbackFrameworkId);
    const legacyStage=ownerId==='character:protagonist'?Number(context.legacyStage??profileProgress.stage??0):Number(profileProgress.stage??0);
    const legacyXp=ownerId==='character:protagonist'?Number(context.legacyXp??0):Number(profileProgress.xp??0);
    const primary=normalizeUweProgressionTrack(existing.primary,primaryId,{id:`track:${ownerId}:primary`,ownerId,stageIndex:legacyStage,xp:legacyXp,metadata:{legacyOrigin:String(context.legacyOrigin||'')}});
    const secondary=(Array.isArray(existing.secondary)?existing.secondary:[]).map(t=>normalizeUweProgressionTrack(t,t?.frameworkId,{ownerId})).filter(Boolean);
    const social=(Array.isArray(existing.social)?existing.social:[]).map(t=>normalizeUweProgressionTrack(t,t?.frameworkId,{ownerId})).filter(Boolean);
    const selectedSecondary=String(context.secondaryFrameworkId||existing.secondaryFrameworkIds?.[0]||profileProgress.secondaryFrameworkId||'skill_mastery');
    const secondaryFrameworkIds=UWE_PROGRESSION_FRAMEWORKS[selectedSecondary]?.trackType==='secondary'?[selectedSecondary]:['skill_mastery'];
    const selectedSocial=String(context.socialFrameworkId||existing.socialFrameworkId||profileProgress.socialFrameworkId||'');
    const socialFrameworkId=UWE_PROGRESSION_FRAMEWORKS[selectedSocial]?.trackType==='social'?selectedSocial:'';
    state.characters[ownerId]={ownerId,control:item.control==='ai'?'ai':'player',primary,secondary,secondaryFrameworkIds,social,socialFrameworkId,updatedAt:String(existing.updatedAt||new Date().toISOString())};
  }
  for(const record of Object.values(state.characters)){
    const ids=[record.primary?.frameworkId,...(record.secondaryFrameworkIds||[]),record.socialFrameworkId,...(record.secondary||[]).map(t=>t.frameworkId),...(record.social||[]).map(t=>t.frameworkId)].filter(Boolean);
    for(const id of ids){const framework=UWE_PROGRESSION_FRAMEWORKS[id];if(framework?.custom===true)state.frameworkSnapshots[id]=uweProgressionClone(framework);}
  }
  state.events=state.events.filter(e=>e&&typeof e==='object').slice(-2000).map(e=>{try{return createUweProgressionEvent(e)}catch(_){return null}}).filter(Boolean);
  return state;
}
function syncUweTechniqueProgression(S,technique,ownerIdOverride=null) {
  if(!S||!technique)return null;
  if(!S.progressionState||typeof S.progressionState!=='object')S.progressionState=normalizeUweProgressionState({}, {worldConfig:S.worldConfig,legacyStage:S.char?.stage,legacyXp:S.char?.xp,legacyOrigin:S.char?.origin,primaryFrameworkId:S.worldComposition?.progression?.primary,secondaryFrameworkId:S.worldComposition?.progression?.secondary,socialFrameworkId:S.worldComposition?.progression?.social,characterProfile:S.char?.characterProfile,playerControlled:S.party?.playerControlled,companions:S.party?.companions});
  const ownerId=String(ownerIdOverride||technique.ownerId||technique.characterId||'character:protagonist');const record=S.progressionState.characters[ownerId]||(S.progressionState.characters[ownerId]={ownerId,control:ownerId.startsWith('character:companion')?'ai':'player',primary:null,secondary:[],social:[],secondaryFrameworkIds:['skill_mastery']});if(!Array.isArray(record.secondary))record.secondary=[];
  const key=String(technique.id||uweProgressionSlug(technique.name,'technique'));
  let track=record.secondary.find(t=>t.metadata?.techniqueId===key);
  const selectedFrameworkId=UWE_PROGRESSION_FRAMEWORKS[record.secondaryFrameworkIds?.[0]]?.trackType==='secondary'?record.secondaryFrameworkIds[0]:'skill_mastery';
  if(!track){track=createUweProgressionTrack(selectedFrameworkId,{id:`track:${ownerId}:technique:${key}`,ownerId,level:Math.max(1,Number(technique.mastery)||1),progress:Math.max(0,Number(technique.exp)||0),metadata:{techniqueId:key,techniqueName:String(technique.name||'Technique'),adapter:'legacy_technique_mastery',legacySource:findUweLegacyTechniqueDefinition(S,technique)?.source||null}});record.secondary.push(track);}
  track.level=Math.max(1,Number(technique.mastery)||1);track.progress=Math.max(0,Number(technique.exp)||0);track.updatedAt=new Date().toISOString();
  return track;
}

function syncUweLegacyPrimaryProgression(S,eventType='',amount=0,fromStageIndex=null) {
  if(!S||!S.char)return null;
  if(!S.progressionState||typeof S.progressionState!=='object')S.progressionState=normalizeUweProgressionState({}, {worldConfig:S.worldConfig,legacyStage:S.char.stage,legacyXp:S.char.xp,legacyOrigin:S.char.origin,primaryFrameworkId:S.worldComposition?.progression?.primary,secondaryFrameworkId:S.worldComposition?.progression?.secondary,socialFrameworkId:S.worldComposition?.progression?.social,characterProfile:S.char.characterProfile,playerControlled:S.party?.playerControlled,companions:S.party?.companions});
  const ownerId='character:protagonist';const record=S.progressionState.characters[ownerId]||(S.progressionState.characters[ownerId]={ownerId,control:'player',primary:null,secondary:[],social:[]});
  const worldId=String(S.worldConfig?.uiBase||S.worldConfig?.id||'blank').split('__')[0];
  const frameworkId=record.primary?.frameworkId||UWE_LEGACY_PROGRESSION_SOURCE_MAP[worldId]||UWE_LEGACY_PROGRESSION_SOURCE_MAP.blank;
  const framework=UWE_PROGRESSION_FRAMEWORKS[frameworkId];if(!framework)return null;
  const stageIndex=Math.max(0,Math.min(Math.max(0,framework.stages.length-1),Math.floor(Number(S.char.stage)||0)));
  if(!record.primary)record.primary=createUweProgressionTrack(frameworkId,{id:`track:${ownerId}:primary`,ownerId,stageIndex,xp:S.char.xp||0});
  record.primary.frameworkId=frameworkId;record.primary.trackType='primary';record.primary.stageIndex=stageIndex;record.primary.currentStageId=framework.stages[stageIndex]?.id||'';record.primary.level=stageIndex;record.primary.xp=Math.max(0,Number(S.char.xp)||0);record.primary.updatedAt=new Date().toISOString();
  if(eventType)appendUweProgressionEvent(S,{type:eventType,trackId:record.primary.id,ownerId,frameworkId,amount,fromStageId:fromStageIndex===null?'':framework.stages[Math.max(0,Math.min(framework.stages.length-1,fromStageIndex))]?.id||'',toStageId:framework.stages[stageIndex]?.id||'',description:eventType==='stage_advanced'?'Primary progression advanced.':'Legacy primary progression synchronized.',source:'legacy_runtime_adapter'});
  if(eventType==='stage_advanced'&&typeof awardUweProgressionAchievement==='function'){
    const achievementId='primary_stage:'+frameworkId+':'+stageIndex;
    awardUweProgressionAchievement(S,achievementId,{ownerId,source:'primary_progression_threshold',description:'Reached '+String(framework.stages[stageIndex]?.name||('stage '+stageIndex))+'.'});
  }
  return record.primary;
}

function getUweCharacterProgressionRecord(S,ownerId='character:protagonist') {
  if(!S)throw new Error('Campaign state is required.');
  if(!S.progressionState||typeof S.progressionState!=='object')S.progressionState=normalizeUweProgressionState({}, {worldConfig:S.worldConfig,legacyStage:S.char?.stage,legacyXp:S.char?.xp,legacyOrigin:S.char?.origin,primaryFrameworkId:S.worldComposition?.progression?.primary,secondaryFrameworkId:S.worldComposition?.progression?.secondary,socialFrameworkId:S.worldComposition?.progression?.social,characterProfile:S.char?.characterProfile,playerControlled:S.party?.playerControlled,companions:S.party?.companions});
  const id=String(ownerId||'character:protagonist');
  return S.progressionState.characters[id]||(S.progressionState.characters[id]={ownerId:id,control:id.startsWith('character:companion')?'ai':'player',primary:null,secondary:[],social:[],secondaryFrameworkIds:['skill_mastery']});
}
function recordUweSkillPractice(S,skill,options={}) {
  const skillId=String(skill?.id||skill?.skillId||'').trim();
  const skillName=String(skill?.name||skill?.skillName||skillId).trim();
  if(!skillId||!skillName)throw new Error('A stable skill ID and name are required.');
  const acquisition=['starting','future','locked'].includes(skill.acquisitionState)?skill.acquisitionState:'starting';
  if(acquisition!=='starting'&&options.unlock!==true)throw new Error('Future or locked skills cannot gain active practice before they are unlocked.');
  const ownerId=String(options.ownerId||'character:protagonist');
  const record=getUweCharacterProgressionRecord(S,ownerId);if(!Array.isArray(record.secondary))record.secondary=[];
  const frameworkId=String(options.frameworkId||record.secondaryFrameworkIds?.[0]||'skill_mastery');
  const framework=UWE_PROGRESSION_FRAMEWORKS[frameworkId];
  if(!framework||framework.trackType!=='secondary')throw new Error('Skill mastery requires a secondary progression framework.');
  let track=record.secondary.find(item=>item.metadata?.skillId===skillId);
  if(!track){track=createUweProgressionTrack(frameworkId,{id:`track:${ownerId}:skill:${uweProgressionSlug(skillId,'skill')}`,ownerId,metadata:{skillId,skillName,adapter:'skill_practice'}});record.secondary.push(track);}
  const amount=Math.max(0,Math.min(100000,Number(options.amount??1)||0));
  const beforeLevel=track.level;track.progress+=amount;track.metadata={...track.metadata,skillId,skillName,totalPractice:(Number(track.metadata.totalPractice)||0)+amount,lastPracticeSource:String(options.source||'gameplay')};
  while(track.level<Math.max(1,framework.stages.length)&&track.progress>=getUweProgressionRequirement(frameworkId,Math.max(0,track.level-1))){track.progress-=getUweProgressionRequirement(frameworkId,Math.max(0,track.level-1));track.level++;track.stageIndex=Math.min(framework.stages.length-1,track.level-1);track.currentStageId=framework.stages[track.stageIndex]?.id||'';}
  track.updatedAt=new Date().toISOString();
  const advanced=track.level>beforeLevel;
  const event=appendUweProgressionEvent(S,{type:'practice',trackId:track.id,ownerId,frameworkId,amount,description:`Practice recorded for ${skillName}.`,source:options.source||'skill_practice',metadata:{skillId,fromLevel:beforeLevel,toLevel:track.level}});
  const advancementEvent=advanced?appendUweProgressionEvent(S,{type:'stage_advanced',trackId:track.id,ownerId,frameworkId,fromStageId:framework.stages[Math.max(0,beforeLevel-1)]?.id||'',toStageId:track.currentStageId,description:`${skillName} advanced to ${framework.stages[track.stageIndex]?.name||'a new mastery stage'}.`,source:options.source||'skill_practice',metadata:{skillId,fromLevel:beforeLevel,toLevel:track.level}}):null;
  return {track,event,advancementEvent,advanced};
}
function unlockUweCharacterAbility(S,abilityId,options={}) {
  const id=String(abilityId||'').trim();if(!id)throw new Error('Ability ID is required.');
  const ownerId=String(options.ownerId||'character:protagonist');const profile=ownerId==='character:protagonist'?S?.char?.characterProfile:(S?.party?.playerControlled||[]).concat(S?.party?.companions||[]).find(item=>item?.id===ownerId);
  if(!profile||!Array.isArray(profile.abilities))throw new Error(`No ability profile found for ${ownerId}.`);
  const ability=profile.abilities.find(item=>item.id===id);if(!ability)throw new Error(`Unknown ability: ${id}`);
  if(ability.acquisitionState==='starting')return {ability,unlocked:false,alreadyAvailable:true};
  if(options.requirementMet!==true)throw new Error('Ability unlock requirement has not been confirmed.');
  const previous=ability.acquisitionState;ability.acquisitionState='starting';ability.unlockedAt=String(options.unlockedAt||new Date().toISOString());ability.unlockSource=String(options.source||'progression');
  const event=appendUweProgressionEvent(S,{type:'achievement',ownerId,description:`Ability unlocked: ${ability.name}.`,source:options.source||'ability_unlock',metadata:{abilityId:id,previousState:previous,requirement:String(ability.unlockRequirement||'')}});
  return {ability,event,unlocked:true};
}
function canUweCharacterUseAbility(profile,abilityId) {
  const ability=Array.isArray(profile?.abilities)?profile.abilities.find(item=>item.id===String(abilityId||'')):null;
  return !!ability&&ability.acquisitionState==='starting';
}

function getUweProgressionHistory(S,options={}) {
  const events=Array.isArray(S?.progressionState?.events)?S.progressionState.events:[];
  const ownerId=options.ownerId?String(options.ownerId):'';
  const limit=Math.max(1,Math.min(200,Math.floor(Number(options.limit)||50)));
  return events.filter(event=>!ownerId||event.ownerId===ownerId)
    .slice(-limit).reverse().map(event=>uweProgressionClone(event));
}

// Achievement IDs are explicit authoring contracts: an ability is unlocked only
// when its unlockAchievementId matches, or its requirement contains
// "achievement:<id>". Free-form narrative is never treated as proof.
function awardUweProgressionAchievement(S,achievementId,options={}) {
  const id=String(achievementId||'').trim();
  if(!id)throw new Error('A stable achievement ID is required.');
  const ownerId=String(options.ownerId||'character:protagonist');
  const profiles=[
    {id:'character:protagonist',profile:S?.char?.characterProfile||{id:'character:protagonist',abilities:[]}},
    ...[...(S?.party?.playerControlled||[]),...(S?.party?.companions||[])]
      .filter(profile=>profile?.id&&profile.id!=='character:protagonist')
      .map(profile=>({id:String(profile.id),profile}))
  ];
  const target=profiles.find(item=>item.id===ownerId);
  if(!target)throw new Error(`No character profile found for ${ownerId}.`);
  const existing=(S?.progressionState?.events||[]).find(item=>item.type==='achievement'&&item.ownerId===ownerId&&item.metadata?.achievementId===id);
  const event=existing||appendUweProgressionEvent(S,{type:'achievement',ownerId,description:String(options.description||`Achievement earned: ${id}.`),source:options.source||'achievement_awarded',metadata:{achievementId:id}});
  const unlocked=[];
  for(const ability of (Array.isArray(target.profile.abilities)?target.profile.abilities:[])){
    if(ability.acquisitionState==='starting')continue;
    const requirement=String(ability.unlockRequirement||'');
    const explicitId=String(ability.unlockAchievementId||'').trim();
    const requirementTokens=requirement.toLowerCase().split(/[\s,;]+/);
    if(explicitId!==id&& !requirementTokens.includes('achievement:'+id.toLowerCase()))continue;
    const result=unlockUweCharacterAbility(S,ability.id,{requirementMet:true,ownerId,source:`achievement:${id}`});
    if(result.unlocked)unlocked.push(result.ability);
  }
  return {event,unlocked};
}
function appendUweProgressionEvent(S,raw) {
  if(!S)return null;
  if(!S.progressionState||typeof S.progressionState!=='object')S.progressionState=normalizeUweProgressionState({}, {worldConfig:S.worldConfig,legacyStage:S.char?.stage,legacyXp:S.char?.xp,legacyOrigin:S.char?.origin,primaryFrameworkId:S.worldComposition?.progression?.primary,secondaryFrameworkId:S.worldComposition?.progression?.secondary,socialFrameworkId:S.worldComposition?.progression?.social,characterProfile:S.char?.characterProfile,playerControlled:S.party?.playerControlled,companions:S.party?.companions});
  if(!Array.isArray(S.progressionState.events))S.progressionState.events=[];
  const event=createUweProgressionEvent({...raw,turn:S.n||0});S.progressionState.events.push(event);if(S.progressionState.events.length>2000)S.progressionState.events.splice(0,S.progressionState.events.length-2000);return event;
}
