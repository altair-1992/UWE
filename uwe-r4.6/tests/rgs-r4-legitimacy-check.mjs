import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const files = ['engine/relationship-schema.js','engine/relationship-events.js','engine/relationship-graph.js','engine/genealogy-engine.js','engine/relationship-knowledge.js','engine/relationship-culture.js','engine/relationship-legitimacy.js','engine/relationship-kinship.js','engine/relationship-dynasty.js'];
const source = files.map(file => fs.readFileSync(path.join(root, file), 'utf8')).join('\n');
const context = { Date, Math, String, Number, Object, Array, Set, Map, JSON };
vm.createContext(context);
vm.runInContext(`${source}\n;globalThis.api={rgsNormalizeState,rgsCreateParentage,rgsCreatePartnership,rgsAssessLegitimacy,rgsGetLegitimacyAssessment,rgsGetLatestLegitimacyAssessment,rgsGetAncestors,rgsDisputeParentage,rgsChangePartnershipStatus,rgsGetLegitimacyAssessmentForViewer,rgsSetKnowledge};`, context);
const api = context.api;
const S = { t: 'year-10', char: { name: 'Protagonist' }, rel: {}, npcRecords: {}, party: { playerControlled: [], companions: [] } };
for (const id of ['parent-a','parent-b','child','adoptive-parent','unknown-parent']) { S.rel[id] = { name: id }; S.npcRecords[id] = { id, name: id }; }
api.rgsNormalizeState(S);
assert.equal(S.rgs.schemaVersion, 4, 'R4.4 adds schema v4 state');

const p1 = api.rgsCreateParentage(S, { id: 'bio-parent-a', parentCharacterId: 'parent-a', childCharacterId: 'child', type: 'biological', geneticContribution: true, legalRecognition: 'recognised', socialRecognition: 'recognised', inheritanceEligible: false }, { eventId: 'evt-bio-a' });
const p2 = api.rgsCreateParentage(S, { id: 'bio-parent-b', parentCharacterId: 'parent-b', childCharacterId: 'child', type: 'biological', geneticContribution: true, legalRecognition: 'recognised', socialRecognition: 'recognised' }, { eventId: 'evt-bio-b' });
assert.equal(p1.ok && p2.ok, true);
assert.equal(api.rgsCreatePartnership(S, { id: 'parent-marriage', fromCharacterId: 'parent-a', toCharacterId: 'parent-b', kind: 'marriage', policy: { id: 'old-culture', recognitionRules: [{ relationshipType: 'marriage', status: 'recognised' }] } }).ok, true);

const policy = { id: 'kingdom-law', version: '3.2', defaultLegitimacyStatus: 'unknown', legitimacyRules: [
  { id: 'contested-if-dispute', priority: 100, status: 'contested', when: { hasDisputedParentage: true }, reasons: ['A relevant parentage assertion is disputed.'] },
  { id: 'recognised-marriage-child', priority: 50, status: 'legitimate', when: { jurisdiction: 'kingdom', cultureId: 'court-culture', houseId: 'house-a', requireAnyParentage: true, requireRecognisedPartnership: true, parentageTypesAny: ['biological'] }, reasons: ['The applicable house and jurisdiction recognise the parent partnership.'] },
  { id: 'adopted-recognised', priority: 10, status: 'legitimate', when: { jurisdiction: 'kingdom', parentageTypesAny: ['adoptive'] }, reasons: ['The jurisdiction recognises adoptive parentage for legitimacy.'] }
] };
const first = api.rgsAssessLegitimacy(S, { id: 'legitimacy-1', childCharacterId: 'child', jurisdiction: 'kingdom', cultureId: 'court-culture', houseId: 'house-a', assessedAt: 'year-10' }, policy, { eventId: 'evt-legitimacy-1' });
assert.equal(first.ok, true);
assert.equal(first.assessment.status, 'legitimate');
assert.equal(first.assessment.policy.version, '3.2');
assert.equal(first.assessment.factsSnapshot.parentage.length, 2);
assert.equal(first.assessment.reasons[0], 'The applicable house and jurisdiction recognise the parent partnership.');
assert.equal(S.rgs.parentageById['bio-parent-a'].inheritanceEligible, false, 'legitimacy must not mutate inheritance eligibility');
assert.equal(S.rgs.parentageById['bio-parent-a'].type, 'biological', 'legitimacy must not mutate biological truth');
assert.equal(api.rgsGetLegitimacyAssessment(S, 'legitimacy-1').status, 'legitimate');
assert.equal(api.rgsGetLatestLegitimacyAssessment(S, 'child', { jurisdiction: 'kingdom', houseId: 'house-a' }).id, 'legitimacy-1');
assert.equal(api.rgsAssessLegitimacy(S, { id: 'legitimacy-1', childCharacterId: 'child', jurisdiction: 'kingdom', cultureId: 'court-culture', houseId: 'house-a' }, policy, { eventId: 'evt-legitimacy-1' }).duplicate, true);

// Same child, different jurisdiction/culture/house may have a different result.
const second = api.rgsAssessLegitimacy(S, { id: 'legitimacy-2', childCharacterId: 'child', jurisdiction: 'foreign-realm', cultureId: 'other-culture', houseId: 'house-b', assessedAt: 'year-10', supersedesAssessmentId: 'legitimacy-1' }, policy, { eventId: 'evt-legitimacy-2' });
assert.equal(second.assessment.status, 'unknown', 'no universal default or cross-jurisdiction assumption');
assert.equal(second.assessment.supersedesAssessmentId, 'legitimacy-1');
assert.equal(api.rgsGetLatestLegitimacyAssessment(S, 'child', { jurisdiction: 'kingdom', houseId: 'house-a' }).id, 'legitimacy-1');

