import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const modules = [
  'engine/relationship-schema.js',
  'engine/relationship-events.js',
  'engine/relationship-graph.js',
  'engine/genealogy-engine.js',
  'engine/relationship-kinship.js',
  'engine/relationship-knowledge.js',
  'engine/relationship-rumours.js'
];
const source = modules.map(file => fs.readFileSync(path.join(root, file), 'utf8')).join('\n');
const context = { Date, Math, String, Number, Object, Array, Set, Map, WeakMap, JSON };
vm.createContext(context);
vm.runInContext(`${source}\n;globalThis.api={rgsNormalizeState,rgsCreateRumour,rgsListRumours,rgsGetKnowledge};`, context);
const api = context.api;
const S = { t: 'year-42', char: { name: 'Protagonist' }, rel: {}, npcRecords: {}, party: { playerControlled: [], companions: [] } };
for (const id of ['custodian', 'informed', 'uninformed', 'public-reader']) {
  S.rel[id] = { name: id };
  S.npcRecords[id] = { id, name: id };
}
api.rgsNormalizeState(S);

const secret = api.rgsCreateRumour(S, {
  id: 'secret-rumour',
  factId: 'parentage:hidden',
  claim: 'A concealed parentage claim exists.',
  createdByCharacterId: 'custodian',
  characterIds: ['informed'],
  secrecy: 'secret'
}, { eventId: 'event-secret-rumour', timestamp: 'year-42-day-1' });
assert.equal(secret.ok, true);

// Normal character views only show rumours the character actually knows.
assert.deepEqual(api.rgsListRumours(S, { characterId: 'uninformed' }).map(x => x.id), []);
assert.deepEqual(api.rgsListRumours(S, { characterId: 'uninformed', includeSecret: true }).map(x => x.id), []);
assert.deepEqual(api.rgsListRumours(S, { characterId: 'informed', includeSecret: true }).map(x => x.id), ['secret-rumour']);
assert.deepEqual(api.rgsListRumours(S, { characterId: 'custodian', includeSecret: true }).map(x => x.id), ['secret-rumour']);

// The trusted, non-character-scoped internal projection may explicitly include secrets.
assert.deepEqual(api.rgsListRumours(S, { includeSecret: true }).map(x => x.id), ['secret-rumour']);
assert.deepEqual(api.rgsListRumours(S).map(x => x.id), []);

// Transmission/disclosure changes only the recipient's view, not world truth.
const knowledge = api.rgsGetKnowledge(S, 'uninformed', 'rumour:secret-rumour');
assert.equal(knowledge, null);
console.log('PASS RGS R8.2: includeSecret cannot bypass character-specific rumour knowledge; trusted unscoped projection remains explicit.');
