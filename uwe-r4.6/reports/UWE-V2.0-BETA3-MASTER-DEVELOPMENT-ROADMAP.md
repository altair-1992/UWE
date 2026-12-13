# UWE v2.0 Beta 3 — Master Development Roadmap

**Document status:** Planning baseline  
**Repository branch:** `src-r4.6`  
**Product line:** Universal World Engine v2.0  
**Scope:** Remaining Beta 2 work, then the proposed Beta 3 gameplay redesign  
**Last updated:** 2026-12-13

---

## 1. Purpose and planning rules

This roadmap consolidates the currently available UWE development handoff and project discussion into an ordered implementation plan. It is a planning baseline, not evidence that future phases are implemented or accepted. The Beta 3 phases J–U below are a proposed structure for the gameplay redesign; detailed mechanics should be confirmed against the existing source and accepted design decisions before implementation.

Guiding rules:

1. **Reuse before rebuild.** Extend the current world foundation, modifier/composition engine, character model, CreationDraft, progression, relationship and genealogy systems, persistence, and UI infrastructure.
2. **One authoritative state.** Simulation systems must read and update a validated campaign state through explicit interfaces; avoid competing copies of canonical data.
3. **Deterministic engine, assisted narrative.** AI may propose actions and prose, but the engine validates rules, permissions, costs, and consequences before committing state.
4. **Knowledge is not omniscience.** Character decisions and narrative output must respect viewer-specific knowledge and privacy boundaries.
5. **Foundation-driven mechanics.** Load mechanics required by the selected world foundation and modifiers instead of activating every genre system in every campaign.
6. **Incremental, testable delivery.** Each increment needs focused regression tests, migration coverage where relevant, and a browser/standalone build check.
7. **Protect completed work.** Phase R and other accepted subsystems remain regression-protected while Phase I and later gameplay work proceed.

## 2. Current development position

The following is a working status assessment based on the latest project handoff and conversation context. It must be reconciled with the current branch and CI before release claims are made.

| Area | Working status | Remaining gate |
|---|---|---|
| Phase H — modular content/library migration | H5.1–H5.6 automated migration/integration accepted; 27 H regression tests pass, 172 authored packages are schema/hash/dependency validated and catalogued as experimental | Campaign-specific package approval/activation, full-browser UI, Android/WebView and long-duration balance checks remain external release gates |
| Phase I — Creation Studio redesign | I1–I9 and B2-I2 implementation and automated acceptance complete on `src-r4.6`; all ten semantic stages and variant-specific modifier recommendations are regression-protected | Proceed to Beta 2 release-candidate integration; physical-device/WebView and live-provider checks remain external release gates |
| Phase R — relationship systems | R0–R8 implementation and 35/35 discovered RGS Node regression tests pass on src-r4.6; RGS regression is now a blocking CI gate | Full-browser Link Party Member acceptance, historical owner-save migration, Android/WebView and live-provider privacy checks remain external release gates |
| Beta 2 integration | H5 27/27, RGS 35/35, Phase I/B2-I2 and campaign/IndexedDB integration suites pass in blocking CI; standalone smoke passed | Full-browser Link Party Member, Android/WebView, historical owner-save migration, live-provider privacy and campaign-specific H5 package approval remain before public release |
| Beta 3 gameplay redesign | Proposed; not yet an implementation claim | Confirm architecture and implement phases J–U in dependency order |

### Phase I semantic stages

The target Creation Studio contains ten distinct semantic stages:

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

The stage model must own its own data, validation, completion state and navigation. Existing renderers may be reused as components, but the new workflow must not depend on a legacy combined-stage renderer as its source of truth.

## 3. Beta 2 completion plan

### B2-H — Phase H final library integration — AUTOMATED ACCEPTANCE CLOSED

