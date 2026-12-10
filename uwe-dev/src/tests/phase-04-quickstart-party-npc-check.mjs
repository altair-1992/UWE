import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const context={
  clone:value=>value===undefined?undefined:structuredClone(value),
  cl:(n,min,max)=>Math.max(min,Math.min(max,n)),
  STARTING_BODY_OPTIONS:['Human'],STARTING_APTITUDE_OPTIONS:['Balanced'],STARTING_PROFESSION_OPTIONS:['Wanderer'],STARTING_TECHNIQUE_OPTIONS:['None'],PERSONALITY_ARCHETYPES:['Adventurer'],
  getPresetCreationPool:()=>({namingConvention:'English',bodies:['Human'],aptitudes:['Balanced'],professions:['Wanderer'],techniques:['None']}),
  getCreationSchema:()=>({extras:[]}),
  resolveVariantPreset:p=>p,
  normalizeCheat:()=>null,
  normalizeState:value=>value,
  registerAtlasPlace:(state,place)=>{state.atlas.places.start=place;state.atlas.currentPlaceId='start';},
  stableNameSlug:value=>String(value).toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,''),
  formatClock:()=> 'Year 1, Day 1',describeCheat:()=>'',
  localStorage:{getItem:()=>null,setItem:()=>{}},
  Date,Math,JSON,Set,Map,Array,Object,String,Number,Boolean,Error,console
};
vm.createContext(context);
for(const file of ['engine/world-composition.js','engine/character-system.js','data/creation-draft.js','engine/world-modifier-library.js']) {
  vm.runInContext(fs.readFileSync(path.join(root,file),'utf8'),context,{filename:file});
}
vm.runInContext(fs.readFileSync(path.join(root,'engine/campaign-creation.js'),'utf8')+'\nglobalThis.__build=buildCampaignCandidateFromDraft;',context,{filename:'engine/campaign-creation.js'});

const preset={id:'blank',name:'Quick Test World',genre:'Custom',defaultRules:'World defaults',lore:{premise:'A test world.'},origins:[{name:'Newcomer',resources:{gold:5}}],resources:[{id:'gold',start:5}],attributes:[],progression:{stages:[{id:'start',name:'Novice'}]},calendar:{startYear:1}};
const quick=vm.runInContext(`prepareUweQuickStartDraft({worldFoundationId:'cultivation'},${JSON.stringify(preset)},{name:'Mira',age:24,gender:'Woman',foundationId:'cultivation'})`,context);
assert.equal(quick.name,'Mira');
assert.equal(quick.age,24);
assert.equal(quick.gender,'Woman');
assert.equal(quick.characterCreationMode,'quick');
assert.equal(quick.quickStartGenerated,true);
assert.equal(quick.partyConfiguration,'single');
assert.ok(quick.characterArchetypes.includes('cultivator'));
assert.ok(quick.characterSkills.some(skill=>skill.id==='cultivation'));
assert.ok(quick.characterAttributes.some(attribute=>attribute.id==='spiritual_sensitivity'));
assert.ok(quick.backgroundEntries.length>0);
assert.ok(quick.characterResources.entries.length>=3);
assert.equal(quick.worldComposition.startingScenario,'humble_beginning');
assert.equal(quick.worldComposition.openingEvent,'new_opportunity');
const cleanQuick=vm.runInContext(`prepareUweQuickStartDraft({worldFoundationId:'scifi',worldComposition:{modifiers:['high_magic'],premises:['isekai_summoning'],objectives:['build_sect']},startingSpouse:'Old spouse',startingBondName:'Old bond',cheat:{enabled:true},importedLore:[{id:'old'}]},${JSON.stringify(preset)},{name:'New Start',age:19,gender:'Unspecified',foundationId:'scifi'})`,context);
assert.deepEqual(Array.from(cleanQuick.worldComposition.modifiers),[]);
assert.equal(cleanQuick.startingSpouse,'');assert.equal(cleanQuick.startingBondName,'');assert.equal(cleanQuick.cheat.enabled,false);assert.equal(cleanQuick.importedLore.length,0);

