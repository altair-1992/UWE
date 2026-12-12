import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const read=p=>fs.readFileSync(path.join(root,p),'utf8');
const context={console,Date,Math,structuredClone};
vm.createContext(context);
context.UWE_PROGRESSION_FRAMEWORKS={
  cultivation_realm:{id:'cultivation_realm',name:'Cultivation Realm',category:'primary',compatibleWorlds:['cultivation','custom']},
  martial_mastery:{id:'martial_mastery',name:'Martial Mastery',category:'primary_or_secondary',compatibleWorlds:['wuxia','cultivation','custom']},
  system_rank:{id:'system_rank',name:'System / Hunter Rank',category:'primary',compatibleWorlds:['system_gates','custom']},
  tower_floor:{id:'tower_floor',name:'Tower Floor Advancement',category:'primary',compatibleWorlds:['tower_trials','custom']},
  arcane_mastery:{id:'arcane_mastery',name:'Arcane Mastery',category:'primary_or_secondary',compatibleWorlds:['high_fantasy','custom']},
  technical_mastery:{id:'technical_mastery',name:'Technical Mastery',category:'primary_or_secondary',compatibleWorlds:['scifi','custom']},
  survival_skills:{id:'survival_skills',name:'Survival Skills',category:'primary_or_secondary',compatibleWorlds:['post_apocalyptic','custom']},
  skill_mastery:{id:'skill_mastery',name:'Skill Mastery',category:'secondary',compatibleWorlds:'*'},
  social_reputation:{id:'social_reputation',name:'Reputation & Social Standing',category:'social',compatibleWorlds:'*'},
  maritime_reputation:{id:'maritime_reputation',name:'Maritime Reputation',category:'social',compatibleWorlds:['seafaring','custom']}
};
vm.runInContext(read('data/progression-frameworks.js'),context,{filename:'data/progression-frameworks.js'});
vm.runInContext(read('engine/progression-system.js'),context,{filename:'engine/progression-system.js'});
const api=vm.runInContext(`({
 UWE_PROGRESSION_SCHEMA_VERSION,UWE_PROGRESSION_FRAMEWORKS,UWE_LEGACY_PROGRESSION_FRAMEWORKS,
 UWE_LEGACY_SOCIAL_FRAMEWORKS,UWE_LEGACY_PROGRESSION_SOURCE_MAP,UWE_LEGACY_PROGRESSION_DEFINITIONS,UWE_LEGACY_TECHNIQUE_LIBRARY,
 UWE_LEGACY_VARIANT_PROGRESSION_AUDIT,UWE_PROGRESSION_FRAMEWORK_AUDIT,
 validateUweProgressionFramework,registerUweCustomProgressionFramework,createUweProgressionTrack,normalizeUweProgressionState,
 syncUweTechniqueProgression,appendUweProgressionEvent,getUweProgressionRequirement,getUweProgressionNextStages,addUweInstitutionalProgressionTrack,setUweInstitutionalProgressionRank,awardUweInstitutionalRank,
 syncUweLegacyPrimaryProgression,recordUweSkillPractice,unlockUweCharacterAbility,canUweCharacterUseAbility,awardUweProgressionAchievement,getUweProgressionHistory
})`,context);
assert.equal(api.UWE_PROGRESSION_SCHEMA_VERSION,1);
const primaryAchievementRuntime={worldConfig:{id:'cultivation'},char:{stage:1,xp:240,characterProfile:{id:'character:protagonist',identity:{name:'Astra'},abilities:[{id:'realm_burst',name:'Realm Burst',acquisitionState:'locked',unlockRequirement:'achievement:primary_stage:cultivation_realm:1'}]}},party:{playerControlled:[],companions:[]},n:4};
api.syncUweLegacyPrimaryProgression(primaryAchievementRuntime,'stage_advanced',120,0);
assert.ok(primaryAchievementRuntime.progressionState.events.some(item=>item.type==='achievement'&&item.ownerId==='character:protagonist'&&item.metadata.achievementId==='primary_stage:cultivation_realm:1'),'primary progression breakthrough records a stable achievement');
assert.equal(api.canUweCharacterUseAbility(primaryAchievementRuntime.char.characterProfile,'realm_burst'),true,'primary progression achievement unlocks an explicitly gated ability');
const persistedPrimary=api.normalizeUweProgressionState(JSON.parse(JSON.stringify(primaryAchievementRuntime.progressionState)),{worldConfig:{id:'cultivation'},legacyStage:1,legacyXp:240,characterProfile:primaryAchievementRuntime.char.characterProfile});
assert.ok(persistedPrimary.events.some(item=>item.type==='achievement'&&item.metadata.achievementId==='primary_stage:cultivation_realm:1'),'primary breakthrough achievement survives save/load normalization');
assert.equal(Object.keys(api.UWE_LEGACY_PROGRESSION_DEFINITIONS).length,14,'all 14 legacy base presets must be extracted');
assert.equal(Object.values(api.UWE_LEGACY_PROGRESSION_DEFINITIONS).reduce((n,p)=>n+p.origins.length,0),44,'all legacy origins must be retained');
assert.equal(Object.values(api.UWE_LEGACY_PROGRESSION_DEFINITIONS).reduce((n,p)=>n+p.progression.stages.length,0),79,'all legacy primary stages must be retained');
assert.equal(Object.values(api.UWE_LEGACY_PROGRESSION_DEFINITIONS).reduce((n,p)=>n+p.factionRanks.length,0),71,'all legacy faction ranks must be retained');
assert.equal(api.UWE_LEGACY_VARIANT_PROGRESSION_AUDIT.length,88,'all 88 legacy variants must be accounted for');
assert.equal(api.UWE_LEGACY_VARIANT_PROGRESSION_AUDIT.filter(v=>v.hasProgressionOverride).length,0,'variant-level direct progression overrides are not present in this source');
assert.equal(api.UWE_LEGACY_VARIANT_PROGRESSION_AUDIT.filter(v=>v.hasFactionRankOverride).length,0,'variant-level direct faction-rank overrides are not present in this source');
assert.equal(api.UWE_LEGACY_TECHNIQUE_LIBRARY.length,178,'all legacy variant technique-pool entries must be preserved');
assert.equal(new Set(api.UWE_LEGACY_TECHNIQUE_LIBRARY.map(t=>t.id)).size,178,'legacy technique catalogue IDs must be unique');
assert.equal(new Set(api.UWE_LEGACY_TECHNIQUE_LIBRARY.map(t=>t.name.toLowerCase())).size,172,'repeated technique names remain separate source entries');
for(const [presetId,source] of Object.entries(api.UWE_LEGACY_PROGRESSION_DEFINITIONS)){
 const primary=api.UWE_LEGACY_PROGRESSION_FRAMEWORKS[presetId];
 const social=api.UWE_LEGACY_SOCIAL_FRAMEWORKS[presetId];
 assert.ok(primary,`missing primary framework for ${presetId}`);
 assert.ok(social,`missing institutional-rank template for ${presetId}`);
 assert.equal(primary.trackType,'primary');assert.equal(primary.advancement.method,'experience');
 assert.equal(primary.stages.length,source.progression.stages.length,`stage count changed for ${presetId}`);
 assert.deepEqual(primary.stages.map(s=>s.name),source.progression.stages.map(s=>s.name));
 assert.deepEqual(social.stages.map(s=>s.name),source.factionRanks);
 assert.equal(primary.advancement.baseNeed,source.progression.baseNeed);
 assert.equal(api.validateUweProgressionFramework(primary).length,0);
 assert.equal(api.validateUweProgressionFramework(social).length,0);
}
const cultivation=api.UWE_LEGACY_PROGRESSION_FRAMEWORKS.cultivation;
assert.equal(api.getUweProgressionRequirement(cultivation.id,0),120);
assert.equal(api.getUweProgressionRequirement(cultivation.id,1),198);
assert.equal(api.getUweProgressionRequirement(cultivation.id,2),327);
assert.equal(api.getUweProgressionRequirement('legacy_time_timelines_progression',1),182);
const state=api.normalizeUweProgressionState({}, {worldConfig:{id:'cultivation'},legacyStage:3,legacyXp:47,legacyOrigin:'Sect Orphan',characterProfile:{id:'character:protagonist',control:'player',progression:{stage:3}},playerControlled:[{id:'character:protagonist',control:'player',progression:{stage:3}},{id:'character:player-2',control:'player',progression:{stage:1}}],companions:[{id:'character:companion-1',control:'ai',progression:{stage:2}}]});
assert.equal(state.characters['character:protagonist'].primary.frameworkId,'legacy_cultivation_progression');
assert.equal(state.characters['character:protagonist'].primary.stageIndex,3);
assert.equal(state.characters['character:protagonist'].primary.xp,47);
assert.equal(state.characters['character:protagonist'].primary.metadata.legacyOrigin,'Sect Orphan');
assert.ok(state.characters['character:player-2']);assert.ok(state.characters['character:companion-1']);
assert.equal(state.characters['character:companion-1'].control,'ai');
const techniqueState={worldConfig:{id:'post_apocalyptic__zombie',uiBase:'post_apocalyptic',variant:{mainId:'post_apocalyptic',variantId:'zombie'}},char:{stage:3,xp:47,characterProfile:{id:'character:protagonist',control:'player'}},party:{playerControlled:[],companions:[]},n:8,inventory:{techniques:[]}};
const track=api.syncUweTechniqueProgression(techniqueState,{id:'bash',name:'Bash',mastery:4,exp:2});
assert.equal(track.frameworkId,'skill_mastery');assert.equal(track.level,4);assert.equal(track.progress,2);
assert.equal(track.metadata.legacySource.variantId,'zombie');
const companionTechnique=api.syncUweTechniqueProgression(techniqueState,{id:'companion-bash',name:'Companion Bash',mastery:2,exp:1},'character:companion-1');
assert.equal(companionTechnique.ownerId,'character:companion-1','technique progression must support non-protagonist owners');
assert.ok(techniqueState.progressionState.characters['character:companion-1'].secondary.some(t=>t.metadata.techniqueId==='companion-bash')); 
const event=api.appendUweProgressionEvent(techniqueState,{type:'technique_mastered',trackId:track.id,frameworkId:'skill_mastery',amount:1,description:'Sword Intent advanced.'});
assert.equal(event.type,'technique_mastered');assert.equal(techniqueState.progressionState.events.length,1);
const primaryState={worldConfig:{id:'cultivation'},char:{stage:4,xp:12},n:3};
const primaryTrack=api.syncUweLegacyPrimaryProgression(primaryState,'stage_advanced',1,3);
assert.equal(primaryTrack.stageIndex,4);assert.equal(primaryTrack.xp,12);
assert.equal(primaryState.progressionState.events[0].type,'stage_advanced');
const nextStages=api.getUweProgressionNextStages({frameworkId:cultivation.id,stageIndex:0,currentStageId:cultivation.stages[0].id});
assert.equal(nextStages[0].id,cultivation.stages[1].id);
const socialState={characters:{}};
const sectTrack=api.addUweInstitutionalProgressionTrack(socialState,'character:protagonist','legacy_cultivation_institutional_ranks','sect:azure');
const guildTrack=api.addUweInstitutionalProgressionTrack(socialState,'character:protagonist','legacy_cultivation_institutional_ranks','guild:alchemist');
assert.notEqual(sectTrack.id,guildTrack.id);assert.equal(socialState.characters['character:protagonist'].social.length,2);
assert.equal(api.addUweInstitutionalProgressionTrack(socialState,'character:protagonist','legacy_cultivation_institutional_ranks','sect:azure').id,sectTrack.id,'same institution should not create duplicate tracks');
const rankUpdate=api.setUweInstitutionalProgressionRank(socialState,'character:protagonist','sect:azure',sectTrack.frameworkId?api.UWE_PROGRESSION_FRAMEWORKS[sectTrack.frameworkId].stages[1].id:'');
assert.equal(rankUpdate.track.stageIndex,1);assert.equal(rankUpdate.event.type,'rank_awarded');
const socialRuntimeState={worldConfig:{id:'cultivation'},char:{stage:0,xp:0},party:{playerControlled:[],companions:[]},n:2,progressionState:socialState};
const rankAward=api.awardUweInstitutionalRank(socialRuntimeState,'character:protagonist','sect:azure',api.UWE_PROGRESSION_FRAMEWORKS[sectTrack.frameworkId].stages[2].id);
assert.equal(rankAward.track.stageIndex,2);assert.equal(socialRuntimeState.progressionState.events.at(-1).type,'rank_awarded');
const skillRuntime={worldConfig:{id:'cultivation'},char:{stage:0,xp:0,characterProfile:{id:'character:protagonist',control:'player',skills:[{id:'sword',name:'Swordsmanship',acquisitionState:'starting'}],abilities:[{id:'aura',name:'Aura Sight',acquisitionState:'locked',unlockRequirement:'Awaken latent sense'}]}},party:{playerControlled:[],companions:[]},n:4};
const practice=api.recordUweSkillPractice(skillRuntime,{id:'sword',name:'Swordsmanship',acquisitionState:'starting'},{amount:12,source:'training'});
assert.equal(practice.track.metadata.skillId,'sword');assert.equal(practice.track.progress,12);assert.equal(practice.event.type,'practice');
const masteryRuntime={worldConfig:{id:'cultivation'},char:{stage:0,xp:0,characterProfile:{id:'character:protagonist',skills:[{id:'sword',name:'Swordsmanship',acquisitionState:'starting'}]}},party:{playerControlled:[],companions:[]},n:5};
const mastery=api.recordUweSkillPractice(masteryRuntime,{id:'sword',name:'Swordsmanship',acquisitionState:'starting'},{amount:120,source:'training'});
assert.equal(mastery.advanced,true,'practice points must advance a skill only after its threshold is met');assert.equal(mastery.track.level,1);assert.equal(mastery.track.progress,20,'practice overflow must carry into the next mastery stage');
assert.equal(mastery.advancementEvent.type,'stage_advanced','mastery threshold crossings must create a separate progression notification event');
assert.ok(api.getUweProgressionHistory(masteryRuntime,{ownerId:'character:protagonist'}).some(event=>event.type==='stage_advanced'),'progression history must expose mastery advancement events');
assert.equal(api.getUweProgressionRequirement('skill_mastery',0),100,'practice frameworks must expose a finite first-stage threshold');
assert.throws(()=>api.recordUweSkillPractice(skillRuntime,{id:'hidden',name:'Hidden Art',acquisitionState:'locked'},{amount:5}),/cannot gain active practice/);
assert.equal(api.canUweCharacterUseAbility(skillRuntime.char.characterProfile,'aura'),false);
assert.throws(()=>api.unlockUweCharacterAbility(skillRuntime,'aura'),/requirement has not been confirmed/);
const unlocked=api.unlockUweCharacterAbility(skillRuntime,'aura',{requirementMet:true,source:'quest:awakening'});
assert.equal(unlocked.unlocked,true);assert.equal(unlocked.ability.acquisitionState,'starting');assert.equal(api.canUweCharacterUseAbility(skillRuntime.char.characterProfile,'aura'),true);
assert.equal(skillRuntime.progressionState.events.at(-1).type,'achievement');
const companionRuntime={worldConfig:{id:'cultivation'},char:{stage:0,xp:0,characterProfile:{id:'character:protagonist',skills:[],abilities:[]}},party:{playerControlled:[],companions:[{id:'character:companion-1',identity:{name:'Mira'},skills:[{id:'archery',name:'Archery',acquisitionState:'starting'}],abilities:[{id:'eagle_eye',name:'Eagle Eye',acquisitionState:'locked',unlockRequirement:'achievement:archery_trial'}]}]},n:8};
const companionPractice=api.recordUweSkillPractice(companionRuntime,{id:'archery',name:'Archery',acquisitionState:'starting'},{ownerId:'character:companion-1',amount:7,source:'companion_training'});
assert.equal(companionPractice.track.ownerId,'character:companion-1','companion practice must have an independent owner track');
const achievementResult=api.awardUweProgressionAchievement(companionRuntime,'archery_trial',{ownerId:'character:companion-1',source:'test_fixture'});
assert.equal(achievementResult.unlocked.length,1,'matching achievement IDs unlock explicitly gated companion abilities');
assert.equal(achievementResult.unlocked[0].id,'eagle_eye');
assert.equal(api.canUweCharacterUseAbility(companionRuntime.party.companions[0],'eagle_eye'),true);
const duplicateAward=api.awardUweProgressionAchievement(companionRuntime,'archery_trial',{ownerId:'character:companion-1',source:'duplicate_fixture'});
assert.equal(duplicateAward.unlocked.length,0,'re-awarding an existing achievement must not repeat ability unlocks');
assert.equal(api.getUweProgressionHistory(companionRuntime,{ownerId:'character:companion-1',limit:10}).length,3,'achievement IDs are recorded once per character');
const masteryUnlockRuntime={worldConfig:{id:'cultivation'},char:{stage:0,xp:0,characterProfile:{id:'character:protagonist',skills:[{id:'sword',name:'Swordsmanship',acquisitionState:'starting'}],abilities:[{id:'blade_aura',name:'Blade Aura',acquisitionState:'locked',unlockRequirement:'achievement:skill_mastery:sword:1'}]}},party:{playerControlled:[],companions:[]},n:9};
const masteryUnlock=api.awardUweProgressionAchievement(masteryUnlockRuntime,'skill_mastery:sword:1',{ownerId:'character:protagonist',source:'skill_mastery_threshold'});
assert.equal(masteryUnlock.unlocked[0].id,'blade_aura','a deterministic skill mastery achievement can satisfy an explicitly authored ability gate');
assert.equal(api.getUweProgressionHistory(companionRuntime,{ownerId:'character:companion-1',limit:10}).length,3,'history returns companion-scoped practice, achievement and unlock events');
const practiceMilestoneRuntime={worldConfig:{id:'cultivation'},char:{stage:0,xp:0,characterProfile:{id:'character:protagonist',control:'player',skills:[{id:'alchemy',name:'Alchemy',acquisitionState:'starting'}],abilities:[{id:'master_alchemist',name:'Master Alchemist',acquisitionState:'locked',unlockRequirement:'achievement:skill_practice:alchemy:sessions_10'}]}},party:{playerControlled:[],companions:[]},n:10};
for(let index=0;index<10;index++) api.recordUweSkillPractice(practiceMilestoneRuntime,{id:'alchemy',name:'Alchemy',acquisitionState:'starting'},{amount:2,source:'crafting'});
assert.equal(practiceMilestoneRuntime.progressionState.events.filter(item=>item.type==='practice'&&item.metadata.skillId==='alchemy').length,10,'repeat practice persists ten independently attributable sessions');
const practiceMilestone=api.awardUweProgressionAchievement(practiceMilestoneRuntime,'skill_practice:alchemy:sessions_10',{ownerId:'character:protagonist',source:'skill_practice_milestone'});
assert.equal(practiceMilestone.event.metadata.achievementId,'skill_practice:alchemy:sessions_10','practice milestone has a stable persisted achievement ID');
assert.equal(practiceMilestone.unlocked[0].id,'master_alchemist','explicit ability gates can depend on repeat-practice milestones');
api.awardUweProgressionAchievement(practiceMilestoneRuntime,'skill_practice:alchemy:sessions_10',{ownerId:'character:protagonist',source:'duplicate_milestone'});
assert.equal(practiceMilestoneRuntime.progressionState.events.filter(item=>item.type==='achievement'&&item.metadata.achievementId==='skill_practice:alchemy:sessions_10').length,1,'repeat milestone award remains idempotent');
const persistedPracticeState=api.normalizeUweProgressionState(JSON.parse(JSON.stringify(practiceMilestoneRuntime.progressionState)),{worldConfig:{id:'cultivation'},characterProfile:practiceMilestoneRuntime.char.characterProfile});
assert.equal(persistedPracticeState.events.filter(item=>item.type==='practice'&&item.metadata.skillId==='alchemy').length,10,'practice session history survives progression state serialization and normalization');
assert.ok(persistedPracticeState.events.some(item=>item.type==='achievement'&&item.metadata.achievementId==='skill_practice:alchemy:sessions_10'),'achievement history survives progression state serialization and normalization');
assert.equal(api.awardUweProgressionAchievement(companionRuntime,'unrelated_badge',{ownerId:'character:companion-1'}).unlocked.length,0,'unrelated achievements cannot unlock abilities');

