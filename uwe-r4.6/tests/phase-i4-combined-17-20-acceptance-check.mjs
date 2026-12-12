import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');
const storage = read('core/storage.js');
const saveIO = read('app/save-io.js');
const providers = read('ai/providers.js');
const migration = read('engine/character-system.js');
const css = read('styles.css');

// I4.17 — campaign persistence/recovery contracts.
assert.match(storage, /db\.transaction\(stores, 'readwrite'\)/, 'IndexedDB replacement is a single multi-store write transaction');
assert.match(storage, /async function replaceCampaignData\(/, 'atomic campaign replacement helper exists');
assert.match(saveIO, /snapshotCampaignRecords\(/, 'fallback campaign replacement snapshots existing records');
assert.match(saveIO, /restoreCampaignRecords\(/, 'fallback campaign replacement has rollback');
assert.match(saveIO, /automatic rollback also failed/, 'rollback failure is explicitly surfaced');
assert.match(saveIO, /_recoveryMode/, 'recovery mode is represented in application state');
assert.match(saveIO, /exportRecoveryBackup/, 'raw recovery export is available');
assert.match(saveIO, /Export the raw Recovery Backup before importing/, 'recovery data is protected until backup export');
assert.match(saveIO, /64 MB import safety limit/, 'save import has a size guard');
assert.match(saveIO, /Never import API credentials or provider routing\/model settings/, 'untrusted save cannot replace provider credentials');
assert.match(saveIO, /rollback needs attention/, 'failed import rollback is surfaced');
console.log('PASS I4.17 source contracts: atomic IndexedDB replacement, fallback snapshots, rollback, recovery backup and guarded restore');

// I4.18 — provider integration/error-handling contracts.
// These are deterministic source checks; they do not claim a live provider call.
assert.match(providers, /new AbortController\(\)/, 'provider requests are abortable');
assert.match(providers, /AI request timed out after/, 'timeout errors are actionable');
for (const provider of ['gemini', 'anthropic']) assert.ok(providers.includes(`prov === '${provider}'`), `${provider} adapter exists`);
assert.match(providers, /\/chat\/completions/, 'OpenAI-compatible adapter exists');
assert.match(providers, /Gemini HTTP \$\{res\.status\}/, 'Gemini HTTP failures propagate');
assert.match(providers, /Anthropic HTTP \$\{res\.status\}/, 'Anthropic HTTP failures propagate');
assert.match(providers, /API HTTP \$\{res\.status\}/, 'OpenAI-compatible HTTP failures propagate');
assert.match(providers, /returned an empty response; the turn was not applied/, 'empty provider responses cannot be committed');
assert.match(providers, /Object\.assign\(this\.cfg, origCfg\)/, 'connection test restores prior provider configuration');
assert.match(providers, /finally \{[\s\S]*this\.busy = false/, 'connection test releases busy lock on success or failure');
console.log('PASS I4.18 source contracts: provider adapters, timeout, HTTP/refusal/empty-response handling and configuration restoration');

// I4.19 — historical save migration contracts.
assert.match(migration, /function migrateLegacyUweCharacterRecord\(/, 'legacy profile adapter exists');
assert.match(migration, /unmappedFields/, 'unmapped historical fields are preserved for review');
assert.match(migration, /reviewRequired/, 'ambiguous legacy data is explicitly flagged');
assert.match(migration, /sourceSchema/, 'migration provenance records the source schema');
assert.match(migration, /normalizeUweCharacter\(/, 'migrated records enter canonical normalization');
assert.match(migration, /legacy-state\.char\.characterProfile/, 'canonical profiles are distinguished from legacy records');
console.log('PASS I4.19 source contracts: provenance, unmapped-field review, canonical normalization and legacy/canonical distinction');

// I4.20 — responsive/mobile source contracts. Actual device/WebView behavior remains a manual gate.
assert.match(css, /@media\s*\(max-width:\s*720px\)/, 'tablet/mobile layout breakpoint exists');
assert.match(css, /@media\s*\(max-width:\s*560px\)/, 'narrow phone layout breakpoint exists');
assert.match(css, /@media\s*\(pointer:\s*coarse\)/, 'coarse-pointer interaction styling exists');
assert.match(css, /@media\s*\(prefers-reduced-motion:\s*reduce\)/, 'reduced-motion accessibility styling exists');
assert.match(css, /min-width:\s*0/, 'responsive grid/flex children can shrink without horizontal overflow');
console.log('PASS I4.20 source contracts: phone/tablet breakpoints, touch-pointer and reduced-motion support');
console.log('NOTE: source contracts do not replace live-provider, real browser lifecycle, historical-save corpus or Android WebView/device acceptance.');
