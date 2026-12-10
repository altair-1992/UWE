import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');

// Character/resource model normalization.
const characterContext={};vm.createContext(characterContext);
vm.runInContext(fs.readFileSync(path.join(root,'engine/character-system.js'),'utf8'),characterContext);
const api=vm.runInContext('({UWE_RESOURCE_CATEGORIES,UWE_STARTING_RESOURCE_LIBRARY,normalizeUweResourceEntries,normalizeUweCharacter})',characterContext);
assert.ok(Object.keys(api.UWE_STARTING_RESOURCE_LIBRARY).length>=20,'resource suggestions cover multiple resource types');
assert.ok(api.UWE_RESOURCE_CATEGORIES.Currency&&api.UWE_RESOURCE_CATEGORIES.Obligation&&api.UWE_RESOURCE_CATEGORIES.Privilege);
const resources=api.normalizeUweResourceEntries([
  {id:'coin',amount:'1250',unit:'silver'},
  {id:'residence',ownership:'Leased',value:'500'},
  {id:'debt',amount:'40',unit:'gold'},
  {id:'contact_network',scope:'Regional',level:'Trusted'}
]);
assert.equal(resources.length,4);
assert.equal(resources[0].kind,'currency');
assert.equal(resources[1].kind,'asset');
assert.equal(resources[2].kind,'obligation');
assert.equal(resources[3].kind,'influence');
const profile=api.normalizeUweCharacter({creationMode:'custom',identity:{name:'Mira'},resources:{entries:resources,notes:'Inherited obligations',balances:{gold:12}},customFields:[{id:'f1',name:'Cultivation Path',value:'Sword Dao',type:'text',group:'World-specific'}]});
assert.equal(profile.creationMode,'custom');
assert.equal(profile.resources.entries.length,4);
assert.equal(profile.resources.notes,'Inherited obligations');
assert.equal(profile.resources.balances.gold,12);
assert.equal(profile.customFields[0].value,'Sword Dao');

// Draft persistence and mode switching retain all profile data.
const draftContext={clone:v=>structuredClone(v),cl:(n,min,max)=>Math.max(min,Math.min(max,n)),UWE_PARTY_CONFIGURATIONS:{single:{id:'single'}},STARTING_BODY_OPTIONS:['Human'],STARTING_APTITUDE_OPTIONS:['Balanced'],STARTING_PROFESSION_OPTIONS:['Wanderer'],STARTING_TECHNIQUE_OPTIONS:['None'],PERSONALITY_ARCHETYPES:['Adventurer'],getPresetCreationPool:()=>({techniques:['None']}),getCreationSchema:()=>({})};
vm.createContext(draftContext);
vm.runInContext(fs.readFileSync(path.join(root,'engine/character-system.js'),'utf8'),draftContext);
vm.runInContext(fs.readFileSync(path.join(root,'data/creation-draft.js'),'utf8'),draftContext);
const draft=vm.runInContext(`normalizeCreationDraft({characterCreationMode:'custom',characterResources:{entries:[{id:'coin',name:'Local currency',category:'Currency',kind:'currency',amount:'250',unit:'silver'}],notes:'Keep hidden'},characterCustomFields:[{id:'custom_field_1',name:'Oath',value:'Protect the archive',type:'longtext',group:'Lore'}],characterOverviewNotes:'A reserved scholar'}, {id:'blank'})`,draftContext);
assert.equal(draft.characterCreationMode,'custom');
assert.equal(draft.characterResources.entries[0].amount,'250');
assert.equal(draft.characterResources.notes,'Keep hidden');
assert.equal(draft.characterCustomFields[0].value,'Protect the archive');
assert.equal(draft.characterOverviewNotes,'A reserved scholar');
const switched=vm.runInContext(`normalizeCreationDraft({...${JSON.stringify(draft)},characterCreationMode:'quick'}, {id:'blank'})`,draftContext);
assert.equal(switched.characterCreationMode,'quick');
assert.equal(switched.characterResources.entries[0].amount,'250','switching modes preserves resource details');
assert.equal(switched.characterCustomFields[0].value,'Protect the archive','switching modes preserves custom fields');

