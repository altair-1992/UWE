# Phase E — Legacy Character Library Audit

**Scope:** archetypes, professions, profession-like preset/variant labels and background templates in the current UWE Beta 2 source.

## 1. Inventory

| Registry / source | Count |
|---|---:|
| Canonical character archetypes before Phase E | 24 |
| Separate world-composition archetypes | 12 |
| Legacy personality/archetype labels | 32 |
| Canonical professions before Phase E | 31 |
| Legacy background templates | 21 |
| Preset profession labels (unique) | 70 |
| Variant profession labels (unique) | 170 |
| Exact normalized overlap between preset and variant pools | 20 |
| Combined unique legacy profession-like labels | 220 |

**Source coverage:** 14 legacy preset pools and 88 registered variants across 13 variant families.

The preset and variant counts are separate: there are 20 labels appearing in both sets, so the combined unique total is 220, not 240. The 88 variants remain intact.

## 2. Archetype registry decisions

The canonical character registry already contained 11 of the 12 world-composition archetypes. **Inquisitor** was missing. Phase E now consolidates world-composition archetype resolution onto the canonical character registry and adds Inquisitor. It also adds Mentor, Trickster and Reluctant Hero as distinct narrative archetypes.

The 32 legacy personality/archetype labels should not remain a separate archetype catalogue. They are mixed semantic types. Every one has an explicit destination:

| Legacy label | Destination |
|---|---|
| Calculating Strategist | Strategist |
| Relentless Vanguard | Warrior |
| Wandering Rogue | Wanderer |
| Stoic Sage | Scholar |
| Charismatic Diplomat | Diplomat |
| Ruthless Opportunist | Underworld Operative |
| Loyal Guardian | Guardian |
| Eccentric Innovator | Inventor |
| Exiled Heir | Noble archetype + displaced/exiled background |
| Shadow Investigator | Detective |
| Wandering Artisan | Craftsman + Wanderer |
| Reluctant Sovereign | Leader + Noble |
| Idealistic Reformer | Leader + personality trait |
| Cynical Realist | Personality traits |
| Gentle Healer | Healer |
| Fearless Explorer | Explorer |
| Quiet Perfectionist | Personality traits |
| Reckless Daredevil | Personality traits |
| Patient Mentor | Mentor |
| Trickster | Trickster |
| Haunted Veteran | Veteran background |
| Devoted Romantic | Personality / motivation |
| Ambitious Climber | Motivation |
| Detached Observer | Personality traits |
| Protective Older Sibling | Family background / relationship |
| Principled Outlaw | Criminal + Wanderer |
| Curious Scholar | Scholar + Curious trait |
| Reluctant Hero | Reluctant Hero |
| Silver-Tongued Negotiator | Diplomat |
| Survivor | Survivor |
| Dreaming Inventor | Inventor |
| Vengeful Avenger | Revenge motivation |

**Decision:** retain the useful concept, but remove it from the old mixed archetype picker after the migration is fully wired. Personality-only labels belong in personality traits; Exiled Heir and Haunted Veteran belong in background; Ambitious Climber and Vengeful Avenger belong in motivations; relationship-specific labels belong in relationship/background data.

## 3. Profession label decisions

The 220 unique labels are classified into three outcomes. This classification is a migration plan, not permission to erase old save data.

### Keep as profession or specialization (140)

These represent actual occupations, trades, services, specialist work or setting-specific professional identities. Retain them, usually as specializations under a smaller canonical profession family rather than creating a top-level profession for every label.

