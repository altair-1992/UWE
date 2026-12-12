import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const files = ['engine/relationship-schema.js','engine/relationship-events.js','engine/relationship-graph.js','engine/genealogy-engine.js','engine/relationship-kinship.js','engine/relationship-knowledge.js','engine/relationship-culture.js','engine/relationship-dynasty.js','engine/relationship-reproduction.js'];
const source = files.map(file => fs.readFileSync(path.join(root, file), 'utf8')).join('\n');
const context = { Date, Math, String, Number, Object, Array, Set, Map, JSON };
vm.createContext(context);
vm.runInContext(`${source}\n;globalThis.api={rgsNormalizeState,rgsCreateConception,rgsCreatePregnancy,rgsUpdatePregnancyOutcome,rgsRecordBirth,rgsRecordAdoption,rgsSetReproductiveKnowledge,rgsRecordReproductiveDiscovery,rgsGetKnowledge,rgsGetAncestors,rgsCreateParentage};`, context);
const api = context.api;
const S = { t: 10, char: { name: 'Protagonist' }, rel: {}, npcRecords: {}, party: { playerControlled: [], companions: [] } };
for (const id of ['gestator','genetic-a','genetic-b','intended','legal','child-1','child-2','adoptive-a','adoptive-b','adopted-child','witness']) {
  S.rel[id] = { name: id }; S.npcRecords[id] = { id, name: id };
}
api.rgsNormalizeState(S);

// Conception is a durable record; partnership state is not consulted to infer contributors.
const conception = api.rgsCreateConception(S, { id: 'conception-1', status: 'confirmed', mechanism: 'assisted', participantCharacterIds: ['gestator','genetic-a','genetic-b'], geneticContributorIds: ['genetic-a','genetic-b'], visibility: 'secret', worldTime: 'year-10-day-2' }, { eventId: 'evt-conception-1' });
assert.equal(conception.ok, true);
assert.deepEqual(Array.from(conception.conception.geneticContributorIds), ['genetic-a','genetic-b']);
assert.equal(api.rgsGetKnowledge(S, 'witness', 'birth:birth-1'), null, 'secret facts are not broadcast automatically');
assert.equal(api.rgsCreateConception(S, { id: 'conception-1', status: 'confirmed' }, { eventId: 'evt-conception-1' }).duplicate, true);

// Gestational, genetic, intended and legal roles are stored independently.
const pregnancy = api.rgsCreatePregnancy(S, { id: 'pregnancy-1', conceptionId: 'conception-1', gestationalParentCharacterId: 'gestator', geneticContributorIds: ['genetic-a','genetic-b'], intendedParentCharacterIds: ['intended'], legalParentCharacterIds: ['legal'], mechanism: 'assisted', expectedOutcomeAt: 'year-11-day-1', visibility: 'secret' }, { eventId: 'evt-pregnancy-1' });
assert.equal(pregnancy.ok, true);
assert.equal(pregnancy.pregnancy.gestationalParentCharacterId, 'gestator');
assert.deepEqual(Array.from(pregnancy.pregnancy.intendedParentCharacterIds), ['intended']);
assert.equal(api.rgsUpdatePregnancyOutcome(S, 'pregnancy-1', 'completed', { eventId: 'evt-pregnancy-complete' }).ok, true);

// Birth explicitly materialises recorded genetic, gestational and legal roles as distinct parentage assertions.
const birth = api.rgsRecordBirth(S, { id: 'birth-1', pregnancyId: 'pregnancy-1', childCharacterId: 'child-1', bornAt: 'year-11-day-1', visibility: 'secret', multipleBirthGroupId: 'twins-1' }, { eventId: 'evt-birth-1' });
assert.equal(birth.ok, true);
const edges = Object.values(S.rgs.parentageById).filter(edge => edge.childCharacterId === 'child-1');
assert.equal(edges.some(edge => edge.parentCharacterId === 'genetic-a' && edge.type === 'biological' && edge.geneticContribution), true);
assert.equal(edges.some(edge => edge.parentCharacterId === 'genetic-b' && edge.type === 'biological' && edge.geneticContribution), true);
assert.equal(edges.some(edge => edge.parentCharacterId === 'gestator' && edge.type === 'gestational' && edge.gestationalParent), true);
assert.equal(edges.some(edge => edge.parentCharacterId === 'legal' && edge.type === 'legal'), true);
assert.equal(edges.some(edge => edge.parentCharacterId === 'intended'), false, 'intended parent is not silently made legal or biological parent');
assert.equal(api.rgsRecordBirth(S, { id: 'birth-1', pregnancyId: 'pregnancy-1', childCharacterId: 'child-1' }, { eventId: 'evt-birth-1' }).duplicate, true);

