import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
const main=fs.readFileSync(new URL('../main.js',import.meta.url),'utf8');
const character=fs.readFileSync(new URL('../engine/character-system.js',import.meta.url),'utf8');
const profileEditor=fs.readFileSync(new URL('../app/character-profile-editor.js',import.meta.url),'utf8');
const npcEditor=fs.readFileSync(new URL('../app/npc-social-editor.js',import.meta.url),'utf8');
const dialogs=fs.readFileSync(new URL('../ui/dialogs.js',import.meta.url),'utf8');
for (const [label,source,needles] of [
 ['compact companion profile',main,['Short background','Appearance','Motivation','Key abilities / skills','Party role','Starting equipment','Recruitment circumstances']],
 ['expanded second protagonist',main,['Secondary archetype','Upbringing','Personal goals','Starting progression / rank']],
 ['shared identity controls',main,['makeGenderSelect','makeSpeciesSelect','speciesDetailsCard(draft.species)','makeGenderSelect(companion.identity.gender','makeSpeciesSelect(player2.identity.species']],
 ['relationship schema',character,['targetCharacterId:boundedText','trustLevel:Math.max','disposition:boundedText','description:boundedText']],
 ['post-launch dropdowns',profileEditor,['options:[...new Set','Object.values(UWE_SPECIES_LIBRARY)']],
 ['NPC dropdowns',npcEditor,["key==='gender'","key==='species'","profile.identity.species=nextDossier.species"]],
 ['select-capable dialogs',dialogs,['Array.isArray(f.options)','optionDescriptions','el.addEventListener(\'change\',refresh)']]
]) for (const needle of needles) assert.ok(source.includes(needle),`${label}: missing ${needle}`);
assert.ok(!/Gender',h\('input'/.test(main),'No free-text gender field should remain in character creation');
assert.ok(!/Species',h\('input'/.test(main),'No free-text species field should remain in character creation');
// Regression: identity dropdown helpers must be module-scoped because both
// Creation Studio and the legacy wizard/Quick Start renderers call them.
for (const helper of ['function getSystemGenderOptions(', 'function makeGenderSelect(', 'function makeSpeciesSelect(', 'function speciesDetailsCard(']) {
  assert.ok(main.indexOf(helper) >= 0, `Missing shared identity helper: ${helper}`);
}
assert.ok(main.indexOf('function makeGenderSelect(') < main.indexOf('function renderCharacterArchitectureControls('));
assert.ok(main.indexOf('function makeGenderSelect(') < main.indexOf('function renderWizard('));
assert.ok(!main.includes('const makeGenderSelect='), 'Gender dropdown helper must not be renderer-local');
assert.ok(main.includes('const systemGenderOptions = getSystemGenderOptions(app.state);'));
assert.ok(main.includes('const genderOptions=getSystemGenderOptions(S);'), 'Quick Start must use the same world-aware gender options');
const context={};vm.createContext(context);vm.runInContext(character,context);
const normalized=vm.runInContext(`normalizeUweCharacter({id:'c1',control:'ai',identity:{name:'Ari'},partyRole:'Scout',recruitmentCircumstances:'Rescued from a caravan attack.',relationships:[{id:'r1',targetCharacterId:'character:protagonist',name:'Main Protagonist',type:'Mentor',disposition:'Trusting',trustLevel:72,description:'Saved Ari during an expedition.'}]},{id:'c1',control:'ai'})`,context);
assert.equal(normalized.partyRole,'Scout');
assert.equal(normalized.recruitmentCircumstances,'Rescued from a caravan attack.');
assert.equal(normalized.relationships[0].targetCharacterId,'character:protagonist');
assert.equal(normalized.relationships[0].trustLevel,72);
assert.equal(normalized.relationships[0].description,'Saved Ari during an expedition.');
const campaign=fs.readFileSync(new URL('../engine/campaign-creation.js',import.meta.url),'utf8');
assert.ok(campaign.includes('party role:'));
assert.ok(campaign.includes('recruitment:'));
assert.ok(campaign.includes('relationships: ${(c.relationships||[])'));
assert.ok(main.includes("stageScope === 'relationships'"));
assert.ok(main.includes("wrapCreationSection('starting-relationships','Starting Relationships'"));
assert.ok(!main.includes('relationshipEditor(companion'));
assert.ok(!main.includes('relationshipEditor(player2'));
console.log('Phase 4.5 compact party profile, unified relationship workspace and identity dropdown checks passed.');

// Execute the shared helper definitions with a minimal DOM-builder stub. This
// catches unresolved names inside the helpers, not just missing source strings.
const helperStart = main.indexOf('    function getWorld(S) {');
const helperEnd = main.indexOf('    // Resolve canonical foundations', helperStart);
assert.ok(helperStart >= 0 && helperEnd > helperStart, 'Shared identity helper block is locatable');
const helperContext = {
  PRESETS: { blank: {} },
  app: { state: { worldConfig: { genderOptions: ['Woman', 'Man', 'Non-binary'] } } },
  UWE_SPECIES_LIBRARY: {
    human: { id: 'human', name: 'Human', description: 'A baseline humanoid species.', category: 'Humanoid' }
  },
  h: (tag, attrs, ...children) => ({ tag, attrs: attrs || {}, children, value: undefined })
};
vm.createContext(helperContext);
vm.runInContext(main.slice(helperStart, helperEnd), helperContext);
assert.deepEqual(Array.from(vm.runInContext('getSystemGenderOptions(app.state)', helperContext)), ['Woman', 'Man', 'Non-binary', 'Unspecified', 'Other', 'Prefer not to say']);
helperContext.app.state.worldConfig = {};
assert.deepEqual(Array.from(vm.runInContext('getSystemGenderOptions(app.state)', helperContext)), ['Unspecified', 'Woman', 'Man', 'Non-binary', 'Other', 'Prefer not to say']);
helperContext.app.state.worldConfig = { genderOptions: ['Woman', 'Man', 'Non-binary'] };
const customGender = vm.runInContext("makeGenderSelect('Agender', value => { app.state.selectedGender = value; })", helperContext);
assert.equal(customGender.value, 'Agender');
customGender.attrs.onchange({ target: { value: 'Woman' } });
assert.equal(helperContext.app.state.selectedGender, 'Woman');
const species = vm.runInContext("makeSpeciesSelect('human', value => { app.state.selectedSpecies = value; })", helperContext);
assert.equal(species.value, 'human');
species.attrs.onchange({ target: { value: 'human' } });
assert.equal(helperContext.app.state.selectedSpecies, 'human');
const speciesCard = vm.runInContext("speciesDetailsCard('human')", helperContext);
assert.ok(speciesCard.children.some(child => child && child.children?.includes('A baseline humanoid species.')));