- All 27 discovered H5 migration/schema/package tests pass in blocking CI; the presentation JSON Schema test validates 225 packages with 0 errors.
- The 172 authored H5.6 packages have stable descriptors, payload hashes, source provenance, validated category schemas, resolved dependencies and declared references.
- All 3,827 mechanical decision slots are resolved; generated legacy completions remain explicitly review-gated.
- 172 authored packages remain experimental, 0 are canonical active and 0 are campaign-selectable by default. This is deliberate: promotion requires campaign context, explicit review approval and supported runtime handlers; no blanket activation is permitted.
- See reports/B2-H-LIBRARY-INTEGRATION-ACCEPTANCE.md and reports/PHASE-H5.6l-CONTENT-INTEGRATION-REPORT.md.

**External release gates:** approve only the packages needed by a selected campaign, then verify full-browser package discovery/activation, Android/WebView and long-duration campaign balance.

### B2-I — Phase I Creation Studio redesign

Complete the ten semantic stages and shared CreationDraft lifecycle.

#### I1 — Creation architecture
- Maintain a shared creation model for Guided, Custom, AI-assisted and Quick Start modes.
- Keep stage definitions, field ownership, validation and navigation independent of presentation.
- Ensure each mode writes to the same canonical draft model.

#### I2 — CreationDraft lifecycle — CLOSED
- Shared versioned draft envelope, revision tracking, persistence, checkpoints, restore and reusable templates.
- Debounced and monitored autosave with visible status and retry handling.
- Interrupted-session recovery prompt with explicit restore/keep-current choices.
- Saved-draft, checkpoint and template management.
- Three-way AI proposal rebase with field-by-field conflict choices; local edits are preserved by default.
- Automated cold-restart, lifecycle, AI proposal, browser persistence and standalone build acceptance passed in workflow #312.
- Remaining physical-device/WebView, storage-eviction and live-provider checks are release/field acceptance gates, not open I2 implementation tasks.

#### I3 — Semantic stage migration
- Finish moving fields to their owning semantic stages.
- Remove legacy stage assumptions from workflow navigation and completion logic.
- Keep compatibility adapters only where required for old saves or templates.

#### I4 — Identity & Background acceptance
- Complete field coverage, validation, defaults, migration and UI acceptance.
- Confirm identity/background data is available to downstream character and narrative systems without duplication.

#### I5 — Progression & Abilities
- Configure starting attributes, skills, traits, abilities and advancement assumptions.
- Respect world foundation and modifier constraints.
- Distinguish starting capabilities from future progression.

#### I6 — Starting Situation & Affiliations — AUTOMATED ACCEPTANCE CLOSED
- Configure starting location, circumstances, resources and relevant affiliations.
- Validate party/resource records, relationship targets, numeric resource fields and duplicate IDs.
- Campaign candidate-builder and IndexedDB save/reload fixtures verify starting context.
- Guided/Custom/AI-assisted mode parity, standalone smoke test and source packaging pass on `src-r4.6`.
- Physical-device/WebView and live-provider checks remain external release gates.

#### I7 — Special Advantages — AUTOMATED ACCEPTANCE CLOSED
- Added bounded multi-select structured advantage records while retaining the legacy cheat editor and independent Secret Inheritance canon.
- Integrated registered and embedded custom definitions, starting stages, requirements/conflicts, foundation compatibility warnings and bounded cost metadata validation.
- Candidate builder, profile normalization, checkpoint/template lifecycle, IndexedDB campaign save/reload, UI parity, standalone smoke and source packaging pass on `src-r4.6`.
- Cost metadata is validated and retained; automatic spending is not applied because no shared advantage-purchase budget or runtime cost consumer is defined.
- See `reports/PHASE-I7-ROADMAP.md` for the source audit and acceptance evidence.

