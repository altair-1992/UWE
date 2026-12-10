// Style & Rules data: the overused-power-word watchlist (S15), genre ban profiles (S17)
// and the default banned stock names (S6). Pure data plus small pure lookups.
// ------------------------------------------------------------
    // Overused AI "power words", each with a short earned-use rule (Appendix A.2).
    const STYLE_WATCHLIST_WORDS = [
      { word: 'sovereign', rule: 'Only supreme heads of state, absolute monarchs or literal rulers of a realm. Never for commercial tiers, VIP rooms, clubs or mid-level bosses.' },
      { word: 'apex', rule: 'Only true biological, mathematical or cosmic peaks (an apex predator, the apex of a climb). Never a generic synonym for "best" or "luxury".' },
      { word: 'paramount', rule: 'Only genuinely supreme importance or authority. Never everyday emphasis.' },
      { word: 'zenith', rule: 'Only a literal highest point (a celestial zenith). Never a casual "best".' },
      { word: 'primordial', rule: 'Only entities that truly predate civilization. Never an ordinary old building or mid-tier monster.' },
      { word: 'ancient', rule: 'Only genuinely age-old things or formal council rank. Do not inflate ordinary age.' },
      { word: 'elder', rule: 'Only a formal council or rank title. Not a casual synonym for "old".' },
      { word: 'ascendant', rule: 'Only a literal divine, magical or evolutionary breakthrough (high fantasy / cultivation). Never in modern, noir or grounded sci-fi.' },
      { word: 'transcendent', rule: 'Only a literal breakthrough beyond mortal limits. Never in modern, noir or grounded sci-fi.' },
      { word: 'supreme', rule: 'Only a true supreme authority or power. Never in modern, noir or grounded sci-fi.' },
      { word: 'overlord', rule: 'Avoid outside satirical or pulp-villain context.' },
      { word: 'warlord', rule: 'Only a military commander ruling territory by force.' },
      { word: 'monarch', rule: 'Only hereditary royalty.' },
      { word: 'vanguard', rule: 'Only a forward military unit or a pioneering movement.' },
      { word: 'elite', rule: 'Never a lazy adjective for everyday luxury goods; only genuinely top-tier forces or groups.' },
      { word: 'paragon', rule: 'Only a literal moral or skill ideal.' },
      { word: 'exalted', rule: 'Reserve for religious or ceremonial titles.' },
      { word: 'grand', rule: 'Use sparingly; only as an earned epithet, never filler.' },
      { word: 'imperial', rule: 'Only when an actual empire exists in the setting.' }
    ];
    // default watchlist word strings (the seed for cfg.styleRules.watchlist)
    const DEFAULT_WATCHLIST = STYLE_WATCHLIST_WORDS.map(w => w.word);
    // word -> earned-use rule, for the Settings reference list
    const WATCHLIST_RULES = Object.fromEntries(STYLE_WATCHLIST_WORDS.map(w => [w.word, w.rule]));

    // default banned stock (cliché) given names (S6 seed; consumed by the name checks)
    const DEFAULT_BANNED_NAMES = ['Kael', 'Lyra', 'Elena', 'Marcus', 'Jin', 'Hana', 'Kenji', 'Mei', 'Liam', 'Zara'];

    // Genre ban profiles (S17). The banned words are the magical/divine power words that
    // do not fit grounded contemporary settings; mythic settings may use them when earned.
    const STYLE_BAN_PROFILES = {
      mythic: [],
      modern: ['ascendant', 'transcendent', 'supreme'],
      noir: ['ascendant', 'transcendent', 'supreme'],
      grounded: ['ascendant', 'transcendent', 'supreme']
    };
    // explicit preset id -> ban profile (unlisted ids fall back to the genre keywords)
    const STYLE_BAN_PROFILE_BY_ID = {
      blank: 'mythic',
      cultivation: 'mythic', wuxia: 'mythic', isekai: 'mythic', medieval: 'mythic', grimdark: 'mythic',
      urban_fantasy: 'mythic',
      scifi: 'grounded', post_apocalyptic: 'grounded', seafaring: 'grounded'
    };
    // resolves the ban profile for a world (explicit id map first, then genre keywords)
    function styleBanProfileFor(world) {
      const id = world?.uiBase || world?.id || '';
      if (id && STYLE_BAN_PROFILE_BY_ID[id]) return STYLE_BAN_PROFILE_BY_ID[id];
      const g = String(world?.genre || '').toLowerCase();
      if (/(noir|detective|crime|underworld|gaslamp)/.test(g)) return 'noir';
      if (/(modern|sci-?fi|cyber|space|mecha|post-?apocalyp|wasteland|nuclear|survival|steampunk)/.test(g)) return 'grounded';
      return 'mythic';
    }
