import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const read=p=>fs.readFileSync(path.join(root,p),'utf8');

// Canonical character registries and normalization.
const engineContext={};vm.createContext(engineContext);
vm.runInContext(read('engine/character-system.js'),engineContext);
const api=vm.runInContext(`({UWE_CHARACTER_ARCHETYPE_LIBRARY,UWE_PROFESSION_LIBRARY,UWE_ARCHETYPE_CATEGORIES,UWE_PROFESSION_CATEGORIES,UWE_ARCHETYPE_ID_ALIASES,UWE_PROFESSION_ID_ALIASES,UWE_LEGACY_PERSONALITY_ARCHETYPE_MAP,UWE_LEGACY_ARCHETYPE_NAME_MAP,UWE_LEGACY_PROFESSION_NAME_MAP,UWE_BACKGROUND_PROFILE_FIELDS,normalizeUweCharacter})`,engineContext);
assert.ok(Object.keys(api.UWE_CHARACTER_ARCHETYPE_LIBRARY).length>=28);
assert.ok(Object.keys(api.UWE_PROFESSION_LIBRARY).length>=48);
for(const [id,item] of Object.entries(api.UWE_CHARACTER_ARCHETYPE_LIBRARY)){assert.equal(item.id,id);assert.ok(item.name&&item.description&&item.category);}
for(const [id,item] of Object.entries(api.UWE_PROFESSION_LIBRARY)){assert.equal(item.id,id);assert.ok(item.name&&item.description&&item.category);if(item.specializations)assert.ok(item.specializations.every(x=>typeof x==='string'&&x.length));}
for(const target of Object.values(api.UWE_LEGACY_PROFESSION_NAME_MAP))assert.ok(api.UWE_PROFESSION_LIBRARY[target],`legacy profession target missing: ${target}`);
assert.ok(api.UWE_PROFESSION_ID_ALIASES.merchant_sailor==='shipmaster');
assert.ok(api.UWE_CHARACTER_ARCHETYPE_LIBRARY.inquisitor&&api.UWE_CHARACTER_ARCHETYPE_LIBRARY.mentor&&api.UWE_CHARACTER_ARCHETYPE_LIBRARY.trickster&&api.UWE_CHARACTER_ARCHETYPE_LIBRARY.reluctant_hero);

// All legacy personality/archetype labels must have an explicit semantic destination.
const optionContext={};vm.createContext(optionContext);vm.runInContext(read('data/creation-options.js'),optionContext);
const legacyArchetypes=vm.runInContext('PERSONALITY_ARCHETYPES',optionContext);
assert.equal(legacyArchetypes.length,32);
for(const label of legacyArchetypes)assert.ok(api.UWE_LEGACY_PERSONALITY_ARCHETYPE_MAP[label],`unmapped legacy archetype: ${label}`);
for(const value of Object.values(api.UWE_LEGACY_PERSONALITY_ARCHETYPE_MAP))if(value.archetype)assert.ok(api.UWE_CHARACTER_ARCHETYPE_LIBRARY[value.archetype],`unknown archetype destination ${value.archetype}`);

// Profession label pools are inventoried without destructive edits.
const variantContext={};vm.createContext(variantContext);vm.runInContext(read('data/preset-variants.js'),variantContext);
const variants=vm.runInContext('VARIANTS',variantContext);
assert.equal(Object.values(variants).flat().length,88);
const variantLabels=[...new Set(Object.values(variants).flat().flatMap(v=>v.pool?.professions||[]).map(x=>x.trim().toLowerCase().replace(/\s+/g,' ')))];
assert.equal(variantLabels.length,170);
const presetLabels=[...new Set(Object.values(vm.runInContext('PRESET_CREATION_EXTRAS',optionContext)).flatMap(x=>x.professions||[]).map(x=>x.trim().toLowerCase().replace(/\s+/g,' ')))];
assert.equal(presetLabels.length,70);

// Background details survive normalization and campaign creation.
const profile=api.normalizeUweCharacter({
  archetypes:['Calculating Strategist','mentor'],
  professions:[{id:'merchant_sailor',status:'former'},{name:"Gunner's Mate",status:'current'}],
  background:{entries:['academy'],notes:'Legacy note',familyHistory:'Raised by an aunt',educationHistory:'Military academy',socialStanding:'Minor noble',previousOccupations:['Courier'],previousAffiliations:['Royal Navy'],achievements:['Mapped a passage'],failures:['Lost a vessel'],secrets:['Hidden identity'],enemies:['Former captain'],timeline:['Age 12: left home']}
});
assert.deepEqual(Array.from(profile.archetypes),['strategist','mentor']);
const semanticLegacy=api.normalizeUweCharacter({archetypes:['Exiled Heir','Idealistic Reformer','Wandering Artisan','Cynical Realist','Devoted Romantic','Vengeful Avenger']});
assert.deepEqual(Array.from(semanticLegacy.archetypes),['noble','leader','craftsman','wanderer']);
assert.ok(semanticLegacy.background.entries.includes('refugee'));
assert.ok(semanticLegacy.personality.traits.includes('idealistic'));
assert.ok(semanticLegacy.personality.traits.includes('cynical'));
assert.ok(semanticLegacy.motivations.includes('love'));
assert.ok(semanticLegacy.motivations.includes('revenge'));
const semanticAgain=api.normalizeUweCharacter(semanticLegacy);
assert.deepEqual(Array.from(semanticAgain.archetypes),Array.from(semanticLegacy.archetypes));
assert.deepEqual(Array.from(semanticAgain.personality.traits),Array.from(semanticLegacy.personality.traits));
assert.deepEqual(Array.from(semanticAgain.motivations),Array.from(semanticLegacy.motivations));
assert.equal(profile.professions[0].id,'shipmaster');
assert.equal(profile.professions[1].id,'gunner');
assert.equal(profile.background.familyHistory,'Raised by an aunt');
assert.deepEqual(Array.from(profile.background.previousOccupations),['Courier']);
assert.deepEqual(Array.from(profile.background.timeline),['Age 12: left home']);
assert.equal(api.UWE_BACKGROUND_PROFILE_FIELDS.length,10);