const branch=api.registerUweCustomProgressionFramework({id:'custom_branching_test',name:'Custom Branching Test',trackType:'primary',structure:'branching',advancement:{method:'experience'},stages:[{id:'start',name:'Start',nextStageIds:['left','right']},{id:'left',name:'Left Path'},{id:'right',name:'Right Path'}]});
assert.equal(api.getUweProgressionNextStages({frameworkId:branch.id,currentStageId:'start'}).length,2);
const customCampaignState=api.normalizeUweProgressionState({}, {worldConfig:{id:'cultivation'},primaryFrameworkId:branch.id,legacyStage:0,legacyXp:0,characterProfile:{id:'character:protagonist',control:'player'}});
assert.ok(customCampaignState.frameworkSnapshots[branch.id],'custom framework definition must be snapshotted into campaign progression state');
delete api.UWE_PROGRESSION_FRAMEWORKS[branch.id];
const restoredCustomState=api.normalizeUweProgressionState(customCampaignState,{worldConfig:{id:'cultivation'},primaryFrameworkId:branch.id,legacyStage:0,legacyXp:0,characterProfile:{id:'character:protagonist',control:'player'}});
assert.ok(api.UWE_PROGRESSION_FRAMEWORKS[branch.id]&&restoredCustomState.characters['character:protagonist'].primary,'custom framework must restore from campaign snapshot');
assert.throws(()=>api.registerUweCustomProgressionFramework({id:'custom_branching_test',name:'Collision',trackType:'primary',structure:'linear',advancement:{method:'experience'},stages:[{id:'x',name:'X'}]}),/already exists/);
const bad=api.validateUweProgressionFramework({id:'bad',name:'Bad',trackType:'primary',structure:'linear',advancement:{method:'invalid'},stages:[{id:'x',name:'One'},{id:'x',name:'Two'}]});
assert.ok(bad.some(x=>x.includes('Unknown advancement method')));assert.ok(bad.some(x=>x.includes('Duplicate stage ID')));
const malformed=api.validateUweProgressionFramework({id:'bad_schema',name:'Bad Schema',trackType:'secondary',structure:'sideways',advancement:{method:'practice',growthRate:0},stages:[{id:'x',name:'X',requirements:'not-an-array',nextStageIds:'x'}],dependencies:[4]});
assert.ok(malformed.some(x=>x.includes('Structure must be')));assert.ok(malformed.some(x=>x.includes('growthRate')));assert.ok(malformed.some(x=>x.includes('requirements must be an array')));assert.ok(malformed.some(x=>x.includes('nextStageIds must be an array')));assert.ok(malformed.some(x=>x.includes('dependencies entries')));
const main=read('main.js'),stateSource=read('engine/state.js'),mechanics=read('engine/mechanics.js'),campaign=read('engine/campaign-creation.js'),build=read('build.mjs');
assert.ok(main.includes('//@include data/progression-frameworks.js')&&main.includes('//@include engine/progression-system.js'));
assert.ok(stateSource.includes('normalizeUweProgressionState(s.progressionState || {}'));
assert.ok(mechanics.includes('syncUweLegacyPrimaryProgression(S,\'xp_awarded\',applied)'));
assert.ok(mechanics.includes('syncUweTechniqueProgression(S,target)'));
assert.ok(campaign.includes('progression:clone(worldComposition.selection.progression')&&campaign.includes('freshState.progressionState = normalizeUweProgressionState'));
assert.ok(campaign.includes('preset.progression={frameworkId:selectedPrimaryFramework.id')&&campaign.includes('addUweInstitutionalProgressionTrack'));
assert.ok(main.includes('Primary progression · character advancement')&&main.includes('Secondary progression · skill and technique mastery')&&main.includes('Social progression · rank or reputation'));
assert.ok(main.includes('select.value=value;'),'framework dropdown must set its value after options are appended');
assert.ok(main.includes('selectedPrimaryFramework?.stages?.length?selectedPrimaryFramework.stages'));
assert.ok(main.includes('UWE_WORLD_FOUNDATIONS?.[foundationId]?.progression')&&main.includes('recommendedSecondary?.id')&&main.includes('recommendedSocial.id'),'foundation progression recommendations seed secondary/social defaults while primary runtime constraints remain respected'); 
assert.ok(build.includes('UWE-v2.0-beta2-phase-H5.6l-content-integration.html'));
console.log('PASS Phase F progression framework inventory: 14 base presets, 88 variants, 0 direct variant progression/rank overrides');
console.log('PASS primary progression, institutional rank templates, exact legacy stage names and XP formula');
console.log('PASS all 178 variant technique-pool entries preserved as secondary-skill catalogue records with provenance');
console.log('PASS shared character tracks, player/AI party normalization, technique mastery adapter and progression events');
console.log('PASS linear and branching next-stage resolution, custom framework validation and independent social tracks per institution');
console.log('PASS state persistence integration, campaign snapshot integration and source wiring');
console.log('PASS malformed framework validation and duplicate-stage detection');
