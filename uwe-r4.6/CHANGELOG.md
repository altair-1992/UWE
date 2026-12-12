# UWE v2.0 Beta 2 — Changelog

Beta 2 is an evaluation build. It is not the final v2.0 release.


## Phase I4 Increment 9 — Creation Studio party and workflow integration
- Exposed party structure selection and the second player-controlled protagonist editor in Stage 5 — Character Identity & Background.
- Integrated the AI companion editor into Stage 7 — Starting Situation & Affiliations. Party-mode switches preserve inactive character profiles in the shared draft.
- Made Guided a sequential ten-stage workflow and Custom a free-navigation ten-stage workspace; both continue to share one canonical CreationDraft.
- Added regression coverage for party draft round-trip, player/AI character separation, relationship references and workflow navigation.
- Verification: 52/52 automated tests, 189/189 JS/MJS syntax checks, deterministic standalone build and ZIP integrity passed. Real-browser, IndexedDB, device, historical-save and live-provider acceptance remain outstanding; Phase I4 remains open.

## Phase I4 Increment 4 — Quick Start identity/background parity
- Quick Start now preserves explicit identity and background information already present in the shared CreationDraft instead of clearing it while generating defaults.
- Preserved structured appearance, social profile, education/service history, background records, upbringing, relationships, affiliations, custom fields and draft-owned custom catalogues.
- Kept Quick Start's explicit name/age/gender inputs authoritative and retained generated defaults for blank drafts.
- Added regression coverage for Quick Start preservation, blank defaults, JSON checkpoint serialization and restoration.
- Verification: 86/86 test files, 183/183 JS/MJS syntax checks, deterministic standalone build and ZIP integrity passed. Browser/device acceptance remains outstanding.

## Current increment — Modifier architecture expansion

- Expanded the built-in modifier registry from 12 to 102 curated entries.
- Added eight canonical modifier category groups and searchable/category-filtered selection UI.
- Implemented guided compatibility: unusual cross-foundation combinations remain selectable with warnings; explicitly blocked combinations, hard conflicts and unmet requirements are rejected.
- Added intensity and scope controls for selected modifiers.
- Added user modifier creation, editing, duplication, deletion, JSON export, JSON import and structured Markdown import.
- Added schema validation, ID/foundation/dependency checks, data-only import handling, size limits and per-item import acceptance.
- Added immutable custom modifier snapshots and parameter persistence to campaign composition version 2.
- Added `MODIFIER-IMPORT-FORMAT.md` and automated tests for custom modifier library behavior.

## Earlier Beta 2 increments

- Added the canonical 12-foundation registry and foundation selection UI while preserving legacy preset/variant mappings.
- Added composable world modifiers, story premises and 12 starting scenarios.
- Added the legacy migration ledger covering 14 base presets and 88 variants.
- Preserved the existing campaign candidate/commit/rollback boundary and legacy save compatibility.

## Verification boundary

Automated source tests and single-file builds are run for each increment. Browser, physical-device and live-provider acceptance must be recorded separately; passing automated tests does not imply those checks have been performed.


## 2026-12-09 — Beta 2 startup repair and Phase D
- Fixed blank startup by including the custom modifier library before Creation Studio renderers reference it.
- Added an explicit startup failure screen with reload action instead of leaving an empty app root.
- Completed Phase D guided compatibility for premises and starting scenarios, including temporal/arrival chronology notes.
- Persisted compatibility notes in campaign composition and opening prompt.

## Phase 03 — Story Architecture
- Expanded story premises to 58 categorized entries while preserving existing IDs.
- Added 36 categorized campaign objectives with primary/secondary ordering.
- Expanded starting scenarios to 48 categorized entries while preserving existing IDs.
- Added 31 categorized opening events.
- Added independent custom text fields for premise, objective, starting situation and opening event.
- Integrated grouped pickers into Creation Studio and added objective/event details to campaign review summary.
- Preserved story composition IDs and custom text in campaign snapshots and launch prompts.
- Renamed the build artifact to `UWE-v2.0-beta2-phase-03-story-architecture.html`.

