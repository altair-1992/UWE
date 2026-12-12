# RGS R7.11 — Persistence and Reload Acceptance

## Scope
Verify that canonical RGS relationship and parentage facts survive campaign storage, a fresh storage context, state normalization, a subsequent edit, another save, and a second reload.

## Implementation
No production-code change was required in this increment. The existing persistence pipeline was exercised:
- `app.save()` serializes the campaign state record.
- `core/storage.js` persists to the selected backend and maintains the LocalStorage mirror where configured.
- Startup loads the saved state record and passes it through `normalizeState()`, which invokes RGS normalization.
- RGS normalization preserves canonical facts and rebuilds derived projections.

## Regression test added
`tests/rgs-r7.11-persistence-reload-check.mjs`

The test uses the actual storage module and RGS domain modules. It covers:
- Create a canonical relationship and biological parentage fact.
- Persist the campaign state.
- Create a fresh storage context with no shared in-memory Map and read the saved record.
- Normalize the restored RGS state and verify relationship, parentage, event journal, revision and derived kinship.
- Update the relationship after reload, save again, and confirm a second fresh context reads the update.
- Exercise LocalStorage-only mode.
- Exercise the default IndexedDB mode with IndexedDB unavailable, verifying its LocalStorage fallback.
- Exercise IndexedDB-only mode with IndexedDB unavailable, verifying it fails closed and does not write a misleading LocalStorage record.

## Verification performed
Fetched source from `src-r4.6` and executed an isolated JavaScript harness against the actual RGS modules and actual `core/storage.js`:
- LocalStorage save -> fresh-context reload -> RGS normalization -> edit -> save -> second reload: PASS.
- Default IndexedDB backend with IndexedDB unavailable -> LocalStorage fallback -> fresh-context reload: PASS.
- IndexedDB-only unavailable -> rejects write and does not fall back: PASS.
- Relationship and parentage counts, RGS revision and derived child kinship remained consistent.

The committed Node test module passed module syntax validation after accounting for its normal `import.meta.url` usage. The harness execution was performed in the tool runtime rather than by running `node --test` in a checked-out repository.

## Limits
- No real browser IndexedDB implementation was available in this execution environment; the IndexedDB-unavailable fallback and strict-mode behavior were tested, not a successful real IndexedDB transaction.
- No browser UI, Android WebView, multi-tab, or physical-device acceptance was performed.
- The full repository Node test suite and GitHub Actions were not run.

## Status
R7.11 storage/reload regression coverage is committed. Actual storage-module execution passed for LocalStorage and IndexedDB-unavailable fallback paths. Real IndexedDB and browser acceptance remain open.
