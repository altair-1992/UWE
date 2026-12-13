# Phase J4.1 — Cross-System Integration Source Audit

**Branch:** src-r4.6  
**Scope:** existing command/mutation boundaries between character, RGS, organizations, locations, economy, progression and world simulation.

## Existing domain owners and mutation paths

| Domain | Canonical state | Existing APIs / mutation paths | Integration finding |
|---|---|---|---|
| Character and party | S.char, S.party, S.npcRecords, S.rel compatibility records | normalizeUweCharacter, normalizeUwePartyState, awardXP, applyResourceDelta, applyAttributeDelta | Character normalization is centralized, but accepted gameplay patches call XP/resource/attribute mutators directly. |
| Relationships | S.rgs and RGS compatibility projections | rgsAppendDomainEvent, rgsQueueDomainEvent, rgsMarkDomainEventProcessed, RGS graph/knowledge APIs | RGS has its own stable-ID event journal and privacy model. Generic events must call RGS APIs rather than mutate relationship edges or knowledge directly. |
| Organizations and world politics | S.worldSim.factions, settlements, diplomacy, chronicle | applyWorldSimConsequence via the registered world_sim campaign-event handler | World consequence mutations now pass through the generic event transaction. This is the reference pattern for other domains. |
| Location and atlas | S.atlas.places, S.atlas.currentPlaceId; S.char.loc compatibility field | registerAtlasPlace from prompt-and-patch and Creation Studio/campaign launch | Location registration is reused, but AI patch location changes are direct and not yet event-audited. |
| Economy and inventory | S.economy, S.inventory, character resource balances | applyResourceDelta, campaign-creation asset mapping, direct marketMood and item/technique writes in prompt-and-patch | Resource balances, economy assets and inventory additions do not yet share one typed event boundary. |
| Progression | S.progressionState plus legacy S.char progression fields | awardXP, syncUweLegacyPrimaryProgression, recordUweSkillPractice, awardUweProgressionAchievement, appendUweProgressionEvent | Progression already has typed internal events and synchronization adapters, but gameplay patch mutations can bypass a campaign-wide event record. |
| Gameplay patch intake | Sanitized AI patch object | sanitizeAIPatch followed by direct mutation in app/prompt-and-patch.js | Input validation exists, but the accepted patch is not committed as one auditable cross-domain command transaction. |
| Campaign event engine | S.campaignEvents | queueCampaignEvent, processCampaignEvent, processDueCampaignEvents, registered typed handlers | J3 provides stable identity, preconditions, idempotency, atomic candidate-state application, visibility and due-time processing. J4 should add domain handlers rather than create another command/event store. |

## Baseline direct-mutation hotspots (migrated through J4.2/J4.4)

The gameplay turn processor directly applies:
- XP and tension deltas.
- Location registration and character location changes.
- Resource and attribute deltas.
- Inventory items, techniques and skill practice.
- Family/relationship and other narrative records.
- Economy market mood and follow-up choices.

The sanitizer constrains incoming fields and numeric ranges, but the final accepted changes are not all recorded as campaign events. This leaves incomplete cross-domain provenance and makes consistent rollback/idempotency difficult.

## J4 design decisions

1. Reuse S.campaignEvents as the only cross-domain transaction journal; do not add another command queue or event database.
2. Register typed handlers for character, relationship, organization/world, location, economy/inventory and progression commands.
3. Each handler validates its domain-specific IDs, ranges and preconditions before applying changes to the candidate aggregate.
4. Reuse existing domain APIs: RGS functions for relationship graph changes, progression APIs for XP/skills/achievements, atlas registration for locations, existing resource/economy helpers for balances/assets, and applyWorldSimConsequence for world politics.
5. Route accepted AI gameplay patches through a typed campaign event so a turn's accepted effects have one stable event ID and one commit boundary.
6. Preserve specialized domain journals (RGS and progression) as domain-owned records; the campaign event journal records the cross-domain cause and transaction outcome.
7. Keep UI-only presentation updates and non-consequential draft editing outside the gameplay consequence event path.
8. Unknown command types, invalid IDs and failed preconditions fail closed; handlers must be idempotent and operate only on the candidate state.

## Acceptance outline

- Each handler has positive, invalid-input, failed-precondition and duplicate-application tests.
- A mixed gameplay patch updates character, inventory, location, economy and progression exactly once or commits none of them.
- Relationship changes go through RGS APIs and preserve knowledge/visibility rules.
- World consequences reuse existing world simulation logic.
- Cross-domain events preserve causal IDs and viewer visibility.
- Campaign save/export/import preserves event provenance and all resulting domain state.
- Existing I5–J3, Creation Studio, IndexedDB and cross-tab conflict suites remain passing.


## J4 integration status — 2026-12-13

The original hotspots above are historical findings, not the current implementation state. The typed campaign command layer and the follow-on J4.4 work now cover:

| Domain | Campaign transaction coverage | Acceptance evidence |
|---|---|---|
| Character | XP, resources, attributes, tension, milestone and cheat-stage progression | `phase-j4-command-handlers-check.mjs` |
| Location / atlas | Place registration and protagonist current-place projection | Mixed J4 batch test |
| Inventory / techniques | Typed item and technique additions with stable IDs and conflict rejection | Mixed J4 batch test |
| Economy | Market mood and asset registration | Mixed J4 batch test |
| Relationships / family | Relationship create/update, social effects, parentage, NPC bond upsert, spouse/family compatibility, child records | J4 command tests plus J4.4 social/family transaction fixtures |
| Progression | Skill practice routed through progression API with campaign causal ID | Mixed J4 batch test |
| World simulation | Existing `world_sim` typed consequence handler | World simulation regression suites |
| Manual RGS administration | Relationship, partnership, parentage, knowledge, evidence, rumour, dynasty and succession UI writes | J4.4 RGS admin mutation fixture |

The mixed gameplay patch uses one `gameplay.patch.batch` event and a candidate aggregate. The test verifies cross-domain application, duplicate replay safety, unknown-operation rejection, ID-conflict rejection and rollback when a later operation fails. NPC entity persistence is staged in the candidate outbox and drained after commit; retries remain durable and duplicate-safe.

Transient `S.nextChoices` remains presentation state and is intentionally not promoted to a durable gameplay consequence. Read-only RGS normalization, resolution and query APIs remain direct; manual mutations route through the campaign transaction.

**Verification:** workflow run `49091552971` passed on code commit `7824856d36e2dbcd4f60d31dae893abdaf6cab67`. It included the blocking RGS/J4/J4.4 suites, I5 integration/runtime tests, standalone HTML build, headless Chromium startup, native IndexedDB transaction/reconnect, multi-context upgrade/recovery, cross-tab save-conflict acceptance and artifact packaging.

**Remaining Phase J4 work:** reconcile the implementation matrix against every formal J4 acceptance item, then run one final aggregate acceptance and update the roadmap. J4.4 is closed; this audit does not declare all of J4 or Phase J complete.
