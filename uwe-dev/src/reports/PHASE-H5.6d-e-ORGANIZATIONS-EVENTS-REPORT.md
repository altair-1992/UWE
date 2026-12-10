# H5.6d–H5.6e — Organization, Faction, Event and Encounter Libraries

## H5.6d — Organizations and factions

Created 16 independent organization/faction templates spanning sects, clans, adventurer and trade guilds, academies, governments, religious communities, resistance movements, criminal networks, military commands, corporations, nomadic unions, ecological orders, research institutions and treaty coalitions.

Each package separates institutional identity from campaign state and defines:
- Membership entry/exit, member statuses, duties and benefits.
- Recruitment policy and autonomous recruitment eligibility.
- Governance, leadership selection, succession and rank configuration.
- Territory claims separately from actual control, including expansion and loss.
- Organization-owned resources, assets, income and upkeep.
- Allies, rivals, treaties and diplomacy.
- Autonomous development actions, including recruitment, training, expansion, negotiation, research, defense, relocation, splitting, merging, decline and dissolution.

The existing 14 legacy institutional rank ladders and all 71 preserved legacy rank records remain in their original adapted/preservation locations. H5.6d does not rewrite, merge or activate them. Organization templates allow custom rank ladders and may be connected to a rank package through explicit references during composition.

## H5.6e — Events and encounters

Created 12 reusable world events and 12 encounter templates. Events cover recruitment, succession, schism, territorial change, diplomacy, treaty breach, resource shortage, market opportunity, scandal, research and migration. Encounters cover travel threats, negotiations, distressed caravans, rival expeditions, ruins, faction envoys, monster territory, caches, tournaments, emergencies and disputes.

Every definition includes a trigger contract, eligibility conditions, outcomes, repeat policy, deterministic engine authority, AI proposal/narration boundaries, autonomous world-simulation eligibility and continuity safeguards. Templates do not directly mutate campaign state and are not wired into the active turn runtime in this phase.

## Architecture constraints

- Organization/faction definitions are reusable templates; live membership, leadership, relations, territory and assets belong to campaign state.
- Organizations and NPCs can develop independently of protagonist presence.
- Territory claims and actual control are distinct.
- Events are recorded state transitions; narration occurs after resolution.
- AI may propose options and narrate but cannot bypass engine validation or commit untracked state changes.
- All 40 new packages remain `experimental`; runtime catalog and lock remain empty pending H5.6h.

## Validation

- 16 organization/faction packages, 12 event packages and 12 encounter packages.
- 40/40 packages pass category-schema validation and isolated registry registration.
- Unique package IDs and dependency validation pass.
- Autonomous organization development and deterministic event/encounter resolution contracts verified.
- Full repository suite: 73 Node/MJS test scripts passed, 0 failed.
- Build: standalone HTML generated successfully.
- Smoke suite: passed.
- Browser and physical Android acceptance: not performed.
