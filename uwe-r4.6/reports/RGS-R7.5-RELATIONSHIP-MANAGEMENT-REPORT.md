# RGS R7.5 — Relationship Editing & Management

## Delivered

Added a relationship-management interface accessible from the unified character relationship dossier.

### Direct relationship management
- Lists the selected character's direct relationship records, including record direction, status, visibility and notes.
- Creates direct relationships between stable character IDs using `rgsCreateRelationship`.
- Edits subtype, notes, secrecy level and public recognition using `rgsUpdateRelationship`.
- Ends active relationships using `rgsEndRelationship`.
- Supports the canonical relationship type vocabulary, including spouse, sibling, mentor, guardian/ward, lord/vassal, employer/employee, commander/subordinate, romantic, betrothed, rival, enemy and other.
- Partnership records expose lifecycle status editing (active, separated, former, annulled, unknown) through the canonical relationship update event.

### Parentage management
- Lists parentage records involving the selected character.
- Creates parentage facts through `rgsCreateParentage`, with parent/child stable IDs, type, certainty, secrecy and notes.
- Edits notes, secrecy and certainty on active records through `rgsUpdateParentage`.
- Ends active records through `rgsEndParentage`.
- Uses the canonical parentage types: biological, gestational, adoptive, legal, social, foster, guardian and step.
- Prevents self-links in the UI; engine validation remains authoritative for duplicate records and genealogy cycles.

### Integration and safeguards
- Added `app/rgs-relationship-manager.js` to the main application bundle.
- Added a Manage Relationships entry point to the character dossier.
- Writes are attributed to the selected character as actor and carry the selected visibility where supported.
- The manager uses RGS domain operations and does not write a second relationship or parentage store.
- Ended records remain visible as history but are not offered for further edits.
- Uncertain parentage assertions are deliberately not converted into genealogy facts by this screen. They must use the separate parentage-claim workflow.

## Test added
- `tests/rgs-r7.5-relationship-manager-check.mjs`
- Exercises the relationship and parentage create actions with mocked domain services.
- Checks actor attribution, selected stable IDs, application bundle inclusion and dossier entry point.

## Verification status
- Manager module parsed successfully in the JavaScript runtime.
- Focused test source parsed successfully.
- Bundle include and dossier entry point were verified from the committed branch.
- The focused Node test was **not executed** in this environment.
- Full regression suite, browser interaction, mobile layout, event-journal persistence and save/reload acceptance remain pending.
- This is an implementation checkpoint, not full R7 acceptance.

## Files
- `app/rgs-relationship-manager.js`
- `app/character-relationship-dossier.js`
- `main.js`
- `tests/rgs-r7.5-relationship-manager-check.mjs`
- `reports/RGS-R7.5-RELATIONSHIP-MANAGEMENT-REPORT.md`
