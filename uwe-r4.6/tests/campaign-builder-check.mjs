import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const source = fs.readFileSync(path.join(root, 'engine/campaign-creation.js'), 'utf8');

function loadBuilder({ issues = [] } = {}) {
  const context = {
    clone: value => value === undefined ? undefined : structuredClone(value),
    normalizeCreationDraft: (raw, preset) => ({ ...raw, presetId: preset.id, draftVersion: 1 }),
    validateCreationDraft: () => issues,
    resolveVariantPreset: preset => preset,
    cl: (n, min, max) => Math.max(min, Math.min(max, n)),
    STARTING_BODY_OPTIONS: ['Human'],
    STARTING_APTITUDE_OPTIONS: ['Clever'],
    STARTING_PROFESSION_OPTIONS: ['Scout'],
    PERSONALITY_ARCHETYPES: ['Curious'],
    getPresetCreationPool: () => ({ namingConvention: 'English' }),
    getCreationSchema: () => ({ extras: [{ id: 'origin_detail', label: 'Origin detail', def: '' }] }),
    normalizeCheat: () => null,
    normalizeState: value => value,
    registerAtlasPlace: (state, place) => { state.atlas.places.start = place; state.atlas.currentPlaceId = 'start'; },
    stableNameSlug: value => value.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''),
    formatClock: () => 'Year 1, Day 1',
    describeCheat: () => '',
    localStorage: { data:new Map(), getItem(key){return this.data.get(key)||null;}, setItem(key,value){this.data.set(key,value);} }
  };
  const compositionSource = fs.readFileSync(path.join(root, 'engine/world-composition.js'), 'utf8');
  vm.runInNewContext(compositionSource, context, { filename:'world-composition.vm.js' });
  vm.runInNewContext(fs.readFileSync(path.join(root, 'engine/creation-extension-system.js'), 'utf8'), context, { filename:'creation-extension-system.vm.js' });
  vm.runInNewContext(fs.readFileSync(path.join(root, 'engine/character-system.js'), 'utf8'), context, { filename:'character-system.vm.js' });
  vm.runInNewContext(fs.readFileSync(path.join(root, 'engine/world-modifier-library.js'), 'utf8'), context, { filename:'world-modifier-library.vm.js' });
  vm.runInNewContext(`${source}\nglobalThis.__builder = buildCampaignCandidateFromDraft;`, context, { filename: 'campaign-builder.vm.js' });
  return { build:context.__builder, context };
}

const preset = {
  id: 'blank', name: 'Base World', genre: 'Fantasy', defaultRules: 'Keep continuity.',
  origins: [{ name: 'Newcomer', stage: 0, resources: { gold: 2 } }],
  resources: [{ id: 'gold', start: 5 }], attributes: [{ id: 'strength', base: 10 }],
  progression: { stages: ['Novice', 'Adept'] }, calendar: { minutesPerDay: 1440, daysPerYear: 365 }
};
const draft = {
  variantId: 'Standard', worldName: 'My World', presetLabel: 'Adventure', name: 'Mira Vale', age: 21,
  originName: 'Newcomer', body: 'Human', aptitude: 'Clever', profession: 'Scout', archetype: 'Curious',
  region: 'North March', place: 'Greyhaven', realmDanger:'High',
  factionName:'Northwatch Guild', factionRank:'Senior', factionStance:'Trusted',
  startingSpouse: 'Alex Rowan', startingBondName: 'Alex Rowan', startingAsset:'The Greyhaven Trading Post',
  characterAffiliations:[{id:'aff-northwatch',name:'Northwatch Guild',type:'Guild',role:'Senior Scout',status:'Member'}],
  protagonistRelationships:[{id:'rel-tamsin',targetCharacterId:'character:companion-test',type:'Trusted Ally'}],
  characterResources:{entries:[
    {id:'resource:coins',name:'Silver Crowns',kind:'currency',category:'Currency',amount:'125',quantity:125},
    {id:'resource:mill',name:'Old Mill',kind:'asset',category:'Property',value:'500',income:10,upkeep:2,quantity:1},
    {id:'resource:signet',name:'Guild Signet',kind:'possession',category:'Equipment',quantity:1}
  ],notes:'Inherited expedition supplies.'},
  specialAdvantages:[{id:'adv-soul-brand',definitionId:'custom_soul_brand',name:'Soul Brand',category:'spiritual',startingStage:'Dormant',notes:'A hidden mark.',overrides:{restrictions:'Requires consent'},customDefinition:{id:'custom_soul_brand',name:'Soul Brand',category:'spiritual',description:'A bounded custom definition.',creationFields:[{id:'soul_brand_mark',label:'Soul Brand Mark',type:'text',group:'metaphysical',visibility:'recommended'}]}}],
  worldPremise: 'An unsettled frontier.', openingNotes: 'Begin at dawn.',
  extras: { origin_detail: 'Raised near the old road' },
  importedLore: [{ id: 'lore-new', title: 'New lore' }],
  worldFoundationId:'cultivation', partyConfiguration:'protagonist_companions', companions:[{id:'character:companion-test',control:'ai',identity:{name:'Tamsin Ashford',age:27,gender:'Woman'},archetypes:['guardian'],professions:[{id:'soldier',name:'Soldier',status:'current'}]}], worldComposition:{ modifiers:['academy'], premises:['academy_life'], startingScenario:'academy_arrival', narrativeStyles:['cinematic','character_driven'], narrativeControls:{sceneDetail:90,relationshipFocus:75}, narrativePreferences:{perspective:'first_person',tense:'past',viewpoint:'rotating_limited',dialogueStyle:'stylized',playerAgency:'guided',content:{violence:'offscreen',romance:'fade_to_black',horror:'atmospheric',language:'clean'},avoidThemes:['animal cruelty'],notes:'Keep graphic detail off-screen.'} }, adaptiveCreationAnswers:{cultivation_realm:'Foundation Establishment',spiritual_root:['Heavenly Root']}
};
const originalDraft = structuredClone(draft);
const originalPreset = structuredClone(preset);
const { build, context } = loadBuilder();
const result = build(draft, preset, 'custom', [{ id: 'lore-old', title: 'Existing lore' }]);

