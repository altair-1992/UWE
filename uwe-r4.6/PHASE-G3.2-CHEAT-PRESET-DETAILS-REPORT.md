# Phase G3.2 — Cheat Preset Dropdown and Detailed Definitions

**Status:** Implemented; automated verification passed. Interactive browser/device acceptance remains outstanding.

## Scope and intent
The user clarified that three concepts had previously been conflated. Secret Inheritance remains independent, the unlimited freeform Cheat remains independent, and the remaining named archetypes (systems, hidden bloodline, artifacts, etc.) are optional preset templates. This phase implements that distinction in the UI and data model.

## Implemented
- Replaced the advantage template card grid and secondary legacy picker with one categorized dropdown covering all 26 reusable cheat presets plus the selected foundation’s world-specific cheat suggestions. The redundant second cheat-type dropdown was removed; type/classification remains editable text.
- Added a details panel immediately below the dropdown. It displays overview, capabilities, activation/operation, development, resources/costs, risks/side effects, story hooks and suggested stages.
- Added rich, editable detail definitions for all 26 presets in `data/cheat-library.js` and carried them into `UWE_SPECIAL_ADVANTAGES`. World-specific suggestions show their foundation guidance in the same details panel.
- Selecting a preset prefills empty or previously template-generated fields, but does not overwrite player-authored values. The editor rerenders so those prefilled values are visible immediately.
- Added dedicated editable fields to the cheat record: capabilities, activation, resources, side effects, unlocks and discovery risks. Existing effect, limits, growth trigger, stages and 200,000-character freeform canon remain.
- Extended draft normalization, cheat normalization and prompt description so the new fields persist and are available to narration within the existing context budget.
- Kept Secret Inheritance completely separate. The Hidden Bloodline cheat template represents the power/trait mechanism; lineage, ancestry, family history, inherited claims and concealed legacy remain in Secret Inheritance.
- Kept all template compatibility checks as guidance rather than hard restrictions.

## Verification
- Dedicated G3.2 checks validate all 26 detailed presets, dropdown/detail UI markers, expanded model fields and narration output.
- Existing G3 and G3.1 tests remain in the smoke suite.
- Full test suite and syntax/build checks are recorded in `PHASE-G3.2-TEST-SUMMARY.txt`.
- No interactive browser, Android or live-provider acceptance is claimed.

## Beta 3 boundary
These definitions remain descriptive canon in Beta 2. Actual ability execution, resource consumption, side effects, unlock triggers, interactions and world consequences remain gameplay-engine work for Beta 3.
