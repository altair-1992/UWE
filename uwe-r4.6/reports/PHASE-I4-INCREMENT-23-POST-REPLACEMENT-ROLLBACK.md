# UWE v2.0 Beta 2 — Phase I4 Increment 23: Post-Replacement Import Rollback

**Branch:** `src-r4.6`  
**Scope:** Verify recovery when a save import fails after campaign records have already been replaced.

## Implemented

- Added a failure-injection contract that lets import preflight and campaign-store replacement complete, then forces the subsequent application save to fail.
- Verifies the importer rejects with the original failure and restores the prior active campaign state.
- Verifies the persisted state record and each campaign record store (turns, entities, codex) match the pre-import snapshot.
- Exercises the existing localStorage-backed harness; it does not claim to simulate IndexedDB transaction aborts or browser process termination.

## Verification

The test is part of the Phase I4 acceptance test file already invoked by GitHub Actions. The workflow also builds standalone HTML, runs the lightweight HTTP + DevTools Chromium startup smoke test, and packages the standalone application and complete source tree.

**Phase I4 remains open.** Actual historical user-save samples, IndexedDB interruption/reopen, extended browser workflows, live provider calls and Android/WebView acceptance remain outstanding.
