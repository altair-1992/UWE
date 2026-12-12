import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const main = fs.readFileSync(path.join(root, 'main.js'), 'utf8');
const draftSource = fs.readFileSync(path.join(root, 'data/creation-draft.js'), 'utf8');
const schemaSource = fs.readFileSync(path.join(root, 'engine/relationship-schema.js'), 'utf8');
const genealogySource = fs.readFileSync(path.join(root, 'engine/genealogy-engine.js'), 'utf8');

assert.match(main, /stageScope === 'relationships'/, 'one dedicated relationship stage renderer exists');
assert.match(main, /wrapCreationSection\('starting-relationships','Starting Relationships'/, 'Starting Situation exposes the unified relationship section');
assert.match(main, /partyProfiles\.map\(profile =>[\s\S]*?relationshipEditor\(profile/, 'one shared editor is used for every party profile');
assert.doesNotMatch(main, /relationshipEditor\(primaryCharacter/, 'protagonist profile has no separate relationship editor');
assert.doesNotMatch(main, /relationshipEditor\(player2/, 'additional player profile has no separate relationship editor');
assert.doesNotMatch(main, /relationshipEditor\(companion/, 'companion cards have no separate relationship editor');
assert.doesNotMatch(main, /\['relationships','Relationships',relationshipsPanel\]/, 'free-text relationship editor is not exposed as a character-profile tab');
assert.match(main, /'Master','Disciple','Lord','Vassal','Guardian','Ward'/, 'relationship editor exposes hierarchical and social roles');
assert.match(main, /Family & lineage[\s\S]*Marriage & partnership[\s\S]*Friendship & social[\s\S]*Guidance & hierarchy/, 'relationship choices are grouped by meaning');
assert.match(main, /Your role:[\s\S]*getUwePartyRelationshipInverseType/, 'editor previews the reciprocal role before saving');
assert.match(main, /draft\.pendingPartyRelationship=\{sourceCharacterId:character\.id,targetCharacterId:'',type:'Friend'\}/, 'Link Party Member opens an explicit target-selection composer');
assert.match(main, /Choose a party member/, 'relationship composer requires an explicit target choice');
assert.match(main, /available\.find\(member=>member\.id===pendingLink\.targetCharacterId\)/, 'confirmation resolves only the user-selected target');
assert.doesNotMatch(main, /const target=available\[0\]/, 'relationship creation never silently chooses the first party member');
assert.match(main, /No other active party members are available/, 'empty party state explains why linking is unavailable');
assert.match(main, /createUwePartyRelationship\(partyProfiles,character\.id,target\.id/, 'confirmed link creates a complete target-linked record');
assert.doesNotMatch(main, /character\.relationships\.push\(\{id:`party_rel_[\s\S]*?targetCharacterId:''/, 'Link Party Member does not create a normalisation-prone blank row');

const context = { String, Math, Number, Object, Array, Set, Map, JSON };
vm.createContext(context);
vm.runInContext(`${draftSource}\n;globalThis.sync = synchronizeUwePartyRelationship; globalThis.create = createUwePartyRelationship;`, context);
const profiles = [
  { id: 'parent', identity: { name: 'Parent' }, relationships: [] },
  { id: 'child', identity: { name: 'Child' }, relationships: [] }
];
const created = context.create(profiles, 'parent', 'child', { id: 'lineage-1', type: 'Parent', disposition: 'Neutral', trustLevel: 50 });
assert.equal(created.ok, true, 'create helper makes a complete two-sided link');
assert.equal(profiles[0].relationships[0].targetCharacterId, 'child', 'source row has a persistent target ID before repaint/normalisation');
assert.equal(profiles[1].relationships[0].type, 'Child', 'reciprocal parentage view reverses direction');
context.sync(profiles, 'child', 'parent', { id: 'mentorship-1', type: 'Student', disposition: 'Friendly', trustLevel: 70 });
assert.equal(profiles[0].relationships[1].type, 'Mentor', 'reciprocal mentorship view reverses direction');
const masterLink = context.create(profiles, 'parent', 'child', { id: 'master-1', type: 'Master' });
assert.equal(masterLink.ok, true);
assert.equal(profiles[1].relationships.find(row => row.id === 'master-1').type, 'Disciple', 'master/disciple relationship is expressed from both characters’ perspectives');

const harness = { Date, Math, String, Number, Object, Array, Set, Map, JSON };
vm.createContext(harness);
vm.runInContext(`${schemaSource}\n${genealogySource}\n;globalThis.rgs = { rgsEmptyState, rgsNormalizeState, rgsGetSiblings, rgsGetCousins };`, harness);
const state = {
  t: 1, char: { name: 'Parent' }, rel: {}, npcRecords: {}, socialLinks: [], family: { spouses: [], children: [] },
  party: { playerControlled: profiles, companions: [] }
};
state.rgs = harness.rgs.rgsEmptyState();
harness.rgs.rgsNormalizeState(state);
const lineage = Object.values(state.rgs.parentageById);
assert.equal(lineage.length, 1, 'reciprocal parent/child draft rows converge into one genealogy fact');
assert.equal(lineage[0].parentCharacterId, 'parent');
assert.equal(lineage[0].childCharacterId, 'child');
assert.match(schemaSource, /const reverse = reversedRole\.has\(typeRaw\)/, 'directional relationship roles reverse canonical endpoints');
assert.equal(Object.values(state.rgs.relationshipsById).some(edge => edge.type === 'master_disciple' && edge.fromCharacterId === 'parent' && edge.toCharacterId === 'child'), true, 'master/disciple links reach canonical RGS with correct direction');

const familyProfiles = [
  { id:'family-a', identity:{name:'Family A'}, relationships:[] },
  { id:'family-b', identity:{name:'Family B'}, relationships:[] },
  { id:'family-c', identity:{name:'Family C'}, relationships:[] }
];
assert.equal(context.create(familyProfiles,'family-a','family-b',{id:'half-sib-1',type:'Half-sibling'}).ok,true);
assert.equal(context.create(familyProfiles,'family-a','family-c',{id:'cousin-1',type:'Cousin'}).ok,true);
const declaredFamilyState={t:1,char:{name:'Family A'},rel:{},npcRecords:{},socialLinks:[],family:{spouses:[],children:[]},party:{playerControlled:familyProfiles,companions:[]}};
declaredFamilyState.rgs=harness.rgs.rgsEmptyState();
harness.rgs.rgsNormalizeState(declaredFamilyState);
assert.equal(harness.rgs.rgsGetSiblings(declaredFamilyState,'family-a')[0]?.kind,'declared_half','explicit half-sibling relationship is queryable without inventing parentage');
assert.equal(harness.rgs.rgsGetCousins(declaredFamilyState,'family-a').some(row=>row.characterId==='family-c'&&row.declared===true),true,'explicit cousin relationship is queryable without inventing parentage');

console.log('PASS RGS Creation Studio persistent party links, role-based reciprocal labels, parentage, mentorship, master/disciple and declared sibling/cousin contracts.');
