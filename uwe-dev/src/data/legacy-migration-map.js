// Generated migration ledger. Legacy definitions remain authoritative until each destination is migrated and parity-tested.
const UWE_LEGACY_MIGRATION_MAP = {
  "version": "2.0-beta2",
  "presets": [
    {
      "legacyPresetId": "blank",
      "name": "Custom Genre Forge",
      "foundationId": "custom",
      "migrationNote": "Foundation mapping is provisional; retain original definition and all campaign-specific data.",
      "inventory": {
        "attributes": 5,
        "resources": 3,
        "progressionStages": 6,
        "origins": 4,
        "traitOptions": 9,
        "hasLore": true,
        "hasCalendar": true,
        "hasFactionRanks": true
      }
    },
    {
      "legacyPresetId": "cultivation",
      "name": "Nine Firmaments Ascent",
      "foundationId": "cultivation",
      "migrationNote": "Foundation mapping is provisional; retain original definition and all campaign-specific data.",
      "inventory": {
        "attributes": 4,
        "resources": 3,
        "progressionStages": 7,
        "origins": 4,
        "traitOptions": 8,
        "hasLore": true,
        "hasCalendar": true,
        "hasFactionRanks": true
      }
    },
    {
      "legacyPresetId": "wuxia",
      "name": "Lanterns of River and Lake",
      "foundationId": "wuxia",
      "migrationNote": "Foundation mapping is provisional; retain original definition and all campaign-specific data.",
      "inventory": {
        "attributes": 3,
        "resources": 3,
        "progressionStages": 5,
        "origins": 3,
        "traitOptions": 5,
        "hasLore": true,
        "hasCalendar": true,
        "hasFactionRanks": true
      }
    },
    {
      "legacyPresetId": "isekai",
      "name": "Another Life in Aethelgard",
      "foundationId": "high_fantasy",
      "migrationNote": "Treat as a legacy campaign bundle: retain fantasy world assumptions; extract arrival/reincarnation into story premise and role/background into independent libraries.",
      "inventory": {
        "attributes": 4,
        "resources": 2,
        "progressionStages": 6,
        "origins": 4,
        "traitOptions": 7,
        "hasLore": true,
        "hasCalendar": true,
        "hasFactionRanks": true
      }
    },
    {
      "legacyPresetId": "medieval",
      "name": "Thornmarch Kingdoms",
      "foundationId": "low_fantasy",
      "migrationNote": "Split into Low Fantasy foundation by default; high_fantasy variant becomes separate High Fantasy foundation.",
      "inventory": {
        "attributes": 4,
        "resources": 3,
        "progressionStages": 6,
        "origins": 3,
        "traitOptions": 7,
        "hasLore": true,
        "hasCalendar": true,
        "hasFactionRanks": true
      }
    },
    {
      "legacyPresetId": "post_apocalyptic",
      "name": "Ruinborn Wasteland",
      "foundationId": "post_apocalyptic",
      "migrationNote": "Foundation mapping is provisional; retain original definition and all campaign-specific data.",
      "inventory": {
        "attributes": 4,
        "resources": 3,
        "progressionStages": 5,
        "origins": 3,
        "traitOptions": 5,
        "hasLore": true,
        "hasCalendar": true,
        "hasFactionRanks": true
      }
    },
    {
      "legacyPresetId": "grimdark",
      "name": "Gravefire Crusade",
      "foundationId": "grimdark",
      "migrationNote": "Foundation mapping is provisional; retain original definition and all campaign-specific data.",
      "inventory": {
        "attributes": 3,
        "resources": 2,
        "progressionStages": 4,
        "origins": 2,
        "traitOptions": 4,
        "hasLore": true,
        "hasCalendar": true,
        "hasFactionRanks": true
      }
    },
    {
      "legacyPresetId": "urban_fantasy",
      "name": "Midnight Veil City",
      "foundationId": "urban_fantasy",
      "migrationNote": "Foundation mapping is provisional; retain original definition and all campaign-specific data.",
      "inventory": {
        "attributes": 3,
        "resources": 2,
        "progressionStages": 4,
        "origins": 2,
        "traitOptions": 5,
        "hasLore": true,
        "hasCalendar": true,
        "hasFactionRanks": true
      }
    },
    {
      "legacyPresetId": "scifi",
      "name": "Outer Rim Frontier",
      "foundationId": "scifi",
      "migrationNote": "Foundation mapping is provisional; retain original definition and all campaign-specific data.",
      "inventory": {
        "attributes": 3,
        "resources": 2,
        "progressionStages": 5,
        "origins": 3,
        "traitOptions": 6,
        "hasLore": true,
        "hasCalendar": true,
        "hasFactionRanks": true
      }
    },
    {
      "legacyPresetId": "system_gates",
      "name": "Gate Raid Chronicles",
      "foundationId": "system_gates",
      "migrationNote": "Foundation mapping is provisional; retain original definition and all campaign-specific data.",
      "inventory": {
        "attributes": 4,
        "resources": 3,
        "progressionStages": 7,
        "origins": 4,
        "traitOptions": 10,
        "hasLore": true,
        "hasCalendar": true,
        "hasFactionRanks": true
      }
    },
    {
      "legacyPresetId": "tower_trials",
      "name": "Ascent of the Spire",
      "foundationId": "tower_trials",
      "migrationNote": "Foundation mapping is provisional; retain original definition and all campaign-specific data.",
      "inventory": {
        "attributes": 4,
        "resources": 2,
        "progressionStages": 6,
        "origins": 3,
        "traitOptions": 8,
        "hasLore": true,
        "hasCalendar": true,
        "hasFactionRanks": true
      }
    },
    {
      "legacyPresetId": "seafaring",
      "name": "Tideborn Seas",
      "foundationId": "seafaring",
      "migrationNote": "Foundation mapping is provisional; retain original definition and all campaign-specific data.",
      "inventory": {
        "attributes": 4,
        "resources": 3,
        "progressionStages": 5,
        "origins": 3,
        "traitOptions": 8,
        "hasLore": true,
        "hasCalendar": true,
        "hasFactionRanks": true
      }
    },
    {
      "legacyPresetId": "time_timelines",
      "name": "Reverse Timeline",
      "foundationId": "custom",
      "migrationNote": "Not a world foundation; reclassify temporal mechanics as story-premise options, retain legacy bundle for saves.",
      "inventory": {
        "attributes": 4,
        "resources": 3,
        "progressionStages": 5,
        "origins": 3,
        "traitOptions": 9,
        "hasLore": true,
        "hasCalendar": true,
        "hasFactionRanks": true
      }
    },
    {
      "legacyPresetId": "shounen",
      "name": "Rising Star Academy",
      "foundationId": "custom",
      "migrationNote": "Not a world foundation; reclassify tone/conventions as narrative style and character hooks as archetype/scenario data.",
      "inventory": {
        "attributes": 4,
        "resources": 2,
        "progressionStages": 8,
        "origins": 3,
        "traitOptions": 6,
        "hasLore": true,
        "hasCalendar": true,
        "hasFactionRanks": true
      }
    }
  ],
  "variants": [
    {
      "legacyPresetId": "post_apocalyptic",
      "legacyVariantId": "zombie",
      "name": "Zombie Outbreak",
      "destinationTypes": [
        "starting_scenario"
      ],
      "worldId": "post_apocalyptic",
      "preserveLegacyDefinition": true,
      "contentFields": [
        "id",
        "name",
        "tagline",
        "worldName",
        "lore",
        "traits",
        "origins",
        "pool",
        "skin"
      ]
    },
    {
      "legacyPresetId": "post_apocalyptic",
      "legacyVariantId": "alien",
      "name": "Alien Occupation",
      "destinationTypes": [
        "starting_scenario"
      ],
      "worldId": "post_apocalyptic",
      "preserveLegacyDefinition": true,
      "contentFields": [
        "id",
        "name",
        "tagline",
        "worldName",
        "lore",
        "traits",
        "origins",
        "pool",
        "skin"
      ]
    },
    {
      "legacyPresetId": "post_apocalyptic",
      "legacyVariantId": "nuclear_wasteland",
      "name": "Nuclear Fallout",
      "destinationTypes": [
        "world_modifier",
        "starting_scenario"
      ],
      "worldId": "post_apocalyptic",
      "preserveLegacyDefinition": true,
      "contentFields": [
        "id",
        "name",
        "tagline",
        "worldName",
        "lore",
        "traits",
        "origins",
        "pool",
        "skin"
      ]
    },
    {
      "legacyPresetId": "post_apocalyptic",
      "legacyVariantId": "eco_collapse",
      "name": "Ecological Collapse",
      "destinationTypes": [
        "world_modifier",
        "starting_scenario"
      ],
      "worldId": "post_apocalyptic",
      "preserveLegacyDefinition": true,
      "contentFields": [
        "id",
        "name",
        "tagline",
        "worldName",
        "lore",
        "traits",
        "origins",
        "pool",
        "skin"
      ]
    },
    {
      "legacyPresetId": "post_apocalyptic",
      "legacyVariantId": "cryo_revival",
      "name": "Cryo Sleeper Revival",
      "destinationTypes": [
        "story_premise",
        "starting_scenario"
      ],
      "worldId": "post_apocalyptic",
      "preserveLegacyDefinition": true,
      "contentFields": [
        "id",
        "name",
        "tagline",
        "worldName",
        "lore",
        "traits",
        "origins",
        "pool",
        "skin"
      ]
    },
    {
      "legacyPresetId": "post_apocalyptic",
      "legacyVariantId": "resource_wars",
      "name": "Resource Wars",
      "destinationTypes": [
        "world_modifier",
        "starting_scenario"
      ],
      "worldId": "post_apocalyptic",
      "preserveLegacyDefinition": true,
      "contentFields": [
        "id",
        "name",
        "tagline",
        "worldName",
        "lore",
        "traits",
        "origins",
        "pool",
        "skin"
      ]
    },
    {
      "legacyPresetId": "isekai",
      "legacyVariantId": "summoned",
      "name": "Summoned Hero",
      "destinationTypes": [
        "story_premise",
        "starting_scenario"
      ],
      "worldId": "high_fantasy",
      "preserveLegacyDefinition": true,
      "contentFields": [
        "id",
        "name",
        "tagline",
        "worldName",
        "lore",
        "traits",
        "origins",
        "pool",
        "skin"
      ]
    },
    {
      "legacyPresetId": "isekai",
      "legacyVariantId": "slowlife",
      "name": "Slow-Life Reincarnation",
      "destinationTypes": [
        "story_premise",
        "narrative_style",
        "starting_scenario"
      ],
      "worldId": "high_fantasy",
      "preserveLegacyDefinition": true,
      "contentFields": [
        "id",
        "name",
        "tagline",
        "worldName",
        "lore",
        "traits",
        "origins",
        "pool",
        "skin"
      ]
    },
    {
      "legacyPresetId": "isekai",
      "legacyVariantId": "villain_reincarnation",
      "name": "Villainess Reincarnation",
      "destinationTypes": [
        "story_premise",
        "starting_scenario"
      ],
      "worldId": "high_fantasy",
      "preserveLegacyDefinition": true,
      "contentFields": [
        "id",
        "name",
        "tagline",
        "worldName",
        "lore",
        "traits",
        "origins",
        "pool",
        "skin"
      ]
    },
    {
      "legacyPresetId": "isekai",
      "legacyVariantId": "demon_lord",
      "name": "Demon Lord Reincarnation",
      "destinationTypes": [
        "story_premise",
        "starting_scenario"
      ],
      "worldId": "high_fantasy",
      "preserveLegacyDefinition": true,
      "contentFields": [
        "id",
        "name",
        "tagline",
        "worldName",
        "lore",
        "traits",
        "origins",
        "pool",
        "skin"
      ]
    },
    {
      "legacyPresetId": "isekai",
      "legacyVariantId": "beast_tamer",
      "name": "Beast Tamer",
      "destinationTypes": [
        "archetype_or_background"
      ],
      "worldId": "high_fantasy",
      "preserveLegacyDefinition": true,
      "contentFields": [
        "id",
        "name",
        "tagline",
        "worldName",
        "lore",
        "traits",
        "origins",
        "pool",
        "skin"
      ]
    },
    {
      "legacyPresetId": "isekai",
      "legacyVariantId": "crafting_focused",
      "name": "Master Crafter",
      "destinationTypes": [
        "archetype_or_background"
      ],
      "worldId": "high_fantasy",
      "preserveLegacyDefinition": true,
      "contentFields": [
        "id",
        "name",
        "tagline",
        "worldName",
        "lore",
        "traits",
        "origins",
        "pool",
        "skin"
      ]
    },
    {
      "legacyPresetId": "isekai",
      "legacyVariantId": "merchant_reincarnation",
      "name": "Merchant Reincarnation",
      "destinationTypes": [
        "archetype_or_background"
      ],
      "worldId": "high_fantasy",
      "preserveLegacyDefinition": true,
      "contentFields": [
        "id",
        "name",
        "tagline",
        "worldName",
        "lore",
        "traits",
        "origins",
        "pool",
        "skin"
      ]
    },
    {
      "legacyPresetId": "isekai",
      "legacyVariantId": "dungeon_diver",
      "name": "Dungeon Diver",
      "destinationTypes": [
        "archetype_or_background"
      ],
      "worldId": "high_fantasy",
      "preserveLegacyDefinition": true,
      "contentFields": [
        "id",
        "name",
        "tagline",
        "worldName",
        "lore",
        "traits",
        "origins",
        "pool",
        "skin"
      ]
    },
    {
      "legacyPresetId": "isekai",
      "legacyVariantId": "academy_student",
      "name": "Academy Student",
      "destinationTypes": [
        "archetype_or_background"
      ],
      "worldId": "high_fantasy",
      "preserveLegacyDefinition": true,
      "contentFields": [
        "id",
        "name",
        "tagline",
        "worldName",
        "lore",
        "traits",
        "origins",
        "pool",
        "skin"
      ]
    },
    {
      "legacyPresetId": "isekai",
      "legacyVariantId": "frontier_settler",
      "name": "Frontier Settler",
      "destinationTypes": [
        "archetype_or_background"
      ],
      "worldId": "high_fantasy",
      "preserveLegacyDefinition": true,
      "contentFields": [
        "id",
        "name",
        "tagline",
        "worldName",
        "lore",
        "traits",
        "origins",
        "pool",
        "skin"
      ]
    },
    {
      "legacyPresetId": "isekai",
      "legacyVariantId": "divine_chosen",
      "name": "Divine Chosen",
      "destinationTypes": [
        "archetype_or_background"
      ],
      "worldId": "high_fantasy",
      "preserveLegacyDefinition": true,
      "contentFields": [
        "id",
        "name",
        "tagline",
        "worldName",
        "lore",
        "traits",
        "origins",
        "pool",
        "skin"
      ]
    },
    {
      "legacyPresetId": "cultivation",
      "legacyVariantId": "demonic_path",
      "name": "Demonic Path",
      "destinationTypes": [
        "world_modifier"
      ],
      "worldId": "cultivation",
      "preserveLegacyDefinition": true,
      "contentFields": [
        "id",
        "name",
        "tagline",
        "worldName",
        "lore",
        "traits",
        "origins",
        "pool",
        "skin"
      ]
    },
    {
      "legacyPresetId": "cultivation",
      "legacyVariantId": "hidden_realm",
      "name": "Hidden Realm Expedition",
      "destinationTypes": [
        "world_modifier",
        "starting_scenario"
      ],
      "worldId": "cultivation",
      "preserveLegacyDefinition": true,
      "contentFields": [
        "id",
        "name",
        "tagline",
        "worldName",
        "lore",
        "traits",
        "origins",
        "pool",
        "skin"
      ]
    },
    {
      "legacyPresetId": "cultivation",
      "legacyVariantId": "qi_deviation",
      "name": "Qi Deviation Survivor",
      "destinationTypes": [
        "starting_scenario"
      ],
      "worldId": "cultivation",
      "preserveLegacyDefinition": true,
      "contentFields": [
        "id",
        "name",
        "tagline",
        "worldName",
        "lore",
        "traits",
        "origins",
        "pool",
        "skin"
      ]
    },
    {
      "legacyPresetId": "cultivation",
      "legacyVariantId": "tribulation_breakthrough",
      "name": "Tribulation-Bound",
      "destinationTypes": [
        "starting_scenario"
      ],
      "worldId": "cultivation",
      "preserveLegacyDefinition": true,
      "contentFields": [
        "id",
        "name",
        "tagline",
        "worldName",
        "lore",
        "traits",
        "origins",
        "pool",
        "skin"
      ]
    },
    {
      "legacyPresetId": "cultivation",
      "legacyVariantId": "modern_cultivation",
      "name": "Modern Cultivation",
      "destinationTypes": [
        "world_modifier"
      ],
      "worldId": "cultivation",
      "preserveLegacyDefinition": true,
      "contentFields": [
        "id",
        "name",
        "tagline",
        "worldName",
        "lore",
        "traits",
        "origins",
        "pool",
        "skin"
      ]
    },
    {
      "legacyPresetId": "cultivation",
      "legacyVariantId": "sect_war",
      "name": "Sect War",
      "destinationTypes": [
        "world_modifier",
        "starting_scenario"
      ],
      "worldId": "cultivation",
      "preserveLegacyDefinition": true,
      "contentFields": [
        "id",
        "name",
        "tagline",
        "worldName",
        "lore",
        "traits",
        "origins",
        "pool",
        "skin"
      ]
    },
    {
      "legacyPresetId": "cultivation",
      "legacyVariantId": "alchemy_focused",
      "name": "Alchemy Adept",
      "destinationTypes": [
        "archetype_or_background"
      ],
      "worldId": "cultivation",
      "preserveLegacyDefinition": true,
      "contentFields": [
        "id",
        "name",
        "tagline",
        "worldName",
        "lore",
        "traits",
        "origins",
        "pool",
        "skin"
      ]
    },
    {
      "legacyPresetId": "cultivation",
      "legacyVariantId": "beast_taming",
      "name": "Beast Tamer Cultivator",
      "destinationTypes": [
        "archetype_or_background"
      ],
      "worldId": "cultivation",
      "preserveLegacyDefinition": true,
      "contentFields": [
        "id",
        "name",
        "tagline",
        "worldName",
        "lore",
        "traits",
        "origins",
        "pool",
        "skin"
      ]
    },
    {
      "legacyPresetId": "cultivation",
      "legacyVariantId": "array_formation",
      "name": "Array Master",
      "destinationTypes": [
        "archetype_or_background"
      ],
      "worldId": "cultivation",
      "preserveLegacyDefinition": true,
      "contentFields": [
        "id",
        "name",
        "tagline",
        "worldName",
        "lore",
        "traits",
        "origins",
        "pool",
        "skin"
      ]
    },
    {
      "legacyPresetId": "cultivation",
      "legacyVariantId": "sword_immortal",
      "name": "Sword Immortal",
      "destinationTypes": [
        "archetype_or_background"
      ],
      "worldId": "cultivation",
      "preserveLegacyDefinition": true,
      "contentFields": [
        "id",
        "name",
        "tagline",
        "worldName",
        "lore",
        "traits",
        "origins",
        "pool",
        "skin"
      ]
    },
    {
      "legacyPresetId": "wuxia",
      "legacyVariantId": "beggar_gang",
      "name": "Beggar Gang Disciple",
      "destinationTypes": [
        "archetype_or_background"
      ],
      "worldId": "wuxia",
      "preserveLegacyDefinition": true,
      "contentFields": [
        "id",
        "name",
        "tagline",
        "worldName",
        "lore",
        "traits",
        "origins",
        "pool",
        "skin"
      ]
    },
    {
      "legacyPresetId": "wuxia",
      "legacyVariantId": "oath_blade",
      "name": "Blade of Oaths",
      "destinationTypes": [
        "archetype_or_background"
      ],
      "worldId": "wuxia",
      "preserveLegacyDefinition": true,
      "contentFields": [
        "id",
        "name",
        "tagline",
        "worldName",
        "lore",
        "traits",
        "origins",
        "pool",
        "skin"
      ]
    },
    {
      "legacyPresetId": "wuxia",
      "legacyVariantId": "mountain_hermit",
      "name": "Mountain Hermit",
      "destinationTypes": [
        "archetype_or_background"
      ],
      "worldId": "wuxia",
      "preserveLegacyDefinition": true,
      "contentFields": [
        "id",
        "name",
        "tagline",
        "worldName",
        "lore",
        "traits",
        "origins",
        "pool",
        "skin"
      ]
    },
    {
      "legacyPresetId": "wuxia",
      "legacyVariantId": "twin_blades",
      "name": "Twin Blades",
      "destinationTypes": [
        "archetype_or_background"
      ],
      "worldId": "wuxia",
      "preserveLegacyDefinition": true,
      "contentFields": [
        "id",
        "name",
        "tagline",
        "worldName",
        "lore",
        "traits",
        "origins",
        "pool",
        "skin"
      ]
    },
    {
      "legacyPresetId": "wuxia",
      "legacyVariantId": "jianghu_dispatch",
      "name": "Jianghu Dispatch",
      "destinationTypes": [
        "archetype_or_background"
      ],
      "worldId": "wuxia",
      "preserveLegacyDefinition": true,
      "contentFields": [
        "id",
        "name",
        "tagline",
        "worldName",
        "lore",
        "traits",
        "origins",
        "pool",
        "skin"
      ]
    },
    {
      "legacyPresetId": "urban_fantasy",
      "legacyVariantId": "night_court",
      "name": "Night Court Emissary",
      "destinationTypes": [
        "archetype_or_background"
      ],
      "worldId": "urban_fantasy",
      "preserveLegacyDefinition": true,
      "contentFields": [
        "id",
        "name",
        "tagline",
        "worldName",
        "lore",
        "traits",
        "origins",
        "pool",
        "skin"
      ]
    },
    {
      "legacyPresetId": "urban_fantasy",
      "legacyVariantId": "veil_hunter",
      "name": "Veil Hunter",
      "destinationTypes": [
        "archetype_or_background"
      ],
      "worldId": "urban_fantasy",
      "preserveLegacyDefinition": true,
      "contentFields": [
        "id",
        "name",
        "tagline",
        "worldName",
        "lore",
        "traits",
        "origins",
        "pool",
        "skin"
      ]
    },
    {
      "legacyPresetId": "urban_fantasy",
      "legacyVariantId": "street_mage",
      "name": "Street Mage",
      "destinationTypes": [
        "archetype_or_background"
      ],
      "worldId": "urban_fantasy",
      "preserveLegacyDefinition": true,
      "contentFields": [
        "id",
        "name",
        "tagline",
        "worldName",
        "lore",
        "traits",
        "origins",
        "pool",
        "skin"
      ]
    },
    {
      "legacyPresetId": "urban_fantasy",
      "legacyVariantId": "covens_war",
      "name": "Coven War",
      "destinationTypes": [
        "world_modifier",
        "starting_scenario"
      ],
      "worldId": "urban_fantasy",
      "preserveLegacyDefinition": true,
      "contentFields": [
        "id",
        "name",
        "tagline",
        "worldName",
        "lore",
        "traits",
        "origins",
        "pool",
        "skin"
      ]
    },
    {
      "legacyPresetId": "urban_fantasy",
      "legacyVariantId": "midnight_detective",
      "name": "Midnight Detective",
      "destinationTypes": [
        "archetype_or_background"
      ],
      "worldId": "urban_fantasy",
      "preserveLegacyDefinition": true,
      "contentFields": [
        "id",
        "name",
        "tagline",
        "worldName",
        "lore",
        "traits",
        "origins",
        "pool",
        "skin"
      ]
    },
    {
      "legacyPresetId": "urban_fantasy",
      "legacyVariantId": "veil_horror",
      "name": "Veil Horror",
      "destinationTypes": [
        "narrative_style",
        "starting_scenario"
      ],
      "worldId": "urban_fantasy",
      "preserveLegacyDefinition": true,
      "contentFields": [
        "id",
        "name",
        "tagline",
        "worldName",
        "lore",
        "traits",
        "origins",
        "pool",
        "skin"
      ]
    },
    {
      "legacyPresetId": "urban_fantasy",
      "legacyVariantId": "cold_case_detective",
      "name": "Cold Case Detective",
      "destinationTypes": [
        "archetype_or_background"
      ],
      "worldId": "urban_fantasy",
      "preserveLegacyDefinition": true,
      "contentFields": [
        "id",
        "name",
        "tagline",
        "worldName",
        "lore",
        "traits",
        "origins",
        "pool",
        "skin"
      ]
    },
    {
      "legacyPresetId": "urban_fantasy",
      "legacyVariantId": "veil_exorcist",
      "name": "Veil Exorcist",
      "destinationTypes": [
        "archetype_or_background"
      ],
      "worldId": "urban_fantasy",
      "preserveLegacyDefinition": true,
      "contentFields": [
        "id",
        "name",
        "tagline",
        "worldName",
        "lore",
        "traits",
        "origins",
        "pool",
        "skin"
      ]
    },
    {
      "legacyPresetId": "scifi",
      "legacyVariantId": "corp_agent",
      "name": "Corporate Agent",
      "destinationTypes": [
        "archetype_or_background"
      ],
      "worldId": "scifi",
      "preserveLegacyDefinition": true,
      "contentFields": [
        "id",
        "name",
        "tagline",
        "worldName",
        "lore",
        "traits",
        "origins",
        "pool",
        "skin"
      ]
    },
    {
      "legacyPresetId": "scifi",
      "legacyVariantId": "rim_smuggler",
      "name": "Rim Smuggler",
      "destinationTypes": [
        "archetype_or_background"
      ],
      "worldId": "scifi",
      "preserveLegacyDefinition": true,
      "contentFields": [
        "id",
        "name",
        "tagline",
        "worldName",
        "lore",
        "traits",
        "origins",
        "pool",
        "skin"
      ]
    },
    {
      "legacyPresetId": "scifi",
      "legacyVariantId": "drift_colonist",
      "name": "Drift Colonist",
      "destinationTypes": [
        "archetype_or_background"
      ],
      "worldId": "scifi",
      "preserveLegacyDefinition": true,
      "contentFields": [
        "id",
        "name",
        "tagline",
        "worldName",
        "lore",
        "traits",
        "origins",
        "pool",
        "skin"
      ]
    },
    {
      "legacyPresetId": "scifi",
      "legacyVariantId": "android_witness",
      "name": "Android Witness",
      "destinationTypes": [
        "archetype_or_background"
      ],
      "worldId": "scifi",
      "preserveLegacyDefinition": true,
      "contentFields": [
        "id",
        "name",
        "tagline",
        "worldName",
        "lore",
        "traits",
        "origins",
        "pool",
        "skin"
      ]
    },
    {
      "legacyPresetId": "scifi",
      "legacyVariantId": "station_commander",
      "name": "Station Commander",
      "destinationTypes": [
        "archetype_or_background"
      ],
      "worldId": "scifi",
      "preserveLegacyDefinition": true,
      "contentFields": [
        "id",
        "name",
        "tagline",
        "worldName",
        "lore",
        "traits",
        "origins",
        "pool",
        "skin"
      ]
    },
    {
      "legacyPresetId": "medieval",
      "legacyVariantId": "hedge_knight",
      "name": "Hedge Knight",
      "destinationTypes": [
        "archetype_or_background"
      ],
      "worldId": "low_fantasy",
      "preserveLegacyDefinition": true,
      "contentFields": [
        "id",
        "name",
        "tagline",
        "worldName",
        "lore",
        "traits",
        "origins",
        "pool",
        "skin"
      ]
    },
    {
      "legacyPresetId": "medieval",
      "legacyVariantId": "royal_inquisitor",
      "name": "Royal Inquisitor",
      "destinationTypes": [
        "archetype_or_background"
      ],
      "worldId": "low_fantasy",
      "preserveLegacyDefinition": true,
      "contentFields": [
        "id",
        "name",
        "tagline",
        "worldName",
        "lore",
        "traits",
        "origins",
        "pool",
        "skin"
      ]
    },
    {
      "legacyPresetId": "medieval",
      "legacyVariantId": "court_spymaster",
      "name": "Court Spymaster",
      "destinationTypes": [
        "archetype_or_background"
      ],
      "worldId": "low_fantasy",
      "preserveLegacyDefinition": true,
      "contentFields": [
        "id",
        "name",
        "tagline",
        "worldName",
        "lore",
        "traits",
        "origins",
        "pool",
        "skin"
      ]
    },
    {
      "legacyPresetId": "medieval",
      "legacyVariantId": "monk_scribe",
      "name": "Monk Scribe",
      "destinationTypes": [
        "archetype_or_background"
      ],
      "worldId": "low_fantasy",
      "preserveLegacyDefinition": true,
      "contentFields": [
        "id",
        "name",
        "tagline",
        "worldName",
        "lore",
        "traits",
        "origins",
        "pool",
        "skin"
      ]
    },
    {
      "legacyPresetId": "medieval",
      "legacyVariantId": "wandering_minstrel",
      "name": "Wandering Minstrel",
      "destinationTypes": [
        "archetype_or_background"
      ],
      "worldId": "low_fantasy",
      "preserveLegacyDefinition": true,
      "contentFields": [
        "id",
        "name",
        "tagline",
        "worldName",
        "lore",
        "traits",
        "origins",
        "pool",
        "skin"
      ]
    },
    {
      "legacyPresetId": "medieval",
      "legacyVariantId": "blacksmith_guildmaster",
      "name": "Blacksmith Guildmaster",
      "destinationTypes": [
        "archetype_or_background"
      ],
      "worldId": "low_fantasy",
      "preserveLegacyDefinition": true,
      "contentFields": [
        "id",
        "name",
        "tagline",
        "worldName",
        "lore",
        "traits",
        "origins",
        "pool",
        "skin"
      ]
    },
    {
      "legacyPresetId": "medieval",
      "legacyVariantId": "forest_outlaw",
      "name": "Forest Outlaw",
      "destinationTypes": [
        "archetype_or_background"
      ],
      "worldId": "low_fantasy",
      "preserveLegacyDefinition": true,
      "contentFields": [
        "id",
        "name",
        "tagline",
        "worldName",
        "lore",
        "traits",
        "origins",
        "pool",
        "skin"
      ]
    },
    {
      "legacyPresetId": "medieval",
      "legacyVariantId": "templar_knight",
      "name": "Templar Knight",
      "destinationTypes": [
        "archetype_or_background"
      ],
      "worldId": "low_fantasy",
      "preserveLegacyDefinition": true,
      "contentFields": [
        "id",
        "name",
        "tagline",
        "worldName",
        "lore",
        "traits",
        "origins",
        "pool",
        "skin"
      ]
    },
    {
      "legacyPresetId": "medieval",
      "legacyVariantId": "village_healer",
      "name": "Village Healer",
      "destinationTypes": [
        "archetype_or_background"
      ],
      "worldId": "low_fantasy",
      "preserveLegacyDefinition": true,
      "contentFields": [
        "id",
        "name",
        "tagline",
        "worldName",
        "lore",
        "traits",
        "origins",
        "pool",
        "skin"
      ]
    },
    {
      "legacyPresetId": "medieval",
      "legacyVariantId": "merchant_prince",
      "name": "Merchant Prince",
      "destinationTypes": [
        "archetype_or_background"
      ],
      "worldId": "low_fantasy",
      "preserveLegacyDefinition": true,
      "contentFields": [
        "id",
        "name",
        "tagline",
        "worldName",
        "lore",
        "traits",
        "origins",
        "pool",
        "skin"
      ]
    },
    {
      "legacyPresetId": "medieval",
      "legacyVariantId": "grave_robber",
      "name": "Grave Robber",
      "destinationTypes": [
        "archetype_or_background"
      ],
      "worldId": "low_fantasy",
      "preserveLegacyDefinition": true,
      "contentFields": [
        "id",
        "name",
        "tagline",
        "worldName",
        "lore",
        "traits",
        "origins",
        "pool",
        "skin"
      ]
    },
    {
      "legacyPresetId": "medieval",
      "legacyVariantId": "high_fantasy",
      "name": "High Fantasy Realm",
      "destinationTypes": [
        "archetype_or_background"
      ],
      "worldId": "low_fantasy",
      "preserveLegacyDefinition": true,
      "contentFields": [
        "id",
        "name",
        "tagline",
        "worldName",
        "lore",
        "traits",
        "origins",
        "pool",
        "skin"
      ]
    },
    {
      "legacyPresetId": "grimdark",
      "legacyVariantId": "trench_conscript",
      "name": "Trench Conscript",
      "destinationTypes": [
        "archetype_or_background"
      ],
      "worldId": "grimdark",
      "preserveLegacyDefinition": true,
      "contentFields": [
        "id",
        "name",
        "tagline",
        "worldName",
        "lore",
        "traits",
        "origins",
        "pool",
        "skin"
      ]
    },
    {
      "legacyPresetId": "grimdark",
      "legacyVariantId": "relic_inquisitor",
      "name": "Relic Inquisitor",
      "destinationTypes": [
        "archetype_or_background"
      ],
      "worldId": "grimdark",
      "preserveLegacyDefinition": true,
      "contentFields": [
        "id",
        "name",
        "tagline",
        "worldName",
        "lore",
        "traits",
        "origins",
        "pool",
        "skin"
      ]
    },
    {
      "legacyPresetId": "grimdark",
      "legacyVariantId": "ash_reaver",
      "name": "Ash Reaver",
      "destinationTypes": [
        "archetype_or_background"
      ],
      "worldId": "grimdark",
      "preserveLegacyDefinition": true,
      "contentFields": [
        "id",
        "name",
        "tagline",
        "worldName",
        "lore",
        "traits",
        "origins",
        "pool",
        "skin"
      ]
    },
    {
      "legacyPresetId": "grimdark",
      "legacyVariantId": "iron_inquisitor",
      "name": "Iron Inquisitor",
      "destinationTypes": [
        "archetype_or_background"
      ],
      "worldId": "grimdark",
      "preserveLegacyDefinition": true,
      "contentFields": [
        "id",
        "name",
        "tagline",
        "worldName",
        "lore",
        "traits",
        "origins",
        "pool",
        "skin"
      ]
    },
    {
      "legacyPresetId": "grimdark",
      "legacyVariantId": "plague_doctor",
      "name": "Plague Doctor",
      "destinationTypes": [
        "archetype_or_background"
      ],
      "worldId": "grimdark",
      "preserveLegacyDefinition": true,
      "contentFields": [
        "id",
        "name",
        "tagline",
        "worldName",
        "lore",
        "traits",
        "origins",
        "pool",
        "skin"
      ]
    },
    {
      "legacyPresetId": "system_gates",
      "legacyVariantId": "shadow_sovereign",
      "name": "Shadow Sovereign",
      "destinationTypes": [
        "archetype_or_background"
      ],
      "worldId": "system_gates",
      "preserveLegacyDefinition": true,
      "contentFields": [
        "id",
        "name",
        "tagline",
        "worldName",
        "lore",
        "traits",
        "origins",
        "pool",
        "skin"
      ]
    },
    {
      "legacyPresetId": "system_gates",
      "legacyVariantId": "double_gate",
      "name": "Double Gate",
      "destinationTypes": [
        "archetype_or_background"
      ],
      "worldId": "system_gates",
      "preserveLegacyDefinition": true,
      "contentFields": [
        "id",
        "name",
        "tagline",
        "worldName",
        "lore",
        "traits",
        "origins",
        "pool",
        "skin"
      ]
    },
    {
      "legacyPresetId": "system_gates",
      "legacyVariantId": "hunters_academy",
      "name": "Hunters Academy",
      "destinationTypes": [
        "archetype_or_background"
      ],
      "worldId": "system_gates",
      "preserveLegacyDefinition": true,
      "contentFields": [
        "id",
        "name",
        "tagline",
        "worldName",
        "lore",
        "traits",
        "origins",
        "pool",
        "skin"
      ]
    },
    {
      "legacyPresetId": "system_gates",
      "legacyVariantId": "guild_war",
      "name": "Guild War",
      "destinationTypes": [
        "world_modifier",
        "starting_scenario"
      ],
      "worldId": "system_gates",
      "preserveLegacyDefinition": true,
      "contentFields": [
        "id",
        "name",
        "tagline",
        "worldName",
        "lore",
        "traits",
        "origins",
        "pool",
        "skin"
      ]
    },
    {
      "legacyPresetId": "system_gates",
      "legacyVariantId": "gate_breach",
      "name": "Gate Breach",
      "destinationTypes": [
        "world_modifier",
        "starting_scenario"
      ],
      "worldId": "system_gates",
      "preserveLegacyDefinition": true,
      "contentFields": [
        "id",
        "name",
        "tagline",
        "worldName",
        "lore",
        "traits",
        "origins",
        "pool",
        "skin"
      ]
    },
    {
      "legacyPresetId": "system_gates",
      "legacyVariantId": "apex_entity",
      "name": "Apex Entity",
      "destinationTypes": [
        "starting_scenario"
      ],
      "worldId": "system_gates",
      "preserveLegacyDefinition": true,
      "contentFields": [
        "id",
        "name",
        "tagline",
        "worldName",
        "lore",
        "traits",
        "origins",
        "pool",
        "skin"
      ]
    },
    {
      "legacyPresetId": "tower_trials",
      "legacyVariantId": "irregular",
      "name": "Tower Irregular",
      "destinationTypes": [
        "starting_scenario"
      ],
      "worldId": "tower_trials",
      "preserveLegacyDefinition": true,
      "contentFields": [
        "id",
        "name",
        "tagline",
        "worldName",
        "lore",
        "traits",
        "origins",
        "pool",
        "skin"
      ]
    },
    {
      "legacyPresetId": "tower_trials",
      "legacyVariantId": "sponsor_backed",
      "name": "Sponsor-Backed Climber",
      "destinationTypes": [
        "starting_scenario"
      ],
      "worldId": "tower_trials",
      "preserveLegacyDefinition": true,
      "contentFields": [
        "id",
        "name",
        "tagline",
        "worldName",
        "lore",
        "traits",
        "origins",
        "pool",
        "skin"
      ]
    },
    {
      "legacyPresetId": "tower_trials",
      "legacyVariantId": "floor_guardian",
      "name": "Floor Guardian",
      "destinationTypes": [
        "starting_scenario"
      ],
      "worldId": "tower_trials",
      "preserveLegacyDefinition": true,
      "contentFields": [
        "id",
        "name",
        "tagline",
        "worldName",
        "lore",
        "traits",
        "origins",
        "pool",
        "skin"
      ]
    },
    {
      "legacyPresetId": "tower_trials",
      "legacyVariantId": "team_synergy",
      "name": "Team Synergy",
      "destinationTypes": [
        "starting_scenario"
      ],
      "worldId": "tower_trials",
      "preserveLegacyDefinition": true,
      "contentFields": [
        "id",
        "name",
        "tagline",
        "worldName",
        "lore",
        "traits",
        "origins",
        "pool",
        "skin"
      ]
    },
    {
      "legacyPresetId": "tower_trials",
      "legacyVariantId": "patron_favored",
      "name": "Patron-Favored",
      "destinationTypes": [
        "starting_scenario"
      ],
      "worldId": "tower_trials",
      "preserveLegacyDefinition": true,
      "contentFields": [
        "id",
        "name",
        "tagline",
        "worldName",
        "lore",
        "traits",
        "origins",
        "pool",
        "skin"
      ]
    },
    {
      "legacyPresetId": "seafaring",
      "legacyVariantId": "pirate_code",
      "name": "Pirate Code",
      "destinationTypes": [
        "starting_scenario"
      ],
      "worldId": "seafaring",
      "preserveLegacyDefinition": true,
      "contentFields": [
        "id",
        "name",
        "tagline",
        "worldName",
        "lore",
        "traits",
        "origins",
        "pool",
        "skin"
      ]
    },
    {
      "legacyPresetId": "seafaring",
      "legacyVariantId": "deep_diver",
      "name": "Deep Diver",
      "destinationTypes": [
        "starting_scenario"
      ],
      "worldId": "seafaring",
      "preserveLegacyDefinition": true,
      "contentFields": [
        "id",
        "name",
        "tagline",
        "worldName",
        "lore",
        "traits",
        "origins",
        "pool",
        "skin"
      ]
    },
    {
      "legacyPresetId": "seafaring",
      "legacyVariantId": "whaling_voyage",
      "name": "Whaling Voyage",
      "destinationTypes": [
        "starting_scenario"
      ],
      "worldId": "seafaring",
      "preserveLegacyDefinition": true,
      "contentFields": [
        "id",
        "name",
        "tagline",
        "worldName",
        "lore",
        "traits",
        "origins",
        "pool",
        "skin"
      ]
    },
    {
      "legacyPresetId": "seafaring",
      "legacyVariantId": "navy_privateer",
      "name": "Navy Privateer",
      "destinationTypes": [
        "starting_scenario"
      ],
      "worldId": "seafaring",
      "preserveLegacyDefinition": true,
      "contentFields": [
        "id",
        "name",
        "tagline",
        "worldName",
        "lore",
        "traits",
        "origins",
        "pool",
        "skin"
      ]
    },
    {
      "legacyPresetId": "seafaring",
      "legacyVariantId": "sea_witch",
      "name": "Sea Witch",
      "destinationTypes": [
        "starting_scenario"
      ],
      "worldId": "seafaring",
      "preserveLegacyDefinition": true,
      "contentFields": [
        "id",
        "name",
        "tagline",
        "worldName",
        "lore",
        "traits",
        "origins",
        "pool",
        "skin"
      ]
    },
    {
      "legacyPresetId": "time_timelines",
      "legacyVariantId": "time_drift",
      "name": "Time Drifter",
      "destinationTypes": [
        "story_premise",
        "starting_scenario"
      ],
      "worldId": "custom",
      "preserveLegacyDefinition": true,
      "contentFields": [
        "id",
        "name",
        "tagline",
        "worldName",
        "lore",
        "traits",
        "origins",
        "pool",
        "skin"
      ]
    },
    {
      "legacyPresetId": "time_timelines",
      "legacyVariantId": "paradox_self",
      "name": "Paradox Self",
      "destinationTypes": [
        "story_premise",
        "starting_scenario"
      ],
      "worldId": "custom",
      "preserveLegacyDefinition": true,
      "contentFields": [
        "id",
        "name",
        "tagline",
        "worldName",
        "lore",
        "traits",
        "origins",
        "pool",
        "skin"
      ]
    },
    {
      "legacyPresetId": "time_timelines",
      "legacyVariantId": "loop_breaker",
      "name": "Loop Breaker",
      "destinationTypes": [
        "story_premise",
        "starting_scenario"
      ],
      "worldId": "custom",
      "preserveLegacyDefinition": true,
      "contentFields": [
        "id",
        "name",
        "tagline",
        "worldName",
        "lore",
        "traits",
        "origins",
        "pool",
        "skin"
      ]
    },
    {
      "legacyPresetId": "time_timelines",
      "legacyVariantId": "timeline_split",
      "name": "Timeline Split",
      "destinationTypes": [
        "story_premise",
        "starting_scenario"
      ],
      "worldId": "custom",
      "preserveLegacyDefinition": true,
      "contentFields": [
        "id",
        "name",
        "tagline",
        "worldName",
        "lore",
        "traits",
        "origins",
        "pool",
        "skin"
      ]
    },
    {
      "legacyPresetId": "shounen",
      "legacyVariantId": "rising_star",
      "name": "Rising Star",
      "destinationTypes": [
        "narrative_style",
        "archetype_or_background"
      ],
      "worldId": "custom",
      "preserveLegacyDefinition": true,
      "contentFields": [
        "id",
        "name",
        "tagline",
        "worldName",
        "lore",
        "traits",
        "origins",
        "pool",
        "skin"
      ]
    },
    {
      "legacyPresetId": "shounen",
      "legacyVariantId": "club_rival",
      "name": "Club Rival",
      "destinationTypes": [
        "narrative_style",
        "archetype_or_background"
      ],
      "worldId": "custom",
      "preserveLegacyDefinition": true,
      "contentFields": [
        "id",
        "name",
        "tagline",
        "worldName",
        "lore",
        "traits",
        "origins",
        "pool",
        "skin"
      ]
    },
    {
      "legacyPresetId": "shounen",
      "legacyVariantId": "power_of_friendship",
      "name": "Power of Friendship",
      "destinationTypes": [
        "narrative_style"
      ],
      "worldId": "custom",
      "preserveLegacyDefinition": true,
      "contentFields": [
        "id",
        "name",
        "tagline",
        "worldName",
        "lore",
        "traits",
        "origins",
        "pool",
        "skin"
      ]
    },
    {
      "legacyPresetId": "shounen",
      "legacyVariantId": "academy_tournament",
      "name": "Academy Tournament",
      "destinationTypes": [
        "narrative_style",
        "starting_scenario"
      ],
      "worldId": "custom",
      "preserveLegacyDefinition": true,
      "contentFields": [
        "id",
        "name",
        "tagline",
        "worldName",
        "lore",
        "traits",
        "origins",
        "pool",
        "skin"
      ]
    },
    {
      "legacyPresetId": "shounen",
      "legacyVariantId": "awakening_prodigy",
      "name": "Awakening Prodigy",
      "destinationTypes": [
        "archetype_or_background"
      ],
      "worldId": "custom",
      "preserveLegacyDefinition": true,
      "contentFields": [
        "id",
        "name",
        "tagline",
        "worldName",
        "lore",
        "traits",
        "origins",
        "pool",
        "skin"
      ]
    },
    {
      "legacyPresetId": "shounen",
      "legacyVariantId": "vmmorpg",
      "name": "VMMO Player",
      "destinationTypes": [
        "starting_scenario"
      ],
      "worldId": "custom",
      "preserveLegacyDefinition": true,
      "contentFields": [
        "id",
        "name",
        "tagline",
        "worldName",
        "lore",
        "traits",
        "origins",
        "pool",
        "skin"
      ]
    }
  ]
};
