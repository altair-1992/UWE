# B2-R — Relationship Systems Acceptance

**Branch:** src-r4.6  
**Status:** All discovered RGS Node regression tests pass; the regression suite is now a blocking CI gate. Real-browser/mobile and owner-save acceptance remain external release gates.

## Scope reconciled against the branch

The relationship system is not a single relationship list. The accepted source contains the canonical RGS graph and related domains:

- Stable character identity and canonical relationship records.
- Parentage, partnerships, reproduction, kinship propagation, legitimacy and succession.
- Family tree, dynasty management, social history and relationship manager.
- Character-specific knowledge, evidence, rumours, claims, disputes and discovery records.
- Reaction simulation and consequence cascades.
- Event-history continuity and campaign-launch party relationship import.
- Read-only integrity audit.
- Viewer-scoped projections and privacy/knowledge boundaries.
- Persistence, reload, normalization and duplicate-prevention contracts.

## Automated acceptance evidence

### Repository regression runner

scripts/run-rgs-regression.mjs discovers every tests/rgs-*.mjs file, executes them sequentially, and exits non-zero for any failure. It has no accepted baseline exceptions.

Workflow 49069789666 produced:

- **35 passed**
- **0 accepted baseline exceptions**
- **0 unaccepted failures**
- **35 total**

The full regression log includes successful R7.1, R7.2, R7.3, R7.4, R7.5, R7.6, R7.7, R7.8, R7.9, R7.10, R7.11, R7.12 and R8.2/R8.3 checks, in addition to the earlier R0–R6 domain and integration suites.

The RGS regression step was previously marked continue-on-error, which meant a future relationship regression could still allow packaging. That setting has now been removed. The RGS regression runner is a **blocking CI gate** on subsequent commits.

### Key integration and boundary tests

- R7.8 composes the actual schema/identity module with the audit engine and verifies read-only audit behavior, duplicate active relationship detection, ancestry-cycle detection, unknown knowledge owners, invalid evidence/rumour records and malformed stores.
- R7.9 verifies post-party-assembly normalization imports protagonist/companion, player-character, companion/companion, mentor/student, master/disciple and parent/child links into the canonical RGS graph before candidate persistence. Save/reload normalization does not duplicate canonical records.
- R7.10 verifies relationship manager persistence and rollback.
- R7.11 verifies LocalStorage save/reload, IndexedDB-unavailable fallback and fail-closed IndexedDB-only behavior.
- R7.12 verifies secret-aware genealogy, kinship, family tree and dossier projection consistency.
- R8.2/R8.3 verify that rumour, parentage, social and dynasty projections respect viewer-specific knowledge and evidence boundaries.
- The same workflow also passed the Creation Studio campaign-builder, campaign-launch rollback, native IndexedDB transaction/reconnect, I6 starting context, I7 special advantages and I8 narrative preference persistence checks.

### Browser and persistence evidence

Workflow 49069789666 also passed:
- Standalone HTML build and headless Chromium application smoke test.
- Native IndexedDB campaign replacement, injected transaction failure, stale revision rejection and database reconnect.
- Starting affiliations, party relationships, resources, special advantages and narrative preferences surviving campaign save/reload.

These tests prove browser storage and app startup behavior; they do not prove every RGS UI interaction has been manually exercised in a full browser session.

## Remaining external acceptance

The following are still required before describing Beta 2 as release-ready:

1. Exercise the relationship dossier, family tree, dynasty view, relationship manager and Knowledge & Evidence actions in a supported full browser.
2. Reproduce the reported Link Party Member user interaction in the live Creation Studio, launch the campaign, and inspect the resulting RGS graph in the dossier.
3. Test representative historical owner saves and migration/import/export round-trips.
4. Verify Android WebView/mobile layout and persistence behavior.
5. Confirm live AI-provider prompts do not reveal hidden relationship, evidence, rumour or parentage knowledge.

## Decision

**RGS automated acceptance is closed on src-r4.6.** The relationship system has 35/35 discovered Node regressions passing with no accepted exceptions, and the RGS regression runner is now blocking CI. This does not close the separate real-browser, Android/mobile, historical-save or live-provider release gates, and it does not by itself close the remaining Phase H/Beta 2 integration work.