// Per-genre UI wording. Keyed by preset id; falls back to `generic`. Data only.
// ------------------------------------------------------------
    function GENRE_UI_DICTIONARY_BASE_TOPICS() {
      return [
        { id: '01', icon: '🌐', alias: 'Preset', name: 'Genre & Pacing', hint: 'Choose world ruleset and story cadence.' },
        { id: '02', icon: '⚖️', alias: 'Canon', name: 'World Rules', hint: 'Core laws, faction dynamics, and world canon.' },
        { id: '03', icon: '✨', alias: 'Aptitude', name: 'Body, Aptitude & Arts', hint: 'Starting body, aptitude, personality, profession, and arts.' },
        { id: '04', icon: '🧭', alias: 'Atlas', name: 'Starting Locale', hint: 'Initial region, city, or sector.' },
        { id: '05', icon: '🎭', alias: 'Hero', name: 'Identity & Persona', hint: 'Name, age, archetype, and ambition.' },
        { id: '06', icon: '🏷️', alias: 'Origin', name: 'Origin & Faction', hint: 'Starting background and faction rank.' },
        { id: '07', icon: '🏛️', alias: 'Lineage', name: 'House & Bonds', hint: 'Clan/crew name, companions, and ventures.' },
        { id: '08', icon: '🎬', alias: 'Hook', name: 'Opening Scene', hint: 'Initial situation and lore notes.' }
      ];
    }

    const GENRE_UI_DICTIONARY = {
      generic: {
        skinBadge: 'SANDBOX // CORE',
        emblem: '❖',
        setupTitle: 'Create World & Protagonist',
        setupSub: 'Select a genre preset or custom world, define your starting origin, and launch your story.',
        statusTitle: 'Character & World Status',
        statusSub: 'Attributes, progression, standing, ventures, and chronicle milestones.',
        atlasTitle: 'World Atlas & Geography',
        atlasSub: 'Mapped locales, travel routes, and regional control.',
        codexTitle: 'Codex & Entities',
        codexSub: 'Discovered people, factions, places, and relics.',
        archiveTitle: 'Chronicle & Archive',
        archiveSub: 'Recorded turns, milestones, and story history.',
        navIcons: { Story: '📖', Status: '📜', Atlas: '🧭', Codex: '📕', Archive: '🗃️' },
        navLabels: { Story: 'Story', Status: 'Status', Atlas: 'Atlas', Codex: 'Codex', Archive: 'Archive' },
        statusLabels: {
          identityHeading: '✦ IDENTITY & PERSONA',
          vitalsHeading: '✦ VITALS & RESOURCES',
          detailsHeading: '✦ APTITUDES, GEAR & BONDS',
          xpLabel: 'XP',
          locLabel: 'Location'
        },
        statusTabs: [
          { id: 'OVERVIEW', icon: '📊', label: 'Overview' },
          { id: 'DETAILS', icon: '🎒', label: 'Gear & Bonds' },
          { id: 'RELATIONSHIPS', icon: '💞', label: 'Lovers & Bonds' },
          { id: 'HOUSE', icon: '🏛️', label: 'House & Assets' },
          { id: 'TRIBULATION', icon: '⚖️', label: 'Canon & Laws' },
          { id: 'CHRONICLE', icon: '🏅', label: 'Milestones' },
          { id: 'SKILLS_GEAR', icon: '⚔️', label: 'Arsenal & Arts' },
          { id: 'CONTRACTS', icon: '📜', label: 'Goals & Vows' }
        ],
        codexTabs: [
          { id: 'LIBRARY', icon: '📘', label: 'Entities' },
          { id: 'GALLERY', icon: '🤝', label: 'Bonds & Kin' },
          { id: 'LEDGER', icon: '📦', label: 'Gear & Arts' },
          { id: 'LOCATIONS', icon: '🧭', label: 'Places' },
          { id: 'FACTIONS', icon: '🏛️', label: 'Factions' },
          { id: 'RUMORS', icon: '🗝️', label: 'Secrets & Lore' }
        ],
        atlasTabs: [
          { id: 'CHART', icon: '🧭', label: 'Survey Chart' },
          { id: 'MAP', icon: '🗺️', label: 'Map View' },
          { id: 'GEOGRAPHY', icon: '🌍', label: 'Geography' },
          { id: 'ROUTES', icon: '🛤️', label: 'Travel Routes' },
          { id: 'DOMAINS', icon: '🏴', label: 'Controllers' },
          { id: 'LOG_PLACE', icon: '➕', label: 'Log Locale' }
        ],
        archiveTabs: [
          { id: 'TIMELINE', icon: '🕒', label: 'Timeline' },
          { id: 'CATEGORIES', icon: '🏅', label: 'Milestones' },
          { id: 'PLACES', icon: '🗺️', label: 'Atlas Log' },
          { id: 'CHRONICLE_STATS', icon: '📈', label: 'World Pulse' },
          { id: 'BONDS_LOG', icon: '💞', label: 'Bond Ledger' },
          { id: 'MEMORY_RECAPS', icon: '🧠', label: 'Memory & Recaps' }
        ],
        archiveLabels: {
          turnPrefix: 'TURN',
          beginLabel: 'Opening Scene',
          categoryHeading: 'Milestones'
        },
        gridTopics: GENRE_UI_DICTIONARY_BASE_TOPICS()
      },
      cultivation: {
        skinBadge: 'HEAVENLY DAO // XIANXIA',
        emblem: '☯',
        setupTitle: 'Forge Dao Path & Sect Roots',
        setupSub: 'Shape your spiritual root, constitution, sect standing, and immortal ambition.',
        statusTitle: 'Dao Cultivation & Sect Status',
        statusSub: 'Realm stage, Qi accumulation, spiritual roots, and tribulation readiness.',
        atlasTitle: 'Immortal Realms & Sect Atlas',
        atlasSub: 'Discovered peaks, spirit veins, secret realms, and borders.',
        codexTitle: 'Dao Codex & Records',
        codexSub: 'Cultivators, sects, spirit beasts, and treasures.',
        archiveTitle: 'Dao Chronicle & Breakthroughs',
        archiveSub: 'Recorded cultivation turns, breakthroughs, and milestones.',
        navIcons: { Story: '🪷', Status: '☯️', Atlas: '⛰️', Codex: '🎋', Archive: '📿' },
        navLabels: { Story: 'Dao Path', Status: 'Realm', Atlas: 'Realms', Codex: 'Scrolls', Archive: 'Annals' },
        statusLabels: {
          identityHeading: '☯ DAO HEART & SECT ROOTS',
          vitalsHeading: '☯ MERIDIANS, QI & ELIXIRS',
          detailsHeading: '☯ SPIRITUAL ROOT, TREASURES & KARMA',
          xpLabel: 'Qi',
          locLabel: 'Spirit Domain'
        },
        statusTabs: [
          { id: 'OVERVIEW', icon: '☯️', label: 'Dao Realm' },
          { id: 'DETAILS', icon: '📿', label: 'Roots & Arts' },
          { id: 'RELATIONSHIPS', icon: '💞', label: 'Dao Lovers & Kin' },
          { id: 'HOUSE', icon: '🏯', label: 'Clan & Veins' },
          { id: 'TRIBULATION', icon: '⚡', label: 'Tribulation & Karma' },
          { id: 'CHRONICLE', icon: '🪷', label: 'Dao Deeds' },
          { id: 'MERIDIANS', icon: '🌀', label: 'Meridians & Qi' },
          { id: 'DAO_HEART', icon: '🏮', label: 'Dao Heart & Vows' }
        ],
        codexTabs: [
          { id: 'SCROLLS', icon: '🎋', label: 'Scrolls & Dao' },
          { id: 'TREASURES', icon: '💎', label: 'Spirit Treasures' },
          { id: 'SECTS', icon: '🏯', label: 'Sects & Beasts' },
          { id: 'COMPANIONS', icon: '🌸', label: 'Dao Bonds' },
          { id: 'PILLS_ORES', icon: '🧪', label: 'Pills & Ores' },
          { id: 'ANCIENT_RELICS', icon: '⚡', label: 'Heavenly Relics' }
        ],
        atlasTabs: [
          { id: 'CHART', icon: '⛰️', label: 'Spirit Peaks' },
          { id: 'MAP', icon: '🗺️', label: 'Spirit Map' },
          { id: 'GEOGRAPHY', icon: '🌍', label: 'Spirit Geography' },
          { id: 'ROUTES', icon: '🌫️', label: 'Spirit Veins' },
          { id: 'DOMAINS', icon: '🏯', label: 'Sect Domains' },
          { id: 'LOG_PLACE', icon: '➕', label: 'Mark Peak / Realm' }
        ],
        archiveTabs: [
          { id: 'HEAVENLY LOG', icon: '🪷', label: 'Dao Log' },
          { id: 'BREAKTHROUGHS', icon: '⚡', label: 'Breakthroughs' },
          { id: 'PLACES', icon: '⛰️', label: 'Spirit Peaks' },
          { id: 'CHRONICLE_STATS', icon: '☯️', label: 'Realm Ledger' },
          { id: 'BONDS_LOG', icon: '🌸', label: 'Dao Companions' },
          { id: 'MEMORY_RECAPS', icon: '📿', label: 'Scripture Recaps' }
        ],
        archiveLabels: {
          turnPrefix: 'CHAPTER',
          beginLabel: 'Seclusion & Entry into the World',
          categoryHeading: 'Dao Breakthroughs & Milestones'
        },
        gridTopics: [
          { id: '01', icon: '☯️', alias: 'Realm', name: 'Dao & Cadence', hint: 'Cultivation world preset and pacing.' },
          { id: '02', icon: '⚡', alias: 'Heavenly Law', name: 'Dao & Sect Rules', hint: 'Tribulations, realm suppression, and sect laws.' },
          { id: '03', icon: '🪷', alias: 'Dao Root', name: 'Root & Physique', hint: 'Spiritual root, body constitution, and arts.' },
          { id: '04', icon: '⛰️', alias: 'Territory', name: 'Mountain & Domain', hint: 'Starting sect peak, city, or wildland.' },
          { id: '05', icon: '🧘', alias: 'Daoist', name: 'Name & Dao Heart', hint: 'Identity, temperament, and supreme ambition.' },
          { id: '06', icon: '🏯', alias: 'Pedigree', name: 'Origin & Sect Rank', hint: 'Starting background and sect standing.' },
          { id: '07', icon: '💎', alias: 'Clan & Dao', name: 'Clan, Companion & Assets', hint: 'Bloodline clan, Dao companions, and spirit veins.' },
          { id: '08', icon: '📜', alias: 'Prelude', name: 'Opening & Scriptures', hint: 'First scene notes and scripture hooks.' }
        ]
      },
      hunter_gate: {
        skinBadge: 'MANA GATE // AWAKENED',
        emblem: '⚔',
        setupTitle: 'Awaken Hunter Profile & Gate Assignment',
        setupSub: 'Lock in your awakened class, system blessing, guild standing, and raid zone.',
        statusTitle: 'Hunter Status & Mana Profile',
        statusSub: 'Hunter rank, raid mastery, stats, cores, and guild standing.',
        atlasTitle: 'Gate Radar & Sector Map',
        atlasSub: 'Tracked Gates, raid zones, guild wards, and break alerts.',
        codexTitle: 'Hunter Codex & Dossiers',
        codexSub: 'Awakened hunters, guilds, dungeon beasts, and artifacts.',
        archiveTitle: 'Raid Log & Rank Milestones',
        archiveSub: 'Recorded raids, rank-ups, and career milestones.',
        navIcons: { Story: '🗡️', Status: '💠', Atlas: '📡', Codex: '🛡️', Archive: '🏅' },
        navLabels: { Story: 'Raids', Status: 'Hunter', Atlas: 'Gates', Codex: 'Dossier', Archive: 'Records' },
        statusLabels: {
          identityHeading: '💠 HUNTER CLASS & BLESSING',
          vitalsHeading: '💠 STATS, MANA & CREDITS',
          detailsHeading: '💠 CLASS TRAITS, ARTIFACTS & GUILD',
          xpLabel: 'Mastery',
          locLabel: 'Zone'
        },
        statusTabs: [
          { id: 'OVERVIEW', icon: '💠', label: 'Hunter Card' },
          { id: 'DETAILS', icon: '🗡️', label: 'Gear & Skills' },
          { id: 'RELATIONSHIPS', icon: '💞', label: 'Partners & Bonds' },
          { id: 'HOUSE', icon: '🏢', label: 'Guild & Assets' },
          { id: 'TRIBULATION', icon: '🌀', label: 'Gate Resonance' },
          { id: 'CHRONICLE', icon: '🏅', label: 'Raid Honors' },
          { id: 'SYSTEM_WINDOW', icon: '🪟', label: 'System Window' },
          { id: 'RAID_GEAR', icon: '🛡️', label: 'Cores & Loadout' }
        ],
        codexTabs: [
          { id: 'HUNTERS', icon: '🗡️', label: 'Hunters' },
          { id: 'BEASTS', icon: '🐉', label: 'Gate Beasts' },
          { id: 'GUILDS', icon: '🏢', label: 'Guilds & Cores' },
          { id: 'GATES', icon: '🌀', label: 'Raid Zones' },
          { id: 'ARTIFACTS', icon: '🔮', label: 'Dungeon Relics' },
          { id: 'ALERTS', icon: '🚨', label: 'Break Alerts' }
        ],
        atlasTabs: [
          { id: 'CHART', icon: '📡', label: 'Gate Radar' },
          { id: 'MAP', icon: '🗺️', label: 'Gate Map' },
          { id: 'GEOGRAPHY', icon: '🌍', label: 'Gate & Sector Geography' },
          { id: 'ROUTES', icon: '🚇', label: 'Transit & Wards' },
          { id: 'DOMAINS', icon: '🏢', label: 'Guild Jurisdictions' },
          { id: 'LOG_PLACE', icon: '➕', label: 'Log Gate / Zone' }
        ],
        archiveTabs: [
          { id: 'RAID LOG', icon: '⚔️', label: 'Raid Log' },
          { id: 'RANK UPS', icon: '🏅', label: 'Rank-Ups' },
          { id: 'PLACES', icon: '📡', label: 'Gate Zones' },
          { id: 'CHRONICLE_STATS', icon: '📊', label: 'Hunter Metrics' },
          { id: 'BONDS_LOG', icon: '🤝', label: 'Strike Party' },
          { id: 'MEMORY_RECAPS', icon: '💾', label: 'Mission Recaps' }
        ],
        archiveLabels: {
          turnPrefix: 'WAVE',
          beginLabel: 'Gate Awakening',
          categoryHeading: 'Rank-Ups & Raid Milestones'
        },
        gridTopics: GENRE_UI_DICTIONARY_BASE_TOPICS()
      },
      tower_climbing: {
        skinBadge: 'SPIRE ASCENT // TRIALS',
        emblem: '🗼',
        setupTitle: 'Enter the Spire & Choose Position',
        setupSub: 'Set your climber role, constellation sponsor, floor entry, and ascent goal.',
        statusTitle: 'Climber Status & Spire Telemetry',
        statusSub: 'Floor tier, trial progress, attributes, and sponsor standing.',
        atlasTitle: 'Spire Floors & Trial Map',
        atlasSub: 'Cleared floors, guardian zones, and hidden trials.',
        codexTitle: 'Spire Codex & Fables',
        codexSub: 'Constellations, rankers, floor guardians, and relics.',
        archiveTitle: 'Ascent Log & Floor Milestones',
        archiveSub: 'Recorded floor trials, fables, and milestones.',
        navIcons: { Story: '🗼', Status: '✨', Atlas: '🪜', Codex: '🌌', Archive: '🏆' },
        navLabels: { Story: 'Ascent', Status: 'Climber', Atlas: 'Floors', Codex: 'Fables', Archive: 'Trials' },
        statusLabels: {
          identityHeading: '✨ CLIMBER POSITION & SPONSOR',
          vitalsHeading: '✨ SHINSU, STATS & COINS',
          detailsHeading: '✨ STIGMA, RELICS & ALLIES',
          xpLabel: 'Trial XP',
          locLabel: 'Floor'
        },
        statusTabs: [
          { id: 'OVERVIEW', icon: '🪜', label: 'Climber' },
          { id: 'DETAILS', icon: '🌌', label: 'Stigma & Relics' },
          { id: 'RELATIONSHIPS', icon: '💞', label: 'Allies & Lovers' },
          { id: 'HOUSE', icon: '🏰', label: 'Team & Points' },
          { id: 'TRIBULATION', icon: '⚖️', label: 'Spire Rules' },
          { id: 'CHRONICLE', icon: '🏆', label: 'Floor Clears' },
          { id: 'SPONSOR_FABLE', icon: '🌟', label: 'Constellation' },
          { id: 'TRIAL_LOADOUT', icon: '🎒', label: 'Trial Gear' }
        ],
        codexTabs: [
          { id: 'CLIMBERS', icon: '🧗', label: 'Climbers' },
          { id: 'SPONSORS', icon: '🌟', label: 'Sponsors' },
          { id: 'RELICS', icon: '🔮', label: 'Floor Relics' },
          { id: 'FLOORS', icon: '🪜', label: 'Spire Floors' },
          { id: 'GUARDIANS', icon: '🐉', label: 'Guardians' },
          { id: 'FABLES_BOOK', icon: '📜', label: 'Recorded Fables' }
        ],
        atlasTabs: [
          { id: 'CHART', icon: '🪜', label: 'Floor Map' },
          { id: 'MAP', icon: '🗺️', label: 'Floor Map' },
          { id: 'GEOGRAPHY', icon: '🌍', label: 'Floor Geography' },
          { id: 'ROUTES', icon: '🌀', label: 'Warp & Trial Gates' },
          { id: 'DOMAINS', icon: '🏰', label: 'Floor Rulers' },
          { id: 'LOG_PLACE', icon: '➕', label: 'Log Floor / Zone' }
        ],
        archiveTabs: [
          { id: 'FLOOR LOG', icon: '🪜', label: 'Floor Log' },
          { id: 'FABLES', icon: '🏆', label: 'Fables & Clears' },
          { id: 'PLACES', icon: '🗼', label: 'Ascent Map' },
          { id: 'CHRONICLE_STATS', icon: '📈', label: 'Spire Standing' },
          { id: 'BONDS_LOG', icon: '💞', label: 'Team & Sponsors' },
          { id: 'MEMORY_RECAPS', icon: '🌌', label: 'Ascent Recaps' }
        ],
        archiveLabels: {
          turnPrefix: 'FLOOR',
          beginLabel: 'Spire Admission',
          categoryHeading: 'Floor Clears & Milestones'
        },
        gridTopics: GENRE_UI_DICTIONARY_BASE_TOPICS()
      },
      isekai: {
        skinBadge: 'ROYAL ARCANA // OTHERWORLD',
        emblem: '👑',
        setupTitle: 'Reincarnate & Claim Noble Fate',
        setupSub: 'Define your otherworld gift, elemental circle, house standing, and royal arc.',
        statusTitle: 'Noble & Arcana Status',
        statusSub: 'Mana circle, aura tier, house prestige, and domains.',
        atlasTitle: 'Kingdom Atlas & Fief Map',
        atlasSub: 'Royal capital, academies, fiefs, and demon borders.',
        codexTitle: 'Arcana Codex & Nobility',
        codexSub: 'Nobles, mages, spirit pacts, and grimoires.',
        archiveTitle: 'Royal Chronicle & Fate Log',
        archiveSub: 'Recorded episodes, turning points, and milestones.',
        navIcons: { Story: '🪄', Status: '👑', Atlas: '🏰', Codex: '📜', Archive: '🕰️' },
        navLabels: { Story: 'Chapter', Status: 'Noble', Atlas: 'Realm Map', Codex: 'Grimoire', Archive: 'Chronicle' },
        statusLabels: {
          identityHeading: '👑 LINEAGE, GIFT & AFFINITY',
          vitalsHeading: '👑 MANA CIRCLES, AURA & GOLD',
          detailsHeading: '👑 RELICS, PACTS & COURTS',
          xpLabel: 'Mastery',
          locLabel: 'Domain'
        },
        statusTabs: [
          { id: 'OVERVIEW', icon: '👑', label: 'Noble Status' },
          { id: 'DETAILS', icon: '🪄', label: 'Magic & Relics' },
          { id: 'RELATIONSHIPS', icon: '💞', label: 'Consorts & Bonds' },
          { id: 'HOUSE', icon: '🏰', label: 'House & Fiefs' },
          { id: 'TRIBULATION', icon: '🔮', label: 'Fate & Court' },
          { id: 'CHRONICLE', icon: '📜', label: 'Royal Deeds' },
          { id: 'ARCANA_CIRCLES', icon: '✨', label: 'Circles & Aura' },
          { id: 'COURT_STANDING', icon: '⚜️', label: 'Court & Titles' }
        ],
        codexTabs: [
          { id: 'NOBLES', icon: '👑', label: 'Nobles & Kin' },
          { id: 'GRIMOIRES', icon: '📖', label: 'Grimoires & Arts' },
          { id: 'FACTIONS', icon: '⚜️', label: 'Courts & Fiefs' },
          { id: 'FIEFS', icon: '🏰', label: 'Realm Estates' },
          { id: 'SPIRIT_PACTS', icon: '🦊', label: 'Spirit Pacts' },
          { id: 'ROYAL_DECREES', icon: '📜', label: 'Decrees & Lore' }
        ],
        atlasTabs: [
          { id: 'CHART', icon: '🏰', label: 'Kingdom Map' },
          { id: 'MAP', icon: '🗺️', label: 'Kingdom Map' },
          { id: 'GEOGRAPHY', icon: '🌍', label: 'Kingdom Geography' },
          { id: 'ROUTES', icon: '🛣️', label: 'Royal Roads' },
          { id: 'DOMAINS', icon: '⚜️', label: 'Noble Fiefs' },
          { id: 'LOG_PLACE', icon: '➕', label: 'Log Fief / City' }
        ],
        archiveTabs: [
          { id: 'EPISODES', icon: '📜', label: 'Episodes' },
          { id: 'FATE LOG', icon: '🕰️', label: 'Fate & Deeds' },
          { id: 'PLACES', icon: '🏰', label: 'Fiefs & Cities' },
          { id: 'CHRONICLE_STATS', icon: '👑', label: 'Court Influence' },
          { id: 'BONDS_LOG', icon: '💞', label: 'Consorts & Allies' },
          { id: 'MEMORY_RECAPS', icon: '📖', label: 'Chronicle Recaps' }
        ],
        archiveLabels: {
          turnPrefix: 'SCENE',
          beginLabel: 'Reincarnation Awakening',
          categoryHeading: 'Turning Points & Milestones'
        },
        gridTopics: GENRE_UI_DICTIONARY_BASE_TOPICS()
      },
      medieval: {
        skinBadge: 'IRON & CROWN // REALM',
        emblem: '🛡️',
        setupTitle: 'Swear Oath & Take the Field',
        setupSub: 'Shape your birthright, lordship or guild, border holding, and campaign oath.',
        statusTitle: 'Lordship, Martial & House Status',
        statusSub: 'Standing, levies, coin, honor, and holding deeds.',
        atlasTitle: 'Realm Map & Trade Roads',
        atlasSub: 'Keeps, towns, marches, and supply routes.',
        codexTitle: 'Heraldry Codex & Houses',
        codexSub: 'Lords, knights, guilds, and notable holdings.',
        archiveTitle: 'Campaign Annals & Deeds',
        archiveSub: 'Recorded days, battles, treaties, and milestones.',
        navIcons: { Story: '⚔️', Status: '🛡️', Atlas: '🗺️', Codex: '⚜️', Archive: '📜' },
        navLabels: { Story: 'Campaign', Status: 'House', Atlas: 'Map', Codex: 'Heraldry', Archive: 'Annals' },
        statusLabels: {
          identityHeading: '⚜️ BIRTHRIGHT, OATH & TEMPER',
          vitalsHeading: '⚜️ PROWESS, LEVIES & COIN',
          detailsHeading: '⚜️ ARMS, OATHS & RETINUE',
          xpLabel: 'Renown',
          locLabel: 'Holding'
        },
        statusTabs: [
          { id: 'OVERVIEW', icon: '🛡️', label: 'Lordship' },
          { id: 'DETAILS', icon: '⚔️', label: 'Arms & Retinue' },
          { id: 'RELATIONSHIPS', icon: '💞', label: 'Consorts & Kin' },
          { id: 'HOUSE', icon: '🏰', label: 'Keep & Levies' },
          { id: 'TRIBULATION', icon: '📜', label: 'Oaths & Honor' },
          { id: 'CHRONICLE', icon: '⚜️', label: 'Battle Deeds' },
          { id: 'GARRISON_SUPPLY', icon: '🌾', label: 'Levies & Supply' },
          { id: 'FEALTY_OATHS', icon: '🤝', label: 'Fealty & Treaties' }
        ],
        codexTabs: [
          { id: 'HOUSES', icon: '⚜️', label: 'Houses & Lords' },
          { id: 'ARMS', icon: '🗡️', label: 'Arms & Guilds' },
          { id: 'ROADS', icon: '🛤️', label: 'Keeps & Roads' },
          { id: 'OATHS', icon: '📜', label: 'Retinue & Kin' },
          { id: 'ORDERS', icon: '🛡️', label: 'Knightly Orders' },
          { id: 'CHRONICLES_BOOK', icon: '✒️', label: 'Realm Chronicles' }
        ],
        atlasTabs: [
          { id: 'CHART', icon: '🗺️', label: 'Realm Map' },
          { id: 'MAP', icon: '🗺️', label: 'Realm Map' },
          { id: 'GEOGRAPHY', icon: '🌍', label: 'Realm Geography' },
          { id: 'ROUTES', icon: '🛤️', label: 'March & Trade Roads' },
          { id: 'DOMAINS', icon: '🏰', label: 'Lordships & Keeps' },
          { id: 'LOG_PLACE', icon: '➕', label: 'Log Keep / Town' }
        ],
        archiveTabs: [
          { id: 'ANNALS', icon: '📜', label: 'Annals' },
          { id: 'DEEDS', icon: '⚔️', label: 'Deeds & Oaths' },
          { id: 'PLACES', icon: '🗺️', label: 'March Map' },
          { id: 'CHRONICLE_STATS', icon: '🛡️', label: 'Realm Ledger' },
          { id: 'BONDS_LOG', icon: '⚜️', label: 'Houses & Kin' },
          { id: 'MEMORY_RECAPS', icon: '📜', label: 'Annals Recaps' }
        ],
        archiveLabels: {
          turnPrefix: 'DAY',
          beginLabel: 'Taking the Field',
          categoryHeading: 'Deeds & Campaign Milestones'
        },
        gridTopics: GENRE_UI_DICTIONARY_BASE_TOPICS()
      },
      scifi: {
        skinBadge: 'FRONTIER TELEMETRY // CYBER',
        emblem: '🛰',
        setupTitle: 'Initialize Operative & Sector',
        setupSub: 'Configure cybernetic baseline, syndicate affiliation, starting sector, and mission hook.',
        statusTitle: 'Operative Telemetry & Status',
        statusSub: 'Clearance tier, implants, sector standing, and assets.',
        atlasTitle: 'Star Chart & Sector Map',
        atlasSub: 'Mapped stations, sectors, and jump lanes.',
        codexTitle: 'Data Codex & Dossiers',
        codexSub: 'Syndicates, operatives, sectors, and hardware.',
        archiveTitle: 'Mission Log & Archive',
        archiveSub: 'Turn history, operations, and milestones.',
        navIcons: { Story: '📡', Status: '🧬', Atlas: '🛰️', Codex: '💾', Archive: '🗂️' },
        navLabels: { Story: 'Ops Log', Status: 'Telemetry', Atlas: 'Star Map', Codex: 'Dossiers', Archive: 'Archive' },
        statusLabels: {
          identityHeading: '🧬 OPERATIVE PROFILE & RIG',
          vitalsHeading: '🧬 METRICS, CELLS & CREDITS',
          detailsHeading: '🧬 AUGMENTS, HARDWARE & LINKS',
          xpLabel: 'EXP',
          locLabel: 'Sector'
        },
        statusTabs: [
          { id: 'OVERVIEW', icon: '🧬', label: 'Telemetry' },
          { id: 'DETAILS', icon: '🦾', label: 'Augments & Rig' },
          { id: 'RELATIONSHIPS', icon: '💞', label: 'Links & Partners' },
          { id: 'HOUSE', icon: '🛸', label: 'Crew & Ships' },
          { id: 'TRIBULATION', icon: '📡', label: 'Comms & Heat' },
          { id: 'CHRONICLE', icon: '💾', label: 'Op Milestones' },
          { id: 'CYBER_LOADOUT', icon: '🔌', label: 'Implants & Cells' },
          { id: 'SECTOR_CLEARANCE', icon: '🪪', label: 'Clearance & Ops' }
        ],
        codexTabs: [
          { id: 'DOSSIERS', icon: '🪪', label: 'Operatives' },
          { id: 'HARDWARE', icon: '🦾', label: 'Hardware' },
          { id: 'SYNDICATES', icon: '🛰️', label: 'Syndicates' },
          { id: 'SECTORS', icon: '🌌', label: 'Star Nodes' },
          { id: 'VESSELS', icon: '🚀', label: 'Ships & Drones' },
          { id: 'DATA_LOGS', icon: '🗄️', label: 'Encrypted Logs' }
        ],
        atlasTabs: [
          { id: 'CHART', icon: '🛰️', label: 'Star Chart' },
          { id: 'MAP', icon: '🗺️', label: 'Star Map' },
          { id: 'GEOGRAPHY', icon: '🌍', label: 'Stellar Geography' },
          { id: 'ROUTES', icon: '🛸', label: 'Jump & Slip Lanes' },
          { id: 'DOMAINS', icon: '🌐', label: 'Sector Control' },
          { id: 'LOG_PLACE', icon: '➕', label: 'Log Node / Sector' }
        ],
        archiveTabs: [
          { id: 'OP LOG', icon: '📡', label: 'Op Log' },
          { id: 'MILESTONES', icon: '🗂️', label: 'Milestones' },
          { id: 'PLACES', icon: '🛸', label: 'Star Sectors' },
          { id: 'CHRONICLE_STATS', icon: '🧬', label: 'System Diagnostics' },
          { id: 'BONDS_LOG', icon: '🔗', label: 'Crew & Contacts' },
          { id: 'MEMORY_RECAPS', icon: '💾', label: 'Ops Recaps' }
        ],
        archiveLabels: {
          turnPrefix: 'LOG',
          beginLabel: 'System Boot & Insertion',
          categoryHeading: 'Operations & Milestones'
        },
        gridTopics: [
          { id: '01', icon: '🛰️', alias: 'Sector', name: 'Frontier & Pacing', hint: 'Sci-fi preset and operational tempo.' },
          { id: '02', icon: '📡', alias: 'Protocols', name: 'Sector & Corp Rules', hint: 'Law, tariffs, cyberware risks, and canon.' },
          { id: '03', icon: '🧬', alias: 'Augments', name: 'Baseline & Rig', hint: 'Neural/bio profile, gear, and combat arts.' },
          { id: '04', icon: '🌌', alias: 'Grid', name: 'Starting Sector', hint: 'Station, district, or star system.' },
          { id: '05', icon: '🪪', alias: 'Operative', name: 'Callsign & Persona', hint: 'Identity, temperament, and objective.' },
          { id: '06', icon: '🏢', alias: 'Dossier', name: 'Origin & Syndicate', hint: 'Background and faction clearance.' },
          { id: '07', icon: '🛸', alias: 'Crew & Assets', name: 'Crew, Allies & Rigs', hint: 'Squadmates, contacts, and ships/ventures.' },
          { id: '08', icon: '💾', alias: 'Briefing', name: 'Insertion & Intel', hint: 'Opening briefing and data files.' }
        ]
      },
      murim: {
        skinBadge: 'JIANGHU // MURIM',
        emblem: '🥋',
        setupTitle: 'Step Into Murim & Temper Martial Qi',
        setupSub: 'Forge your internal energy, martial style, sect rivalry, and path across the Jianghu.',
        statusTitle: 'Martial Realm & Jianghu Status',
        statusSub: 'Internal energy tier, martial arts mastery, fame, and sect standing.',
        atlasTitle: 'Jianghu Map & Sect Domains',
        atlasSub: 'Martial peaks, fortress towns, bandit passes, and secret manuals.',
        codexTitle: 'Murim Codex & Martial Records',
        codexSub: 'Swordsmen, sects, demonic cults, and martial manuals.',
        archiveTitle: 'Jianghu Annals & Duels',
        archiveSub: 'Recorded duels, breakthroughs, and martial milestones.',
        navIcons: { Story: '⚔️', Status: '🥋', Atlas: '⛰️', Codex: '📜', Archive: '🏆' },
        navLabels: { Story: 'Jianghu', Status: 'Martial', Atlas: 'Map', Codex: 'Manuals', Archive: 'Annals' },
        statusLabels: {
          identityHeading: '🥋 MARTIAL LINEAGE & TEMPERAMENT',
          vitalsHeading: '🥋 INNER QI, PROWESS & TAELS',
          detailsHeading: '🥋 MARTIAL ARTS, WEAPONS & BONDS',
          xpLabel: 'Inner Qi',
          locLabel: 'Domain'
        },
        statusTabs: [
          { id: 'OVERVIEW', icon: '🥋', label: 'Martial Card' },
          { id: 'DETAILS', icon: '⚔️', label: 'Arts & Blades' },
          { id: 'RELATIONSHIPS', icon: '💞', label: 'Companions & Rivals' },
          { id: 'HOUSE', icon: '🏯', label: 'Sect & Manor' },
          { id: 'TRIBULATION', icon: '⚖️', label: 'Jianghu Code' },
          { id: 'CHRONICLE', icon: '🏆', label: 'Duels & Deeds' }
        ],
        codexTabs: [
          { id: 'SWORDSMEN', icon: '⚔️', label: 'Masters & Rivals' },
          { id: 'MANUALS', icon: '📜', label: 'Martial Manuals' },
          { id: 'SECTS', icon: '🏯', label: 'Sects & Cults' },
          { id: 'PLACES', icon: '⛰️', label: 'Jianghu Locales' },
          { id: 'WEAPONS', icon: '🗡️', label: 'Divine Weapons' },
          { id: 'RUMORS', icon: '🗝️', label: 'Jianghu Rumors' }
        ],
        atlasTabs: [
          { id: 'CHART', icon: '⛰️', label: 'Jianghu Map' },
          { id: 'MAP', icon: '🗺️', label: 'Jianghu Map' },
          { id: 'GEOGRAPHY', icon: '🌍', label: 'Jianghu Geography' },
          { id: 'ROUTES', icon: '🛤️', label: 'Mountain Roads' },
          { id: 'DOMAINS', icon: '🏯', label: 'Sect Territories' },
          { id: 'LOG_PLACE', icon: '➕', label: 'Log Peak / Town' }
        ],
        archiveTabs: [
          { id: 'ANNALS', icon: '📜', label: 'Jianghu Log' },
          { id: 'MILESTONES', icon: '🏆', label: 'Duels & Milestones' },
          { id: 'PLACES', icon: '⛰️', label: 'Mapped Peaks' },
          { id: 'CHRONICLE_STATS', icon: '🥋', label: 'Reputation Ledger' },
          { id: 'BONDS_LOG', icon: '💞', label: 'Allies & Lovers' },
          { id: 'MEMORY_RECAPS', icon: '🧠', label: 'Memory & Recaps' }
        ],
        archiveLabels: {
          turnPrefix: 'CHAPTER',
          beginLabel: 'Entering the Jianghu',
          categoryHeading: 'Duels & Martial Milestones'
        },
        gridTopics: GENRE_UI_DICTIONARY_BASE_TOPICS()
      },
      wuxia: {
        skinBadge: 'CHIVALRY // WUXIA',
        emblem: '🏮',
        setupTitle: 'Answer the Call of Chivalry & Blade',
        setupSub: 'Shape your swordsmanship, sense of honor, tavern/sect ties, and wandering oath.',
        statusTitle: 'Heroic Standing & Wuxia Status',
        statusSub: 'Martial skill, chivalry renown, silver, and companions.',
        atlasTitle: 'Rivers & Lakes Atlas',
        atlasSub: 'Border inns, bamboo groves, riverside cities, and mountain passes.',
        codexTitle: 'Wuxia Codex & Legends',
        codexSub: 'Wanderers, clans, sword schools, and legendary blades.',
        archiveTitle: 'Ballads & Wuxia Chronicle',
        archiveSub: 'Recorded travels, vows, and deeds across the realm.',
        navIcons: { Story: '🍶', Status: '🏮', Atlas: '🗺️', Codex: '🗡️', Archive: '📜' },
        navLabels: { Story: 'Wander', Status: 'Hero', Atlas: 'Realms', Codex: 'Legends', Archive: 'Ballads' },
        statusLabels: {
          identityHeading: '🏮 HEROIC OATH & SPIRIT',
          vitalsHeading: '🏮 SWORD SKILL, RENOWN & SILVER',
          detailsHeading: '🏮 BLADES, ARTS & SWORN BONDS',
          xpLabel: 'Renown',
          locLabel: 'Locale'
        },
        statusTabs: [
          { id: 'OVERVIEW', icon: '🏮', label: 'Hero Status' },
          { id: 'DETAILS', icon: '🗡️', label: 'Sword & Arts' },
          { id: 'RELATIONSHIPS', icon: '💞', label: 'Sworn Bonds & Lovers' },
          { id: 'HOUSE', icon: '🏡', label: 'Haven & Retinue' },
          { id: 'TRIBULATION', icon: '⚖️', label: 'Way of Chivalry' },
          { id: 'CHRONICLE', icon: '📜', label: 'Deeds & Vows' }
        ],
        codexTabs: [
          { id: 'HEROES', icon: '🗡️', label: 'Figures & Rivals' },
          { id: 'TECHNIQUES', icon: '🍃', label: 'Sword & Lightness Arts' },
          { id: 'CLANS', icon: '🏮', label: 'Clans & Schools' },
          { id: 'LOCATIONS', icon: '🗺️', label: 'Rivers & Towns' },
          { id: 'BLADES', icon: '⚔️', label: 'Famous Blades' },
          { id: 'LORE', icon: '📜', label: 'Tales & Vows' }
        ],
        atlasTabs: [
          { id: 'CHART', icon: '🗺️', label: 'Realm Map' },
          { id: 'MAP', icon: '🗺️', label: 'River Map' },
          { id: 'GEOGRAPHY', icon: '🌍', label: 'Rivers & Lakes Geography' },
          { id: 'ROUTES', icon: '🛤️', label: 'River & Trail Routes' },
          { id: 'DOMAINS', icon: '🏮', label: 'Clan Domains' },
          { id: 'LOG_PLACE', icon: '➕', label: 'Log Inn / Pass' }
        ],
        archiveTabs: [
          { id: 'BALLADS', icon: '📜', label: 'Travel Log' },
          { id: 'MILESTONES', icon: '🏮', label: 'Vows & Deeds' },
          { id: 'PLACES', icon: '🗺️', label: 'Visited Places' },
          { id: 'CHRONICLE_STATS', icon: '📈', label: 'Renown Ledger' },
          { id: 'BONDS_LOG', icon: '💞', label: 'Companions' },
          { id: 'MEMORY_RECAPS', icon: '🧠', label: 'Memory & Recaps' }
        ],
        archiveLabels: {
          turnPrefix: 'TALE',
          beginLabel: 'Setting Out at Dawn',
          categoryHeading: 'Vows & Chivalric Deeds'
        },
        gridTopics: GENRE_UI_DICTIONARY_BASE_TOPICS()
      },
      post_apocalyptic: {
        skinBadge: 'WASTELAND // SURVIVAL',
        emblem: '☢',
        setupTitle: 'Survive the Ruin & Forge a Haven',
        setupSub: 'Define your wasteland background, scavenger rig, settlement ties, and survival goal.',
        statusTitle: 'Survivor Telemetry & Haven Status',
        statusSub: 'Survival tier, grit, scrap/rations, rad/strain, and settlement standing.',
        atlasTitle: 'Wasteland Map & Salvage Zones',
        atlasSub: 'Ruined cities, bunker routes, hazard zones, and outposts.',
        codexTitle: 'Wasteland Codex & Salvage',
        codexSub: 'Survivors, factions, mutants/raiders, and pre-fall tech.',
        archiveTitle: 'Survival Log & Milestones',
        archiveSub: 'Recorded days, raids, shelter upgrades, and survival milestones.',
        navIcons: { Story: '🧭', Status: '☢️', Atlas: '🗺️', Codex: '🔧', Archive: '📋' },
        navLabels: { Story: 'Wastes', Status: 'Survivor', Atlas: 'Map', Codex: 'Salvage', Archive: 'Log' },
        statusLabels: {
          identityHeading: '☢ SURVIVOR PROFILE & RIG',
          vitalsHeading: '☢ GRIT, SCRAP & RATIONS',
          detailsHeading: '☢ GEAR, SKILLS & ALLIES',
          xpLabel: 'Survival XP',
          locLabel: 'Sector'
        },
        statusTabs: [
          { id: 'OVERVIEW', icon: '☢️', label: 'Survivor' },
          { id: 'DETAILS', icon: '🔧', label: 'Gear & Skills' },
          { id: 'RELATIONSHIPS', icon: '💞', label: 'Crew & Bonds' },
          { id: 'HOUSE', icon: '🏚️', label: 'Outpost & Stockpile' },
          { id: 'TRIBULATION', icon: '⚠️', label: 'Hazards & Strain' },
          { id: 'CHRONICLE', icon: '📋', label: 'Survival Deeds' }
        ],
        codexTabs: [
          { id: 'SURVIVORS', icon: '🧑', label: 'Survivors & Foes' },
          { id: 'SALVAGE', icon: '🔧', label: 'Gear & Pre-Fall Tech' },
          { id: 'FACTIONS', icon: '🏴', label: 'Settlements & Raiders' },
          { id: 'ZONES', icon: '☢️', label: 'Ruins & Bunkers' },
          { id: 'THREATS', icon: '🐺', label: 'Wasteland Threats' },
          { id: 'INTEL', icon: '📡', label: 'Radio & Lore' }
        ],
        atlasTabs: [
          { id: 'CHART', icon: '🗺️', label: 'Wasteland Map' },
          { id: 'MAP', icon: '🗺️', label: 'Wasteland Map' },
          { id: 'GEOGRAPHY', icon: '🌍', label: 'Wasteland Geography' },
          { id: 'ROUTES', icon: '🛣️', label: 'Supply & Ruin Roads' },
          { id: 'DOMAINS', icon: '🏚️', label: 'Outpost Control' },
          { id: 'LOG_PLACE', icon: '➕', label: 'Log Ruin / Camp' }
        ],
        archiveTabs: [
          { id: 'SURVIVAL LOG', icon: '📋', label: 'Day Log' },
          { id: 'MILESTONES', icon: '☢️', label: 'Milestones' },
          { id: 'PLACES', icon: '🗺️', label: 'Mapped Ruins' },
          { id: 'CHRONICLE_STATS', icon: '📈', label: 'Haven Ledger' },
          { id: 'BONDS_LOG', icon: '💞', label: 'Allies & Partners' },
          { id: 'MEMORY_RECAPS', icon: '🧠', label: 'Memory & Recaps' }
        ],
        archiveLabels: {
          turnPrefix: 'DAY',
          beginLabel: 'Emerging Into the Wastes',
          categoryHeading: 'Survival Milestones'
        },
        gridTopics: GENRE_UI_DICTIONARY_BASE_TOPICS()
      },
      grimdark: {
        skinBadge: 'ASH & IRON // GRIMDARK',
        emblem: '🕯',
        setupTitle: 'Step Into the Ash & Swear a Grim Oath',
        setupSub: 'Choose your cursed or hardened origin, bleak conviction, warband ties, and objective.',
        statusTitle: 'Vanguard Status & Bleak Ledger',
        statusSub: 'Hardened tier, attributes, war-coin, blight/heat, and deeds.',
        atlasTitle: 'Ashlands Atlas & Siege Map',
        atlasSub: 'Blighted citadels, trench roads, sanctuaries, and warzones.',
        codexTitle: 'Grim Codex & Records',
        codexSub: 'Inquisitors, warlords, abominations, and cursed relics.',
        archiveTitle: 'Bleak Chronicle & Fall Log',
        archiveSub: 'Recorded battles, sacrifices, and grim milestones.',
        navIcons: { Story: '🕯️', Status: '🩸', Atlas: '🗺️', Codex: '💀', Archive: '📜' },
        navLabels: { Story: 'Ashes', Status: 'Vanguard', Atlas: 'Ash Map', Codex: 'Codex', Archive: 'Chronicle' },
        statusLabels: {
          identityHeading: '🩸 MARK, CONVICTION & TEMPER',
          vitalsHeading: '🩸 PROWESS, CROWNS & SUPPLIES',
          detailsHeading: '🩸 RELICS, OATHS & BONDS',
          xpLabel: 'Hardened XP',
          locLabel: 'Front'
        },
        statusTabs: [
          { id: 'OVERVIEW', icon: '🩸', label: 'Vanguard' },
          { id: 'DETAILS', icon: '💀', label: 'Relics & Arts' },
          { id: 'RELATIONSHIPS', icon: '💞', label: 'Comrades & Bonds' },
          { id: 'HOUSE', icon: '🏰', label: 'Stronghold & Warband' },
          { id: 'TRIBULATION', icon: '🕯️', label: 'Blight & Oaths' },
          { id: 'CHRONICLE', icon: '📜', label: 'Grim Deeds' }
        ],
        codexTabs: [
          { id: 'FIGURES', icon: '💀', label: 'Lords, Foes & Kin' },
          { id: 'RELICS', icon: '🕯️', label: 'Cursed & Iron Relics' },
          { id: 'FACTIONS', icon: '🏴', label: 'Orders & Cabals' },
          { id: 'FRONTS', icon: '🗺️', label: 'Citadels & Blight' },
          { id: 'HORRORS', icon: '🩸', label: 'Abyssal Threats' },
          { id: 'LORE', icon: '📜', label: 'Forbidden Texts' }
        ],
        atlasTabs: [
          { id: 'CHART', icon: '🗺️', label: 'Ash Map' },
          { id: 'MAP', icon: '🗺️', label: 'War Map' },
          { id: 'GEOGRAPHY', icon: '🌍', label: 'Warzone Geography' },
          { id: 'ROUTES', icon: '🛤️', label: 'Siege & Blight Roads' },
          { id: 'DOMAINS', icon: '🏰', label: 'Stronghold Control' },
          { id: 'LOG_PLACE', icon: '➕', label: 'Log Front / Ruin' }
        ],
        archiveTabs: [
          { id: 'ASH LOG', icon: '📜', label: 'Campaign Log' },
          { id: 'MILESTONES', icon: '🩸', label: 'Grim Milestones' },
          { id: 'PLACES', icon: '🗺️', label: 'Mapped Fronts' },
          { id: 'CHRONICLE_STATS', icon: '📈', label: 'War Ledger' },
          { id: 'BONDS_LOG', icon: '💞', label: 'Comrades & Lovers' },
          { id: 'MEMORY_RECAPS', icon: '🧠', label: 'Memory & Recaps' }
        ],
        archiveLabels: {
          turnPrefix: 'NIGHT',
          beginLabel: 'Marching Into the Ash',
          categoryHeading: 'Grim Milestones'
        },
        gridTopics: GENRE_UI_DICTIONARY_BASE_TOPICS()
      },
      urban_fantasy: {
        skinBadge: 'VEIL & NIGHT // URBAN ARCANA',
        emblem: '🌙',
        setupTitle: 'Walk Beneath the Veil & Claim Your Craft',
        setupSub: 'Shape your hidden arcane tradition, night-court or syndicate ties, city district, and aim.',
        statusTitle: 'Veil Status & Arcane Profile',
        statusSub: 'Initiation tier, stats, aether/cash, and faction standing.',
        atlasTitle: 'City Veil Map & Leylines',
        atlasSub: 'Night markets, sanctums, leyline nodes, and contested wards.',
        codexTitle: 'Arcane Dossier & City Lore',
        codexSub: 'Mages, covens, spirits, and occult artifacts.',
        archiveTitle: 'Night Chronicle & Cases',
        archiveSub: 'Recorded nights, pacts, and milestones.',
        navIcons: { Story: '🌙', Status: '🔮', Atlas: '🏙️', Codex: '🕯️', Archive: '📓' },
        navLabels: { Story: 'Night Log', Status: 'Veil', Atlas: 'City Map', Codex: 'Dossier', Archive: 'Archive' },
        statusLabels: {
          identityHeading: '🔮 TRADITION, PERSONA & AIM',
          vitalsHeading: '🔮 STATS, AETHER & FUNDS',
          detailsHeading: '🔮 CHARMS, ARTS & BONDS',
          xpLabel: 'Arcana XP',
          locLabel: 'Ward'
        },
        statusTabs: [
          { id: 'OVERVIEW', icon: '🔮', label: 'Veil Card' },
          { id: 'DETAILS', icon: '🕯️', label: 'Charms & Arts' },
          { id: 'RELATIONSHIPS', icon: '💞', label: 'Allies & Lovers' },
          { id: 'HOUSE', icon: '🏛️', label: 'Sanctum & Ties' },
          { id: 'TRIBULATION', icon: '🌙', label: 'Masquerade & Pacts' },
          { id: 'CHRONICLE', icon: '📓', label: 'Night Deeds' }
        ],
        codexTabs: [
          { id: 'CONTACTS', icon: '🕯️', label: 'Mages, Spirits & Foes' },
          { id: 'CHARMS', icon: '🔮', label: 'Charms & Rituals' },
          { id: 'CABALS', icon: '🏛️', label: 'Covens & Courts' },
          { id: 'WARDS', icon: '🏙️', label: 'City Wards & Leylines' },
          { id: 'SPIRITS', icon: '🦉', label: 'Entities & Familiars' },
          { id: 'LORE', icon: '📓', label: 'Grimoires & Rumors' }
        ],
        atlasTabs: [
          { id: 'CHART', icon: '🏙️', label: 'City Veil Map' },
          { id: 'MAP', icon: '🗺️', label: 'City Map' },
          { id: 'GEOGRAPHY', icon: '🌍', label: 'City Geography' },
          { id: 'ROUTES', icon: '🚇', label: 'Leylines & Subways' },
          { id: 'DOMAINS', icon: '🏛️', label: 'Ward Control' },
          { id: 'LOG_PLACE', icon: '➕', label: 'Log Ward / Sanctum' }
        ],
        archiveTabs: [
          { id: 'NIGHT LOG', icon: '📓', label: 'Night Log' },
          { id: 'MILESTONES', icon: '🔮', label: 'Milestones' },
          { id: 'PLACES', icon: '🏙️', label: 'Mapped Wards' },
          { id: 'CHRONICLE_STATS', icon: '📈', label: 'Veil Standing' },
          { id: 'BONDS_LOG', icon: '💞', label: 'Allies & Partners' },
          { id: 'MEMORY_RECAPS', icon: '🧠', label: 'Memory & Recaps' }
        ],
        archiveLabels: {
          turnPrefix: 'NIGHT',
          beginLabel: 'Stepping Past the Veil',
          categoryHeading: 'Night Milestones'
        },
        gridTopics: GENRE_UI_DICTIONARY_BASE_TOPICS()
      }
    };

    // Derived UI skins for the extra presets: each clones an existing skin (same tab ids, so no new rendering code) and relabels it.
    // DEBUG: wrong labels for a preset -> its entry below; skin missing -> getUIStrings() falls back to `generic`.
    // ------------------------------------------------------------
    // o: { badge, emblem, titles:{setup,status,atlas,codex,archive:[title,sub]}, nav:{labels,icons}, labels:{identity,vitals,details,xp,loc},
    //      tabs:{TAB_ID:[icon,label]}, topics:{'03':[name,hint]}, archive:{turnPrefix,beginLabel,categoryHeading} }
    function deriveSkin(baseKey, o) {
      const base = GENRE_UI_DICTIONARY[baseKey] || GENRE_UI_DICTIONARY.generic;
      const s = clone(base);
      if (o.badge) s.skinBadge = o.badge;
      if (o.emblem) s.emblem = o.emblem;
      for (const [k, v] of Object.entries(o.titles || {})) { const pair = Array.isArray(v) ? v : [v, v]; s[k + 'Title'] = pair[0]; s[k + 'Sub'] = pair[1]; }
      if (o.nav?.labels) s.navLabels = { ...s.navLabels, ...o.nav.labels };
      if (o.nav?.icons) s.navIcons = { ...s.navIcons, ...o.nav.icons };
      const L = o.labels || {};
      if (L.identity) s.statusLabels.identityHeading = L.identity;
      if (L.vitals) s.statusLabels.vitalsHeading = L.vitals;
      if (L.details) s.statusLabels.detailsHeading = L.details;
      if (L.xp) s.statusLabels.xpLabel = L.xp;
      if (L.loc) s.statusLabels.locLabel = L.loc;
      for (const key of ['statusTabs', 'codexTabs', 'atlasTabs', 'archiveTabs']) {
        for (const t of s[key] || []) { const r = (o.tabs || {})[t.id]; if (r) { t.icon = r[0]; t.label = r[1]; } }
      }
      for (const t of s.gridTopics || []) { const r = (o.topics || {})[t.id]; if (r) { t.name = r[0]; if (r[1]) t.hint = r[1]; } }
      if (o.archive) s.archiveLabels = { ...s.archiveLabels, ...o.archive };
      return s;
    }

    Object.assign(GENRE_UI_DICTIONARY, {
      xuanhuan: deriveSkin('cultivation', {
        badge: 'SKYREND // XUANHUAN', emblem: '🐉',
        titles: { setup: ['Awaken Spirit & Forge Bloodline', 'Shape your martial spirit, bloodline, clan standing and rise to the sky.'], status: ['Martial Rank & Spirit Status', 'Martial rank, spirit grade, bloodline and tournament readiness.'], atlas: ['Skyrend Continent Atlas', 'Empires, academies, clan domains and ancient ruins.'], codex: ['Martial Codex & Records', 'Martial artists, clans, beasts and treasures.'], archive: ['Martial Chronicle & Breakthroughs', 'Recorded turns, rank-ups and milestones.'] },
        nav: { labels: { Story: 'Martial Path', Status: 'Rank', Atlas: 'Continent', Codex: 'Scrolls', Archive: 'Annals' }, icons: { Story: '🐉', Status: '⚔️', Atlas: '🗺️', Codex: '📜', Archive: '📖' } },
        labels: { identity: '🐉 SPIRIT, BLOODLINE & AMBITION', vitals: '🐉 MARTIAL QI, SPIRIT POWER & COINS', details: '🐉 ARTS, TREASURES & CLAN', xp: 'Martial Qi', loc: 'Domain' },
        tabs: { OVERVIEW: ['⚔️', 'Martial Rank'], DETAILS: ['🐉', 'Spirit & Arts'], HOUSE: ['🏯', 'Clan & Academy'], TRIBULATION: ['⚡', 'Rivals & Rift'], CHRONICLE: ['📜', 'Martial Deeds'], MERIDIANS: ['🌀', 'Martial Qi'], DAO_HEART: ['🔥', 'Martial Heart & Vows'], SCROLLS: ['📜', 'Scrolls & Arts'], TREASURES: ['💎', 'Heaven-Earth Treasures'], SECTS: ['🏯', 'Clans & Beasts'], CHART: ['🗺️', 'Continent Chart'], MAP: ['🗺️', 'Continent Map'], GEOGRAPHY: ['🌍', 'Geography'], ROUTES: ['🛤️', 'Empire Roads'], DOMAINS: ['🏯', 'Clan Domains'] },
        topics: { '01': ['Rank & Cadence', 'Martial world preset and pacing.'], '02': ['Martial Laws', 'Spirit grades, clan law and tournament rules.'], '03': ['Spirit & Physique', 'Martial spirit, physique and starting art.'], '04': ['Empire & City', 'Starting empire, academy or clan domain.'], '05': ['Name & Martial Heart', 'Identity, temperament and ambition.'], '06': ['Clan & Standing', 'Starting background and clan or academy rank.'], '07': ['Kin, Rivals & Assets', 'Clan name, companions and ventures.'], '08': ['Opening & Awakening', 'First scene and awakening notes.'] },
        archive: { turnPrefix: 'CHAPTER', beginLabel: 'The Awakening Ceremony', categoryHeading: 'Martial Breakthroughs & Milestones' }
      }),
      steampunk_mystery: deriveSkin('urban_fantasy', {
        badge: 'BRASS & FOG // OCCULT MYSTERY', emblem: '⚙️',
        titles: { setup: ['Choose Your Pathway & Cover', 'Shape your pathway, secret standing and cover life.'], status: ['Pathway & Sanity Ledger', 'Pathway degree, spirituality, composure and notoriety.'], atlas: ['Fogbound City Atlas', 'Districts, chapels, foundries and hidden lodges.'], codex: ['Occult Casebook', 'Practitioners, orders, relics and rumors.'], archive: ['Case Journal', 'Recorded cases, clues and milestones.'] },
        nav: { labels: { Story: 'Casebook', Status: 'Pathway', Atlas: 'City Map', Codex: 'Dossier', Archive: 'Journal' }, icons: { Story: '📃', Status: '⚙️', Atlas: '🗺️', Codex: '🔎', Archive: '📔' } },
        labels: { identity: '⚙️ PATHWAY, COVER & PURPOSE', vitals: '⚙️ STATS, SPIRITUALITY & SOVEREIGNS', details: '⚙️ RITUALS, REAGENTS & CONTACTS', xp: 'Digestion', loc: 'District' },
        tabs: { OVERVIEW: ['⚙️', 'Pathway Card'], DETAILS: ['🧪', 'Rituals & Reagents'], RELATIONSHIPS: ['💞', 'Confidants'], HOUSE: ['🏚️', 'Lodge & Ties'], TRIBULATION: ['🕵️', 'Secrecy & Whispers'], CHRONICLE: ['📃', 'Case Deeds'], CONTACTS: ['🕵️', 'Practitioners & Foes'], CHARMS: ['🧪', 'Potions & Rituals'], CABALS: ['🕯️', 'Orders & Churches'], WARDS: ['🏙️', 'Districts & Lodges'], SPIRITS: ['👁️', 'Entities & Omens'], LORE: ['📕', 'Diaries & Rumors'] },
        topics: { '03': ['Constitution & Gift', 'Starting constitution, gift and ritual.'], '05': ['Identity & Cover', 'Name, age, cover life and ambition.'], '06': ['Background & Order', 'Starting background and church, society or bureau rank.'] },
        archive: { turnPrefix: 'CASE', beginLabel: 'The First Whisper', categoryHeading: 'Pathway Milestones' }
      }),
      regression: deriveSkin('generic', {
        badge: 'REVERSE TIMELINE // RETURNER', emblem: '⏳',
        titles: { setup: ['Rewind Your Fate', 'Choose what you remember, what it cost, and how you start the second life.'], status: ['Returner Ledger', 'Rank, foreknowledge and timeline divergence.'], atlas: ['Timeline Atlas', 'Places as they are and as you remember them.'], codex: ['Memory Codex', 'People, events and secrets from both timelines.'], archive: ['Timeline Journal', 'Recorded turns, divergences and milestones.'] },
        nav: { labels: { Story: 'Timeline', Status: 'Returner', Atlas: 'Atlas', Codex: 'Memories', Archive: 'Ledger' }, icons: { Story: '⏳', Status: '📒', Atlas: '🧭', Codex: '📖', Archive: '📚' } },
        labels: { identity: '⏳ MEMORY, COST & PURPOSE', vitals: '⏳ STATS, FORESIGHT & DIVERGENCE', details: '⏳ ARTS, ITEMS & ALLIES', xp: 'Growth', loc: 'Location' },
        tabs: { OVERVIEW: ['⏳', 'Returner Card'], DETAILS: ['🎒', 'Gear & Bonds'], RELATIONSHIPS: ['💞', 'People Saved & Lost'], HOUSE: ['🏠', 'House & Assets'], TRIBULATION: ['📜', 'Canon & Divergence'], CHRONICLE: ['🏁', 'Changed Events'], SKILLS_GEAR: ['⚔️', 'Remembered Arts'], CONTRACTS: ['🎯', 'Goals & Vows'] },
        topics: { '03': ['Retained Talent & Arts', 'Reverted body, retained talent and remembered technique.'], '06': ['Return & Faction', 'Return circumstance and faction rank.'] },
        archive: { turnPrefix: 'DAY', beginLabel: 'The Second Awakening', categoryHeading: 'Changed Events & Milestones' }
      }),
      game_system: deriveSkin('hunter_gate', {
        badge: 'QUEST LOG // SYSTEM', emblem: '🧾',
        titles: { setup: ['Initialize Your Status Window', 'Pick your class, stats and starting quest conditions.'], status: ['Status Window', 'Level, class, stats, skills and quests.'], atlas: ['Zone Map', 'Zones, dungeons and safe areas.'], codex: ['System Codex', 'Players, monsters, items and guilds.'], archive: ['Quest Log', 'Recorded quests, clears and milestones.'] },
        nav: { labels: { Story: 'Quests', Status: 'Status', Atlas: 'Zones', Codex: 'Codex', Archive: 'Log' }, icons: { Story: '🧾', Status: '📊', Atlas: '🗺️', Codex: '📖', Archive: '📝' } },
        labels: { identity: '🧾 CLASS, TITLE & QUEST', vitals: '🧾 STATS, HP/MP & GOLD', details: '🧾 SKILLS, ITEMS & PARTY', xp: 'EXP', loc: 'Zone' },
        tabs: { OVERVIEW: ['📊', 'Status Window'], DETAILS: ['🎒', 'Skills & Inventory'], RELATIONSHIPS: ['💞', 'Party & Bonds'], HOUSE: ['🏠', 'Party & Assets'], TRIBULATION: ['⚠️', 'Penalties & Rules'], CHRONICLE: ['🏆', 'Clear Record'], SYSTEM_WINDOW: ['🧾', 'Quest Log'], RAID_GEAR: ['🛡️', 'Equipment & Loot'], HUNTERS: ['🧑‍🤝‍🧑', 'Players'], BEASTS: ['👾', 'Monsters'], GUILDS: ['🏰', 'Guilds & Shop'], GATES: ['🚪', 'Dungeons'], ARTIFACTS: ['💎', 'Unique Items'], ALERTS: ['🚨', 'System Alerts'] },
        topics: { '03': ['Class, Stats & Skills', 'Starting class, stats and skills.'], '06': ['Awakening & Party', 'Awakening circumstance and party tier.'] },
        archive: { turnPrefix: 'QUEST', beginLabel: 'Quest Log Initialized', categoryHeading: 'Clears & Level-Ups' }
      }),
      villainess: deriveSkin('medieval', {
        badge: 'THORN CROWN // COURT', emblem: '🌹',
        titles: { setup: ['Rewrite the Villainess\u2019s Fate', 'Choose your hidden strength, doom flag and place at court.'], status: ['Court Standing & Doom Meter', 'Standing, favor, flags and alliances.'], atlas: ['Kingdom of Rosevale', 'Estates, the academy and the royal court.'], codex: ['Court Codex', 'Nobles, factions, rumors and love interests.'], archive: ['Court Annals', 'Recorded turns, flags and milestones.'] },
        nav: { labels: { Story: 'Court', Status: 'Lady', Atlas: 'Rosevale', Codex: 'Gossip', Archive: 'Annals' }, icons: { Story: '🌹', Status: '👑', Atlas: '🗺️', Codex: '💌', Archive: '📖' } },
        labels: { identity: '🌹 BIRTHRIGHT, STRENGTH & AIM', vitals: '🌹 POISE, FUNDS & FAVOR', details: '🌹 ACCOMPLISHMENTS, ALLIES & FLAGS', xp: 'Standing', loc: 'Location' },
        tabs: { OVERVIEW: ['👑', 'Lady\u2019s Card'], DETAILS: ['💍', 'Accomplishments & Keepsakes'], RELATIONSHIPS: ['💞', 'Suitors & Allies'], HOUSE: ['🏰', 'House & Estate'], TRIBULATION: ['⚠️', 'Doom Flags'], CHRONICLE: ['🌹', 'Court Deeds'], GARRISON_SUPPLY: ['💰', 'Household & Funds'], FEALTY_OATHS: ['🤝', 'Alliances & Treaties'], HOUSES: ['🏰', 'Houses & Nobles'], ARMS: ['💌', 'Salons & Guilds'], ROADS: ['🏰', 'Estates & Roads'], OATHS: ['💞', 'Kin & Retinue'], ORDERS: ['⛩️', 'Church & Orders'], CHRONICLES_BOOK: ['📖', 'Court Chronicle'] },
        topics: { '03': ['Strength & Accomplishments', 'Hidden strength and accomplishments.'], '06': ['Circumstance & Faction', 'Starting circumstance and court standing.'], '08': ['Opening & First Flag', 'First scene and the doom flag that opens the story.'] },
        archive: { turnPrefix: 'DAY', beginLabel: 'The Morning After Awakening', categoryHeading: 'Flags Broken & Milestones' }
      })
    });

    // v1.3c skins (extra presets)
    Object.assign(GENRE_UI_DICTIONARY, {
      magic_academy: deriveSkin('generic', {
        badge: 'RUNEBOUND // ACADEMY', emblem: '🎓',
        titles: { setup: ['Enroll at the Academy', 'Choose your affinity, admission story and House.'], status: ['Student Record', 'Year, affinity, grades and House standing.'], atlas: ['Campus Atlas', 'Halls, towers, gardens and sealed wings.'], codex: ['Academy Library', 'Students, staff, runes and secrets.'], archive: ['Term Records', 'Recorded terms, exams and milestones.'] },
        nav: { labels: { Story: 'Term', Status: 'Student', Atlas: 'Campus', Codex: 'Library', Archive: 'Records' }, icons: { Story: '📖', Status: '🎓', Atlas: '🏰', Codex: '📚', Archive: '📝' } },
        labels: { identity: '🎓 AFFINITY, HOUSE & AIM', vitals: '🎓 STATS, RUNE CHIPS & STIPEND', details: '🎓 SPELLS, GEAR & FRIENDS', xp: 'Credits', loc: 'Campus' },
        tabs: { OVERVIEW: ['🎓', 'Student Card'], DETAILS: ['📕', 'Spells & Gear'], RELATIONSHIPS: ['💞', 'Friends & Rivals'], HOUSE: ['🏠', 'House & Dorm'], TRIBULATION: ['📜', 'Rules & Exams'], CHRONICLE: ['🏆', 'Term Milestones'], SKILLS_GEAR: ['✨', 'Runes & Spells'], CONTRACTS: ['🎯', 'Goals & Oaths'], LIBRARY: ['📚', 'Students & Staff'], GALLERY: ['💞', 'Friends & Kin'], LEDGER: ['✨', 'Runes & Spells'], LOCATIONS: ['🏰', 'Campus Places'], FACTIONS: ['🛡️', 'Houses & Clubs'], RUMORS: ['🕵️', 'Secrets & Rumors'], CHART: ['🧭', 'Campus Chart'], MAP: ['🗺️', 'Campus Map'], GEOGRAPHY: ['🌍', 'Academy Geography'], ROUTES: ['🚪', 'Corridors & Portals'], DOMAINS: ['🛡️', 'House Territories'], LOG_PLACE: ['➕', 'Log Room / Wing'], TIMELINE: ['🕒', 'Term Timeline'], CATEGORIES: ['🏆', 'Milestones'], CHRONICLE_STATS: ['📊', 'House Standing'], BONDS_LOG: ['💞', 'Friends Ledger'], MEMORY_RECAPS: ['📝', 'Term Recaps'] },
        topics: { '03': ['Affinity & Study', 'Rune affinity, build and starting spell.'], '06': ['Admission & House', 'Admission story and House standing.'], '07': ['Study Group & Bonds', 'Group name, friends and side projects.'] },
        archive: { turnPrefix: 'DAY', beginLabel: 'The Sorting Ceremony', categoryHeading: 'Academy Milestones' }
      }),
      shonen: deriveSkin('murim', {
        badge: 'EMBER WILL // BATTLE ARTS', emblem: '🔥',
        titles: { setup: ['Awaken Your Ember Will', 'Shape your Will art, fighting spirit and school.'], status: ['Fighter Card', 'Will rank, arts, vows and bonds.'], atlas: ['Kaizen Isles Map', 'Islands, dojos and tournament venues.'], codex: ['Technique Codex', 'Fighters, techniques, schools and relics.'], archive: ['Battle Chronicle', 'Recorded bouts, rank-ups and milestones.'] },
        nav: { labels: { Story: 'Arc', Status: 'Fighter', Atlas: 'Isles', Codex: 'Techniques', Archive: 'Battles' }, icons: { Story: '🔥', Status: '🥋', Atlas: '🗺️', Codex: '📖', Archive: '🏆' } },
        labels: { identity: '🔥 WILL ART, SPIRIT & DREAM', vitals: '🔥 STATS, TRAINING & COINS', details: '🔥 TECHNIQUES, GEAR & BONDS', xp: 'Will', loc: 'Venue' },
        tabs: { OVERVIEW: ['🥋', 'Fighter Card'], DETAILS: ['⚔️', 'Arts & Gear'], RELATIONSHIPS: ['💞', 'Friends & Rivals'], HOUSE: ['🏯', 'Dojo & Team'], TRIBULATION: ['📜', 'Rules & Vows'], CHRONICLE: ['🏆', 'Battles & Deeds'], SWORDSMEN: ['🥋', 'Fighters & Rivals'], MANUALS: ['📖', 'Techniques'], SECTS: ['🏯', 'Schools & Guilds'], PLACES: ['🏝️', 'Islands & Venues'], WEAPONS: ['⚔️', 'Gear & Relics'], RUMORS: ['🗣️', 'Rumors & Legends'], CHART: ['🧭', 'Isle Chart'], MAP: ['🗺️', 'Isle Map'], GEOGRAPHY: ['🌍', 'Isle Geography'], ROUTES: ['⛵', 'Sea & Mountain Roads'], DOMAINS: ['🏯', 'School Territories'], LOG_PLACE: ['➕', 'Log Island / Venue'], ANNALS: ['🔥', 'Battle Log'], MILESTONES: ['🏆', 'Rank-Ups & Milestones'], CHRONICLE_STATS: ['📊', 'Reputation Ledger'], BONDS_LOG: ['💞', 'Team & Allies'] },
        topics: { '03': ['Will Art & Training', 'Training build, Will art and signature technique.'], '06': ['Background & School', 'Starting background and school rank.'], '07': ['Team, Rivals & Hall', 'Team name, rivals and training hall.'] },
        archive: { turnPrefix: 'ROUND', beginLabel: 'The Awakening of the Will', categoryHeading: 'Rank-Ups & Milestones' }
      }),
      curse_sorcery: deriveSkin('urban_fantasy', {
        badge: 'HOLLOW DUSK // EXORCISM', emblem: '🌒',
        titles: { setup: ['Awaken Your Dusk Energy', 'Choose your technique, lineage and Bureau standing.'], status: ['Exorcist Card & Grade', 'Grade, dusk reserve, oaths and standing.'], atlas: ['Hollow Map', 'Districts, haunted sites and Bureau offices.'], codex: ['Exorcist Dossier', 'Exorcists, Hollows, clans and case files.'], archive: ['Case Archive', 'Recorded cases, grade-ups and milestones.'] },
        nav: { labels: { Story: 'Case', Status: 'Exorcist', Atlas: 'Map', Codex: 'Dossier', Archive: 'Archive' }, icons: { Story: '🌒', Status: '🪖', Atlas: '🗺️', Codex: '📁', Archive: '🗃️' } },
        labels: { identity: '🌒 TECHNIQUE, LINEAGE & AIM', vitals: '🌒 STATS, DUSK RESERVE & STIPEND', details: '🌒 ARTS, RELICS & BINDING OATHS', xp: 'Dusk XP', loc: 'District' },
        tabs: { OVERVIEW: ['🪖', 'Exorcist Card'], DETAILS: ['🗡️', 'Arts & Tools'], RELATIONSHIPS: ['💞', 'Partners & Rivals'], HOUSE: ['🏚️', 'Safe House & Ties'], TRIBULATION: ['📜', 'Oaths & Secrecy'], CHRONICLE: ['🌒', 'Case Deeds'], CONTACTS: ['🪖', 'Exorcists & Foes'], CHARMS: ['🗡️', 'Arts & Oaths'], CABALS: ['🏛️', 'Bureau & Clans'], WARDS: ['🏙️', 'Districts & Sites'], SPIRITS: ['👻', 'Hollows & Vessels'], LORE: ['📁', 'Case Files'], CHART: ['🧭', 'District Chart'], MAP: ['🗺️', 'District Map'], GEOGRAPHY: ['🌍', 'City Geography'], ROUTES: ['🚇', 'Routes & Hot Spots'], DOMAINS: ['🏛️', 'Clan & Bureau Control'], LOG_PLACE: ['➕', 'Log Site / Office'], 'NIGHT LOG': ['🌒', 'Case Log'], MILESTONES: ['🏆', 'Grade-Ups & Milestones'], CHRONICLE_STATS: ['📊', 'Bureau Standing'], BONDS_LOG: ['💞', 'Partners'] },
        topics: { '03': ['Physique & Technique', 'Physique, innate technique and starting art.'], '06': ['Origin & Bureau Rank', 'Awakening story and Bureau grade.'], '07': ['Team, Clan & Safe House', 'Team or clan name, partners and safe house.'] },
        archive: { turnPrefix: 'CASE', beginLabel: 'The First Hollow', categoryHeading: 'Grade-Ups & Milestones' }
      }),
      dungeon_core: deriveSkin('hunter_gate', {
        badge: 'DUNGEON HEART // EVOLUTION', emblem: '🕳️',
        titles: { setup: ['Awaken the Dungeon Heart', 'Choose your aspect, origin and avatar form.'], status: ['Heart Status', 'Heart stage, mana, DP and domain control.'], atlas: ['Dungeon Map', 'Floors, rooms, traps and the surface world.'], codex: ['Dungeon Codex', 'Monsters, adventurers, guilds and treasures.'], archive: ['Growth Log', 'Recorded raids, evolutions and milestones.'] },
        nav: { labels: { Story: 'Lair', Status: 'Heart', Atlas: 'Floors', Codex: 'Monsters', Archive: 'Log' }, icons: { Story: '🕳️', Status: '💎', Atlas: '🗺️', Codex: '👾', Archive: '📝' } },
        labels: { identity: '🕳️ ASPECT, ORIGIN & AIM', vitals: '🕳️ STATS, MANA & DUNGEON POINTS', details: '🕳️ SKILLS, MONSTERS & TREASURE', xp: 'Mana', loc: 'Floor' },
        tabs: { OVERVIEW: ['💎', 'Heart Status'], DETAILS: ['📕', 'Skills & Relics'], RELATIONSHIPS: ['💞', 'Monsters & Allies'], HOUSE: ['🏚️', 'Lair & Resources'], TRIBULATION: ['⚠️', 'Intruders & Strain'], CHRONICLE: ['🌱', 'Growth Log'], SYSTEM_WINDOW: ['💎', 'Core Interface'], RAID_GEAR: ['🪤', 'Traps & Loadout'], HUNTERS: ['🧑‍🤝‍🧑', 'Adventurers'], BEASTS: ['👾', 'Monsters'], GUILDS: ['🏰', 'Guilds & Rivals'], GATES: ['🚪', 'Floors & Rooms'], ARTIFACTS: ['💎', 'Treasures'], ALERTS: ['🚨', 'Intrusion Alerts'], CHART: ['🧭', 'Floor Radar'], MAP: ['🗺️', 'Dungeon Map'], GEOGRAPHY: ['🌍', 'Dungeon Geography'], ROUTES: ['🚪', 'Passages & Surface Roads'], DOMAINS: ['🏰', 'Territory Control'], LOG_PLACE: ['➕', 'Log Floor / Room'], 'RAID LOG': ['📝', 'Raid Log'], 'RANK UPS': ['🌱', 'Evolutions'], CHRONICLE_STATS: ['📊', 'Dungeon Metrics'], BONDS_LOG: ['💞', 'Monster Roster'] },
        topics: { '03': ['Avatar, Gift & Skills', 'Avatar form, core gift and starting dungeon skill.'], '06': ['Origin & Guild Standing', 'Heart origin and guild rating.'], '07': ['Dungeon Name & First Monster', 'Dungeon name, first monster and floor.'] },
        archive: { turnPrefix: 'CYCLE', beginLabel: 'The Heart Awakens', categoryHeading: 'Evolutions & Milestones' }
      }),
      seafaring: deriveSkin('scifi', {
        badge: 'TIDEBORN // SEAFARING', emblem: '⚓',
        titles: { setup: ['Sign Aboard & Chart Your Fate', 'Choose your skill, Tide Mark and place aboard.'], status: ['Sailor\u2019s Card', 'Rank, skills, Tide Marks and bounty.'], atlas: ['Archipelago Chart', 'Islands, ports, currents and sea lanes.'], codex: ['Captain\u2019s Logbook', 'Sailors, ships, crews and sea-gods.'], archive: ['Ship\u2019s Log', 'Recorded voyages, battles and milestones.'] },
        nav: { labels: { Story: 'Voyage', Status: 'Sailor', Atlas: 'Sea Chart', Codex: 'Logbook', Archive: 'Ship Log' }, icons: { Story: '⛵', Status: '🧭', Atlas: '🗺️', Codex: '📃', Archive: '📜' } },
        labels: { identity: '⚓ SKILL, MARK & AMBITION', vitals: '⚓ STATS, SUPPLIES & DOUBLOONS', details: '⚓ GEAR, TIDE MARKS & CREW', xp: 'Renown', loc: 'Waters' },
        tabs: { OVERVIEW: ['🧭', 'Sailor Card'], DETAILS: ['🗡️', 'Gear & Skills'], RELATIONSHIPS: ['💞', 'Crew & Bonds'], HOUSE: ['⚓', 'Ship & Crew'], TRIBULATION: ['🌪️', 'Weather & Heat'], CHRONICLE: ['🏆', 'Voyage Deeds'], CYBER_LOADOUT: ['🌊', 'Tide Marks & Kit'], SECTOR_CLEARANCE: ['🏴‍☠️', 'Reputation & Bounty'], DOSSIERS: ['🧑‍⚓', 'Sailors & Captains'], HARDWARE: ['🗡️', 'Gear & Arms'], SYNDICATES: ['🏴‍☠️', 'Crews & Fleets'], SECTORS: ['🏝️', 'Islands & Ports'], VESSELS: ['⛵', 'Ships'], DATA_LOGS: ['🗺️', 'Maps & Rumors'], CHART: ['🧭', 'Sea Chart'], MAP: ['🗺️', 'Archipelago Map'], GEOGRAPHY: ['🌍', 'Sea Geography'], ROUTES: ['🌊', 'Sea Lanes & Currents'], DOMAINS: ['🏴', 'Naval Control'], LOG_PLACE: ['➕', 'Log Island / Port'], 'OP LOG': ['📜', 'Ship Log'], MILESTONES: ['🏆', 'Milestones'], PLACES: ['🏝️', 'Charted Waters'], CHRONICLE_STATS: ['📊', 'Renown Ledger'], BONDS_LOG: ['💞', 'Crew & Contacts'], MEMORY_RECAPS: ['📝', 'Voyage Recaps'] },
        topics: { '03': ['Build, Skill & Gift', 'Sailor\u2019s build, sea gift and starting skill.'], '06': ['Background & Crew', 'Starting background and crew rank.'], '07': ['Ship, Crew & Cargo', 'Ship name, shipmates and cargo share.'] },
        archive: { turnPrefix: 'DAY', beginLabel: 'Setting Sail', categoryHeading: 'Voyage Milestones' }
      })
    });


    // v1.9b: current preset IDs retained after the v1.9 refactor.
    Object.assign(GENRE_UI_DICTIONARY, {
      system_gates: deriveSkin('hunter_gate', {
        badge: 'AWAKENED // SYSTEM GATES', emblem: '🚪',
        titles: { setup: ['Awakening & Hunter Profile', 'Choose your awakening, class, origin and first gate.'], status: ['Hunter Status', 'Rank, skills, mana and association standing.'], atlas: ['Gate & City Atlas', 'Cities, gates, dungeons and raid routes.'] },
        labels: { identity: '🚪 AWAKENING, CLASS & RANK', vitals: '🚪 STATS, MANA & CREDITS', details: '🚪 SKILLS, GEAR & GUILD', xp: 'Hunter XP', loc: 'Gate / District' }
      }),
      tower_trials: deriveSkin('tower_climbing', {
        badge: 'ASCENDANT // TOWER TRIALS', emblem: '🗼',
        titles: { setup: ['Climber Registration', 'Choose your path, sponsor and starting floor.'], status: ['Climber Status', 'Trial record, arts, aether and patron standing.'], atlas: ['Tower & Floor Atlas', 'Floors, trial chambers, routes and safe zones.'] },
        labels: { identity: '🗼 PATH, SPONSOR & TITLE', vitals: '🗼 STATS, AETHER & TRIAL POINTS', details: '🗼 ARTS, RELICS & PATRONS', xp: 'Trial XP', loc: 'Floor' }
      }),
      time_timelines: deriveSkin('isekai', {
        badge: 'CHRONICLE // TIME & TIMELINES', emblem: '⌛',
        titles: { setup: ['Timeline & Return Point', 'Choose your starting era, anchor and intended change.'], status: ['Timeline Status', 'Memory, divergence, anchors and consequences.'], atlas: ['Chronicle Atlas', 'Eras, branching events and known locations.'] },
        labels: { identity: '⌛ IDENTITY, MEMORY & PURPOSE', vitals: '⌛ STATS, ANCHORS & DIVERGENCE', details: '⌛ SKILLS, KNOWLEDGE & ALLIES', xp: 'Chronicle XP', loc: 'Era / Locale' }
      }),
      shounen: deriveSkin('generic', {
        badge: 'RISING SPIRIT // SHOUNEN', emblem: '🔥',
        titles: { setup: ['Hero & Rival Registration', 'Choose your talent, team, ambition and first challenge.'], status: ['Fighter Profile', 'Growth, spirit, bonds and rivalries.'], atlas: ['World & Tournament Map', 'Schools, dojos, arenas and rival territories.'] },
        labels: { identity: '🔥 TALENT, TEAM & AMBITION', vitals: '🔥 STATS, STAMINA & SPIRIT', details: '🔥 TECHNIQUES, GEAR & BONDS', xp: 'Growth', loc: 'Arena / Region' }
      })
    });
