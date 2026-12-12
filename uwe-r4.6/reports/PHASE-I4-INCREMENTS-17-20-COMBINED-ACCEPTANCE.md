# UWE v2.0 Beta 2 — Combined Phase I4.17–I4.20 Acceptance Workstream

**Branch:** `src-r4.6`  
**Baseline:** `ca4276614fec79aa1326aff60ebd9a8768958359`  
**Status:** Combined source-contract coverage added to routine CI. Phase I4 remains OPEN.

## Scope combined in this batch

Instead of four separate release increments, this batch adds one consolidated acceptance checkpoint across:

1. **I4.17 — Application persistence and recovery:** atomic IndexedDB replacement, fallback snapshot/rollback, recovery backup and guarded restore contracts.
2. **I4.18 — AI provider reliability:** Gemini, Anthropic and OpenAI-compatible adapter coverage; timeout, HTTP failure, refusal/empty-response handling and configuration restoration.
3. **I4.19 — Historical save compatibility:** legacy profile adapter, provenance, unmapped-field review, canonical normalization and source immutability coverage.
4. **I4.20 — Mobile readiness:** responsive phone/tablet breakpoints, coarse-pointer styling, reduced-motion support and shrink-safe layout contracts.

## Changes in this batch

- Added `tests/phase-i4-combined-17-20-acceptance-check.mjs`.
- Added the combined acceptance script to `.github/workflows/uwe-rgs-build.yml`.
- Kept the normal CI workflow free of Playwright and Chromium.
- Kept standalone HTML generation and complete source ZIP packaging in the workflow.
- Existing detailed behavioral tests remain in the workflow, including campaign rollback, storage runtime, legacy character migration and CreationDraft acceptance.

## What this checkpoint proves

The CI source-contract test checks that the current application source contains the expected recovery, provider, migration and responsive-layout safeguards. Existing deterministic tests continue to exercise rollback and migration behavior.

## Acceptance still required before I4 can close

| Gate | Status |
|---|---|
| Deterministic recovery/rollback contracts | Covered by CI |
| Live AI provider calls with configured credentials/models | Manual acceptance required |
| Actual application IndexedDB interruption/reopen/recovery in a real browser lifecycle | Manual browser acceptance required |
| Representative historical campaign save corpus, import and restore | Fixture/corpus acceptance required |
| Real Android WebView/device layout, touch and persistence | Device acceptance required |

No live provider credentials were available to this source-only change, and no Android device/browser test was run. These are deliberately not reported as passed.

## Build and CI policy

- Routine CI: Node.js regression and source/contract tests only.
- No Playwright or Chromium installation/execution.
- Standalone HTML build remains enabled.
- Complete source ZIP packaging remains enabled.
- Successful workflow run and artifact links must be recorded after GitHub Actions finishes.

## Exit assessment

This combined batch strengthens repeatable CI coverage and consolidates the I4.17–I4.20 workstream. It does **not** close Phase I4. Live provider, real application recovery, representative historical-save and Android device acceptance remain release gates.