## Phase 04 Session 02 — Character identity and psychology
- Added searchable, categorized species catalogue and optional identity fields for lineage, nationality, civilization, birthplace, residence, social status and legal identity.
- Added categorized formative-background and upbringing catalogues, notes and details.
- Added personality dimensions, traits, strengths, weaknesses, fears, habits, beliefs and separate motivations.
- Applied shared catalogue QoL patterns: search, category filters, sorting, selection counts/removal, custom entries, empty states and mobile-responsive layouts.
- Persisted new profile data and sanitized custom catalogue definitions into campaign character records and initial narration context without changing the existing character schema version or legacy fields.

## Phase 04 Session 03 — Attributes, Skills, Relationships and Appearance
- Added flexible, setting-neutral attribute models and optional attribute suggestions/custom attributes.
- Added categorized skills/expertise with proficiency, specialization, experience, linked attributes and custom definitions.
- Added separate relationship and affiliation records with bond/trust/history and membership/loyalty details.
- Added optional appearance details and world/progression-dependent potential/aptitude records.
- Reorganized protagonist editing into horizontal sub-view tabs and applied the combined UWE QoL standard to new catalogues and optional fields.
- Integrated new character data into normalized profiles, campaign state and initial narration context while preserving legacy fields and schema version.
- Added Phase 04G–04I automated coverage and retained phase-named HTML output.


## Phase 04 Session 04 — Starting Resources, Character Overview and Creation Modes
- Added a searchable, categorized starting-resource library with editable amounts/quantities, ownership/condition, asset details and notes.
- Integrated resources into character profiles, campaign inventory/economy and narration context without imposing a universal resource economy.
- Added a character overview with section summaries and direct editing navigation.
- Added Quick, Guided, Detailed and Custom Creation modes over one shared character model; mode switching preserves draft data.
- Added typed, grouped custom character fields in Custom Creation.
- Added automated coverage for resource normalization, campaign persistence and mode behavior.
- Quick Start remains a separate pathway planned for the next session.

## Phase 04 Session 05 — Quick Start, Party and NPC Integration
- Added Quick Start as a separate four-choice campaign-start pathway with balanced defaults for all 12 world foundations.
- Added world-configurable gender options with a neutral fallback and clean-draft handling to prevent stale creation settings from leaking into Quick Start.
- Added a separate Protagonist 2 editor tab for multiple-player configurations; companion tabs remain dynamic and separate.
- Integrated AI companions with NPC dossiers and relationship records while preserving full shared character profiles.
- Added lazy shared-profile expansion for minor NPCs and post-launch profile editing for protagonists, co-protagonists and companions.
- Added party-state normalization and legacy-save migration without changing the character schema version or storage keys.
- Added Quick Start, party, companion/NPC, migration and post-launch editing regression coverage.

## Phase 04.5 — Compact Party Profiles (2026-12-09)
- Added compact 15–16-field companion creation with manual add, random generation, editable details and party role.
- Expanded second-protagonist creation with identity, archetypes, background, appearance, personality, goals, abilities, progression, resources and notes.
- Added directed party relationship links keyed by stable character IDs, with relationship type, disposition, trust and context.
- Standardized gender and species dropdowns across character creation, Quick Start, post-launch profile editing and NPC dossier editing.
- Added selected-species detail cards beneath species selectors; custom species values remain supported.
- Preserved shared character schema version, save structure and campaign launch/migration paths.

## 2026-12-09 — UWE v2.0 Beta 2 Phase E integrated completion milestone

- Added typed character identity destinations for education, service/rank, social standing, affiliations, character status, narrative roles, party roles, temporal identity and gameplay roles while preserving legacy migration data.
- Extended Creation Studio and post-launch editors to expose structured identity records and background history across protagonists, additional protagonists and companions.
- Corrected party draft normalization to preserve full shared character profiles through campaign construction.
- Added deterministic, review-first background consequence suggestions for contacts, obligations, assets, affiliations and rivalries.
- Added AI-assisted background proposals with per-field acceptance, in-proposal editing, field locks and individual field regeneration.
- Added Phase E completion regression coverage; 31/31 automated tests pass. Browser/device/provider acceptance remains pending.


## 2026-12-09 — Beta 2 Phase F: Progression Architecture

