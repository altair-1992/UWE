// PRESETS: every genre ruleset (attributes, resources, progression stages, calendar). Add a genre here + a matching entry in genre-ui-dictionary.js.
// ------------------------------------------------------------
    const PRESETS = {
      blank: {
        id: 'blank',
        name: 'Custom Genre Forge',
        genre: 'Custom Narrative & RPG',
        description: 'Clean, genre-neutral foundation for any setting, power system, or campaign style.',
        defaultRules: 'Maintain grounded world consequences, consistent character motivations, and clear cause-and-effect.',
        narrationDirective: 'Narrate with clear cause-and-effect, grounded sensory detail, and distinct character voices tailored to the protagonist\'s chosen world and persona.',
        lore: {
          premise: 'A blank world waiting for your own rules. Build the setting, power system and tone you want; the narrator follows whatever you establish.',
          canon: ['Nothing is fixed yet; whatever the player sets up in World Rules and the Genre Blend becomes canon.'],
          rules: ['Maintain grounded world consequences, consistent character motivations, and clear cause-and-effect.', 'Whatever power system or genre rules you define must be applied consistently, with costs and limits.'],
          tone: 'Flexible; follows the player\'s lead',
          tropes: ['A defined power system with clear costs and limits', 'Factions and rivals shaped by the player', 'Choices that carry lasting world consequences']
        },
        calendar: { minutesPerDay: 1440, daysPerYear: 365, startYear: 1000 },
        progression: {
          name: 'Tier',
          baseNeed: 100,
          stages: [
            { name: 'Initiate' }, { name: 'Adept' }, { name: 'Veteran' },
            { name: 'Master' }, { name: 'Grandmaster' }, { name: 'Sovereign' }
          ]
        },
        traits: {
          labelA: 'Innate Aptitude',
          labelB: 'Edge / Flaw',
          optionsA: [
            { id: 'keen_mind', name: 'Keen Mind', mult: 1.15, weight: 10 },
            { id: 'iron_body', name: 'Iron Body', mult: 1.15, weight: 10 },
            { id: 'silver_tongue', name: 'Silver Tongue', mult: 1.1, weight: 10 },
            { id: 'shadow_foot', name: 'Shadow Foot', mult: 1.12, weight: 9 },
            { id: 'relic_sense', name: 'Relic Sense', mult: 1.15, weight: 8 }
          ],
          optionsB: [
            { id: 'relentless', name: 'Relentless Drive', mult: 1.1, weight: 10 },
            { id: 'cautious', name: 'Cautious Planner', mult: 1.05, weight: 10 },
            { id: 'reckless_spark', name: 'Reckless Spark', mult: 1.08, weight: 8 },
            { id: 'oathbound', name: 'Oathbound Heart', mult: 1.1, weight: 9 }
          ]
        },
        attributes: [
          { id: 'might', name: 'Might', base: 10 },
          { id: 'agility', name: 'Agility', base: 10 },
          { id: 'intellect', name: 'Intellect', base: 10 },
          { id: 'will', name: 'Will', base: 10 },
          { id: 'charm', name: 'Charm', base: 10 }
        ],
        resources: [
          { id: 'wealth', name: 'Wealth', start: 50 },
          { id: 'energy', name: 'Stamina', start: 100 },
          { id: 'influence', name: 'Influence', start: 10 }
        ],
        factionRanks: ['Outsider', 'Initiate', 'Member', 'Senior', 'Elder', 'Leader'],
        origins: [
          { name: 'Wanderer', stage: 0, resources: { wealth: 60 } },
          { name: 'Scholar', stage: 0, resources: { wealth: 80 } },
          { name: 'Frontier Guard', stage: 1, resources: { wealth: 40 } },
          { name: 'Merchant Courier', stage: 0, resources: { wealth: 110, influence: 12 } }
        ]
      },
      cultivation: {
        id: 'cultivation',
        name: 'Nine Firmaments Ascent',
        genre: 'Xianxia / Immortal Cultivation',
        description: 'Refining spiritual essence, tempering physical and Dao foundations, navigating sects and tribulations.',
        defaultRules: 'Heavenly tribulations and realm breakthroughs carry real peril; sect hierarchy, face, and Dao insight shape outcomes.',
        narrationDirective: 'Write in an elevated Xianxia register: evoke spirit-qi tides, meridian circulation, heavenly tribulations, sect face, elder scrutiny, and Dao comprehension.',
        lore: {
          premise: 'Above the Mortal Plain rise the Nine Firmaments, each thick with denser spirit qi and ruled by older powers. Sects, clans and hidden immortals compete for spirit veins, pills and heaven-defying treasures. Those who cultivate extend their lifespans by realm, but every step upward invites tribulation, jealousy and karmic debt.',
          canon: [
            'Spirit qi is densest in spirit veins and sect mountains; the Mortal Plain is thin and the lowest firmament.',
            'Everyone is born with a spiritual root (element and grade); better roots cultivate faster but do not guarantee the Dao.',
            'Realms must be crossed in order: Mortal Tempering, Qi Gathering, Foundation, Golden Core, Nascent Soul, Soul Transformation, Tribulation Transcendence, Immortal Ascension.',
            'Sects are ranked by their highest living elder; the Orthodox Path, the Unorthodox Path and the Demonic Path are in permanent cold war.',
            'Alchemy, formation arrays, talisman craft and weapon forging are respected trades with their own ranks.',
            'Heavenly tribulation arrives at major breakthroughs; its strength scales with the cultivator\'s sins and the quality of their foundation.',
            'The Five Elements (Metal, Wood, Water, Fire, Earth) generate and overcome each other; roots, arts, pills and formations follow this cycle, and Yin-Yang balance governs rare constitutions.',
            'The Dao Heart is a cultivator\'s core conviction; unresolved desire or fear manifests as a heart demon during Core Formation and Nascent Soul breakthroughs.',
            'Alchemy furnaces, talismans and arrays are graded; masters are addressed as Daoist, Elder or Senior, and Dao titles are earned by realm and deed.'
          ],
          rules: [
            'Breakthroughs need foundation, resources, safe seclusion and (at major realms) surviving a tribulation. Rushing causes qi deviation.',
            'Killing and robbing in the open creates karmic debt and enemies; powerful backers matter more than raw talent.',
            'Face and seniority are real social currency; insulting an elder or sect carries consequences.',
            'Treasures draw envy: the stronger the treasure, the more dangerous it is to show.',
            'Power gaps between realms are large; a lower realm winning requires preparation, terrain, treasures or deception.',
            'Elemental cycle matters: a technique countered by the opposing element loses power, and balanced roots resist deviation better.',
            'A shaken Dao Heart invites a heart demon at breakthrough; vows, sacrifices and clear intent strengthen it.'
          ],
          tone: 'Epic, hierarchical, slow-burn with sudden danger',
          tropes: ['Sect examinations', 'Hidden elder in a ring', 'Auction house schemes', 'Secret realm expeditions', 'Heavenly tribulations']
        },
        calendar: { minutesPerDay: 1440, daysPerYear: 365, startYear: 34800 },
        progression: {
          name: 'Cultivation Realm',
          baseNeed: 120,
          stages: [
            { name: 'Body Tempering' }, { name: 'Qi Refinement' }, { name: 'Foundation Establishment' },
            { name: 'Core Formation' }, { name: 'Nascent Soul' }, { name: 'Tribulation Saint' },
            { name: 'Immortal Ascension' }
          ]
        },
        traits: {
          labelA: 'Spiritual Root',
          labelB: 'Physique / Constitution',
          optionsA: [
            { id: 'heaven_root', name: 'Heavenly Sword Root', mult: 1.35, weight: 5 },
            { id: 'five_element', name: 'Five-Element Root', mult: 1.05, weight: 12 },
            { id: 'frost_pulse', name: 'Frost Spirit Root', mult: 1.2, weight: 8 },
            { id: 'thunder_vein', name: 'Nine-Thunder Vein', mult: 1.3, weight: 6 },
            { id: 'lotus_heart', name: 'Pure Lotus Spirit Root', mult: 1.22, weight: 8 }
          ],
          optionsB: [
            { id: 'vajra_body', name: 'Vajra Meridian Body', mult: 1.25, weight: 6 },
            { id: 'mortal_vessel', name: 'Mortal Vessel', mult: 1.0, weight: 14 },
            { id: 'alchemy_sense', name: 'Heavenly Pill Nose', mult: 1.2, weight: 8 }
          ]
        },
        attributes: [
          { id: 'physique', name: 'Physique', base: 10 },
          { id: 'comprehension', name: 'Comprehension', base: 10 },
          { id: 'soul', name: 'Soul Force', base: 10 },
          { id: 'dao_affinity', name: 'Dao Affinity', base: 10 }
        ],
        resources: [
          { id: 'spirit_stones', name: 'Spirit Stones', start: 100 },
          { id: 'pills', name: 'Elixirs', start: 3 },
          { id: 'contribution', name: 'Sect Contribution', start: 10 }
        ],
        factionRanks: ['Outer Disciple', 'Inner Disciple', 'Core Disciple', 'True Disciple', 'Elder', 'Grand Elder', 'Sect Sovereign'],
        origins: [
          { name: 'Outer Sect Orphan', stage: 0, resources: { spirit_stones: 50 } },
          { name: 'Fallen Clan Scion', stage: 0, resources: { spirit_stones: 180 } },
          { name: 'Wandering Pill Apprentice', stage: 1, resources: { spirit_stones: 120, pills: 6 } },
          { name: 'Ancient Cave Inheritor', stage: 1, resources: { spirit_stones: 220, pills: 4, contribution: 25 } }
        ]
      },
      wuxia: {
        id: 'wuxia',
        name: 'Lanterns of River and Lake',
        genre: 'Wuxia / Chivalric Martial Arts',
        description: 'Wandering swordsmen, chivalric oaths, mist-veiled inns, bamboo groves, and clan honor across rivers and mountains.',
        defaultRules: 'Honor, sworn brotherhood/sisterhood, and chivalric deeds matter; lightness arts and blade craft shine in fluid duels.',
        narrationDirective: 'Write with lyrical Wuxia warmth and poise: highlight misty inns, mountain trails, lightness steps, blade artistry, sworn oaths, and chivalric honor.',
        lore: {
          premise: 'In an empire weakened by court intrigue, the jianghu — the river-and-lake world of wandering martial artists — runs on its own code. Schools, gangs, escort bureaus and secret societies trade favors and grudges while a coveted martial manuscript surfaces again.',
          canon: [
            'The jianghu is a society outside the court, bound by honor, oaths and reputation rather than law.',
            'Martial skill is stylized: lightness skill, palm techniques, sword schools and meridian-point strikes exist; true magic does not.',
            'Righteous schools, wandering heroes, bandit gangs and secret sects form shifting alliances.',
            'Escort bureaus, inns and tea houses are information hubs; beggar gangs hear everything.',
            'Legendary manuscripts and rare weapons are tied to specific schools and old grudges.',
            'The court tolerates the jianghu until it threatens the throne.'
          ],
          rules: [
            'Honor matters: oaths, debts and public duels shape reputation and who will help you.',
            'Skill grows through master guidance, manuals and hard training; lucky encounters help, but never replace practice.',
            'Poison, injury and exhaustion are real; even masters can be ambushed.',
            'Killing the innocent is a lasting stain; righteous schools will hunt the guilty.',
            'The court\'s officials can crush a hero who becomes a threat.'
          ],
          tone: 'Romantic, chivalric, melancholy and adventurous',
          tropes: ['Wandering swordsman', 'Inn brawl', 'Sworn brotherhood', 'Stolen manual', 'Tournament on a mountain']
        },
        calendar: { minutesPerDay: 1440, daysPerYear: 365, startYear: 907 },
        progression: {
          name: 'Heroic Standing',
          baseNeed: 100,
          stages: [
            { name: 'Wandering Novice' }, { name: 'Known Blade' }, { name: 'Renowned Hero' },
            { name: 'Grand Swordmaster' }, { name: 'Living Legend' }
          ]
        },
        traits: {
          labelA: 'Chivalric Gift',
          labelB: 'Wandering Trait',
          optionsA: [
            { id: 'wind_step', name: 'Gale Lightness Art', mult: 1.2, weight: 10 },
            { id: 'flow_blade', name: 'Flowing River Saber', mult: 1.18, weight: 10 },
            { id: 'keen_ear', name: 'Wind-Listening Sense', mult: 1.15, weight: 9 }
          ],
          optionsB: [
            { id: 'sworn_oath', name: 'Unbreakable Oath', mult: 1.15, weight: 10 },
            { id: 'wine_poet', name: 'Carefree Swordsman', mult: 1.1, weight: 10 }
          ]
        },
        attributes: [
          { id: 'swordplay', name: 'Blade & Arts', base: 10 },
          { id: 'lightness', name: 'Lightness & Speed', base: 10 },
          { id: 'chivalry', name: 'Chivalry & Wit', base: 10 }
        ],
        resources: [
          { id: 'silver', name: 'Silver Ingots', start: 90 },
          { id: 'herbs', name: 'Mountain Herbs', start: 4 },
          { id: 'renown', name: 'Chivalry Renown', start: 15 }
        ],
        factionRanks: ['Wayfarer', 'Sworn Blade', 'Clan Elder', 'Master of the Grove', 'Grand Hero'],
        origins: [
          { name: 'Wandering Swordsman', stage: 0, resources: { silver: 90, renown: 15 } },
          { name: 'Last Heir of a Fallen School', stage: 1, resources: { silver: 150, herbs: 5 } },
          { name: 'Border Inn Protector', stage: 0, resources: { silver: 120, renown: 20 } }
        ]
      },
      isekai: {
        id: 'isekai',
        name: 'Another Life in Aethelgard',
        genre: 'Isekai / Reincarnation & Noble Fantasy',
        description: 'Reborn into another world of mana circles, royal academies, frontier domains, and noble house politics.',
        defaultRules: 'Noble factions, succession crises, and resource stewardship shape long-term power as much as sword and spell.',
        narrationDirective: 'Narrate with lively otherworld fantasy and court intrigue: weave together mana circles and aura arts, noble etiquette, faction politics, and clever adaptation.',
        lore: {
          premise: 'Aethelgard is a continent of kingdoms, adventurer guilds, magic academies and old dungeons. Souls from other worlds are occasionally reborn or summoned here, often carrying gifts the locals cannot explain. A threatening Calamity gathers beyond the borders.',
          canon: [
            'Magic uses mana and is grouped into schools; skills and levels are visible through Appraisal or a status window.',
            'The Adventurers\' Guild ranks members by tier (Bronze, Silver, Gold, Platinum, Mythril, Orichalcum) and posts quests.',
            'Magic Academies, noble houses and the Church hold political weight; commoners can rise but face resistance.',
            'Monsters, dungeons and demon-aligned factions threaten the borders; heroes are summoned during crises.',
            'Races include humans, elves, dwarves, beastfolk and rarer peoples, each with distinct culture.',
            'Reincarnators and summoned heroes are known but not common; most people treat them as rare talents.'
          ],
          rules: [
            'Every gift has limits, a cost or a trigger; the story is not a power trip without consequence.',
            'Levels and skills grow through effort, fights and learning; leaps need time, teachers or events.',
            'Society reacts to rank, noble birth and reputation; ignoring them has costs.',
            'Information advantage from a past life helps but does not guarantee success.',
            'Dangerous dungeons and Calamity events scale above the protagonist until prepared.'
          ],
          tone: 'Warm adventure with growth, humor and building stakes',
          tropes: ['Guild registration', 'Academy arc', 'Hidden talent', 'Found-family party', 'Calamity looming']
        },
        calendar: { minutesPerDay: 1440, daysPerYear: 365, startYear: 842 },
        progression: {
          name: 'Circle / Aura Tier',
          baseNeed: 100,
          stages: [
            { name: 'Apprentice / 1st Circle' }, { name: '2nd–3rd Circle / Aura User' },
            { name: '4th–5th Circle / Sword Expert' }, { name: '6th–7th Circle / Sword Master' },
            { name: '8th Circle Archmage' }, { name: '9th Circle / Demigod' }
          ]
        },
        traits: {
          labelA: 'Otherworld Gift',
          labelB: 'Elemental Affinity',
          optionsA: [
            { id: 'PastMemories', name: 'Past-Life Memories', mult: 1.05, weight: 35 },
            { id: 'Appraisal', name: 'All-Seeing Appraisal', mult: 1.35, weight: 25 },
            { id: 'NovelKnowledge', name: 'Original Foreknowledge', mult: 1.3, weight: 20 },
            { id: 'SummonPact', name: 'Spirit Summoner Pact', mult: 1.28, weight: 16 }
          ],
          optionsB: [
            { id: 'Single', name: 'Single Element', mult: 1.0, weight: 50 },
            { id: 'Dual', name: 'Dual Element', mult: 1.25, weight: 30 },
            { id: 'AllElement', name: 'Omni-Elemental', mult: 1.5, weight: 12 }
          ]
        },
        attributes: [
          { id: 'swordsmanship', name: 'Aura & Swordplay', base: 10 },
          { id: 'magic', name: 'Mana Circle Mastery', base: 10 },
          { id: 'intrigue', name: 'Noble Etiquette & Intrigue', base: 10 },
          { id: 'craft', name: 'Crafting & Foreknowledge', base: 12 }
        ],
        resources: [
          { id: 'gold', name: 'Imperial Gold Crowns', start: 100 },
          { id: 'renown', name: 'House Prestige', start: 10 }
        ],
        factionRanks: ['Retainer', 'Academy Scholar', 'Knight / Baron', 'Duke / Archmage', 'Grand Chancellor'],
        origins: [
          { name: 'Disgraced Frontier Baron Heir', stage: 0, resources: { gold: 80, renown: 5 } },
          { name: 'Doomed Academy Scion', stage: 1, resources: { gold: 400, renown: 25 } },
          { name: 'Reborn Commoner Prodigy', stage: 0, resources: { gold: 40 } },
          { name: 'Villain / Villainess Heir', stage: 1, resources: { gold: 320, renown: 20 } }
        ]
      },
      medieval: {
        id: 'medieval',
        name: 'Thornmarch Kingdoms',
        genre: 'Historical / Low-Fantasy Medieval',
        description: 'Gritty feudal kingdoms, knightly orders, mercenary companies, succession wars, and trade guilds.',
        defaultRules: 'Steel, winter logistics, oaths, marriage alliances, and reputation along trade roads decide the fate of houses.',
        narrationDirective: 'Narrate with grounded medieval realism: emphasize weather and road logistics, steel and shield craft, feudal oaths, heraldry, and political leverage.',
        lore: {
          premise: 'The old king has died without a clear heir, and the shires, great houses and Church maneuver for the crown. Magic has faded to folk charms and half-remembered relics. Plague, banditry and a rising rival realm test every oath.',
          canon: [
            'Society is feudal: king, great houses, knights, burghers, clergy and peasants.',
            'The Church holds land, courts and moral authority; heretic hunts are real.',
            'Magic is rare and feared: omens, charms and cursed relics, rarely seen in the open.',
            'Cities are chartered; guilds control crafts and trade.',
            'Warfare uses levies, men-at-arms, archers, sieges and mercenary companies.',
            'Disease, famine and winter are constant pressures.'
          ],
          rules: [
            'Social station decides what you can do; breaking it needs a patron, deed or scandal.',
            'Combat is dangerous; wounds, infection and equipment matter.',
            'Oaths and debts bind; reputations travel by rumor.',
            'Magic appears only as omens, charms, relics or unexplainable events.',
            'Supply, pay and morale decide wars as much as swords.'
          ],
          tone: 'Grounded, political, human-scale',
          tropes: ['Succession crisis', 'Squire to knight', 'Merchant guild intrigue', 'Plague village', 'Mercenary company']
        },
        calendar: { minutesPerDay: 1440, daysPerYear: 365, startYear: 1347 },
        progression: {
          name: 'Social & Martial Standing',
          baseNeed: 100,
          stages: [
            { name: 'Freeman / Squire' }, { name: 'Sworn Knight / Guild Master' },
            { name: 'Landed Baron / Captain' }, { name: 'Earl / Count' },
            { name: 'Duke / Warden' }, { name: 'Sovereign Monarch' }
          ]
        },
        traits: {
          labelA: 'Birthright & Vocation',
          labelB: 'Temperament',
          optionsA: [
            { id: 'HedgeKnight', name: 'Landless Hedge Knight', mult: 1.1, weight: 30 },
            { id: 'MerchantGuild', name: 'Guild Factor / Merchant', mult: 1.1, weight: 25 },
            { id: 'BastardNoble', name: 'Noble Bastard', mult: 1.2, weight: 20 },
            { id: 'SiegeEngineer', name: 'Master Siege & Bolt Smith', mult: 1.15, weight: 15 }
          ],
          optionsB: [
            { id: 'Pragmatic', name: 'Pragmatic & Shrewd', mult: 1.1, weight: 40 },
            { id: 'Chivalrous', name: 'Chivalrous & Inspiring', mult: 1.1, weight: 30 },
            { id: 'Ruthless', name: 'Ruthless & Feared', mult: 1.2, weight: 20 }
          ]
        },
        attributes: [
          { id: 'martial', name: 'Martial Prowess', base: 10 },
          { id: 'stewardship', name: 'Stewardship & Trade', base: 10 },
          { id: 'diplomacy', name: 'Diplomacy & Rhetoric', base: 10 },
          { id: 'intrigue', name: 'Spycraft & Intrigue', base: 10 }
        ],
        resources: [
          { id: 'silver', name: 'Silver Pennies', start: 120 },
          { id: 'gold_florins', name: 'Gold Florins', start: 5 },
          { id: 'levies', name: 'Men-at-Arms', start: 4 }
        ],
        factionRanks: ['Squire / Apprentice', 'Sworn Knight', 'Captain / Factor', 'Lord / Master', 'High Lord'],
        origins: [
          { name: 'Squire after a border skirmish', stage: 0, resources: { silver: 60, levies: 1 } },
          { name: 'Youngest son of a Baron', stage: 1, resources: { silver: 250, gold_florins: 8, levies: 6 } },
          { name: 'Free Company Lieutenant', stage: 1, resources: { silver: 180, levies: 12 } }
        ]
      },
      post_apocalyptic: {
        id: 'post_apocalyptic',
        name: 'Ruinborn Wasteland',
        genre: 'Post-Apocalyptic / Survival & Salvage',
        description: 'Scorched highways, sunken vaults, raider warlords, rare clean water/fuel, and fragile frontier settlements.',
        defaultRules: 'Scarcity, radiation/hazards, and faction alliances dictate survival; every expedition is a calculated gamble.',
        narrationDirective: 'Narrate with gritty wasteland survival realism: foreground scarcity of fuel/water/ammo, environmental hazards, makeshift gear, and tense settlement alliances.',
        lore: {
          premise: 'Forty years after the Ashfall, cities lie in ruins and the sky is a permanent haze. Survivors live in enclaves, roaming crews and convoys, trading water, scrap and ammunition. Pre-collapse vaults and facilities hold both salvation and the secrets of what went wrong.',
          canon: [
            'The Ashfall ended the old world; its cause is disputed (war, experiment, natural, unknown).',
            'Water, clean food, fuel, medicine and ammunition are the real currencies; scrap is the working one.',
            'Enclaves are walled communities with their own laws; convoys connect them; raiders prey on both.',
            'Dead zones and toxic belts block travel; guides and filters are valuable.',
            'Pre-collapse vaults, labs and caches remain, each with hazards and guards.',
            'Mutated fauna and rare mutated humans exist; some survive what would kill others.'
          ],
          rules: [
            'Scarcity is real; resources spent are gone and travel burns supplies.',
            'Exposure, infection and injury have lasting effects without medicine.',
            'Trust is rare; deals have terms, and betrayals have reasons.',
            'Tech is scavenged and fragile; it breaks and needs parts.',
            'Violence invites retaliation from crews and enclaves.'
          ],
          tone: 'Bleak but human, with moments of hope',
          tropes: ['Convoy escort', 'Vault expedition', 'Water raid', 'Enclave politics', 'Lone wanderer with a secret']
        },
        calendar: { minutesPerDay: 1440, daysPerYear: 365, startYear: 2148 },
        progression: {
          name: 'Wasteland Tier',
          baseNeed: 100,
          stages: [
            { name: 'Scrap Drifter' }, { name: 'Road Scavenger' }, { name: 'Ruin Runner' },
            { name: 'Warlord / Haven Warden' }, { name: 'Wasteland Legend' }
          ]
        },
        traits: {
          labelA: 'Wasteland Specialty',
          labelB: 'Survival Edge',
          optionsA: [
            { id: 'tinker', name: 'Scrap Tinker & Jury-Rigger', mult: 1.2, weight: 10 },
            { id: 'tracker', name: 'Ash Tracker & Marksman', mult: 1.15, weight: 10 },
            { id: 'medic', name: 'Field Medic & Chem-Brewer', mult: 1.15, weight: 9 }
          ],
          optionsB: [
            { id: 'iron_gut', name: 'Cast-Iron Stomach', mult: 1.15, weight: 10 },
            { id: 'cold_nerve', name: 'Cold Wasteland Nerve', mult: 1.15, weight: 9 }
          ]
        },
        attributes: [
          { id: 'grit', name: 'Grit & Endurance', base: 10 },
          { id: 'scavenging', name: 'Salvage & Tech', base: 10 },
          { id: 'aim', name: 'Marksmanship & Reflex', base: 10 },
          { id: 'streetwise', name: 'Wasteland Streetwise', base: 10 }
        ],
        resources: [
          { id: 'scrap', name: 'Scrap & Parts', start: 80 },
          { id: 'rations', name: 'Rations & Water', start: 12 },
          { id: 'fuel', name: 'Fuel Cells', start: 5 }
        ],
        factionRanks: ['Drifter', 'Scavenger', 'Outrider', 'Quartermaster', 'Haven Chief'],
        origins: [
          { name: 'Bunker Outcast', stage: 0, resources: { scrap: 60, rations: 14 } },
          { name: 'Convoy Mechanic', stage: 1, resources: { scrap: 150, rations: 10, fuel: 8 } },
          { name: 'Ruin Diver', stage: 0, resources: { scrap: 110, rations: 8, fuel: 4 } }
        ]
      },
      grimdark: {
        id: 'grimdark',
        name: 'Gravefire Crusade',
        genre: 'Grimdark / Bleak Warfare & Cursed Relics',
        description: 'Endless attrition wars, blighted provinces, ruthless orders, and ancient relics that demand a heavy price.',
        defaultRules: 'Power carries steep costs; betrayal, blight, and bleak compromises shape the world unless forged by iron will.',
        narrationDirective: 'Narrate with heavy grimdark atmosphere: emphasize bleak attrition, ash and blight, moral trade-offs, ruthless factions, and relics that exact a real toll.',
        lore: {
          premise: 'The gods have fallen silent and the Blight crawls across the continent, turning soldiers, beasts and land into horrors. Kingdoms send levies to the front under crusading banners while inquisitors, mercenary companies and cults pursue their own ends. Relics of the dead gods promise power at the cost of corruption.',
          canon: [
            'The Blight spreads through land and flesh; those touched change slowly and are shunned or hunted.',
            'The Crusade is a coalition of kingdoms, orders and mercenary companies of dubious unity.',
            'Relics of the fallen gods grant power and spread corruption; wielding one is a bargain.',
            'Inquisitors root out heresy and taint, often cruelly and sometimes wrongly.',
            'Cities are walled, starving and fractious; the front moves unpredictably.',
            'Mercenary companies sell loyalty by the season; desertion is common and punished.'
          ],
          rules: [
            'Corruption accumulates from relics, Blight contact and atrocities; its effects are lasting.',
            'Wounds, supply and morale decide fights; heroes are mortal.',
            'Moral choices rarely have clean outcomes; each carries a cost.',
            'Command, pay and loyalty are fragile; betrayals are plausible and often rational.',
            'Magic and miracles are rare, costly and unreliable.'
          ],
          tone: 'Bleak, brutal, morally gray',
          tropes: ['Lost battle', 'Relic with a price', 'Mercenary betrayal', 'Inquisitor\'s witch hunt', 'Desperate last stand']
        },
        calendar: { minutesPerDay: 1440, daysPerYear: 365, startYear: 666 },
        progression: {
          name: 'Bleak Rank',
          baseNeed: 115,
          stages: [
            { name: 'Ash Conscript' }, { name: 'Battle-Scarred Veteran' }, { name: 'Dread Captain' },
            { name: 'Ashen Sovereign' }
          ]
        },
        traits: {
          labelA: 'Grim Mark',
          labelB: 'Bleak Conviction',
          optionsA: [
            { id: 'ash_brand', name: 'Ashen Brand', mult: 1.25, weight: 8 },
            { id: 'iron_oath', name: 'Unforgiving Iron Oath', mult: 1.15, weight: 10 }
          ],
          optionsB: [
            { id: 'unbroken', name: 'Unbroken Will', mult: 1.2, weight: 9 },
            { id: 'cold_blade', name: 'Merciless Precision', mult: 1.15, weight: 9 }
          ]
        },
        attributes: [
          { id: 'ferocity', name: 'Ferocity & Arms', base: 11 },
          { id: 'endurance', name: 'Endurance', base: 11 },
          { id: 'cunning', name: 'Cunning & Dread', base: 10 }
        ],
        resources: [
          { id: 'war_crowns', name: 'War Crowns', start: 90 },
          { id: 'supplies', name: 'Bandages & Pitch', start: 8 }
        ],
        factionRanks: ['Conscript', 'Cutthroat', 'Flag-Bearer', 'War-Lord'],
        origins: [
          { name: 'Penitent Trench Blade', stage: 0, resources: { war_crowns: 50, supplies: 10 } },
          { name: 'Border Bastion Survivor', stage: 1, resources: { war_crowns: 160, supplies: 12 } }
        ]
      },
      urban_fantasy: {
        id: 'urban_fantasy',
        name: 'Midnight Veil City',
        genre: 'Urban Fantasy / Hidden Arcana & Night Courts',
        description: 'Hidden covens, spirit pacts, leyline wards, and nocturnal politics beneath modern city lights.',
        defaultRules: 'The Veil hides magic from ordinary mortals; blood pacts, spirit favors, and ward territory shape night affairs.',
        narrationDirective: 'Narrate with moody nocturnal urban fantasy: contrast modern streets and neon with hidden leylines, spirit bargains, coven politics, and keeping the Veil intact.',
        lore: {
          premise: 'Beneath the modern city is a hidden world kept secret by the Veil: spirits, practitioners, Courts that rule districts at night, and old bargains between them. Ordinary people sometimes see through the Veil and are pulled in. A thinning Veil threatens a collision between worlds.',
          canon: [
            'The Veil hides the supernatural from most people; those with Sight can perceive it.',
            'Courts (Night, Dawn, Iron, Tide and others) claim territory and enforce their own laws.',
            'Practitioners use rituals, charms and bargains; true power comes from deals, bloodlines or places of power.',
            'Wardens enforce the Veil\'s secrecy and arbitrate disputes between Courts.',
            'Spirits, fae, ghosts and other beings coexist uneasily with the mundane city.',
            'Mundane authorities (police, press, corporations) are unaware, deceived or quietly complicit.'
          ],
          rules: [
            'The Veil must hold; open displays of magic invite Warden attention.',
            'Bargains are binding; wording, price and consequences matter.',
            'Names, iron, salt, thresholds and invitations carry rules and power.',
            'Ordinary life (job, rent, relationships) is real pressure that interacts with the supernatural.',
            'Courts retaliate for insult or trespass; debts are remembered.'
          ],
          tone: 'Moody, witty, modern with uncanny menace',
          tropes: ['Bargain with a spirit', 'Night Court politics', 'Veil breach', 'Sensitive pulled in', 'Haunted location case']
        },
        calendar: { minutesPerDay: 1440, daysPerYear: 365, startYear: 2026 },
        progression: {
          name: 'Veil Initiation',
          baseNeed: 100,
          stages: [
            { name: 'Veil Initiate' }, { name: 'Ward Adept' }, { name: 'Court Arbiter' },
            { name: 'Arch-Mage / Night Regent' }
          ]
        },
        traits: {
          labelA: 'Arcane Tradition',
          labelB: 'Night Affinity',
          optionsA: [
            { id: 'sigil_craft', name: 'Sigil & Ward Craft', mult: 1.2, weight: 10 },
            { id: 'spirit_bond', name: 'Spirit & Shadow Pact', mult: 1.2, weight: 9 },
            { id: 'blood_rite', name: 'Crimson Rite', mult: 1.22, weight: 7 }
          ],
          optionsB: [
            { id: 'silver_tongue_uv', name: 'Court Diplomacy', mult: 1.12, weight: 10 },
            { id: 'veil_sight', name: 'Veil Sight', mult: 1.15, weight: 9 }
          ]
        },
        attributes: [
          { id: 'arcana', name: 'Arcana & Rituals', base: 10 },
          { id: 'agility', name: 'Evasion & Stealth', base: 10 },
          { id: 'influence', name: 'Court & Street Pull', base: 10 }
        ],
        resources: [
          { id: 'cash', name: 'Cash & Favors ($)', start: 600 },
          { id: 'aether', name: 'Aether Shards', start: 3 }
        ],
        factionRanks: ['Initiate', 'Enforcer', 'Ward Keeper', 'Regent'],
        origins: [
          { name: 'Midnight Courier', stage: 0, resources: { cash: 500, aether: 2 } },
          { name: 'Fallen Coven Scion', stage: 1, resources: { cash: 1200, aether: 5 } }
        ]
      },
      scifi: {
        id: 'scifi',
        name: 'Outer Rim Frontier',
        genre: 'Sci-Fi / Cybernetic Frontier',
        description: 'High-tech sectors, corporate syndicates, neural implants, starships, and tactical operations.',
        defaultRules: 'Cyberware heat, credit burn, and faction surveillance matter; tactical preparation outperforms reckless rushes.',
        narrationDirective: 'Narrate with crisp sci-fi & cybernetic precision: highlight telemetry, neural/implant feedback, syndicate leverage, sector hazards, and tactical trade-offs.',
        lore: {
          premise: 'Humanity spreads along a chain of jump gates controlled by megacorporations and colonial fleets. The Outer Rim is lawless: salvagers, smugglers, netrunners and syndicates scrape a living between hostile powers. An unexplained signal has begun to appear in the gate network.',
          canon: [
            'Jump gates link systems; each gate is owned or leased by a corporation or fleet.',
            'Megacorps dominate trade, security and data; colonial fleets enforce their own law.',
            'Cybernetic implants are common, regulated and sometimes illegal; full conversions exist.',
            'AI is restricted and feared; unregistered AIs are rare and hunted.',
            'Stations, ships and habitats have their own laws and factions.',
            'Alien artifacts and ancient ruins are rare and extremely valuable.'
          ],
          rules: [
            'Credits, fuel, parts and clearance control what you can do; running out has consequences.',
            'Hacking and ship systems require access, tools and risk; security fights back.',
            'Implants and gear need maintenance; illegal tech attracts attention.',
            'Corporate and fleet jurisdiction matter; crossing it has legal and violent costs.',
            'Space is unforgiving; vacuum, radiation and mistakes kill.'
          ],
          tone: 'Noir, tense, gritty with moments of wonder',
          tropes: ['Smuggler with a secret cargo', 'Netrunner heist', 'Corp betrayal', 'Salvaged AI', 'Mysterious signal']
        },
        calendar: { minutesPerDay: 1440, daysPerYear: 365, startYear: 2384 },
        progression: {
          name: 'Clearance & Augmentation Tier',
          baseNeed: 110,
          stages: [
            { name: 'Street / Cadet' }, { name: 'Field Operative' },
            { name: 'Chrome Specialist' }, { name: 'Vanguard Commander' }, { name: 'Sector Apex' }
          ]
        },
        traits: {
          labelA: 'Neural / Bio Baseline',
          labelB: 'Field Specialty',
          optionsA: [
            { id: 'synapse_link', name: 'Low-Latency Synapse', mult: 1.2, weight: 9 },
            { id: 'subdermal_weave', name: 'Subdermal Mesh', mult: 1.15, weight: 10 },
            { id: 'optic_suite', name: 'Tactical Ballistic Optics', mult: 1.15, weight: 9 }
          ],
          optionsB: [
            { id: 'netrunner', name: 'Netrunner Instinct', mult: 1.15, weight: 9 },
            { id: 'marksman', name: 'Ballistic Precision', mult: 1.1, weight: 10 },
            { id: 'smuggler', name: 'Smuggler & Pilot', mult: 1.15, weight: 8 }
          ]
        },
        attributes: [
          { id: 'reflex', name: 'Reflex', base: 10 },
          { id: 'tech', name: 'Tech', base: 10 },
          { id: 'cool', name: 'Cool', base: 10 }
        ],
        resources: [
          { id: 'credits', name: 'Credits', start: 500 },
          { id: 'cells', name: 'Power Cells', start: 10 }
        ],
        factionRanks: ['Contractor', 'Operative', 'Handler', 'Director', 'Syndicate Lead'],
        origins: [
          { name: 'Undercity Courier', stage: 0, resources: { credits: 450 } },
          { name: 'Ex-Corporate Analyst', stage: 1, resources: { credits: 900 } },
          { name: 'Deep-Space Salvager', stage: 1, resources: { credits: 650, cells: 15 } }
        ]
      },
      system_gates: {
        id: 'system_gates',
        name: 'Gate Raid Chronicles',
        genre: 'System Gates / Hunter & Dungeon Gates',
        description: 'Modern Earth transformed by dimensional Gates, mana-awakened Hunters, Guild politics, and Apex Entity threats.',
        defaultRules: 'Gates open unpredictably in cities and must be cleared before a Dungeon Breach occurs; Guilds compete for mining and raid rights.',
        narrationDirective: 'Narrate with modern urban-action immediacy: blend city streets, mana density, Hunter ranks, raid parties, Guild politics, and looming Dungeon Breach danger.',
        lore: {
          premise: 'Two decades ago the first Gate tore open over a major city. Some people awakened mana and became Hunters, and the Hunter Association now rates Gates and Hunters, licenses guilds and regulates loot. Unclosed Gates break and release monsters, so Hunters, governments and guilds live under the same ticking clock.',
          canon: [
            'Gates are rated E through S by danger and must be cleared before a Breach occurs.',
            'Awakened Hunters are rated E to S by measured mana and are licensed by the Association.',
            'Mana cores and monster materials power technology, medicine and weapons; guilds compete for raid rights.',
            'Most awakened are one class (fighter, mage, assassin, healer, tank, ranger or summoner); rare anomalies exist.',
            'Dungeons have bosses, instance rules and sometimes hidden objectives or twin-gate traps.',
            'Governments regulate Hunters as strategic assets; foreign powers poach them.'
          ],
          rules: [
            'Rank and class matter; raiding above one\'s rank is lethal without strategy, gear, numbers or luck.',
            'Raids need roles, supplies and exit plans; solo hunts are possible but risky.',
            'Loot, cores and fame are limited; guilds and the Association take cuts.',
            'Unreported anomalies, hidden abilities and illegal Gate access carry legal and criminal risk.',
            'A Gate Breach threatens the surrounding city and triggers emergency response.'
          ],
          tone: 'Modern action with tense urban realism',
          tropes: ['Low-rank to top', 'Twin gate', 'Hidden quest system', 'Guild recruitment', 'Gate Breach emergency']
        },
        calendar: { minutesPerDay: 1440, daysPerYear: 365, startYear: 2026 },
        progression: {
          name: 'Hunter Rank',
          baseNeed: 100,
          stages: [
            { name: 'E-Rank Awakened' }, { name: 'D-Rank Hunter' }, { name: 'C-Rank Hunter' },
            { name: 'B-Rank Elite' }, { name: 'A-Rank Strike Leader' }, { name: 'S-Rank National Asset' },
            { name: 'Transcendent Sovereign' }
          ]
        },
        traits: {
          labelA: 'Awakening Class',
          labelB: 'System Blessing',
          optionsA: [
            { id: 'Fighter', name: 'Vanguard Fighter', mult: 1.0, weight: 30 },
            { id: 'Assassin', name: 'Shadow Assassin', mult: 1.1, weight: 22 },
            { id: 'Mage', name: 'Elemental Mage', mult: 1.1, weight: 22 },
            { id: 'Healer', name: 'Support / Healer', mult: 1.0, weight: 16 },
            { id: 'Summoner', name: 'Sovereign Summoner', mult: 1.4, weight: 10 },
            { id: 'Ranger', name: 'Longshot Ranger', mult: 1.12, weight: 14 }
          ],
          optionsB: [
            { id: 'Standard', name: 'Fixed Awakening', mult: 0.9, weight: 60 },
            { id: 'Player', name: 'System Player', mult: 1.5, weight: 20 },
            { id: 'Regressor', name: 'Timeline Regressor', mult: 1.6, weight: 12 },
            { id: 'SovereignVessel', name: 'Sovereign Vessel', mult: 1.8, weight: 8 }
          ]
        },
        attributes: [
          { id: 'strength', name: 'Strength', base: 10 },
          { id: 'agility', name: 'Agility', base: 10 },
          { id: 'sense', name: 'Perception', base: 10 },
          { id: 'mana', name: 'Mana Capacity', base: 10 }
        ],
        resources: [
          { id: 'credits', name: 'Guild Credits ($)', start: 500 },
          { id: 'mana_cores', name: 'Mana Cores', start: 0 },
          { id: 'reputation', name: 'Association Fame', start: 5 }
        ],
        factionRanks: ['Porter', 'Strike Member', 'Vice-Master', 'Guild Master', 'National Authority'],
        origins: [
          { name: 'Bottom-rung E-Rank porter', stage: 0, resources: { credits: 200 } },
          { name: 'Twin-Gate Survivor', stage: 0, resources: { credits: 300, mana_cores: 1 } },
          { name: 'Major Guild Trainee', stage: 1, resources: { credits: 1500, reputation: 15 } },
          { name: 'Solo Blood-Gate Survivor', stage: 1, resources: { credits: 900, mana_cores: 2, reputation: 12 } }
        ]
      },
      tower_trials: {
        id: 'tower_trials',
        name: 'Ascent of the Spire',
        genre: 'Tower Trials / Floor Ascension',
        description: 'Ascend a colossal spire of floors with unique trial rules, Floor Guardians, and Ascendant Patron sponsors.',
        defaultRules: 'Every floor is governed by a test that rewards strategy, role synergy, and adaptability alongside raw strength.',
        narrationDirective: 'Narrate with high-stakes trial drama: frame scenes around floor test rules, team roles, guardian mechanics, Ascendant Patron reactions, and climbing momentum.',
        lore: {
          premise: 'The Spire rises beyond the clouds, floor upon floor, each with its own trial rules, enemies and rewards. Climbers enter to chase wishes, power or answers; Floor Guardians guard each floor and patron powers watch from above. Those who reach the summit are said to command anything.',
          canon: [
            'Each floor has a trial type (survival, hunt, team test, puzzle, duel, siege) with posted rules.',
            'Climbers channel Aetheric Current; techniques and roles are shaped by how it is used.',
            'A Floor Guardian guards every tenth floor and the final floor of each band; defeating one opens the next band.',
            'Ascendant Patrons grant gifts to chosen climbers in exchange for entertainment or loyalty.',
            'Ascendants have cleared high floors and wield great influence; Called are everyone else.',
            'Uncalled enter outside the normal rules and are watched, hunted or courted.'
          ],
          rules: [
            'Floor rules are binding; breaking them risks elimination, so rule-reading is a core skill.',
            'Team roles (vanguard, controller, tactician, scout, ranged) matter; solo climbers are rare and fragile.',
            'Patron gifts carry strings; accepting power creates obligations.',
            'Death in a trial is final unless a floor reward or relic says otherwise.',
            'Betrayal, bargaining and alliances are normal between climbers.'
          ],
          tone: 'Tense, strategic, serialized trial-by-trial',
          tropes: ['Rule-bending trial', 'Betrayal on a floor', 'Guardian boss fight', 'Patron bargain', 'Uncalled hunted by the Spire']
        },
        calendar: { minutesPerDay: 1440, daysPerYear: 365, startYear: 1 },
        progression: {
          name: 'Spire Tier',
          baseNeed: 110,
          stages: [
            { name: 'Tutorial Climber (F1–F10)' }, { name: 'Called Climber (F11–F30)' },
            { name: 'Elite Called (F31–F60)' }, { name: 'Upper Contender (F61–F99)' },
            { name: 'Summit Ascendant' }, { name: 'High Ascendant' }
          ]
        },
        traits: {
          labelA: 'Climber Position',
          labelB: 'Patron / Sigil',
          optionsA: [
            { id: 'Vanguard', name: 'Frontline Vanguard', mult: 1.1, weight: 28 },
            { id: 'FlowWeaver', name: 'Current Shaper', mult: 1.2, weight: 24 },
            { id: 'LumenWarden', name: 'Tactician / Lumen Warden', mult: 1.1, weight: 22 },
            { id: 'PikeAdept', name: 'Long-Range Pike Adept', mult: 1.15, weight: 18 },
            { id: 'Uncalled', name: 'Uncalled Anomaly', mult: 1.6, weight: 8 }
          ],
          optionsB: [
            { id: 'None', name: 'Unsponsored Climber', mult: 0.95, weight: 45 },
            { id: 'SwordSaint', name: 'Sword Saint Sponsor', mult: 1.35, weight: 25 },
            { id: 'Trickster', name: 'Chronicle Trickster Sponsor', mult: 1.4, weight: 20 }
          ]
        },
        attributes: [
          { id: 'combat', name: 'Combat Arts', base: 10 },
          { id: 'aether', name: 'Aetheric Current', base: 10 },
          { id: 'wits', name: 'Trial Strategy', base: 10 },
          { id: 'divinity', name: 'Patron Favor', base: 10 }
        ],
        resources: [
          { id: 'spire_points', name: 'Spire Points', start: 100 },
          { id: 'karma', name: 'Spire Karma', start: 10 }
        ],
        factionRanks: ['Challenger', 'Called', 'Team Leader', 'Ascendant', 'High Ascendant'],
        origins: [
          { name: 'Tutorial Survivor', stage: 0, resources: { spire_points: 150 } },
          { name: 'Spire-born Scion', stage: 1, resources: { spire_points: 600, karma: 20 } },
          { name: 'Gate-Breaker Uncalled', stage: 0, resources: { spire_points: 100 } }
        ]
      },
      seafaring: {
        id: 'seafaring',
        name: 'Tideborn Seas',
        genre: 'Seafaring Adventure / Pirate Age',
        description: 'Oceanic empires, pirate fleets, ancient sea-gods, cursed waters, and the hunt for the Drowned Crown.',
        defaultRules: 'Wind, current, hull integrity, and crew loyalty decide every voyage; the sea keeps no secrets forever.',
        narrationDirective: 'Narrate with salt-spray seafaring adventure: emphasize shipboard life, weather and navigation, naval combat, port intrigue, and the mystery of the deep.',
        lore: {
          premise: 'The Endless Ocean holds a thousand isles, dead empires beneath the waves, and the Drowned Crown said to command the tides themselves. Merchant companies, naval powers, pirate armadas and sea-god cults all hunt for it. Storms are alive, the deep remembers, and every voyage is a wager.',
          canon: [
            'Ships are rated by hull class, gun deck count, and enchantment tier; crews are bound by articles and shares.',
            'The Great Currents connect major ports; off-current waters hide ruins, monsters and pirate havens.',
            'Sea-gods and tide spirits bargain for worship, sacrifice or service; their marks appear on the chosen.',
            'The Admiralty, the Free Companies, the Corsair Courts and the Deep Cults are the four great powers.',
            'Navigation uses star charts, current maps, and tide-caller intuition; losing the way means death.',
            'Salvage, spice, rare timber and ancient relics drive the economy; the Crown would rewrite it all.'
          ],
          rules: [
            'Ship condition, supplies and crew morale are tracked; neglect sinks you faster than cannon.',
            'Storms, beasts and rival sails are daily threats; running is often wiser than fighting.',
            'Tide Marks grant power but bind the bearer to a sea-god\'s agenda; marks can be read by others.',
            'Port law, admiralty warrants and corsair codes create overlapping jurisdictions.',
            'The deep holds pressure, darkness and things that do not forgive.'
          ],
          tone: 'Salty, daring, mysterious with ancient dread',
          tropes: ['Storm chase', 'Port intrigue', 'Sunken ruin dive', 'Cursed treasure', 'Sea-god bargain']
        },
        calendar: { minutesPerDay: 1440, daysPerYear: 365, startYear: 1620 },
        progression: {
          name: 'Sea Rank',
          baseNeed: 100,
          stages: [
            { name: 'Deckhand' }, { name: 'Able Sailor' }, { name: 'Quartermaster / Gunner' },
            { name: 'Captain / Fleet Officer' }, { name: 'Admiral / Corsair Lord' }
          ]
        },
        traits: {
          labelA: 'Seafarer\'s Calling',
          labelB: 'Sea-God Mark',
          optionsA: [
            { id: 'navigator', name: 'Navigator\'s Instinct', mult: 1.15, weight: 10 },
            { id: 'gunner', name: 'Gunner\'s Eye', mult: 1.15, weight: 10 },
            { id: 'cutlass', name: 'Cutlass Footwork', mult: 1.1, weight: 10 },
            { id: 'shipwright', name: 'Shipwright\'s Hands', mult: 1.1, weight: 8 }
          ],
          optionsB: [
            { id: 'none', name: 'Unmarked', mult: 0.95, weight: 50 },
            { id: 'storm_touched', name: 'Storm-Touched', mult: 1.25, weight: 12 },
            { id: 'tide_caller', name: 'Tide-Caller Mark', mult: 1.3, weight: 10 },
            { id: 'deep_sight', name: 'Deep-Sight', mult: 1.2, weight: 10 }
          ]
        },
        attributes: [
          { id: 'seamanship', name: 'Seamanship & Command', base: 10 },
          { id: 'gunnery', name: 'Gunnery & Tactics', base: 10 },
          { id: 'survival', name: 'Survival & Swim', base: 10 },
          { id: 'tide_sense', name: 'Tide Sense', base: 10 }
        ],
        resources: [
          { id: 'coin', name: 'Trade Coin', start: 200 },
          { id: 'supplies', name: 'Ship Stores', start: 50 },
          { id: 'crew_loyalty', name: 'Crew Loyalty', start: 10 }
        ],
        factionRanks: ['Sailor', 'Bosun', 'Quartermaster', 'Captain', 'Fleet Commander'],
        origins: [
          { name: 'Press-Ganged Landsman', stage: 0, resources: { coin: 20, supplies: 10 } },
          { name: 'Merchant Apprentice', stage: 1, resources: { coin: 500, crew_loyalty: 10 } },
          { name: 'Corsair Rigger', stage: 0, resources: { coin: 150, crew_loyalty: 5 } }
        ]
      },
      time_timelines: {
        id: 'time_timelines',
        name: 'Reverse Timeline',
        genre: 'Regression / Returner & Time Travel',
        description: 'Sent back with foreknowledge, anchor points, and timeline gifts to change a doomed future.',
        defaultRules: 'Foreknowledge is a fading resource; every intervention diverges the timeline and creates new threats.',
        narrationDirective: 'Narrate with time-travel tension: contrast foreknowledge against butterfly effects, show anchor points and divergence, and make every choice feel like rewriting history.',
        lore: {
          premise: 'The end has already come — ash, silence, and the final enemy standing victorious. But a Timeline Anchor activated at the last moment, hurling consciousness back to a critical pivot point. Now the timeline is fluid: every choice ripples forward, anchor points stabilize key events, and the old future fights to reassert itself.',
          canon: [
            'The Return: consciousness arrives in a past body at a chosen anchor point with intact memories.',
            'Foreknowledge decays: the more the timeline diverges, the less reliable memories of the old future become.',
            'Anchor Points: fixed events that resist change; moving them requires immense effort or sacrifice.',
            'Timeline Gifts: unique abilities granted by the return — retained skills, intuition, paradox resistance.',
            'Paradox Entities: the timeline has antibodies; excessive divergence attracts correction.',
            'Other Returnees: some timelines have multiple returners with conflicting goals.'
          ],
          rules: [
            'Foreknowledge is an advantage, not a script; acting on it changes the outcome.',
            'Anchor points can be shifted but the timeline pushes back — expect resistance.',
            'Retained skills fade without practice; the body must relearn what the mind remembers.',
            'Revealing the return to the wrong person invites manipulation or elimination.',
            'Each death in a loop variant resets to the last anchor; memory persists, body does not.'
          ],
          tone: 'Urgent, calculative, haunting with hope',
          tropes: ['Waking up years earlier', 'Saving the lost loved one', 'Butterfly divergence', 'Anchor point battle', 'Paradox correction']
        },
        calendar: { minutesPerDay: 1440, daysPerYear: 365, startYear: 2020 },
        progression: {
          name: 'Timeline Mastery',
          baseNeed: 110,
          stages: [
            { name: 'First Return' }, { name: 'Anchor Stabilizer' }, { name: 'Divergence Architect' },
            { name: 'Paradox Weaver' }, { name: 'Timeline Sovereign' }
          ]
        },
        traits: {
          labelA: 'Return Gift',
          labelB: 'Anchor Focus',
          optionsA: [
            { id: 'foresight', name: 'Battle Foreknowledge', mult: 1.3, weight: 12 },
            { id: 'resource_mem', name: 'Hidden Resource Memory', mult: 1.2, weight: 10 },
            { id: 'political_hindsight', name: 'Political Hindsight', mult: 1.2, weight: 10 },
            { id: 'tech_recall', name: 'Technique Recall', mult: 1.15, weight: 12 },
            { id: 'anchor_sense', name: 'Timeline Anchor Sense', mult: 1.25, weight: 8 }
          ],
          optionsB: [
            { id: 'life', name: 'Save a Specific Life', mult: 1.0, weight: 30 },
            { id: 'prevent', name: 'Prevent a Catastrophe', mult: 1.1, weight: 25 },
            { id: 'build', name: 'Build a Better Future', mult: 1.15, weight: 20 },
            { id: 'truth', name: 'Uncover the True Cause', mult: 1.2, weight: 15 }
          ]
        },
        attributes: [
          { id: 'memory', name: 'Memory & Recall', base: 12 },
          { id: 'instinct', name: 'Instinct & Timing', base: 10 },
          { id: 'influence', name: 'Social Leverage', base: 10 },
          { id: 'paradox', name: 'Paradox Resistance', base: 8 }
        ],
        resources: [
          { id: 'anchor_points', name: 'Anchor Points', start: 3 },
          { id: 'divergence', name: 'Divergence Meter', start: 0 },
          { id: 'gold', name: 'Currency', start: 100 }
        ],
        factionRanks: ['Returned', 'Anchor Keeper', 'Divergence Agent', 'Timeline Architect'],
        origins: [
          { name: 'Final Battle Survivor', stage: 0, resources: { anchor_points: 2, gold: 50 } },
          { name: 'Prepared Returnee', stage: 1, resources: { anchor_points: 4, divergence: 10, gold: 300 } },
          { name: 'Reluctant Loop Walker', stage: 0, resources: { anchor_points: 1, gold: 20 } }
        ]
      },
      shounen: {
        id: 'shounen',
        name: 'Rising Star Academy',
        genre: 'Shounen / Action-Adventure',
        description: 'Young protagonists with rapid growth potential, team bonds, tournament arcs, and ever-rising stakes in a world where effort and determination override natural talent.',
        defaultRules: 'Growth through effort and battle is rapid; teamwork, resolve, and never-giving-up attitudes are the real power source. Rank is earned, not inherited.',
        narrationDirective: 'Write with shounen energy: highlight training arcs, team camaraderie, determination-fueled comebacks, tournament hype, and rivals who become friends. Keep the tone earnest, hot-blooded, and forward-moving.',
        lore: {
          premise: 'In a world where awakened abilities are ranked by academies and guilds, a new generation of students and rookies strives to climb from unknown to legend. Train hard, bond with teammates, face ever-stronger rivals, and never back down.',
          canon: [
            'Awakened abilities are ranked from lowest to highest; anyone can grow with training and determination.',
            'Academies, guilds and teams are the main social units; teamwork multiplies effectiveness.',
            'Tournaments, rank exams and boss raids are the proving grounds where reputations are made.',
            'Rivals push each other past their limits; today\u2019s enemy may be tomorrow\u2019s ally.',
            'A hidden final threat looms beyond the known ranks, waiting for the next generation to rise.'
          ],
          rules: [
            'Power grows through effort, training and combat experience — not just innate talent.',
            'Team bonds matter; a coordinated team beats a lone strong fighter.',
            'Ranks and exams gate progress; you must prove yourself to advance.',
            'Determination in a pinch can unlock a new level of ability (but has limits).',
            'Rivals and mentors both shape growth; respect them even in competition.'
          ],
          tone: 'Hot-blooded, earnest, fast-paced with rising stakes',
          tropes: ['Training arc', 'Tournament arc', 'Rival becomes friend', 'Hidden potential awakens', 'Never give up']
        },
        calendar: { minutesPerDay: 1440, daysPerYear: 365, startYear: 2026 },
        progression: {
          name: 'Rank',
          baseNeed: 100,
          stages: [
            { name: 'Rank F' }, { name: 'Rank E' }, { name: 'Rank D' },
            { name: 'Rank C' }, { name: 'Rank B' }, { name: 'Rank A' },
            { name: 'Rank S' }, { name: 'Transcendent' }
          ]
        },
        traits: {
          labelA: 'Awakened Gift',
          labelB: 'Fighter Spirit',
          optionsA: [
            { id: 'combat_instinct', name: 'Combat Instinct', mult: 1.2, weight: 10 },
            { id: 'spirit_sense', name: 'Spirit Sensing', mult: 1.15, weight: 9 },
            { id: 'rapid_growth', name: 'Rapid Growth Potential', mult: 1.25, weight: 8 }
          ],
          optionsB: [
            { id: 'teamwork', name: 'Team Coordination', mult: 1.15, weight: 10 },
            { id: 'willpower', name: 'Unbreakable Will', mult: 1.2, weight: 9 },
            { id: 'rival_drive', name: 'Rivalry Spark', mult: 1.1, weight: 10 }
          ]
        },
        attributes: [
          { id: 'strength', name: 'Strength', base: 10 },
          { id: 'agility', name: 'Agility', base: 10 },
          { id: 'stamina', name: 'Stamina', base: 10 },
          { id: 'spirit', name: 'Spirit', base: 10 }
        ],
        resources: [
          { id: 'spirit_points', name: 'Spirit Points', start: 100 },
          { id: 'team_bond', name: 'Team Bond', start: 10 }
        ],
        factionRanks: ['Rookie', 'Trainee', 'Member', 'Elite', 'Captain', 'Legend'],
        origins: [
          { name: 'Late Bloomer Student', stage: 0, resources: { spirit_points: 80, team_bond: 5 } },
          { name: 'Prodigy Transfer', stage: 1, resources: { spirit_points: 150, team_bond: 8 } },
          { name: 'Orphan with Hidden Gift', stage: 1, resources: { spirit_points: 200 } }
        ]
      }
    };