# Phase I6 — Starting Situation & Affiliations

**Branch:** `src-r4.6`  
**Baseline:** accepted Phase I5 source/build baseline  
**Status:** I6.1–I6.6 automated implementation and acceptance complete on `src-r4.6`; physical-device and live-provider checks remain external release gates

## Objective

Give Starting Situation & Affiliations a clear semantic owner in Creation Studio. Configure where and how the campaign begins, the protagonist's origin and circumstances, starting resources and assets, affiliations, party members, and initial relationships. Reuse existing character, organization, location, relationship, genealogy and CreationDraft systems. Do not create duplicate campaign-state models.

## Source audit findings

The ten-stage Creation Studio already declares `starting_situation`, but its renderer currently delegates to legacy `location`, `origin`, `bonds` and `opening` renderers and then adds companions and unified relationships. Affiliation controls also exist in the character architecture editor. The shared CreationDraft already carries legacy fields such as `originName`, `factionName`, `factionRank`, `factionStance`, `region`, `place`, `realmDanger`, `houseName`, `houseRank`, `startingSpouse`, `startingBondName`, `startingBondRole`, `startingItem`, `startingTechnique`, `startingAsset` and `openingNotes`. Draft normalization preserves extension fields and normalizes party-character affiliations.

This is partial implementation, not a clean I6 completion: the stage still composes legacy renderers, and location/organization/character references need explicit validation and launch-time integration checks.

## I6.1 field ownership matrix

| Draft field / record | Authoritative owner | Runtime destination | Notes |
|---|---|---|---|
| `region`, `place`, `realmDanger` | CreationDraft legacy location fields | `char.loc`, atlas/current-place initialization path | Currently free text; do not assume a stable atlas place ID. |
| `originName`, `originIdx` | CreationDraft origin selection | `char.origin`, protagonist background, starting-stage/resource resolution | Preset origin is matched by name with index fallback. |
| `factionName`, `factionRank`, `factionStance` | CreationDraft legacy faction fields | `options.faction`, `options.factionRank` | Keep distinct from structured character affiliations. |
| `characterAffiliations[]` | Protagonist character profile | `characterProfile.affiliations` | Organization/group membership records, separate from person-to-person links. |
| `protagonistRelationships[]`, `characterRelationships[]` | CreationDraft relationship records | Protagonist profile relationships and party synchronization | Explicit party IDs must resolve; free-text NPC names remain supported. |
| `companions[]`, `additionalPlayerCharacters[]` | CreationDraft party records | Campaign party/profile records | IDs form the valid target set for explicit party relationship references. |
| `houseName`, `houseRank`, `startingSpouse`, `startingBondName`, `startingBondRole` | Legacy family/bond fields | Family/spouse and relationship initialization | Must not be duplicated by structured affiliation records. |
| `startingItem`, `startingTechnique`, `startingAsset` | Legacy starting equipment/economy fields | Inventory, technique and economy asset records | Existing launch mapping remains authoritative. |
| `worldComposition.startingScenario`, `openingEvent`, `customStartingScenarioText`, `openingNotes` | World-composition and legacy opening fields | Initial campaign context and narrative prompt | Scenario compatibility is separately resolved by the composition engine. |

The I6.5 persistence contract now verifies repeated normalization, checkpoint restoration, JSON template export/import and durable envelope/template reload in a fresh execution context. Legacy flat fields, affiliations, party records, resource entries, opening-situation selections and preset extension data survive. This complements the existing I2 autosave/checkpoint/template lifecycle and I4 campaign save/load contracts.

The I6.4 audit confirmed the existing pure campaign candidate builder already maps the selected location/danger, faction/rank, structured affiliations, person-to-person links, starting resource entries, currency balances, inventory/economy assets and opening notes into the candidate runtime state. The campaign-builder fixture now exercises those mappings together, including a party relationship to a declared companion.

The I6.2 renderer now separates starting location, origin/background, organizational affiliations, structured starting resources, family/personal bonds, starting assets/equipment, companions, party relationships, starting scenario, opening event and custom opening hook. It reuses the existing affiliation and resource editors and preserves the legacy faction/rank fields. A renderer contract test checks the semantic sections and retained draft-backed editors.

The validation layer now checks structured affiliation and party record shapes, duplicate stable IDs, relationship target integrity and self-links, starting resource record shape, supported resource kinds (`currency`, `asset`, `possession`, `information`, `influence`, `privilege`, `obligation`), non-negative quantities/currency/asset income/upkeep, and duplicate affiliation/resource guidance. Free-text NPC relationships and free-text location/organization names remain supported; ambiguous location or faction-rank context receives non-blocking guidance. Validation is included in `validateCreationDraft`, so the existing pure campaign-candidate builder rejects invalid data before launch.

## Work packages

| Increment | Scope | Exit evidence |
|---|---|---|
| I6.1 | Inventory existing starting-location, origin, affiliation, party, bond, resource and opening-scene fields; map each to its authoritative data owner. | **Baseline recorded** in the field/owner matrix; runtime destination checks remain part of I6.4. |
| I6.2 | Separate the I6 renderer into coherent sections: starting place and circumstances; origin/background; resources and starting assets; affiliations; party and initial relationships; opening situation. | **Implemented and CI-verified**; renderer contract confirms semantic sections and retained CreationDraft-backed editors. |
| I6.3 | Validate references and coherence: selected location/region, organization membership, character links, ranks/statuses and foundation/modifier constraints. | **Expanded validation CI-verified** for malformed party/affiliation/resource records, stable/duplicate IDs, relationship targets/self-links, supported resource kinds, numeric currency/quantity/asset values, duplicate guidance and ambiguous free-text context. Place and organization names remain free text where no authoritative registry exists. |
| I6.4 | Integrate the validated starting context into campaign launch and initial runtime state. | **Campaign candidate-builder integration fixture passes CI** for location/danger, faction/rank, affiliations, party links, currency, resources, inventory/economy assets and opening prompt. |
| I6.5 | Verify draft autosave, checkpoint, template, export/import, migration and save/reload round-trips. | **CI-verified**: repeated normalization, checkpoint restore, JSON template export/import, durable envelope/template reload in a fresh execution context, and native IndexedDB campaign save/reload preserve starting location, affiliations, party relationships and resource records. Existing I2 autosave and I4 campaign save/load contracts also pass in the full pipeline. |
| I6.6 | Guided/Custom UI acceptance, standalone build, smoke test and source packaging. | **CI-verified**: Guided/Custom/AI-assisted mode adapters reuse the same CreationDraft and semantic stage renderer; standalone build, headless smoke test and source packaging pass. |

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


## Latest continuation batch

- Strengthened I6.3 validation and added negative/positive fixtures for party records, affiliations, resource kinds and numeric fields.
- Added I6.5 checkpoint/template serialization, fresh-context durable reload, and IndexedDB campaign save/reload acceptance for starting-context data.
- Added I6.6 source contract ensuring Basic/Guided, Advanced/Custom and AI-assisted mode adapters reuse the same CreationDraft and semantic Starting Situation renderer.
- Final standalone HTML, source ZIP, headless smoke and IndexedDB browser checks passed in workflow run `49067536420`.
