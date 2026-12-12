import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const source = fs.readFileSync(path.join(root, 'app/character-relationship-dossier.js'), 'utf8');
function element(tag) {
  return {
    tag, children: [], style: {}, attributes: {}, listeners: {},
    setAttribute(key, value) { this.attributes[key] = value; },
    addEventListener(key, fn) { this.listeners[key] = fn; },
    append(...items) { this.children.push(...items); },
    focus() {}, remove() {},
    set textContent(value) { this._text = String(value); },
    get textContent() { return this._text || this.children.map(item => item?.textContent || '').join(' '); }
  };
}
const document = { body: element('body'), createElement: element };
const S = {
  t: 100, char: { name: 'Ari' },
  party: { playerControlled: [{ id: 'character:protagonist', identity: { name: 'Ari' } }], companions: [] },
  npcRecords: {}, rel: {},
  rgs: {
    relationshipsById: {}, parentageById: {}, knowledgeById: {
      'character:protagonist|relationship:secret-known': { factId: 'relationship:secret-known', state: 'known', confidence: 100 },
      'character:protagonist|fact:known-secret-event': { factId: 'fact:known-secret-event', state: 'believed', confidence: 80 }
    },
    rumoursById: {}, evidenceById: {},
    emotionalStateByCharacterId: { 'character:protagonist': { stress: 12, joy: 4 } },
    emotionalEffectJournal: {
      e1: { id: 'e1', characterId: 'character:protagonist', sourceEventId: 'event:comfort', effects: { stress: -5 }, timestamp: '90' }
    },
    socialDynamicsById: {
      pair: { id: 'pair', fromCharacterId: 'character:protagonist', toCharacterId: 'npc:friend', trustDelta: 8, affectionDelta: 3 }
    },
    socialEffectJournal: {
      s1: { id: 's1', sourceEventId: 'event:trust', fromCharacterId: 'character:protagonist', toCharacterId: 'npc:friend', effects: { trustDelta: 8 }, timestamp: '91' }
    },
    reactionsById: {
      r1: { id: 'r1', characterId: 'character:protagonist', reactionType: 'reconcile', status: 'acted', createdAt: '92', outcome: 'Apologised', sourceEventId: 'event:trust' }
    },
    eventJournal: [
      { id: 'event:comfort', type: 'relationship.emotional.changed', timestamp: '90', actorCharacterId: 'character:protagonist', payload: { participantCharacterIds: ['character:protagonist'] }, visibility: 'public' },
      { id: 'event:trust', type: 'relationship.trust.changed', timestamp: '91', actorCharacterId: 'character:protagonist', payload: { participantCharacterIds: ['character:protagonist'] }, visibility: 'public' },
      { id: 'event:known-secret', type: 'relationship.secret.discovered', timestamp: '92', actorCharacterId: 'character:protagonist', payload: { factId: 'fact:known-secret-event', participantCharacterIds: ['character:protagonist'] }, visibility: 'secret' },
      { id: 'event:hidden-secret', type: 'relationship.secret.discovered', timestamp: '93', actorCharacterId: 'character:protagonist', payload: { factId: 'fact:unknown-secret', participantCharacterIds: ['character:protagonist'] }, visibility: 'secret' },
      { id: 'event:private-known', type: 'relationship.private.disclosed', timestamp: '94', actorCharacterId: 'npc:friend', payload: { subjectCharacterId: 'character:protagonist' }, visibility: 'private' }
    ]
  }
};
const original = JSON.stringify(S);
const app = { state: S };
const context = {
  app, document, notify() {},
  rgsEnsureState: state => state.rgs,
  rgsResolveCharacterId: (_state, id) => id === 'character:protagonist' ? { ok: true, id } : { ok: false },
  rgsListRelationships: () => [
    { id: 'public-edge', fromCharacterId: 'character:protagonist', toCharacterId: 'npc:friend', type: 'friend', status: 'active', secrecy: { level: 'public' } },
    { id: 'secret-known', fromCharacterId: 'character:protagonist', toCharacterId: 'npc:secret', type: 'parent', status: 'active', secrecy: { level: 'secret' } },
    { id: 'secret-hidden', fromCharacterId: 'character:protagonist', toCharacterId: 'npc:hidden', type: 'parent', status: 'active', secrecy: { level: 'secret' } }
  ],
  rgsGetKinshipNetwork: (_state, _id, options) => { assert.equal(options.includeSecret, false); return { ok: true, members: [] }; },
  rgsGetKnowledge: state => Object.values(state.rgs.knowledgeById),
  normalizeUweCharacter: value => value
};
new Function(...Object.keys(context), source)(...Object.values(context));
app.openCharacterRelationshipDossier('character:protagonist');
assert.equal(document.body.children.length, 1);
const rendered = document.body.children[0].textContent;
for (const label of ['Emotional history', 'Trust, affection & respect history', 'NPC reaction history', 'Recorded event history']) {
  assert.ok(rendered.includes(label), `dossier includes ${label}`);
}
assert.ok(rendered.includes('event:known-secret'), 'known secret event is visible');
assert.ok(rendered.includes('event:private-known'), 'private event involving the character is visible');
assert.ok(!rendered.includes('event:hidden-secret'), 'unknown secret event is hidden');
assert.ok(rendered.includes('secret-known'), 'known secret relationship is visible');
assert.ok(!rendered.includes('secret-hidden'), 'unknown secret relationship is hidden');
assert.ok(rendered.includes('Apologised'), 'NPC reaction outcome is shown');
assert.ok(rendered.includes('trustDelta'), 'social change history is shown');
assert.ok(rendered.includes('stress'), 'emotional history is shown');
assert.equal(JSON.stringify(S), original, 'history view does not mutate campaign state');
console.log('RGS R7.4 social history and knowledge-gated visibility check: PASS');
