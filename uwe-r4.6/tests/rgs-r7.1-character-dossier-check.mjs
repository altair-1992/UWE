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
    focus() {},
    set textContent(value) { this._text = String(value); },
    get textContent() { return this._text || this.children.map(item => item?.textContent || '').join(' '); }
  };
}
const document = { body: element('body'), createElement: element };
const S = {
  t: 42, char: { name: 'Ari' },
  party: { playerControlled: [{ id: 'character:protagonist', identity: { name: 'Ari', age: 27, gender: 'Unspecified' } }], companions: [] },
  npcRecords: {}, rel: {},
  rgs: {
    relationshipsById: {}, parentageById: {}, knowledgeById: {}, rumoursById: {}, evidenceById: {},
    emotionalStateByCharacterId: { 'character:protagonist': { stress: 60, mood: 'guarded' } },
    emotionalEffectJournal: {
      visible: { id:'visible', characterId:'character:protagonist', sourceEventId:'public-event', effects:{stress:10}, timestamp:'1' },
      hidden: { id:'hidden', characterId:'character:protagonist', sourceEventId:'secret-event', effects:{stress:50}, timestamp:'2' }
    },
    socialDynamicsById: { 'character:protagonist|npc:friend': { id:'character:protagonist|npc:friend', fromCharacterId:'character:protagonist', toCharacterId:'npc:friend', trustDelta:99 } },
    socialEffectJournal: {
      visible: { id:'visible', sourceEventId:'public-event', fromCharacterId:'character:protagonist', toCharacterId:'npc:friend', effects:{trustDelta:5}, timestamp:'1' },
      hidden: { id:'hidden', sourceEventId:'secret-event', fromCharacterId:'character:protagonist', toCharacterId:'npc:friend', effects:{trustDelta:90}, timestamp:'2' }
    },
    eventJournal: [
      { id:'public-event', type:'public.test', visibility:'public', payload:{} },
      { id:'secret-event', type:'secret.test', visibility:'secret', payload:{factId:'secret:unlearned'} }
    ]
  }
};
const original = JSON.stringify(S);
const app = { state: S };
const resolve = (_state, id) => id === 'character:protagonist' ? { ok: true, id } : { ok: false };
const context = {
  app, document, notify() {},
  rgsEnsureState: state => state.rgs,
  rgsResolveCharacterId: resolve,
  rgsListRelationships: () => [{ id: 'rel-1', fromCharacterId: 'character:protagonist', toCharacterId: 'npc:friend', type: 'friend', status: 'active', secrecy: { level: 'public' }, publicRecognition: { status: 'recognised' } }],
  rgsGetKinshipNetwork: () => ({ ok: true, members: [{ characterId: 'npc:friend', relations: [{ label: 'Friend' }] }] }),
  rgsGetKnowledge: () => [{ factId: 'secret:origin', state: 'suspected', confidence: 45, source: 'Witness' }],
  normalizeUweCharacter: value => value,
};
new Function(...Object.keys(context), source)(...Object.values(context));
app.openCharacterRelationshipDossier('character:protagonist');
assert.equal(document.body.children.length, 1, 'dossier overlay opens');
const overlay = document.body.children[0];
const rendered = overlay.textContent;
for (const label of ['Ari', 'Relationship status', 'Related character', 'Nature of relationship', 'Relationship status', 'Manage relationships', 'Direct relationships & history', 'Parentage facts', 'Derived kinship', 'Character knowledge', 'Rumours (separate from established facts)', 'Evidence & provenance (not automatic truth)', 'Emotional state (not partnership status)', 'Social dynamics', 'Recorded event history']) {
  assert.ok(rendered.includes(label), `dossier includes ${label}`);
}
assert.ok(rendered.includes('secret:origin'), 'character knowledge is shown separately');
assert.ok(rendered.includes('stress: 10'), 'emotional state is reconstructed from visible effects only');
assert.ok(!rendered.includes('mood: guarded'), 'unprovenanced aggregate emotional state is not exposed');
assert.ok(rendered.includes('trustDelta: 5'), 'social dynamics are reconstructed from visible effects only');
assert.ok(!rendered.includes('trustDelta: 99'), 'stored aggregate social dynamics are not exposed');
assert.equal(JSON.stringify(S), original, 'dossier is read-only and does not mutate campaign state');
console.log('RGS R7.1 dossier check: PASS');
