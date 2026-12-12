# RGS R7.3 — House and Dynasty Overview

## Scope
R7.3 adds a read-only campaign overview for canonical RGS house, title, inheritance-claim, succession-assessment and succession-ruling records.

## Delivered
- New `app/dynasty-overview.js` module.
- Included in `main.js` after the family-tree module.
- Added a `Houses & Dynasty` action to the unified character relationship dossier.
- Displays house name, type, motto, seat, founding information and notes.
- Displays titles/offices, their house, status and current holder.
- Displays inheritance claims with claimant, subject, basis, status and notes.
- Displays succession assessments, candidate outcomes and recorded explanation reasons.
- Displays explicit succession rulings, successor, authority and reason.
- Character references link back to the existing character dossier.
- Uses responsive summary cards and semantic dialog markup.

## Architectural constraints
- Reads only existing `S.rgs` records.
- Does not invent house membership; no canonical membership relation is currently exposed by the inspected dynasty engine API.
- Does not calculate or decide succession in the UI.
- Does not alter title holders, claim status, legitimacy or parentage.
- A provisional succession assessment is not treated as a ruling.
- All displayed character identity references use stable IDs; names are labels only.

## Files
- `app/dynasty-overview.js`
- `app/character-relationship-dossier.js`
- `main.js`
- `tests/rgs-r7.3-dynasty-overview-check.mjs`

## Verification status
- Focused mocked-DOM acceptance test added for house, title, claim, assessment, ruling, character navigation and read-only state preservation.
- Source integration and test files are committed to `src-r4.6`.
- The test has not been executed in a Node runtime during this session.
- Full production build, complete regression suite, real-browser interaction, mobile/device acceptance and campaign save/reload remain outstanding.

## Status
R7.3 implementation committed; automated runtime and browser/device acceptance pending.
