import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const files = ['engine/relationship-schema.js','engine/relationship-events.js','engine/relationship-graph.js','engine/genealogy-engine.js','engine/relationship-kinship.js','engine/relationship-knowledge.js','engine/relationship-culture.js','engine/relationship-dynasty.js','engine/relationship-reproduction.js'];
const source = files.map(file => fs.readFileSync(path.join(root, file), 'utf8')).join('\n');
const editorSource = fs.readFileSync(path.join(root, 'app/npc-social-editor.js'), 'utf8');
const context = { Date, Math, String, Number, Object, Array, Set, Map, JSON };
vm.createContext(context);
vm.runInContext(`${source}\n;globalThis.api={rgsNormalizeState,rgsCreateParentage,rgsCreateParentageClaim,rgsDisputeParentage,rgsResolveParentageClaim,rgsCorrectParentage,rgsGetAncestors,rgsGetDescendants,rgsRecordParentageDiscovery,rgsGetKnowledge};`, context);
const api = context.api;
const S = { t: 20, char: { name: 'Protagonist' }, rel: {}, npcRecords: {}, party: { playerControlled: [], companions: [] }, rgs: { schemaVersion: 1, relationshipsById: {}, parentageById: {}, knowledgeById: {}, housesById: {}, inheritanceClaimsById: {}, eventJournal: [], pendingEvents: [] } };
for (const id of ['child','parent-a','parent-b','parent-c','grandparent','witness']) { S.rel[id] = { name: id }; S.npcRecords[id] = { id, name: id }; }
api.rgsNormalizeState(S);
assert.equal(S.rgs.schemaVersion, 4);
assert.equal(typeof S.rgs.parentageClaimsById, 'object', 'older RGS saves receive an empty claims store');

// An unknown parent is represented as a claim without fabricating a character or ancestry edge.
const unknown = api.rgsCreateParentageClaim(S, { id: 'claim-unknown', childCharacterId: 'child', type: 'biological', state: 'unknown', certainty: 'unknown', source: 'birth record incomplete' }, { eventId: 'evt-claim-unknown' });
assert.equal(unknown.ok, true);
assert.equal(unknown.claim.parentCharacterId, '');
assert.equal(api.rgsGetAncestors(S, 'child').length, 0);
assert.equal(api.rgsResolveParentageClaim(S, 'claim-unknown', 'accept', { eventId: 'evt-accept-unknown' }).reason, 'unknown_parent_identity');

// A candidate remains a claim, not an established parentage fact, until explicitly accepted.
const proposed = api.rgsCreateParentageClaim(S, { id: 'claim-parent-a', childCharacterId: 'child', parentCharacterId: 'parent-a', type: 'biological', state: 'proposed', certainty: 'probable', source: 'sealed testimony', evidence: ['archive-17'] }, { eventId: 'evt-claim-a' });
assert.equal(proposed.ok, true);
assert.equal(api.rgsGetAncestors(S, 'child').length, 0);
assert.equal(api.rgsResolveParentageClaim(S, 'claim-parent-a', 'accept', { eventId: 'evt-accept-a', timestamp: 'year-20' }).ok, true);
assert.equal(api.rgsGetAncestors(S, 'child').some(item => item.characterId === 'parent-a'), true);
assert.equal(S.rgs.parentageById['rgs_parentage_from_claim_claim-parent-a'].source, 'sealed testimony');
assert.deepEqual(Array.from(S.rgs.parentageById['rgs_parentage_from_claim_claim-parent-a'].evidence), ['archive-17']);

// Disputing a recorded fact removes it from active derived genealogy without erasing its record.
const dispute = api.rgsDisputeParentage(S, 'rgs_parentage_from_claim_claim-parent-a', { id: 'dispute-a', alternativeParentCharacterId: 'parent-b', source: 'conflicting testimony', evidence: ['witness-2'] }, { eventId: 'evt-dispute-a', timestamp: 'year-21' });
assert.equal(dispute.ok, true);
assert.equal(S.rgs.parentageById['rgs_parentage_from_claim_claim-parent-a'].status, 'disputed');
assert.equal(api.rgsGetAncestors(S, 'child').some(item => item.characterId === 'parent-a'), false);
assert.equal(S.rgs.parentageClaimsById['dispute-a'].targetParentageId, 'rgs_parentage_from_claim_claim-parent-a');

