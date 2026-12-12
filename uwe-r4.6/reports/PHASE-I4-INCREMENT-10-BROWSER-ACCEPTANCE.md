# UWE v2.0 Beta 2 — Phase I4 Increment 10: Browser Acceptance and Identity Draft Persistence

**Branch:** `src-r4.6`  
**Status:** Browser acceptance increment passed; Phase I4 remains open.  
**Successful CI run:** [48958325185](https://github.com/altair-1992/UWE/actions/runs/48958325185)

## Scope

Add real Chromium execution to GitHub Actions and use it to validate Creation Studio behavior beyond static source assertions. This increment also fixes a controlled-textarea rendering defect discovered by the browser test.

## Implemented

### Playwright in GitHub Actions
- Installs Playwright and Chromium during the workflow.
- Serves the built standalone HTML over local HTTP and opens it in headless Chromium.
- Captures uncaught page errors and browser console errors.
- Verifies the application title, rendered shell, document completion and localStorage availability.
- Switches to Custom mode and traverses all ten semantic stage destinations.
- Verifies the Review & Launch surface opens.
- Checks Narrative Configuration owns narrative style controls while Starting Situation owns scenario, opening event and hook controls.
- Checks the World Modifier preset dropdown is present and includes Manual Selection plus built-in presets.

### Identity & Background browser acceptance
- Edits protagonist name, age, appearance notes and background notes.
- Adds a custom background entry.
- Navigates away from Identity & Background and returns.
- Verifies those draft values and the selected custom background remain present.

### Defect found and fixed
The browser test exposed that the shared DOM helper `h()` set a `value` attribute on `textarea` elements. Browsers do not initialize the live textarea value from that attribute in the same way as inputs, so controlled textarea values appeared blank after a rerender even though the draft data was retained.

Updated `core/util.js` so textarea values are applied to the element's `.value` property after children are appended. This fixes appearance notes and background notes when the Creation Studio rerenders.

## Verification

- RGS regression: **35 passed**, 0 accepted baseline exceptions, 0 unaccepted failures.
- Creation Studio and modifier preset contract checks: passed.
- Phase I3 semantic ownership checks, Increments 3–7: passed.
- Playwright standalone browser smoke test: passed.
- Playwright semantic navigation and modifier preset UI checks: passed.
- Identity name, age, appearance, background notes and custom background persistence across stage navigation: passed.
- Standalone HTML build: passed.
- Source ZIP packaging: passed.
- Artifact upload: passed.

Artifact bundle is attached to the successful GitHub Actions run above and includes the standalone HTML application and complete source ZIP.

## Remaining Phase I4 acceptance

This increment does not close Phase I4. Remaining acceptance includes:
- Guided workflow end-to-end, including sequential locks and revisiting completed stages.
- AI-assisted creation and proposal acceptance/rejection.
- Quick Start end-to-end.
- IndexedDB save/reload in the browser, including interrupted-save behavior.
- Historical campaign save migration and restore against representative real saves.
- Mobile layout and Android WebView/device acceptance.
- Live AI-provider acceptance.

**Release gate:** Do not close Phase I4 or begin I5 until the remaining browser, persistence, historical-save and device acceptance gates pass.
