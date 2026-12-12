import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const read=file=>fs.readFileSync(path.join(root,file),'utf8');

// Structured identity schema and legacy role migration.
const engine={};vm.createContext(engine);
vm.runInContext(read('engine/world-composition.js'),engine);
vm.runInContext(read('engine/character-system.js'),engine);
vm.runInContext(read('data/character-library-migration.js'),engine);
vm.runInContext(read('engine/background-consequences.js'),engine);
const migrated=vm.runInContext(`normalizeUweCharacter({roleBuckets:{educationStatuses:['Academy Student'],affiliationStatuses:['Outer Sect Disciple'],socialPositions:['Minor Noble'],rankStatuses:['Captain'],characterStatuses:['Experimental Subject'],narrativeRoles:['Reluctant Hero'],partyRoles:['Vanguard'],temporalIdentities:['Temporal Duplicate'],gameplayRoles:['Crafter']}})`,engine);
assert.equal(migrated.educationRecords[0].level,'Academy Student');
assert.ok(migrated.affiliations.some(x=>x.name==='Outer Sect Disciple'));
assert.ok(migrated.socialProfile.positions.includes('Minor Noble'));
assert.ok(migrated.serviceRecords.some(x=>x.role==='Captain'));
assert.ok(migrated.characterStatuses.includes('Experimental Subject'));
assert.ok(migrated.narrativeRoles.includes('Reluctant Hero'));
assert.equal(migrated.partyRole,'Vanguard');
assert.ok(migrated.temporalIdentity.entries.includes('Temporal Duplicate'));
assert.ok(migrated.gameplayRoles.includes('Crafter'));
const migratedAgain=vm.runInContext(`normalizeUweCharacter(${JSON.stringify(migrated)})`,engine);
assert.equal(migratedAgain.educationRecords.length,migrated.educationRecords.length);
assert.equal(migratedAgain.affiliations.length,migrated.affiliations.length);
assert.deepEqual(Array.from(migratedAgain.socialProfile.positions),Array.from(migrated.socialProfile.positions));

// Deterministic consequences are proposals and avoid duplicate existing connections.
const consequences=vm.runInContext(`buildUweBackgroundConsequenceProposals({background:{entries:['noble_house','academy','military_service'],previousAffiliations:['Royal Navy'],enemies:['Captain Voss']},relationships:[{name:'Former instructor'}],affiliations:[],resources:{entries:[]}})`,engine);
assert.ok(consequences.some(x=>x.type==='contact'));
assert.ok(consequences.some(x=>x.type==='obligation'));
assert.ok(consequences.some(x=>x.type==='asset'));
assert.ok(consequences.some(x=>x.type==='affiliation'));
assert.ok(consequences.some(x=>x.type==='rivalry'));
assert.ok(consequences.every(x=>x.selected===false));
assert.ok(!consequences.some(x=>x.title==='Former instructor'));

// Draft retains full party character records and structured protagonist identity fields.
const draftContext={clone:value=>JSON.parse(JSON.stringify(value)),cl:(n,min,max)=>Math.max(min,Math.min(max,Number(n)||0)),normalizeUweCharacter:engine.normalizeUweCharacter};
vm.createContext(draftContext);
vm.runInContext(read('data/creation-draft.js'),draftContext);
const draft=vm.runInContext(`normalizeCreationDraft({characterSocialProfile:{standing:'Minor nobility',title:'Baron'},characterEducationRecords:[{id:'edu1',name:'Royal Academy',level:'Graduate'}],characterServiceRecords:[{id:'svc1',name:'Royal Guard',role:'Captain'}],characterStatuses:['Cursed'],characterNarrativeRoles:['Heir'],characterPartyRoles:['Leader'],characterTemporalIdentity:{kind:'Time displaced',entries:['Future self']},characterGameplayRoles:['Crafter'],companions:[{id:'c1',identity:{name:'Companion'},background:{notes:'Past',familyHistory:'A family'},relationships:[{id:'r1',name:'Friend'}],affiliations:[{id:'a1',name:'Guild'}],resources:{entries:[{id:'x',name:'Sword'}]},educationRecords:[{id:'e1',name:'Temple'}]}],additionalPlayerCharacters:[{id:'p2',identity:{name:'Second'},serviceRecords:[{id:'s1',name:'Army'}],affiliations:[{id:'a2',name:'Order'}]}]},{id:'blank'})`,draftContext);
assert.equal(draft.characterSocialProfile.title,'Baron');
assert.equal(draft.characterEducationRecords[0].name,'Royal Academy');
assert.equal(draft.characterServiceRecords[0].role,'Captain');
assert.ok(draft.characterTemporalIdentity.entries.includes('Future self'));
assert.equal(draft.companions[0].relationships[0].name,'Friend');
assert.equal(draft.companions[0].affiliations[0].name,'Guild');
assert.equal(draft.companions[0].educationRecords[0].name,'Temple');
assert.equal(draft.additionalPlayerCharacters[0].serviceRecords[0].name,'Army');
assert.equal(draft.additionalPlayerCharacters[0].affiliations[0].name,'Order');

