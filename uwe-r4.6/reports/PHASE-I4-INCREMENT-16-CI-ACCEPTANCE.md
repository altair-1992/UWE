# UWE v2.0 Beta 2 — Phase I4 Increment 16: CI CreationDraft and Persistence Acceptance

**Branch:** `src-r4.6`  
**Status:** Source-level CreationDraft, campaign-launch, rollback and storage acceptance contracts are now part of every CI build. Phase I4 remains open.  
**Successful CI run:** [48967131082](https://github.com/altair-1992/UWE/actions/runs/48967131082)

## Scope

After removing Playwright/Chromium from the normal GitHub Actions workflow to reduce build time, bring the existing deterministic Phase I4 acceptance tests into the regular CI pipeline. No browser automation is installed or executed.

## Added CI coverage

The new Phase I4 workflow step executes 14 Node.js tests:

- Shared CreationDraft normalization, validation, extension-field preservation and party round-trip.
- Identity and background contracts, structured education/service history, profile round-trip and Quick Start parity.
- Legacy character migration, provenance, idempotence and checkpoint/mode persistence.
- IndexedDB acceptance harness/source synchronization.
- Campaign launch ordering, rollback and rollback-failure reporting.
- Guided/Custom mode behavior, companion and multi-protagonist stage integration.
- Campaign builder purity, candidate validation and party separation.
- LocalStorage failure propagation and credential-free fallback behavior.
- IndexedDB atomic campaign replacement and injected transaction-failure preservation.

## Verification

- RGS regression: **35 passed / 0 accepted baseline exceptions / 0 unaccepted failures**.
- Creation Studio and modifier preset contracts passed.
- Phase I3 semantic-stage ownership checks passed.
- All 14 Phase I4 and campaign/storage acceptance scripts passed.
- Standalone HTML build passed.
- Standalone application and complete source ZIP packaging passed.
- GitHub Actions artifact uploaded successfully.

## Browser-test policy

Playwright and Chromium installation/execution have been removed from the standard workflow. The existing HTML IndexedDB harness remains a separate manual/browser acceptance resource; it is not executed by CI.

## Remaining Phase I4 acceptance

- Actual-app interrupted-save/recovery under real browser lifecycle conditions.
- Live AI-provider generation with configured provider/model and error handling.
- Historical campaign save migration and restore using representative real saves.
- Mobile layout and Android WebView/device acceptance.

**Exit assessment:** This increment improves repeatable non-browser CI coverage. It does not replace browser/device acceptance and does not close Phase I4. Do not advance to Phase I5 until the remaining acceptance gates are addressed.
