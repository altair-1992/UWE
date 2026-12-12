// Source-backed Phase F extraction. Do not hand-edit values without updating the legacy source audit.
const UWE_LEGACY_PROGRESSION_DEFINITIONS = {
  "blank": {
    "presetName": "Custom Genre Forge",
    "progression": {
      "name": "Tier",
      "baseNeed": 100,
      "stages": [
        {
          "name": "Initiate"
        },
        {
          "name": "Adept"
        },
        {
          "name": "Veteran"
        },
        {
          "name": "Master"
        },
        {
          "name": "Grandmaster"
        },
        {
          "name": "Sovereign"
        }
      ]
    },
    "factionRanks": [
      "Outsider",
      "Initiate",
      "Member",
      "Senior",
      "Elder",
      "Leader"
    ],
    "origins": [
      {
        "name": "Wanderer",
        "stage": 0,
        "resources": {
          "wealth": 60
        }
      },
      {
        "name": "Scholar",
        "stage": 0,
        "resources": {
          "wealth": 80
        }
      },
      {
        "name": "Frontier Guard",
        "stage": 1,
        "resources": {
          "wealth": 40
        }
      },
      {
        "name": "Merchant Courier",
        "stage": 0,
        "resources": {
          "wealth": 110,
          "influence": 12
        }
      }
    ]
  },
  "cultivation": {
    "presetName": "Nine Firmaments Ascent",
    "progression": {
      "name": "Cultivation Realm",
      "baseNeed": 120,
      "stages": [
        {
          "name": "Body Tempering"
        },
        {
          "name": "Qi Refinement"
        },
        {
          "name": "Foundation Establishment"
        },
        {
          "name": "Core Formation"
        },
        {
          "name": "Nascent Soul"
        },
        {
          "name": "Tribulation Saint"
        },
        {
          "name": "Immortal Ascension"
        }
      ]
    },
    "factionRanks": [
      "Outer Disciple",
      "Inner Disciple",
      "Core Disciple",
      "True Disciple",
      "Elder",
      "Grand Elder",
      "Sect Sovereign"
    ],
    "origins": [
      {
        "name": "Outer Sect Orphan",
        "stage": 0,
        "resources": {
          "spirit_stones": 50
        }
      },
      {
        "name": "Fallen Clan Scion",
        "stage": 0,
        "resources": {
          "spirit_stones": 180
        }
      },
      {
        "name": "Wandering Pill Apprentice",
        "stage": 1,
        "resources": {
          "spirit_stones": 120,
          "pills": 6
        }
      },
      {
        "name": "Ancient Cave Inheritor",
        "stage": 1,
        "resources": {
          "spirit_stones": 220,
          "pills": 4,
          "contribution": 25
        }
      }
    ]
  },
  "wuxia": {
    "presetName": "Lanterns of River and Lake",
    "progression": {
      "name": "Heroic Standing",
      "baseNeed": 100,
      "stages": [
        {
          "name": "Wandering Novice"
        },
        {
          "name": "Known Blade"
        },
        {
          "name": "Renowned Hero"
        },
        {
          "name": "Grand Swordmaster"
        },
        {
          "name": "Living Legend"
        }
      ]
    },
    "factionRanks": [
      "Wayfarer",
      "Sworn Blade",
      "Clan Elder",
      "Master of the Grove",
      "Grand Hero"
    ],
    "origins": [
      {
        "name": "Wandering Swordsman",
        "stage": 0,
        "resources": {
          "silver": 90,
          "renown": 15
        }
      },
      {
        "name": "Last Heir of a Fallen School",
        "stage": 1,
        "resources": {
          "silver": 150,
          "herbs": 5
        }
      },
      {
        "name": "Border Inn Protector",
        "stage": 0,
        "resources": {
          "silver": 120,
          "renown": 20
        }
      }
    ]
  },
  "isekai": {
    "presetName": "Another Life in Aethelgard",
    "progression": {
      "name": "Circle / Aura Tier",
      "baseNeed": 100,
      "stages": [
        {
          "name": "Apprentice / 1st Circle"
        },
        {
          "name": "2nd–3rd Circle / Aura User"
        },
        {
          "name": "4th–5th Circle / Sword Expert"
        },
        {
          "name": "6th–7th Circle / Sword Master"
        },
        {
          "name": "8th Circle Archmage"
        },
        {
          "name": "9th Circle / Demigod"
        }
      ]
    },
    "factionRanks": [
      "Retainer",
      "Academy Scholar",
      "Knight / Baron",
      "Duke / Archmage",
      "Grand Chancellor"
    ],
    "origins": [
      {
        "name": "Disgraced Frontier Baron Heir",
        "stage": 0,
        "resources": {
          "gold": 80,
          "renown": 5
        }
      },
      {
        "name": "Doomed Academy Scion",
        "stage": 1,
        "resources": {
          "gold": 400,
          "renown": 25
        }
      },
      {
        "name": "Reborn Commoner Prodigy",
        "stage": 0,
        "resources": {
          "gold": 40
        }
      },
      {
        "name": "Villain / Villainess Heir",
        "stage": 1,
        "resources": {
          "gold": 320,
          "renown": 20
        }
      }
    ]
  },
  "medieval": {
    "presetName": "Thornmarch Kingdoms",
    "progression": {
      "name": "Social & Martial Standing",
      "baseNeed": 100,
      "stages": [
        {
          "name": "Freeman / Squire"
        },
        {
          "name": "Sworn Knight / Guild Master"
        },
        {
          "name": "Landed Baron / Captain"
        },
        {
          "name": "Earl / Count"
        },
        {
          "name": "Duke / Warden"
        },
        {
          "name": "Sovereign Monarch"
        }
      ]
    },
    "factionRanks": [
      "Squire / Apprentice",
      "Sworn Knight",
      "Captain / Factor",
      "Lord / Master",
      "High Lord"
    ],
    "origins": [
      {
        "name": "Squire after a border skirmish",
        "stage": 0,
        "resources": {
          "silver": 60,
          "levies": 1
        }
      },
      {
        "name": "Youngest son of a Baron",
        "stage": 1,
        "resources": {
          "silver": 250,
          "gold_florins": 8,
          "levies": 6
        }
      },
      {
        "name": "Free Company Lieutenant",
        "stage": 1,
        "resources": {
          "silver": 180,
          "levies": 12
        }
      }
    ]
  },
  "post_apocalyptic": {
    "presetName": "Ruinborn Wasteland",
    "progression": {
      "name": "Wasteland Tier",
      "baseNeed": 100,
      "stages": [
        {
          "name": "Scrap Drifter"
        },
        {
          "name": "Road Scavenger"
        },
        {
          "name": "Ruin Runner"
        },
        {
          "name": "Warlord / Haven Warden"
        },
        {
          "name": "Wasteland Legend"
        }
      ]
    },
    "factionRanks": [
      "Drifter",
      "Scavenger",
      "Outrider",
      "Quartermaster",
      "Haven Chief"
    ],
    "origins": [
      {
        "name": "Bunker Outcast",
        "stage": 0,
        "resources": {
          "scrap": 60,
          "rations": 14
        }
      },
      {
        "name": "Convoy Mechanic",
        "stage": 1,
        "resources": {
          "scrap": 150,
          "rations": 10,
          "fuel": 8
        }
      },
      {
        "name": "Ruin Diver",
        "stage": 0,
        "resources": {
          "scrap": 110,
          "rations": 8,
          "fuel": 4
        }
      }
    ]
  },
  "grimdark": {
    "presetName": "Gravefire Crusade",
    "progression": {
      "name": "Bleak Rank",
      "baseNeed": 115,
      "stages": [
        {
          "name": "Ash Conscript"
        },
        {
          "name": "Battle-Scarred Veteran"
        },
        {
          "name": "Dread Captain"
        },
        {
          "name": "Ashen Sovereign"
        }
      ]
    },
    "factionRanks": [
      "Conscript",
      "Cutthroat",
      "Flag-Bearer",
      "War-Lord"
    ],
    "origins": [
      {
        "name": "Penitent Trench Blade",
        "stage": 0,
        "resources": {
          "war_crowns": 50,
          "supplies": 10
        }
      },
      {
        "name": "Border Bastion Survivor",
        "stage": 1,
        "resources": {
          "war_crowns": 160,
          "supplies": 12
        }
      }
    ]
  },
  "urban_fantasy": {
    "presetName": "Midnight Veil City",
    "progression": {
      "name": "Veil Initiation",
      "baseNeed": 100,
      "stages": [
        {
          "name": "Veil Initiate"
        },
        {
          "name": "Ward Adept"
        },
        {
          "name": "Court Arbiter"
        },
        {
          "name": "Arch-Mage / Night Regent"
        }
      ]
    },
    "factionRanks": [
      "Initiate",
      "Enforcer",
      "Ward Keeper",
      "Regent"
    ],
    "origins": [
      {
        "name": "Midnight Courier",
        "stage": 0,
        "resources": {
          "cash": 500,
          "aether": 2
        }
      },
      {
        "name": "Fallen Coven Scion",
        "stage": 1,
        "resources": {
          "cash": 1200,
          "aether": 5
        }
      }
    ]
  },
  "scifi": {
    "presetName": "Outer Rim Frontier",
    "progression": {
      "name": "Clearance & Augmentation Tier",
      "baseNeed": 110,
      "stages": [
        {
          "name": "Street / Cadet"
        },
        {
          "name": "Field Operative"
        },
        {
          "name": "Chrome Specialist"
        },
        {
          "name": "Vanguard Commander"
        },
        {
          "name": "Sector Apex"
        }
      ]
    },
    "factionRanks": [
      "Contractor",
      "Operative",
      "Handler",
      "Director",
      "Syndicate Lead"
    ],
    "origins": [
      {
        "name": "Undercity Courier",
        "stage": 0,
        "resources": {
          "credits": 450
        }
      },
      {
        "name": "Ex-Corporate Analyst",
        "stage": 1,
        "resources": {
          "credits": 900
        }
      },
      {
        "name": "Deep-Space Salvager",
        "stage": 1,
        "resources": {
          "credits": 650,
          "cells": 15
        }
      }
    ]
  },
  "system_gates": {
    "presetName": "Gate Raid Chronicles",
    "progression": {
      "name": "Hunter Rank",
      "baseNeed": 100,
      "stages": [
        {
          "name": "E-Rank Awakened"
        },
        {
          "name": "D-Rank Hunter"
        },
        {
          "name": "C-Rank Hunter"
        },
        {
          "name": "B-Rank Elite"
        },
        {
          "name": "A-Rank Strike Leader"
        },
        {
          "name": "S-Rank National Asset"
        },
        {
          "name": "Transcendent Sovereign"
        }
      ]
    },
    "factionRanks": [
      "Porter",
      "Strike Member",
      "Vice-Master",
      "Guild Master",
      "National Authority"
    ],
    "origins": [
      {
        "name": "Bottom-rung E-Rank porter",
        "stage": 0,
        "resources": {
          "credits": 200
        }
      },
      {
        "name": "Twin-Gate Survivor",
        "stage": 0,
        "resources": {
          "credits": 300,
          "mana_cores": 1
        }
      },
      {
        "name": "Major Guild Trainee",
        "stage": 1,
        "resources": {
          "credits": 1500,
          "reputation": 15
        }
      },
      {
        "name": "Solo Blood-Gate Survivor",
        "stage": 1,
        "resources": {
          "credits": 900,
          "mana_cores": 2,
          "reputation": 12
        }
      }
    ]
  },
  "tower_trials": {
    "presetName": "Ascent of the Spire",
    "progression": {
      "name": "Spire Tier",
      "baseNeed": 110,
      "stages": [
        {
          "name": "Tutorial Climber (F1–F10)"
        },
        {
          "name": "Called Climber (F11–F30)"
        },
        {
          "name": "Elite Called (F31–F60)"
        },
        {
          "name": "Upper Contender (F61–F99)"
        },
        {
          "name": "Summit Ascendant"
        },
        {
          "name": "High Ascendant"
        }
      ]
    },
    "factionRanks": [
      "Challenger",
      "Called",
      "Team Leader",
      "Ascendant",
      "High Ascendant"
    ],
    "origins": [
      {
        "name": "Tutorial Survivor",
        "stage": 0,
        "resources": {
          "spire_points": 150
        }
      },
      {
        "name": "Spire-born Scion",
        "stage": 1,
        "resources": {
          "spire_points": 600,
          "karma": 20
        }
      },
      {
        "name": "Gate-Breaker Uncalled",
        "stage": 0,
        "resources": {
          "spire_points": 100
        }
      }
    ]
  },
  "seafaring": {
    "presetName": "Tideborn Seas",
    "progression": {
      "name": "Sea Rank",
      "baseNeed": 100,
      "stages": [
        {
          "name": "Deckhand"
        },
        {
          "name": "Able Sailor"
        },
        {
          "name": "Quartermaster / Gunner"
        },
        {
          "name": "Captain / Fleet Officer"
        },
        {
          "name": "Admiral / Corsair Lord"
        }
      ]
    },
    "factionRanks": [
      "Sailor",
      "Bosun",
      "Quartermaster",
      "Captain",
      "Fleet Commander"
    ],
    "origins": [
      {
        "name": "Press-Ganged Landsman",
        "stage": 0,
        "resources": {
          "coin": 20,
          "supplies": 10
        }
      },
      {
        "name": "Merchant Apprentice",
        "stage": 1,
        "resources": {
          "coin": 500,
          "crew_loyalty": 10
        }
      },
      {
        "name": "Corsair Rigger",
        "stage": 0,
        "resources": {
          "coin": 150,
          "crew_loyalty": 5
        }
      }
    ]
  },
  "time_timelines": {
    "presetName": "Reverse Timeline",
    "progression": {
      "name": "Timeline Mastery",
      "baseNeed": 110,
      "stages": [
        {
          "name": "First Return"
        },
        {
          "name": "Anchor Stabilizer"
        },
        {
          "name": "Divergence Architect"
        },
        {
          "name": "Paradox Weaver"
        },
        {
          "name": "Timeline Sovereign"
        }
      ]
    },
    "factionRanks": [
      "Returned",
      "Anchor Keeper",
      "Divergence Agent",
      "Timeline Architect"
    ],
    "origins": [
      {
        "name": "Final Battle Survivor",
        "stage": 0,
        "resources": {
          "anchor_points": 2,
          "gold": 50
        }
      },
      {
        "name": "Prepared Returnee",
        "stage": 1,
        "resources": {
          "anchor_points": 4,
          "divergence": 10,
          "gold": 300
        }
      },
      {
        "name": "Reluctant Loop Walker",
        "stage": 0,
        "resources": {
          "anchor_points": 1,
          "gold": 20
        }
      }
    ]
  },
  "shounen": {
    "presetName": "Rising Star Academy",
    "progression": {
      "name": "Rank",
      "baseNeed": 100,
      "stages": [
        {
          "name": "Rank F"
        },
        {
          "name": "Rank E"
        },
        {
          "name": "Rank D"
        },
        {
          "name": "Rank C"
        },
        {
          "name": "Rank B"
        },
        {
          "name": "Rank A"
        },
        {
          "name": "Rank S"
        },
        {
          "name": "Transcendent"
        }
      ]
    },
    "factionRanks": [
      "Rookie",
      "Trainee",
      "Member",
      "Elite",
      "Captain",
      "Legend"
    ],
    "origins": [
      {
        "name": "Late Bloomer Student",
        "stage": 0,
        "resources": {
          "spirit_points": 80,
          "team_bond": 5
        }
      },
      {
        "name": "Prodigy Transfer",
        "stage": 1,
        "resources": {
          "spirit_points": 150,
          "team_bond": 8
        }
      },
      {
        "name": "Orphan with Hidden Gift",
        "stage": 1,
        "resources": {
          "spirit_points": 200
        }
      }
    ]
  }
};
const UWE_LEGACY_VARIANT_PROGRESSION_AUDIT = [
  {
    "basePresetId": "post_apocalyptic",
    "id": "zombie",
    "name": "Zombie Outbreak",
    "hasProgressionOverride": false,
    "hasFactionRankOverride": false
  },
  {
    "basePresetId": "post_apocalyptic",
    "id": "alien",
    "name": "Alien Occupation",
    "hasProgressionOverride": false,
    "hasFactionRankOverride": false
  },
  {
    "basePresetId": "post_apocalyptic",
    "id": "nuclear_wasteland",
    "name": "Nuclear Fallout",
    "hasProgressionOverride": false,
    "hasFactionRankOverride": false
  },
  {
    "basePresetId": "post_apocalyptic",
    "id": "eco_collapse",
    "name": "Ecological Collapse",
    "hasProgressionOverride": false,
    "hasFactionRankOverride": false
  },
  {
    "basePresetId": "post_apocalyptic",
    "id": "cryo_revival",
    "name": "Cryo Sleeper Revival",
    "hasProgressionOverride": false,
    "hasFactionRankOverride": false
  },
  {
    "basePresetId": "post_apocalyptic",
    "id": "resource_wars",
    "name": "Resource Wars",
    "hasProgressionOverride": false,
    "hasFactionRankOverride": false
  },
  {
    "basePresetId": "isekai",
    "id": "summoned",
    "name": "Summoned Hero",
    "hasProgressionOverride": false,
    "hasFactionRankOverride": false
  },
  {
    "basePresetId": "isekai",
    "id": "slowlife",
    "name": "Slow-Life Reincarnation",
    "hasProgressionOverride": false,
    "hasFactionRankOverride": false
  },
  {
    "basePresetId": "isekai",
    "id": "villain_reincarnation",
    "name": "Villainess Reincarnation",
    "hasProgressionOverride": false,
    "hasFactionRankOverride": false
  },
  {
    "basePresetId": "isekai",
    "id": "demon_lord",
    "name": "Demon Lord Reincarnation",
    "hasProgressionOverride": false,
    "hasFactionRankOverride": false
  },
  {
    "basePresetId": "isekai",
    "id": "beast_tamer",
    "name": "Beast Tamer",
    "hasProgressionOverride": false,
    "hasFactionRankOverride": false
  },
  {
    "basePresetId": "isekai",
    "id": "crafting_focused",
    "name": "Master Crafter",
    "hasProgressionOverride": false,
    "hasFactionRankOverride": false
  },
  {
    "basePresetId": "isekai",
    "id": "merchant_reincarnation",
    "name": "Merchant Reincarnation",
    "hasProgressionOverride": false,
    "hasFactionRankOverride": false
  },
  {
    "basePresetId": "isekai",
    "id": "dungeon_diver",
    "name": "Dungeon Diver",
    "hasProgressionOverride": false,
    "hasFactionRankOverride": false
  },
  {
    "basePresetId": "isekai",
    "id": "academy_student",
    "name": "Academy Student",
    "hasProgressionOverride": false,
    "hasFactionRankOverride": false
  },
  {
    "basePresetId": "isekai",
    "id": "frontier_settler",
    "name": "Frontier Settler",
    "hasProgressionOverride": false,
    "hasFactionRankOverride": false
  },
  {
    "basePresetId": "isekai",
    "id": "divine_chosen",
    "name": "Divine Chosen",
    "hasProgressionOverride": false,
    "hasFactionRankOverride": false
  },
  {
    "basePresetId": "cultivation",
    "id": "demonic_path",
    "name": "Demonic Path",
    "hasProgressionOverride": false,
    "hasFactionRankOverride": false
  },
  {
    "basePresetId": "cultivation",
    "id": "hidden_realm",
    "name": "Hidden Realm Expedition",
    "hasProgressionOverride": false,
    "hasFactionRankOverride": false
  },
  {
    "basePresetId": "cultivation",
    "id": "qi_deviation",
    "name": "Qi Deviation Survivor",
    "hasProgressionOverride": false,
    "hasFactionRankOverride": false
  },
  {
    "basePresetId": "cultivation",
    "id": "tribulation_breakthrough",
    "name": "Tribulation-Bound",
    "hasProgressionOverride": false,
    "hasFactionRankOverride": false
  },
  {
    "basePresetId": "cultivation",
    "id": "modern_cultivation",
    "name": "Modern Cultivation",
    "hasProgressionOverride": false,
    "hasFactionRankOverride": false
  },
  {
    "basePresetId": "cultivation",
    "id": "sect_war",
    "name": "Sect War",
    "hasProgressionOverride": false,
    "hasFactionRankOverride": false
  },
  {
    "basePresetId": "cultivation",
    "id": "alchemy_focused",
    "name": "Alchemy Adept",
    "hasProgressionOverride": false,
    "hasFactionRankOverride": false
  },
  {
    "basePresetId": "cultivation",
    "id": "beast_taming",
    "name": "Beast Tamer Cultivator",
    "hasProgressionOverride": false,
    "hasFactionRankOverride": false
  },
  {
    "basePresetId": "cultivation",
    "id": "array_formation",
    "name": "Array Master",
    "hasProgressionOverride": false,
    "hasFactionRankOverride": false
  },
  {
    "basePresetId": "cultivation",
    "id": "sword_immortal",
    "name": "Sword Immortal",
    "hasProgressionOverride": false,
    "hasFactionRankOverride": false
  },
  {
    "basePresetId": "wuxia",
    "id": "beggar_gang",
    "name": "Beggar Gang Disciple",
    "hasProgressionOverride": false,
    "hasFactionRankOverride": false
  },
  {
    "basePresetId": "wuxia",
    "id": "oath_blade",
    "name": "Blade of Oaths",
    "hasProgressionOverride": false,
    "hasFactionRankOverride": false
  },
  {
    "basePresetId": "wuxia",
    "id": "mountain_hermit",
    "name": "Mountain Hermit",
    "hasProgressionOverride": false,
    "hasFactionRankOverride": false
  },
  {
    "basePresetId": "wuxia",
    "id": "twin_blades",
    "name": "Twin Blades",
    "hasProgressionOverride": false,
    "hasFactionRankOverride": false
  },
  {
    "basePresetId": "wuxia",
    "id": "jianghu_dispatch",
    "name": "Jianghu Dispatch",
    "hasProgressionOverride": false,
    "hasFactionRankOverride": false
  },
  {
    "basePresetId": "urban_fantasy",
    "id": "night_court",
    "name": "Night Court Emissary",
    "hasProgressionOverride": false,
    "hasFactionRankOverride": false
  },
  {
    "basePresetId": "urban_fantasy",
    "id": "veil_hunter",
    "name": "Veil Hunter",
    "hasProgressionOverride": false,
    "hasFactionRankOverride": false
  },
  {
    "basePresetId": "urban_fantasy",
    "id": "street_mage",
    "name": "Street Mage",
    "hasProgressionOverride": false,
    "hasFactionRankOverride": false
  },
  {
    "basePresetId": "urban_fantasy",
    "id": "covens_war",
    "name": "Coven War",
    "hasProgressionOverride": false,
    "hasFactionRankOverride": false
  },
  {
    "basePresetId": "urban_fantasy",
    "id": "midnight_detective",
    "name": "Midnight Detective",
    "hasProgressionOverride": false,
    "hasFactionRankOverride": false
  },
  {
    "basePresetId": "urban_fantasy",
    "id": "veil_horror",
    "name": "Veil Horror",
    "hasProgressionOverride": false,
    "hasFactionRankOverride": false
  },
  {
    "basePresetId": "urban_fantasy",
    "id": "cold_case_detective",
    "name": "Cold Case Detective",
    "hasProgressionOverride": false,
    "hasFactionRankOverride": false
  },
  {
    "basePresetId": "urban_fantasy",
    "id": "veil_exorcist",
    "name": "Veil Exorcist",
    "hasProgressionOverride": false,
    "hasFactionRankOverride": false
  },
  {
    "basePresetId": "scifi",
    "id": "corp_agent",
    "name": "Corporate Agent",
    "hasProgressionOverride": false,
    "hasFactionRankOverride": false
  },
  {
    "basePresetId": "scifi",
    "id": "rim_smuggler",
    "name": "Rim Smuggler",
    "hasProgressionOverride": false,
    "hasFactionRankOverride": false
  },
  {
    "basePresetId": "scifi",
    "id": "drift_colonist",
    "name": "Drift Colonist",
    "hasProgressionOverride": false,
    "hasFactionRankOverride": false
  },
  {
    "basePresetId": "scifi",
    "id": "android_witness",
    "name": "Android Witness",
    "hasProgressionOverride": false,
    "hasFactionRankOverride": false
  },
  {
    "basePresetId": "scifi",
    "id": "station_commander",
    "name": "Station Commander",
    "hasProgressionOverride": false,
    "hasFactionRankOverride": false
  },
  {
    "basePresetId": "medieval",
    "id": "hedge_knight",
    "name": "Hedge Knight",
    "hasProgressionOverride": false,
    "hasFactionRankOverride": false
  },
  {
    "basePresetId": "medieval",
    "id": "royal_inquisitor",
    "name": "Royal Inquisitor",
    "hasProgressionOverride": false,
    "hasFactionRankOverride": false
  },
  {
    "basePresetId": "medieval",
    "id": "court_spymaster",
    "name": "Court Spymaster",
    "hasProgressionOverride": false,
    "hasFactionRankOverride": false
  },
  {
    "basePresetId": "medieval",
    "id": "monk_scribe",
    "name": "Monk Scribe",
    "hasProgressionOverride": false,
    "hasFactionRankOverride": false
  },
  {
    "basePresetId": "medieval",
    "id": "wandering_minstrel",
    "name": "Wandering Minstrel",
    "hasProgressionOverride": false,
    "hasFactionRankOverride": false
  },
  {
    "basePresetId": "medieval",
    "id": "blacksmith_guildmaster",
    "name": "Blacksmith Guildmaster",
    "hasProgressionOverride": false,
    "hasFactionRankOverride": false
  },
  {
    "basePresetId": "medieval",
    "id": "forest_outlaw",
    "name": "Forest Outlaw",
    "hasProgressionOverride": false,
    "hasFactionRankOverride": false
  },
  {
    "basePresetId": "medieval",
    "id": "templar_knight",
    "name": "Templar Knight",
    "hasProgressionOverride": false,
    "hasFactionRankOverride": false
  },
  {
    "basePresetId": "medieval",
    "id": "village_healer",
    "name": "Village Healer",
    "hasProgressionOverride": false,
    "hasFactionRankOverride": false
  },
  {
    "basePresetId": "medieval",
    "id": "merchant_prince",
    "name": "Merchant Prince",
    "hasProgressionOverride": false,
    "hasFactionRankOverride": false
  },
  {
    "basePresetId": "medieval",
    "id": "grave_robber",
    "name": "Grave Robber",
    "hasProgressionOverride": false,
    "hasFactionRankOverride": false
  },
  {
    "basePresetId": "medieval",
    "id": "high_fantasy",
    "name": "High Fantasy Realm",
    "hasProgressionOverride": false,
    "hasFactionRankOverride": false
  },
  {
    "basePresetId": "grimdark",
    "id": "trench_conscript",
    "name": "Trench Conscript",
    "hasProgressionOverride": false,
    "hasFactionRankOverride": false
  },
  {
    "basePresetId": "grimdark",
    "id": "relic_inquisitor",
    "name": "Relic Inquisitor",
    "hasProgressionOverride": false,
    "hasFactionRankOverride": false
  },
  {
    "basePresetId": "grimdark",
    "id": "ash_reaver",
    "name": "Ash Reaver",
    "hasProgressionOverride": false,
    "hasFactionRankOverride": false
  },
  {
    "basePresetId": "grimdark",
    "id": "iron_inquisitor",
    "name": "Iron Inquisitor",
    "hasProgressionOverride": false,
    "hasFactionRankOverride": false
  },
  {
    "basePresetId": "grimdark",
    "id": "plague_doctor",
    "name": "Plague Doctor",
    "hasProgressionOverride": false,
    "hasFactionRankOverride": false
  },
  {
    "basePresetId": "system_gates",
    "id": "shadow_sovereign",
    "name": "Shadow Sovereign",
    "hasProgressionOverride": false,
    "hasFactionRankOverride": false
  },
  {
    "basePresetId": "system_gates",
    "id": "double_gate",
    "name": "Double Gate",
    "hasProgressionOverride": false,
    "hasFactionRankOverride": false
  },
  {
    "basePresetId": "system_gates",
    "id": "hunters_academy",
    "name": "Hunters Academy",
    "hasProgressionOverride": false,
    "hasFactionRankOverride": false
  },
  {
    "basePresetId": "system_gates",
    "id": "guild_war",
    "name": "Guild War",
    "hasProgressionOverride": false,
    "hasFactionRankOverride": false
  },
  {
    "basePresetId": "system_gates",
    "id": "gate_breach",
    "name": "Gate Breach",
    "hasProgressionOverride": false,
    "hasFactionRankOverride": false
  },
  {
    "basePresetId": "system_gates",
    "id": "apex_entity",
    "name": "Apex Entity",
    "hasProgressionOverride": false,
    "hasFactionRankOverride": false
  },
  {
    "basePresetId": "tower_trials",
    "id": "irregular",
    "name": "Tower Irregular",
    "hasProgressionOverride": false,
    "hasFactionRankOverride": false
  },
  {
    "basePresetId": "tower_trials",
    "id": "sponsor_backed",
    "name": "Sponsor-Backed Climber",
    "hasProgressionOverride": false,
    "hasFactionRankOverride": false
  },
  {
    "basePresetId": "tower_trials",
    "id": "floor_guardian",
    "name": "Floor Guardian",
    "hasProgressionOverride": false,
    "hasFactionRankOverride": false
  },
  {
    "basePresetId": "tower_trials",
    "id": "team_synergy",
    "name": "Team Synergy",
    "hasProgressionOverride": false,
    "hasFactionRankOverride": false
  },
  {
    "basePresetId": "tower_trials",
    "id": "patron_favored",
    "name": "Patron-Favored",
    "hasProgressionOverride": false,
    "hasFactionRankOverride": false
  },
  {
    "basePresetId": "seafaring",
    "id": "pirate_code",
    "name": "Pirate Code",
    "hasProgressionOverride": false,
    "hasFactionRankOverride": false
  },
  {
    "basePresetId": "seafaring",
    "id": "deep_diver",
    "name": "Deep Diver",
    "hasProgressionOverride": false,
    "hasFactionRankOverride": false
  },
  {
    "basePresetId": "seafaring",
    "id": "whaling_voyage",
    "name": "Whaling Voyage",
    "hasProgressionOverride": false,
    "hasFactionRankOverride": false
  },
  {
    "basePresetId": "seafaring",
    "id": "navy_privateer",
    "name": "Navy Privateer",
    "hasProgressionOverride": false,
    "hasFactionRankOverride": false
  },
  {
    "basePresetId": "seafaring",
    "id": "sea_witch",
    "name": "Sea Witch",
    "hasProgressionOverride": false,
    "hasFactionRankOverride": false
  },
  {
    "basePresetId": "time_timelines",
    "id": "time_drift",
    "name": "Time Drifter",
    "hasProgressionOverride": false,
    "hasFactionRankOverride": false
  },
  {
    "basePresetId": "time_timelines",
    "id": "paradox_self",
    "name": "Paradox Self",
    "hasProgressionOverride": false,
    "hasFactionRankOverride": false
  },
  {
    "basePresetId": "time_timelines",
    "id": "loop_breaker",
    "name": "Loop Breaker",
    "hasProgressionOverride": false,
    "hasFactionRankOverride": false
  },
  {
    "basePresetId": "time_timelines",
    "id": "timeline_split",
    "name": "Timeline Split",
    "hasProgressionOverride": false,
    "hasFactionRankOverride": false
  },
  {
    "basePresetId": "shounen",
    "id": "rising_star",
    "name": "Rising Star",
    "hasProgressionOverride": false,
    "hasFactionRankOverride": false
  },
  {
    "basePresetId": "shounen",
    "id": "club_rival",
    "name": "Club Rival",
    "hasProgressionOverride": false,
    "hasFactionRankOverride": false
  },
  {
    "basePresetId": "shounen",
    "id": "power_of_friendship",
    "name": "Power of Friendship",
    "hasProgressionOverride": false,
    "hasFactionRankOverride": false
  },
  {
    "basePresetId": "shounen",
    "id": "academy_tournament",
    "name": "Academy Tournament",
    "hasProgressionOverride": false,
    "hasFactionRankOverride": false
  },
  {
    "basePresetId": "shounen",
    "id": "awakening_prodigy",
    "name": "Awakening Prodigy",
    "hasProgressionOverride": false,
    "hasFactionRankOverride": false
  },
  {
    "basePresetId": "shounen",
    "id": "vmmorpg",
    "name": "VMMO Player",
    "hasProgressionOverride": false,
    "hasFactionRankOverride": false
  }
];
const UWE_LEGACY_TECHNIQUE_POOLS = {
  "post_apocalyptic": {
    "zombie": [
      "Bash",
      "Quiet Takedown"
    ],
    "alien": [
      "Sabotage",
      "Signal Jam"
    ],
    "nuclear_wasteland": [
      "Rad Flush",
      "Jury-Rig Repair"
    ],
    "eco_collapse": [
      "Seed Cache",
      "Storm Shelter"
    ],
    "cryo_revival": [
      "Pod Repair",
      "Power Cell Swap"
    ],
    "resource_wars": [
      "Convoy Guard",
      "Well Repair"
    ]
  },
  "isekai": {
    "summoned": [
      "Basic Slash",
      "Minor Cantrip"
    ],
    "slowlife": [
      "Mend",
      "Tend Crops"
    ],
    "villain_reincarnation": [
      "Tea Poisoning",
      "Social Maneuver"
    ],
    "demon_lord": [
      "Dark Wave",
      "Castle Ward"
    ],
    "beast_tamer": [
      "Beast Call",
      "Pack Command"
    ],
    "crafting_focused": [
      "Temper Steel",
      "Imbue Enchant"
    ],
    "merchant_reincarnation": [
      "Appraise Goods",
      "Caravan Guard Coordination"
    ],
    "dungeon_diver": [
      "Trap Sense",
      "Core Strike"
    ],
    "academy_student": [
      "Mana Bolt",
      "Barrier Cantrip"
    ],
    "frontier_settler": [
      "Crop Tend",
      "Wall Raise"
    ],
    "divine_chosen": [
      "Divine Light",
      "Blessed Strike"
    ]
  },
  "cultivation": {
    "demonic_path": [
      "Soul-Siphon Palm",
      "Asura Blood Art"
    ],
    "hidden_realm": [
      "Realm Step",
      "Ancient Script Reading"
    ],
    "qi_deviation": [
      "Deviation Surge",
      "Meridian Stabilize"
    ],
    "tribulation_breakthrough": [
      "Tribulation Call",
      "Heaven-Splitting Strike"
    ],
    "modern_cultivation": [
      "City Strike",
      "Concealed Palm"
    ],
    "sect_war": [
      "Formation Strike",
      "Banner Call"
    ],
    "alchemy_focused": [
      "Fire Control",
      "Elixir Brew"
    ],
    "beast_taming": [
      "Beast Call",
      "Pack Command"
    ],
    "array_formation": [
      "Seal Array",
      "Formation Eye"
    ],
    "sword_immortal": [
      "Sword Draw",
      "Flying Blade"
    ]
  },
  "wuxia": {
    "beggar_gang": [
      "Dog-Beat Staff Strike",
      "Beggar Smoke Throw"
    ],
    "oath_blade": [
      "Oath Edge Strike",
      "Vow-Bound Riposte"
    ],
    "mountain_hermit": [
      "Cave Fist",
      "Summit Step"
    ],
    "twin_blades": [
      "Cross Slash",
      "Mirror Riposte"
    ],
    "jianghu_dispatch": [
      "Lightfoot Step",
      "Hidden Message"
    ]
  },
  "urban_fantasy": {
    "night_court": [
      "Sigil Ward Snap",
      "Shadow-Step Alley Dash"
    ],
    "veil_hunter": [
      "Spirit Whisper",
      "Emergency Banish"
    ],
    "street_mage": [
      "Luck Charm",
      "Quick Curse"
    ],
    "covens_war": [
      "War Hex",
      "Coven Shield"
    ],
    "midnight_detective": [
      "Veil Sight",
      "Curse Trace"
    ],
    "veil_horror": [
      "Ward Snap",
      "Silver Strike"
    ],
    "cold_case_detective": [
      "Veil Sight",
      "Curse Trace"
    ],
    "veil_exorcist": [
      "Salt Circle",
      "True Name Chant"
    ]
  },
  "scifi": {
    "corp_agent": [
      "Synapse Reflex Burst",
      "ICE Breach & Spoof"
    ],
    "rim_smuggler": [
      "Gyro-Stabilized Shot",
      "Mag-Grapple & Dash"
    ],
    "drift_colonist": [
      "Push-Off Strike",
      "Seal Patch"
    ],
    "android_witness": [
      "Data Recall",
      "System Override"
    ],
    "station_commander": [
      "Airlock Lockdown",
      "Resource Ration"
    ]
  },
  "medieval": {
    "hedge_knight": [
      "Shield Wall & Thrust",
      "Mounted Lance Charge"
    ],
    "royal_inquisitor": [
      "Executioner Cleave",
      "Parley & Fealty"
    ],
    "court_spymaster": [
      "Hidden Blade Draw",
      "Intercept & Forge Letter"
    ],
    "monk_scribe": [
      "Gold-Leaf Illumination",
      "Archive Search & Citation"
    ],
    "wandering_minstrel": [
      "Lullaby Crowd Calm",
      "Satirical Verse Sting"
    ],
    "blacksmith_guildmaster": [
      "Pattern-Welded Edge",
      "Hot Rivet & Clench"
    ],
    "forest_outlaw": [
      "Longbow Volley Shot",
      "Forest Ambush & Vanish"
    ],
    "templar_knight": [
      "Crusader Lance Charge",
      "Order Prayer Ward"
    ],
    "village_healer": [
      "Poultice Fever Draw",
      "Honey & Wound Bind"
    ],
    "merchant_prince": [
      "Bulk Bargain Haggle",
      "Convoy Pace & Toll Route"
    ],
    "grave_robber": [
      "Silent Lid Pry",
      "Quick Barrow Exit"
    ],
    "high_fantasy": [
      "Elven Arrow Volley",
      "Dwarven Forge Blow"
    ]
  },
  "grimdark": {
    "trench_conscript": [
      "Trench Grapple & Strike",
      "Ash-Ward Prayer"
    ],
    "relic_inquisitor": [
      "Cursed Edge Surge",
      "Last-Stand Grit"
    ],
    "ash_reaver": [
      "Ash-Step Dash",
      "Relic Seal Crack"
    ],
    "iron_inquisitor": [
      "Seal-Breaker Strike",
      "Ward-Shatter Smash"
    ],
    "plague_doctor": [
      "Poultice Fever Draw",
      "Lance & Drain"
    ]
  },
  "system_gates": {
    "shadow_sovereign": [
      "Shadow Bind",
      "Army March"
    ],
    "double_gate": [
      "Gate Seal Break",
      "Boss Rush Strike"
    ],
    "hunters_academy": [
      "Mana Strike",
      "Gate Seal"
    ],
    "guild_war": [
      "Guild Strike",
      "Territory Hold"
    ],
    "gate_breach": [
      "Breach Seal",
      "Crowd Control"
    ],
    "apex_entity": [
      "Apex Strike",
      "Entity Step"
    ]
  },
  "tower_trials": {
    "irregular": [
      "Floor Breaker",
      "Guardian Pierce"
    ],
    "sponsor_backed": [
      "Sponsor Boon Call",
      "Debt Settlement"
    ],
    "floor_guardian": [
      "Floor Slam",
      "Guardian Ward"
    ],
    "team_synergy": [
      "Resonance Strike",
      "Party Barrier"
    ],
    "patron_favored": [
      "Patron Boon",
      "Ascendant Step"
    ]
  },
  "seafaring": {
    "pirate_code": [
      "Boarding Leap",
      "Broadside Volley"
    ],
    "deep_diver": [
      "Air Hose Cut",
      "Heavy Lift"
    ],
    "whaling_voyage": [
      "Harpoon Throw",
      "Blubber Strip"
    ],
    "navy_privateer": [
      "Rake Fire",
      "Boarding Action"
    ],
    "sea_witch": [
      "Wind Knot Tie",
      "Tide Bargain"
    ]
  },
  "time_timelines": {
    "time_drift": [
      "Moment Rewind",
      "Echo Step"
    ],
    "paradox_self": [
      "Self Echo Strike",
      "Timeline Overlap"
    ],
    "loop_breaker": [
      "Reset Memory",
      "Loop Break"
    ],
    "timeline_split": [
      "Branch Step",
      "Echo Influence"
    ]
  },
  "shounen": {
    "rising_star": [
      "Basic Strike",
      "Focus Training"
    ],
    "club_rival": [
      "Club Recruitment",
      "Festival Prep"
    ],
    "power_of_friendship": [
      "Friendship Strike",
      "Group Guard"
    ],
    "academy_tournament": [
      "Finisher Move",
      "Crowd Roar"
    ],
    "awakening_prodigy": [
      "Awakened Strike",
      "Power Surge"
    ],
    "vmmorpg": [
      "Auto-Attack Chain",
      "Ultimate Ability",
      "Crowd Control",
      "Heal Over Time"
    ]
  }
};
