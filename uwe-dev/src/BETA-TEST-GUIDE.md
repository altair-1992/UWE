# UWE v2.0 Beta 1 — Test Guide

## Before testing
- Keep a backup/export of any campaign you care about.
- Prefer a new test campaign for first-run checks.
- Record browser name/version and viewport/device.

## Suggested test pass

### A. Launch and branding
- Open the single-file build.
- Confirm the browser tab shows the UWE icon.
- Confirm the HUD shows the UWE mark and `BETA 1` label.
- Open Settings → About and confirm `v2.0 Beta 1`.

### B. Creation Studio workspace and draft retention
- Confirm the old accordion and horizontal tab wizard are no longer shown.
- In Guided, use the six-stage navigator and confirm Previous / Continue navigation works.
- Confirm the live blueprint rail updates when you change the world, protagonist, abilities, location, origin and opening hook.
- Switch to Custom and confirm all eight stages are available, including World laws & lore and Relationships & assets.
- Enter custom details, switch between Guided and Custom, and confirm typed values remain.
- Change preset and variant; check that compatible/custom fields remain and only incompatible preset-owned selections reset.

### C. Creation review and launch
- Complete a draft and open Review.
- Check world, protagonist, progression and starting details.
- Cancel/back out and confirm the current campaign was not replaced.
- Confirm launch only occurs after the explicit confirmation action.

### D. AI proposal safeguards
- Generate an AI world proposal (requires your configured provider).
- Inspect proposal fields.
- Accept only one or two fields and reject the rest.
- Confirm protagonist details and unselected custom fields remain unchanged.
- Reject the entire proposal and confirm the draft remains unchanged.

### E. Existing campaign safety
- Only use a disposable copy of an existing campaign.
- Import/load it, verify its content, then test a new campaign launch.
- If anything looks wrong, stop and preserve the exported backup and browser console errors.

## Feedback template

- Browser/device:
- Screen size / zoom:
- Area: (creation mode / preset / variant / review / AI proposal / launch / other)
- Steps to reproduce:
- Expected result:
- Actual result:
- Frequency: (always / sometimes / once)
- Impact: (cosmetic / inconvenient / blocks progress / data risk)
- Suggested change:

## Known validation limits

Automated Node regression checks and source/build checks are included. This guide is not evidence that manual browser tests, real-browser IndexedDB failure injection, physical-device tests or live AI-provider tests have already been performed.

## Creation Studio workspace redesign
The updated Beta 1 build should show a staged workspace: a persistent stage navigator, a central editor, and a live campaign blueprint rail. Guided has six stages; Custom has all eight. If you still see the legacy accordion or horizontal tabs, you opened an older build. The field-level controls are still under usability review, and the new layout has not yet received manual browser QA.

### Retest after the preset/randomizer fix
1. Select a non-standard preset and confirm its name remains visible.
2. Select a variant. Confirm both the base preset and selected variant remain visible after the screen refreshes.
3. Change to another variant, then back to Standard; confirm the selector always shows the active choice.
4. Set Naming Convention to a non-English option, use Random name, and confirm the generated name follows that convention.
5. Try Randomize location and Random opening hook. Confirm each updates the corresponding editable fields.
6. In Custom mode, test the random name buttons for starting partner and bond names.