assert.equal(result.freshState.char.name, 'Mira Vale');
assert.equal(result.freshState.worldComposition.selection.narrativePreferences.perspective,'first_person');
assert.equal(result.freshState.worldComposition.selection.narrativePreferences.playerAgency,'guided');
assert.ok(result.beginPrompt.includes('Campaign narrative preferences (presentation only)'));
assert.ok(result.beginPrompt.includes('animal cruelty'));
assert.equal(result.freshState.options.faction,'Northwatch Guild');
assert.equal(result.freshState.options.factionRank,'Senior');
assert.equal(result.freshState.char.loc,'Greyhaven');
assert.equal(result.freshState.atlas.places.start.region,'North March');
assert.equal(result.freshState.atlas.places.start.danger,'High');
assert.equal(result.freshState.char.characterProfile.specialAdvantages.length,1);
assert.equal(result.freshState.char.characterProfile.specialAdvantages[0].definitionId,'custom_soul_brand');
assert.equal(result.freshState.char.characterProfile.specialAdvantages[0].startingStage,'Dormant');
assert.equal(result.freshState.char.characterProfile.specialAdvantages[0].overrides.restrictions,'Requires consent');
assert.equal(result.freshState.char.characterProfile.specialAdvantages[0].definition.description,'A bounded custom definition.');
assert.ok(result.freshState.char.characterProfile.adaptiveCreation.fields.some(field=>field.id==='soul_brand_mark'),'custom advantage creation fields enter the launch snapshot');
assert.ok(result.freshState.char.characterProfile.affiliations.some(item=>item.name==='Northwatch Guild'));
assert.ok(result.freshState.char.characterProfile.relationships.some(item=>item.targetCharacterId==='character:companion-test'));
assert.equal(result.freshState.char.characterProfile.resources.entries.length,3);
assert.equal(result.freshState.char.res.currency_resource_coins,125);
assert.ok(result.freshState.economy.assets.some(item=>item.name==='Old Mill'&&item.incomePerCycle===10));
assert.ok(result.freshState.inventory.items.some(item=>item.name==='Guild Signet'));
assert.ok(result.freshState.economy.assets.some(item=>item.name==='The Greyhaven Trading Post'));
assert.ok(result.beginPrompt.includes('Begin at dawn.'));

