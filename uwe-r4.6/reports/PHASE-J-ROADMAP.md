# Phase J — Gameplay Architecture and Campaign-State Integration

**Branch:** src-r4.6  
**Status:** J1–J3 are implemented and CI-verified. J4.1 cross-system command/mutation audit is recorded; domain handler integration is next.

## Objective

Establish one authoritative runtime model that connects the existing character, relationship, organization, location, economy, progression and world-simulation systems. Reuse the current campaign state and calendar rather than introducing a second competing state root or clock.

## J1 source audit — authoritative campaign state

| Current owner | Existing representation | Observed responsibility | J1 decision |
|---|---|---|---|
| Campaign aggregate | Root state object S | Single in-memory campaign aggregate passed through gameplay, simulation, save/load and UI. | Retain S as the sole canonical aggregate; do not create a second campaign root. |
| World clock | S.t | Elapsed in-world minutes; normalized non-negative by normalizeState. | Treat as the canonical campaign minute counter. |
| Calendar definition | S.worldConfig.calendar | minutesPerDay, daysPerYear and startYear used by formatClock and getAge. | Keep calendar configuration owned by the selected world configuration. |
| World simulation cursor | S.worldSim.lastSimulatedMinute | Monotonic cursor; simulateWorldElapsed prevents rewinds and bounds catch-up ticks. | Treat as a derived processing cursor, never a second clock. |
| Protagonist | S.char | Identity, attributes, age origin, progression stage, inventory-adjacent and character-specific state. | Character system owns protagonist fields; other systems reference stable character IDs. |
| NPC dossier compatibility | S.rel and S.npcRecords | Legacy NPC name/role/status and dossier data consumed by UI and off-screen simulation. | Preserve as compatibility/dossier data; do not use name-only values as canonical relationship identity. |
| Party | S.party and campaign profile records | Player characters and companions assembled at campaign launch. | Party system owns roster and control mode; RGS owns person-to-person relationship edges. |
| Relationship graph | RGS-owned records and social-link compatibility projections | Stable IDs, typed links, knowledge, evidence, genealogy and relationship events. | RGS remains canonical for relationship identity/edges; family/social projections must remain derived or explicitly marked compatibility. |
| World simulation | S.worldSim | Factions, diplomacy, settlements, NPC profiles/activities, bounded activity feed and durable world chronicle. | World simulation owns its state namespace; event history ownership must be clarified in J3. |
| Progression | Character progression fields plus progression event APIs | Stage/skill/technique advancement and achievement events. | Progression owns progression records; event APIs become validated integration commands. |
| Economy and inventory | S.economy and S.inventory | Assets, market mood, items and techniques; currently updated by separate mechanics/simulation paths. | Keep separate domain owners and route mutations through validated transactions in J4. |
| Durable campaign storage | IndexedDB stores turns, entities, codex and key/value state plus campaign revision | Atomic campaign replacement, revision conflict detection and reconnect behavior. | Storage is persistence infrastructure, not a second source of truth; in-memory S is committed only after durable replacement. |
| Save compatibility | normalizeState, sanitizeCampaignState, save import/export envelopes | Legacy repairs, relationship normalization and state sanitization are distributed across load/save paths. | Define a versioned state contract and explicit migration ownership without removing compatibility adapters prematurely. |

### Current architecture observations

- normalizeState(raw) clones/scrubs the loaded aggregate, normalizes S.t, world simulation, atlas, family/relationship records, NPC dossiers, style state, inventory, economy, lore and progression definitions.
- sanitizeCampaignState(S) scrubs placeholder data, normalizes family/relationship records, NPC dossiers, RGS state and social-link projections before persistence.
- world-sim.js provides deterministic bounded elapsed simulation, NPC aging/development, settlement economy ticks, faction/diplomacy/territory consequences and confirmed world chronicle records.
- mechanics.js estimates action duration, sanitizes AI patches and bounds time/resource/attribute/item/technique deltas.
- core/storage.js provides IndexedDB transactions, campaign revisions, conflict detection and LocalStorage compatibility/fallback behavior.
- Relationship events and world simulation have separate event/history structures; there is no single generic campaign event/consequence contract yet.
- Time is represented consistently as elapsed minutes in the primary paths, but action duration, calendar display, NPC schedules, travel, seasons and event scheduling do not yet share one explicit time-service contract.
- Domain mutation APIs exist (RGS, progression, economy, world simulation), but their cross-system command/validation contract is distributed.

