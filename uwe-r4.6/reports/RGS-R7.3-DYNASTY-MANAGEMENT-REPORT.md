# RGS R7.3 — Dynasty and House Management

## Scope
R7.3 extends the existing read-only dynasty overview with controlled management of canonical RGS house, succession-title and inheritance-claim records. It reuses the RGS dynasty domain functions and campaign-owned `S.rgs` state.

## Existing foundation retained
- `app/dynasty-overview.js` remains the read-only projection of houses, titles, inheritance claims, assessments and rulings.
- The character dossier already exposes the Houses & Dynasty overview.
- `engine/relationship-dynasty.js` remains the domain authority for house, title, claim, assessment and ruling operations.
- No parallel dynasty database is introduced.

## Delivered in this increment
- Added `app/dynasty-management.js`.
- Added management entry point from the existing dynasty overview.
- Create/update house records through `rgsUpsertHouse`.
- Create/update title and office records through `rgsUpsertSuccessionTitle`.
- Record inheritance claims through `rgsCreateInheritanceClaim`.
- Run explainable succession assessments through `rgsAssessSuccession`.
- Display recorded assessments, candidate outcomes and reasons.
- Display recorded rulings and title succession history.
- Character selection uses stable IDs from the protagonist, player-controlled profiles, companions and NPC records.
- Added focused UI acceptance test `tests/rgs-r7.3-dynasty-management-check.mjs`.

## Architectural boundaries
- House membership is not inferred from ancestry, marriage, titles or inheritance claims. The current canonical schema does not provide a dedicated house-membership record/API; this increment therefore does not fabricate one.
- A succession assessment is provisional. It does not transfer a title.
- Only `rgsRecordSuccessionRuling` changes a title holder; this UI exposes assessment and existing ruling records but deliberately does not issue a ruling in this increment.
- Eligibility remains governed by the RGS succession policy engine. The UI does not independently decide legitimacy or inheritance.
- House affiliation, biological ancestry, legal recognition and inheritance eligibility remain distinct.

## Verification
- Main application source parse: PASS.
- Dynasty management module parse: PASS.
- Existing dynasty overview module parse: PASS.
- Focused mocked-DOM management render: PASS.
- Verified accessible dialog, house/title/claim/assessment action surfaces and dynasty record sections.
- Actual engine mutation integration, full production build, full regression suite, browser acceptance, mobile layout and save/reload acceptance have not been run in this environment.

## Next work
- Add a canonical house-membership domain model only after explicit design approval and schema/migration planning.
- Add explicit ruling controls with authority, reason, evidence and effective date, preserving the domain function's constraints.
- Validate real UI workflows in browser and representative persisted campaigns.
