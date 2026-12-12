# UWE v2.0 Beta 2 — Phase I4 Increment 14: Campaign Save and Fresh-Page Reload Acceptance

**Branch:** `src-r4.6`  
**Status:** Browser campaign save/reload acceptance passed; Phase I4 remains open.  
**Successful CI run:** [48959444562](https://github.com/altair-1992/UWE/actions/runs/48959185312)

## Scope

Extend the Quick Start browser acceptance beyond the immediate in-memory campaign state. Verify that the campaign survives a fresh page reload in Chromium.

## Browser flow

- Open the standalone app in a fresh browser page.
- Enter Quick Start, select a world foundation and provide protagonist identity.
- Run the real Quick Start draft preparation and campaign launch transaction.
- Keep only the final `app.play()` handoff stubbed so the test does not call external AI/gameplay services.
- Reload the browser page.
- Wait for the application to restore the launched campaign.
- Verify protagonist name, age and world foundation are restored from persisted campaign state.

This exercises the browser campaign persistence path through candidate construction, campaign-record replacement, undo-history save and campaign save, then validates restoration after a new document load.

## Verification

- RGS regression: 35 passed, 0 accepted baseline exceptions, 0 unaccepted failures.
- Creation Studio and modifier preset contract checks passed.
- Phase I3 semantic ownership checks passed.
- Playwright Custom, Guided, Identity/Background, Quick Start and AI proposal review checks passed.
- Quick Start campaign state survived a fresh Chromium page reload.
- Standalone HTML build, complete source ZIP packaging and artifact upload passed.

## Remaining Phase I4 acceptance

- Explicit IndexedDB database inspection and interrupted-save/recovery acceptance.
- Live AI-provider generation with configured provider/model and error handling.
- Historical campaign save migration and restore against representative real saves.
- Mobile layout and Android WebView/device acceptance.

**Release gate:** Phase I4 remains open. Do not start I5 until the remaining IndexedDB recovery, live-provider, historical-save and device acceptance gates pass.