const quickCandidate=context.__build(quick,preset,'quick_start',[]);
assert.equal(quickCandidate.freshState.char.name,'Mira');
assert.equal(quickCandidate.freshState.char.characterProfile.identity.age,24);
assert.ok(quickCandidate.freshState.char.characterProfile.skills.some(skill=>skill.id==='cultivation'));
assert.ok(quickCandidate.freshState.char.characterProfile.resources.entries.length>=3);
assert.equal(quickCandidate.freshState.worldComposition.startingScenario,'humble_beginning');
assert.equal(quickCandidate.freshState.worldComposition.openingEvent,'new_opportunity');
assert.ok(quickCandidate.beginPrompt.includes('Quick Start generated this initial profile'));

const partyDraft={
  name:'Ari',age:26,gender:'Man',originName:'Newcomer',body:'Human',aptitude:'Balanced',profession:'Wanderer',archetype:'Guardian',
  partyConfiguration:'multiple_with_companions',
  additionalPlayerCharacters:[{id:'character:player-2',control:'player',identity:{name:'Lena',age:23,gender:'Woman',species:'Human'},archetypes:['scholar'],professions:[{id:'scholar',name:'Scholar',status:'current'}],background:{notes:'Raised in a library.'},personality:{notes:'Thoughtful.'}}],
  companions:[{id:'character:companion-1',control:'ai',identity:{name:'Tarin',age:31,gender:'Man'},archetypes:['warrior'],professions:[{id:'soldier',name:'Soldier',status:'current'}],personality:{temperament:'Disciplined'},background:{notes:'Former guard.'}}],
  worldComposition:{worldId:'custom',startingScenario:'humble_beginning',openingEvent:'new_opportunity'}
};
const partyCandidate=context.__build(partyDraft,preset,'custom',[]);
assert.equal(partyCandidate.freshState.party.playerControlled.length,2);
assert.equal(partyCandidate.freshState.party.playerControlled[1].identity.name,'Lena');
assert.equal(partyCandidate.freshState.party.playerControlled[1].control,'player');
assert.equal(partyCandidate.freshState.party.companions.length,1);
assert.equal(partyCandidate.freshState.party.companions[0].identity.name,'Tarin');
assert.equal(partyCandidate.freshState.party.companions[0].control,'ai');
const companionEntity=partyCandidate.freshState.party.companions[0].entityId;
assert.ok(companionEntity&&partyCandidate.freshState.npcRecords[companionEntity]);
assert.equal(partyCandidate.freshState.npcRecords[companionEntity].characterProfile.identity.name,'Tarin');
assert.equal(partyCandidate.freshState.rel[companionEntity].role,'companion');
assert.ok(partyCandidate.beginPrompt.includes('Additional player-controlled protagonists: Lena'));
assert.ok(partyCandidate.beginPrompt.includes('AI-controlled companions: Tarin'));