// Explicit correction supersedes rather than overwrites the old assertion.
const corrected = api.rgsCorrectParentage(S, 'rgs_parentage_from_claim_claim-parent-a', { id: 'parentage-corrected-a', parentCharacterId: 'parent-b', type: 'biological', reason: 'Verified archive and independent witness', source: 'genealogy tribunal', evidence: ['archive-22','witness-2'], validFrom: 'year-18' }, { eventId: 'evt-correct-parentage', timestamp: 'year-22' });
assert.equal(corrected.ok, true);
assert.equal(S.rgs.parentageById['rgs_parentage_from_claim_claim-parent-a'].status, 'ended');
assert.equal(S.rgs.parentageById['rgs_parentage_from_claim_claim-parent-a'].validTo, 'year-22');
assert.equal(S.rgs.parentageById['parentage-corrected-a'].parentCharacterId, 'parent-b');
assert.equal(S.rgs.parentageById['parentage-corrected-a'].supersedesParentageId, 'rgs_parentage_from_claim_claim-parent-a');
assert.equal(api.rgsGetAncestors(S, 'child').some(item => item.characterId === 'parent-b'), true);
assert.equal(api.rgsGetAncestors(S, 'child').some(item => item.characterId === 'parent-a'), false);
assert.equal(S.rgs.eventJournal.some(event => event.id === 'evt-correct-parentage' && event.type === 'genealogy.parentage.corrected'), true);

// Failed cycle correction leaves the existing edge and history untouched.
const grand = api.rgsCreateParentage(S, { id: 'grandparent-edge', parentCharacterId: 'grandparent', childCharacterId: 'parent-b', type: 'biological' }, { eventId: 'evt-grand-edge' });
assert.equal(grand.ok, true);
assert.equal(api.rgsCreateParentage(S, { id: 'child-is-parent', parentCharacterId: 'child', childCharacterId: 'parent-c', type: 'biological' }, { eventId: 'evt-child-is-parent' }).ok, true);
const cycle = api.rgsCorrectParentage(S, 'parentage-corrected-a', { id: 'cycle-edge', parentCharacterId: 'parent-c', type: 'biological' }, { eventId: 'evt-cycle-correction' });
assert.equal(cycle.reason, 'genealogy_cycle');
assert.equal(S.rgs.parentageById['parentage-corrected-a'].status, 'active');
assert.equal(S.rgs.parentageById['cycle-edge'], undefined);

// Knowledge is character-scoped and only updated for named recipients.
assert.equal(api.rgsRecordParentageDiscovery(S, { parentageId: 'parentage-corrected-a', characterIds: ['witness'], state: 'known', evidence: ['tribunal ruling'] }, { eventId: 'evt-parentage-discovery', timestamp: 'year-22' }).ok, true);
assert.equal(api.rgsGetKnowledge(S, 'witness', 'parentage:parentage-corrected-a').state, 'known');
assert.equal(api.rgsGetKnowledge(S, 'child', 'parentage:parentage-corrected-a'), null);

// Stable event IDs make claim resolution and corrections retry-safe; normalization preserves claims and provenance.
assert.equal(api.rgsResolveParentageClaim(S, 'claim-parent-a', 'accept', { eventId: 'evt-accept-a' }).duplicate, true);
api.rgsNormalizeState(S);
assert.equal(S.rgs.parentageClaimsById['claim-unknown'].state, 'unknown');
assert.equal(S.rgs.parentageClaimsById['dispute-a'].state, 'accepted');
assert.equal(S.rgs.parentageClaimsById['dispute-a'].createdParentageId, 'parentage-corrected-a');
assert.equal(S.rgs.parentageById['parentage-corrected-a'].evidence.length, 2);
assert.equal(S.rgs.parentageById['parentage-corrected-a'].validFrom, 'year-18');
assert.match(editorSource, /commitSocialMutation\(assertion === 'confirmed' \? 'parentage\.create' : 'parentage\.claim'/);
assert.match(editorSource, /Parentage assertion: confirmed, proposed, disputed, unknown/);
assert.match(editorSource, /commitSocialMutation\('parentage\.dispute'/);
assert.match(editorSource, /commitSocialMutation\('parentage\.correct'/);
assert.match(editorSource, /Parentage action: edit, dispute, correct/);
console.log('PASS RGS R4.3: unknown/candidate claims, evidence and provenance, disputes, explicit correction with retained history, cycle-safe validation, scoped knowledge and normalization.');