// Multiple birth records may share a gestation group without conflating child identities.
const twin = api.rgsRecordBirth(S, { id: 'birth-2', pregnancyId: 'pregnancy-1', childCharacterId: 'child-2', bornAt: 'year-11-day-1', multipleBirthGroupId: 'twins-1' }, { eventId: 'evt-birth-2' });
assert.equal(twin.ok, true);
assert.notEqual(S.rgs.birthsById['birth-1'].childCharacterId, S.rgs.birthsById['birth-2'].childCharacterId);

// A stillbirth can be recorded without fabricating a living character identity.
const stillbirthPregnancy = api.rgsCreatePregnancy(S, { id: 'pregnancy-stillbirth', gestationalParentCharacterId: 'gestator' }, { eventId: 'evt-pregnancy-stillbirth' });
assert.equal(stillbirthPregnancy.ok, true);
const stillbirth = api.rgsRecordBirth(S, { id: 'birth-stillbirth', pregnancyId: 'pregnancy-stillbirth', outcome: 'stillbirth', bornAt: 'year-12-day-1' }, { eventId: 'evt-birth-stillbirth' });
assert.equal(stillbirth.ok, true);
assert.equal(stillbirth.birth.childCharacterId, '');
assert.equal(Object.values(S.rgs.parentageById).some(edge => edge.id.includes('birth-stillbirth')), false);

// Pregnancy outcomes are explicit and terminal transitions cannot be silently overwritten.
const lossPregnancy = api.rgsCreatePregnancy(S, { id: 'pregnancy-loss', gestationalParentCharacterId: 'gestator' }, { eventId: 'evt-pregnancy-loss' });
assert.equal(lossPregnancy.ok, true);
assert.equal(api.rgsUpdatePregnancyOutcome(S, 'pregnancy-loss', 'loss', { eventId: 'evt-loss' }).ok, true);
assert.equal(api.rgsUpdatePregnancyOutcome(S, 'pregnancy-loss', 'completed', { eventId: 'evt-loss-override' }).reason, 'pregnancy_already_resolved');

// Adoption adds adoptive/legal recognition without replacing biological ancestry.
const biological = api.rgsCreateParentage(S, { id: 'bio-adopted-child', parentCharacterId: 'genetic-a', childCharacterId: 'adopted-child', type: 'biological', geneticContribution: true }, { eventId: 'evt-bio-adopted' });
assert.equal(biological.ok, true);
const adoption = api.rgsRecordAdoption(S, { id: 'adoption-1', childCharacterId: 'adopted-child', adoptiveParentCharacterIds: ['adoptive-a','adoptive-b'], effectiveAt: 'year-12', jurisdiction: 'kingdom-x' }, { eventId: 'evt-adoption-1' });
assert.equal(adoption.ok, true);
const adoptedEdges = Object.values(S.rgs.parentageById).filter(edge => edge.childCharacterId === 'adopted-child');
assert.equal(adoptedEdges.some(edge => edge.parentCharacterId === 'genetic-a' && edge.type === 'biological'), true);
assert.equal(adoptedEdges.filter(edge => edge.type === 'adoptive').length, 2);
assert.equal(api.rgsGetAncestors(S, 'adopted-child').some(edge => edge.characterId === 'genetic-a'), true);

// Knowledge is explicitly granted to named recipients only.
assert.equal(api.rgsRecordReproductiveDiscovery(S, { factId: 'birth:birth-1', characterIds: ['gestator','witness'], state: 'known', confidence: 100, source: 'present_at_birth', evidence: ['witnessed birth'] }, { eventId: 'evt-discovery-1', timestamp: 'year-11-day-1' }).ok, true);
assert.equal(api.rgsGetKnowledge(S, 'witness', 'birth:birth-1').state, 'known');
assert.equal(api.rgsGetKnowledge(S, 'intended', 'birth:birth-1'), null);

// Normalization retains the new records and does not fabricate facts for unlisted participants.
api.rgsNormalizeState(S);
assert.equal(S.rgs.conceptionsById['conception-1'].status, 'confirmed');
assert.equal(S.rgs.pregnanciesById['pregnancy-1'].gestationalParentCharacterId, 'gestator');
assert.equal(S.rgs.birthsById['birth-1'].childCharacterId, 'child-1');
assert.equal(S.rgs.birthsById['birth-stillbirth'].outcome, 'stillbirth');
assert.equal(S.rgs.adoptionsById['adoption-1'].adoptiveParentCharacterIds.length, 2);
assert.equal(S.rgs.eventJournal.some(event => event.id === 'evt-birth-1'), true);
console.log('PASS RGS R4.2: conception, gestation, outcomes, multi-birth, distinct parent roles, adoption preservation, scoped knowledge and idempotent events.');
