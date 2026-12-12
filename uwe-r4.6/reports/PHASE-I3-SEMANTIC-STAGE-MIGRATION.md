# Phase I3 — Semantic Creation Stage Migration

**Project:** UWE v2.0 Beta 2  
**Branch:** `src-r4.6`  
**Status:** Increment 5 implemented; automated acceptance in progress. Phase I remains open.

## Canonical stage catalogue

1. World Foundation
2. World Modifiers
3. Story Premise
4. Protagonist Archetype
5. Character Identity & Background
6. Progression & Abilities
7. Starting Situation & Affiliations
8. Special Advantages
9. Narrative Configuration
10. Review & Launch

## Implemented increments

### Increment 1 — Navigation and first independent renderers
- Replaced the legacy eight-stage navigation catalogue with ten canonical semantic stage IDs.
- World Foundation owns foundation selection, universal world settings and genre/foundation details.
- World Modifiers owns the modifier picker.
- Story Premise owns premise selection, objectives, custom world premise, preset canon, world rules and document import.
- Legacy in-memory stage identifiers continue to map to their semantic destinations.

### Increment 2 — Archetype and identity
- Protagonist Archetype and Character Identity & Background have distinct semantic destinations and render paths.
- The shared CreationDraft remains the data contract across creation modes.
- Archetype catalogue parity and final field ownership remain acceptance work.

### Increment 3 — Special Advantages and Starting Situation
- Moved adaptive world/character detail fields and the custom advantage/secret inheritance editor into Special Advantages.
- Moved family/house, spouse/partner, ally/mentor/rival and starting assets into Starting Situation & Affiliations.
- Starting Situation retains location, origin, faction/rank, companions and starting-party relationship configuration.

### Increment 4 — Progression & Abilities boundary cleanup
- Removed the duplicate profession selector from Progression & Abilities; profession selection remains with character profile/archetype controls.
- Moved starting equipment selection into Starting Situation & Affiliations.
- Progression & Abilities retains advancement frameworks, attributes/aptitudes, traits and starting technique.

### Increment 5 — Narrative Configuration separation
- Narrative Configuration now has its own renderer for narrative profiles/styles and their fine-tuning controls.
- Narrative style selections and control values continue to use the existing `draft.worldComposition.narrativeStyles` and `draft.worldComposition.narrativeControls` fields; no duplicate draft fields were introduced.
- Starting Situation now explicitly includes the existing opening renderer: starting scenario, opening event and custom opening hook/scene.
- The opening renderer no longer owns narrative-style controls.
- Regression assertions cover both sides of this ownership boundary.

## Verification

- RGS regression suite: 35 passed in the latest previously successful integrated build.
- Creation Studio and modifier preset contract checks: passed in the latest previously successful integrated build.
- Phase I3 semantic stage checks now include Increment 5 and are wired into GitHub Actions.
- Playwright Chromium smoke testing has been added to the build workflow. The initial runner attempts were cancelled during browser startup/navigation; a follow-up changed the test to serve the standalone HTML over local HTTP. A successful Playwright run is still required before treating browser verification as passed.
- Standalone HTML and source ZIP packaging remain part of the workflow after the browser test.

## Remaining Phase I work

- Complete field ownership and data-flow audits for Archetype, Identity, Progression, Starting Situation and Special Advantages.
- Finish Review & Launch validation and campaign handoff.
- Verify Guided, Custom, AI-assisted and Quick Start creation paths end-to-end.
- Verify browser persistence, save/reload, mobile layout and Android WebView.
- Complete Phase I4–I9 acceptance before closing Phase I.

## Exit assessment

Increment 5 is implemented in source and regression assertions have been added. The latest successful CI build has not yet validated this increment or the Playwright smoke test. Phase I3 remains open pending a successful integrated run and end-to-end acceptance. Phase I and Phase R final acceptance remain open.