- Added typed progression frameworks, character tracks and progression event records.
- Extracted 14 legacy primary progression ladders, 71 faction-rank entries, 44 origins and 178 variant technique-pool entries with source provenance.
- Preserved legacy XP, stage and technique mastery behavior through adapters.
- Added independent primary, secondary and social progression selectors to Creation Studio and stored the selected frameworks in campaign snapshots and narration context.
- Added framework validation, branching/linear next-stage resolution, custom framework registration and per-institution social tracks.
- Rebuilt the standalone artifact as `UWE-v2.0-beta2-phase-F-progression-architecture.html`.

## v2.0 Beta 2 — Phase F.1 Progression QA

- Generalized technique-mastery synchronization to accept an explicit character owner, including player-controlled alts and companions.
- Added institutional rank update/award adapters with progression event recording and safe same-institution framework replacement.
- Expanded custom progression validation for advancement values, track structure, stage payloads, branching references, dependencies/conflicts and world compatibility.
- Seeded secondary and social progression defaults from canonical world-foundation recommendations; primary defaults still fall back to the preserved legacy XP ladder when a foundation's recommended primary method is not yet executable in Beta 2.
- Added regression coverage for non-protagonist technique tracks, institutional promotions, malformed framework schemas and foundation defaults.
- Rebuilt the standalone artifact as `UWE-v2.0-beta2-phase-F1-progression-qa.html`.

## v2.0 Beta 2 — Phase G1

- Added reusable narrative profile registry with legacy style compatibility.
- Migrated the 26-entry legacy cheat catalogue into a provenance-aware special-advantage registry.
- Added adaptive creation field definitions for all 12 world foundations and a metadata-driven field composition resolver.
- Added data-only validation and custom registration APIs for narrative profiles and special advantages.

## v2.0 Beta 2 — Phase G2 Narrative Style Integration

- Added selectable narrative profile cards to the Creation Studio opening stage, including the legacy style bridge and all new general-purpose profiles.
- Added contextual 0–100 fine-tuning controls for the selected profiles' presentation dimensions.
- Preserved profile selections and bounded control overrides through draft normalization, world-composition resolution and campaign snapshots.
- Added an initial narration directive that applies profiles to prose and scene framing only, without changing simulation mechanics or outcomes.
- Added Phase G2 integration and campaign-builder regression checks; 34/34 test scripts pass individually.
- Rebuilt the standalone artifact as `UWE-v2.0-beta2-phase-G2-narrative-integration.html`.

## v2.0 Beta 2 — Phase G3 Special Advantage Integration
- Connected the canonical special-advantage registry to the protagonist Identity creation card.
- Added searchable catalogue browsing and category filtering for migrated legacy advantages, while retaining the legacy quick picker and fully editable custom advantage fields.
- Added a compatibility resolver with available / caution / unavailable states; compatibility guidance is surfaced without hard-blocking deliberate custom adaptations.
- Preserved registry identity and category through draft normalization, campaign character data and the initial narration context.
- Added Phase G3 integration regression coverage. Runtime advantage effects remain deferred to Beta 3.

## v2.0 Beta 2 — Phase G3.1 Cheat / Secret Inheritance Separation
- Split the former combined cheat-and-inheritance panel into two independent creation systems: the classic freeform Special Cheat / Unique Advantage editor and a separate Secret Inheritance editor.
- Preserved long-form custom cheat canon and template/legacy picker support; added dedicated inheritance fields for lineage, source, history, true nature, inherited assets, obligations, capabilities, hidden truths and exposure risks.
- Added separate Status cards and edit/remove actions; custom cheat and inheritance may be used independently or together.
- Migrated legacy secret inheritance fields into the new independent campaign record without discarding existing cheat data.
- Added distinct initial and ongoing narration context for inheritance lore, and restricted AI cheat advancement to the next configured stage only.
- Added regression coverage for legacy migration, independent persistence, long-form canon and prompt separation.
- Verification: 35/35 non-smoke test scripts passed individually; full smoke suite passed; 98 JavaScript/MJS syntax checks passed; standalone HTML build and assembled syntax checks passed. Browser/device acceptance remains outstanding.

