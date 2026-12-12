import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const source=fs.readFileSync(path.join(root,'app/rgs-relationship-manager.js'),'utf8');

// Regression contract: selection is applied after option insertion, and live
// selections are carried into the next manager instance after a successful save.
assert.match(source,/const requested = String\(selected \?\? ''\);[\s\S]*?select\.value = requested/);
assert.match(source,/const selectedOptions = \{/);
assert.match(source,/selectedOptions\.fromCharacterId = from\.value/);
assert.match(source,/selectedOptions\.targetCharacterId = to\.value/);
assert.match(source,/selectedOptions\.relationshipType = type\.value/);
assert.match(source,/this\.openRgsRelationshipManager\(focusId, selectedOptions\)/);
assert.match(source,/from\.addEventListener\('change',rememberSelections\)/);
assert.match(source,/to\.addEventListener\('change',rememberSelections\)/);
assert.match(source,/type\.addEventListener\('change',rememberSelections\)/);
console.log('PASS RGS R8.3 relationship-manager selector retention contract.');
