import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const source = fs.readFileSync(path.join(root, 'app/profiles.js'), 'utf8');

function method(name, nextName) {
  const marker = n => {
    const re = new RegExp(`^      (?:async )?${n}\\(`, 'm');
    const match = re.exec(source);
    return match ? match.index : -1;
  };
  const start = marker(name);
  assert.ok(start >= 0, `method exists: ${name}`);
  const end = nextName === 'saveSettingsToProfile' ? source.indexOf('      // stores current settings', start) : marker(nextName);
  assert.ok(end > start, `next method exists after ${name}`);
  return source.slice(start, end).trim().replace(/,$/, '');
}

const methods = [
  method('sanitizeApiProfile', 'saveApiProfile'),
  method('saveApiProfile', 'applyApiProfile'),
  method('applyApiProfile', 'deleteApiProfile'),
  method('deleteApiProfile', 'saveSettingsToProfile')
].join(',\n');

const harnessSource = `({ ${methods} })`;
if (process.env.DEBUG_METHODS) console.log(harnessSource);
const context = {
  Date,
  Math,
  uiConfirm: async () => true,
  notify: () => {},
  clone: value => structuredClone(value)
};
const api = vm.runInNewContext(harnessSource, context, { filename: 'api-profile-methods.vm.js' });

const profiles = {
  list: [
    { id: 'profile-a', name: 'A', slots: [], apiProfiles: [] },
    { id: 'profile-b', name: 'B', slots: [], apiProfiles: [] }
  ],
  active: 'profile-a',
  activeSlot: ''
};
const app = {
  ...api,
  profiles,
  cfg: { prov: 'openai', url: '', model: 'model-a', key: 'LOCAL-SECRET-A', narrationModel: '', recapModel: '', memoryModel: '', fetchedModels: ['model-a'] },
  ensureProfiles: async () => profiles,
  activeProfile() { return profiles.list.find(x => x.id === profiles.active); },
  persistProfiles: async () => {},
  save: async () => {},
  _confirmResult: true,
  async _confirm(message) { this.lastConfirmation = message; return this._confirmResult; }
};
context.uiConfirm = message => app._confirm(message);

// The sanitizer is an allowlist: secrets and arbitrary hostile fields never survive.
{
  const clean = app.sanitizeApiProfile({
    name: '  Primary  ', prov: 'gemini', url: 'https://api.example.test/v1', model: 'gemini-test',
    narrationModel: 'narrator', recapModel: 'recap', memoryModel: 'memory', fetchedModels: ['one', 2, 'two'],
    key: 'DO-NOT-STORE', apiKey: 'DO-NOT-STORE', __proto__: { polluted: true }, unexpected: 'drop'
  });
  assert.equal(clean.name, 'Primary');
  assert.equal(clean.prov, 'gemini');
  assert.equal(clean.url, 'https://api.example.test/v1');
  assert.deepEqual(Array.from(clean.fetchedModels), ['one', 'two']);
  for (const secret of ['key', 'apiKey', 'unexpected', 'polluted']) assert.equal(secret in clean, false);
  assert.equal(app.sanitizeApiProfile({ url: 'javascript:alert(1)' }).url, '');
  assert.equal(app.sanitizeApiProfile({ prov: 'unknown' }).prov, 'openai');
  console.log('PASS executable API profile sanitizer enforces allowlist, endpoint scheme and provider normalization');
}

// Save a profile and verify the active key is not copied into its stored record.
{
  const id = await app.saveApiProfile('Local setup');
  const stored = profiles.list[0].apiProfiles.find(x => x.id === id);
  assert.ok(stored);
  assert.equal(stored.name, 'Local setup');
  assert.equal('key' in stored, false);
  assert.equal(JSON.stringify(stored).includes('LOCAL-SECRET-A'), false);
  console.log('PASS executable API profile save never stores the active credential');
}

// Applying a saved provider/model changes routing but preserves the local credential.
{
  const id = await app.saveApiProfile('Gemini route');
  app.cfg.prov = 'openai';
  app.cfg.model = 'old-model';
  app.cfg.key = 'LOCAL-SECRET-B';
  profiles.list[0].apiProfiles.find(x => x.id === id).prov = 'gemini';
  profiles.list[0].apiProfiles.find(x => x.id === id).model = 'new-model';
  await app.applyApiProfile(id);
  assert.equal(app.cfg.prov, 'gemini');
  assert.equal(app.cfg.model, 'new-model');
  assert.equal(app.cfg.key, 'LOCAL-SECRET-B');
  console.log('PASS executable API profile application changes routing while preserving the current local key');
}

// A custom endpoint cannot be applied if the user declines its trust confirmation.
{
  const id = await app.saveApiProfile('Custom route');
  const record = profiles.list[0].apiProfiles.find(x => x.id === id);
  record.url = 'https://custom.example.test/v1';
  app.cfg.url = '';
  app.cfg.key = 'LOCAL-SECRET-C';
  app._confirmResult = false;
  const result = await app.applyApiProfile(id);
  assert.equal(result, false);
  assert.equal(app.cfg.url, '');
  assert.match(app.lastConfirmation, /will receive your existing API key/i);
  app._confirmResult = true;
  console.log('PASS executable custom endpoint workflow requires affirmative trust confirmation');
}

// API profile collections are isolated by active user profile and deletion is scoped.
{
  profiles.active = 'profile-a';
  const idA = await app.saveApiProfile('A-only');
  profiles.active = 'profile-b';
  const idB = await app.saveApiProfile('B-only');
  assert.deepEqual(Array.from(profiles.list[0].apiProfiles, x => x.name), ['Local setup', 'Gemini route', 'Custom route', 'A-only']);
  assert.deepEqual(Array.from(profiles.list[1].apiProfiles, x => x.name), ['B-only']);
  await app.deleteApiProfile(idB);
  assert.deepEqual(Array.from(profiles.list[1].apiProfiles), []);
  assert.ok(profiles.list[0].apiProfiles.some(x => x.id === idA));
  console.log('PASS executable API profile collections remain isolated and deletion affects only the active profile');
}
