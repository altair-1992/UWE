# UWE v2.0 Beta 2 — Phase I4 Increment 15: Native IndexedDB Browser Acceptance

**Branch:** `src-r4.6`  
**Status:** Isolated native IndexedDB acceptance passed; Phase I4 remains open.  
**Successful CI run:** [48959814381](https://github.com/altair-1992/UWE/actions/runs/48959814381)

## Scope

Run the existing Phase I4 Increment 7 IndexedDB acceptance harness automatically in the Playwright Chromium GitHub Actions job.

The harness uses an isolated database named `uwe_v15_db_i4_acceptance_test`. It does not open, clear or modify the user's normal UWE campaign database.

## Browser IndexedDB checks

- Native IndexedDB availability.
- Initial fixture persistence.
- Invalid candidate causes a read/write transaction abort.
- Failed replacement preserves original turns, entities, codex and campaign state.
- Valid campaign replacement commits and replaces the intended stores.
- Unrelated settings keys remain untouched.
- Closing and reopening the database connection retains the committed campaign.

The harness exercises the current extracted `openIDB` and `replaceCampaignData` implementations against native browser IndexedDB.

## Combined Playwright coverage

The same successful GitHub Actions run also exercises:
- Custom-mode navigation through all ten semantic stages and Review & Launch.
- Guided-mode sequential locks, Continue and Previous.
- Narrative Configuration/Starting Situation ownership and modifier preset UI.
- Identity/background field and custom-background retention across stage navigation.
- Quick Start campaign launch and protagonist/foundation restoration after a fresh page reload.
- AI-assisted proposal field selection, acceptance and rejection with a deterministic mock proposal.

## Verification

- RGS regression: 35 passed, 0 accepted baseline exceptions, 0 unaccepted failures.
- Creation Studio and modifier preset contract checks passed.
- Phase I3 semantic ownership checks passed.
- Playwright Chromium and native IndexedDB harness passed.
- Standalone HTML build, complete source ZIP packaging and artifact upload passed.

## Remaining Phase I4 acceptance

- Exercise interrupted-save/recovery against the actual app campaign database and commit boundary, not only the isolated extracted storage harness.
- Live AI-provider generation with configured provider/model and error handling.
- Historical campaign save migration and restore against representative real saves.
- Mobile layout and Android WebView/device acceptance.

**Release gate:** Phase I4 remains open. Do not start I5 until actual-app recovery, live-provider, historical-save and device acceptance gates pass.