#### I8 — Narrative Configuration — AUTOMATED ACCEPTANCE CLOSED
- Added campaign-level perspective, tense, viewpoint, dialogue, player-agency and content preference settings while retaining legacy pacing and narrative profiles.
- Preferences are versioned, validated and included in the campaign snapshot, opening prompt and ongoing AI turns; global AI Hub settings remain separate.
- Hard engine permissions, player agency, character knowledge and platform safety boundaries remain authoritative.
- Checkpoint/template lifecycle, IndexedDB save/reload, UI contract, standalone smoke and source packaging pass on `src-r4.6`.
- See `reports/PHASE-I8-ROADMAP.md` for detailed acceptance evidence.

#### I9 — Review & Launch — AUTOMATED ACCEPTANCE CLOSED
- Final review summarizes world, protagonist, party, affiliations, relationships, legacy and structured advantages, resources/assets, narrative preferences and opening context.
- Blocking errors and non-blocking warnings are displayed separately; blockers prevent launch.
- Launch persists the latest draft, guards duplicate submissions, commits records before in-memory state and restores records/state/undo history on failure.
- Dynamic transaction tests verify commit order, rollback and draft recovery; Guided/Custom/AI-assisted review parity, standalone smoke, IndexedDB and source packaging pass on `src-r4.6`.
- See `reports/PHASE-I9-ROADMAP.md` for acceptance evidence.

### B2-I2 — World modifier presets

Implement presets as a curated convenience layer over the existing modifier registry—not as a replacement for world foundations, variants or modifier mechanics.

**Preset layer requirements**

- A versioned preset registry with stable preset IDs, display names, descriptions and curated modifier selections.
- Every preset modifier reference must resolve to an existing modifier ID. Do not invent IDs or duplicate modifier definitions.
- Optional modifiers and recommended intensity/scope settings may be included where supported by the existing schema.
- Presets must run through the existing modifier dependency, conflict and validation resolver.
- Presets must serialize through CreationDraft and survive save/reload and migration.
- Support user-created custom presets through the existing persistence/export conventions where available.

**Initial preset candidates (subject to registry reconciliation)**

- Balanced World
- High Magic
- Low Magic
- Political Intrigue
- Ancient Civilization
- Monster Apocalypse
- Divine Conflict
- Technological Advancement
- Cultivation World
- Dark Fantasy
- Mythological World
- Custom

These are thematic candidates, not confirmed modifier IDs or guaranteed compatible combinations. Each preset must be assembled only after auditing the actual modifier catalog.

**User experience**

- Add a preset dropdown at the top of World Modifiers.
- Show a concise explanation, selected modifier count and relevant compatibility notes.
- Before replacing an existing selection, show the added and removed modifiers and require explicit confirmation.
- Preserve manual changes after preset application; users can add, remove and configure individual modifiers.
- Display unresolved dependencies and conflicts through the existing resolver.
- Provide a clear route to save the current selection as a custom preset.

**Acceptance tests**

- Every built-in preset resolves all IDs.
- Applying a preset produces the expected selection.
- Reapplying or switching presets never silently destroys manual work.
- Manual additions/removals remain intact until the user explicitly changes the preset.
- Conflicts, requirements and incompatible combinations are reported.
- Draft save/reload, export/import and migration preserve preset and modifier state.
- All four creation modes can use the same preset data.

### B2-R — Phase R relationship-system acceptance — AUTOMATED ACCEPTANCE CLOSED

The full discovered RGS Node regression suite passes 35/35 with zero accepted baseline exceptions and zero unaccepted failures. The workflow now treats this suite as a blocking CI gate. See reports/B2-R-RELATIONSHIP-SYSTEMS-ACCEPTANCE.md.

- Validate canonical relationship and family records, parentage, kinship, partnership and relationship dynamics.
- Validate legitimacy, dynasty, inheritance and succession paths.
- Verify viewer-specific knowledge projections and privacy redaction.
- Confirm hidden facts do not leak through summaries, aggregate outcomes, UI, AI context or exported data.
- Test save/reload, migration, malformed records and long relationship histories.
- Add cross-system scenarios that connect relationships to organizations, politics and campaign events.