## Work packages

| Increment | Scope | Exit evidence |
|---|---|---|
| J1 | Authoritative campaign state: canonical namespaces, system-owned state modules, validation boundaries, derived projections, event history and versioned save compatibility. | **Implemented in the first increment**: root S remains canonical; ownership/projection metadata added; campaignStateVersion=1 is normalized and future versions fail closed; normalizeState enforces the read-only contract validator. CI acceptance pending; browser startup contract correction now distinguishes pre-campaign setup from launched campaigns. |
| J2 | Universal time and calendar: date/time, calendars, schedules, aging, travel duration, seasons and scheduled events. | **Complete and CI-verified**:  shared pure calendar service; duration parsing, clock formatting, protagonist/NPC aging, NPC day periods, optional month/season metadata, daily/weekly schedule occurrence, overnight schedule windows, calendar-scaled default action durations and catch-up budget use campaign calendar parameters. Calendar-aware player travel duration and deterministic daily/weekly schedule primitives are complete. Event queue processing belongs to J3; route-distance travel estimates require the future route-distance model. |
| J3 | Event and consequence engine: event identity, participants, preconditions, consequences, visibility, history and deterministic application. | **Complete and CI-verified**: S.campaignEvents schema, normalization, stable-ID queueing with bounded non-evicting pending capacity, idempotent handler execution, preconditions, rollback isolation, viewer-scoped projections and a registered world-simulation consequence handler. World event confirmation now uses the campaign event transaction instead of directly applying consequences. J3.4 adds explicit causal-reference validation, due-time gating and deterministic due-event batch processing after each gameplay turn. World event feed/chronicle entries synchronize with canonical event outcomes. J3.5 pending/applied event save-load round-trip is CI-verified through the save-envelope export/import contract. Due-event automation, world-event synchronization, viewer-safe journal UI, save/load round-trip, deterministic causal links and bounded queue safety are CI-verified. |
| J4 | System integration contracts: characters, relationships, organizations, locations, economy, progression and world events exchange validated changes. | **J4.1 audit recorded; J4.2 typed handlers implemented** for XP, resources, attributes, tension, location, inventory, economy and RGS relationship creation. Mixed command batches apply through one campaign-event transaction; CI acceptance pending. |

## Invariants

- Root S remains the sole authoritative campaign aggregate.
- S.t is the sole canonical in-world clock; worldSim.lastSimulatedMinute is a processing cursor.
- Stable entity IDs, not display names, identify participants and relationships.
- Derived UI/projection data cannot become a second source of truth.
- Events are deterministic, idempotent and validated before consequences are committed.
- Viewer-specific knowledge and RGS privacy boundaries apply to every event projection.
- Save/load and campaign replacement remain revision-aware and transactional.
- No Playwright; retain the lightweight Node/Chromium CDP workflow.

## Acceptance

Phase J is complete only when one canonical state/clock contract is documented and enforced, events have stable identities and deterministic consequences, all domain systems exchange validated commands, and save/reload preserves the same canonical result without duplicate state or events.

## J1 implementation update

- Added engine/campaign-state-contract.js with explicit canonical owners, compatibility projections and a read-only validator.
- Added campaignStateVersion=1 to the normalized campaign aggregate; legacy unversioned states migrate to version 1, while a future unsupported version is rejected rather than silently downgraded.
- normalizeState now validates the canonical aggregate after existing character, RGS and world-simulation normalizers have run. Pre-campaign setup states are explicitly allowed to omit a protagonist; a launched campaign still requires a canonical protagonist record.
- Added phase-j1-campaign-state-contract-check.mjs and wired it into the blocking CI workflow.

## J2 source audit — universal time and calendar

