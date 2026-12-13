# Phase J4.4 — Remaining Gameplay Mutation Integration Audit

**Branch:** `src-r4.6`  
**Baseline commit:** `bea8fccaa999ea16939032e8a415a8c052d9a5cc`  
**Status:** J4.4 implementation and acceptance tests complete; broader Phase J4 acceptance remains separate.

## Purpose

Continue J4 after the J4.3 migration of core sanitized gameplay effects into the canonical `S.campaignEvents` transaction. This increment must not create another event queue or state root.

## Existing transactional coverage

The current `engine/campaign-command-handlers.js` and `app/prompt-and-patch.js` route the following through `gameplay.patch.batch`:

- Character XP, tension, resource and attribute deltas.
- Atlas place registration and protagonist location.
- Inventory item and technique additions.
- Economy market mood and asset additions.
- RGS relationship creation through the RGS API.

The batch executes against the campaign event candidate state. Unknown or rejected operations abort the whole candidate transaction.

## Baseline direct mutation paths observed before J4.4 migration

The latest `app/prompt-and-patch.js` still performs these effects outside the typed batch:

1. **Special advantage / cheat stage:** validates a one-stage advancement against the character's declared stage list, then updates `S.char.cheat.stage`; milestone notes are also added directly.
2. **Milestones:** `addMilestone(S, ...)` is called directly for AI-proposed milestones.
3. **Relationship compatibility records:** `S.rel[npcId]` is updated directly for bonds, including affection, trust, role, stance, notes and timestamps.
4. **Spouse compatibility:** `syncSpouseRecord` updates family/spouse representations after bond changes.
5. **Family ties:** `ensureFamilyTie` creates family records and hidden social links outside the generic batch.
6. **Children:** `S.family.children` is updated directly.
7. **Style names:** `S.style.names` is normalized and mutated directly.
8. **Next choices:** `S.nextChoices` is assigned directly. This is turn presentation state rather than a durable world consequence and should remain outside the campaign event journal unless its ownership is explicitly changed.

The bond path also writes an entity record through asynchronous `put('ents', ...)`. That durable side effect must not be performed inside a candidate-state handler unless it is moved behind the same transaction boundary or made safely replayable after commit.

## J4.4 implementation order

1. Trace the authoritative RGS APIs and compatibility projection rules for bond creation, affection/trust changes and family ties.
2. Trace genealogy/child creation, spouse synchronization and their persistence contract. Do not create duplicate family or relationship records.
3. Add typed handlers that invoke the existing domain APIs against the candidate aggregate; preserve viewer visibility and knowledge restrictions.
4. Add explicit stable participant IDs and deterministic event IDs. Avoid display-name identity where a canonical ID exists.
5. Keep IndexedDB/entity writes outside handlers until an atomic post-commit/outbox contract exists; ensure retry cannot duplicate or lose durable records.
6. Decide whether cheat-stage advancement is a progression/advantage domain command or remains a specialized bounded API. Preserve its one-stage-only rule.
7. Keep transient `nextChoices` presentation state out of durable campaign consequences.

## Acceptance requirements

- Positive and invalid-input tests for each new command.
- Duplicate event replay does not repeat relationship, family or progression effects.
- Mixed batches commit all candidate changes or none.
- RGS visibility, evidence and viewer-specific knowledge tests remain passing.
- Family/spouse compatibility projections are consistent after save/reload.
- No handler performs IndexedDB or other external side effects before candidate commit.
- Existing RGS, H5, I6–I9, J1–J3, J4 command, standalone smoke and IndexedDB suites remain passing.
- Update the J roadmap only after implementation and CI evidence exist.

## Explicit non-goals

- Do not create a second relationship graph or family tree.
- Do not treat names as canonical identity.
- Do not put UI-only next-choice suggestions into the durable event journal.
- Do not bypass RGS privacy or genealogy validation.
- Do not claim J4 or Phase J complete based only on the presence of handlers.

