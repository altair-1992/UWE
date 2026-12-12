# Phase I3 — Semantic Creation Stage Migration (Increment 1)

## Implemented

### Increment 4 — Progression & Abilities boundary cleanup
- Removed the duplicate legacy profession selector from the Progression & Abilities renderer; profession selection remains in the dedicated character architecture/profile controls.
- Moved starting equipment selection out of Progression & Abilities into Starting Situation & Affiliations, alongside other starting assets and affiliations.
- Kept primary, secondary and social progression framework selection, starting attributes/aptitudes, traits and starting technique in Progression & Abilities.
- Added regression assertions for this ownership boundary.


### Increment 3 — Special Advantages and Starting Situation ownership
- Moved adaptive world/character detail fields, the unrestricted custom advantage editor, and secret inheritance editor out of the mixed Identity renderer into the dedicated Special Advantages stage.
- Moved the legacy family/house, spouse/partner, ally/mentor/rival and starting asset controls into Starting Situation & Affiliations, alongside location, origin, faction and rank.
- Kept the new unified party relationship editor and companion configuration under Starting Situation.
- Added regression assertions to prevent advantage controls from leaking back into Identity and to verify the stage ownership boundary.

- Replaced the eight-stage legacy navigation catalogue with the ten canonical semantic stage IDs: `foundation`, `modifiers`, `premise`, `archetype`, `identity`, `progression`, `starting_situation`, `advantages`, `narrative`, and `review`.
- Implemented independent renderers for World Foundation, World Modifiers, and Story Premise.
- World Foundation owns the foundation picker, universal world settings, and genre/foundation detail controls.
- World Modifiers owns the modifier picker.
- Story Premise owns premise selection, campaign objectives, custom world premise, preset canon, world rules, and document import.
- Preserved the shared creation draft and existing control callbacks. Existing mixed legacy renderers remain reachable through semantic mappings: identity; progression/abilities; location plus origin; bonds; and opening/narrative.
- Added an explicit archetype-stage placeholder explaining that the dedicated archetype catalogue has not yet been migrated. No duplicate controls are presented as a completed archetype implementation.
- Review stage opens the existing campaign review flow.
- Updated legacy stage migration so old in-memory stage identifiers route to the corresponding semantic stage.

## Verification

- Latest integrated run: [48954349164](https://github.com/altair-1992/UWE/actions/runs/48954349164) — 35/35 RGS tests passed, Phase I3 semantic-stage checks passed, modifier preset checks passed, standalone HTML and source ZIP packaging passed.

- Increment 3 adds explicit assertions for Special Advantages ownership and Starting Situation ownership. These run in the CI workflow with the existing Phase I3 migration test.

- `node --check main.js`: passed.
- `node --check data/creation-draft.js`: passed.
- Full recursive `tests/**/*.mjs` suite: 0 failures.
- Build via `node build.mjs`: passed.
- Added `tests/phase-i3-semantic-stage-migration-check.mjs` to verify the ten-stage catalogue, first three independent renderers, and preservation mappings.

## Remaining work / limitations
- Progression & Abilities has had its obvious profession/equipment leakage removed, but its remaining controls still need a full parity and data-flow audit.

- Progression & Abilities still needs its own dedicated renderer; it currently reuses the former abilities renderer and has not yet been audited for mixed identity/advantage fields.
- Narrative Configuration still maps to the former opening renderer and requires a focused ownership audit.

- This is the first renderer migration increment, not completion of all ten stages.
- Protagonist Archetype is currently an explicit placeholder; a dedicated archetype selector and its data contract remain to be implemented.
- Progression & Abilities still uses the former combined abilities renderer, including some character build controls; these need semantic separation.
- Starting Situation & Affiliations currently combines the former location and origin renderers.
- Special Advantages currently maps to the former bonds renderer; advantage-specific controls need their own ownership and separation.
- Narrative Configuration currently maps to the former opening renderer; narrative-style configuration must be moved into it from its current mixed ownership.
- Review & Launch opens the existing review flow, but final launch validation and the rest of Phase I migration remain outstanding.
- Legacy renderers and identifiers are intentionally retained until each replacement is complete and parity/regression checks pass. No premature deletion was performed.

## Exit assessment
The ten-stage navigation framework and the first three stage boundaries are in place. Phase I is still in progress; the legacy system has not been fully removed.
