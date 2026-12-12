# UWE v2.0 Beta 2 — Phase I4 Increment 11: Guided Workflow Browser Acceptance

**Branch:** `src-r4.6`  
**Status:** Guided workflow browser checks passed; Phase I4 remains open.  
**Successful CI run:** [48958634440](https://github.com/altair-1992/UWE/actions/runs/48958634440)

## Scope

Extend the Playwright Chromium test beyond Custom-mode traversal to verify that Guided mode actually enforces its sequential workflow contract.

## Browser checks added

- Switch from Custom to Guided mode without recreating the shared CreationDraft.
- Navigate back to World Foundation.
- Verify World Modifiers is disabled while World Foundation is active.
- Use Continue to advance to World Modifiers.
- Verify World Modifiers becomes available and Story Premise remains locked.
- Use Previous to return to World Foundation.
- Switch back to Custom and continue the remaining acceptance flow.

The existing Custom-mode traversal still visits all ten semantic stages, verifies Review & Launch, checks Narrative Configuration/Starting Situation ownership, checks the modifier preset dropdown and tests identity/background draft retention.

## Verification

- RGS regression: 35 passed, 0 accepted baseline exceptions, 0 unaccepted failures.
- Creation Studio and modifier preset contract checks passed.
- Phase I3 semantic ownership checks passed.
- Playwright Chromium standalone smoke test passed.
- Playwright Custom-mode ten-stage traversal passed.
- Playwright Guided-mode sequential lock, Continue and Previous checks passed.
- Standalone HTML build, source ZIP packaging and artifact upload passed.

## Remaining Phase I4 acceptance

- Quick Start end-to-end browser acceptance.
- AI-assisted workflow and proposal acceptance/rejection in the UI.
- IndexedDB save/reload and interrupted-save behavior.
- Historical campaign save migration and restore against representative real saves.
- Mobile layout and Android WebView/device acceptance.
- Live AI-provider acceptance.

**Release gate:** Phase I4 remains open. Do not start I5 until the remaining browser, persistence, historical-save and device acceptance gates pass.
