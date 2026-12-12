# RGS R8.3 — Relationship Manager Selector Retention

## Change
The relationship manager's character and relationship-type dropdowns could lose their chosen values for two independent reasons:

1. The select helper assigned each option's selected flag before insertion but did not explicitly set the select value after all options were attached. Some embedded browser implementations can reset selection during option insertion.
2. After a successful relationship mutation, the manager was destroyed and reopened with only the focus character, discarding the user's current From, To and Type selections.

## Fix
- The select helper now applies the requested value after all options are attached, with a safe first-option fallback.
- Live From, To and Type selections are captured on change.
- After a successful save, those selections are passed into the reopened manager.
- The relationship manager continues to write only through canonical RGS operations; no duplicate relationship store was introduced.

## Regression
Added `tests/rgs-r8.3-relationship-manager-selector-retention-check.mjs`.

Latest GitHub Actions run: **48944901189** — success.
Regression suite: **32 passed / 2 accepted baseline exceptions / 0 unaccepted failures / 34 total**.

The workflow used its `--no-build` test mode. The standalone HTML was therefore rebuilt separately with `node build.mjs` from the exact source snapshot, then packaged with the complete source ZIP.

## Remaining acceptance
This is a source-level regression contract plus the automated suite. It is not a substitute for real browser and Android WebView interaction testing. The broader R8.2 browser acceptance remains open.
