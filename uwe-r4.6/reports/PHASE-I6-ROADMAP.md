# Phase I6 — Starting Situation & Affiliations

**Branch:** `src-r4.6`  
**Baseline:** accepted Phase I5 source/build baseline  
**Status:** implementation started; source audit in progress

## Objective

Give Starting Situation & Affiliations a clear semantic owner in Creation Studio. Configure where and how the campaign begins, the protagonist's origin and circumstances, starting resources and assets, affiliations, party members, and initial relationships. Reuse existing character, organization, location, relationship, genealogy and CreationDraft systems. Do not create duplicate campaign-state models.

## Source audit findings

The ten-stage Creation Studio already declares `starting_situation`, but its renderer currently delegates to legacy `location`, `origin`, `bonds` and `opening` renderers and then adds companions and unified relationships. Affiliation controls also exist in the character architecture editor. The shared CreationDraft already carries legacy fields such as `originName`, `factionName`, `factionRank`, `factionStance`, `region`, `place`, `realmDanger`, `houseName`, `houseRank`, `startingSpouse`, `startingBondName`, `startingBondRole`, `startingItem`, `startingTechnique`, `startingAsset` and `openingNotes`. Draft normalization preserves extension fields and normalizes party-character affiliations.

This is partial implementation, not a clean I6 completion: the stage still composes legacy renderers, and location/organization/character references need explicit validation and launch-time integration checks.

## Work packages

| Increment | Scope | Exit evidence |
|---|---|---|
| I6.1 | Inventory existing starting-location, origin, affiliation, party, bond, resource and opening-scene fields; map each to its authoritative data owner. | Source-backed field/owner matrix; no duplicate state. |
| I6.2 | Separate the I6 renderer into coherent sections: starting place and circumstances; origin/background; resources and starting assets; affiliations; party and initial relationships; opening situation. | Renderer contract tests; existing fields remain editable. |
| I6.3 | Validate references and coherence: selected location/region, organization membership, character links, ranks/statuses and foundation/modifier constraints. | Positive/negative validation fixtures; actionable blocking/warning messages. |
| I6.4 | Integrate the validated starting context into campaign launch and initial runtime state. | Launch fixture proves selected location, resources, affiliations and relationships are present exactly once. |
| I6.5 | Verify draft autosave, checkpoint, template, export/import, migration and save/reload round-trips. | CreationDraft and campaign persistence regression tests. |
| I6.6 | Guided/Custom UI acceptance, standalone build, smoke test and source packaging. | Green CI and artifacts from the same commit. |

## Invariants

- CreationDraft remains the sole authoring payload during setup.
- Campaign runtime state is created only by the existing launch/commit path.
- Stable IDs are used for referenced locations, organizations and characters; display names are not treated as IDs.
- Affiliations are distinct from person-to-person relationships.
- Existing legacy flat fields remain readable during migration; no destructive rename.
- AI narration may suggest a starting situation but cannot commit unvalidated references or resources.
- Guided and Custom modes edit the same canonical draft values.
- No Playwright; retain the lightweight Node/Chromium CDP workflow.

## Acceptance

I6 is complete only when the stage owns its renderer and validation, launch consumes the validated draft, all starting-context data survives draft and campaign persistence, and regression/build checks pass. Physical-device and live-provider checks remain separately tracked external gates.