// Campaign candidate integration: resources are retained in profile, inventory/economy and narration.
const builderContext={
  clone:value=>value===undefined?undefined:structuredClone(value),normalizeCreationDraft:raw=>({...raw}),validateCreationDraft:()=>[],resolveVariantPreset:p=>p,
  cl:(n,min,max)=>Math.max(min,Math.min(max,n)),STARTING_BODY_OPTIONS:['Human'],STARTING_APTITUDE_OPTIONS:['Balanced'],STARTING_PROFESSION_OPTIONS:['Wanderer'],PERSONALITY_ARCHETYPES:['Adventurer'],
  getPresetCreationPool:()=>({namingConvention:'English'}),getCreationSchema:()=>({extras:[]}),normalizeCheat:()=>null,normalizeState:value=>value,
  registerAtlasPlace:()=>{},stableNameSlug:value=>String(value).toLowerCase().replace(/[^a-z0-9]+/g,'-'),formatClock:()=> 'Year 1',describeCheat:()=>'',
  localStorage:{getItem:()=>null,setItem:()=>{}}
};
vm.createContext(builderContext);
vm.runInContext(fs.readFileSync(path.join(root,'engine/world-composition.js'),'utf8'),builderContext);
vm.runInContext(fs.readFileSync(path.join(root,'engine/character-system.js'),'utf8'),builderContext);
vm.runInContext(fs.readFileSync(path.join(root,'engine/world-modifier-library.js'),'utf8'),builderContext);
vm.runInContext(fs.readFileSync(path.join(root,'engine/campaign-creation.js'),'utf8')+'\nglobalThis.__build=buildCampaignCandidateFromDraft;',builderContext);
const preset={id:'blank',name:'Test World',genre:'Custom',defaultRules:'',origins:[{name:'Newcomer',resources:{gold:5}}],resources:[{id:'gold',start:2}],attributes:[],progression:{stages:['Novice']},calendar:{startYear:1}};
const candidate=builderContext.__build({name:'Mira',age:22,originName:'Newcomer',body:'Human',aptitude:'Balanced',profession:'Wanderer',characterCreationMode:'custom',characterResources:{entries:[
  {id:'coin',name:'Silver',category:'Currency',kind:'currency',amount:'250',unit:'silver',quantity:1},
  {id:'residence',name:'Small House',category:'Property',kind:'asset',ownership:'Owned',value:'500'},
  {id:'tool_kit',name:'Tool Kit',category:'Tool',kind:'possession',quantity:1},
  {id:'debt',name:'Guild Debt',category:'Obligation',kind:'obligation',amount:'40',unit:'gold'}
],notes:'Inherited debt'},characterCustomFields:[{id:'f1',name:'Oath',value:'Protect the archive',type:'text',group:'Lore'}],characterOverviewNotes:'A reserved scholar'},preset,'custom',[]);
assert.equal(candidate.freshState.char.characterProfile.creationMode,'custom');
assert.equal(candidate.freshState.char.characterProfile.resources.entries.length,4);
assert.equal(candidate.freshState.char.characterProfile.resources.notes,'Inherited debt');
assert.equal(candidate.freshState.char.res.currency_coin,250);
assert.ok(candidate.freshState.economy.assets.some(item=>item.name==='Small House'));
assert.ok(candidate.freshState.inventory.items.some(item=>item.name==='Tool Kit'));
assert.equal(candidate.freshState.char.characterProfile.customFields[0].value,'Protect the archive');
assert.equal(candidate.freshState.char.characterProfile.overviewNotes,'A reserved scholar');
assert.ok(candidate.beginPrompt.includes('Character overview notes: A reserved scholar'));
assert.ok(candidate.beginPrompt.includes('Silver (Currency; 250 silver)'));
assert.ok(candidate.beginPrompt.includes('Guild Debt (Obligation; 40 gold)'));
assert.ok(candidate.beginPrompt.includes('Oath: Protect the archive'));

const main=fs.readFileSync(path.join(root,'main.js'),'utf8');
const campaign=fs.readFileSync(path.join(root,'engine/campaign-creation.js'),'utf8');
const css=fs.readFileSync(path.join(root,'styles.css'),'utf8');
for(const token of ['4J · STARTING RESOURCES','4K · CHARACTER OVERVIEW','4L · CHARACTER CREATION MODE','Quick Creation','Guided Creation','Detailed Creation','Custom Creation','UWE_STARTING_RESOURCE_LIBRARY','characterSectionTab=id','characterCustomFields']) assert.ok(main.includes(token),`missing ${token}`);
for(const token of ['startingResourceEntries','freshState.inventory.items.push','freshState.economy.assets.push','Custom character fields','Starting resources']) assert.ok(campaign.includes(token),`campaign integration missing ${token}`);
for(const token of ['.uwe-character-mode-grid','.uwe-character-overview-grid','.uwe-character-mode-guidance','@media(max-width:560px)']) assert.ok(css.includes(token),`missing responsive style ${token}`);
console.log('PASS Phase 04J-04L resources, resource normalization, campaign persistence, overview navigation, four creation modes, custom fields and responsive QoL');