const migrationContext={};vm.createContext(migrationContext);vm.runInContext(read('engine/world-composition.js'),migrationContext);vm.runInContext(read('engine/character-system.js'),migrationContext);vm.runInContext(read('data/character-library-migration.js'),migrationContext);
const migration=vm.runInContext('({UWE_LEGACY_PROFESSION_MIGRATION,UWE_LEGACY_PROFESSION_MIGRATION_COUNTS})',migrationContext);
assert.deepEqual(JSON.parse(JSON.stringify(migration.UWE_LEGACY_PROFESSION_MIGRATION_COUNTS)),{keep_specialization:140,merge:29,reclassify:51,total:220});
assert.equal(Object.keys(migration.UWE_LEGACY_PROFESSION_MIGRATION).length,220);
for(const [label,item] of Object.entries(migration.UWE_LEGACY_PROFESSION_MIGRATION)){
  assert.ok(item.sources.length,`missing source provenance for ${label}`);
  if(item.disposition==='merge')assert.ok(api.UWE_PROFESSION_LIBRARY[item.canonicalId],`missing canonical merge target for ${label}`);
  if(item.disposition==='reclassify')assert.ok(['education_status','affiliation_status','social_position','rank_status','character_status','narrative_role','party_role','temporal_identity','gameplay_role'].includes(item.destination),`invalid reclassification destination for ${label}`);
  if(item.disposition==='keep_specialization'){
    assert.ok(api.UWE_PROFESSION_LIBRARY[item.canonicalId],`missing specialization family for ${label}: ${item.canonicalId}`);
    assert.equal(item.specialization,label,`specialization label mismatch for ${label}`);
  }
}
const migrationAwareContext={};vm.createContext(migrationAwareContext);vm.runInContext(read('engine/world-composition.js'),migrationAwareContext);vm.runInContext(read('engine/character-system.js'),migrationAwareContext);vm.runInContext(read('data/character-library-migration.js'),migrationAwareContext);
const migratedProfile=vm.runInContext(`normalizeUweCharacter({professions:[{name:'Outer Sect Disciple'},{name:'Academy Student'},{name:'Wayfarer'},{name:'Mercenary'}]})`,migrationAwareContext);
assert.deepEqual(Array.from(migratedProfile.professions).map(x=>x.name),['Wayfarer','Mercenary']);
assert.ok(migratedProfile.roleBuckets.affiliationStatuses.includes('Outer Sect Disciple'));
assert.ok(migratedProfile.roleBuckets.educationStatuses.includes('Academy Student'));
assert.equal(migratedProfile.legacyRoleHistory.length,2);
const migratedAgain=vm.runInContext('normalizeUweCharacter',migrationAwareContext)(migratedProfile);
assert.equal(migratedAgain.legacyRoleHistory.length,2);
assert.equal(migratedAgain.roleBuckets.educationStatuses.filter(x=>x==='Academy Student').length,1);
const migratedLibrary=vm.runInContext('UWE_PROFESSION_LIBRARY',migrationAwareContext);
for(const item of Object.values(migration.UWE_LEGACY_PROFESSION_MIGRATION).filter(x=>x.disposition==='keep_specialization'))assert.ok(migratedLibrary[item.canonicalId].specializations.includes(item.specialization),`specialization not materialized: ${item.label}`);
for(const item of Object.values(migration.UWE_LEGACY_PROFESSION_MIGRATION).filter(x=>x.disposition==='keep_specialization')) {
  const metadata=migratedLibrary[item.canonicalId].specializationMetadata?.[item.specialization];
  assert.ok(metadata,`specialization provenance metadata missing: ${item.label}`);
  assert.equal(metadata.legacyLabel,item.label);
  assert.ok(Array.isArray(metadata.foundationIds));
}
const alchemyGuidance=migratedLibrary.alchemist.specializationMetadata['Alchemy Apprentice'];
assert.ok(alchemyGuidance.foundationIds.includes('cultivation'),'cultivation-origin specialization is recommended for Cultivation');