| Existing path | Current behavior | J2 decision |
|---|---|---|
| `S.t` | Campaign elapsed minutes; normalized non-negative by normalizeState. | Keep as the only canonical in-world clock. |
| `worldConfig.calendar` | Defines minutesPerDay, daysPerYear and startYear. | Keep this as the calendar authority; extend with optional validated month/season metadata only where a world defines it. |
| `formatClock(S, minute)` | Uses calendar minutesPerDay but assumes 60-minute hours and displays year/day/time. | Route through a shared time service while preserving existing display compatibility by default. |
| `getAge(S)` / `npcAgeAt(S, id, minute)` | Both use minutesPerDay × daysPerYear; they are already calendar-aware. | Reuse one elapsed-years helper so protagonist and NPC aging cannot diverge. |
| `estimateStepMins(input, aiText, patchMins)` | Uses fixed 1,440-minute days, 10,080-minute weeks, 43,200-minute months and 525,600-minute years; it has no campaign/calendar argument. | Add a campaign-aware duration conversion path and retain a default-calendar compatibility fallback. |
| `simulateWorldElapsed(S, targetMinute, cfg)` | Uses S.t-compatible elapsed minutes and a monotonic processing cursor; catch-up budget currently multiplies maxCatchupDays by fixed 1,440. | Keep monotonic cursor semantics; derive catch-up budget from the selected calendar's minutesPerDay. |
| `worldSimPeriod(S, minute)` | Uses calendar day length but fixed 6/12/18 hour boundaries. | Derive morning/afternoon/evening windows from the calendar day fraction. |
| `worldSimScheduledActivity(profile, period)` | Reads broad text schedule labels such as Night/Morning/Afternoon/Evening. | Preserve as a legacy adapter; introduce a canonical minute-of-day schedule representation for new records. |
| Seasons and scheduled world events | No shared season resolver or general calendar schedule API was found in the audited paths. | Add optional season definitions and deterministic next-occurrence helpers; do not invent seasons for worlds that do not define them. |

### J2 hand-off notes

- Daily/weekly occurrence and overnight schedule-window helpers are available. NPC off-screen simulation normalizes and consumes structured schedule-window records. The generic scheduled event queue is explicitly assigned to J3.
- Player-described travel actions use campaign calendar units. Route-distance estimates and arrival scheduling remain an optional location/travel integration for J4 once route distance and speed semantics are defined.
- Month and season definitions are optional and validated at normalization time. Season-specific world consequences and holidays can be added by J3 event handlers or later world-content packages.
- Leap-day rules and calendar-specific schedule collision ordering remain future calendar extensions; the current J2 contract covers custom day/hour lengths, wraparound seasons and deterministic schedule windows.

### J2 implementation update

- Added engine/time-service.js as a pure calendar service. It reads the existing campaign calendar and never stores or advances campaign time.
- Centralized elapsed-year conversion for protagonist and NPC aging.
- Added optional month and season interpretation, custom minutes-per-hour formatting, calendar-aware duration conversion, four equal day-period windows, daily/weekly schedule occurrence calculation, overnight schedule windows and catch-up budget calculation.
- NPC off-screen profiles now preserve up to 32 validated structured schedule windows. World simulation evaluates the active window at the simulated minute and uses its activity as the NPC's scheduled action, while retaining the legacy text-period schedule adapter.
- Routed formatClock, estimateStepMins, NPC age/period logic and bounded world-simulation catch-up through the shared service. The turn processor now passes its active campaign state to the duration estimator. Keyword defaults for sleep, training, travel, rest and retreat scale by the campaign's configured hours/days; minute-scale combat, search, social and trade actions remain minute-based. Existing 1,440-minute/60-minute-hour/365-day worlds retain their previous behavior.
- Added phase-j2-time-calendar-check.mjs covering custom calendar date/month/season boundaries, explicit and keyword-derived durations, aging, clock formatting, daily/weekly schedule determinism, overnight windows, structured NPC schedule normalization/execution, catch-up budgets and invalid metadata rejection.
- Full CI run `49073049387` passed after the J2.4/J2.5 changes, including RGS/H5 regressions, I6–I9 contracts, J1/J2 tests, standalone build, headless Chromium, IndexedDB acceptance and source packaging.
- Full CI run `49072776576` passed, including the RGS/H5 regressions, I6–I9 contracts, J1/J2 contracts, standalone build, headless Chromium smoke, IndexedDB acceptance and source packaging.

### J2 implementation order

1. Add a pure time/calendar service that reads `worldConfig.calendar` and never owns a second clock.
2. Centralize elapsed-year and duration-to-minute conversions.
3. Route clock formatting, NPC period selection and world-simulation catch-up budgets through the service.
4. Add optional month/season metadata and deterministic schedule-window helpers without changing existing worlds that have no such data.
5. Add custom-calendar tests for duration parsing, aging, clock formatting, catch-up limits, season boundaries and schedule determinism.


## J3.1–J3.2 implementation update

