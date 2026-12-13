import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const schemaSource = fs.readFileSync(path.join(root, 'engine/relationship-schema.js'), 'utf8');
const genealogySource = fs.readFileSync(path.join(root, 'engine/genealogy-engine.js'), 'utf8');
const stateSource = fs.readFileSync(path.join(root, 'engine/state.js'), 'utf8');
const editorSource = fs.readFileSync(path.join(root, 'app/npc-social-editor.js'), 'utf8');
const mainSource = fs.readFileSync(path.join(root, 'main.js'), 'utf8');
const householdSource = fs.readFileSync(path.join(root, 'engine/household.js'), 'utf8');
const worldSimSource = fs.readFileSync(path.join(root, 'engine/world-sim.js'), 'utf8');
const repairSource = fs.readFileSync(path.join(root, 'app/repair.js'), 'utf8');

function harness(initial = {}) {
  const context = { Date, Math, String, Number, Object, Array, Set, Map, JSON };
  vm.createContext(context);
  vm.runInContext(`${schemaSource}\n${genealogySource}\n;globalThis.rgs = { rgsEmptyState, rgsResolveCharacterId, rgsNormalizeState, rgsCreateRelationship, rgsUpdateRelationship, rgsEndRelationship };`, context);
  const state = {
    t: 10,
    char: { name: 'Protagonist' },
    rel: { npc_a: { name: 'Ari' }, npc_b: { name: 'Bela' } },
    npcRecords: { npc_a: { id: 'npc_a', name: 'Ari' }, npc_b: { id: 'npc_b', name: 'Bela' } },
    socialLinks: [],
    family: { spouses: [], children: [] },
    ...initial
  };
  return { api: context.rgs, state };
}

// Empty state and canonical protagonist identity.
{
  const { api, state } = harness();
  api.rgsNormalizeState(state);
  assert.equal(state.rgs.schemaVersion, 4);
  assert.equal(state.rgs.revision, 0);
  assert.equal(api.rgsResolveCharacterId(state, 'player').id, 'character:protagonist');
  state.party = { playerControlled: [{ id: 'character:player-2', identity: { name: 'Second Protagonist' } }], companions: [] };
  assert.equal(api.rgsResolveCharacterId(state, 'character:player-2').ok, true, 'additional player-controlled characters resolve by stable party ID');
  assert.equal(api.rgsResolveCharacterId(state, 'unknown').ok, false);
}

// Legacy social links migrate without name matching and preserve a durable migration event.
{
  const { api, state } = harness({ socialLinks: [{ id: 'legacy_friend_1', fromId: 'player', toId: 'npc_a', type: 'friend', notes: 'Old link' }] });
  api.rgsNormalizeState(state);
  const records = Object.values(state.rgs.relationshipsById);
  assert.equal(records.length, 1);
  assert.equal(records[0].fromCharacterId, 'character:protagonist');
  assert.equal(records[0].toCharacterId, 'npc_a');
  assert.equal(state.rgs.eventJournal.some(e => e.type === 'relationship.migrated'), true);
  assert.equal(state.socialLinks[0].fromId, 'player', 'legacy projection retains old protagonist alias');
  api.rgsNormalizeState(state);
  assert.equal(Object.keys(state.rgs.relationshipsById).length, 1, 'migration is idempotent');
  const hidden = harness({ socialLinks: [{ id: 'secret_link', fromId: 'player', toId: 'npc_a', type: 'parent_child', revealed: false }] });
  hidden.api.rgsNormalizeState(hidden.state);
  assert.equal(hidden.state.socialLinks[0].revealed, false, 'secret visibility survives legacy projection');
}

