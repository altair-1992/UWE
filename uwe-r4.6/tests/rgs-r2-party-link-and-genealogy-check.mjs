import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const main = fs.readFileSync(path.join(root, 'main.js'), 'utf8');
const draftSource = fs.readFileSync(path.join(root, 'data/creation-draft.js'), 'utf8');
const creationSource = fs.readFileSync(path.join(root, 'engine/campaign-creation.js'), 'utf8');
const schemaSource = fs.readFileSync(path.join(root, 'engine/relationship-schema.js'), 'utf8');
const genealogySource = fs.readFileSync(path.join(root, 'engine/genealogy-engine.js'), 'utf8');

// Regression: protagonist rows are now draft-owned and all picker IDs come
// from the exact profile collection used by reciprocal synchronization.
assert.match(main, /draft\.protagonistRelationships=Array\.isArray\(draft\.protagonistRelationships\)\?draft\.protagonistRelationships:\[\]/);
assert.match(main, /relationships:draft\.protagonistRelationships/);
assert.match(main, /activeCompanionProfiles\.forEach\(\(profile,index\)=>/);
assert.match(main, /const partyRoster=partyProfiles\.map\(\(profile,index\)=>/);
assert.match(main, /createUwePartyRelationship\(partyProfiles,character.id,target.id/);
assert.match(draftSource, /function createUwePartyRelationship\(/, 'party-link helper creates a fully targeted row before repaint');
assert.match(creationSource, /relationships:\[\.\.\.clone\(draft\.characterRelationships\|\|\[\]\),\.\.\.clone\(draft\.protagonistRelationships\|\|\[\]\)\]/);
assert.match(draftSource, /sourceCharacterId === targetCharacterId/);

const draftHarness = { String, Math, Number, Object, Array, Set, Map, JSON };
vm.createContext(draftHarness);
vm.runInContext(`${draftSource}\n;globalThis.sync = synchronizeUwePartyRelationship; globalThis.create = createUwePartyRelationship;`, draftHarness);
const profiles = [
  { id: 'character:protagonist', identity: { name: 'Lead' }, relationships: [] },
  { id: 'character:player-2', identity: { name: 'Co-lead' }, relationships: [] },
  { id: 'character:companion-1', identity: { name: 'Companion' }, relationships: [] }
];
const createdLink = draftHarness.create(profiles, 'character:protagonist', 'character:companion-1', { id: 'party-link-1', type: 'Friend', disposition: 'Friendly', trustLevel: 70 });
assert.equal(createdLink.ok, true, 'link button helper creates a complete relationship');
assert.equal(profiles[0].relationships[0].targetCharacterId, 'character:companion-1', 'source row survives draft normalisation because target ID is present');
assert.equal(profiles[2].relationships.length, 1, 'link creates reciprocal party profile record');
assert.equal(profiles[2].relationships[0].targetCharacterId, 'character:protagonist');
assert.equal(draftHarness.sync(profiles, 'character:protagonist', 'character:player-2', { id: 'party-link-self', type: 'Friend' }), true);
assert.equal(draftHarness.sync(profiles, 'character:protagonist', 'character:protagonist', { id: 'self-link', type: 'Friend' }), false, 'self links are rejected');
assert.equal(draftHarness.sync(profiles, 'character:protagonist', 'character:companion-1', { id: 'party-link-1' }, true), true);
assert.equal(profiles[2].relationships.length, 0, 'removal deletes reciprocal record');

const harness = { Date, Math, String, Number, Object, Array, Set, Map, JSON };
vm.createContext(harness);
vm.runInContext(`${schemaSource}\n${genealogySource}\n;globalThis.api = { rgsEmptyState, rgsNormalizeState, rgsCreateParentage, rgsApplyRelationshipEvent, rgsGetSiblings, rgsGetCousins, rgsGetStepRelations, rgsGetInLaws, rgsGetKinshipSummary, rgsGetGenealogyIndex };`, harness);
const ids = ['g','p','a','other-parent','focal','cousin','half-sibling','full-sibling','step-parent','step-sibling','step-parent-2','step-child','spouse','in-law-parent'];
const state = { t: 1, char: { name: 'Focal' }, rel: {}, npcRecords: {}, socialLinks: [], family: { spouses: [], children: [] }, party: { playerControlled: ids.map(id => ({ id, identity: { name: id }, relationships: [] })), companions: [] } };
state.rgs = harness.api.rgsEmptyState();
state.party.playerControlled[0].relationships = [{ id: 'save-link-1', targetCharacterId: 'step-parent', type: 'Friend', disposition: 'Friendly', trustLevel: 80 }];
harness.api.rgsNormalizeState(state);
assert.equal(Object.values(state.rgs.relationshipsById).some(edge => edge.fromCharacterId === 'g' && edge.toCharacterId === 'step-parent' && edge.type === 'friend'), true, 'party profile link imports into canonical RGS graph');
const reloaded = JSON.parse(JSON.stringify(state));
harness.api.rgsNormalizeState(reloaded);
assert.equal(Object.values(reloaded.rgs.relationshipsById).some(edge => edge.fromCharacterId === 'g' && edge.toCharacterId === 'step-parent' && edge.type === 'friend'), true, 'canonical party link survives save/reload normalisation');
const addParent = (id,parent,child,type='biological') => {
  const result = harness.api.rgsCreateParentage(state, { id, parentCharacterId: parent, childCharacterId: child, type, geneticContribution: type === 'biological' }, { eventId: `event-${id}`, timestamp: 1 });
  assert.equal(result.ok, true, `parentage ${id} should be accepted`);
};
addParent('g-p','g','p');
addParent('g-a','g','a');
addParent('p-focal','p','focal');
addParent('other-parent-focal','other-parent','focal');
addParent('a-cousin','a','cousin');
addParent('step-p-child','step-parent','step-sibling');
addParent('step-child-parent','step-parent-2','step-child');
addParent('p-half-sibling','p','half-sibling');
addParent('p-full-sibling','p','full-sibling');
addParent('other-parent-full-sibling','other-parent','full-sibling');
addParent('inlaw-parent-spouse','in-law-parent','spouse');
assert.equal(harness.api.rgsGetSiblings(state, 'focal').some(x => x.characterId === 'half-sibling' && x.kind === 'half'), true, 'half-siblings are derived and labelled from one shared parent');
assert.equal(harness.api.rgsGetSiblings(state, 'focal').some(x => x.characterId === 'full-sibling' && x.kind === 'full'), true, 'full siblings are derived from the same complete parent set');
assert.equal(harness.api.rgsGetCousins(state, 'focal').some(x => x.characterId === 'cousin'), true, 'first cousin is derived through shared grandparent');

const addSpouse = (id, from, to) => harness.api.rgsApplyRelationshipEvent(state, { id, type: 'relationship.created', timestamp: 2, payload: { relationship: { id: `rel-${id}`, fromCharacterId: from, toCharacterId: to, type: 'spouse' } } });
assert.equal(addSpouse('marriage-parent-step', 'p', 'step-parent').ok, true);
assert.equal(harness.api.rgsGetStepRelations(state, 'focal').stepParents.includes('step-parent'), true, 'step-parent derived from parent spouse');
assert.equal(harness.api.rgsGetStepRelations(state, 'focal').stepSiblings.includes('step-sibling'), true, 'stepsibling derived from stepparent children');
assert.equal(addSpouse('marriage-focal-spouse', 'focal', 'spouse').ok, true);
assert.equal(addSpouse('marriage-focal-step-parent', 'focal', 'step-parent-2').ok, true);
assert.equal(harness.api.rgsGetStepRelations(state, 'focal').stepChildren.includes('step-child'), true, 'stepchild derived from spouse parentage');
const inLaws = harness.api.rgsGetInLaws(state, 'focal');
assert.equal(inLaws.spouseFamily.includes('in-law-parent'), true, 'spouse family is derived');
assert.equal(harness.api.rgsGetKinshipSummary(state, 'focal').characterId, 'focal');

// Spouse-edge writes change relationshipRevision, invalidating the cached index.
const cached = harness.api.rgsGetGenealogyIndex(state);
assert.equal(cached.spousesByCharacter.get('focal').includes('spouse'), true);
console.log('PASS RGS R2 party-link persistence, reciprocal editing, campaign hand-off, extended kinship and projection invalidation contracts.');