- Abbey Apothecary
- Alchemy Apprentice
- Android Witness
- Apothecary Herbwife
- Archivist
- Array Master
- Ash Reaver
- Ash-Healer
- Bailiff / Scout
- Beast Tamer
- Beggar Gang Member
- Blacksmith Guildmaster
- Blade Dancer
- Blade Duelist
- Boatsteerer
- Branch Walker
- Caravan Master
- Chrononaut
- Cold Case Detective
- Constellation Agent
- Containment Officer
- Corp Security Contractor
- Courier of Oaths
- Court Diplomat
- Court Mage
- Court Spymaster
- Coven Warrior
- Cycle Scholar
- Deckhand
- Deep Diver
- Demonic Cultivator
- Deviate Cultivator
- Drift Colonist
- Dungeon Diver
- E-Rank Porter
- Emergency Hunter
- Enchanter
- Fairground Performer
- Flag-Bearer
- Floor Guardian
- Forest Outlaw
- Formation Specialist
- Frontier Operative
- Gardener
- Gate Scout
- General
- Grave Robber
- Guild Enforcer
- Guild Researcher
- Hedge Knight
- Inheritance Seeker
- Inner Gate Scout
- Innkeeper & Blade
- Iron Inquisitor
- Jianghu Dispatch
- Loop Breaker
- Magitek & Relic Tinker
- Masked Reveler
- Mercenary Cutthroat
- Mercenary Hunter
- Merchant Prince
- Midnight Courier
- Midnight Detective
- Militia
- Monk Scribe
- Monster Breeder
- Mountain Hermit
- Netrunner / Hacker
- Night-Court Enforcer
- Oath-Bound Swordsman
- Occult Broker
- Occult Dealer
- Occult Researcher
- Office Cultivator
- Oracle
- Order Chaplain
- Outpost Chief
- Outpost Quartermaster
- Paladin
- Pill Master
- Pirate
- Plague Doctor
- Poacher & Trapper
- Privateer
- Prize Master
- Quarantine Warden
- Ranger
- Realm Explorer
- Relic Fence
- Relic Hunter
- Relic Scout
- Relic Sealer
- Research Assistant
- Resistance
- Rogue Demon
- Rogue Pill Seeker
- Rogue Witch
- Ruin Diver
- Ruin Explorer
- Salvage Master
- Scavenger
- Scholar of Blades
- Sea Witch
- Sect Soldier
- Settler
- Shadow General
- Siege & Smith Artisan
- Siege Bolt Smith
- Sky-Defiant Cultivator
- Smuggler / Pilot
- Solitary Cultivator
- Spirit Cleanser
- Spirit Knight
- Spirit Medium
- Squire / Man-at-Arms
- Station Commander
- Station Tech
- Street Informant
- Street Mage
- Street Preacher
- Supernatural PI
- Sword Immortal
- Talisman & Array Craftsman
- Templar Knight
- Tide Reader
- Time Drifter
- Tournament Competitor
- Trial Warden
- Tribulation Seeker
- Twin Blade Duelist
- Urban Hermit
- Veil Exorcist
- Village Healer
- Vow Wanderer
- Wandering Minstrel
- Wandering Swordsman
- War Mercenary
- Ward & Sigil Fixer
- Wayfarer
- Whaler

### Merge into canonical professions (29)

These are aliases, spelling variants or clear specializations of an existing/new canonical profession. Remove the duplicate top-level picker entry after migration, but preserve the legacy label as an alias or specialization.

- Academy Scholar
- Adventurer
- Alchemist
- Artisan
- Blacksmith
- Broker
- Convoy Mechanic
- Courier
- Farmer
- Field Medic
- Guard
- Guild Merchant
- Gunner's Mate
- Healer / Medic
- Herbalist
- Mechanic
- Mercenary
- Merchant
- Navigator's Apprentice
- Quartermaster
- Relic Inquisitor
- Scholar
- Scout
- Ship's Surgeon
- Smuggler
- Spirit Beast Tamer
- Starship Mechanic
- Technician
- Wasteland Scavenger

### Reclassify out of the profession picker (51)

These are predominantly ranks, student/trainee states, social status, affiliations, narrative roles, party roles, temporal identities or gameplay styles—not independent occupations. Move them to the appropriate field and retire them from the profession picker.

- Academy Student
- Academy Trainee
- Anomaly Asset
- Apex Hunter
- Ascendant Apprentice
- Club Member
- Club President
- Court Lady
- Crafter
- Current Shaper
- Decommissioned Unit
- Demon Lord
- Double Gate Raider
- Forbidden Climber
- Friend Group Leader
- Frontier Baron Heir
- Guard Recruit
- Guild Apprentice
- Hero
- Hunter Cadet
- Junior Adventurer
- Lieutenant
- Lumen Warden
- Merchant Apprentice
- Newcomer Adventurer
- Noble Heir
- Noble Heiress
- Outcast Disciple
- Outer Sect Disciple
- Paradox Self
- Patron Protégé
- Pike Adept
- Power Subject
- Prodigy Student
- PvP Player
- Raid Vanguard
- Raider
- Rival
- Rookie Hunter
- Shadow Sovereign
- Sponsor-Backed Climber
- Student
- Student Athlete
- Student Mage
- Temporal Duplicate
- Timeline Split
- Tower Irregular
- Trader
- Trainee Raider
- Trench Conscript
- Vanguard

### Exact overlap between preset and variant pools (20)

These labels are present in both legacy source families. Keep one canonical definition and preserve all source aliases:

- adventurer
- ash-healer
- bailiff / scout
- corp security contractor
- current shaper
- frontier operative
- hedge knight
- herbalist
- mercenary cutthroat
- midnight courier
- night-court enforcer
- occult broker
- relic inquisitor
- siege & smith artisan
- smuggler / pilot
- spirit medium
- starship mechanic
- student
- trench conscript
- vanguard


## 3A. Follow-up migration implementation

The 140 Keep entries are no longer just an inventory. Each now has:
- A canonical profession family ID (`canonicalId`).
- A stable specialization label matching the legacy label.
- Original preset/variant source provenance.

The migration loader adds these labels to the corresponding canonical profession's `specializations` list. This deliberately avoids turning every legacy label into a separate top-level profession. The family assignment is explicit and test-validated against the canonical profession registry; edge-case assignments still need editorial review as foundation-adaptive metadata is added.