## v2.0 Beta 2 — Phase G3.2 Cheat Preset Details
- Replaced the advantage preset card grid and legacy quick picker with one categorized dropdown; the selected preset's descriptive details appear directly below it.
- Added detailed guidance for all 26 cheat presets, including purpose, capabilities, activation, progression, resource costs, risks and story hooks.
- Kept the unlimited freeform cheat independent of preset selection. Choosing a preset only provides editable starting content; players can change or erase every suggested field.
- Added dedicated cheat fields for capabilities, activation/operation, resources, side effects, unlocks and discovery risks, alongside the existing effect, limitations, growth conditions, stages and long-form canon.
- Persisted the additional fields and included them in bounded cheat narration context.
- Clarified that Hidden Bloodline is a power/trait template; lineage history, claims and concealed ancestry remain in the separate Secret Inheritance system.

## Phase G4 — Adaptive Creation Field Integration
- Connected foundation-specific fields and extension-contributed fields to the protagonist Identity stage.
- Added grouped, collapsible adaptive field sections with type-aware controls for text, long text, numbers, selects, multi-selects, toggles and dates.
- Added bounded draft persistence for adaptive answers; changing foundation or selected extensions preserves answers in the draft without rendering inactive fields.
- Campaign creation now snapshots only the currently active adaptive field definitions and their answers, adds them to the protagonist record/profile, and includes concise answer canon in the initial narration prompt.
- Character normalization now preserves adaptive field definitions and answers across campaign state normalization.
- Added adaptive field validation and duplicate/invalid definition reporting. No gameplay mechanics are executed by these descriptive fields in Beta 2.


## 2026-12-10 — Beta 2 Phase G5 Integration QA and Collapsible Creation Sections

- Applied the shared persistent collapsible-section component to major Creation Studio sections across world foundation, modifiers, canon, progression, identity, adaptive details, cheat, secret inheritance, origin, relationships and opening setup.
- Preserved nested adaptive field disclosures and independent Cheat / Secret Inheritance panels.
- Added stable section IDs, persisted open/closed state and accessible `aria-expanded` state with collapsed summaries.
- Added Phase G5 integration/QoL regression coverage; 39/39 test scripts and 102/102 JavaScript/MJS syntax checks pass.
- Rebuilt the standalone artifact as `UWE-v2.0-beta2-phase-G5-integration-qa.html`.

## Phase H5.1 — Legacy source extraction
- Added 396 source-preserving JSON snapshots for active foundations, legacy presets, variants, modifiers, story premises, progression definitions, narrative profiles, advantages, cheat templates and presentation profiles/themes.
- Added deterministic extraction script, SHA-256 manifest and recursive field-level ledger (21,517 paths).
- Kept all legacy runtime sources intact; no content deletion or premature authority switch.


## Phase H5.2 — Field-Level Semantic Migration
- Converted preserved H5.1 definitions into independent reusable JSON libraries for foundations, variants, lore, canon, world rules, narrative conventions, character traits, origins, abilities, professions, regions, locations, attributes, resources, progression, faction ranks, modifiers, premises, advantages, cheat presets and presentation contributions.
- Added a complete 21,517-path destination map; every source field resolves to a semantic record or an explicit source-preservation record.
- Consolidated duplicate progression definitions while retaining both original source origins in provenance.
- Preserved all 396 original H5.1 snapshots unchanged and added a repeatable migration script plus focused integrity tests.


## Phase H5.4 — Migration Package Catalog
- Generated 3,249 package descriptors and a separate migration catalog/lock for the H5.2/H5.3 extracted libraries.
- Added descriptor and file SHA-256 verification plus isolated registry staging/integration tests.
- Kept runtime-authoritative package catalog empty because migrated content envelopes still require canonical schema adapters and strict parity validation.
- Renamed standalone output to the H5.4 milestone.

## H5.4a — Canonical schema adapter inventory
- Inventoried all 23 content-library collections (3,434 records).
- Added conservative schema-shaped package adapters for 102 modifier records, preserving the complete original record and source hashes.
- Explicitly retained 3,332 records as preservation-only pending semantic adapters; no guessed conversions or active-catalog activation.
- Added adapter preservation test and H5.4a build artifact naming.

## Phase H5.4b — Identity resolution
- Added namespaced canonical identities for all 3,434 content-library records.
- Added raw-ID alias index with explicit ambiguous alias handling.
- Added 2,880 exact provenance/compatibility cross-library references and an unresolved-reference ledger.
- Added deterministic generator and integrity test; active runtime catalog remains inactive pending H5.4c/H5.4d.