**Automated exit criteria:** documented RGS regression suite passes; privacy/knowledge-boundary, persistence, migration and campaign-launch contracts pass. **External release gates:** full-browser Link Party Member interaction, representative historical owner saves, Android/WebView and live-provider privacy acceptance.

### Beta 2 release gate

**Automated integration acceptance is complete** on `src-r4.6`: H5 27/27, RGS 35/35, Phase I/B2-I2, campaign launch/rollback, standalone smoke and native IndexedDB acceptance passed in the blocking workflow. The integrated standalone/source artifact is being packaged under the Beta 2 Integration-RC label.

Public release remains gated on:

- Campaign-specific approval before any H5 experimental package is promoted to campaign-selectable status.
- Full-browser Link Party Member and relationship dossier interaction.
- Representative historical owner-save migration/import/export acceptance.
- Android/WebView and supported mobile storage/reconnect acceptance.
- Live AI-provider privacy, action-validation and narrative-consistency checks.
- Long-duration campaign balance/performance for any newly activated mechanics.
- Release notes and known limitations.

The H catalog remains experimental by default; no blanket activation of the 172 authored packages or 1,359 review-gated legacy completions is permitted.

---

## 4. Proposed Beta 3 gameplay redesign

Beta 3 should make the created world behave as a coherent, evolving simulation. It should connect existing systems rather than replace them. The proposed sequence below is a dependency-oriented plan; phase boundaries and detailed mechanics remain subject to source audit and design confirmation.

### Phase J — Gameplay architecture and campaign-state integration

**Status:** J1 source audit baseline recorded; J1–J4 implementation not yet started. See reports/PHASE-J-ROADMAP.md.

**Goal:** establish the authoritative runtime model that connects existing systems.

- **J1 Authoritative campaign state:** define canonical campaign state, system-owned state modules, validation boundaries, derived projections, event history and versioned save compatibility.
- **J2 Universal time and calendar:** unify date/time, calendars, schedules, aging, travel duration, seasons and scheduled events by reusing existing calendar/time models.
- **J3 Event and consequence engine:** standardize event identity, participants, preconditions, consequences, visibility, history records and deterministic application.
- **J4 System integration contracts:** define how characters, relationships, organizations, locations, economy, progression and world events exchange validated changes.

**Exit criteria:** one authoritative state; deterministic event application; stable save/reload; clear system contracts; no duplicate canonical state.

### Phase K — Character simulation and autonomy

**Goal:** make non-player characters act consistently within their capabilities and knowledge.

- **K1 Character decision model:** goals, motivations, needs, personality, relationships, fears, ambitions, memories and known information.
- **K2 Autonomy scheduler:** choose and validate actions based on goals, time, resources, location, capability and knowledge.
- **K3 Life simulation:** support relevant life transitions such as birth, aging, education, work, partnership, family, retirement and death, reusing genealogy and relationship systems.
- **K4 Character history:** record consequential actions and events in a queryable, privacy-aware history.

**Exit criteria:** autonomous actions are rule-validated, explainable, bounded by knowledge/resources and reproducible in tests.

### Phase L — Organizations, factions and politics

**Goal:** simulate collective actors and structured authority.

- **L1 Organization model:** clans, guilds, sects, academies, kingdoms, empires, corporations and other foundation-appropriate institutions.
- **L2 Governance and authority:** leadership, offices, laws, titles, succession, legitimacy and delegated authority.
- **L3 Inter-faction relations:** alliances, rivalry, trade, vassalage, hostility, competition and war states where supported.
- **L4 Organization autonomy:** goals, resources, membership, internal decisions and responses to world events.

**Exit criteria:** organizations have validated membership, authority, goals and relations; political changes create coherent historical events.

### Phase M — Economy and resources

**Goal:** create a consistent resource model with meaningful local and organizational consequences.

