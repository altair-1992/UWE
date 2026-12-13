import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const files = ['engine/relationship-schema.js','engine/relationship-events.js','engine/relationship-graph.js','engine/genealogy-engine.js','engine/relationship-knowledge.js','engine/relationship-culture.js','engine/relationship-kinship.js'];
const editorSource = fs.readFileSync(path.join(root, 'app/npc-social-editor.js'), 'utf8');
const stateSource = fs.readFileSync(path.join(root, 'engine/state.js'), 'utf8');
const source = files.map(file => fs.readFileSync(path.join(root, file), 'utf8')).join('\n');
const context = { Date, Math, String, Number, Object, Array, Set, Map, JSON };
vm.createContext(context);
vm.runInContext(`${source}\n;globalThis.api={rgsNormalizeState,rgsCreatePartnership,rgsChangePartnershipStatus,rgsListRelationships,rgsGetKinshipBetween,rgsAssessPartnership};`, context);
const api = context.api;
const S = {
  t: 100, char: { name: 'Protagonist' }, rel: {}, npcRecords: {}, socialLinks: [], family: { spouses: [], children: [] }
};
for (const id of ['a','b','c','d','e']) { S.rel[id] = { name: id.toUpperCase() }; S.npcRecords[id] = { id, name: id.toUpperCase() }; }
api.rgsNormalizeState(S);

// There is no global partner cap: one character can maintain multiple concurrent partnerships.
for (const [id, target] of [['marriage-b','b'],['marriage-c','c'],['romance-d','d']]) {
  const kind = id.startsWith('marriage') ? 'marriage' : 'romantic';
  assert.equal(api.rgsCreatePartnership(S, { id, fromCharacterId: 'a', toCharacterId: target, kind }).ok, true);
}
assert.equal(api.rgsListRelationships(S, { characterId: 'a' }).filter(x => x.partnership && x.status === 'active').length, 3);

// Distinct partnership forms can coexist for the same pair; no implicit exclusivity is imposed.
assert.equal(api.rgsCreatePartnership(S, { id: 'romance-b', fromCharacterId: 'a', toCharacterId: 'b', kind: 'romantic', arrangement: 'non_exclusive' }).ok, true);
assert.equal(api.rgsCreatePartnership(S, { id: 'betrothal-e', fromCharacterId: 'a', toCharacterId: 'e', kind: 'betrothal' }).ok, true);
assert.equal(api.rgsCreatePartnership(S, { id: 'duplicate-marriage-b', fromCharacterId: 'b', toCharacterId: 'a', kind: 'marriage' }).reason, 'duplicate_relationship');

// Cultural/legal policy affects recognition and consequences, never relationship formation.
const assessment = api.rgsAssessPartnership({ kind: 'marriage' }, { id: 'culture-x', recognitionRules: [{ relationshipType: 'marriage', status: 'unrecognised', inheritanceEffect: 'excluded', socialConsequence: 'public dispute' }] });
assert.equal(assessment.formationAllowed, true);
assert.equal(assessment.recognitionStatus, 'unrecognised');
const culturallyUnrecognised = api.rgsCreatePartnership(S, { id: 'unrecognised-marriage', fromCharacterId: 'c', toCharacterId: 'd', kind: 'marriage', policy: { id: 'culture-x', recognitionRules: [{ relationshipType: 'marriage', status: 'unrecognised' }] } });
assert.equal(culturallyUnrecognised.ok, true);
assert.equal(culturallyUnrecognised.relationship.partnership.legalRecognition, 'unrecognised');

// Separation preserves an existing marriage and its history; divorce ends it without deleting it.
assert.equal(api.rgsChangePartnershipStatus(S, 'marriage-b', 'separated', { eventId: 'evt-separate-b', reason: 'Living apart' }).ok, true);
assert.equal(S.rgs.relationshipsById['marriage-b'].status, 'active');
assert.equal(S.rgs.relationshipsById['marriage-b'].partnership.status, 'separated');
assert.equal(api.rgsChangePartnershipStatus(S, 'marriage-b', 'former', { eventId: 'evt-divorce-b' }).ok, true);
assert.equal(S.rgs.relationshipsById['marriage-b'].status, 'ended');
assert.equal(S.rgs.relationshipsById['marriage-b'].subtype, 'former_spouse');
assert.equal(S.rgs.relationshipsById['marriage-b'].partnership.status, 'former');
assert.equal(api.rgsListRelationships(S, { characterId: 'a', status: 'all' }).some(x => x.id === 'marriage-b'), true);
assert.equal(api.rgsGetKinshipBetween(S, 'a', 'b', { includeSecret: true }).relations.some(x => x.code === 'former_spouse'), true);
assert.equal(api.rgsChangePartnershipStatus(S, 'marriage-b', 'former', { eventId: 'evt-divorce-b' }).duplicate, true, 'event retry is idempotent');

// Former partnership history does not prevent a renewed marriage with a new stable ID.
assert.equal(api.rgsCreatePartnership(S, { id: 'marriage-b-renewed', fromCharacterId: 'a', toCharacterId: 'b', kind: 'marriage' }).ok, true);
assert.equal(api.rgsListRelationships(S, { characterId: 'a', status: 'all' }).filter(x => x.toCharacterId === 'b' || x.fromCharacterId === 'b').length >= 3, true);

// Annulment is distinct from divorce; secret and public-recognition dimensions remain separate.
assert.equal(api.rgsCreatePartnership(S, { id: 'secret-betrothal', fromCharacterId: 'd', toCharacterId: 'e', kind: 'betrothal', secrecy: { level: 'secret' }, publicRecognition: { status: 'unrecognised' } }).ok, true);
assert.equal(api.rgsChangePartnershipStatus(S, 'secret-betrothal', 'annulled', { eventId: 'evt-annul-betrothal' }).ok, true);
assert.equal(S.rgs.relationshipsById['secret-betrothal'].status, 'annulled');
assert.equal(S.rgs.relationshipsById['secret-betrothal'].partnership.status, 'annulled');
assert.equal(S.rgs.relationshipsById['secret-betrothal'].secrecy.level, 'secret');
assert.equal(S.rgs.relationshipsById['secret-betrothal'].publicRecognition.status, 'unrecognised');

// Existing campaign relationship editor exposes the R4.1 lifecycle and recognition controls.
assert.match(editorSource, /commitSocialMutation\('relationship\.create'/);
assert.match(editorSource, /commitSocialMutation\('relationship\.partnership_status'/);
assert.match(editorSource, /Partnership status: separated, former \(divorced \/ ended\), annulled/);
assert.match(stateSource, /'spouse', 'romantic', 'betrothed'/);
assert.match(stateSource, /'spouse', 'romantic', 'betrothed', 'sibling'/);

console.log('PASS RGS R4.1: concurrent unrestricted partnerships, marriage/romance/betrothal coexistence, cultural recognition without formation veto, separation, former history, renewed partnership, annulment, secrecy and idempotent events.');
