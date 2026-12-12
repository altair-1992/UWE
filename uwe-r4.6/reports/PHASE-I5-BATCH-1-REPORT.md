# Phase I5 Progress Report — Batch 1

**Branch:** `src-r4.6`  
**Batch:** I5.1–I5.3 grouped baseline  
**Status:** Source contracts and CI integration committed; workflow execution evidence pending.

## Work committed

1. **I5 roadmap:** Added `reports/PHASE-I5-ROADMAP.md` with seven stages, dependencies, exit evidence, and acceptance boundaries.
2. **Integration contracts:** Added `tests/phase-i5-integration-simulation-contract-check.mjs`. It checks the canonical world foundation/modifier registries, composition resolver, prerequisite/conflict metadata, save-import preflight, and transactional IndexedDB campaign replacement/conflict signaling.
3. **Simulation boundary contracts:** The same test checks elapsed-time normalization, NPC aging, background simulation toggle, catch-up cap, settlement economy tick tracking, and stock bounds.
4. **Mechanics boundary:** Checks that rule directives, mechanic declarations, compatibility notes and warnings remain explicit; it also protects provider credentials from save import.
5. **CI wiring:** Updated `.github/workflows/uwe-rgs-build.yml` to run the I5 contract test after the I4 suite and to label the packaged app/source archive as Phase I5. Existing lightweight Chromium/CDP and IndexedDB acceptance steps are retained. Playwright was not added.

## Evidence and limits

- The test is source-contract coverage. It does not yet prove deterministic simulation results, every modifier combination, relationship/campaign transition correctness, or mobile device behavior.
- The branch workflow run and generated I5 artifacts have not yet been confirmed for the latest CI configuration. Do not treat the batch as CI-passed until the run reports success.
- Existing RGS regression status is reported separately by its workflow step; packaging success alone is not proof that every RGS regression passed.
- Live provider, owner-supplied historical-save corpus, and physical Android/WebView acceptance remain external gates.

## Next grouped batch

I5.2 runtime simulation fixtures and I5.3 modifier compatibility matrix: execute real simulation state fixtures for repeated elapsed-time calls, disabled background simulation, catch-up boundaries, economy idempotency, and representative valid/invalid modifier combinations. Fix only defects demonstrated by those tests.