## Implementation update — 2026-12-13

Initial typed handlers have now been added in `engine/campaign-command-handlers.js`:

- `relationship.update` — routes supported relationship-field changes through `rgsUpdateRelationship` with the campaign event ID.
- `relationship.parentage_create` — routes parent-child/family edges through `rgsCreateParentage`, retaining genealogy validation and visibility.
- `progression.skill_practice` — routes practice through `recordUweSkillPractice` and stamps a stable campaign-derived ID on the practice event for replay recognition.

The J4 command contract test now exercises these handlers in the same atomic batch as the existing character, inventory, economy and relationship-create commands.

### CI result and correction

The first GitHub Actions run reached the J4 test and failed on an existing assertion mismatch: the batch handler returns the specific `unknown_operation` reason, while the test expected the more generic `operation_rejected`. The assertion has been corrected to match the fail-closed behavior. The first run's preceding RGS, H5, I6–I9, J1–J3 suites passed. A new full workflow run after the correction is still required; J4.4 is not yet accepted.

### Remaining J4.4 work

- Route spouse/family compatibility projection changes through canonical RGS state and ensure legacy views are refreshed from that state.
- Decide whether bounded special-advantage stage advancement belongs in a progression command or its existing dedicated API.
- Add save/reload and replay tests against the real RGS/progression modules, not only handler-level test doubles.
- Confirm no external IndexedDB writes occur before campaign event commit.


## CI revalidation trigger

The full source-build workflow is being rerun after the J4.4 handler and test corrections. Release artifacts are to be distributed only from the resulting successful workflow artifact, not from older beta2 dist files.


## CI follow-up — IndexedDB CDP startup race

The J4 command-handler contract suite and grouped I5 integration/simulation/performance suites passed in run 651. The standalone build also completed and passed its headless startup smoke test. The run then failed in the native IndexedDB browser acceptance harness before artifact packaging: CDP reported `Execution context was destroyed` while the harness evaluated the page during its initial document load. The harness now attaches CDP first, explicitly navigates to the acceptance page, and waits for `Page.loadEventFired` before evaluating the test controls. This is a harness synchronization correction; the acceptance scenarios remain enabled and no Playwright dependency is introduced.


## RGS relationship field boundary correction

A deeper check of `rgsNormalizeRelationship` showed that relationship records intentionally normalize identity, status, partnership, secrecy, recognition and notes; they do not persist `affection`, `trust`, `role` or `stance`. Those fields were removed from the `relationship.update` allowlist so a handler cannot report success for values the canonical relationship schema discards. A separate `relationship.social_effect` command now routes bounded affection/trust/respect/resentment/fear deltas through `rgsApplySocialEffects`, using the campaign event ID as the RGS source-event ID for duplicate suppression. The J4 handler contract fixture now checks that separate journal/projection path. Legacy `S.rel` bond projection, spouse/family compatibility and durable entity outbox work remain open pending a full migration design.


## Transactional migration increment — milestones, advantage stage and style names

The patch intake now adds typed operations for `character.milestone_add`, `character.cheat_stage_advance` and `style.name_add` to the existing `gameplay.patch.batch`. Their previous post-batch direct mutation blocks were removed. Milestones retain title deduplication and clock stamping through `addMilestone`; cheat advancement retains the strict one-stage-forward rule against the character's configured stage list; style names retain normalized state initialization and case-insensitive deduplication. The J4 command contract suite now covers all three operations in the same batch as existing gameplay commands. Bonds, spouse/family synchronization and child records remain separate work because their legacy compatibility and identity contracts require further tracing; the asynchronous `ents` write remains deliberately outside handlers.


## Transactional migration increment — bonds, spouse/family links and child records

