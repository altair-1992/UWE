# UWE v2.0 Beta 2 — Phase I4 Increment 6

## Status
**Acceptance-harness increment implemented; Phase I4 remains open.** This increment adds a cold-restart persistence and migration acceptance contract test, plus static integration checks for Creation Studio paths and campaign-launch rollback safeguards. It does not claim full browser, Android, or real-save acceptance.

## Changes
1. Added `tests/phase-i4-increment-6-acceptance-contract-check.mjs`.
2. The test writes a legacy campaign state and turn record to the LocalStorage backend, creates a fresh storage runtime (discarding the original in-memory cache), and verifies both records reload from persistent bytes.
3. It applies the actual legacy character migration adapter to the restored record and checks identity, age, appearance, attributes, provenance, and source immutability.
4. It checks that the Creation Studio retains the Guided, Custom/Advanced, AI-assisted, and Quick Start routes, plus all four character-detail modes (Quick, Guided, Detailed, Custom).
5. It checks explicit AI proposal accept/discard affordances, IndexedDB transaction-scoped campaign replacement, and campaign launch rollback of persisted records, in-memory state, and undo history.
6. Added test and syntax logs under `reports/phase-i4-increment-6/`.

## Verification
- Automated `.mjs` test files: **88/88 passed**.
- JavaScript/MJS syntax checks: **185/185 passed**.
- Production standalone build: **passed**.
- Deterministic build: **passed**; repeated build output matches byte-for-byte.
- Source archive ZIP integrity: verified.
- Standalone HTML SHA-256: `d62d3d06e90c7daf9a2e85c70fa6dccf066af743146157dcd9b93c8c65624cfe`.
- Cold-restart persistence test covers the LocalStorage backend. It is not a substitute for a real browser IndexedDB test.

## Acceptance limits
- Chromium headless smoke attempt timed out before producing a DOM snapshot. No browser acceptance is claimed.
- Actual IndexedDB save/reload and transaction rollback remain unverified in a real browser.
- Guided, Custom, AI-assisted, and Quick Start paths have source-level contract checks; their full interactive parity has not been browser-tested.
- AI proposal accept/discard is checked at source-contract level only.
- No representative user historical saves were supplied; fixtures are synthetic.
- Android device/touch testing was not available and is not claimed.

## Phase I4 decision
Increment 6 improves automated acceptance coverage and confirms LocalStorage cold-restart behavior plus migration after reload. It does **not** close I4. Before I5, complete: real Chromium/desktop browser interaction, IndexedDB persistence and migration-in-place, launch rollback under injected browser failures, full mode parity, representative historical-save validation, and Android/mobile acceptance. If those gates are intentionally deferred, record them as explicit release blockers and obtain approval before moving on.
