# Phase G3 — Special Advantage Integration

**Status:** Implemented; automated verification passed. Interactive browser/device acceptance remains outstanding.

## Delivered
- Connected the G1 canonical `UWE_SPECIAL_ADVANTAGES` registry to the protagonist Identity creation card.
- Added searchable catalogue browsing and category filtering across the migrated legacy advantage entries.
- Retained the legacy quick picker and existing fully editable advantage profile fields, including description, limits/costs, growth triggers, stages, long-form details and secret inheritance.
- Catalogue selection prefills the advantage name/type, growth stages and suggested limits while leaving all fields editable.
- Added `resolveUweAdvantageCompatibility` to classify entries as available, caution or unavailable based on declared foundation compatibility, requirements and conflicts. The UI surfaces guidance and does not hard-block user-authored adaptations.
- Preserved `advantageId` and registry category in draft normalization and character cheat normalization; campaign character state retains the selected advantage identity and the initial narration prompt receives its registry ID/category.
- Added a dedicated Phase G3 integration test and included it in the smoke suite.

## Scope boundaries
- The legacy advantage catalogue is adapted as definitions; its original records are not deleted or rewritten.
- The current migrated legacy entries use broad (`*`) foundation compatibility because no narrower compatibility metadata was present in their legacy records. Users can adapt the editable profile to their world.
- Registry effects, costs, unlock conditions and growth-stage transitions are descriptive data only in Beta 2. Runtime mechanical execution remains a Beta 3 responsibility.
- Custom advantages can be authored through the existing freeform profile editor and registered through `registerUweCustomAdvantage`; custom registry persistence across app restarts is not implemented in this phase.
- Interactive browser, physical Android and live-provider acceptance testing has not been performed.

## Verification
- 34 non-smoke test scripts passed individually.
- Smoke suite passed, including the new Phase G3 integration check.
- 97 JavaScript/MJS files passed `node --check`.
- Single-file HTML build succeeded; include expansion and assembled syntax checks passed in the smoke suite.
- Source ZIP integrity verified.

**Artifact:** `UWE-v2.0-beta2-phase-G3-advantage-integration.html`.
