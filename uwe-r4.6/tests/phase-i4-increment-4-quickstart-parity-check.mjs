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
  getCreationSchema:()=>({extras:[]}), Date,Math,JSON,Set,Map,Array,Object,String,Number,Boolean,Error,console
};
vm.createContext(context);
for(const file of ['engine/character-system.js','data/creation-draft.js']) vm.runInContext(fs.readFileSync(path.join(root,file),'utf8'),context,{filename:file});
const preset={id:'blank',name:'I4 Quick Start parity',genre:'Custom',origins:[{name:'Newcomer'}],calendar:{startYear:1},progression:{stages:[{id:'start',name:'Novice'}]}};
const source={
  worldFoundationId:'custom',name:'Existing Name',age:29,gender:'Woman',species:'Elf',lineage:'Moon-born',nationality:'Northreach',civilization:'Asterion',birthplace:'Silverhaven',residence:'Old Quarter',socialStatus:'Minor nobility',legalIdentity:'Registered citizen',
  appearance:'Tall, silver-eyed',characterAppearance:{description:'Tall, silver-eyed',hair:'White',eyes:'Silver',marks:'A crescent scar'},
  characterBackgroundDetails:{familyHistory:'House of navigators',educationHistory:'North Academy',achievements:'Mapped the coast',secrets:'Owes a hidden debt'},
  characterSocialProfile:{standing:'Minor nobility',class:'Gentry',title:'Heir',inheritance:'A small estate',legalStatus:'Recognized',positions:['Harbour Council'],notes:'Known locally'},
  characterEducationRecords:[{id:'edu-1',name:'North Academy',institution:'North Academy',field:'Navigation',mentor:'Ilyra',status:'Completed'}],
  characterServiceRecords:[{id:'svc-1',name:'Harbour Watch',organization:'Harbour Watch',role:'Investigator',rank:'Senior',status:'Former'}],
  backgroundEntries:['custom_cartographer'],backgroundNotes:'Raised among navigators.',upbringing:'academy',upbringingDetails:'Educated at North Academy.',
  characterRelationships:[{id:'rel-1',name:'Ilyra',type:'Mentor'}],characterAffiliations:[{id:'aff-1',name:'Harbour Council',type:'Civic'}],
  characterCustomFields:[{id:'cf-1',name:'Oath',value:'Never abandon a crew.'}],
  customCharacterCatalogues:{backgrounds:{custom_cartographer:{id:'custom_cartographer',name:'Cartographer',category:'Custom',description:'A mapmaker.'}}},
  characterPersonality:{traits:['observant','loyal'],dimensions:{trust:'Cautious'}}
};
const quick=vm.runInContext(`prepareUweQuickStartDraft(${JSON.stringify(source)},${JSON.stringify(preset)},{name:'Mira',age:24,gender:'Woman',foundationId:'custom'})`,context);
assert.equal(quick.name,'Mira','explicit Quick Start identity inputs remain authoritative');
assert.equal(quick.age,24);
assert.equal(quick.species,'Elf');
assert.equal(quick.lineage,'Moon-born');
assert.equal(quick.nationality,'Northreach');
assert.equal(quick.characterAppearance.hair,'White');
assert.equal(quick.characterBackgroundDetails.familyHistory,'House of navigators');
assert.equal(quick.characterSocialProfile.positions[0],'Harbour Council');
assert.equal(quick.characterEducationRecords[0].field,'Navigation');
assert.equal(quick.characterServiceRecords[0].rank,'Senior');
assert.deepEqual(Array.from(quick.backgroundEntries),['custom_cartographer']);
assert.equal(quick.upbringing,'academy');
assert.equal(quick.characterRelationships[0].name,'Ilyra');
assert.equal(quick.characterAffiliations[0].name,'Harbour Council');
assert.equal(quick.characterCustomFields[0].value,'Never abandon a crew.');
assert.equal(quick.customCharacterCatalogues.backgrounds.custom_cartographer.name,'Cartographer');
assert.deepEqual(Array.from(quick.characterPersonality.traits),['observant','loyal']);
assert.equal(quick.quickStartGenerated,true);
assert.equal(quick.characterCreationMode,'quick');

// Blank Quick Start still receives the normal generated defaults.
const blank=vm.runInContext(`prepareUweQuickStartDraft({worldFoundationId:'custom'},${JSON.stringify(preset)},{name:'New',age:18,gender:'Unspecified',foundationId:'custom'})`,context);
assert.ok(blank.backgroundEntries.length>0);
assert.ok(blank.characterArchetypes.length>0);
assert.ok(blank.characterSkills.length>0);

// The envelope/checkpoint contract carries the same canonical identity fields
// across mode changes and JSON persistence boundaries.
const lifecycle=vm.runInContext(`(()=>{
 const payload=${JSON.stringify(quick)};
 let envelope=createCreationDraftEnvelope(payload,{mode:'quick_start',activeStage:'identity',draftId:'i4-increment-4'});
 const checkpoint=createCreationDraftCheckpoint(envelope,'Identity/background parity');
 const serialized=JSON.stringify(checkpoint.envelope);
 const reloaded=JSON.parse(serialized);
 const edited=reviseCreationDraftEnvelope(reloaded,{mode:'custom',payload:{...reloaded.payload,characterEducationRecords:[],characterServiceRecords:[],backgroundEntries:[]}});
 const restored=restoreCreationDraftCheckpoint(edited,checkpoint.checkpoint.checkpointId);
 return {restored,edited};
})()`,context);
assert.equal(lifecycle.edited.mode,'custom');
assert.equal(lifecycle.restored.mode,'quick_start');
assert.equal(lifecycle.restored.payload.characterEducationRecords[0].field,'Navigation');
assert.equal(lifecycle.restored.payload.characterServiceRecords[0].rank,'Senior');
assert.deepEqual(Array.from(lifecycle.restored.payload.backgroundEntries),['custom_cartographer']);

console.log('PASS I4 Increment 4: Quick Start preserves explicit identity/background data; blank Quick Start defaults and serialized checkpoint restoration remain valid.');
