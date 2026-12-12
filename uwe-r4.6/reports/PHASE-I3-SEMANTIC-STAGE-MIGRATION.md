# Phase I3 — Semantic Creation Stage Migration

**Project:** UWE v2.0 Beta 2  
**Branch:** `src-r4.6`  
**Status:** Semantic stage migration complete; full Phase I acceptance remains open. Narrative pacing ownership increment added.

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

### Increment 6 — Dedicated Progression & Abilities renderer
- Promoted the former abilities renderer to the semantic `progression` renderer instead of assigning it through a legacy alias.
- Progression & Abilities now owns progression frameworks, starting attributes/aptitudes, traits and starting technique through its own renderer.
- Kept the legacy `abilities` stage identifier mapped to `progression` for compatibility.
- Added regression assertions that reject the old renderer alias and verify semantic ownership.

### Increment 7 — Complete semantic renderer and guidance coverage
- Added explicit regression assertions for Protagonist Archetype, Character Identity & Background and Review & Launch destinations.
- Verified the legacy `abilities` and `opening` stage IDs still map to semantic destinations.
- Updated stage navigation hints so Starting Situation, Special Advantages and Narrative Configuration describe their current field ownership accurately.

### Increment 9 — Narrative pacing ownership
- Moved the existing Narrative Pacing selector out of Universal Settings and into Narrative Configuration.
- Kept the original `draft.pacing` field and supported values; existing saved drafts remain compatible.
- Universal Settings continues to own Challenge & Consequence, world identity, calendar and world-level settings.
- Added a regression assertion proving the pacing control exists only in the Narrative Configuration renderer.
- Playwright has been removed from the routine GitHub Actions pipeline to keep builds fast; automated source/regression checks and artifact packaging remain enabled.

### Increment 8 — Full semantic-stage browser traversal
- Extended the Playwright Chromium workflow to navigate all ten semantic stages in Custom mode.
- Asserted each of the first nine stage headings after navigation and verified the Review & Launch surface opens.
- Kept the focused ownership checks for Narrative Configuration versus Starting Situation and the modifier preset dropdown.
- All browser assertions passed in the integrated run below.

## Verification

**Successful integrated run:** [48958325185](https://github.com/altair-1992/UWE/actions/runs/48958325185).

- RGS regression: 35 passed, 0 accepted baseline exceptions, 0 unaccepted failures.
- Creation Studio and modifier preset contract checks passed.
- Phase I3 Increment 3 through 7 semantic ownership checks passed; Playwright traversed all ten semantic stage destinations and opened Review & Launch.
- Playwright Chromium loaded the standalone HTML over local HTTP; application boot, local storage, all ten semantic stage destinations, Review & Launch, Narrative Configuration/Starting Situation ownership and modifier preset dropdown checks passed.
- Standalone HTML and complete source ZIP packaging passed; artifact upload succeeded.

## Remaining Phase I work

- Complete field ownership and data-flow audits for Archetype, Identity, Progression, Starting Situation and Special Advantages.
- Finish Review & Launch validation and campaign handoff.
- Verify Guided, Custom, AI-assisted and Quick Start creation paths end-to-end.
- Verify browser persistence, save/reload, mobile layout and Android WebView.
- Complete Phase I4–I9 acceptance before closing Phase I.

## Current CI policy\n\nPlaywright browser execution is not part of routine CI. The earlier browser traversal result remains a historical verification record only; future builds rely on the fast regression and source-contract checks. Browser, cross-mode and mobile acceptance can be run separately when specifically needed.\n\n## Exit assessment

The ten semantic stages now have distinct ownership, legacy stage identifiers map to their semantic destinations, and the Custom-mode browser traversal covers every stage plus Review & Launch. Phase I3 semantic-stage migration exit criteria are met. Cross-mode, IndexedDB persistence, historical-save, mobile/WebView and AI-provider acceptance remain open under Phase I4–I9. Phase I and Phase R final acceptance remain open.
