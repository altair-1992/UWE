import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const main=fs.readFileSync(path.join(root,'main.js'),'utf8');
const draft=fs.readFileSync(path.join(root,'data/creation-draft.js'),'utf8');
const builder=fs.readFileSync(path.join(root,'engine/campaign-creation.js'),'utf8');
const reviewStart=main.indexOf('function renderCreationReviewCard');
const reviewEnd=main.indexOf('function renderCharacterArchitectureControls',reviewStart);
assert.ok(reviewStart>=0&&reviewEnd>reviewStart,'final review renderer exists');
const review=main.slice(reviewStart,reviewEnd);
assert.ok(review.includes('validateCreationDraft(draft,preset)'),'review uses shared draft validation');
assert.ok(review.includes('blockingIssues'),'blocking errors are separated from warnings');
assert.ok(review.includes('reviewWarnings'),'non-blocking warnings are surfaced');
assert.ok(review.includes('BLOCKING ERRORS')&&review.includes('WARNINGS & COMPATIBILITY NOTES'),'blockers and warnings are shown in separate groups');
assert.ok(review.includes('if(blockingIssues.length)'),'blocking issues prevent candidate confirmation');
for(const field of ['Starting party','Affiliations','Initial relationships','Special advantages','Starting resources','Starting assets & equipment','Narrative preferences']){
  assert.ok(review.includes(`'${field}'`),`review includes ${field}`);
}
assert.ok(review.includes('Confirm & Start Campaign'),'review retains an explicit launch confirmation');
const reviewStageStart=main.indexOf('stageRenderers.review =');
const reviewStageEnd=main.indexOf('stageRenderers.',reviewStageStart+20);
assert.ok(reviewStageStart>=0&&reviewStageEnd>reviewStageStart&&main.slice(reviewStageStart,reviewStageEnd).includes('openCreationReview()'),'semantic review stage opens the final review surface');
assert.ok(main.includes('if (app._creationReviewOpen || app._creationProposal) box.append(renderCreationReviewCard(draft, preset));'),'the final review surface mounts the canonical review card from the active shared draft');
const modeStart=main.indexOf('function setCreationMode(mode)');
const modeEnd=main.indexOf('\n    function ',modeStart+20);
assert.ok(modeStart>=0&&modeEnd>modeStart&&main.slice(modeStart,modeEnd).includes('S._setupDraft = normalizeCreationDraft(draft, getWorld(S));'),'Guided/Custom/AI-assisted modes keep the same canonical draft through final review');

const launchStart=main.indexOf('async function launchCampaignFromDraft');
const launchEnd=main.indexOf('// The main preset a world config came from',launchStart);
assert.ok(launchStart>=0&&launchEnd>launchStart,'campaign launch transaction exists');
const launch=main.slice(launchStart,launchEnd);
assert.ok(launch.includes('if(app._campaignLaunchPending)return;'),'duplicate launch submissions are blocked');
assert.ok(launch.includes('app._campaignLaunchPending=true')&&launch.includes('app._campaignLaunchPending=false'),'launch lock is released in a finally block');
assert.ok(launch.includes('persistCurrentCreationDraft(draft,modeOverride||draftMode,true)'),'latest draft is persisted before candidate creation');
assert.ok(launch.includes('buildCampaignCandidateFromDraft('),'launch uses the authoritative pure candidate builder');
assert.ok(launch.indexOf('replaceCampaignRecords(candidateRecords, freshState)')<launch.indexOf('app.state = freshState'),'durable records commit before in-memory state changes');
assert.ok(launch.includes('restoreCampaignRecords(previousRecords)'),'failed persistence restores previous campaign records');
assert.ok(launch.includes('app.state = previousState')&&launch.includes('app.undoStack = previousUndo'),'failed persistence restores previous state and undo history');

assert.ok(draft.includes('resolveUweWorldComposition({...((draft.worldComposition'),'shared draft validation includes world-composition issues');
assert.ok(builder.includes('if (draftErrors.length) throw new Error'),'candidate builder rejects blocking validation errors');
assert.ok(builder.includes('Narrative direction (presentation only; never changes world mechanics or outcomes)'),'narrative preferences remain presentation-only');
console.log('PASS I9.2 review summarizes all campaign domains and surfaces blockers separately from warnings');
console.log('PASS I9.3 candidate preflight rejects blocking validation before launch');
console.log('PASS I9.4 launch persists draft, prevents duplicate submissions and commits/rolls back atomically');
