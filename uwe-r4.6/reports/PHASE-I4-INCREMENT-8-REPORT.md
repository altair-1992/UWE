# UWE v2.0 Beta 2 — Phase I4 Increment 8

## Status
**Runtime acceptance coverage added; Phase I4 remains open.** This increment adds executable regression tests for campaign launch and AI proposal application. It does not change production gameplay or Creation Studio runtime behavior.

## Implementation
Added `tests/phase-i4-increment-8-runtime-acceptance-check.mjs`. The test extracts and executes the actual `launchCampaignFromDraft()` and `applyCreationProposal()` implementations from `main.js` in isolated VM contexts with controlled persistence/app dependencies.

### Campaign launch scenarios
1. Successful launch: candidate campaign records are committed before `app.save()` and gameplay `app.play()`.
2. Post-commit save failure: prior campaign records, in-memory campaign state and undo history are restored; gameplay does not start.
3. Persistent rollback failure: in-memory state is restored and the thrown error explicitly reports incomplete rollback and the recovery warning.
4. Existing codex records are passed through to the campaign replacement helper.

### AI proposal scenarios
1. Only explicitly selected proposal fields are applied.
2. Unchecked fields remain unchanged.
3. Protagonist identity and background data remain intact.
4. The accepted world-name value is reflected in the corresponding draft field.
5. The proposal is cleared after application.

## Automated verification
- `.mjs` test files executed: **51/51 passed**.
- JavaScript/MJS syntax checks: **188/188 passed**.
- New runtime acceptance test: passed.
- Production standalone build: passed.
- Two consecutive production builds: byte-identical.
- ZIP integrity: verified.
- Standalone HTML SHA-256: `d62d3d06e90c7daf9a2e85c70fa6dccf066af743146157dcd9b93c8c65624cfe`.

## Browser execution status
A Chromium headless attempt again timed out before returning a DOM snapshot (exit 124; output file empty). Therefore native IndexedDB browser acceptance and the full interactive Creation Studio remain **not executed** in this environment. The Increment 7 browser harness remains included at `tests/phase-i4-increment-7-indexeddb-acceptance.html` and should be run in a normal desktop browser.

## Remaining I4 acceptance gates
- Run the Increment 7 IndexedDB harness in a real desktop browser.
- Exercise Guided, Custom, AI-assisted and Quick Start through the actual app UI.
- Test AI proposal acceptance/rejection in the UI, including draft persistence after mode switches.
- Validate representative real historical campaign saves (none were supplied).
- Test desktop/mobile layout and Android device behavior (no Android device was available).
- Reconcile and fix any defects before I4 closure.

## Release decision
**Phase I4 remains open. Do not start I5 yet.** Increment 8 increases runtime regression coverage but is not a substitute for native browser, real-save or device acceptance.
