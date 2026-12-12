// Title, rank & tier registers per setting (S13) and the scene-register rule (S14).
// Data only: the engine (style-rules.js) turns these into one compact prompt line.
// Registers keep titles anchored to the institution/era of the scene instead of a
// blanket list, which is what the user's cross-genre rules ask for.
// ------------------------------------------------------------
    // register id -> { label, words[] }
    const TITLE_REGISTERS = {
      east_asian_historical: { label: 'East Asian historical', words: ['Sect Leader', 'Elder', 'Grandmaster', 'Palace Master', 'Constable', 'Prefect', 'Grand Secretary', 'Eunuch Director', 'Warlord'] },
      feudal: { label: 'Feudal aristocracy', words: ['Duke', 'Duchess', 'Marquess', 'Count', 'Countess', 'Baron', 'Baroness', 'Viscount', 'Lord', 'Lady', 'Patriarch', 'Matriarch'] },
      governance: { label: 'Governance & bureaucracy', words: ['Magistrate', 'Chancellor', 'Minister', 'Consul', 'Prefect', 'Viceroy', 'Regent', 'Envoy', 'Ambassador', 'Steward'] },
      modern_corporate: { label: 'Modern corporate', words: ['Managing Partner', 'Principal', 'Vice President', 'Chairman', 'Director', 'Founder', 'Angel Investor', 'Senior Counsel'] },
      hospitality: { label: 'Hospitality & commerce', words: ['VIP', 'Executive', 'Reserve', 'Penthouse', 'Private Salon', 'Chef\u2019s Table', 'Proprietor', 'Ma\u00eetre D\u2019', 'Concierge', 'Sommelier'] },
      underworld: { label: 'Underworld & crime', words: ['Boss', 'Underboss', 'Consigliere', 'Fixer', 'Broker', 'Lieutenant', 'Enforcer', 'Kingpin', 'Syndicate Head'] },
      cyberpunk: { label: 'Cyberpunk megacorp', words: ['Exec', 'Board Member', 'Regional Director', 'Netrunner', 'Fixer', 'Handler', 'Corpo', 'Chief Architect', 'Commissioner'] },
      space_opera: { label: 'Space opera & military', words: ['Grand Admiral', 'Commodore', 'Fleet Marshal', 'Sector Governor', 'Archon', 'Exarch', 'Planetary Consul', 'Over-Director'] },
      low_fantasy: { label: 'Low / gritty fantasy', words: ['Warden', 'Captain of the Guard', 'Guildmaster', 'High Bailiff', 'Reeve', 'Castellan', 'Inquisitor', 'Archmage'] },
      urban_fantasy: { label: 'Urban fantasy & occult', words: ['Coven Leader', 'High Priest', 'High Priestess', 'Arbiter', 'Keeper', 'Master of the Lodge', 'Elder', 'Harbinger'] }
    };

    // preset id -> the registers that fit it (first listed is the primary)
    const PRESET_TITLE_REGISTERS = {
      blank: ['low_fantasy'],
      cultivation: ['east_asian_historical'],
      wuxia: ['east_asian_historical', 'governance'],
      isekai: ['feudal'],
      medieval: ['feudal', 'low_fantasy'],
      post_apocalyptic: ['low_fantasy'],
      grimdark: ['low_fantasy', 'feudal'],
      urban_fantasy: ['urban_fantasy', 'underworld'],
      scifi: ['cyberpunk', 'space_opera'],
      shounen: ['modern_corporate'],
      seafaring: ['feudal', 'underworld']
    };

    // S14: one-line rule that keeps mundane venues from inflating into grand titles
    const SCENE_REGISTER_RULE = 'Mundane venues (inns, shops, caf\u00e9s, markets, eateries) use plain hospitality/commerce vocabulary even inside a fantasy setting; keep grand titles for places of real power.';

    // resolves the registers for a world by preset id, then by genre keywords
    function titleRegistersFor(world) {
      const id = world?.uiBase || world?.id || '';
      if (id && PRESET_TITLE_REGISTERS[id]) return PRESET_TITLE_REGISTERS[id];
      const g = String(world?.genre || '').toLowerCase();
      if (/(xianxia|murim|wuxia|cultivat|xuanhuan|east asian|jianghu)/.test(g)) return ['east_asian_historical'];
      if (/(cyber|sci-?fi|space|mecha|generation ship)/.test(g)) return ['cyberpunk', 'space_opera'];
      if (/(noir|crime|underworld|gaslamp|detective)/.test(g)) return ['underworld', 'governance'];
      if (/(medieval|feudal|historical|grimdark)/.test(g)) return ['feudal', 'low_fantasy'];
      if (/(urban|modern|hunter|academy|litrpg|game)/.test(g)) return ['modern_corporate', 'urban_fantasy'];
      return ['low_fantasy'];
    }


    // v1.9b: restore title vocabularies for current preset IDs.
    Object.assign(PRESET_TITLE_REGISTERS, {
      system_gates: ['modern_corporate', 'urban_fantasy'],
      tower_trials: ['modern_corporate', 'low_fantasy'],
      time_timelines: ['governance', 'modern_corporate']
    });
