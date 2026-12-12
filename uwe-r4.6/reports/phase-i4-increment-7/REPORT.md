# UWE v2.0 Beta 2 — Phase I4 Increment 7

## Status
**Native-browser IndexedDB acceptance harness added. Phase I4 remains open.** This is an acceptance-enablement increment; it does not change gameplay or Creation Studio runtime behavior.

## Implementation
1. Added `tests/phase-i4-increment-7-indexeddb-acceptance.html`, a standalone browser test page that executes against native IndexedDB.
2. Added `scripts/build-phase-i4-increment-7-browser-harness.mjs` and a template so the page can be regenerated from the current `core/storage.js` source.
3. The page embeds the actual current `openIDB()` and `replaceCampaignData()` helper implementations rather than hand-written approximations.
4. It uses an isolated test database, `uwe_v15_db_i4_acceptance_test`; it does not open, delete, or modify the normal UWE campaign database.
5. Browser checks cover database creation, failed candidate replacement and transaction abort, preservation of old turns/entities/codex/state after failure, successful atomic replacement, preservation of unrelated settings, and data persistence after closing/reopening the database connection.
6. Added a synchronization test to ensure the embedded browser helpers match the current source implementation.

## Automated verification
- Automated `.mjs` test files: **89/89 passed**.
- JavaScript/MJS syntax checks: **187/187 passed**.
- Browser-harness generation: passed.
- Production standalone build: passed.
- Repeated production build: byte-identical output.
- ZIP integrity: verified.
- Standalone application SHA-256: `d62d3d06e90c7daf9a2e85c70fa6dccf066af743146157dcd9b93c8c65624cfe`.

## Browser execution status
The local Chromium process again failed to produce a DOM snapshot and timed out in this environment. Therefore the new native-browser acceptance page has **not** been executed here, and no real IndexedDB pass is claimed. Open `tests/phase-i4-increment-7-indexeddb-acceptance.html` in a desktop browser (or serve it over localhost) and press **Run IndexedDB acceptance tests**. The page reports each assertion and a final pass/fail result.

## Acceptance boundaries
This harness tests the extracted storage helpers with native browser IndexedDB. It does not exercise the complete UWE app UI, Creation Studio interactions, AI proposal workflows, real historical campaign files, Android touch behavior, or device-specific persistence. Those remain open I4 acceptance gates. No real historical saves were supplied. Android hardware was unavailable.

## Release decision
**Do not close Phase I4 and do not start I5 yet.** First execute the browser harness in a real desktop browser, then complete full app interaction across Guided, Custom, AI-assisted and Quick Start; test launch rollback in-app; validate representative historical saves; and perform Android/mobile acceptance. Record the browser harness output and any defects before making the I4 closure decision.
