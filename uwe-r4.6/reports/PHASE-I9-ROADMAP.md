# Phase I9 — Review & Launch

**Branch:** `src-r4.6`  
**Status:** I9.1 source audit baseline recorded; review/preflight and launch hardening implementation underway  
**Dependency:** Phase I8 automated acceptance passed

## Objective

Provide one trustworthy final review of the campaign candidate before launch. Surface blockers separately from non-blocking compatibility guidance, show the selected protagonist/party/starting context/advantages/narrative settings, and commit the validated candidate atomically without losing the previous campaign or the recoverable CreationDraft.

## I9.1 source audit and ownership baseline

| Existing system | Current behavior | I9 decision |
|---|---|---|
| `renderCreationReviewCard()` | Builds a pure campaign candidate and shows a compact summary of world, protagonist, origin, profession, location, faction, progression, rules and opening notes | Expand summary to cover party, affiliations, relationships, advantages, resources/assets and narrative preferences. |
| `validateCreationDraft()` | Checks age, starting situation, party, character references, attribute allocation, adaptive fields and special advantages; composition errors were previously surfaced by the builder only | Include world-composition/narrative compatibility issues in the shared validation result so review can show warnings and blockers before candidate construction. |
| `buildCampaignCandidateFromDraft()` | Pure candidate builder normalizes the draft, validates it, resolves composition and creates a fresh state plus opening prompt | Keep this as the single authoritative preflight/candidate boundary; do not mutate the active campaign during preview. |
| `launchCampaignFromDraft()` | Replaces campaign records/state, saves undo history and rolls back prior records/state on persistence failure before starting play | Preserve atomic commit and rollback; persist the draft before launch and guard duplicate submissions. |
| CreationDraft envelope | Autosave, checkpoints, templates and durable storage are already supported | Ensure the latest draft is persisted before candidate commit so failed launch remains recoverable. |
| `replaceCampaignRecords()` / `restoreCampaignRecords()` | Transactional campaign record replacement with snapshot/restore fallback | Keep the storage transaction authoritative; update in-memory campaign only after durable record replacement succeeds. |

### Current gaps identified

- The final review summary omitted party composition, relationships, affiliations, structured special advantages, starting resources/assets and campaign narrative preferences.
- Review did not present the full blocking/warning issue list; candidate construction could fail with one error message while non-blocking compatibility notes remained hidden.
- World-composition warnings were not part of `validateCreationDraft()`, even though candidate construction resolved them separately.
- Launch already had a rollback boundary, but repeated clicks were not guarded and the latest draft was not explicitly persisted at the launch boundary.
- The existing atomic candidate/record commit should remain the only path into a live campaign; preview must not alter active campaign state.

## Work packages

| Increment | Scope | Exit evidence |
|---|---|---|
| I9.1 | Audit review, shared validation, pure candidate construction and transactional launch. | **Baseline recorded** above. |
| I9.2 | Expand review summary and show blocking errors separately from warnings/compatibility notes. | UI contract verifies all selected campaign domains are visible and blockers prevent launch. |
| I9.3 | Consolidate launch preflight for composition, starting context, advantages, party, progression and narrative preferences. | Negative/positive fixtures prove invalid candidate is rejected before active-state mutation. |
| I9.4 | Harden launch transaction with draft persistence, duplicate-submission guard and rollback guarantees. | Order/transaction tests prove draft saved before candidate commit, records committed before in-memory state, and rollback restores prior state. |
| I9.5 | Verify backup/export/import, save/load, autosave and draft recovery around failed/aborted launch. | Lifecycle acceptance preserves the draft and active campaign across simulated failure. |
| I9.6 | Guided/Custom/AI-assisted review parity and standalone launch acceptance. | UI contract, headless smoke, IndexedDB transaction/reconnect and source packaging pass together. |

## Invariants

- The active campaign is not changed by preview or validation.
- The pure candidate builder is the single source of launch truth.
- Any blocking validation issue prevents launch; warnings remain visible but non-blocking.
- The latest CreationDraft is persisted before campaign replacement.
- Campaign records are durably replaced before in-memory campaign state changes.
- A failed commit restores the previous records, state and undo history.
- Duplicate launch submissions are ignored while a launch is pending.
- AI generation and narrative preferences cannot bypass engine authorization or player agency.
- No Playwright; retain the lightweight Node/Chromium CDP workflow.

## Acceptance

I9 is complete only when review displays the whole candidate and all validation guidance, invalid candidates cannot commit, the launch transaction is tested for commit/rollback/recovery, the latest draft remains recoverable after failure, and the standalone build/regression pipeline passes. Physical-device and live-provider checks remain separate external gates.
