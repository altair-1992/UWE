import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const modules = [
  'engine/relationship-schema.js', 'engine/relationship-events.js',
  'engine/relationship-graph.js', 'engine/genealogy-engine.js',
  'engine/relationship-kinship.js', 'engine/relationship-knowledge.js',
  'engine/relationship-rumours.js'
];
const source = modules.map(file => fs.readFileSync(path.join(root, file), 'utf8')).join('\n');
const context = { Date, Math, String, Number, Object, Array, Set, Map, WeakMap, JSON };
vm.createContext(context);
vm.runInContext(`${source}\n;globalThis.api={rgsNormalizeState,rgsRecordEvidence,rgsRecordEvidenceDiscovery,rgsCreateRumour,rgsTransmitRumour,rgsUpdateRumourStatus,rgsGetRumour,rgsListRumours,rgsGetKnowledge};`, context);
const a = context.api;
const S = { t: 'year-40', char: { name: 'Protagonist' }, rel: {}, npcRecords: {}, party: { playerControlled: [], companions: [] } };
for (const id of ['witness', 'investigator', 'heir', 'outsider']) { S.rel[id] = { name: id }; S.npcRecords[id] = { id, name: id }; }
a.rgsNormalizeState(S);

// Evidence is a provenance-bearing record, not a world-truth mutation.
const evidence = a.rgsRecordEvidence(S, { id:'letter-1', factId:'parentage:secret-child', type:'document', description:'A sealed letter names the child\'s biological parent.', sourceCharacterId:'witness', reliability:80, authenticity:'unverified', secrecy:'secret', provenance:'Found in the family archive.' }, { eventId:'evt-evidence-1', actorCharacterId:'investigator', timestamp:'year-40-day-1' });
assert.equal(evidence.ok, true);
assert.equal(a.rgsRecordEvidence(S, { id:'letter-1', factId:'parentage:secret-child', description:'retry' }, { eventId:'evt-evidence-1' }).duplicate, true, 'same event ID is idempotent');
assert.equal(S.rgs.evidenceById['letter-1'].authenticity, 'unverified');
assert.equal(a.rgsGetKnowledge(S, 'investigator', 'parentage:secret-child'), null, 'recording evidence does not reveal the underlying fact');
assert.equal(a.rgsRecordEvidenceDiscovery(S, { evidenceId:'letter-1', characterIds:['investigator'] }, { eventId:'evt-evidence-discovery', timestamp:'year-40-day-2' }).ok, true);
assert.equal(a.rgsGetKnowledge(S, 'investigator', 'evidence:letter-1').state, 'known');
assert.equal(a.rgsGetKnowledge(S, 'heir', 'evidence:letter-1'), null, 'evidence discovery is explicitly scoped');

// Rumour creation and transmission require explicit recipients and known access.
const rumour = a.rgsCreateRumour(S, { id:'rumour-1', factId:'parentage:secret-child', claim:'The heir may have been born outside the recognised marriage.', createdByCharacterId:'witness', originCharacterId:'witness', evidenceIds:['letter-1'], credibility:65, secrecy:'secret' }, { eventId:'evt-rumour-1', timestamp:'year-40-day-3' });
assert.equal(rumour.ok, true);
assert.equal(a.rgsCreateRumour(S, { id:'rumour-1', factId:'parentage:secret-child', claim:'retry', createdByCharacterId:'witness' }, { eventId:'evt-rumour-1' }).duplicate, true, 'same event ID is idempotent');
assert.equal(a.rgsGetKnowledge(S, 'witness', 'rumour:rumour-1').state, 'known');
assert.equal(a.rgsGetKnowledge(S, 'outsider', 'rumour:rumour-1'), null, 'rumour creation does not broadcast');
assert.equal(a.rgsTransmitRumour(S, { rumourId:'rumour-1', senderCharacterId:'outsider', recipientCharacterIds:['heir'] }).reason, 'sender_unaware_of_rumour');
const spread = a.rgsTransmitRumour(S, { rumourId:'rumour-1', senderCharacterId:'witness', recipientCharacterIds:['investigator','heir'], recipientState:'suspected' }, { eventId:'evt-rumour-spread', timestamp:'year-40-day-4' });
assert.equal(spread.ok, true);
assert.equal(a.rgsGetKnowledge(S, 'investigator', 'rumour:rumour-1').state, 'suspected');
assert.equal(a.rgsGetKnowledge(S, 'heir', 'rumour:rumour-1').state, 'suspected');
assert.equal(a.rgsGetKnowledge(S, 'heir', 'parentage:secret-child'), null, 'hearing a rumour does not establish the underlying fact');
assert.equal(a.rgsGetRumour(S, 'rumour-1').transmissionCount, 2);
assert.equal(a.rgsListRumours(S, { characterId:'outsider', includeSecret:true }).length, 0);
assert.equal(a.rgsListRumours(S, { characterId:'heir', includeSecret:true }).length, 1);

// A rumour can be resolved/discredited without rewriting canonical genealogy.
assert.equal(a.rgsUpdateRumourStatus(S, 'rumour-1', 'discredited', { eventId:'evt-rumour-discredited', timestamp:'year-40-day-5', reason:'The letter was forged.' }).ok, true);
assert.equal(S.rgs.rumoursById['rumour-1'].status, 'discredited');
assert.equal(S.rgs.parentageById && Object.keys(S.rgs.parentageById).length, 0);
const saved = JSON.parse(JSON.stringify(S));
a.rgsNormalizeState(saved, { migrateLegacy:false });
assert.equal(saved.rgs.rumoursById['rumour-1'].transmissionCount, 2);
assert.equal(saved.rgs.evidenceById['letter-1'].factId, 'parentage:secret-child');
assert.equal(saved.rgs.knowledgeById['heir|rumour:rumour-1'].state, 'suspected');
const main = fs.readFileSync(path.join(root, 'main.js'), 'utf8');
for (const file of modules) assert.ok(main.includes(`//@include ${file}`), `main.js must include ${file}`);
console.log('PASS RGS R5.1 evidence and rumour domain: provenance, scoped discovery, explicit transmission, no magical knowledge, non-authoritative claims and JSON reload.');