- **M1 Economic primitives:** currencies, goods, services, production, consumption and exchange.
- **M2 Markets and trade:** supply/demand, prices, routes, merchants and regional variation.
- **M3 World resources:** land, food, minerals, energy, magical resources and infrastructure where enabled.
- **M4 Economic consequences:** connect resource availability and wealth to character livelihoods, organization power, stability and prosperity.

**Exit criteria:** transactions preserve value and resource constraints; markets and trade produce testable state changes; economic simulation can be bounded for performance.

### Phase N — World and environment simulation

**Goal:** make locations and world conditions active participants in the campaign.

- **N1 Geography and settlement:** regions, cities, settlements, territories, routes and ownership, reusing existing location data.
- **N2 World activity:** encounters, conflicts, discoveries, natural phenomena, environmental change and world events.
- **N3 Foundation/modifier-driven mechanics:** activate only the systems required by the selected world configuration—for example magic, cultivation, technology, gates, trials or post-apocalyptic survival.
- **N4 World autonomy and simulation controls:** configurable time steps, activity levels, event budgets and performance limits.

**Exit criteria:** world events respect location, time, rules and enabled mechanics; simulation load is configurable and bounded.

### Phase O — Gameplay interface

**Goal:** expose the simulation through a coherent player-facing interface.

- **O1 Campaign dashboard:** current situation, active character, location, time, important relationships and recent events.
- **O2 Character management:** identity, appearance, attributes, skills, progression, inventory, relationships, background and history.
- **O3 World management:** map, locations, organizations, factions, politics, economy and history.
- **O4 Relationship and dynasty interface:** interactive family tree, relationship history, connections, dynasty and succession, reusing Phase R.
- **O5 Journal and event history:** personal, relationship, political, world, progression and discovery events.

**Exit criteria:** important state is inspectable; UI uses canonical projections; actions have clear validation and consequence feedback.

### Phase P — AI and narrative integration

**Goal:** use AI to make interaction expressive without allowing it to bypass simulation rules.

- **P1 Context assembly:** provide relevant location, characters, recent events, known relationships, world rules, modifiers and objectives.
- **P2 Structured action proposals:** AI returns typed action proposals; engine validates permissions, prerequisites, costs and consequences.
- **P3 Narrative consistency:** enforce character knowledge, world rules, capabilities, relationships and historical continuity.
- **P4 Emergent narrative:** derive stories from player actions, character autonomy, organizations and world events rather than relying only on predefined branches.

**Exit criteria:** AI cannot directly mutate canonical state; rejected proposals are safe; generated narrative does not reveal inaccessible knowledge or contradict validated history.

### Phase Q — Advanced gameplay systems

**Goal:** deepen moment-to-moment and long-term gameplay using modular mechanics.

- **Q1 Advancement:** experience, practice, training, breakthroughs, mastery and evolution.
- **Q2 Conflict and combat:** encounters, capabilities, equipment, damage, recovery, tactics and environmental effects.
- **Q3 Special systems:** magic, cultivation, technology, special abilities and artifacts, activated by foundations/modifiers.
- **Q4 Consequences and risk:** injury, reputation, political consequences, resource loss, relationship changes and death.

**Exit criteria:** each mechanic has explicit rules, deterministic resolution, persistence and tests; irrelevant mechanics remain inactive.

### Phase S — Cross-system integration

**Goal:** prove that systems form a living simulation rather than isolated feature modules.

Representative integration chains:

- Partnership or marriage → family relationships → inheritance/legitimacy → political alliance → faction relations → resource and economic effects.
- World event → character knowledge → autonomous decisions → organization response → political/economic changes → historical record.
- Training or progression → capability changes → action eligibility → conflict outcomes → reputation and relationship consequences.
- Travel → time advancement → location changes → encounter opportunities → event history.

**Exit criteria:** end-to-end scenarios pass with consistent state, history, permissions and save/reload behavior.

### Phase T — Performance, persistence and platform reliability

**Goal:** make long-running campaigns practical and recoverable.