The 51 Reclassify entries are migrated during character normalization:
- They are excluded from the normalized active `professions` list.
- Their original label, destination category, source provenance and status are retained in `legacyRoleHistory`.
- They are also placed into typed buckets: `educationStatuses`, `affiliationStatuses`, `socialPositions`, `rankStatuses`, `characterStatuses`, `narrativeRoles`, `partyRoles`, `temporalIdentities` and `gameplayRoles`.
- Repeated normalization does not duplicate migrated entries.

These are now exact data destinations, but dedicated UI controls for editing them remain open work. Relationship-specific legacy concepts still require separate relationship records rather than being inferred from these role buckets. Legacy preset/variant pools have not been deleted or rewritten.

## 4. Phase E changes made in this pass

- Canonical archetypes expanded from 24 to 28.
- The duplicate 12-entry world-composition archetype registry now resolves from the canonical character registry.
- Canonical professions expanded from 31 to 51, adding useful cross-world occupations already implied by the legacy pools.
- Profession specializations added to relevant professions; protagonist, additional protagonist and companion editors can select them where available.
- Legacy archetype labels have explicit mappings to archetype, personality, background or motivation concepts.
- Legacy profession name aliases are normalized into canonical profession IDs where appropriate.
- The 21 existing background templates are retained. Ten optional structured history fields were added: family history, education history, social standing, previous occupations, previous affiliations, achievements, failures, secrets, enemies and timeline.
- Structured background details are persisted into the character profile and included in initial narration context.
- No legacy preset or variant pool was destructively edited in this pass.

## 5. Removal policy

**Remove from active pickers:** the 51 reclassified labels from the profession picker and the 32 mixed legacy labels from the archetype picker, once their destination controls are available.

**Merge:** the 29 aliases into canonical profession IDs/specializations.

**Keep:** the 140 profession/specialization candidates, with appropriate grouping and world adaptation.

**Do not delete from legacy data or old saves:** preserve legacy IDs, display labels and import aliases. A retired picker option is not the same as deleted campaign data.

The next cleanup step should migrate each legacy pool into the canonical registries and test old campaign loading, then remove only redundant active UI choices.

## 6. Verification

- New Phase E identity-framework test passes.
- All existing automated tests pass in the current source suite.
- Build and source syntax checks are recorded in the Phase E test results.
- Interactive browser/device acceptance remains separate and is not claimed here.

## 5. Active picker migration update

The active Creation Studio archetype pickers now draw from the canonical character archetype registry, with non-legacy world-specific schema additions retained. Known legacy archetype labels are translated to canonical archetype names where an archetype destination exists. The 32-item mixed legacy list is no longer appended wholesale to active archetype pickers. The original legacy constant and source pools remain in the codebase for compatibility and migration; they have not been destructively removed.

The shared post-launch character profile editor now exposes the structured background-history fields and all nine interim role/status buckets. This provides a user-editable destination for migrated labels across protagonists, additional protagonists and companions. The buckets remain typed interim destinations; further semantic refinement and richer dedicated controls are still part of Phase E.

## 7. Semantic archetype migration verification

The earlier mapping ledger described semantic destinations, but normalization previously applied only archetype IDs. This was corrected in the follow-up pass. When a legacy mixed label is encountered, normalization now applies every declared destination:

- Primary archetype and optional secondary archetype.
- Personality traits.
- Motivation.
- Background entry.

Examples verified by automated tests:
- `Exiled Heir` → Noble archetype + refugee background.
- `Wandering Artisan` → Craftsman + Wanderer archetypes.
- `Idealistic Reformer` → Leader archetype + Idealistic trait.
- `Cynical Realist` → Cynical + Pragmatic traits.
- `Devoted Romantic` → Devoted trait + Love motivation.
- `Vengeful Avenger` → Revenge motivation.

Re-normalization tests confirm that these mappings do not duplicate entries. The role/status editor was also changed from one packed text field to nine separate labelled controls, without changing the stored `roleBuckets` contract.

## 8. Integrated Phase E completion migration destinations

The earlier nine interim role buckets are now projected into dedicated normalized character fields while the original buckets and migration ledger remain available for backward compatibility:

| Legacy destination | Canonical character destination |
|---|---|
| Education status | `educationRecords` |
| Affiliation status | `affiliations` |
| Social position | `socialProfile.positions` |
| Rank / service status | `serviceRecords` |
| Character status | `characterStatuses` |
| Narrative role | `narrativeRoles` |
| Party role | `partyRoles` and `partyRole` convenience field |
| Temporal identity | `temporalIdentity.entries` |
| Gameplay role | `gameplayRoles` |

Legacy labels are retained as readable text in the destination records, with the existing `legacyRoleHistory` and `roleBuckets` preserved. This is a non-destructive normalization step, not a deletion of legacy data.

The character profile editor now exposes these structured destinations, along with social profile details, education/service records, relationships and affiliations. Companion and additional-protagonist draft normalization now retains the full shared character schema instead of reducing records to only compact display fields.

Background consequence generation is proposal-only: deterministic background rules and AI-assisted generation can suggest contacts, obligations, assets, former affiliations and rivalries, but they are not added to campaign state until explicitly selected and accepted.
