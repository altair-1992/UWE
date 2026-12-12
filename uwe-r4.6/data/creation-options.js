// Static option lists for the wizard (bond types, archetypes, starting options, per-preset extras). Data only.
// ------------------------------------------------------------
    const BOND_TYPES = ['wife', 'girlfriend', 'concubine', 'mistress', 'lover', 'spouse', 'ally', 'friend', 'mentor', 'rival', 'enemy', 'acquaintance'];
    const ROMANTIC_BOND_ROLES = new Set(['wife', 'girlfriend', 'concubine', 'mistress', 'lover', 'spouse']);
    const RELATIONSHIP_SUBTABS = [
      { id: 'ALL', icon: '💞', label: 'All Bonds' },
      { id: 'ROMANTIC', icon: '❤️', label: 'Romantic' },
      { id: 'SPOUSES', icon: '💍', label: 'Spouses & Partners' },
      { id: 'FAMILY', icon: '👨‍👩‍👧', label: 'Family & Children' },
      { id: 'FRIENDS_ALLIES', icon: '🤝', label: 'Friends & Allies' },
      { id: 'MENTORS', icon: '🎓', label: 'Mentors' },
      { id: 'RIVALS_ENEMIES', icon: '⚔️', label: 'Rivals & Enemies' },
      { id: 'OTHER', icon: '👥', label: 'Other Contacts' },
      { id: 'NPC_NETWORK', icon: '🕸️', label: 'NPC Network' },
      { id: 'FAMILY_TREE', icon: '🌳', label: 'Family Tree' },
      { id: 'LIFE_CYCLE', icon: '⌛', label: 'Life Cycle & Development' }
    ];


    const CORE_TEMPERAMENTS = [
      'Patient & Methodical', 'Impulsive & Instinctive', 'Warm-Hearted & Protective',
      'Aloof & Self-Reliant', 'Curious & Questioning', 'Proud & Competitive',
      'Diplomatic & Tactful', 'Blunt & Unfiltered', 'Playful & Mischievous',
      'Melancholic & Reflective', 'Optimistic & Resilient', 'Suspicious & Guarded',
      'Idealistic & Principled', 'Pragmatic & Unsentimental', 'Empathetic & Forgiving',
      'Ambitious & Intense', 'Rebellious & Independent', 'Disciplined & Composed',
      'Anxious but Resourceful', 'Charming & Sociable', 'Secretive & Watchful',
      'Bold & Impatient', 'Gentle & Thoughtful', 'Witty & Sardonic'
    ];

    const CORE_AMBITIONS = [
      'Discover who I am meant to become', 'Protect the people I call family',
      'Gain the freedom to choose my own path', 'Become respected on my own merits',
      'Build something that will outlast me', 'Find a place where I truly belong',
      'Uncover the secret behind my existence', 'Repay an old debt or kindness',
      'Prove that everyone who doubted me was wrong', 'Bring justice to someone wronged',
      'Explore every frontier beyond the known world', 'Create peace between rival powers',
      'Master a craft and leave a lasting legacy', 'Amass wealth and never be powerless again',
      'Break a system that keeps others down', 'Find the person or truth I have lost',
      'Atone for a mistake I cannot forget', 'Surpass the greatest living master',
      'Keep a dangerous promise at any cost', 'Live quietly without owing anyone',
      'Change the fate that has been written for me', 'Earn a throne, title, or position of influence',
      'Understand the world before it changes forever', 'Make my own legend rather than inherit one'
    ];

    const PERSONALITY_ARCHETYPES = [
      'Calculating Strategist',
      'Relentless Vanguard',
      'Wandering Rogue',
      'Stoic Sage',
      'Charismatic Diplomat',
      'Ruthless Opportunist',
      'Loyal Guardian',
      'Eccentric Innovator',
      'Exiled Heir',
      'Shadow Investigator',
      'Wandering Artisan',
      'Reluctant Sovereign',
      'Idealistic Reformer', 'Cynical Realist', 'Gentle Healer', 'Fearless Explorer',
      'Quiet Perfectionist', 'Reckless Daredevil', 'Patient Mentor', 'Trickster',
      'Haunted Veteran', 'Devoted Romantic', 'Ambitious Climber', 'Detached Observer',
      'Protective Older Sibling', 'Principled Outlaw', 'Curious Scholar', 'Reluctant Hero',
      'Silver-Tongued Negotiator', 'Survivor', 'Dreaming Inventor', 'Vengeful Avenger'
    ];

    const STARTING_BODY_OPTIONS = [
      'Lean & Nimble Frame',
      'Broad Martial Build',
      'Tempered Iron Constitution',
      'Fragile Scholar / Aether Frame',
      'Scarred Veteran Physique',
      'Cyber-Reinforced Chassis',
      'Resilient Wasteland Frame',
      'Graceful Noble / Court Frame'
    ];

    const STARTING_APTITUDE_OPTIONS = [
      'Keen Mind & Fast Deduction',
      'Sword & Combat Instinct',
      'Spiritual / Mana Sensitivity',
      'Silver Tongue & Persuasion',
      'Shadow Foot & Concealment',
      'Craft, Alchemy & Tinkering',
      'Relic & Danger Intuition',
      'Unbroken Willpower'
    ];

    const STARTING_TECHNIQUE_OPTIONS = [
      'Twin Blade Flow',
      'Shadow Step & Evasion',
      'Elemental Palm / Surge',
      'Iron Bastion Stance',
      'Insight & Perception Art',
      'Overclock / Tactical Pulse',
      'Herb & Elixir Craft',
      'Command & Rally Cry'
    ];

    const STARTING_PROFESSION_OPTIONS = [
      'Wanderer / Drifter',
      'Sword / Martial Disciple',
      'Scholar / Researcher',
      'Merchant / Broker',
      'Scout / Bounty Hunter',
      'Artisan / Smith / Alchemist',
      'Guard / Soldier / Operative',
      'Healer / Medic / Ritualist'
    ];

    const PRESET_CREATION_EXTRAS = {
      blank: {
        namingConvention: 'English',
        bodies: ['Balanced Adventurer Build', 'Lean & Agile Frame', 'Broad & Sturdy Frame', 'Worn Traveler Physique'],
        aptitudes: ['Adaptable Instinct', 'Sharp Deduction', 'Iron Resolve', 'Silver Tongue', 'Arcane & Relic Sense'],
        techniques: ['Quick Reflex Strike', 'Evasive Roll & Dash', 'Field First Aid', 'Tactical Assessment', 'Warding Chant'],
        professions: ['Wayfarer', 'Mercenary', 'Scholar', 'Artisan', 'Broker', 'Scout'],
        regions: ['Borderland Frontier', 'Free Port City', 'Shattered Ruins', 'Highland Pass'],
        places: ['Old Watch Inn', 'Market Square', 'Sunken Vault', 'Watchtower Gate']
      },
      cultivation: {
        namingConvention: 'Chinese',
        bodies: ['Nine-Yang Tempering Frame', 'Frost-Jade Meridian Vessel', 'Five-Element Mortal Body', 'Vajra Bone Physique', 'Lotus Spirit Vessel'],
        aptitudes: ['Heavenly Sword Root', 'Nine-Thunder Vein', 'Pure Lotus Spirit Root', 'Five-Element Root', 'Pill & Herb Nose'],
        techniques: ['Azure Cloud Sword Art', 'Five-Element Qi Breath', 'Thunder Palm Surge', 'Lotus Meridian Meditation', 'Step-on-Cloud Movement'],
        professions: ['Outer Sect Disciple', 'Alchemy Apprentice', 'Talisman & Array Craftsman', 'Spirit Beast Tamer', 'Rogue Pill Seeker'],
        regions: ['Azure Cloud Mountains', 'Shattered Dao Valley', 'Endless Spirit Sea', 'Heavenly Pillar Ridge'],
        places: ['Outer Disciple Courtyard', 'Pill Refinement Pavilion', 'Spirit Vein Cliff', 'Ancient Sword Tomb']
      },
      wuxia: {
        namingConvention: 'Chinese',
        bodies: ['Lithesome Wayfarer Frame', 'Steady Broad-Shoulder Build', 'Wind-Treader Physique', 'Weather-Beaten Frame'],
        aptitudes: ['Gale Lightness Art', 'Flowing River Saber', 'Wind-Listening Sense', 'Chivalric Sword Intuition'],
        techniques: ['Flowing River Saber', 'Willow-Breeze Lightness', 'Cloud-Sweeping Staff', 'Heart-Clearing Breath', 'Swift Dagger Parry'],
        professions: ['Wandering Swordsman', 'Innkeeper & Blade', 'Herbalist', 'Courier of Oaths', 'Scholar of Blades'],
        regions: ['Mist-Veiled Rivers', 'Bamboo Shadow Peaks', 'Frontier Pass', 'Lantern Town'],
        places: ['Dragonfly Ferry Inn', 'Bamboo Grove Pavilion', 'Sunset Pass', 'Old Swordsmith Shop']
      },
      isekai: {
        namingConvention: 'Japanese',
        bodies: ['Noble-Trained Sword Frame', 'Mana-Attuned Vessel', 'Reborn Nimble Frame', 'Courtier Stamina Frame'],
        aptitudes: ['All-Seeing Appraisal', 'Original Foreknowledge', 'Dual-Element Affinity', 'Spirit Summon Pact', 'Court & Trade Wit'],
        techniques: ['Aura Blade Slash', 'Arcane Sigil Bolt', 'Spirit Familiar Pact', 'Noble Riposte', 'Mana Ward Circle'],
        professions: ['Frontier Baron Heir', 'Academy Scholar', 'Magitek & Relic Tinker', 'Court Diplomat', 'Adventurer'],
        regions: ['Aethelgard Duchy', 'Royal Magic Academy', 'Whispering Border Marches', 'Sunspire Capital'],
        places: ['Frontier Manor', 'Grand Academy Gate', 'Arcane Archive', 'Royal Market Plaza']
      },
      medieval: {
        namingConvention: 'English',
        bodies: ['Chainmail-Hardened Build', 'Squire & Rider Frame', 'Burgher & Artisan Build', 'Battle-Tested Frame'],
        aptitudes: ['Shield & Longsword Drill', 'Feudal Steward & Trade', 'Rhetoric & Oathcraft', 'Night Recon & Spycraft'],
        techniques: ['Shield Wall & Thrust', 'Mounted Lance Charge', 'Crossbow & Volley Drill', 'Field Bandage & Splint', 'Parley & Fealty'],
        professions: ['Squire / Man-at-Arms', 'Hedge Knight', 'Guild Merchant', 'Siege & Smith Artisan', 'Bailiff / Scout'],
        regions: ['Borderland Earldom', 'King Highway', 'Ironwatch Marches', 'River Port Shire'],
        places: ['Keep Bailey', 'Wayfarer Arms Inn', 'Market Cross', 'Watchtower Outpost']
      },
      post_apocalyptic: {
        namingConvention: 'English',
        bodies: ['Wasteland Scavenger Frame', 'Rad-Hardened Survivor Build', 'Lean Runner Physique', 'Jury-Rigger Frame'],
        aptitudes: ['Scrap & Tech Salvage', 'Ash Tracking & Aim', 'Field Chem & Med Craft', 'Rad & Hazard Sense'],
        techniques: ['Jury-Rigged Burst', 'Cover & Flanking Dash', 'Rad-Flush & Field Stitch', 'Scrap Trap & Flare', 'Convoy Recon'],
        professions: ['Wasteland Scavenger', 'Convoy Mechanic', 'Ruin Diver', 'Field Medic', 'Outpost Quartermaster'],
        regions: ['Scorched Interstate', 'Sunken Metro Ruins', 'Ashfall Badlands', 'Rustwater Settlement'],
        places: ['Scrapyard Gate', 'Bunker Airlock', 'Rad-Shelter Bar', 'Water Condenser Tower']
      },
      grimdark: {
        namingConvention: 'English',
        bodies: ['Ash-Scarred Conscript Build', 'Iron-Clad Dread Frame', 'Hollow-Eyed Survivor Frame', 'Relic-Tainted Vessel'],
        aptitudes: ['Merciless Bladework', 'Blight & Dread Resistance', 'Ruthless Command', 'Forbidden Relic Lore'],
        techniques: ['Executioner Cleave', 'Trench Grapple & Strike', 'Ash-Ward Prayer', 'Cursed Edge Surge', 'Last-Stand Grit'],
        professions: ['Trench Conscript', 'Flag-Bearer', 'Relic Inquisitor', 'Mercenary Cutthroat', 'Ash-Healer'],
        regions: ['Blighted Trench Front', 'Ashen Citadel Wastes', 'Shattered Shrine', 'Bleak Supply Road'],
        places: ['Mud & Ash Redoubt', 'Ossuary Chapel', 'Siege Campfire', 'Iron Bastion Gate']
      },
      urban_fantasy: {
        namingConvention: 'English',
        bodies: ['Night-Runner Reflex Build', 'Ward-Touched Frame', 'Street-Smart Frame', 'Sigil-Marked Physique'],
        aptitudes: ['Veil Sight & Wards', 'Spirit & Shadow Bargains', 'Night-Court Diplomacy', 'Stealth & Urban Craft'],
        techniques: ['Sigil Ward Snap', 'Shadow-Step Alley Dash', 'Spirit Whisper', 'Charm & Glamour Ward', 'Emergency Banish'],
        professions: ['Midnight Courier', 'Ward & Sigil Fixer', 'Occult Broker', 'Night-Court Enforcer', 'Spirit Medium'],
        regions: ['Veil-Lit Downtown', 'Leyline Subway Hub', 'Old Cathedral Quarter', 'Midnight Night-Market'],
        places: ['Lantern Alley Cafe', 'Subway Leyline Node', 'Sanctum Bookshelf', 'Veil Crossing Bridge']
      },
      scifi: {
        namingConvention: 'English',
        bodies: ['Zero-G & Exo-Adapted Frame', 'Subdermal-Mesh Frame', 'Tactical Recon Build', 'Cyber-Linked Physique'],
        aptitudes: ['Low-Latency Synapse', 'Netrunner & Breach Instinct', 'Ballistic & Sensor Lock', 'Smuggler & Flight Craft'],
        techniques: ['Synapse Reflex Burst', 'ICE Breach & Spoof', 'Gyro-Stabilized Shot', 'Mag-Grapple & Dash', 'EMP & Shield Pulse'],
        professions: ['Frontier Operative', 'Netrunner / Hacker', 'Starship Mechanic', 'Smuggler / Pilot', 'Corp Security Contractor'],
        regions: ['Outer Rim Sector 9', 'Orbital Dockyard 4', 'Neon Sprawl District', 'Deep-Space Relay Belt'],
        places: ['Docking Bay 07', 'Data-Lounge Terminal', 'Hab-Block Promenade', 'Sensor Relay Outpost']
      },
      system_gates: {
        namingConvention: 'Korean',
        bodies: ['Mana-Touched Athletic Build', 'High-Reflex Striker Frame', 'Heavy Vanguard Physique', 'Awakened Sensor Frame'],
        aptitudes: ['Shadow Strike Instinct', 'Elemental Mana Surge', 'Gate Danger Sense', 'Tactical Raid Command', 'Support & Restoration'],
        techniques: ['Mana Edge Slash', 'Shadow Blink Step', 'Aegis Mana Barrier', 'Vitality Pulse', 'Target Lock Strike'],
        professions: ['E-Rank Porter', 'Raid Vanguard', 'Gate Scout', 'Healer / Medic', 'Guild Researcher'],
        regions: ['Metro Gate Sector', 'Red Zone Quarantine', 'Subway Breach District', 'Guild Tower Ward'],
        places: ['Awakening Center', 'Low-Rank Gate', 'Hunter Guild Lounge', 'Black Market Depot']
      },
      tower_trials: {
        namingConvention: 'Korean',
        bodies: ['Aether-Tuned Climber Frame', 'Agile Scout Frame', 'Heavy Vanguard Build', 'Anomalous Physique'],
        aptitudes: ['Trial Rule Intuition', 'Aetheric Flow Control', 'Team Tactics & Baiting', 'Long-Range Precision'],
        techniques: ['Aether Flare Slash', 'Warden Barrier Grid', 'Piercing Spear Thrust', 'Phase Step Dodge', 'Resonance Strike'],
        professions: ['Vanguard', 'Current Shaper', 'Lumen Warden', 'Pike Adept', 'Scout'],
        regions: ['Floor 1 Test Ground', 'Guardian Trial Floor', 'Aether River Tier', 'Ascendant Lounge'],
        places: ['Trial Registration Hall', 'Trial Arena', 'Aether Fountain', 'Climbing Shuttle Deck']
      },
      seafaring: {
        namingConvention: 'English',
        bodies: ['Sun-Browned Deckhand Frame', 'Wiry Rigging Climber', 'Broad Dockworker Build', 'Salt-Worn Sailor Physique'],
        aptitudes: ['Navigator\'s Instinct', 'Gunner\'s Eye', 'Cutlass Footwork', 'Shipwright\'s Hands', 'Tide Mark Resonance'],
        techniques: ['Chart Reading', 'Broadside Gunnery', 'Cutlass Riposte', 'Rigging Repair', 'Tide Whisper'],
        professions: ['Deckhand', 'Gunner\'s Mate', 'Navigator\'s Apprentice', 'Ship\'s Surgeon', 'Smuggler'],
        regions: ['Tideborn Free Ports', 'Coral Reef Archipelago', 'Stormbreak Strait', 'Pirate Haven Atolls'],
        places: ['Harbor Docks', 'Smugglers\' Tavern', 'Ship\'s Deck', 'Lighthouse Isle']
      },
      time_timelines: {
        namingConvention: 'English',
        bodies: ['Reverted Youthful Frame', 'Weak Academy Student Build', 'Pre-Training Physique', 'Unscarred Frame'],
        aptitudes: ['Battle Foreknowledge', 'Hidden Resource Memory', 'Political Hindsight', 'Technique Recall'],
        techniques: ['Remembered Sword Form', 'Lost Breathing Method', 'Ambush Reading', 'Trade Route Timing', 'Weakness Strike'],
        professions: ['Academy Student', 'Guard Recruit', 'Merchant Apprentice', 'Newcomer Adventurer', 'Noble Heir'],
        regions: ['Capital Academy District', 'Frontier Border Town', 'Royal Road Market', 'Doomed City'],
        places: ['Academy Dormitory', 'Guild Registration Hall', 'Old Family Estate', 'Frontier Gate']
      },
      shounen: {
        namingConvention: 'Japanese',
        bodies: ['Athletic Student Build', 'Lean Martial Frame', 'Broad Shouldered Build', 'Trained Fighter Physique'],
        aptitudes: ['Combat Instinct', 'Spirit Sensing', 'Rapid Growth Potential', 'Team Coordination', 'Unbreakable Will'],
        techniques: ['Flash Step', 'Elemental Strike', 'Guard Break', 'Team Combo Finisher', 'Determination Surge'],
        professions: ['Student', 'Rookie Hunter', 'Guild Apprentice', 'Academy Trainee', 'Junior Adventurer'],
        regions: ['Capital City District', 'Training Grounds', 'Guild Headquarters', 'Dungeon Entrance Zone'],
        places: ['Classroom 3-A', 'Training Hall', 'Guild Lobby', 'Adventurer Registration Desk']
      }
    };