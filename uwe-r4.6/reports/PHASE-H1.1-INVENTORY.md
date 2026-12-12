# Phase H1.1 — Existing Content Inventory

Generated from the G5 source baseline.

## Registry counts

| Registry | Count |
|---|---:|
| Legacy presets | 14 |
| Active foundations | 12 |
| Variant registrations | 88 |
| Unique variant IDs | 88 |
| Built-in world modifiers | 102 |
| Story premises | 58 |
| Progression frameworks | 10 |
| Narrative profiles | 17 |
| Special advantages | 26 |
| Legacy cheat templates | 26 |

## Active foundation IDs

- `cultivation`
- `wuxia`
- `low_fantasy`
- `high_fantasy`
- `post_apocalyptic`
- `grimdark`
- `urban_fantasy`
- `scifi`
- `system_gates`
- `tower_trials`
- `seafaring`
- `custom`

## Legacy preset IDs

- `blank`
- `cultivation`
- `wuxia`
- `isekai`
- `medieval`
- `post_apocalyptic`
- `grimdark`
- `urban_fantasy`
- `scifi`
- `system_gates`
- `tower_trials`
- `seafaring`
- `time_timelines`
- `shounen`

## Variants by legacy owner

- **post_apocalyptic** (6): zombie, alien, nuclear_wasteland, eco_collapse, cryo_revival, resource_wars
- **isekai** (11): summoned, slowlife, villain_reincarnation, demon_lord, beast_tamer, crafting_focused, merchant_reincarnation, dungeon_diver, academy_student, frontier_settler, divine_chosen
- **cultivation** (10): demonic_path, hidden_realm, qi_deviation, tribulation_breakthrough, modern_cultivation, sect_war, alchemy_focused, beast_taming, array_formation, sword_immortal
- **wuxia** (5): beggar_gang, oath_blade, mountain_hermit, twin_blades, jianghu_dispatch
- **urban_fantasy** (8): night_court, veil_hunter, street_mage, covens_war, midnight_detective, veil_horror, cold_case_detective, veil_exorcist
- **scifi** (5): corp_agent, rim_smuggler, drift_colonist, android_witness, station_commander
- **medieval** (12): hedge_knight, royal_inquisitor, court_spymaster, monk_scribe, wandering_minstrel, blacksmith_guildmaster, forest_outlaw, templar_knight, village_healer, merchant_prince, grave_robber, high_fantasy
- **grimdark** (5): trench_conscript, relic_inquisitor, ash_reaver, iron_inquisitor, plague_doctor
- **system_gates** (6): shadow_sovereign, double_gate, hunters_academy, guild_war, gate_breach, apex_entity
- **tower_trials** (5): irregular, sponsor_backed, floor_guardian, team_synergy, patron_favored
- **seafaring** (5): pirate_code, deep_diver, whaling_voyage, navy_privateer, sea_witch
- **time_timelines** (4): time_drift, paradox_self, loop_breaker, timeline_split
- **shounen** (6): rising_star, club_rival, power_of_friendship, academy_tournament, awakening_prodigy, vmmorpg

## Source files inspected

- `data/creation-options.js` (15,851 bytes)
- `data/presets.js` (60,612 bytes)
- `data/presets-extra.js` (13,722 bytes)
- `data/preset-variants.js` (182,873 bytes)
- `data/progression-frameworks.js` (38,612 bytes)
- `data/cheat-library.js` (26,098 bytes)
- `data/genre-ui-dictionary.js` (68,218 bytes)
- `data/style-titles.js` (4,355 bytes)
- `data/style-household.js` (7,056 bytes)
- `data/style-watchlist.js` (4,344 bytes)
- `data/creation-options.js` (15,851 bytes)
- `data/preset-creation-schema.js` (36,298 bytes)
- `data/character-library-migration.js` (81,435 bytes)
- `data/legacy-migration-map.js` (47,540 bytes)
- `engine/world-composition.js` (93,408 bytes)
- `engine/creation-extension-system.js` (15,062 bytes)
- `engine/progression-system.js` (33,020 bytes)
- `engine/character-system.js` (77,216 bytes)
- `engine/world-modifier-library.js` (9,900 bytes)
- `engine/background-consequences.js` (5,127 bytes)

## Findings and limitations

- The current runtime uses JavaScript object registries and legacy preset/variant definitions; the new JSON libraries are scaffolding only at this stage.
- The 12 active foundation IDs are distinct from the 14 legacy preset IDs.
- The variant registry contains 88 registrations and 88 unique variant IDs in this evaluated source set.
- The built-in world modifier registry contains 102 entries in this evaluated source set.
- Presentation data is currently distributed across legacy preset skins, genre UI dictionary, title/style data, and UI source; asset-level extraction is not yet complete.
- This inventory is a source/runtime key inventory, not a field-level migration ledger. H5 must still map every field and asset.

## Migration status

No legacy content has been migrated or removed by H1.1. This is an inventory snapshot only. Field-level mapping, provenance preservation, presentation asset extraction, and unmapped-field reporting remain H5 acceptance requirements.