- Recorded the existing RGS journal, world activity feed, confirmed chronicle, consequence handlers and campaign save ownership in `PHASE-J3-EVENT-ENGINE-AUDIT.md`.
- Added `engine/campaign-events.js` with a canonical `S.campaignEvents` queue/history, stable event IDs, minute timestamps, participants, visibility grants, causal IDs, declarative preconditions and typed consequence payloads.
- Added deterministic queue deduplication, registered consequence handlers, read-only precondition checks, isolated candidate-state handler execution, applied/rejected outcomes and viewer-scoped public/private/secret projections.
- Integrated event namespace normalization into `normalizeState` and added campaign-state ownership/shape validation. RGS journals remain specialized and unchanged.
- Added `phase-j3-campaign-events-check.mjs`; CI acceptance is pending.

- J3.3 connects the existing confirmed-world-event UI to the canonical campaign event engine. A world consequence is applied to an isolated candidate aggregate, and the UI reacquires its event record after the candidate commit before updating the chronicle.

- J3.4 validates that explicit cause IDs refer to already-applied campaign events and that the cause minute does not follow the new event. World-event UI filters legacy heuristic context IDs to only those with canonical applied-event records.

- J3.5 adds a campaign aggregate JSON save/load round-trip contract for pending and applied events, including visibility grants, cause references, revisions and schema normalization. The full persistence and browser acceptance run is pending.

- J3.6 adds a Campaign Event Journal to the World panel. It uses the viewer-safe projection for the protagonist and displays only event metadata/consequence type, never raw payloads for events the viewer cannot access.

- J3.3 hardens queue safety: unsupported/fractional event schema versions fail closed, and a full pending queue rejects new events instead of silently evicting an existing pending event.

- J3.4 adds due-time gating: a future campaign event remains pending until the canonical campaign clock reaches its minute. The event can then apply once, and a post-reload duplicate cannot repeat the consequence.

- J3.4 processes due events in stable minute/ID order after each turn advances S.t, with a bounded batch size. Future events remain pending; world-event feed and chronicle state are synchronized when their campaign event is applied.


## J3.2–J3.6 implementation and acceptance

- Canonical campaign event queue/history, stable IDs, preconditions, explicit applied cause references, idempotent handler execution, candidate-state rollback, viewer-scoped public/private/secret projections and bounded queue safety are implemented.
- World-event confirmation and future due events use the campaign event transaction; world feed and chronicle entries retain canonical event IDs and consequence outcomes.
- Gameplay turns process due campaign events in deterministic minute/ID order with a bounded batch.
- Campaign event state survives save import/export/reimport; the World panel displays only protagonist-visible event metadata.
- Full workflow run `49074878285` passed, including J1/J2/J3 contracts, standalone build, headless Chromium, native and multi-context IndexedDB, cross-tab conflict acceptance and source packaging.

## J4.1 implementation update

- Recorded existing mutation paths and domain ownership in `PHASE-J4-SYSTEM-INTEGRATION-AUDIT.md`.
- J4 will reuse the campaign event engine and existing domain APIs; no second command queue or state root will be introduced.

## J4.1–J4.2 implementation update

- Added `engine/campaign-command-handlers.js` with typed handlers for character XP/resource/attribute/tension changes, atlas place registration, inventory item/technique additions, economy market mood/assets and RGS relationship creation.
- Added `gameplay.patch.batch`, which composes up to 64 typed operations on the campaign event candidate state. Any unknown or rejected operation aborts the complete batch; duplicate event IDs do not repeat effects.
- Registered handlers in the standalone build after the domain APIs are loaded and added a focused atomicity/rollback test to CI.


## J4.4 acceptance update — 2026-12-13

J4.4 manual gameplay/RGS mutation integration is accepted. The NPC social editor, standalone relationship manager, knowledge/evidence manager and dynasty manager now route their manual writes through typed campaign event transactions and the existing domain APIs. The allow-listed transaction handlers cover relationship/partnership lifecycle, parentage assertions and corrections, character knowledge, evidence, rumours, house/title records, inheritance claims and succession assessment. Save failure rolls the UI aggregate back; event IDs protect retry-sensitive domain operations.

Verification: workflow run `49091552971` passed on code commit `7824856d36e2dbcd4f60d31dae893abdaf6cab67`, including RGS and J4.4 contracts, I5 integration/runtime suites, standalone HTML build, headless Chromium startup, native IndexedDB transaction/reconnect, multi-context upgrade/recovery, cross-tab save-conflict acceptance and source/app packaging.

This closes J4.4 only. It does not imply the entire J4 integration scope or Phase J is complete; reconcile the remaining system-integration gaps and final acceptance criteria before closing J4.