// Ambiguous/name-only family records are not guessed; unresolved source is retained and can be retried.
{
  const { api, state } = harness({
    socialLinks: [{ id: 'legacy_unresolved', fromId: 'player', toId: 'npc_later', type: 'parent_child', notes: 'Keep me' }],
    family: { spouses: [{ name: 'Ari' }], children: [] }
  });
  api.rgsNormalizeState(state);
  assert.equal(Object.keys(state.rgs.relationshipsById).length, 0);
  assert.equal(state.rgs.migration.unresolved.some(x => x.reason === 'unknown_character_id'), true);
  assert.equal(state.rgs.migration.unresolved.some(x => x.reason === 'name_only_identity_not_resolved'), true);
  assert.equal(state.rgs.migration.unresolved.find(x => x.source === 'socialLinks').rawRecord.notes, 'Keep me');
  state.rel.npc_later = { name: 'Later NPC' };
  state.npcRecords.npc_later = { id: 'npc_later', name: 'Later NPC' };
  api.rgsNormalizeState(state);
  assert.equal(Object.values(state.rgs.parentageById).some(x => x.childCharacterId === 'npc_later'), true, 'unresolved parentage identity can be reconciled later');
  assert.equal(state.rgs.migration.unresolved.some(x => x.source === 'socialLinks'), false);
}

// Explicit legacy family IDs migrate; names alone never resolve identity.
{
  const { api, state } = harness({ family: { spouses: [{ id: 'spouse_record_1', entityId: 'npc_a', name: 'Ari' }], children: [] } });
  api.rgsNormalizeState(state);
  assert.equal(Object.values(state.rgs.relationshipsById).some(x => x.type === 'spouse' && x.toCharacterId === 'npc_a'), true);
}

// Creation Studio party-profile relationships import through stable character IDs, including companion entity aliases.
{
  const party = {
    playerControlled: [
      { id: 'character:protagonist', identity: { name: 'Protagonist' }, relationships: [{ id: 'p_rel_1', targetCharacterId: 'npc:companion_ari', name: 'Ari', type: 'Friend', disposition: 'Warm', trustLevel: 72, description: 'Met during the opening.' }] },
      { id: 'character:player-2', identity: { name: 'Second Player' }, relationships: [] }
    ],
    companions: [{ id: 'character:companion-1', entityId: 'npc:companion_ari', identity: { name: 'Ari' }, relationships: [] }]
  };
  const { api, state } = harness({ party, npcRecords: { npc: { id: 'npc', name: 'NPC' }, 'npc:companion_ari': { id: 'npc:companion_ari', name: 'Ari' } }, rel: { npc: { name: 'NPC' }, 'npc:companion_ari': { name: 'Ari' } } });
  api.rgsNormalizeState(state);
  const imported = Object.values(state.rgs.relationshipsById).find(edge => edge.fromCharacterId === 'character:protagonist' && edge.toCharacterId === 'character:companion-1');
  assert.ok(imported, 'party profile relationship resolves companion entity ID to stable character profile ID');
  assert.equal(imported.type, 'friend');
  assert.equal(imported.notes.includes('Warm'), true);
  party.companions[0].relationships = [{ id: 'p_rel_reverse', targetCharacterId: 'character:protagonist', name: 'Protagonist', type: 'Friend', disposition: 'Warm', trustLevel: 72 }];
  api.rgsNormalizeState(state);
  assert.equal(Object.values(state.rgs.relationshipsById).filter(edge => edge.type === 'friend').length, 1, 'reciprocal friend profile entries converge to one undirected relationship');
  assert.equal(Object.values(state.rgs.relationshipsById).filter(edge => edge.type === 'friend').length, 1, 'party profile migration is idempotent');
}

// Parent-child links are canonical parentage facts, not ordinary social edges.
{
  const { api, state } = harness({ socialLinks: [{ id: 'legacy_parent_child', fromId: 'npc_a', toId: 'npc_b', type: 'parent_child', notes: 'Known parentage' }] });
  api.rgsNormalizeState(state);
  assert.equal(Object.keys(state.rgs.parentageById).length, 1);
  assert.equal(Object.values(state.rgs.parentageById)[0].parentCharacterId, 'npc_a');
  assert.equal(state.socialLinks.some(edge => edge.id === 'legacy_parent_child' || edge.type === 'parent_child'), true, 'legacy projection exposes parentage for existing relationship views');
  state.rel.npc_c = { name: 'Cato' }; state.npcRecords.npc_c = { id: 'npc_c', name: 'Cato' };
  const child = api.rgsCreateRelationship(state, { id: 'new_parent_child', fromCharacterId: 'npc_b', toCharacterId: 'npc_c', type: 'parent_child' });
  assert.equal(child.ok, true, 'shared relationship create entry point routes parent-child facts to genealogy');
  assert.equal(Object.values(state.rgs.parentageById).some(edge => edge.id === 'new_parent_child'), true);
}