AI bond patches now enter the campaign batch as `relationship.bond_upsert`. The handler preserves the legacy `S.rel` compatibility record while also creating/updating a canonical RGS relationship, recording affection/trust deltas in the RGS social-effect journal, invoking the existing spouse synchronizer for spouse roles, and invoking the existing family-tie helper when supplied. The old direct bond mutation block was removed from prompt intake. New NPC entity writes are queued in `S.entityWriteOutbox` inside the candidate transaction and drained only after the campaign batch commits; failed IndexedDB writes remain queued for retry on a later accepted patch. The write uses stable NPC IDs, making a retry an upsert rather than a duplicate character.

AI child patches now enter as `family.child_add`. The handler creates stable NPC identity, a compatibility family-child row and a canonical RGS parentage edge of type `social`. This intentionally records the family/parent-child relationship without asserting biological or genetic parentage. Child NPC entity writes share the post-commit outbox. The legacy direct bond and child mutation blocks have been removed from prompt intake. The J4 command contract fixture now covers bond social deltas, spouse compatibility, family-link delegation, child parentage and outbox staging. Full CI validation is pending.


## Additional bond writer migration — narration auto-sync

The separate `syncRelationshipsFromTurn` narration scanner was another direct `S.rel`/spouse/IndexedDB writer. It now produces typed `relationship.bond_upsert` operations and applies them through a deterministic per-turn campaign batch. The shared bond handler retains the scanner's established starting affection/trust values, status and narrative note while applying subsequent deltas. Its entity writes use the same post-commit retryable outbox. `turns.js` skips this scanner when the already-accepted AI patch emitted bond operations, preventing a single turn from applying the same bond increase twice. The scanner no longer initializes or mutates `S.rel` directly.

## Latest CI acceptance

Run `49078941733` passed on commit `cc1d0028f72e670ee0f2a1e45fdb2dc0e6666802`. It includes J4 batch/replay/rollback tests, I5 integration and performance checks, standalone HTML build and headless startup smoke test, plus all three native IndexedDB browser acceptance suites. The artifact was uploaded as `16660823431`. The narration-scanner migration is newer than that run and still requires a fresh full regression before acceptance.


## Narration scanner regression acceptance

The narration-derived bond migration and the `autoBondSync` duplicate-application guard passed the full workflow in run `49079219617` on commit `e98c5c1c00a0d12f3b907489bb96cdc6e8b3fa29`. The workflow passed the J4 command tests, I5 suites, standalone HTML build and headless smoke test, and the three native IndexedDB browser acceptance suites. Artifact `16661656470` contains the standalone app, source archive and test log. The scanner's legacy relationship lookup is now optional-safe when `S.rel` is absent. Remaining direct gameplay work is concentrated on manual relationship editor flows and a final audit of all state mutation paths; J4.4 remains open until those are reviewed and the full persistence/reload path is accepted.


## Manual social/family editor transaction migration — 2026-12-13

Manual social-editor mutations now enter the canonical campaign event queue through `gameplay.manual_social_mutation`. The event handler dispatches only supported typed operations and rejects unsupported mutation types. The editor no longer directly invokes RGS mutation APIs for these actions.

Covered operations:
- Relationship create/update/end.
- Partnership status transitions (separated, former, annulled).
- Confirmed parentage creation and uncertain parentage claims.
- Parentage dispute, correction, notes update and end.
- Parentage correction requires an explicit reason; invalid partnership status values are rejected.

The UI retains the existing confirmation prompts and history-preserving RGS operations. A focused regression fixture covers all ten mutation paths plus invalid correction/status inputs. Legacy source-contract tests were updated to assert campaign transaction routing instead of direct editor API calls.

Commit chain: `f1d4e22` (typed handlers), `cbd8ceb` (editor migration), `aad8491` (regression fixture), `e1256d2` (CI wiring), `320ac1d` (legacy source-contract updates), `aea79b6` (correction validation).

Workflow run `49090226988` completed successfully on commit `aea79b6`. It passed the blocking RGS regression suite, Phase J4 cross-domain contracts, Phase J4.4 NPC lifecycle/profile transaction contracts, I5 integration suites, standalone HTML build, headless Chromium startup, native IndexedDB transaction/reconnect, multi-context upgrade/recovery, cross-tab save-conflict acceptance, and artifact packaging/upload. The editor transaction migration is CI-verified. J4.4 remains open only for the wider cross-application mutation-path audit and any gaps it identifies; the save/reload and browser persistence acceptance suites are now green.


