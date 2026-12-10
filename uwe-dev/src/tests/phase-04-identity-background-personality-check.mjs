import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const engine=fs.readFileSync(path.join(root,'engine/character-system.js'),'utf8');
const context={};vm.createContext(context);vm.runInContext(engine,context);
const api=vm.runInContext(`({UWE_SPECIES_LIBRARY,UWE_BACKGROUND_LIBRARY,UWE_UPBRINGING_LIBRARY,UWE_PERSONALITY_TRAIT_LIBRARY,UWE_MOTIVATION_LIBRARY,UWE_PERSONALITY_DIMENSIONS,normalizeUweCharacter})`,context);
for(const registry of [api.UWE_SPECIES_LIBRARY,api.UWE_BACKGROUND_LIBRARY,api.UWE_UPBRINGING_LIBRARY,api.UWE_PERSONALITY_TRAIT_LIBRARY,api.UWE_MOTIVATION_LIBRARY]){
  assert.ok(Object.keys(registry).length>=10);
  const ids=new Set();for(const item of Object.values(registry)){assert.ok(item.id&&item.name&&item.category);assert.equal(ids.has(item.id),false);ids.add(item.id);}
}
assert.ok(Object.keys(api.UWE_PERSONALITY_DIMENSIONS).length>=5);
const profile=api.normalizeUweCharacter({identity:{name:'Mira',species:'elf',lineage:'Moon clan',civilization:'Aster Court',residence:'North Quarter',socialStatus:'Minor noble'},background:{origin:'Wanderer',entries:['academy','refugee'],notes:'Escaped a siege.'},upbringing:'temple',upbringingDetails:'Raised by archivists.',personality:{dimensions:{trust:'Slow to trust'},traits:['observant','loyal'],fears:['losing family'],beliefs:['Promises matter']},motivations:['knowledge','protect'],customCatalogues:{backgrounds:{custom_orbit:{id:'custom_orbit',name:'Orbital exile',category:'custom',description:'Custom origin'}}}});
assert.equal(profile.identity.species,'elf');assert.equal(profile.identity.lineage,'Moon clan');assert.equal(profile.identity.civilization,'Aster Court');
assert.deepEqual(Array.from(profile.background.entries),['academy','refugee']);assert.equal(profile.background.notes,'Escaped a siege.');
assert.equal(profile.upbringing,'temple');assert.equal(profile.upbringingDetails,'Raised by archivists.');
assert.deepEqual(Array.from(profile.personality.traits),['observant','loyal']);assert.equal(profile.personality.dimensions.trust,'Slow to trust');
assert.deepEqual(Array.from(profile.motivations),['knowledge','protect']);assert.equal(profile.customCatalogues.backgrounds.custom_orbit.name,'Orbital exile');
const draftContext={clone:v=>structuredClone(v),cl:(v,min,max)=>Math.max(min,Math.min(max,v))};vm.createContext(draftContext);vm.runInContext(fs.readFileSync(path.join(root,'data/creation-draft.js'),'utf8'),draftContext);
const draft=vm.runInContext(`normalizeCreationDraft({species:'elf',lineage:'Moon clan',backgroundEntries:['academy','academy','refugee'],backgroundNotes:'Notes',upbringing:'temple',upbringingDetails:'Raised by archivists.',characterPersonality:{dimensions:{trust:'Slow to trust'},traits:['observant','observant'],fears:['losing family']},characterMotivations:['knowledge','protect','knowledge'],customCharacterCatalogues:{backgrounds:{custom_orbit:{id:'custom_orbit',name:'Orbital exile',description:'Custom origin'}}}},{id:'blank'})`,draftContext);
assert.deepEqual(Array.from(draft.backgroundEntries),['academy','refugee']);assert.deepEqual(Array.from(draft.characterPersonality.traits),['observant']);assert.deepEqual(Array.from(draft.characterMotivations),['knowledge','protect']);assert.equal(draft.species,'elf');assert.equal(draft.customCharacterCatalogues.backgrounds.custom_orbit.name,'Orbital exile');
const main=fs.readFileSync(path.join(root,'main.js'),'utf8');
for(const section of ['4D · IDENTITY, SPECIES & LINEAGE','4E · BACKGROUND & UPBRINGING','4F · PERSONALITY & MOTIVATIONS'])assert.ok(main.includes(section),`missing ${section}`);
assert.ok(main.includes('renderMultiCatalogue'),'shared system-wide catalogue QoL renderer exists');
for(const control of ['makeSpeciesSelect','speciesDetailsCard','upbringingSearch'])assert.ok(main.includes(control),`missing ${control}`);for(const key of ["'background','Backgrounds'","'personalityTrait','Personality traits'","'motivation','Motivations'"])assert.ok(main.includes(key),`missing catalogue ${key}`);
assert.ok(main.includes('All categories')&&main.includes('Sort: Category')&&main.includes('Selected (${selected.length})'));
const builder=fs.readFileSync(path.join(root,'engine/campaign-creation.js'),'utf8');
for(const field of ['customCatalogues:clone(draft.customCharacterCatalogues||{})','civilization:draft.civilization','backgroundEntries','upbringingDetails','characterPersonality?.dimensions','characterPersonality?.traits','characterMotivations'])assert.ok(builder.includes(field),`campaign builder missing ${field}`);
assert.ok(builder.includes('const backgroundPrompt =')&&builder.includes('${backgroundPrompt}'));
const css=fs.readFileSync(path.join(root,'styles.css'),'utf8');assert.ok(css.includes('Phase 04D-04F')&&css.includes('@media(max-width:560px)'));
console.log('PASS Phase 04D-04F identity/species/lineage, background/upbringing, personality/motivations, catalogue QoL, draft normalization, campaign persistence and narration context');