// AI generation returns a detached proposal; selected fields/consequences are the only applied changes.
const toolContext={
  h:(tag,attrs,...children)=>({tag,attrs,children,append(...items){this.children.push(...items);}}),
  app:{getEffectiveModel:()=>true,callTextModel:async(_type,system)=>({text:system.includes('exactly one field')?JSON.stringify({value:'A regenerated field.'}):JSON.stringify({backgroundNotes:'A careful past.',familyHistory:'Raised by an aunt.',educationHistory:'Trained at a city academy.',socialStanding:'Working class.',previousOccupations:['Courier'],previousAffiliations:['Harbor Guild'],achievements:['Mapped a route'],failures:['Lost a cargo'],secrets:['Knows a hidden passage'],enemies:['Former employer'],timeline:['Age 12: moved'],contacts:['Old cartographer'],obligations:['Unpaid academy fee'],assets:['Travel journal'],affiliations:['Harbor Guild']})})},
  getWorld:()=>({name:'Test World',genre:'Fantasy',description:'A test setting'}),
  normalizeUweCharacter:engine.normalizeUweCharacter,
  buildUweBackgroundConsequenceProposals:engine.buildUweBackgroundConsequenceProposals,
  UWE_BACKGROUND_CONSEQUENCE_RULES:engine.UWE_BACKGROUND_CONSEQUENCE_RULES
};
vm.createContext(toolContext);
vm.runInContext(read('app/background-tools.js'),toolContext);
const proposal=await vm.runInContext(`requestUweBackgroundProposal({identity:{name:'Ari'},background:{entries:[]},relationships:[],affiliations:[],resources:{entries:[]}})`,toolContext);
assert.equal(proposal.source,'ai');
assert.equal(proposal.fields.familyHistory,'Raised by an aunt.');
assert.ok(proposal.consequences.some(x=>x.type==='contact'));
assert.ok(proposal.consequences.some(x=>x.type==='obligation'));
const regenerated=await vm.runInContext(`requestUweBackgroundFieldProposal({identity:{name:'Ari'}},'familyHistory','Old value')`,toolContext);
assert.equal(regenerated,'A regenerated field.');
const editorTree=vm.runInContext(`renderUweStructuredIdentityEditor({identity:{name:'Ari'}})`,toolContext);
assert.equal(editorTree.tag,'details');
proposal.lockedFields.familyHistory=true;
const proposalTree=vm.runInContext(`renderUweBackgroundProposalPanel(${JSON.stringify(proposal)},()=>{},()=>{},async()=> 'replacement')`,toolContext);
const collect=(node,out=[])=>{if(!node||typeof node!=='object')return out;out.push(node);for(const child of node.children||[])if(Array.isArray(child))child.forEach(x=>collect(x,out));else collect(child,out);return out;};
assert.ok(collect(proposalTree).some(node=>node.tag==='button'&&node.attrs?.disabled===true),'locked proposal fields must disable regeneration');
const selected=structuredClone(proposal);
selected.selectedFields.familyHistory=true;
selected.selectedFields.socialStanding=true;
selected.selectedFields.previousOccupations=true;
selected.consequences.find(x=>x.type==='contact').selected=true;
selected.consequences.find(x=>x.type==='obligation').selected=true;
selected.consequences.find(x=>x.type==='asset').selected=true;
selected.consequences.find(x=>x.type==='affiliation').selected=true;
const applied=vm.runInContext(`applyUweBackgroundProposalToProfile(${JSON.stringify({identity:{name:'Ari'},background:{entries:[],notes:'Existing'},relationships:[],affiliations:[],resources:{entries:[]}})},${JSON.stringify(selected)})`,toolContext);
assert.equal(applied.background.familyHistory,'Raised by an aunt.');
assert.equal(applied.socialProfile.standing,'Working class.');
assert.equal(applied.identity.socialStatus,'Working class.');
assert.deepEqual(Array.from(applied.background.previousOccupations),['Courier']);
assert.equal(applied.background.educationHistory,'','unselected fields must not be applied');
assert.equal(applied.relationships.length,1);
assert.equal(applied.resources.entries.length,2);
assert.equal(applied.affiliations.length,1);

// UI and campaign wiring checks.
const main=read('main.js');
const profileEditor=read('app/character-profile-editor.js');
const builder=read('engine/campaign-creation.js');
assert.ok(main.includes('renderUweStructuredIdentityEditor'));
assert.ok(main.includes('Preview background consequences'));
assert.ok(main.includes('Generate AI background'));
assert.ok(profileEditor.includes('backgroundAI'));
assert.ok(profileEditor.includes('requestUweBackgroundProposal'));
assert.ok(profileEditor.includes('educationRecords'));
assert.ok(!profileEditor.includes("key:'relationships'"), 'profile editor delegates relationship changes to the single canonical Relationship Network');
assert.ok(read('app/npc-social-editor.js').includes('rgsCreateRelationship(S'));
assert.ok(read('app/npc-social-editor.js').includes('S.party?.companions'));
assert.ok(read('app/npc-social-editor.js').includes('S.party?.playerControlled'));
assert.ok(profileEditor.includes('reviewUweBackgroundProposal'));
assert.ok(read('app/background-tools.js').includes('Regenerate field'));
assert.ok(read('app/background-tools.js').includes('lockedFields'));
assert.ok(read('app/background-tools.js').includes('disabled:locked'));
assert.ok(builder.includes('educationRecords:clone(draft.characterEducationRecords||[])'));
assert.ok(builder.includes('Structured social profile:'));
console.log('PASS Phase E completion: typed identity records, migration destinations, review-first consequences, AI proposal validation/acceptance, party draft parity and campaign integration.');