## Cross-application RGS writer audit — 2026-12-13

The follow-on audit found three additional write surfaces beyond the NPC social editor:

- Standalone relationship manager: relationship create/update/end, partnership lifecycle, and parentage create/update/end.
- Knowledge/evidence manager: character knowledge, evidence record/share, parentage claims/disputes/resolution/discovery, and rumour create/transmit/status/correction/retraction.
- Dynasty manager: house/title upsert, inheritance claim creation, and succession assessment.

All three now use the shared `commitRgsMutation` UI adapter and the allow-listed `gameplay.manual_rgs_mutation` campaign event handler. The handler validates operation type, applies the canonical RGS domain service to the campaign event candidate, and the UI persists the accepted result with rollback on save failure. House and succession-title upserts now accept event IDs and append journal entries so they are retry-safe. Relationship-manager partnership status changes use the dedicated partnership lifecycle API, preserving active/separated/former/annulled/unknown history rather than flattening the status into a generic record update. Combined detail/status changes execute as one campaign transaction with distinct domain journal IDs. Relationship subtype edits are included in the typed update allowlist.

The app-source audit covered the RGS-capable app modules and found no remaining direct manual RGS mutation calls in the migrated editors. Read-only RGS resolution, normalization and query calls remain direct by design.

Regression additions: `phase-j4.4-rgs-admin-mutation-transaction-check.mjs` covers knowledge, evidence, parentage, rumour, relationship, partnership, house, title, inheritance and succession command dispatch, and rejects unsupported command types. Legacy UI tests now mock the transaction adapter and continue to verify persistence, rollback and visibility boundaries.

Workflow run `49091552971` completed successfully on commit `7824856`. It passed the blocking RGS suite, J4 cross-domain and J4.4 transaction contracts, I5 integration/runtime checks, standalone HTML build, headless Chromium smoke test, IndexedDB transaction/recovery, cross-tab save-conflict acceptance, and source/app packaging.


## J4.4 final acceptance — 2026-12-13

The baseline mutation paths listed above were migrated in successive increments. In addition to the gameplay patch handlers, all manually invoked RGS mutation surfaces in the application were audited and routed through campaign transactions:

- NPC social editor: bond update, relationship create/update, parentage create/claim/dispute/correct/update/end, relationship end and partnership lifecycle.
- Standalone RGS relationship manager: relationship and partnership updates, relationship end, parentage create/update/end.
- RGS knowledge/evidence manager: character knowledge, evidence record/share, parentage claim/dispute/resolution/discovery, rumour create/transmit/status/correction/retraction.
- Dynasty manager: house/title upsert, inheritance claim creation and succession assessment.

The shared manual RGS transaction handler is allow-listed. It applies existing RGS/dynasty domain APIs to the campaign event candidate; unsupported operations fail closed. House/title upserts are event-ID idempotent and journaled. The UI adapters save accepted state and restore the previous aggregate if persistence fails. No direct manual RGS mutation API calls remain in the audited application editor modules; read-only resolution, normalization and query calls remain direct.

**Final verification:** workflow run `49091552971` completed successfully on commit `7824856d36e2dbcd4f60d31dae893abdaf6cab67`. The run passed the blocking RGS regression suite, Phase J4/J4.4 contracts, I5 integration/runtime checks, standalone HTML build, headless Chromium smoke test, native IndexedDB transaction/reconnect, multi-context upgrade/recovery, cross-tab save-conflict acceptance, and app/source artifact packaging.

**J4.4 is accepted.** This does not mark all of Phase J4 or Phase J complete: the remaining J4 system-integration scope and its final aggregate acceptance still need to be reconciled against the official roadmap.