// Canonical graph operations validate endpoints, enforce duplicate rules, journal once and retain ended history.
{
  const { api, state } = harness();
  api.rgsNormalizeState(state);
  const created = api.rgsCreateRelationship(state, { id: 'friendship_1', fromCharacterId: 'npc_a', toCharacterId: 'npc_b', type: 'friend', notes: 'Friends' }, { eventId: 'evt_create_1' });
  assert.equal(created.ok, true);
  assert.equal(state.rgs.eventJournal.length, 1);
  assert.equal(api.rgsCreateRelationship(state, { id: 'friendship_duplicate', fromCharacterId: 'npc_a', toCharacterId: 'npc_b', type: 'friend' }).reason, 'duplicate_relationship');
  assert.equal(api.rgsCreateRelationship(state, { id: 'friendship_1', fromCharacterId: 'npc_b', toCharacterId: 'npc_a', type: 'rival' }).reason, 'relationship_id_conflict');
  assert.equal(api.rgsUpdateRelationship(state, 'friendship_1', { notes: 'Updated' }, { eventId: 'evt_update_1' }).ok, true);
  assert.equal(state.rgs.relationshipsById.friendship_1.notes, 'Updated');
  assert.equal(api.rgsCreateRelationship(state, { fromCharacterId: 'npc_a', toCharacterId: 'npc_b', type: 'ally' }).ok, true);
  assert.equal(api.rgsUpdateRelationship(state, 'friendship_1', { type: 'ally' }).reason, 'duplicate_relationship');
  assert.equal(api.rgsEndRelationship(state, 'friendship_1', { eventId: 'evt_end_1' }).ok, true);
  assert.equal(state.rgs.relationshipsById.friendship_1.status, 'ended');
  assert.equal(state.socialLinks.some(x => x.id === 'friendship_1'), false, 'ended relationship is omitted from active legacy projection');
  assert.equal(api.rgsEndRelationship(state, 'friendship_1', { eventId: 'evt_end_1' }).duplicate, true, 'event retries are idempotent');
  assert.equal(api.rgsCreateRelationship(state, { fromCharacterId: 'npc_a', toCharacterId: 'missing', type: 'friend' }).reason, 'invalid_relationship');
}

// Integration checks: source includes schema before state and routes active writers through RGS APIs.
assert.ok(mainSource.indexOf('//@include engine/relationship-schema.js') < mainSource.indexOf('//@include engine/state.js'));
assert.ok(stateSource.includes('rgsNormalizeState(s)'));
assert.ok(stateSource.includes('Name-only rows are retained for review; identity is never guessed'));
assert.ok(editorSource.includes("commitSocialMutation('relationship.create'"));
assert.ok(editorSource.includes('S.party?.playerControlled'));
assert.ok(editorSource.includes('S.party?.companions'));
assert.ok(!fs.readFileSync(path.join(root, 'app/character-profile-editor.js'), 'utf8').includes("key:'relationships'"), 'profile editor no longer exposes a competing free-text relationship writer');
assert.ok(editorSource.includes("commitSocialMutation('relationship.update'"));
assert.ok(editorSource.includes("commitSocialMutation(parentage ? 'parentage.end' : 'relationship.end'"));
assert.ok(householdSource.includes('rgsCreateRelationship(S'));
assert.ok(worldSimSource.includes('rgsCreateRelationship(S'));
assert.ok(!householdSource.includes('S.socialLinks.push('));
assert.ok(!worldSimSource.includes('S.socialLinks.push('));
assert.ok(repairSource.includes('rgsNormalizeState(S)'));
assert.ok(!repairSource.includes('byName.has(key)'), 'repair no longer merges character identities by name');
console.log('PASS RGS R1: schema, stable identity, non-destructive migration, unresolved retry, event idempotency, graph operations and active writer integration.');
