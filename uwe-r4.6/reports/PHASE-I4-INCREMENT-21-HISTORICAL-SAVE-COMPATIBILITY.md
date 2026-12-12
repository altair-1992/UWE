# UWE v2.0 Beta 2 — Phase I4 Increment 21: Save Envelope Compatibility

**Branch:** `src-r4.6`  
**Scope:** Automated import compatibility contracts for legacy-shaped and current save envelopes.

## Implemented

- Added an executable import test covering a pre-`dataSchema` save envelope with character identity, family members, NPC dossiers, social relationship links, relationship graph data, atlas location, progression, custom campaign fields and turn history.
- Verified that optional entity/codex stores omitted by an older envelope are accepted as empty stores.
- Added a current `uwe-campaign-2.8` envelope test covering state, relationship records, turns, entities, codex and safe preferences.
- Verified that provider credentials, provider URL/routing and model settings remain excluded from imported configuration.
- Verified malformed optional-store data is rejected during preflight without replacing in-memory or persisted campaign state.

## Important limitation

These are synthetic compatibility contract fixtures based on the importer's supported envelope shapes. They are **not** a corpus of actual historical user saves and do not establish compatibility with every prior UWE release. No historical user save files were supplied. Actual historical-file sampling, IndexedDB interruption/reopen, live browser workflow and Android/WebView acceptance remain open.

## Verification

The new test is wired into the Phase I4 GitHub Actions acceptance step. The workflow also builds the standalone HTML, runs the lightweight HTTP + DevTools headless Chromium startup smoke test, and packages the source ZIP and standalone application.

**Phase I4 remains open.** This increment improves automated coverage but does not close the outstanding manual/environment acceptance items.