## UWE v2.0 Beta 2 — Phase H5.4c
- Added strict schema-backed integration checks for all 102 semantically adapted world modifiers.
- Fixed nested internal `$ref` resolution when a referenced schema uses its own `$defs`.
- Converted legacy string conflict/requirement references into schema-compliant `{ id }` references while preserving the full source record.
- Verified isolated registry registration, dependency/reference audits, legacy alias resolution, deterministic modifier composition and explicit conflict rejection.
- Kept the active runtime catalog and lock empty; 3,332 content records still require semantic adapters.

## v2.0 Beta 2 — Phase H5.4d
- Added reproducible field-level parity audit across H5.1 snapshots, H5.2 mappings, H5.3 presentation ledger, and H5.4 package descriptors.
- Verified 21,517/21,517 source field paths with no missing, extra, or duplicate mappings.
- Verified immutable snapshot hashes, migration destinations, presentation package hashes, and H5.4 package data hashes.
- Recorded one unledgered presentation artifact (`legacy-emblems.json`) as an explicit reconciliation item; preserved it without claiming ledger-backed parity.
- Kept the active runtime package catalog and lock empty pending complete canonical adapters and dependency validation.

## v2.0 Beta 2 — Phase H5.5a
- Added conservative semantic adapters for 102 lore entries, 330 canon entries and 262 world-rule entries (694 total).
- Added category-schema validation for every adapted package, canonical namespaced IDs, provenance, source hashes and complete original-record preservation.
- Kept all unadapted content collections and active runtime catalogs unchanged; H5.5a does not activate migrated packages.
- Added H5.5a adapter inventory, reproducible generator and strict validation tests.

## v2.0 Beta 2 — Phase H5.5b
- Added canonical foundation adapters for all 12 foundation source records, retaining the complete original payload and hash.
- Added canonical variant adapters for 55 variants whose legacy parent IDs match exactly one foundation.
- Preserved 33 variants without assigning a speculative parent: 12 ambiguous `medieval`, 11 `isekai`, 6 `shounen`, and 4 `time_timelines`.
- Added explicit parent dependencies and compatibility declarations for adapted variants, plus multi-registry contribution and merge-policy mapping.
- Added a foundation alias inventory; ambiguous and absent aliases remain unresolved by design.
- Added H5.5b strict schema, source preservation, parent dependency and deterministic composition tests. Runtime catalog remains inactive.

## v2.0 Beta 2 — Phase H5.5b
- Added conservative canonical adapters for all 12 current foundation records and 55 variants with exact parent-foundation matches.
- Added multi-registry variant contribution mapping for lore, canon, world rules, traits, origins, character pools, scenario context and presentation skin.
- Added explicit merge-policy translation for legacy append/replace modes; unspecified behavior defaults to conflict.
- Preserved 33 variants without guessing: 12 have ambiguous `medieval` parent aliases; 21 reference `isekai`, `shounen` or `time_timelines`, which have no matching foundation package in the current library.
- Added canonical foundation alias inventory, source hashes, lossless source preservation, strict schema tests and 55 deterministic composition checks.
- Kept the active runtime catalog and lock empty; no unresolved parent concept was fabricated as a foundation.

## v2.0 Beta 2 — Phase H5.5c
- Added canonical progression-framework adapters for all 14 legacy frameworks and preserved all 79 stage labels in source order.
- Preserved each legacy `baseNeed` as an uninterpreted advancement-rule value; the advancement model remains `custom` because the source does not define its exact runtime semantics.
- Added a dedicated `organization-rank-ladder` category schema and 14 independent institutional rank ladders containing all 71 legacy faction ranks.
- Kept institutional ranks separate from character power progression tracks.
- Added namespaced registry aliases and a raw legacy-alias index to avoid collisions between progression frameworks and rank ladders.
- Added an explicit foundation-to-progression reference map; 18 references remain unresolved because their identifiers do not exactly match any of the 14 framework IDs.
- Added strict schema, source-hash, ordering, grouping and non-conflation tests. Runtime catalog and lock remain inactive.

