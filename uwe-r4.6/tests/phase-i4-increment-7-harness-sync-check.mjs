import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const storage = fs.readFileSync(path.join(root, 'core/storage.js'), 'utf8');
const generated = fs.readFileSync(path.join(root, 'tests/phase-i4-increment-7-indexeddb-acceptance.html'), 'utf8');
const template = fs.readFileSync(path.join(root, 'tests/phase-i4-increment-7-indexeddb-acceptance.template.html'), 'utf8');
function extract(start, end) {
  const a = storage.indexOf(start);
  const b = storage.indexOf(end, a);
  assert.ok(a >= 0 && b > a, `source helper exists: ${start}`);
  return storage.slice(a, b).trimEnd();
}
assert.ok(template.includes('__OPEN_IDB__') && template.includes('__REPLACE_CAMPAIGN_DATA__'), 'template has both generation placeholders');
assert.ok(generated.includes(extract('    function openIDB() {', '    // IndexedDB write, one record')), 'browser page embeds the exact current openIDB helper');
assert.ok(generated.includes(extract('    async function replaceCampaignData(next, nextState, previous = {}, expectedRevision) {', '    // Atomic optimistic compare-and-write')), 'browser page embeds the exact current campaign replacement helper');
assert.ok(generated.includes("const backend = 'indexeddb_only'"), 'test exercises strict IndexedDB-only behavior');
assert.ok(generated.includes("name:'invalid row without keyPath id'"), 'test injects a keyPath failure to force a transaction abort');
assert.ok(generated.includes('closing and reopening the database connection'), 'test checks persistence across a cold database reconnect');
assert.ok(generated.includes("k==='cfg'"), 'test checks unrelated settings preservation');
console.log('PASS I4 Increment 7: browser harness is synchronized to the exact current storage helpers and includes abort, commit, settings-preservation, and reconnect checks');