- **T1 Persistence:** robust save/load, version migration, atomic writes and interrupted-save recovery.
- **T2 Scale:** large populations, relationship graphs, event histories and world data.
- **T3 Simulation performance:** scheduling, batching, caching and configurable simulation budgets.
- **T4 Platform compatibility:** desktop browsers, mobile browsers and Android WebView where supported.
- **T5 Diagnostics:** validation reports, performance instrumentation and recoverable error handling.

**Exit criteria:** long-running campaign tests remain within agreed performance budgets; save recovery and migration are verified on supported platforms.

### Phase U — Beta 3 acceptance and release

**Goal:** demonstrate a complete, coherent gameplay loop.

Acceptance coverage:

- Create campaigns using multiple world foundations and modifier combinations.
- Launch, save, reload and continue campaigns reliably.
- Simulate autonomous characters and life events.
- Maintain relationship, family, dynasty and succession consistency.
- Run organization, faction and political interactions.
- Demonstrate economy/resource consequences.
- Demonstrate foundation-appropriate world mechanics.
- Validate AI proposals and narrative against canonical rules and knowledge boundaries.
- Complete cross-system scenarios over short and extended time periods.
- Pass performance, persistence, browser and mobile compatibility gates.
- Generate source and standalone artifacts from the accepted release commit.

---

## 5. Recommended implementation order and dependencies

The recommended critical path is:

1. Close H final integration and protect the accepted baseline.
2. Complete I semantic stages, modifier presets and Creation Studio acceptance.
3. Close Phase R acceptance and cross-system privacy tests.
4. Complete Beta 2 end-to-end integration and release candidate.
5. Implement J authoritative state, time and event contracts.
6. Implement K character simulation, then L organizations/politics and M economy.
7. Implement N world simulation using the foundation/modifier composition model.
8. Build O gameplay interface over stable canonical projections.
9. Add P AI/narrative integration after deterministic action validation exists.
10. Add Q advanced gameplay modules.
11. Complete S cross-system scenarios, T reliability/performance, and U release acceptance.

Some work can proceed in parallel only when its data contracts are stable. For example, UI prototypes may progress alongside simulation modules, but they must not create competing canonical state.

## 6. Engineering and delivery gates for every increment

Each increment should include:

- Source audit before editing; identify existing implementation and avoid duplicate systems.
- Stable identifiers and explicit schema/version decisions.
- Unit and regression tests for new behavior and affected legacy behavior.
- Save/load and migration tests for persisted data.
- Knowledge/privacy tests where character visibility or AI context is involved.
- Browser console and standalone HTML smoke checks.
- Mobile/Android WebView checks when the affected UI or runtime path requires them.
- Updated implementation report and known limitations.
- CI run on the working branch.
- Source ZIP and standalone application artifacts from the same verified commit when a build is produced.

Do not mark a phase complete solely because files or UI controls exist. Completion requires behavior, integration, persistence, regression and acceptance evidence.

## 7. Decisions to confirm during detailed design

The roadmap intentionally does not invent unresolved mechanics. Before implementing the corresponding phase, record decisions for:

- Canonical campaign-state schema and event transaction semantics.
- Simulation tick granularity and player-configurable time advancement.
- Character autonomy frequency and population/performance limits.
- Economic abstraction level and resource accounting.
- Geographic/map representation and travel model.
- Which foundation/modifier combinations activate each advanced mechanic.
- AI provider boundaries, action schema and failure behavior.
- Target browser and Android WebView support matrix.
- Beta 3 scope cut: minimum playable loop versus optional advanced systems.

## 8. Definition of done

A phase is complete only when its declared scope is implemented, tested, integrated, persisted where applicable, documented, and accepted. A successful CI run is necessary but not sufficient. Release artifacts must correspond to the exact commit that passed the release gates.

---

**Planning note:** This document is the consolidated roadmap baseline for ongoing work on `src-r4.6`. It does not change the status of any phase by itself and does not authorize destructive rewrites of existing systems.
