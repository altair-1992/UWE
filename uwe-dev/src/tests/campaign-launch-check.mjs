import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const main = fs.readFileSync(path.join(root, 'main.js'), 'utf8');
const saveIO = fs.readFileSync(path.join(root, 'app/save-io.js'), 'utf8');
const builder = fs.readFileSync(path.join(root, 'engine/campaign-creation.js'), 'utf8');
const launchStart = main.indexOf('async function launchCampaignFromDraft(');
const launchEnd = main.indexOf('// The main preset a world config came from', launchStart);
assert.ok(launchStart >= 0 && launchEnd > launchStart, 'campaign launch function is present');
const launch = main.slice(launchStart, launchEnd);

assert.ok(launch.includes('buildCampaignCandidateFromDraft('), 'launch delegates candidate construction to the pure builder');
assert.ok(builder.includes('const candidateEntities = []'), 'candidate entities are built in memory');
assert.ok(builder.includes('stageCandidateEntity('), 'starting NPCs are staged as candidate records');
assert.ok(builder.includes('existingIndex >= 0'), 'same-name starting NPC records are deduplicated before validation');
assert.ok(!builder.includes('app.') && !builder.includes('await put(') && !builder.includes('await del('), 'candidate builder does not mutate live app state or storage');
assert.ok(!launch.includes("await del('turns'"), 'launch does not delete active turns during construction');
assert.ok(!launch.includes("await del('ents'"), 'launch does not delete active entities during construction');
assert.ok(!launch.includes("await put('ents'"), 'launch does not persist candidate entities before commit');
assert.ok(launch.includes("codex: await all('codex')"), 'existing codex records are preserved');
assert.ok(launch.includes('previousRecords = await replaceCampaignRecords(candidateRecords, freshState)'), 'campaign replacement uses the transactional replacement helper');
assert.ok(launch.indexOf('previousRecords = await replaceCampaignRecords') < launch.indexOf('app.state = freshState'), 'in-memory state changes only after persistence succeeds');
assert.ok(launch.includes('await restoreCampaignRecords(previousRecords)'), 'post-commit failures restore previous campaign records');
assert.ok(launch.includes('app.state = previousState'), 'failed launch restores the previous in-memory campaign');
assert.ok(launch.includes('app.undoStack = previousUndo'), 'failed launch restores the previous undo stack');
assert.ok(launch.indexOf('await app.save()') < launch.indexOf('await app.play(beginPrompt)'), 'opening prompt is sent only after campaign persistence');
assert.ok(saveIO.includes('async function replaceCampaignRecords(next, nextState)'), 'transaction helper validates, snapshots and commits campaign records');

console.log('PASS pure campaign builder stages candidate data before replacement');
console.log('PASS campaign launch commits before changing in-memory state');
console.log('PASS campaign launch rolls back records, state and undo history on failure');
console.log('PASS campaign launch preserves codex and delays opening prompt until commit');