## v2.0 Beta 2 — Phase H5.5d
- Closed the missed narrative-profile migration: adapted all 17 H5.1/H5.2 narrative profiles into canonical `narrative-profile` packages.
- Preserved all 25 legacy control metrics across eight control-driven profiles; retained nine metadata-only profiles without inventing controls.
- Added explicit `unspecified` voice placeholder metadata because the canonical schema requires voice but legacy sources do not define it; no voice/tone/pacing/formatting semantics were fabricated.
- Preserved complete source records, snapshot parity, hashes, legacy metadata and category-scoped aliases.
- Enforced the presentation-only boundary: narrative profiles do not contribute world mechanics or rules. Active catalog and lock remain empty.

## v2.0 Beta 2 — Phase H5.5e
- Added canonical character-definition adapters for 53 attributes, 178 abilities, 178 professions, 219 origins, 457 character-trait records and 26 advantages.
- Added canonical resource-model adapters for all 36 resource definitions.
- Extended the character-definition schema with source-backed `attribute`, `aptitude`, `trait`, `body-template` and `advantage` kinds.
- Preserved all 1,147 complete source records, payload fields, collection-scoped aliases and SHA-256 hashes.
- Classified character-trait subtypes only from explicit `sourceField` markers; no body templates or aptitudes were re-labelled as species, lineages or skills.
- Explicitly reported that no source records exist in the audited content collections for species, lineages or standalone skills.
- Kept missing mechanics, resource regeneration/caps/consumption, origin progression semantics and cross-library dependencies uninterpreted rather than fabricating values.
- Added strict category-schema and isolated registry tests for all 1,147 packages. Active runtime catalog and lock remain empty.

## H5.5f — World and Narrative Content Adapters

- Added dedicated canonical package schemas for story premises, world locations, world regions and narrative conventions.
- Adapted 839 records: 58 premises, 178 locations, 178 regions and 425 narrative conventions (323 tropes, 88 tones, 14 narration directives).
- Preserved complete source records and hashes; resolved duplicate legacy IDs with filename-derived canonical IDs and unique collection-scoped aliases.
- Kept story premises distinct from starting scenarios and narrative conventions isolated from simulation/gameplay mechanics.
- Recorded organizations, factions, events and encounters as absent standalone source collections rather than fabricating records.
- Kept active runtime package catalog and lock empty pending later full migration integration.
- Extended H5.5f with 26 dedicated `cheat-preset` packages; preserved category, limits, stages and rich details separately from advantages and other cheat mechanisms.

## H5.5g — Final Content Reconciliation
- Audited all 23 H5.2 content collections and 3,434 source records.
- Added 14 canonical calendar-model packages and 14 archival legacy-preset bridge packages with field-level H5.2 destination maps.
- Normalized all 2,948 package aliases to collection-scoped IDs while preserving raw aliases.
- Verified 2,948 packages against strict category schemas and registered the complete set in an isolated registry.
- Explicitly recorded 33 unresolved variants, 18 unresolved foundation progression references and eight categories with no standalone source records.
- Carried forward the separate H5.3 unledgered `emblems/legacy-emblems.json` discrepancy; no presentation file was silently activated or discarded.
- Kept the active runtime package catalog and lock empty pending H5.6 dependency/composition acceptance.

## H5.6a — Variant taxonomy and cross-library reconciliation

- Reconciled 33 previously preservation-only variants using composable setting, arrival/transition, narrative-style and temporal-mechanics roles.
- Added canonical variant packages while preserving complete legacy migration records.
- Bound 18 foundation progression references to foundation-associated canonical frameworks; retained legacy labels and explicitly avoided claiming semantic equivalence.
- Updated foundation `defaultProgression` references to canonical package IDs.
- Reconciled the omitted genre-only emblem subset in the presentation manifest and field ledger, marking its duplicate relationship to the complete emblem package.
- Kept all new packages legacy-preserved; active runtime catalog and lock remain unchanged.

## H5.6b–H5.6c — Species, Lineage, Skill, Ability and Profession Libraries
- Added dedicated schemas and independent package libraries for species, lineages, skills, abilities and professions.
- Authored 76 curated starter packages: 12 species, 12 lineages, 20 skills, 20 abilities and 12 profession templates.
- Added explicit biology, inheritance, proficiency, ability activation and career contracts.
- Kept the existing 178 legacy ability/technique and 178 legacy profession name-only records unchanged and preservation-only.
- All 76 new packages pass isolated registry and category-schema validation; runtime activation remains deferred.

