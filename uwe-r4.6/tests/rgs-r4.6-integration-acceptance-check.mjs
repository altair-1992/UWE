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
  'engine/relationship-reproduction.js', 'engine/relationship-culture.js',
  'engine/relationship-legitimacy.js', 'engine/relationship-dynasty.js'
];
const source = modules.map(file => fs.readFileSync(path.join(root, file), 'utf8')).join('\n');
const context = { Date, Math, String, Number, Object, Array, Set, Map, WeakMap, JSON };
vm.createContext(context);
vm.runInContext(`${source}\n;globalThis.api={
  rgsNormalizeState,rgsCreateRelationship,rgsCreatePartnership,rgsChangePartnershipStatus,
  rgsCreateConception,rgsCreatePregnancy,rgsRecordBirth,rgsSetKnowledge,rgsGetKnowledge,
  rgsGetKinshipBetween,rgsAssessLegitimacy,rgsUpsertHouse,rgsUpsertSuccessionTitle,
  rgsCreateInheritanceClaim,rgsAssessSuccession,rgsRecordSuccessionRuling,
  rgsCreateParentageClaim,rgsQueueDomainEvent,rgsMarkDomainEventProcessed
};`, context);
const a = context.api;
const S = { t: 100, char: { name: 'Protagonist' }, rel: {}, npcRecords: {}, party: { playerControlled: [], companions: [] } };
for (const id of ['partner','child','heir']) { S.rel[id] = { name: id }; S.npcRecords[id] = { id, name: id }; }
a.rgsNormalizeState(S);

// Canonical graph and unrestricted partnership facts.
assert.equal(a.rgsCreatePartnership(S, { id:'marriage-1', fromCharacterId:'character:protagonist', toCharacterId:'partner', kind:'marriage', secrecy:{level:'secret'} }, { eventId:'evt-marriage-1' }).ok, true);
assert.equal(a.rgsChangePartnershipStatus(S, 'marriage-1', 'separated', { eventId:'evt-marriage-separate' }).ok, true);
assert.equal(S.rgs.relationshipsById['marriage-1'].partnership.status, 'separated');

// Reproductive event -> explicit, typed parentage -> automatic kinship.
assert.equal(a.rgsCreateConception(S, { id:'conception-1', participantCharacterIds:['character:protagonist','partner'], geneticContributorIds:['character:protagonist','partner'], mechanism:'natural' }, { eventId:'evt-conception-1' }).ok, true);
assert.equal(a.rgsCreatePregnancy(S, { id:'pregnancy-1', conceptionId:'conception-1', gestationalParentCharacterId:'partner', geneticContributorIds:['character:protagonist','partner'], legalParentCharacterIds:['character:protagonist','partner'] }, { eventId:'evt-pregnancy-1' }).ok, true);
const birth = a.rgsRecordBirth(S, { id:'birth-1', pregnancyId:'pregnancy-1', childCharacterId:'child', outcome:'live_birth' }, { eventId:'evt-birth-1' });
assert.equal(birth.ok, true);
assert.equal(S.rgs.parentageById[birth.birth.parentageIds[0]].childCharacterId, 'child');
assert.ok(a.rgsGetKinshipBetween(S, 'character:protagonist', 'child').relations.some(x => x.code === 'child'));

// World truth and character knowledge remain distinct.
assert.equal(a.rgsSetKnowledge(S, { characterId:'heir', factId:'secret-parentage', state:'suspected', confidence:35, evidence:['A sealed letter'] }).ok, true);
assert.equal(a.rgsGetKnowledge(S, 'heir', 'secret-parentage').state, 'suspected');
assert.equal(a.rgsGetKnowledge(S, 'partner', 'secret-parentage'), null);

// Legitimacy and inheritance are contextual assessments, not biological mutations.
assert.equal(a.rgsAssessLegitimacy(S, { id:'legit-1', childCharacterId:'child', jurisdiction:'north' }, { id:'north-law', version:'1', rules:[] }, { eventId:'evt-legit-1' }).ok, true);
assert.equal(a.rgsUpsertHouse(S, { id:'house-1', name:'House One' }).ok, true);
assert.equal(a.rgsUpsertSuccessionTitle(S, { id:'title-1', houseId:'house-1', name:'Seat', currentHolderCharacterId:'character:protagonist' }).ok, true);
assert.equal(a.rgsCreateInheritanceClaim(S, { id:'claim-1', claimantCharacterId:'child', subjectCharacterId:'character:protagonist', houseId:'house-1', titleId:'title-1' }).ok, true);
const succession = a.rgsAssessSuccession(S, { id:'succession-1', houseId:'house-1', titleId:'title-1', subjectCharacterId:'character:protagonist' }, { id:'house-law', version:'1', successionRules:[{ id:'direct-child', priority:1, successionRank:1, outcome:'eligible', when:{ relationshipClassesAny:['child'] } }] }, { eventId:'evt-succession-1' });
assert.equal(succession.ok, true);
assert.equal(S.rgs.successionTitlesById['title-1'].currentHolderCharacterId, 'character:protagonist', 'assessment cannot transfer title');
assert.equal(a.rgsRecordSuccessionRuling(S, { id:'ruling-1', assessmentId:'succession-1', successorCharacterId:'child', decision:'confirmed' }, { eventId:'evt-ruling-1' }).ok, true);
assert.equal(S.rgs.successionTitlesById['title-1'].currentHolderCharacterId, 'child');

// Durable queue, idempotency, JSON save/reload and all projections survive normalization.
assert.equal(a.rgsQueueDomainEvent(S, { id:'pending-1', type:'test.pending', payload:{safe:true} }).ok, true);
assert.equal(a.rgsQueueDomainEvent(S, { id:'pending-1', type:'test.pending' }).duplicate, true);
assert.equal(a.rgsMarkDomainEventProcessed(S, 'pending-1', { accepted:true }).ok, true);
const saved = JSON.parse(JSON.stringify(S));
a.rgsNormalizeState(saved, { migrateLegacy:false });
assert.equal(saved.rgs.relationshipsById['marriage-1'].partnership.status, 'separated');
assert.equal(saved.rgs.birthsById['birth-1'].childCharacterId, 'child');
assert.equal(saved.rgs.parentageById[birth.birth.parentageIds[0]].childCharacterId, 'child');
assert.equal(saved.rgs.knowledgeById['heir|secret-parentage'].state, 'suspected');
assert.equal(saved.rgs.legitimacyAssessmentsById['legit-1'].childCharacterId, 'child');
assert.equal(saved.rgs.successionTitlesById['title-1'].currentHolderCharacterId, 'child');
assert.ok(saved.rgs.eventJournal.some(e => e.id === 'evt-birth-1'));
assert.equal(saved.rgs.pendingEvents.length, 0);

// Runtime source integration: one Creation Studio party-link editor and every RGS module included.
const main = fs.readFileSync(path.join(root, 'main.js'), 'utf8');
for (const file of modules) assert.ok(main.includes(`//@include ${file}`), `main.js must include ${file}`);
assert.ok(main.includes('＋ Link party member'));
assert.ok(main.includes('The other character automatically receives the reciprocal role'));
assert.ok(main.includes('pendingPartyRelationship'));
console.log('PASS RGS R4.6 integration: canonical graph, partnerships, reproduction-to-parentage, kinship, scoped knowledge, legitimacy, succession rulings, durable events, JSON reload and Creation Studio source integration.');