const draftContext={clone:v=>structuredClone(v),cl:(n,min,max)=>Math.max(min,Math.min(max,n))};vm.createContext(draftContext);vm.runInContext(read('data/creation-draft.js'),draftContext);
const draft=vm.runInContext(`normalizeCreationDraft({characterBackgroundDetails:{familyHistory:'Family',educationHistory:'School',previousOccupations:'Courier\\nSailor',achievements:'A\\nB',timeline:'Age 10: moved'}},{id:'blank'})`,draftContext);
assert.equal(draft.characterBackgroundDetails.familyHistory,'Family');
assert.equal(draft.characterBackgroundDetails.previousOccupations,'Courier\nSailor');

const main=read('main.js');const builder=read('engine/campaign-creation.js');const world=read('engine/world-composition.js');
const guidanceStart=main.indexOf('    function foundationIdForWorld(');
const guidanceEnd=main.indexOf('    function selectWorldFoundation(',guidanceStart);
assert.ok(guidanceStart>=0&&guidanceEnd>guidanceStart,'foundation-aware specialization helpers are locatable');
const guidanceContext={
  app:{state:{worldConfig:{}}},
  UWE_WORLD_FOUNDATIONS:{cultivation:{id:'cultivation',name:'Cultivation'},scifi:{id:'scifi',name:'Sci-Fi'}},
  UWE_PROFESSION_LIBRARY:migratedLibrary,
  getWorld:state=>state.worldConfig,
  basePresetIdOf:()=> 'blank'
};
vm.createContext(guidanceContext);
vm.runInContext(main.slice(guidanceStart,guidanceEnd),guidanceContext);
const recommended=vm.runInContext("getProfessionSpecializationGuidance('alchemist','Alchemy Apprentice',{worldFoundationId:'cultivation'})",guidanceContext);
assert.equal(recommended.status,'Recommended here');
const crossWorld=vm.runInContext("getProfessionSpecializationGuidance('alchemist','Alchemy Apprentice',{worldFoundationId:'scifi'})",guidanceContext);
assert.equal(crossWorld.status,'Cross-world option');
assert.ok(crossWorld.message.includes('Cultivation'));
assert.ok(main.includes('UWE_BACKGROUND_PROFILE_FIELDS.map'));assert.ok(main.includes('data/character-library-migration.js'));
assert.ok(main.includes('Detailed personal history · Optional'));
assert.ok(main.includes('item.specializations.join'));
assert.ok(main.includes('function getProfessionSpecializationGuidance('));
assert.ok(main.includes('Recommended here')&&main.includes('Cross-world option'));
assert.ok(main.includes('uwe-specialization-guidance'));
assert.ok(builder.includes('previousOccupations:String(draft.characterBackgroundDetails?.previousOccupations||\'\').split'));
assert.ok(builder.includes('Structured history: ${Object.entries(draft.characterBackgroundDetails||{})'));
assert.ok(world.includes('let UWE_CHARACTER_ARCHETYPES ='));
assert.ok(read('engine/character-system.js').includes('UWE_CHARACTER_ARCHETYPES = Object.fromEntries(Object.entries(UWE_CHARACTER_ARCHETYPE_LIBRARY)'));
const profileEditor=read('app/character-profile-editor.js');
assert.ok(profileEditor.includes("key:'backgroundHistory'"),'post-launch profile editor exposes structured background history');
for(const key of ['educationStatuses','affiliationStatuses','socialPositions','rankStatuses','characterStatuses','narrativeRoles','partyRoles','temporalIdentities','gameplayRoles']){
  assert.ok(profileEditor.includes('key:`role_${key}`'),`profile editor missing dedicated role field pattern for ${key}`);
  assert.ok(profileEditor.includes(key),`profile editor missing role bucket ${key}`);
}
assert.ok(profileEditor.includes('profile.background[key]'),'structured background history is written back');
assert.ok(profileEditor.includes('profile.roleBuckets[key]'),'role buckets are written back independently');
assert.ok(!profileEditor.includes("key:'roleHistory'"),'packed role-history editor has been replaced by dedicated fields');
assert.ok(main.includes('function getCanonicalArchetypeOptions(schema = {})'));
assert.ok(main.includes('const archetypeList = getCanonicalArchetypeOptions(schema)'));
assert.ok(main.includes('const archetypeOptions = getCanonicalArchetypeOptions(schema)'));
assert.ok(!main.includes("...PERSONALITY_ARCHETYPES])"),'legacy mixed archetype labels are no longer appended to the active archetype picker');
console.log(`PASS Phase E migration: ${Object.keys(api.UWE_CHARACTER_ARCHETYPE_LIBRARY).length} archetypes, ${Object.keys(api.UWE_PROFESSION_LIBRARY).length} professions, 140 specializations migrated, 51 role labels reclassified, ${legacyArchetypes.length} legacy archetype mappings, ${presetLabels.length} preset labels, ${variantLabels.length} variant labels, ${api.UWE_BACKGROUND_PROFILE_FIELDS.length} structured background fields`);
