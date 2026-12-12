# UWE v2.0 Beta 2 — Phase I4 Increment 12: Quick Start Browser Acceptance

**Branch:** `src-r4.6`  
**Status:** Quick Start campaign-candidate and launch-transaction browser checks passed; Phase I4 remains open.  
**Successful CI run:** [48958854252](https://github.com/altair-1992/UWE/actions/runs/48958854252)

## Scope

Exercise Quick Start through the actual standalone application in Chromium, not only through static source contracts.

## Browser flow

- Open the standalone app in a fresh browser page.
- Enter the separate Quick Start route.
- Select a world foundation.
- Enter protagonist name and age.
- Start the campaign through the Quick Start UI.
- Verify the resulting campaign state contains the entered protagonist name, age and selected foundation.
- Verify the Quick Start route exits after successful launch.

To keep this test deterministic and avoid invoking an external AI/gameplay provider, the browser test stubs only the final `app.play()` handoff. The real Quick Start draft preparation, campaign candidate construction, campaign-record replacement, undo-history save and campaign save path execute before that handoff.

## Verification

- RGS regression: 35 passed, 0 accepted baseline exceptions, 0 unaccepted failures.
- Creation Studio and modifier preset contract checks passed.
- Phase I3 semantic ownership checks passed.
- Playwright standalone application browser smoke test passed.
- Custom-mode ten-stage traversal and Review & Launch checks passed.
- Guided-mode sequential lock, Continue and Previous checks passed.
- Identity/background fields and custom background retained their values across stage navigation.
- Quick Start produced the expected campaign character and foundation.
- Standalone HTML build, source ZIP packaging and artifact upload passed.

## Remaining Phase I4 acceptance

- AI-assisted workflow and proposal acceptance/rejection in the UI.
- IndexedDB save/reload and interrupted-save behavior, including verification after a fresh page reload.
- Historical campaign save migration and restore against representative real saves.
- Mobile layout and Android WebView/device acceptance.
- Live AI-provider acceptance.

**Release gate:** Phase I4 remains open. Do not start I5 until the remaining AI-assisted, persistence, historical-save and device acceptance gates pass.
