# RGS R7.6 — Knowledge, Evidence, Rumours & Parentage Claims Interface

## Delivered

Added `app/rgs-knowledge-evidence-manager.js`, accessible from the character relationship dossier through **Knowledge & Evidence**.

### Character knowledge
- Lists knowledge records owned by the selected stable character ID.
- Creates or updates known, suspected, believed, unaware and disputed states through `rgsSetKnowledge`.
- Captures confidence and source/explanation.
- Does not infer another character's knowledge from world truth or from a rumour being present in the world.

### Evidence register
- Records evidence with fact ID, type, description, reliability, authenticity, secrecy and provenance through `rgsRecordEvidence`.
- Shares/discloses evidence through `rgsShareEvidence`, retaining engine custody/access checks.
- Evidence is not promoted into established fact by recording, sharing or assessing it.
- The list is scoped to public evidence, evidence held by the selected character, evidence delegated to that character, or evidence for which the character has an explicit discovery record.

### Parentage claims and disputes
- Creates claims with optional parent identity, child, canonical parentage type, claim state, certainty, source and evidence IDs through `rgsCreateParentageClaim`.
- Disputes an active/disputed parentage edge through `rgsDisputeParentage`.
- Resolves claims through the engine's accept, reject or leave-unknown decisions.
- Records character-specific parentage discovery through `rgsRecordParentageDiscovery`.
- The claims list is limited to claims asserted by the selected character or claims explicitly known by that character.
- The dispute selector is limited to active/disputed parentage involving the selected character or explicitly known by that character.
- Accepting a claim is the only UI path here that asks the engine to materialize a parentage fact; rejection and leave-unknown do not create genealogy edges.

### Rumours and transmission
- Creates rumours with fact ID, claim wording, credibility, secrecy and initial recipients.
- Transmits rumours through the engine's sender-knowledge validation, selected channel, recipient belief state and optional wording variant.
- Updates rumour status, creates corrections and retracts rumours through canonical engine functions.
- Rumour listing uses `rgsListRumours` scoped to the selected character's knowledge; it does not reveal every rumour in campaign state.
- Rumours remain separate from evidence and world truth.

## Integration
- Added `app/rgs-knowledge-evidence-manager.js` to `main.js`.
- Added the **Knowledge & Evidence** entry point to the character relationship dossier.
- All mutations delegate to existing RGS domain functions; the UI does not create parallel data stores.

## Test added
- `tests/rgs-r7.6-knowledge-evidence-manager-check.mjs`
- Covers UI-to-domain delegation for knowledge, evidence, parentage claims and rumours.
- Checks actor/character attribution, bundle and dossier integration, and filtering of inaccessible evidence and another character's unknown parentage claim.

## Verification status
- Manager source parsed successfully after the final edits.
- Focused test source parsed successfully.
- Application include and dossier entry point were verified from the committed branch.
- The focused Node test has **not been executed** in this environment.
- Full regression suite, browser interaction, mobile layout, persistence and save/reload acceptance remain pending.
- This increment is an implementation checkpoint, not full R7 acceptance.

## Files
- `app/rgs-knowledge-evidence-manager.js`
- `app/character-relationship-dossier.js`
- `main.js`
- `tests/rgs-r7.6-knowledge-evidence-manager-check.mjs`
- `reports/RGS-R7.6-KNOWLEDGE-EVIDENCE-CLAIMS-REPORT.md`


## Subsequent B2-R acceptance update (2026-12-13)

The repository regression runner executed all 35 discovered RGS tests in GitHub Actions workflow `49069789666`: **35 passed, 0 accepted baseline exceptions, 0 unaccepted failures**. This includes this increment's regression test and the later R7/R8 integration, persistence and knowledge-boundary checks. The RGS runner has since been changed from `continue-on-error` to a blocking CI step (commit `578e7405318994e302b8062e7ecc03b33d68dbfe`).

The standalone application smoke test and native IndexedDB transaction/reconnect acceptance also passed in that workflow. Full interactive browser testing, Android/WebView acceptance, representative owner historical-save migration and live-provider privacy checks remain external release gates; the automated result does not claim those manual gates are complete.