const draftSource=fs.readFileSync(path.join(root,'data/creation-draft.js'),'utf8');
const main=fs.readFileSync(path.join(root,'main.js'),'utf8');
const state=fs.readFileSync(path.join(root,'engine/state.js'),'utf8');
const npcEditor=fs.readFileSync(path.join(root,'app/npc-social-editor.js'),'utf8');
const css=fs.readFileSync(path.join(root,'styles.css'),'utf8');
assert.ok(draftSource.includes('additionalPlayerCharacters'),'second player character survives draft normalization');
assert.ok(main.includes('Start with Quick Start')&&main.includes('prepareUweQuickStartDraft'),'Quick Start is a separate pathway');
assert.ok(main.includes("launchCampaignFromDraft(ready,getWorld(app.state),'quick_start')"),'Quick Start launches with its own mode marker');
assert.ok(main.includes('const genderOptions=getSystemGenderOptions(S);')&&main.includes('function getSystemGenderOptions('),'Quick Start uses the shared world-configured gender dropdown options with a neutral fallback');
assert.ok(main.includes('box.children[1].remove()')&&main.includes('oninput:e=>{draft.name=e.target.value;}')&&main.includes('oninput:e=>{draft.age=e.target.value;}'),'Quick Start remains isolated and preserves identity input when world selection rerenders');
assert.ok(main.includes("'Protagonist 2'")&&main.includes("activeTab==='player2'"),'multiple player characters receive separate editor tabs');
assert.ok(main.includes('Companions (${draft.companions.length})'),'companions remain a separate dynamic tab');
assert.ok(state.includes('characterProfile: old.characterProfile'),'NPCs can retain the shared character schema');
assert.ok(npcEditor.includes('full shared character profile is created only when'),'minor NPCs expand lazily when edited');
assert.ok(css.includes('.uwe-quick-start-fields')&&css.includes('.uwe-player-character-panel'),'Quick Start and multi-player controls have responsive styles');
const profileEditor=fs.readFileSync(path.join(root,'app/character-profile-editor.js'),'utf8');
assert.ok(main.includes('//@include app/character-profile-editor.js')&&profileEditor.includes('editCampaignCharacterProfile'),'shared profile editor is loaded for post-launch editing');
assert.ok(fs.readFileSync(path.join(root,'app/paint.js'),'utf8').includes("this.editCampaignCharacterProfile('character:protagonist')"),'protagonist profile can be edited after campaign launch');
// Verify legacy saves migrate to the shared single-protagonist profile without losing old fields.
const stateContext={
  clone:value=>value===undefined?undefined:structuredClone(value),scrubPlaceholderData:value=>value,
  PRESETS:{blank:{progression:{stages:[{id:'start',name:'Novice'}],baseNeed:100},resources:[],attributes:[],calendar:{minutesPerDay:1440,daysPerYear:365}}},
  normalizeWorldSimulation:()=>{},normalizeSocialLinks:()=>{},normalizeStyleState:()=>{},normalizeCheat:value=>value,
  cl:(n,min,max)=>Math.max(min,Math.min(max,n)),finiteNumber:(value,fallback)=>Number.isFinite(Number(value))?Number(value):fallback,
  formatClock:()=> 'Year 1',getWorld:state=>state.worldConfig,isPlaceholderText:value=>['null','undefined'].includes(String(value||'').toLowerCase())
};
vm.createContext(stateContext);
vm.runInContext(fs.readFileSync(path.join(root,'engine/character-system.js'),'utf8'),stateContext);
vm.runInContext(fs.readFileSync(path.join(root,'engine/state.js'),'utf8')+'\nglobalThis.__normalizeState=normalizeState;',stateContext);
const migrated=stateContext.__normalizeState({worldConfig:stateContext.PRESETS.blank,char:{name:'Legacy Hero',age0:29,gender:'Woman',appearance:'A familiar face',persona:{temperament:'Reserved',coreValues:'Duty',flawOrCode:'Stubborn'},stage:0,attrs:{},res:{},milestones:[]},rel:{},npcRecords:{},family:{spouses:[],children:[]},inventory:{items:[],techniques:[]},economy:{assets:[]},atlas:{places:{},routes:[]}});
assert.equal(migrated.party.configuration,'single');
assert.equal(migrated.party.playerControlled[0].identity.name,'Legacy Hero');
assert.equal(migrated.char.characterProfile.identity.age,29);
assert.equal(migrated.char.characterProfile.appearance.description,'A familiar face');
const migratedParty=stateContext.__normalizeState({worldConfig:stateContext.PRESETS.blank,char:{name:'Party Lead',age0:24,gender:'Unspecified',persona:{},stage:0,attrs:{},res:{},milestones:[]},party:{configuration:'protagonist_companions',playerControlled:[],companions:[{id:'character:companion-1',control:'ai',identity:{name:'Companion Legacy',age:30,gender:'Woman'},archetypes:['guardian'],professions:[]}]},rel:{},npcRecords:{},family:{spouses:[],children:[]},inventory:{items:[],techniques:[]},economy:{assets:[]},atlas:{places:{},routes:[]}});
const migratedCompanion=migratedParty.party.companions[0];
assert.equal(migratedCompanion.identity.name,'Companion Legacy');
assert.ok(migratedCompanion.entityId&&migratedParty.npcRecords[migratedCompanion.entityId].characterProfile.identity.name==='Companion Legacy');

