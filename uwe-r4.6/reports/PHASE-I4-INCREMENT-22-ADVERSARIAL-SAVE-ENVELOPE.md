# UWE v2.0 Beta 2 — Phase I4 Increment 22: Adversarial Save Envelope Boundaries

**Branch:** `src-r4.6`  
**Scope:** Reject malformed and ambiguous campaign-store rows before replacing a running campaign.

## Implemented

- Extended the save-envelope compatibility test with independent adversarial cases for turns, entity records and codex records.
- Duplicate IDs are rejected in each store.
- Blank/invalid IDs are rejected in each store.
- Malformed JSON is rejected before mutation.
- Every rejected import is checked against the active in-memory campaign and all persisted campaign stores to confirm no partial replacement occurred.
- The test remains in the GitHub Actions Phase I4 acceptance sequence and therefore runs before standalone build, Chromium smoke test and packaging.

## Compatibility boundary

The fixtures remain synthetic contract cases, not a sample of real user save files. They improve confidence in preflight validation and non-destructive failure behavior, but do not prove compatibility with every historical UWE release.

## Verification

The increment is considered verified only when the branch's GitHub Actions run passes the expanded compatibility test, regression checks, standalone build, lightweight HTTP + DevTools Chromium smoke test and artifact packaging.