assert.equal(result.freshState.party.companions.length,1);
assert.equal(result.freshState.party.companions[0].control,'ai');
assert.equal(result.freshState.party.companions[0].identity.name,'Tamsin Ashford');
assert.ok(result.beginPrompt.includes('AI-controlled companions: Tamsin Ashford'));
assert.deepEqual(Array.from(result.freshState.worldComposition.modifiers), ['academy']);
assert.deepEqual(Array.from(result.freshState.worldComposition.premises), ['academy_life']);
assert.equal(result.freshState.worldComposition.startingScenario, 'academy_arrival');
assert.deepEqual(Array.from(result.freshState.worldComposition.narrativeStyles), ['cinematic','character_driven']);
assert.equal(result.freshState.worldComposition.narrativeControls.sceneDetail,90);
assert.equal(result.freshState.worldComposition.narrativeControls.relationshipFocus,75);
assert.equal(result.freshState.char.adaptiveCreation.answers.cultivation_realm,'Foundation Establishment');
assert.deepEqual(Array.from(result.freshState.char.adaptiveCreation.answers.spiritual_root),['Heavenly Root']);
assert.ok(result.freshState.char.characterProfile.adaptiveCreation.fields.some(field=>field.id==='cultivation_realm'));
assert.ok(result.beginPrompt.includes('Adaptive foundation and extension details'));
assert.ok(result.beginPrompt.includes('cultivation_realm: Foundation Establishment'));
assert.ok(result.beginPrompt.includes('Narrative direction (presentation only; never changes world mechanics or outcomes)'));
assert.ok(result.beginPrompt.includes('Cinematic, Character-Driven'));
assert.deepEqual(Array.from(result.freshState.worldComposition.mechanics), ['academy_calendar','courses','examinations','student_relations','academic_calendar','student_progress','academy_opening']);
assert.equal(result.freshState.worldComposition.rules.length, 1);
assert.ok(String(result.freshState.worldComposition.rules[0]).includes('courses'));
assert.ok(result.beginPrompt.includes('Canonical foundation: Cultivation'));
assert.ok(result.beginPrompt.includes('academy'));
assert.ok(result.beginPrompt.includes('Story premises: Academy Life'));
assert.ok(result.beginPrompt.includes('Starting scenario: First Day at the Academy'));
assert.ok(result.beginPrompt.includes('Composition rules:'));
assert.ok(result.beginPrompt.includes('academy_calendar')); 
assert.equal(result.preset.name, 'My World');
assert.equal(result.preset.genre, 'Adventure');
assert.equal(result.freshState.char.res.gold, 2, 'origin resources override the preset starting amount');
assert.equal(result.candidateEntities.filter(item=>item.id===result.freshState.family.spouses[0].entityId).length, 1, 'same person entered as spouse and bond is deduplicated');
assert.equal(result.candidateEntities.filter(item=>item.id.startsWith('npc:companion_')).length, 1, 'AI companion is also registered as a campaign NPC');
assert.equal(result.freshState.rel[result.freshState.family.spouses[0].entityId].role, 'ally');
assert.equal(JSON.stringify(result.freshState.lorebook.map(x => x.id)), JSON.stringify(['lore-old', 'lore-new']));
assert.ok(result.beginPrompt.startsWith('[BEGIN] Mode: custom.'));