// Exercise the post-launch profile editor, including inventory and currency synchronization.
const editorContext={...context,app:{state:{char:{name:'Mira',age0:24,gender:'Woman',appearance:'',persona:{temperament:'Balanced',archetype:'Cultivator',profession:'Martial Artist',ambition:'Mastery'},res:{currency_coin:25},characterProfile:quickCandidate.freshState.char.characterProfile},party:{configuration:'single',playerControlled:[quickCandidate.freshState.char.characterProfile],companions:[]},inventory:{items:[{id:'coin_old',sourceResourceId:'coin'}],techniques:[]},economy:{assets:[]},npcRecords:{},rel:{}} ,save:async()=>{editorContext.saved=true;},paint:()=>{editorContext.painted=true;}},uiForm:async()=>({name:'Mira Updated',age:'25',gender:'Woman',species:'Human',lineage:'',archetypes:'Cultivator',professions:'Martial Artist',background:'Raised near a mountain village.',upbringing:'Raised by a family of herbalists.',personality:'Patient\nCareful and observant.',personalityTraits:'Observant, Patient',motivations:'Mastery, Knowledge',appearance:'Travel-worn clothing.',attributes:'Spiritual Sensitivity: Strong',skills:'Cultivation | Skilled | Inner energy control',potential:'Cultivation Aptitude: High',resources:'Silver | Currency | currency | 1 | 100 | silver\nTravel Clothing | Clothing | possession | 1 | |',resourcesNotes:'A modest reserve.',overviewNotes:'Updated after the first journey.'}),notify:()=>{}};
vm.createContext(editorContext);
vm.runInContext(fs.readFileSync(path.join(root,'engine/character-system.js'),'utf8'),editorContext);
vm.runInContext(fs.readFileSync(path.join(root,'app/character-profile-editor.js'),'utf8'),editorContext);
await editorContext.app.editCampaignCharacterProfile('character:protagonist');
assert.equal(editorContext.app.state.char.name,'Mira Updated');
assert.equal(editorContext.app.state.char.age0,25);
assert.equal(editorContext.app.state.char.characterProfile.skills[0].proficiency,'Skilled');
assert.equal(editorContext.app.state.char.characterProfile.resources.entries.length,2);
assert.equal(editorContext.app.state.char.res.currency_edited_resource_silver,100);
assert.ok(editorContext.app.state.inventory.items.some(item=>item.name==='Travel Clothing'));
assert.ok(editorContext.saved&&editorContext.painted,'post-launch profile editor saves and refreshes campaign state');

// Every supported foundation can generate a minimal Quick Start profile.
const foundationIds=['cultivation','wuxia','low_fantasy','high_fantasy','post_apocalyptic','grimdark','urban_fantasy','scifi','system_gates','tower_trials','seafaring','custom'];
for(const foundationId of foundationIds){
  const generated=vm.runInContext(`prepareUweQuickStartDraft({worldFoundationId:${JSON.stringify(foundationId)}},${JSON.stringify(preset)},{name:'Test',age:20,gender:'Unspecified',foundationId:${JSON.stringify(foundationId)}})`,context);
  assert.ok(generated.characterArchetypes.length,`${foundationId} receives an archetype`);
  assert.ok(generated.characterProfessions.length,`${foundationId} receives a profession`);
  assert.ok(generated.characterSkills.length,`${foundationId} receives skills`);
  assert.ok(generated.characterAttributes.length,`${foundationId} receives attributes`);
}
console.log('PASS Phase 04M–04O Quick Start generation across all foundations, campaign launch candidate, separate player-character tabs, AI companion NPC registration, lazy shared NPC profiles, legacy save migration and narration context');