## H5.6d–H5.6e — Organizations, factions, events and encounters
- Added 16 reusable organization/faction templates with membership, recruitment, governance, succession, territory, resources, diplomacy and autonomous-development contracts.
- Added 12 world event and 12 encounter templates with deterministic trigger/resolution boundaries, autonomous simulation eligibility and continuity safeguards.
- Preserved existing institutional rank ladders and legacy rank records without rewriting or activation.
- Added isolated schema/registry tests; all 73 repository Node/MJS tests pass.
- Runtime catalog and lock remain intentionally empty pending H5.6h.

## H5.6f–H5.6g — World geography, origins and scenarios
- Added 16 canonical world-location and 12 world-region packages.
- Added 16 character-origin and 12 starting-scenario packages.
- Added a dedicated `character-origin` schema/category and corrected the `origins` registry mapping.
- Added H5.6f/g package validation and updated historical build-output expectations to the current milestone.
- Kept all new packages experimental and runtime activation deferred to H5.6h.

## H5.6h–H5.6i — Legacy extraction and mechanical definition generation
- Indexed 3,833 legacy source/content snapshot records and 2,981 canonical adapted packages.
- Added versioned typed mechanization contracts to all 2,981 legacy-preserved packages.
- Classified generation as source-defined/structured, context-inferred, or designed completion; retained original payloads and provenance.
- Added explicit lifecycle contracts, state-mutation boundaries, candidate effect families, confidence and unresolved-design reporting.
- Preserved no-guess policy for unsupported numeric costs, damage, scaling, prerequisites and transitions; no runtime package activation.
- Updated the H5.5d narrative adapter to preserve downstream mechanization metadata during deterministic rebuilds.

## H5.6k.1 — Unresolved Decision Resolution
- Resolved all 3,827 H5.6i/H5.6k decision slots across 1,359 affected adapted legacy packages.
- Added structured ability mechanics for 178 records, profession career/proficiency contracts for 178 records, and origin selection/state/lifecycle contracts for 219 records.
- Added domain-specific deterministic transition policies for world systems, geography, resources, rules, progression and institutional rank ladders.
- Preserved original migration payloads and source hashes; all generated assumptions remain review-required and runtime activation remains deferred to H5.6l.
- Added mechanical-completion validation API and target-aware relationship effect handling.

## H5.6l — Content Library Integration
- Registered 172 authored packages across 11 package types in the reproducible package catalog and lock as experimental baselines.
- Added descriptor wrappers and payload snapshots with source provenance and SHA-256 verification.
- Added cross-library integration map for identity, capabilities, institutions, geography, world activity and campaign opening.
- Added explicit separation between experimental catalog registration and campaign-selectable activation; no package is promoted to canonical active status without review approval and campaign-context resolution.
- Kept all 2,981 adapted legacy packages outside the runtime catalog and retained review gates on all 1,359 generated legacy-completion packages.
- Added package activation assessment API and integrated it into the standalone application.
- Updated historical regression tests for the populated experimental catalog; all 79 Node/MJS tests pass.

## Phase I3 Increment 2 — Archetype and Identity Separation
- Added dedicated semantic renderers for Protagonist Archetype and Character Identity & Background.
- Kept archetype, profession, and identity draft fields separate; retained legacy adapters pending later migration.
- Added regression coverage for semantic renderer ownership.

## Phase I4 Increment 1 — Identity/Background profile round-trip
- Expanded CreationDraft-to-character-profile mapping for full identity fields and canonical appearance.
- Added structured identity/background synchronization back to CreationDraft, including background history and upbringing.
- Preserved legacy appearance text during normalization.
- Added I4 identity/background contract regression coverage.

## UWE v2.0 Beta 2 — Phase I4 Increment 2
- Normalized structured education and service history records with bounded field ownership.
- Isolated custom character catalogues to each CreationDraft to prevent global registry leakage.
- Added collision-safe custom background IDs and checkpoint/mode-preservation regression coverage.
- Restored manifest-declared reserved library directories without activating content.
- Verified 84/84 automated test files, source syntax, standalone build, and deterministic build output.
