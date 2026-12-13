# RGS R7.10 — Relationship Manager Persistence

## Finding
The R7.5 relationship manager invoked canonical RGS domain operations for create, update and end actions, but it did not call the campaign persistence method afterward. This meant the editor could display a success message and close while the relationship or parentage change existed only in the in-memory campaign state.

The campaign save implementation is `app.save()` in `app/lifecycle.js`; it writes the normalized campaign state through the configured storage backend.

## Change
Updated `app/rgs-relationship-manager.js` so all six mutation paths use one persistence wrapper:
- Create relationship.
- Update relationship.
- End relationship.
- Create parentage.
- Update parentage.
- End parentage.

The wrapper snapshots the complete campaign state before invoking the domain operation, awaits `this.save()`, and only then reports success and refreshes the manager. If the domain operation rejects or persistence throws, the previous campaign snapshot is restored and an error is displayed. The editor is not closed as though the change had succeeded.

All event creation and domain validation remain delegated to the existing canonical RGS operations. The manager does not create parallel relationship stores.

## Test added
`tests/rgs-r7.10-relationship-manager-persistence-check.mjs`

It covers all six mutation paths, verifies that each successful action awaits a campaign save, and simulates a storage quota failure to verify that the in-memory state is rolled back and no unsaved relationship remains.

## Verification performed
Using source fetched from branch `src-r4.6`:
- Manager syntax: PASS.
- Lifecycle save module syntax: PASS.
- New test module syntax: PASS.
- Isolated UI harness: create/update/end relationship all persisted.
- Isolated UI harness: create/update/end parentage all persisted.
- Simulated storage failure: full in-memory campaign state restored.
- Failure message clearly states the unsaved change was rolled back.

These checks use an isolated JavaScript harness with a fake storage save method. They do not constitute an actual browser test or IndexedDB durability test.

## Outstanding acceptance
- Run the test with the repository's actual Node test runner and full regression suite.
- Test against real IndexedDB and LocalStorage fallback.
- Reload the application and verify the saved relationship and parentage facts.
- Verify post-launch dossier and family-tree projections after reload.
- Complete browser and Android interaction testing.

## Status
R7.10 persistence wiring and rollback protection committed to `src-r4.6`. Source-level and isolated UI-harness checks pass; real storage and browser acceptance remain open.


## Subsequent B2-R acceptance update (2026-12-13)

The repository regression runner executed all 35 discovered RGS tests in GitHub Actions workflow `49069789666`: **35 passed, 0 accepted baseline exceptions, 0 unaccepted failures**. This includes this increment's regression test and the later R7/R8 integration, persistence and knowledge-boundary checks. The RGS runner has since been changed from `continue-on-error` to a blocking CI step (commit `578e7405318994e302b8062e7ecc03b33d68dbfe`).

The standalone application smoke test and native IndexedDB transaction/reconnect acceptance also passed in that workflow. Full interactive browser testing, Android/WebView acceptance, representative owner historical-save migration and live-provider privacy checks remain external release gates; the automated result does not claim those manual gates are complete.
