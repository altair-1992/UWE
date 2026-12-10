// Phase E legacy character-library migration ledger.
// This is non-destructive metadata: old preset/variant pools remain intact until migrations are parity-tested.
const UWE_LEGACY_PROFESSION_MIGRATION = {
  "Wayfarer": {
    "label": "Wayfarer",
    "sources": [
      {
        "type": "preset",
        "id": "blank"
      }
    ],
    "disposition": "keep_specialization",
    "destination": "profession_specialization",
    "canonicalId": "explorer",
    "specialization": "Wayfarer"
  },
  "Mercenary": {
    "label": "Mercenary",
    "sources": [
      {
        "type": "preset",
        "id": "blank"
      }
    ],
    "disposition": "merge",
    "destination": "canonical_profession",
    "canonicalId": "mercenary"
  },
  "Scholar": {
    "label": "Scholar",
    "sources": [
      {
        "type": "preset",
        "id": "blank"
      }
    ],
    "disposition": "merge",
    "destination": "canonical_profession",
    "canonicalId": "scholar"
  },
  "Artisan": {
    "label": "Artisan",
    "sources": [
      {
        "type": "preset",
        "id": "blank"
      }
    ],
    "disposition": "merge",
    "destination": "canonical_profession",
    "canonicalId": "artisan"
  },
  "Broker": {
    "label": "Broker",
    "sources": [
      {
        "type": "preset",
        "id": "blank"
      }
    ],
    "disposition": "merge",
    "destination": "canonical_profession",
    "canonicalId": "merchant"
  },
  "Scout": {
    "label": "Scout",
    "sources": [
      {
        "type": "preset",
        "id": "blank"
      },
      {
        "type": "preset",
        "id": "tower_trials"
      }
    ],
    "disposition": "merge",
    "destination": "canonical_profession",
    "canonicalId": "scout"
  },
  "Outer Sect Disciple": {
    "label": "Outer Sect Disciple",
    "sources": [
      {
        "type": "preset",
        "id": "cultivation"
      }
    ],
    "disposition": "reclassify",
    "destination": "affiliation_status",
    "canonicalId": ""
  },
  "Alchemy Apprentice": {
    "label": "Alchemy Apprentice",
    "sources": [
      {
        "type": "preset",
        "id": "cultivation"
      }
    ],
    "disposition": "keep_specialization",
    "destination": "profession_specialization",
    "canonicalId": "alchemist",
    "specialization": "Alchemy Apprentice"
  },
  "Talisman & Array Craftsman": {
    "label": "Talisman & Array Craftsman",
    "sources": [
      {
        "type": "preset",
        "id": "cultivation"
      }
    ],
    "disposition": "keep_specialization",
    "destination": "profession_specialization",
    "canonicalId": "artisan",
    "specialization": "Talisman & Array Craftsman"
  },
  "Spirit Beast Tamer": {
    "label": "Spirit Beast Tamer",
    "sources": [
      {
        "type": "preset",
        "id": "cultivation"
      }
    ],
    "disposition": "merge",
    "destination": "canonical_profession",
    "canonicalId": "beast_tamer"
  },
  "Rogue Pill Seeker": {
    "label": "Rogue Pill Seeker",
    "sources": [
      {
        "type": "preset",
        "id": "cultivation"
      }
    ],
    "disposition": "keep_specialization",
    "destination": "profession_specialization",
    "canonicalId": "alchemist",
    "specialization": "Rogue Pill Seeker"
  },
  "Wandering Swordsman": {
    "label": "Wandering Swordsman",
    "sources": [
      {
        "type": "preset",
        "id": "wuxia"
      }
    ],
    "disposition": "keep_specialization",
    "destination": "profession_specialization",
    "canonicalId": "martial_artist",
    "specialization": "Wandering Swordsman"
  },
  "Innkeeper & Blade": {
    "label": "Innkeeper & Blade",
    "sources": [
      {
        "type": "preset",
        "id": "wuxia"
      }
    ],
    "disposition": "keep_specialization",
    "destination": "profession_specialization",
    "canonicalId": "innkeeper",
    "specialization": "Innkeeper & Blade"
  },
  "Herbalist": {
    "label": "Herbalist",
    "sources": [
      {
        "type": "preset",
        "id": "wuxia"
      },
      {
        "type": "variant",
        "id": "isekai",
        "variantId": "slowlife",
        "variantName": "Slow-Life Reincarnation"
      }
    ],
    "disposition": "merge",
    "destination": "canonical_profession",
    "canonicalId": "herbalist"
  },
  "Courier of Oaths": {
    "label": "Courier of Oaths",
    "sources": [
      {
        "type": "preset",
        "id": "wuxia"
      }
    ],
    "disposition": "keep_specialization",
    "destination": "profession_specialization",
    "canonicalId": "courier",
    "specialization": "Courier of Oaths"
  },
  "Scholar of Blades": {
    "label": "Scholar of Blades",
    "sources": [
      {
        "type": "preset",
        "id": "wuxia"
      }
    ],
    "disposition": "keep_specialization",
    "destination": "profession_specialization",
    "canonicalId": "scholar",
    "specialization": "Scholar of Blades"
  },
  "Frontier Baron Heir": {
    "label": "Frontier Baron Heir",
    "sources": [
      {
        "type": "preset",
        "id": "isekai"
      }
    ],
    "disposition": "reclassify",
    "destination": "social_position",
    "canonicalId": ""
  },
  "Academy Scholar": {
    "label": "Academy Scholar",
    "sources": [
      {
        "type": "preset",
        "id": "isekai"
      }
    ],
    "disposition": "merge",
    "destination": "canonical_profession",
    "canonicalId": "scholar"
  },
  "Magitek & Relic Tinker": {
    "label": "Magitek & Relic Tinker",
    "sources": [
      {
        "type": "preset",
        "id": "isekai"
      }
    ],
    "disposition": "keep_specialization",
    "destination": "profession_specialization",
    "canonicalId": "engineer",
    "specialization": "Magitek & Relic Tinker"
  },
  "Court Diplomat": {
    "label": "Court Diplomat",
    "sources": [
      {
        "type": "preset",
        "id": "isekai"
      }
    ],
    "disposition": "keep_specialization",
    "destination": "profession_specialization",
    "canonicalId": "diplomatic_envoy",
    "specialization": "Court Diplomat"
  },
  "Adventurer": {
    "label": "Adventurer",
    "sources": [
      {
        "type": "preset",
        "id": "isekai"
      },
      {
        "type": "variant",
        "id": "isekai",
        "variantId": "summoned",
        "variantName": "Summoned Hero"
      }
    ],
    "disposition": "merge",
    "destination": "canonical_profession",
    "canonicalId": "adventurer"
  },
  "Squire / Man-at-Arms": {
    "label": "Squire / Man-at-Arms",
    "sources": [
      {
        "type": "preset",
        "id": "medieval"
      }
    ],
    "disposition": "keep_specialization",
    "destination": "profession_specialization",
    "canonicalId": "knight",
    "specialization": "Squire / Man-at-Arms"
  },
  "Hedge Knight": {
    "label": "Hedge Knight",
    "sources": [
      {
        "type": "preset",
        "id": "medieval"
      },
      {
        "type": "variant",
        "id": "medieval",
        "variantId": "hedge_knight",
        "variantName": "Hedge Knight"
      }
    ],
    "disposition": "keep_specialization",
    "destination": "profession_specialization",
    "canonicalId": "knight",
    "specialization": "Hedge Knight"
  },
  "Guild Merchant": {
    "label": "Guild Merchant",
    "sources": [
      {
        "type": "preset",
        "id": "medieval"
      }
    ],
    "disposition": "merge",
    "destination": "canonical_profession",
    "canonicalId": "merchant"
  },
  "Siege & Smith Artisan": {
    "label": "Siege & Smith Artisan",
    "sources": [
      {
        "type": "preset",
        "id": "medieval"
      },
      {
        "type": "variant",
        "id": "medieval",
        "variantId": "hedge_knight",
        "variantName": "Hedge Knight"
      }
    ],
    "disposition": "keep_specialization",
    "destination": "profession_specialization",
    "canonicalId": "blacksmith",
    "specialization": "Siege & Smith Artisan"
  },
  "Bailiff / Scout": {
    "label": "Bailiff / Scout",
    "sources": [
      {
        "type": "preset",
        "id": "medieval"
      },
      {
        "type": "variant",
        "id": "medieval",
        "variantId": "royal_inquisitor",
        "variantName": "Royal Inquisitor"
      }
    ],
    "disposition": "keep_specialization",
    "destination": "profession_specialization",
    "canonicalId": "scout",
    "specialization": "Bailiff / Scout"
  },
  "Wasteland Scavenger": {
    "label": "Wasteland Scavenger",
    "sources": [
      {
        "type": "preset",
        "id": "post_apocalyptic"
      }
    ],
    "disposition": "merge",
    "destination": "canonical_profession",
    "canonicalId": "scavenger"
  },
  "Convoy Mechanic": {
    "label": "Convoy Mechanic",
    "sources": [
      {
        "type": "preset",
        "id": "post_apocalyptic"
      }
    ],
    "disposition": "merge",
    "destination": "canonical_profession",
    "canonicalId": "mechanic"
  },
  "Ruin Diver": {
    "label": "Ruin Diver",
    "sources": [
      {
        "type": "preset",
        "id": "post_apocalyptic"
      }
    ],
    "disposition": "keep_specialization",
    "destination": "profession_specialization",
    "canonicalId": "explorer",
    "specialization": "Ruin Diver"
  },
  "Field Medic": {
    "label": "Field Medic",
    "sources": [
      {
        "type": "preset",
        "id": "post_apocalyptic"
      }
    ],
    "disposition": "merge",
    "destination": "canonical_profession",
    "canonicalId": "healer"
  },
  "Outpost Quartermaster": {
    "label": "Outpost Quartermaster",
    "sources": [
      {
        "type": "preset",
        "id": "post_apocalyptic"
      }
    ],
    "disposition": "keep_specialization",
    "destination": "profession_specialization",
    "canonicalId": "quartermaster",
    "specialization": "Outpost Quartermaster"
  },
  "Trench Conscript": {
    "label": "Trench Conscript",
    "sources": [
      {
        "type": "preset",
        "id": "grimdark"
      },
      {
        "type": "variant",
        "id": "grimdark",
        "variantId": "trench_conscript",
        "variantName": "Trench Conscript"
      }
    ],
    "disposition": "reclassify",
    "destination": "rank_status",
    "canonicalId": ""
  },
  "Flag-Bearer": {
    "label": "Flag-Bearer",
    "sources": [
      {
        "type": "preset",
        "id": "grimdark"
      }
    ],
    "disposition": "keep_specialization",
    "destination": "profession_specialization",
    "canonicalId": "soldier",
    "specialization": "Flag-Bearer"
  },
  "Relic Inquisitor": {
    "label": "Relic Inquisitor",
    "sources": [
      {
        "type": "preset",
        "id": "grimdark"
      },
      {
        "type": "variant",
        "id": "medieval",
        "variantId": "royal_inquisitor",
        "variantName": "Royal Inquisitor"
      },
      {
        "type": "variant",
        "id": "grimdark",
        "variantId": "relic_inquisitor",
        "variantName": "Relic Inquisitor"
      }
    ],
    "disposition": "merge",
    "destination": "canonical_profession",
    "canonicalId": "inquisitor"
  },
  "Mercenary Cutthroat": {
    "label": "Mercenary Cutthroat",
    "sources": [
      {
        "type": "preset",
        "id": "grimdark"
      },
      {
        "type": "variant",
        "id": "grimdark",
        "variantId": "trench_conscript",
        "variantName": "Trench Conscript"
      }
    ],
    "disposition": "keep_specialization",
    "destination": "profession_specialization",
    "canonicalId": "mercenary",
    "specialization": "Mercenary Cutthroat"
  },
  "Ash-Healer": {
    "label": "Ash-Healer",
    "sources": [
      {
        "type": "preset",
        "id": "grimdark"
      },
      {
        "type": "variant",
        "id": "grimdark",
        "variantId": "relic_inquisitor",
        "variantName": "Relic Inquisitor"
      }
    ],
    "disposition": "keep_specialization",
    "destination": "profession_specialization",
    "canonicalId": "healer",
    "specialization": "Ash-Healer"
  },
  "Midnight Courier": {
    "label": "Midnight Courier",
    "sources": [
      {
        "type": "preset",
        "id": "urban_fantasy"
      },
      {
        "type": "variant",
        "id": "urban_fantasy",
        "variantId": "night_court",
        "variantName": "Night Court Emissary"
      }
    ],
    "disposition": "keep_specialization",
    "destination": "profession_specialization",
    "canonicalId": "courier",
    "specialization": "Midnight Courier"
  },
  "Ward & Sigil Fixer": {
    "label": "Ward & Sigil Fixer",
    "sources": [
      {
        "type": "preset",
        "id": "urban_fantasy"
      }
    ],
    "disposition": "keep_specialization",
    "destination": "profession_specialization",
    "canonicalId": "technician",
    "specialization": "Ward & Sigil Fixer"
  },
  "Occult Broker": {
    "label": "Occult Broker",
    "sources": [
      {
        "type": "preset",
        "id": "urban_fantasy"
      },
      {
        "type": "variant",
        "id": "urban_fantasy",
        "variantId": "veil_hunter",
        "variantName": "Veil Hunter"
      }
    ],
    "disposition": "keep_specialization",
    "destination": "profession_specialization",
    "canonicalId": "merchant",
    "specialization": "Occult Broker"
  },
  "Night-Court Enforcer": {
    "label": "Night-Court Enforcer",
    "sources": [
      {
        "type": "preset",
        "id": "urban_fantasy"
      },
      {
        "type": "variant",
        "id": "urban_fantasy",
        "variantId": "night_court",
        "variantName": "Night Court Emissary"
      }
    ],
    "disposition": "keep_specialization",
    "destination": "profession_specialization",
    "canonicalId": "guard",
    "specialization": "Night-Court Enforcer"
  },
  "Spirit Medium": {
    "label": "Spirit Medium",
    "sources": [
      {
        "type": "preset",
        "id": "urban_fantasy"
      },
      {
        "type": "variant",
        "id": "urban_fantasy",
        "variantId": "veil_hunter",
        "variantName": "Veil Hunter"
      }
    ],
    "disposition": "keep_specialization",
    "destination": "profession_specialization",
    "canonicalId": "priest",
    "specialization": "Spirit Medium"
  },
  "Frontier Operative": {
    "label": "Frontier Operative",
    "sources": [
      {
        "type": "preset",
        "id": "scifi"
      },
      {
        "type": "variant",
        "id": "scifi",
        "variantId": "corp_agent",
        "variantName": "Corporate Agent"
      }
    ],
    "disposition": "keep_specialization",
    "destination": "profession_specialization",
    "canonicalId": "operative",
    "specialization": "Frontier Operative"
  },
  "Netrunner / Hacker": {
    "label": "Netrunner / Hacker",
    "sources": [
      {
        "type": "preset",
        "id": "scifi"
      }
    ],
    "disposition": "keep_specialization",
    "destination": "profession_specialization",
    "canonicalId": "hacker",
    "specialization": "Netrunner / Hacker"
  },
  "Starship Mechanic": {
    "label": "Starship Mechanic",
    "sources": [
      {
        "type": "preset",
        "id": "scifi"
      },
      {
        "type": "variant",
        "id": "scifi",
        "variantId": "rim_smuggler",
        "variantName": "Rim Smuggler"
      }
    ],
    "disposition": "merge",
    "destination": "canonical_profession",
    "canonicalId": "mechanic"
  },
  "Smuggler / Pilot": {
    "label": "Smuggler / Pilot",
    "sources": [
      {
        "type": "preset",
        "id": "scifi"
      },
      {
        "type": "variant",
        "id": "scifi",
        "variantId": "rim_smuggler",
        "variantName": "Rim Smuggler"
      }
    ],
    "disposition": "keep_specialization",
    "destination": "profession_specialization",
    "canonicalId": "pilot",
    "specialization": "Smuggler / Pilot"
  },
  "Corp Security Contractor": {
    "label": "Corp Security Contractor",
    "sources": [
      {
        "type": "preset",
        "id": "scifi"
      },
      {
        "type": "variant",
        "id": "scifi",
        "variantId": "corp_agent",
        "variantName": "Corporate Agent"
      }
    ],
    "disposition": "keep_specialization",
    "destination": "profession_specialization",
    "canonicalId": "guard",
    "specialization": "Corp Security Contractor"
  },
  "E-Rank Porter": {
    "label": "E-Rank Porter",
    "sources": [
      {
        "type": "preset",
        "id": "system_gates"
      }
    ],
    "disposition": "keep_specialization",
    "destination": "profession_specialization",
    "canonicalId": "porter",
    "specialization": "E-Rank Porter"
  },
  "Raid Vanguard": {
    "label": "Raid Vanguard",
    "sources": [
      {
        "type": "preset",
        "id": "system_gates"
      }
    ],
    "disposition": "reclassify",
    "destination": "party_role",
    "canonicalId": ""
  },
  "Gate Scout": {
    "label": "Gate Scout",
    "sources": [
      {
        "type": "preset",
        "id": "system_gates"
      }
    ],
    "disposition": "keep_specialization",
    "destination": "profession_specialization",
    "canonicalId": "scout",
    "specialization": "Gate Scout"
  },
  "Healer / Medic": {
    "label": "Healer / Medic",
    "sources": [
      {
        "type": "preset",
        "id": "system_gates"
      }
    ],
    "disposition": "merge",
    "destination": "canonical_profession",
    "canonicalId": "healer"
  },
  "Guild Researcher": {
    "label": "Guild Researcher",
    "sources": [
      {
        "type": "preset",
        "id": "system_gates"
      }
    ],
    "disposition": "keep_specialization",
    "destination": "profession_specialization",
    "canonicalId": "scientist",
    "specialization": "Guild Researcher"
  },
  "Vanguard": {
    "label": "Vanguard",
    "sources": [
      {
        "type": "preset",
        "id": "tower_trials"
      },
      {
        "type": "variant",
        "id": "tower_trials",
        "variantId": "team_synergy",
        "variantName": "Team Synergy"
      }
    ],
    "disposition": "reclassify",
    "destination": "party_role",
    "canonicalId": ""
  },
  "Current Shaper": {
    "label": "Current Shaper",
    "sources": [
      {
        "type": "preset",
        "id": "tower_trials"
      },
      {
        "type": "variant",
        "id": "tower_trials",
        "variantId": "team_synergy",
        "variantName": "Team Synergy"
      }
    ],
    "disposition": "reclassify",
    "destination": "narrative_role",
    "canonicalId": ""
  },
  "Lumen Warden": {
    "label": "Lumen Warden",
    "sources": [
      {
        "type": "preset",
        "id": "tower_trials"
      }
    ],
    "disposition": "reclassify",
    "destination": "narrative_role",
    "canonicalId": ""
  },
  "Pike Adept": {
    "label": "Pike Adept",
    "sources": [
      {
        "type": "preset",
        "id": "tower_trials"
      }
    ],
    "disposition": "reclassify",
    "destination": "narrative_role",
    "canonicalId": ""
  },
  "Deckhand": {
    "label": "Deckhand",
    "sources": [
      {
        "type": "preset",
        "id": "seafaring"
      }
    ],
    "disposition": "keep_specialization",
    "destination": "profession_specialization",
    "canonicalId": "sailor",
    "specialization": "Deckhand"
  },
  "Gunner's Mate": {
    "label": "Gunner's Mate",
    "sources": [
      {
        "type": "preset",
        "id": "seafaring"
      }
    ],
    "disposition": "merge",
    "destination": "canonical_profession",
    "canonicalId": "gunner"
  },
  "Navigator's Apprentice": {
    "label": "Navigator's Apprentice",
    "sources": [
      {
        "type": "preset",
        "id": "seafaring"
      }
    ],
    "disposition": "merge",
    "destination": "canonical_profession",
    "canonicalId": "navigator"
  },
  "Ship's Surgeon": {
    "label": "Ship's Surgeon",
    "sources": [
      {
        "type": "preset",
        "id": "seafaring"
      }
    ],
    "disposition": "merge",
    "destination": "canonical_profession",
    "canonicalId": "physician"
  },
  "Smuggler": {
    "label": "Smuggler",
    "sources": [
      {
        "type": "preset",
        "id": "seafaring"
      }
    ],
    "disposition": "merge",
    "destination": "canonical_profession",
    "canonicalId": "criminal"
  },
  "Academy Student": {
    "label": "Academy Student",
    "sources": [
      {
        "type": "preset",
        "id": "time_timelines"
      }
    ],
    "disposition": "reclassify",
    "destination": "education_status",
    "canonicalId": ""
  },
  "Guard Recruit": {
    "label": "Guard Recruit",
    "sources": [
      {
        "type": "preset",
        "id": "time_timelines"
      }
    ],
    "disposition": "reclassify",
    "destination": "rank_status",
    "canonicalId": ""
  },
  "Merchant Apprentice": {
    "label": "Merchant Apprentice",
    "sources": [
      {
        "type": "preset",
        "id": "time_timelines"
      }
    ],
    "disposition": "reclassify",
    "destination": "rank_status",
    "canonicalId": ""
  },
  "Newcomer Adventurer": {
    "label": "Newcomer Adventurer",
    "sources": [
      {
        "type": "preset",
        "id": "time_timelines"
      }
    ],
    "disposition": "reclassify",
    "destination": "rank_status",
    "canonicalId": ""
  },
  "Noble Heir": {
    "label": "Noble Heir",
    "sources": [
      {
        "type": "preset",
        "id": "time_timelines"
      }
    ],
    "disposition": "reclassify",
    "destination": "social_position",
    "canonicalId": ""
  },
  "Student": {
    "label": "Student",
    "sources": [
      {
        "type": "preset",
        "id": "shounen"
      },
      {
        "type": "variant",
        "id": "shounen",
        "variantId": "rising_star",
        "variantName": "Rising Star"
      },
      {
        "type": "variant",
        "id": "shounen",
        "variantId": "power_of_friendship",
        "variantName": "Power of Friendship"
      }
    ],
    "disposition": "reclassify",
    "destination": "education_status",
    "canonicalId": ""
  },
  "Rookie Hunter": {
    "label": "Rookie Hunter",
    "sources": [
      {
        "type": "preset",
        "id": "shounen"
      }
    ],
    "disposition": "reclassify",
    "destination": "rank_status",
    "canonicalId": ""
  },
  "Guild Apprentice": {
    "label": "Guild Apprentice",
    "sources": [
      {
        "type": "preset",
        "id": "shounen"
      }
    ],
    "disposition": "reclassify",
    "destination": "affiliation_status",
    "canonicalId": ""
  },
  "Academy Trainee": {
    "label": "Academy Trainee",
    "sources": [
      {
        "type": "preset",
        "id": "shounen"
      }
    ],
    "disposition": "reclassify",
    "destination": "education_status",
    "canonicalId": ""
  },
  "Junior Adventurer": {
    "label": "Junior Adventurer",
    "sources": [
      {
        "type": "preset",
        "id": "shounen"
      }
    ],
    "disposition": "reclassify",
    "destination": "rank_status",
    "canonicalId": ""
  },
  "Scavenger": {
    "label": "Scavenger",
    "sources": [
      {
        "type": "variant",
        "id": "post_apocalyptic",
        "variantId": "zombie",
        "variantName": "Zombie Outbreak"
      },
      {
        "type": "variant",
        "id": "post_apocalyptic",
        "variantId": "alien",
        "variantName": "Alien Occupation"
      },
      {
        "type": "variant",
        "id": "post_apocalyptic",
        "variantId": "nuclear_wasteland",
        "variantName": "Nuclear Fallout"
      }
    ],
    "disposition": "keep_specialization",
    "destination": "profession_specialization",
    "canonicalId": "scavenger",
    "specialization": "Scavenger"
  },
  "Guard": {
    "label": "Guard",
    "sources": [
      {
        "type": "variant",
        "id": "post_apocalyptic",
        "variantId": "zombie",
        "variantName": "Zombie Outbreak"
      }
    ],
    "disposition": "merge",
    "destination": "canonical_profession",
    "canonicalId": "guard"
  },
  "Resistance": {
    "label": "Resistance",
    "sources": [
      {
        "type": "variant",
        "id": "post_apocalyptic",
        "variantId": "alien",
        "variantName": "Alien Occupation"
      }
    ],
    "disposition": "keep_specialization",
    "destination": "profession_specialization",
    "canonicalId": "soldier",
    "specialization": "Resistance"
  },
  "Mechanic": {
    "label": "Mechanic",
    "sources": [
      {
        "type": "variant",
        "id": "post_apocalyptic",
        "variantId": "nuclear_wasteland",
        "variantName": "Nuclear Fallout"
      }
    ],
    "disposition": "merge",
    "destination": "canonical_profession",
    "canonicalId": "mechanic"
  },
  "Gardener": {
    "label": "Gardener",
    "sources": [
      {
        "type": "variant",
        "id": "post_apocalyptic",
        "variantId": "eco_collapse",
        "variantName": "Ecological Collapse"
      }
    ],
    "disposition": "keep_specialization",
    "destination": "profession_specialization",
    "canonicalId": "farmer",
    "specialization": "Gardener"
  },
  "Ranger": {
    "label": "Ranger",
    "sources": [
      {
        "type": "variant",
        "id": "post_apocalyptic",
        "variantId": "eco_collapse",
        "variantName": "Ecological Collapse"
      }
    ],
    "disposition": "keep_specialization",
    "destination": "profession_specialization",
    "canonicalId": "scout",
    "specialization": "Ranger"
  },
  "Technician": {
    "label": "Technician",
    "sources": [
      {
        "type": "variant",
        "id": "post_apocalyptic",
        "variantId": "cryo_revival",
        "variantName": "Cryo Sleeper Revival"
      }
    ],
    "disposition": "merge",
    "destination": "canonical_profession",
    "canonicalId": "technician"
  },
  "Archivist": {
    "label": "Archivist",
    "sources": [
      {
        "type": "variant",
        "id": "post_apocalyptic",
        "variantId": "cryo_revival",
        "variantName": "Cryo Sleeper Revival"
      }
    ],
    "disposition": "keep_specialization",
    "destination": "profession_specialization",
    "canonicalId": "scholar",
    "specialization": "Archivist"
  },
  "Settler": {
    "label": "Settler",
    "sources": [
      {
        "type": "variant",
        "id": "post_apocalyptic",
        "variantId": "resource_wars",
        "variantName": "Resource Wars"
      },
      {
        "type": "variant",
        "id": "isekai",
        "variantId": "frontier_settler",
        "variantName": "Frontier Settler"
      }
    ],
    "disposition": "keep_specialization",
    "destination": "profession_specialization",
    "canonicalId": "farmer",
    "specialization": "Settler"
  },
  "Lieutenant": {
    "label": "Lieutenant",
    "sources": [
      {
        "type": "variant",
        "id": "post_apocalyptic",
        "variantId": "resource_wars",
        "variantName": "Resource Wars"
      }
    ],
    "disposition": "reclassify",
    "destination": "rank_status",
    "canonicalId": ""
  },
  "Hero": {
    "label": "Hero",
    "sources": [
      {
        "type": "variant",
        "id": "isekai",
        "variantId": "summoned",
        "variantName": "Summoned Hero"
      }
    ],
    "disposition": "reclassify",
    "destination": "narrative_role",
    "canonicalId": ""
  },
  "Farmer": {
    "label": "Farmer",
    "sources": [
      {
        "type": "variant",
        "id": "isekai",
        "variantId": "slowlife",
        "variantName": "Slow-Life Reincarnation"
      }
    ],
    "disposition": "merge",
    "destination": "canonical_profession",
    "canonicalId": "farmer"
  },
  "Noble Heiress": {
    "label": "Noble Heiress",
    "sources": [
      {
        "type": "variant",
        "id": "isekai",
        "variantId": "villain_reincarnation",
        "variantName": "Villainess Reincarnation"
      }
    ],
    "disposition": "reclassify",
    "destination": "social_position",
    "canonicalId": ""
  },
  "Court Lady": {
    "label": "Court Lady",
    "sources": [
      {
        "type": "variant",
        "id": "isekai",
        "variantId": "villain_reincarnation",
        "variantName": "Villainess Reincarnation"
      }
    ],
    "disposition": "reclassify",
    "destination": "social_position",
    "canonicalId": ""
  },
  "Demon Lord": {
    "label": "Demon Lord",
    "sources": [
      {
        "type": "variant",
        "id": "isekai",
        "variantId": "demon_lord",
        "variantName": "Demon Lord Reincarnation"
      }
    ],
    "disposition": "reclassify",
    "destination": "narrative_role",
    "canonicalId": ""
  },
  "General": {
    "label": "General",
    "sources": [
      {
        "type": "variant",
        "id": "isekai",
        "variantId": "demon_lord",
        "variantName": "Demon Lord Reincarnation"
      }
    ],
    "disposition": "keep_specialization",
    "destination": "profession_specialization",
    "canonicalId": "soldier",
    "specialization": "General"
  },
  "Beast Tamer": {
    "label": "Beast Tamer",
    "sources": [
      {
        "type": "variant",
        "id": "isekai",
        "variantId": "beast_tamer",
        "variantName": "Beast Tamer"
      },
      {
        "type": "variant",
        "id": "cultivation",
        "variantId": "beast_taming",
        "variantName": "Beast Tamer Cultivator"
      }
    ],
    "disposition": "keep_specialization",
    "destination": "profession_specialization",
    "canonicalId": "beast_tamer",
    "specialization": "Beast Tamer"
  },
  "Monster Breeder": {
    "label": "Monster Breeder",
    "sources": [
      {
        "type": "variant",
        "id": "isekai",
        "variantId": "beast_tamer",
        "variantName": "Beast Tamer"
      }
    ],
    "disposition": "keep_specialization",
    "destination": "profession_specialization",
    "canonicalId": "beast_tamer",
    "specialization": "Monster Breeder"
  },
  "Blacksmith": {
    "label": "Blacksmith",
    "sources": [
      {
        "type": "variant",
        "id": "isekai",
        "variantId": "crafting_focused",
        "variantName": "Master Crafter"
      }
    ],
    "disposition": "merge",
    "destination": "canonical_profession",
    "canonicalId": "blacksmith"
  },
  "Enchanter": {
    "label": "Enchanter",
    "sources": [
      {
        "type": "variant",
        "id": "isekai",
        "variantId": "crafting_focused",
        "variantName": "Master Crafter"
      }
    ],
    "disposition": "keep_specialization",
    "destination": "profession_specialization",
    "canonicalId": "artisan",
    "specialization": "Enchanter"
  },
  "Merchant": {
    "label": "Merchant",
    "sources": [
      {
        "type": "variant",
        "id": "isekai",
        "variantId": "merchant_reincarnation",
        "variantName": "Merchant Reincarnation"
      }
    ],
    "disposition": "merge",
    "destination": "canonical_profession",
    "canonicalId": "merchant"
  },
  "Caravan Master": {
    "label": "Caravan Master",
    "sources": [
      {
        "type": "variant",
        "id": "isekai",
        "variantId": "merchant_reincarnation",
        "variantName": "Merchant Reincarnation"
      },
      {
        "type": "variant",
        "id": "medieval",
        "variantId": "merchant_prince",
        "variantName": "Merchant Prince"
      }
    ],
    "disposition": "keep_specialization",
    "destination": "profession_specialization",
    "canonicalId": "shipmaster",
    "specialization": "Caravan Master"
  },
  "Dungeon Diver": {
    "label": "Dungeon Diver",
    "sources": [
      {
        "type": "variant",
        "id": "isekai",
        "variantId": "dungeon_diver",
        "variantName": "Dungeon Diver"
      }
    ],
    "disposition": "keep_specialization",
    "destination": "profession_specialization",
    "canonicalId": "freelancer",
    "specialization": "Dungeon Diver"
  },
  "Relic Hunter": {
    "label": "Relic Hunter",
    "sources": [
      {
        "type": "variant",
        "id": "isekai",
        "variantId": "dungeon_diver",
        "variantName": "Dungeon Diver"
      }
    ],
    "disposition": "keep_specialization",
    "destination": "profession_specialization",
    "canonicalId": "explorer",
    "specialization": "Relic Hunter"
  },
  "Student Mage": {
    "label": "Student Mage",
    "sources": [
      {
        "type": "variant",
        "id": "isekai",
        "variantId": "academy_student",
        "variantName": "Academy Student"
      }
    ],
    "disposition": "reclassify",
    "destination": "education_status",
    "canonicalId": ""
  },
  "Research Assistant": {
    "label": "Research Assistant",
    "sources": [
      {
        "type": "variant",
        "id": "isekai",
        "variantId": "academy_student",
        "variantName": "Academy Student"
      }
    ],
    "disposition": "keep_specialization",
    "destination": "profession_specialization",
    "canonicalId": "scientist",
    "specialization": "Research Assistant"
  },
  "Militia": {
    "label": "Militia",
    "sources": [
      {
        "type": "variant",
        "id": "isekai",
        "variantId": "frontier_settler",
        "variantName": "Frontier Settler"
      }
    ],
    "disposition": "keep_specialization",
    "destination": "profession_specialization",
    "canonicalId": "soldier",
    "specialization": "Militia"
  },
  "Oracle": {
    "label": "Oracle",
    "sources": [
      {
        "type": "variant",
        "id": "isekai",
        "variantId": "divine_chosen",
        "variantName": "Divine Chosen"
      }
    ],
    "disposition": "keep_specialization",
    "destination": "profession_specialization",
    "canonicalId": "priest",
    "specialization": "Oracle"
  },
  "Paladin": {
    "label": "Paladin",
    "sources": [
      {
        "type": "variant",
        "id": "isekai",
        "variantId": "divine_chosen",
        "variantName": "Divine Chosen"
      }
    ],
    "disposition": "keep_specialization",
    "destination": "profession_specialization",
    "canonicalId": "knight",
    "specialization": "Paladin"
  },
  "Demonic Cultivator": {
    "label": "Demonic Cultivator",
    "sources": [
      {
        "type": "variant",
        "id": "cultivation",
        "variantId": "demonic_path",
        "variantName": "Demonic Path"
      }
    ],
    "disposition": "keep_specialization",
    "destination": "profession_specialization",
    "canonicalId": "martial_artist",
    "specialization": "Demonic Cultivator"
  },
  "Rogue Demon": {
    "label": "Rogue Demon",
    "sources": [
      {
        "type": "variant",
        "id": "cultivation",
        "variantId": "demonic_path",
        "variantName": "Demonic Path"
      }
    ],
    "disposition": "keep_specialization",
    "destination": "profession_specialization",
    "canonicalId": "martial_artist",
    "specialization": "Rogue Demon"
  },
  "Realm Explorer": {
    "label": "Realm Explorer",
    "sources": [
      {
        "type": "variant",
        "id": "cultivation",
        "variantId": "hidden_realm",
        "variantName": "Hidden Realm Expedition"
      }
    ],
    "disposition": "keep_specialization",
    "destination": "profession_specialization",
    "canonicalId": "explorer",
    "specialization": "Realm Explorer"
  },
  "Inheritance Seeker": {
    "label": "Inheritance Seeker",
    "sources": [
      {
        "type": "variant",
        "id": "cultivation",
        "variantId": "hidden_realm",
        "variantName": "Hidden Realm Expedition"
      }
    ],
    "disposition": "keep_specialization",
    "destination": "profession_specialization",
    "canonicalId": "explorer",
    "specialization": "Inheritance Seeker"
  },
  "Deviate Cultivator": {
    "label": "Deviate Cultivator",
    "sources": [
      {
        "type": "variant",
        "id": "cultivation",
        "variantId": "qi_deviation",
        "variantName": "Qi Deviation Survivor"
      }
    ],
    "disposition": "keep_specialization",
    "destination": "profession_specialization",
    "canonicalId": "martial_artist",
    "specialization": "Deviate Cultivator"
  },
  "Outcast Disciple": {
    "label": "Outcast Disciple",
    "sources": [
      {
        "type": "variant",
        "id": "cultivation",
        "variantId": "qi_deviation",
        "variantName": "Qi Deviation Survivor"
      }
    ],
    "disposition": "reclassify",
    "destination": "affiliation_status",
    "canonicalId": ""
  },
  "Tribulation Seeker": {
    "label": "Tribulation Seeker",
    "sources": [
      {
        "type": "variant",
        "id": "cultivation",
        "variantId": "tribulation_breakthrough",
        "variantName": "Tribulation-Bound"
      }
    ],
    "disposition": "keep_specialization",
    "destination": "profession_specialization",
    "canonicalId": "martial_artist",
    "specialization": "Tribulation Seeker"
  },
  "Sky-Defiant Cultivator": {
    "label": "Sky-Defiant Cultivator",
    "sources": [
      {
        "type": "variant",
        "id": "cultivation",
        "variantId": "tribulation_breakthrough",
        "variantName": "Tribulation-Bound"
      }
    ],
    "disposition": "keep_specialization",
    "destination": "profession_specialization",
    "canonicalId": "martial_artist",
    "specialization": "Sky-Defiant Cultivator"
  },
  "Office Cultivator": {
    "label": "Office Cultivator",
    "sources": [
      {
        "type": "variant",
        "id": "cultivation",
        "variantId": "modern_cultivation",
        "variantName": "Modern Cultivation"
      }
    ],
    "disposition": "keep_specialization",
    "destination": "profession_specialization",
    "canonicalId": "martial_artist",
    "specialization": "Office Cultivator"
  },
  "Urban Hermit": {
    "label": "Urban Hermit",
    "sources": [
      {
        "type": "variant",
        "id": "cultivation",
        "variantId": "modern_cultivation",
        "variantName": "Modern Cultivation"
      }
    ],
    "disposition": "keep_specialization",
    "destination": "profession_specialization",
    "canonicalId": "freelancer",
    "specialization": "Urban Hermit"
  },
  "Sect Soldier": {
    "label": "Sect Soldier",
    "sources": [
      {
        "type": "variant",
        "id": "cultivation",
        "variantId": "sect_war",
        "variantName": "Sect War"
      }
    ],
    "disposition": "keep_specialization",
    "destination": "profession_specialization",
    "canonicalId": "soldier",
    "specialization": "Sect Soldier"
  },
  "War Mercenary": {
    "label": "War Mercenary",
    "sources": [
      {
        "type": "variant",
        "id": "cultivation",
        "variantId": "sect_war",
        "variantName": "Sect War"
      }
    ],
    "disposition": "keep_specialization",
    "destination": "profession_specialization",
    "canonicalId": "mercenary",
    "specialization": "War Mercenary"
  },
  "Alchemist": {
    "label": "Alchemist",
    "sources": [
      {
        "type": "variant",
        "id": "cultivation",
        "variantId": "alchemy_focused",
        "variantName": "Alchemy Adept"
      }
    ],
    "disposition": "merge",
    "destination": "canonical_profession",
    "canonicalId": "alchemist"
  },
  "Pill Master": {
    "label": "Pill Master",
    "sources": [
      {
        "type": "variant",
        "id": "cultivation",
        "variantId": "alchemy_focused",
        "variantName": "Alchemy Adept"
      }
    ],
    "disposition": "keep_specialization",
    "destination": "profession_specialization",
    "canonicalId": "alchemist",
    "specialization": "Pill Master"
  },
  "Spirit Knight": {
    "label": "Spirit Knight",
    "sources": [
      {
        "type": "variant",
        "id": "cultivation",
        "variantId": "beast_taming",
        "variantName": "Beast Tamer Cultivator"
      }
    ],
    "disposition": "keep_specialization",
    "destination": "profession_specialization",
    "canonicalId": "knight",
    "specialization": "Spirit Knight"
  },
  "Array Master": {
    "label": "Array Master",
    "sources": [
      {
        "type": "variant",
        "id": "cultivation",
        "variantId": "array_formation",
        "variantName": "Array Master"
      }
    ],
    "disposition": "keep_specialization",
    "destination": "profession_specialization",
    "canonicalId": "artisan",
    "specialization": "Array Master"
  },
  "Formation Specialist": {
    "label": "Formation Specialist",
    "sources": [
      {
        "type": "variant",
        "id": "cultivation",
        "variantId": "array_formation",
        "variantName": "Array Master"
      }
    ],
    "disposition": "keep_specialization",
    "destination": "profession_specialization",
    "canonicalId": "artisan",
    "specialization": "Formation Specialist"
  },
  "Sword Immortal": {
    "label": "Sword Immortal",
    "sources": [
      {
        "type": "variant",
        "id": "cultivation",
        "variantId": "sword_immortal",
        "variantName": "Sword Immortal"
      }
    ],
    "disposition": "keep_specialization",
    "destination": "profession_specialization",
    "canonicalId": "martial_artist",
    "specialization": "Sword Immortal"
  },
  "Blade Duelist": {
    "label": "Blade Duelist",
    "sources": [
      {
        "type": "variant",
        "id": "cultivation",
        "variantId": "sword_immortal",
        "variantName": "Sword Immortal"
      }
    ],
    "disposition": "keep_specialization",
    "destination": "profession_specialization",
    "canonicalId": "martial_artist",
    "specialization": "Blade Duelist"
  },
  "Beggar Gang Member": {
    "label": "Beggar Gang Member",
    "sources": [
      {
        "type": "variant",
        "id": "wuxia",
        "variantId": "beggar_gang",
        "variantName": "Beggar Gang Disciple"
      }
    ],
    "disposition": "keep_specialization",
    "destination": "profession_specialization",
    "canonicalId": "criminal",
    "specialization": "Beggar Gang Member"
  },
  "Street Informant": {
    "label": "Street Informant",
    "sources": [
      {
        "type": "variant",
        "id": "wuxia",
        "variantId": "beggar_gang",
        "variantName": "Beggar Gang Disciple"
      }
    ],
    "disposition": "keep_specialization",
    "destination": "profession_specialization",
    "canonicalId": "investigator",
    "specialization": "Street Informant"
  },
  "Oath-Bound Swordsman": {
    "label": "Oath-Bound Swordsman",
    "sources": [
      {
        "type": "variant",
        "id": "wuxia",
        "variantId": "oath_blade",
        "variantName": "Blade of Oaths"
      }
    ],
    "disposition": "keep_specialization",
    "destination": "profession_specialization",
    "canonicalId": "martial_artist",
    "specialization": "Oath-Bound Swordsman"
  },
  "Vow Wanderer": {
    "label": "Vow Wanderer",
    "sources": [
      {
        "type": "variant",
        "id": "wuxia",
        "variantId": "oath_blade",
        "variantName": "Blade of Oaths"
      }
    ],
    "disposition": "keep_specialization",
    "destination": "profession_specialization",
    "canonicalId": "freelancer",
    "specialization": "Vow Wanderer"
  },
  "Mountain Hermit": {
    "label": "Mountain Hermit",
    "sources": [
      {
        "type": "variant",
        "id": "wuxia",
        "variantId": "mountain_hermit",
        "variantName": "Mountain Hermit"
      }
    ],
    "disposition": "keep_specialization",
    "destination": "profession_specialization",
    "canonicalId": "freelancer",
    "specialization": "Mountain Hermit"
  },
  "Solitary Cultivator": {
    "label": "Solitary Cultivator",
    "sources": [
      {
        "type": "variant",
        "id": "wuxia",
        "variantId": "mountain_hermit",
        "variantName": "Mountain Hermit"
      }
    ],
    "disposition": "keep_specialization",
    "destination": "profession_specialization",
    "canonicalId": "martial_artist",
    "specialization": "Solitary Cultivator"
  },
  "Twin Blade Duelist": {
    "label": "Twin Blade Duelist",
    "sources": [
      {
        "type": "variant",
        "id": "wuxia",
        "variantId": "twin_blades",
        "variantName": "Twin Blades"
      }
    ],
    "disposition": "keep_specialization",
    "destination": "profession_specialization",
    "canonicalId": "martial_artist",
    "specialization": "Twin Blade Duelist"
  },
  "Blade Dancer": {
    "label": "Blade Dancer",
    "sources": [
      {
        "type": "variant",
        "id": "wuxia",
        "variantId": "twin_blades",
        "variantName": "Twin Blades"
      }
    ],
    "disposition": "keep_specialization",
    "destination": "profession_specialization",
    "canonicalId": "martial_artist",
    "specialization": "Blade Dancer"
  },
  "Jianghu Dispatch": {
    "label": "Jianghu Dispatch",
    "sources": [
      {
        "type": "variant",
        "id": "wuxia",
        "variantId": "jianghu_dispatch",
        "variantName": "Jianghu Dispatch"
      }
    ],
    "disposition": "keep_specialization",
    "destination": "profession_specialization",
    "canonicalId": "courier",
    "specialization": "Jianghu Dispatch"
  },
  "Courier": {
    "label": "Courier",
    "sources": [
      {
        "type": "variant",
        "id": "wuxia",
        "variantId": "jianghu_dispatch",
        "variantName": "Jianghu Dispatch"
      }
    ],
    "disposition": "merge",
    "destination": "canonical_profession",
    "canonicalId": "courier"
  },
  "Street Mage": {
    "label": "Street Mage",
    "sources": [
      {
        "type": "variant",
        "id": "urban_fantasy",
        "variantId": "street_mage",
        "variantName": "Street Mage"
      }
    ],
    "disposition": "keep_specialization",
    "destination": "profession_specialization",
    "canonicalId": "priest",
    "specialization": "Street Mage"
  },
  "Occult Dealer": {
    "label": "Occult Dealer",
    "sources": [
      {
        "type": "variant",
        "id": "urban_fantasy",
        "variantId": "street_mage",
        "variantName": "Street Mage"
      }
    ],
    "disposition": "keep_specialization",
    "destination": "profession_specialization",
    "canonicalId": "merchant",
    "specialization": "Occult Dealer"
  },
  "Coven Warrior": {
    "label": "Coven Warrior",
    "sources": [
      {
        "type": "variant",
        "id": "urban_fantasy",
        "variantId": "covens_war",
        "variantName": "Coven War"
      }
    ],
    "disposition": "keep_specialization",
    "destination": "profession_specialization",
    "canonicalId": "soldier",
    "specialization": "Coven Warrior"
  },
  "Rogue Witch": {
    "label": "Rogue Witch",
    "sources": [
      {
        "type": "variant",
        "id": "urban_fantasy",
        "variantId": "covens_war",
        "variantName": "Coven War"
      }
    ],
    "disposition": "keep_specialization",
    "destination": "profession_specialization",
    "canonicalId": "priest",
    "specialization": "Rogue Witch"
  },
  "Midnight Detective": {
    "label": "Midnight Detective",
    "sources": [
      {
        "type": "variant",
        "id": "urban_fantasy",
        "variantId": "midnight_detective",
        "variantName": "Midnight Detective"
      }
    ],
    "disposition": "keep_specialization",
    "destination": "profession_specialization",
    "canonicalId": "investigator",
    "specialization": "Midnight Detective"
  },
  "Supernatural PI": {
    "label": "Supernatural PI",
    "sources": [
      {
        "type": "variant",
        "id": "urban_fantasy",
        "variantId": "midnight_detective",
        "variantName": "Midnight Detective"
      },
      {
        "type": "variant",
        "id": "urban_fantasy",
        "variantId": "cold_case_detective",
        "variantName": "Cold Case Detective"
      }
    ],
    "disposition": "keep_specialization",
    "destination": "profession_specialization",
    "canonicalId": "investigator",
    "specialization": "Supernatural PI"
  },
  "Occult Researcher": {
    "label": "Occult Researcher",
    "sources": [
      {
        "type": "variant",
        "id": "urban_fantasy",
        "variantId": "veil_horror",
        "variantName": "Veil Horror"
      }
    ],
    "disposition": "keep_specialization",
    "destination": "profession_specialization",
    "canonicalId": "scientist",
    "specialization": "Occult Researcher"
  },
  "Street Preacher": {
    "label": "Street Preacher",
    "sources": [
      {
        "type": "variant",
        "id": "urban_fantasy",
        "variantId": "veil_horror",
        "variantName": "Veil Horror"
      }
    ],
    "disposition": "keep_specialization",
    "destination": "profession_specialization",
    "canonicalId": "priest",
    "specialization": "Street Preacher"
  },
  "Cold Case Detective": {
    "label": "Cold Case Detective",
    "sources": [
      {
        "type": "variant",
        "id": "urban_fantasy",
        "variantId": "cold_case_detective",
        "variantName": "Cold Case Detective"
      }
    ],
    "disposition": "keep_specialization",
    "destination": "profession_specialization",
    "canonicalId": "investigator",
    "specialization": "Cold Case Detective"
  },
  "Veil Exorcist": {
    "label": "Veil Exorcist",
    "sources": [
      {
        "type": "variant",
        "id": "urban_fantasy",
        "variantId": "veil_exorcist",
        "variantName": "Veil Exorcist"
      }
    ],
    "disposition": "keep_specialization",
    "destination": "profession_specialization",
    "canonicalId": "priest",
    "specialization": "Veil Exorcist"
  },
  "Spirit Cleanser": {
    "label": "Spirit Cleanser",
    "sources": [
      {
        "type": "variant",
        "id": "urban_fantasy",
        "variantId": "veil_exorcist",
        "variantName": "Veil Exorcist"
      }
    ],
    "disposition": "keep_specialization",
    "destination": "profession_specialization",
    "canonicalId": "priest",
    "specialization": "Spirit Cleanser"
  },
  "Drift Colonist": {
    "label": "Drift Colonist",
    "sources": [
      {
        "type": "variant",
        "id": "scifi",
        "variantId": "drift_colonist",
        "variantName": "Drift Colonist"
      }
    ],
    "disposition": "keep_specialization",
    "destination": "profession_specialization",
    "canonicalId": "farmer",
    "specialization": "Drift Colonist"
  },
  "Station Tech": {
    "label": "Station Tech",
    "sources": [
      {
        "type": "variant",
        "id": "scifi",
        "variantId": "drift_colonist",
        "variantName": "Drift Colonist"
      }
    ],
    "disposition": "keep_specialization",
    "destination": "profession_specialization",
    "canonicalId": "technician",
    "specialization": "Station Tech"
  },
  "Android Witness": {
    "label": "Android Witness",
    "sources": [
      {
        "type": "variant",
        "id": "scifi",
        "variantId": "android_witness",
        "variantName": "Android Witness"
      }
    ],
    "disposition": "keep_specialization",
    "destination": "profession_specialization",
    "canonicalId": "investigator",
    "specialization": "Android Witness"
  },
  "Decommissioned Unit": {
    "label": "Decommissioned Unit",
    "sources": [
      {
        "type": "variant",
        "id": "scifi",
        "variantId": "android_witness",
        "variantName": "Android Witness"
      }
    ],
    "disposition": "reclassify",
    "destination": "character_status",
    "canonicalId": ""
  },
  "Station Commander": {
    "label": "Station Commander",
    "sources": [
      {
        "type": "variant",
        "id": "scifi",
        "variantId": "station_commander",
        "variantName": "Station Commander"
      }
    ],
    "disposition": "keep_specialization",
    "destination": "profession_specialization",
    "canonicalId": "administrator",
    "specialization": "Station Commander"
  },
  "Outpost Chief": {
    "label": "Outpost Chief",
    "sources": [
      {
        "type": "variant",
        "id": "scifi",
        "variantId": "station_commander",
        "variantName": "Station Commander"
      }
    ],
    "disposition": "keep_specialization",
    "destination": "profession_specialization",
    "canonicalId": "administrator",
    "specialization": "Outpost Chief"
  },
  "Court Spymaster": {
    "label": "Court Spymaster",
    "sources": [
      {
        "type": "variant",
        "id": "medieval",
        "variantId": "court_spymaster",
        "variantName": "Court Spymaster"
      }
    ],
    "disposition": "keep_specialization",
    "destination": "profession_specialization",
    "canonicalId": "operative",
    "specialization": "Court Spymaster"
  },
  "Masked Reveler": {
    "label": "Masked Reveler",
    "sources": [
      {
        "type": "variant",
        "id": "medieval",
        "variantId": "court_spymaster",
        "variantName": "Court Spymaster"
      }
    ],
    "disposition": "keep_specialization",
    "destination": "profession_specialization",
    "canonicalId": "entertainer",
    "specialization": "Masked Reveler"
  },
  "Monk Scribe": {
    "label": "Monk Scribe",
    "sources": [
      {
        "type": "variant",
        "id": "medieval",
        "variantId": "monk_scribe",
        "variantName": "Monk Scribe"
      }
    ],
    "disposition": "keep_specialization",
    "destination": "profession_specialization",
    "canonicalId": "scholar",
    "specialization": "Monk Scribe"
  },
  "Abbey Apothecary": {
    "label": "Abbey Apothecary",
    "sources": [
      {
        "type": "variant",
        "id": "medieval",
        "variantId": "monk_scribe",
        "variantName": "Monk Scribe"
      }
    ],
    "disposition": "keep_specialization",
    "destination": "profession_specialization",
    "canonicalId": "apothecary",
    "specialization": "Abbey Apothecary"
  },
  "Wandering Minstrel": {
    "label": "Wandering Minstrel",
    "sources": [
      {
        "type": "variant",
        "id": "medieval",
        "variantId": "wandering_minstrel",
        "variantName": "Wandering Minstrel"
      }
    ],
    "disposition": "keep_specialization",
    "destination": "profession_specialization",
    "canonicalId": "entertainer",
    "specialization": "Wandering Minstrel"
  },
  "Fairground Performer": {
    "label": "Fairground Performer",
    "sources": [
      {
        "type": "variant",
        "id": "medieval",
        "variantId": "wandering_minstrel",
        "variantName": "Wandering Minstrel"
      }
    ],
    "disposition": "keep_specialization",
    "destination": "profession_specialization",
    "canonicalId": "entertainer",
    "specialization": "Fairground Performer"
  },
  "Blacksmith Guildmaster": {
    "label": "Blacksmith Guildmaster",
    "sources": [
      {
        "type": "variant",
        "id": "medieval",
        "variantId": "blacksmith_guildmaster",
        "variantName": "Blacksmith Guildmaster"
      }
    ],
    "disposition": "keep_specialization",
    "destination": "profession_specialization",
    "canonicalId": "blacksmith",
    "specialization": "Blacksmith Guildmaster"
  },
  "Siege Bolt Smith": {
    "label": "Siege Bolt Smith",
    "sources": [
      {
        "type": "variant",
        "id": "medieval",
        "variantId": "blacksmith_guildmaster",
        "variantName": "Blacksmith Guildmaster"
      }
    ],
    "disposition": "keep_specialization",
    "destination": "profession_specialization",
    "canonicalId": "blacksmith",
    "specialization": "Siege Bolt Smith"
  },
  "Forest Outlaw": {
    "label": "Forest Outlaw",
    "sources": [
      {
        "type": "variant",
        "id": "medieval",
        "variantId": "forest_outlaw",
        "variantName": "Forest Outlaw"
      }
    ],
    "disposition": "keep_specialization",
    "destination": "profession_specialization",
    "canonicalId": "criminal",
    "specialization": "Forest Outlaw"
  },
  "Poacher & Trapper": {
    "label": "Poacher & Trapper",
    "sources": [
      {
        "type": "variant",
        "id": "medieval",
        "variantId": "forest_outlaw",
        "variantName": "Forest Outlaw"
      }
    ],
    "disposition": "keep_specialization",
    "destination": "profession_specialization",
    "canonicalId": "scout",
    "specialization": "Poacher & Trapper"
  },
  "Templar Knight": {
    "label": "Templar Knight",
    "sources": [
      {
        "type": "variant",
        "id": "medieval",
        "variantId": "templar_knight",
        "variantName": "Templar Knight"
      }
    ],
    "disposition": "keep_specialization",
    "destination": "profession_specialization",
    "canonicalId": "knight",
    "specialization": "Templar Knight"
  },
  "Order Chaplain": {
    "label": "Order Chaplain",
    "sources": [
      {
        "type": "variant",
        "id": "medieval",
        "variantId": "templar_knight",
        "variantName": "Templar Knight"
      }
    ],
    "disposition": "keep_specialization",
    "destination": "profession_specialization",
    "canonicalId": "priest",
    "specialization": "Order Chaplain"
  },
  "Village Healer": {
    "label": "Village Healer",
    "sources": [
      {
        "type": "variant",
        "id": "medieval",
        "variantId": "village_healer",
        "variantName": "Village Healer"
      }
    ],
    "disposition": "keep_specialization",
    "destination": "profession_specialization",
    "canonicalId": "healer",
    "specialization": "Village Healer"
  },
  "Apothecary Herbwife": {
    "label": "Apothecary Herbwife",
    "sources": [
      {
        "type": "variant",
        "id": "medieval",
        "variantId": "village_healer",
        "variantName": "Village Healer"
      }
    ],
    "disposition": "keep_specialization",
    "destination": "profession_specialization",
    "canonicalId": "apothecary",
    "specialization": "Apothecary Herbwife"
  },
  "Merchant Prince": {
    "label": "Merchant Prince",
    "sources": [
      {
        "type": "variant",
        "id": "medieval",
        "variantId": "merchant_prince",
        "variantName": "Merchant Prince"
      }
    ],
    "disposition": "keep_specialization",
    "destination": "profession_specialization",
    "canonicalId": "merchant",
    "specialization": "Merchant Prince"
  },
  "Grave Robber": {
    "label": "Grave Robber",
    "sources": [
      {
        "type": "variant",
        "id": "medieval",
        "variantId": "grave_robber",
        "variantName": "Grave Robber"
      }
    ],
    "disposition": "keep_specialization",
    "destination": "profession_specialization",
    "canonicalId": "criminal",
    "specialization": "Grave Robber"
  },
  "Relic Fence": {
    "label": "Relic Fence",
    "sources": [
      {
        "type": "variant",
        "id": "medieval",
        "variantId": "grave_robber",
        "variantName": "Grave Robber"
      }
    ],
    "disposition": "keep_specialization",
    "destination": "profession_specialization",
    "canonicalId": "criminal",
    "specialization": "Relic Fence"
  },
  "Ruin Explorer": {
    "label": "Ruin Explorer",
    "sources": [
      {
        "type": "variant",
        "id": "medieval",
        "variantId": "high_fantasy",
        "variantName": "High Fantasy Realm"
      }
    ],
    "disposition": "keep_specialization",
    "destination": "profession_specialization",
    "canonicalId": "explorer",
    "specialization": "Ruin Explorer"
  },
  "Court Mage": {
    "label": "Court Mage",
    "sources": [
      {
        "type": "variant",
        "id": "medieval",
        "variantId": "high_fantasy",
        "variantName": "High Fantasy Realm"
      }
    ],
    "disposition": "keep_specialization",
    "destination": "profession_specialization",
    "canonicalId": "priest",
    "specialization": "Court Mage"
  },
  "Ash Reaver": {
    "label": "Ash Reaver",
    "sources": [
      {
        "type": "variant",
        "id": "grimdark",
        "variantId": "ash_reaver",
        "variantName": "Ash Reaver"
      }
    ],
    "disposition": "keep_specialization",
    "destination": "profession_specialization",
    "canonicalId": "mercenary",
    "specialization": "Ash Reaver"
  },
  "Relic Scout": {
    "label": "Relic Scout",
    "sources": [
      {
        "type": "variant",
        "id": "grimdark",
        "variantId": "ash_reaver",
        "variantName": "Ash Reaver"
      }
    ],
    "disposition": "keep_specialization",
    "destination": "profession_specialization",
    "canonicalId": "scout",
    "specialization": "Relic Scout"
  },
  "Iron Inquisitor": {
    "label": "Iron Inquisitor",
    "sources": [
      {
        "type": "variant",
        "id": "grimdark",
        "variantId": "iron_inquisitor",
        "variantName": "Iron Inquisitor"
      }
    ],
    "disposition": "keep_specialization",
    "destination": "profession_specialization",
    "canonicalId": "inquisitor",
    "specialization": "Iron Inquisitor"
  },
  "Relic Sealer": {
    "label": "Relic Sealer",
    "sources": [
      {
        "type": "variant",
        "id": "grimdark",
        "variantId": "iron_inquisitor",
        "variantName": "Iron Inquisitor"
      }
    ],
    "disposition": "keep_specialization",
    "destination": "profession_specialization",
    "canonicalId": "technician",
    "specialization": "Relic Sealer"
  },
  "Plague Doctor": {
    "label": "Plague Doctor",
    "sources": [
      {
        "type": "variant",
        "id": "grimdark",
        "variantId": "plague_doctor",
        "variantName": "Plague Doctor"
      }
    ],
    "disposition": "keep_specialization",
    "destination": "profession_specialization",
    "canonicalId": "physician",
    "specialization": "Plague Doctor"
  },
  "Quarantine Warden": {
    "label": "Quarantine Warden",
    "sources": [
      {
        "type": "variant",
        "id": "grimdark",
        "variantId": "plague_doctor",
        "variantName": "Plague Doctor"
      }
    ],
    "disposition": "keep_specialization",
    "destination": "profession_specialization",
    "canonicalId": "guard",
    "specialization": "Quarantine Warden"
  },
  "Shadow Sovereign": {
    "label": "Shadow Sovereign",
    "sources": [
      {
        "type": "variant",
        "id": "system_gates",
        "variantId": "shadow_sovereign",
        "variantName": "Shadow Sovereign"
      }
    ],
    "disposition": "reclassify",
    "destination": "narrative_role",
    "canonicalId": ""
  },
  "Shadow General": {
    "label": "Shadow General",
    "sources": [
      {
        "type": "variant",
        "id": "system_gates",
        "variantId": "shadow_sovereign",
        "variantName": "Shadow Sovereign"
      }
    ],
    "disposition": "keep_specialization",
    "destination": "profession_specialization",
    "canonicalId": "soldier",
    "specialization": "Shadow General"
  },
  "Double Gate Raider": {
    "label": "Double Gate Raider",
    "sources": [
      {
        "type": "variant",
        "id": "system_gates",
        "variantId": "double_gate",
        "variantName": "Double Gate"
      }
    ],
    "disposition": "reclassify",
    "destination": "party_role",
    "canonicalId": ""
  },
  "Inner Gate Scout": {
    "label": "Inner Gate Scout",
    "sources": [
      {
        "type": "variant",
        "id": "system_gates",
        "variantId": "double_gate",
        "variantName": "Double Gate"
      }
    ],
    "disposition": "keep_specialization",
    "destination": "profession_specialization",
    "canonicalId": "scout",
    "specialization": "Inner Gate Scout"
  },
  "Hunter Cadet": {
    "label": "Hunter Cadet",
    "sources": [
      {
        "type": "variant",
        "id": "system_gates",
        "variantId": "hunters_academy",
        "variantName": "Hunters Academy"
      }
    ],
    "disposition": "reclassify",
    "destination": "rank_status",
    "canonicalId": ""
  },
  "Trainee Raider": {
    "label": "Trainee Raider",
    "sources": [
      {
        "type": "variant",
        "id": "system_gates",
        "variantId": "hunters_academy",
        "variantName": "Hunters Academy"
      }
    ],
    "disposition": "reclassify",
    "destination": "rank_status",
    "canonicalId": ""
  },
  "Mercenary Hunter": {
    "label": "Mercenary Hunter",
    "sources": [
      {
        "type": "variant",
        "id": "system_gates",
        "variantId": "guild_war",
        "variantName": "Guild War"
      }
    ],
    "disposition": "keep_specialization",
    "destination": "profession_specialization",
    "canonicalId": "mercenary",
    "specialization": "Mercenary Hunter"
  },
  "Guild Enforcer": {
    "label": "Guild Enforcer",
    "sources": [
      {
        "type": "variant",
        "id": "system_gates",
        "variantId": "guild_war",
        "variantName": "Guild War"
      }
    ],
    "disposition": "keep_specialization",
    "destination": "profession_specialization",
    "canonicalId": "guard",
    "specialization": "Guild Enforcer"
  },
  "Emergency Hunter": {
    "label": "Emergency Hunter",
    "sources": [
      {
        "type": "variant",
        "id": "system_gates",
        "variantId": "gate_breach",
        "variantName": "Gate Breach"
      }
    ],
    "disposition": "keep_specialization",
    "destination": "profession_specialization",
    "canonicalId": "operative",
    "specialization": "Emergency Hunter"
  },
  "Containment Officer": {
    "label": "Containment Officer",
    "sources": [
      {
        "type": "variant",
        "id": "system_gates",
        "variantId": "gate_breach",
        "variantName": "Gate Breach"
      }
    ],
    "disposition": "keep_specialization",
    "destination": "profession_specialization",
    "canonicalId": "guard",
    "specialization": "Containment Officer"
  },
  "Apex Hunter": {
    "label": "Apex Hunter",
    "sources": [
      {
        "type": "variant",
        "id": "system_gates",
        "variantId": "apex_entity",
        "variantName": "Apex Entity"
      }
    ],
    "disposition": "reclassify",
    "destination": "narrative_role",
    "canonicalId": ""
  },
  "Anomaly Asset": {
    "label": "Anomaly Asset",
    "sources": [
      {
        "type": "variant",
        "id": "system_gates",
        "variantId": "apex_entity",
        "variantName": "Apex Entity"
      }
    ],
    "disposition": "reclassify",
    "destination": "character_status",
    "canonicalId": ""
  },
  "Tower Irregular": {
    "label": "Tower Irregular",
    "sources": [
      {
        "type": "variant",
        "id": "tower_trials",
        "variantId": "irregular",
        "variantName": "Tower Irregular"
      }
    ],
    "disposition": "reclassify",
    "destination": "narrative_role",
    "canonicalId": ""
  },
  "Forbidden Climber": {
    "label": "Forbidden Climber",
    "sources": [
      {
        "type": "variant",
        "id": "tower_trials",
        "variantId": "irregular",
        "variantName": "Tower Irregular"
      }
    ],
    "disposition": "reclassify",
    "destination": "narrative_role",
    "canonicalId": ""
  },
  "Sponsor-Backed Climber": {
    "label": "Sponsor-Backed Climber",
    "sources": [
      {
        "type": "variant",
        "id": "tower_trials",
        "variantId": "sponsor_backed",
        "variantName": "Sponsor-Backed Climber"
      }
    ],
    "disposition": "reclassify",
    "destination": "narrative_role",
    "canonicalId": ""
  },
  "Constellation Agent": {
    "label": "Constellation Agent",
    "sources": [
      {
        "type": "variant",
        "id": "tower_trials",
        "variantId": "sponsor_backed",
        "variantName": "Sponsor-Backed Climber"
      }
    ],
    "disposition": "keep_specialization",
    "destination": "profession_specialization",
    "canonicalId": "operative",
    "specialization": "Constellation Agent"
  },
  "Floor Guardian": {
    "label": "Floor Guardian",
    "sources": [
      {
        "type": "variant",
        "id": "tower_trials",
        "variantId": "floor_guardian",
        "variantName": "Floor Guardian"
      }
    ],
    "disposition": "keep_specialization",
    "destination": "profession_specialization",
    "canonicalId": "guard",
    "specialization": "Floor Guardian"
  },
  "Trial Warden": {
    "label": "Trial Warden",
    "sources": [
      {
        "type": "variant",
        "id": "tower_trials",
        "variantId": "floor_guardian",
        "variantName": "Floor Guardian"
      }
    ],
    "disposition": "keep_specialization",
    "destination": "profession_specialization",
    "canonicalId": "guard",
    "specialization": "Trial Warden"
  },
  "Patron Protégé": {
    "label": "Patron Protégé",
    "sources": [
      {
        "type": "variant",
        "id": "tower_trials",
        "variantId": "patron_favored",
        "variantName": "Patron-Favored"
      }
    ],
    "disposition": "reclassify",
    "destination": "affiliation_status",
    "canonicalId": ""
  },
  "Ascendant Apprentice": {
    "label": "Ascendant Apprentice",
    "sources": [
      {
        "type": "variant",
        "id": "tower_trials",
        "variantId": "patron_favored",
        "variantName": "Patron-Favored"
      }
    ],
    "disposition": "reclassify",
    "destination": "education_status",
    "canonicalId": ""
  },
  "Pirate": {
    "label": "Pirate",
    "sources": [
      {
        "type": "variant",
        "id": "seafaring",
        "variantId": "pirate_code",
        "variantName": "Pirate Code"
      }
    ],
    "disposition": "keep_specialization",
    "destination": "profession_specialization",
    "canonicalId": "sailor",
    "specialization": "Pirate"
  },
  "Quartermaster": {
    "label": "Quartermaster",
    "sources": [
      {
        "type": "variant",
        "id": "seafaring",
        "variantId": "pirate_code",
        "variantName": "Pirate Code"
      }
    ],
    "disposition": "merge",
    "destination": "canonical_profession",
    "canonicalId": "quartermaster"
  },
  "Deep Diver": {
    "label": "Deep Diver",
    "sources": [
      {
        "type": "variant",
        "id": "seafaring",
        "variantId": "deep_diver",
        "variantName": "Deep Diver"
      }
    ],
    "disposition": "keep_specialization",
    "destination": "profession_specialization",
    "canonicalId": "explorer",
    "specialization": "Deep Diver"
  },
  "Salvage Master": {
    "label": "Salvage Master",
    "sources": [
      {
        "type": "variant",
        "id": "seafaring",
        "variantId": "deep_diver",
        "variantName": "Deep Diver"
      }
    ],
    "disposition": "keep_specialization",
    "destination": "profession_specialization",
    "canonicalId": "scavenger",
    "specialization": "Salvage Master"
  },
  "Whaler": {
    "label": "Whaler",
    "sources": [
      {
        "type": "variant",
        "id": "seafaring",
        "variantId": "whaling_voyage",
        "variantName": "Whaling Voyage"
      }
    ],
    "disposition": "keep_specialization",
    "destination": "profession_specialization",
    "canonicalId": "sailor",
    "specialization": "Whaler"
  },
  "Boatsteerer": {
    "label": "Boatsteerer",
    "sources": [
      {
        "type": "variant",
        "id": "seafaring",
        "variantId": "whaling_voyage",
        "variantName": "Whaling Voyage"
      }
    ],
    "disposition": "keep_specialization",
    "destination": "profession_specialization",
    "canonicalId": "sailor",
    "specialization": "Boatsteerer"
  },
  "Privateer": {
    "label": "Privateer",
    "sources": [
      {
        "type": "variant",
        "id": "seafaring",
        "variantId": "navy_privateer",
        "variantName": "Navy Privateer"
      }
    ],
    "disposition": "keep_specialization",
    "destination": "profession_specialization",
    "canonicalId": "sailor",
    "specialization": "Privateer"
  },
  "Prize Master": {
    "label": "Prize Master",
    "sources": [
      {
        "type": "variant",
        "id": "seafaring",
        "variantId": "navy_privateer",
        "variantName": "Navy Privateer"
      }
    ],
    "disposition": "keep_specialization",
    "destination": "profession_specialization",
    "canonicalId": "merchant",
    "specialization": "Prize Master"
  },
  "Sea Witch": {
    "label": "Sea Witch",
    "sources": [
      {
        "type": "variant",
        "id": "seafaring",
        "variantId": "sea_witch",
        "variantName": "Sea Witch"
      }
    ],
    "disposition": "keep_specialization",
    "destination": "profession_specialization",
    "canonicalId": "priest",
    "specialization": "Sea Witch"
  },
  "Tide Reader": {
    "label": "Tide Reader",
    "sources": [
      {
        "type": "variant",
        "id": "seafaring",
        "variantId": "sea_witch",
        "variantName": "Sea Witch"
      }
    ],
    "disposition": "keep_specialization",
    "destination": "profession_specialization",
    "canonicalId": "navigator",
    "specialization": "Tide Reader"
  },
  "Time Drifter": {
    "label": "Time Drifter",
    "sources": [
      {
        "type": "variant",
        "id": "time_timelines",
        "variantId": "time_drift",
        "variantName": "Time Drifter"
      }
    ],
    "disposition": "keep_specialization",
    "destination": "profession_specialization",
    "canonicalId": "scientist",
    "specialization": "Time Drifter"
  },
  "Chrononaut": {
    "label": "Chrononaut",
    "sources": [
      {
        "type": "variant",
        "id": "time_timelines",
        "variantId": "time_drift",
        "variantName": "Time Drifter"
      }
    ],
    "disposition": "keep_specialization",
    "destination": "profession_specialization",
    "canonicalId": "scientist",
    "specialization": "Chrononaut"
  },
  "Paradox Self": {
    "label": "Paradox Self",
    "sources": [
      {
        "type": "variant",
        "id": "time_timelines",
        "variantId": "paradox_self",
        "variantName": "Paradox Self"
      }
    ],
    "disposition": "reclassify",
    "destination": "temporal_identity",
    "canonicalId": ""
  },
  "Temporal Duplicate": {
    "label": "Temporal Duplicate",
    "sources": [
      {
        "type": "variant",
        "id": "time_timelines",
        "variantId": "paradox_self",
        "variantName": "Paradox Self"
      }
    ],
    "disposition": "reclassify",
    "destination": "temporal_identity",
    "canonicalId": ""
  },
  "Loop Breaker": {
    "label": "Loop Breaker",
    "sources": [
      {
        "type": "variant",
        "id": "time_timelines",
        "variantId": "loop_breaker",
        "variantName": "Loop Breaker"
      }
    ],
    "disposition": "keep_specialization",
    "destination": "profession_specialization",
    "canonicalId": "scientist",
    "specialization": "Loop Breaker"
  },
  "Cycle Scholar": {
    "label": "Cycle Scholar",
    "sources": [
      {
        "type": "variant",
        "id": "time_timelines",
        "variantId": "loop_breaker",
        "variantName": "Loop Breaker"
      }
    ],
    "disposition": "keep_specialization",
    "destination": "profession_specialization",
    "canonicalId": "scholar",
    "specialization": "Cycle Scholar"
  },
  "Timeline Split": {
    "label": "Timeline Split",
    "sources": [
      {
        "type": "variant",
        "id": "time_timelines",
        "variantId": "timeline_split",
        "variantName": "Timeline Split"
      }
    ],
    "disposition": "reclassify",
    "destination": "temporal_identity",
    "canonicalId": ""
  },
  "Branch Walker": {
    "label": "Branch Walker",
    "sources": [
      {
        "type": "variant",
        "id": "time_timelines",
        "variantId": "timeline_split",
        "variantName": "Timeline Split"
      }
    ],
    "disposition": "keep_specialization",
    "destination": "profession_specialization",
    "canonicalId": "scout",
    "specialization": "Branch Walker"
  },
  "Rival": {
    "label": "Rival",
    "sources": [
      {
        "type": "variant",
        "id": "shounen",
        "variantId": "rising_star",
        "variantName": "Rising Star"
      }
    ],
    "disposition": "reclassify",
    "destination": "narrative_role",
    "canonicalId": ""
  },
  "Club President": {
    "label": "Club President",
    "sources": [
      {
        "type": "variant",
        "id": "shounen",
        "variantId": "club_rival",
        "variantName": "Club Rival"
      }
    ],
    "disposition": "reclassify",
    "destination": "affiliation_status",
    "canonicalId": ""
  },
  "Club Member": {
    "label": "Club Member",
    "sources": [
      {
        "type": "variant",
        "id": "shounen",
        "variantId": "club_rival",
        "variantName": "Club Rival"
      }
    ],
    "disposition": "reclassify",
    "destination": "affiliation_status",
    "canonicalId": ""
  },
  "Friend Group Leader": {
    "label": "Friend Group Leader",
    "sources": [
      {
        "type": "variant",
        "id": "shounen",
        "variantId": "power_of_friendship",
        "variantName": "Power of Friendship"
      }
    ],
    "disposition": "reclassify",
    "destination": "party_role",
    "canonicalId": ""
  },
  "Student Athlete": {
    "label": "Student Athlete",
    "sources": [
      {
        "type": "variant",
        "id": "shounen",
        "variantId": "academy_tournament",
        "variantName": "Academy Tournament"
      }
    ],
    "disposition": "reclassify",
    "destination": "education_status",
    "canonicalId": ""
  },
  "Tournament Competitor": {
    "label": "Tournament Competitor",
    "sources": [
      {
        "type": "variant",
        "id": "shounen",
        "variantId": "academy_tournament",
        "variantName": "Academy Tournament"
      }
    ],
    "disposition": "keep_specialization",
    "destination": "profession_specialization",
    "canonicalId": "martial_artist",
    "specialization": "Tournament Competitor"
  },
  "Prodigy Student": {
    "label": "Prodigy Student",
    "sources": [
      {
        "type": "variant",
        "id": "shounen",
        "variantId": "awakening_prodigy",
        "variantName": "Awakening Prodigy"
      }
    ],
    "disposition": "reclassify",
    "destination": "education_status",
    "canonicalId": ""
  },
  "Power Subject": {
    "label": "Power Subject",
    "sources": [
      {
        "type": "variant",
        "id": "shounen",
        "variantId": "awakening_prodigy",
        "variantName": "Awakening Prodigy"
      }
    ],
    "disposition": "reclassify",
    "destination": "character_status",
    "canonicalId": ""
  },
  "Raider": {
    "label": "Raider",
    "sources": [
      {
        "type": "variant",
        "id": "shounen",
        "variantId": "vmmorpg",
        "variantName": "VMMO Player"
      }
    ],
    "disposition": "reclassify",
    "destination": "gameplay_role",
    "canonicalId": ""
  },
  "Crafter": {
    "label": "Crafter",
    "sources": [
      {
        "type": "variant",
        "id": "shounen",
        "variantId": "vmmorpg",
        "variantName": "VMMO Player"
      }
    ],
    "disposition": "reclassify",
    "destination": "gameplay_role",
    "canonicalId": ""
  },
  "Trader": {
    "label": "Trader",
    "sources": [
      {
        "type": "variant",
        "id": "shounen",
        "variantId": "vmmorpg",
        "variantName": "VMMO Player"
      }
    ],
    "disposition": "reclassify",
    "destination": "gameplay_role",
    "canonicalId": ""
  },
  "PvP Player": {
    "label": "PvP Player",
    "sources": [
      {
        "type": "variant",
        "id": "shounen",
        "variantId": "vmmorpg",
        "variantName": "VMMO Player"
      }
    ],
    "disposition": "reclassify",
    "destination": "gameplay_role",
    "canonicalId": ""
  }
};
const UWE_LEGACY_PROFESSION_MIGRATION_COUNTS = {keep_specialization:140,merge:29,reclassify:51,total:220};
// Materialize retained legacy occupations as specializations under canonical profession families.
// Preserve provenance so the picker can recommend familiar specializations for a
// foundation without treating cross-world choices as hard incompatibilities.
function getLegacyProfessionSourceFoundations(source) {
  if (!source) return [];
  return Object.values(UWE_WORLD_FOUNDATIONS || {}).filter(foundation => {
    if (source.type === 'preset') return foundation.legacyPresetId === source.id && !foundation.legacyVariantId;
    if (source.type === 'variant') return foundation.legacyPresetId === source.id && foundation.legacyVariantId === source.variantId;
    return false;
  }).map(foundation => foundation.id);
}

for (const entry of Object.values(UWE_LEGACY_PROFESSION_MIGRATION)) {
  if (entry.disposition !== 'keep_specialization' || !entry.canonicalId || !entry.specialization) continue;
  const profession = UWE_PROFESSION_LIBRARY?.[entry.canonicalId];
  if (!profession) continue;
  profession.specializations = [...new Set([...(profession.specializations || []), entry.specialization])];
  profession.specializationMetadata ||= {};
  const foundationIds = [...new Set((entry.sources || []).flatMap(getLegacyProfessionSourceFoundations))];
  const existing = profession.specializationMetadata[entry.specialization] || {};
  profession.specializationMetadata[entry.specialization] = {
    ...existing,
    legacyLabel: entry.label,
    foundationIds: [...new Set([...(existing.foundationIds || []), ...foundationIds])],
    sourceCount: Math.max(Number(existing.sourceCount) || 0, (entry.sources || []).length)
  };
}