// Adoptive legitimacy can be recognised without erasing biological ancestry.
assert.equal(api.rgsCreateParentage(S, { id: 'adoptive-edge', parentCharacterId: 'adoptive-parent', childCharacterId: 'child', type: 'adoptive', legalRecognition: 'recognised' }, { eventId: 'evt-adoptive-edge' }).ok, true);
const third = api.rgsAssessLegitimacy(S, { id: 'legitimacy-3', childCharacterId: 'child', jurisdiction: 'kingdom', cultureId: 'other-culture', houseId: 'house-b' }, policy, { eventId: 'evt-legitimacy-3' });
assert.equal(third.assessment.status, 'legitimate');
assert.equal(api.rgsGetAncestors(S, 'child').some(x => x.characterId === 'parent-a'), true);
assert.equal(api.rgsGetAncestors(S, 'child').some(x => x.characterId === 'adoptive-parent'), true);

// A disputed assertion triggers a contextual contested assessment; it does not resolve the dispute.
assert.equal(api.rgsDisputeParentage(S, 'bio-parent-a', { id: 'parent-dispute', source: 'challenge', evidence: ['counter-document'] }, { eventId: 'evt-parent-dispute' }).ok, true);
const fourth = api.rgsAssessLegitimacy(S, { id: 'legitimacy-4', childCharacterId: 'child', jurisdiction: 'kingdom', cultureId: 'court-culture', houseId: 'house-a' }, policy, { eventId: 'evt-legitimacy-4' });
assert.equal(fourth.assessment.status, 'contested');
assert.equal(S.rgs.parentageById['bio-parent-a'].status, 'disputed');

// Historical assessment uses a partnership that later ended, if the assessment date predates its end.
assert.equal(api.rgsChangePartnershipStatus(S, 'parent-marriage', 'former', { eventId: 'evt-marriage-ended', timestamp: 'year-12' }).ok, true);
const historic = api.rgsAssessLegitimacy(S, { id: 'legitimacy-historic', childCharacterId: 'child', jurisdiction: 'kingdom', cultureId: 'court-culture', houseId: 'house-a', assessedAt: 'year-10' }, policy, { eventId: 'evt-legitimacy-historic' });
assert.equal(historic.assessment.factsSnapshot.partnerships.some(p => p.id === 'parent-marriage' && p.inForceAtAssessment), true);

// Unknown parent claims do not count as established parentage.
const unknownPolicy = { id: 'strict', version: '1', legitimacyRules: [{ id: 'needs-parentage', status: 'legitimate', when: { requireAnyParentage: true } }] };
const noEdge = api.rgsAssessLegitimacy(S, { id: 'legitimacy-no-edge', childCharacterId: 'unknown-parent', jurisdiction: 'kingdom' }, unknownPolicy, { eventId: 'evt-legitimacy-no-edge' });
assert.equal(noEdge.assessment.status, 'unknown');

// Viewer-facing legitimacy snapshots must not expose private assessment records or hidden underlying facts.
S.rgs.parentageById['bio-parent-b'].secrecy = { level: 'secret' };
assert.equal(api.rgsGetLegitimacyAssessmentForViewer(S, 'legitimacy-1', 'unknown-parent'), null,
  'a character who is neither the assessment actor nor subject cannot read a private assessment');
const scoped = api.rgsGetLegitimacyAssessmentForViewer(S, 'legitimacy-1', 'child');
assert.equal(scoped.status, 'unknown', 'hidden underlying parentage withholds the aggregate legitimacy outcome');
assert.equal(scoped.partiallyRedacted, true);
assert.equal(scoped.factsSnapshot.parentage.some(edge => edge.id === 'bio-parent-b'), false,
  'secret parentage is removed from viewer-facing fact snapshots');
assert.equal(scoped.factsSnapshot.parentage.length, 1);
api.rgsSetKnowledge(S, { characterId: 'unknown-parent', factId: 'legitimacy-assessment:legitimacy-1', state: 'known' });
assert.equal(api.rgsGetLegitimacyAssessmentForViewer(S, 'legitimacy-1', 'unknown-parent').partiallyRedacted, true,
  'explicit knowledge of the assessment does not disclose secret facts beneath it');

api.rgsNormalizeState(S);
assert.equal(S.rgs.legitimacyAssessmentsById['legitimacy-1'].status, 'legitimate');
assert.equal(S.rgs.legitimacyAssessmentsById['legitimacy-4'].status, 'contested');
assert.equal(S.rgs.eventJournal.some(event => event.id === 'evt-legitimacy-1'), true);
assert.equal(S.rgs.schemaVersion, 4);
const persisted = JSON.parse(JSON.stringify(S));
api.rgsNormalizeState(persisted);
const persistedProjection = api.rgsGetLegitimacyAssessmentForViewer(persisted, 'legitimacy-1', 'child');
assert.equal(persistedProjection.status, 'unknown', 'viewer-scoped redaction survives JSON save/reload normalization');
assert.equal(persistedProjection.partiallyRedacted, true);
assert.equal(api.rgsGetLegitimacyAssessmentForViewer(persisted, 'legitimacy-1', 'unknown-parent').partiallyRedacted, true,
  'explicit knowledge and hidden underlying facts survive save/reload normalization');
console.log('PASS RGS R4.4: jurisdiction/culture/house-specific legitimacy, explainable policy rules, historical assessments, adoption recognition, disputed parentage, unknown fallback, idempotency, and separation from biology/inheritance.');