// I4 Increment 9: player-controlled protagonists and AI companions must both
// survive candidate construction as distinct control classes.
const partyDraft = {
  ...structuredClone(draft),
  partyConfiguration:'multiple_with_companions',
  additionalPlayerCharacters:[{
    id:'character:player-2',control:'player',
    identity:{name:'Rhea Vale',age:24,gender:'Woman',species:'Human',lineage:'North March'},
    background:{notes:'A former expedition leader.'},
    personality:{traits:['Pragmatic']},motivations:['Protect the expedition'],
    archetypes:['guardian'],professions:[{id:'soldier',name:'Soldier',status:'current'}],
    relationships:[{id:'rel-rhea-mira',targetCharacterId:'character:protagonist',type:'Sibling'}]
  }],
  companions:[{
    id:'character:companion-lyra',control:'ai',
    identity:{name:'Lyra Dawn',age:31,gender:'Woman'},
    background:{notes:'A travelling healer.'},partyRole:'Healer',
    relationships:[{id:'rel-lyra-rhea',targetCharacterId:'character:player-2',type:'Trusted ally'}]
  }]
};
const partyCandidate=build(partyDraft,preset,'custom',[]);
assert.equal(partyCandidate.freshState.party.configuration,'multiple_with_companions');
assert.equal(partyCandidate.freshState.party.playerControlled.length,2);
assert.equal(partyCandidate.freshState.party.playerControlled[1].identity.name,'Rhea Vale');
assert.equal(partyCandidate.freshState.party.playerControlled[1].control,'player');
assert.equal(partyCandidate.freshState.party.playerControlled[1].relationships[0].targetCharacterId,'character:protagonist');
assert.equal(partyCandidate.freshState.party.companions.length,1);
assert.equal(partyCandidate.freshState.party.companions[0].identity.name,'Lyra Dawn');
assert.equal(partyCandidate.freshState.party.companions[0].control,'ai');
assert.equal(partyCandidate.freshState.party.companions[0].relationships[0].targetCharacterId,'character:player-2');
assert.ok(partyCandidate.beginPrompt.includes('Additional player-controlled protagonists: Rhea Vale'));
assert.ok(partyCandidate.beginPrompt.includes('AI-controlled companions: Lyra Dawn'));
assert.ok(Object.values(partyCandidate.freshState.npcRecords).some(record=>record.characterProfile?.identity?.name==='Lyra Dawn'));
assert.deepEqual(draft, originalDraft, 'builder does not mutate input draft');
assert.deepEqual(preset, originalPreset, 'builder does not mutate source preset');
const customRegistered = context.registerUweUserModifier({id:'campaign_custom_rule',name:'Campaign Custom Rule',description:'Snapshot test',compatibleWorlds:'*',addsMechanics:['custom_rule'],ruleDirectives:['The custom rule remains part of this campaign.']});
assert.equal(customRegistered.valid,true);
const customDraft=structuredClone(draft);customDraft.worldComposition={modifiers:['campaign_custom_rule'],modifierParameters:{campaign_custom_rule:{intensity:'high',scope:'regional'}}};
const customCandidate=build(customDraft,preset,'custom',[]);
assert.equal(customCandidate.freshState.worldComposition.version,2);
assert.equal(customCandidate.freshState.worldComposition.modifierParameters.campaign_custom_rule.intensity,'high');
assert.equal(customCandidate.freshState.worldComposition.modifierDefinitions[0].id,'campaign_custom_rule');
const storyDraft=structuredClone(draft);storyDraft.worldComposition={premises:['reincarnation'],customPremiseText:'A hidden heir returns.',objectives:['build_sect','discover_truth'],customObjectiveText:'Keep the sect independent.',startingScenario:'sect_disciple',customStartingScenarioText:'Raised in a remote branch family.',openingEvent:'mentor_disappears',customOpeningEventText:'A sealed letter arrives.'};
const storyCandidate=build(storyDraft,preset,'custom',[]);
assert.deepEqual(Array.from(storyCandidate.freshState.worldComposition.objectives),['build_sect','discover_truth']);
assert.equal(storyCandidate.freshState.worldComposition.customPremiseText,'A hidden heir returns.');
assert.equal(storyCandidate.freshState.worldComposition.customObjectiveText,'Keep the sect independent.');
assert.equal(storyCandidate.freshState.worldComposition.customStartingScenarioText,'Raised in a remote branch family.');
assert.equal(storyCandidate.freshState.worldComposition.openingEvent,'mentor_disappears');
assert.equal(storyCandidate.freshState.worldComposition.customOpeningEventText,'A sealed letter arrives.');
assert.ok(storyCandidate.beginPrompt.includes('Primary: Establish a Sect or Order'));
assert.ok(storyCandidate.beginPrompt.includes('Secondary: Discover the Truth'));
assert.ok(storyCandidate.beginPrompt.includes('Opening event: The Mentor Disappears'));
assert.ok(storyCandidate.beginPrompt.includes('Custom premise: A hidden heir returns.'));
assert.ok(storyCandidate.beginPrompt.includes('Custom situation: Raised in a remote branch family.'));
assert.ok(storyCandidate.beginPrompt.includes('Custom event: A sealed letter arrives.'));
console.log('PASS campaign builder maps the draft and composed world mechanics into campaign state');
console.log('PASS spouse/bond duplicates are staged once and imported lore is merged without duplicate IDs');
console.log('PASS campaign builder preserves multiple player-controlled protagonists and distinct AI companions');
console.log('PASS campaign builder leaves source draft and preset untouched');

assert.throws(() => loadBuilder({ issues: [{ level: 'error', message: 'Invalid draft' }] }).build(draft, preset), /Invalid draft/);
assert.throws(() => build({ ...draft, worldComposition:{modifiers:['bad_modifier']} }, preset), /Unknown modifier: bad_modifier/);
console.log('PASS invalid drafts are rejected before candidate campaign construction');
