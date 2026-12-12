# Phase I4 — Increment 26: cross-tab campaign save conflict protection

## Changes
- Added an optimistic campaign revision record in IndexedDB (`kv/campaignRevision`).
- Campaign state, configuration, profile and revision increment commit in one IndexedDB readwrite transaction.
- A tab with a stale loaded revision is rejected with a specific `UWE_SAVE_CONFLICT` error and reload instruction; its stale write does not commit.
- Added an isolated native-browser acceptance test with two independent same-origin browsing contexts.

## Scope and limitations
- Atomic compare-and-write applies to the IndexedDB backend. The legacy LocalStorage/memory compatibility path performs a revision check but cannot provide equivalent cross-tab atomicity.
- This increment protects the normal application save path. Import/recovery mutation paths still need revision integration before every campaign mutation path can be called conflict-safe.
- The test uses a dedicated database and does not touch a user's campaign database.

## Validation
- Native headless Chromium acceptance checks first-writer commit, stale-writer rejection, unchanged persisted campaign data after rejection, and a successful save after revision refresh.
