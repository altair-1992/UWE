// Prompt Library (S1): the user's three style protocols as ready-made prompt blocks.
// A condensed variant keeps the per-turn token cost low; a verbatim variant ships the
// full protocol text. These are plain prompt blocks, so they work in any saved campaign
// immediately, with no change to the default prompts.
// ------------------------------------------------------------
    // ids that mark a prompt block as coming from this library (used by the S20 dedupe)
    const STYLE_LIBRARY_IDS = new Set(['sp_lib_naming', 'sp_lib_household', 'sp_lib_titles']);

    const STYLE_LIBRARY_BLOCKS = [
      {
        id: 'sp_lib_naming',
        title: 'Naming Protocol',
        condensed: `When introducing any new named character, never reuse a given name, shared root or phonetic twin already active in the story, even if the surname or language changes (avoid Jun/Joon/June, Hana/Hannah, Mei/Mi, Liam/Lia). Vary the first letter/consonant and the syllable count between consecutive NPCs, format names to their culture, and avoid stock names (Kael, Lyra, Elena, Marcus, Jin, Hana, Kenji, Mei, Liam, Zara) unless the player asks for them. Silently check every new name against all names already used and pick a phonetically distinct alternative on any clash.`,
        verbatim: `### Character & NPC Naming Protocol
When introducing any new named character or NPC, strictly follow these naming rules to ensure cultural variety and prevent repetitive or confusingly similar names:

1. No Recycled Given Names or Roots: Never reuse a given name, phonetic equivalent, or shared character root already active in the story, even if the surname or language changes (e.g. do not introduce Jun, Joon and June, or Hana and Hannah, or Mei and Mi).
2. Enforce Phonetic & Structural Diversity: avoid giving multiple major NPCs names starting with the same first letter or consonant sound (e.g. do not pair Min-seo, Makoto, Mei and Maya). Alternate between 1-, 2- and 3-syllable given names across consecutive introductions (e.g. Kai, Ji-hoon, Haruka, Eleanor). Ban overused stock names (Kael, Lyra, Elena, Marcus, Jin, Hana, Kenji, Mei, Liam, Zara) unless the player explicitly requests them.
3. Respect Cultural Name Order & Formatting: format names authentically to their linguistic origin, or keep one consistent presentation style across the world, while ensuring surnames are never the sole differentiator between two characters.
4. Silent Roster Check: before outputting a new NPC's name, mentally check it against every previously named character. If the given name shares a rhyme, an identical stressed vowel, or a small edit-distance from an existing character, discard it and generate a phonetically distinct alternative.`
      },
      {
        id: 'sp_lib_household',
        title: 'Family & Household Protocol',
        condensed: `Do not default to making every NPC unattached or isolated. Give recurring, notable or residential NPCs a household that fits their age and setting: young adults (18-25) mostly single, dating or living with parents/siblings/roommates; adults (26-55) roughly 60-70% with established family ties (married, partnered, divorced, widowed or raising children); older adults (55+) often with adult children, grandchildren, long-term spouses or widowed. Keep surnames logical for the culture, and still obey the naming rules for kin (never give a parent and child or two siblings phonetically identical given names). Reveal family ties through small details (a wedding ring, a child's toy behind the counter, a framed photo) rather than listing marital status on sight.`,
        verbatim: `### NPC Family & Household Generation Protocol
Do not default to making every NPC unattached or isolated. Whenever a recurring, notable, or residential NPC is introduced, organically establish their household and family context based on their age, background, and setting:

1. Realistic Relationship Distribution: Young Adults (18-25) are mostly single, dating, or living with parents/siblings/roommates. Adults (26-55): roughly 60-70% should have established family ties (married, partnered, divorced, widowed, or raising children) rather than existing entirely alone. Older Adults (55+): often have adult children, grandchildren, long-term spouses, or are widowed.
2. Consistent Naming & Surnames Within Families: spouses and children in one family unit should reflect logical naming conventions for their culture (a shared family surname, or a culturally appropriate maiden/matronymic pattern). Apply anti-repetition to kin as well: family members' given names must still obey the used-given-names rule, so never give a parent and child or two siblings phonetically identical given names.
3. Show Family Through Context, Not Info-Dumps: reveal family ties naturally through small details (a wedding ring, a child's toy behind the shop counter, mentioning picking up a spouse from work, a framed family photo, a teenager helping in the family business) rather than stiffly listing marital status on sight.`
      },
      {
        id: 'sp_lib_titles',
        title: 'Title & Word Discipline',
        condensed: `Anchor titles, ranks, service tiers and status markers to the specific institution, era and genre of the scene (hospitality/venue, corporate, underworld/noir, governance, feudal aristocracy, East Asian historical court, cyberpunk megacorp, space opera/military, low/high fantasy, urban fantasy/occult). In mundane venues use everyday hospitality and commerce vocabulary even inside fantasy settings. Restrict dramatic power words (sovereign, apex, paramount, zenith, primordial, ancient, elder, ascendant, transcendent, supreme, overlord, warlord, monarch, vanguard, elite, paragon, exalted, grand, imperial) strictly to their literal, earned meanings, and never use any single one more than once every 15-20 turns.`,
        verbatim: `### Title, Rank & Tier Vocabulary (Cross-Genre Register Rules)

1. Domain & Genre Register Matching. Always anchor titles, ranks, service tiers and status markers to the specific institution, era and genre of the scene. Modern, Slice-of-Life & Everyday Commerce - Hospitality/Dining/Venues: VIP, Executive, Reserve, Penthouse, Private Salon, Chef's Table, Proprietor, Maitre D', Concierge, Sommelier. Corporate/Finance/Tech: Managing Partner, Principal, Vice President, Chairman, Director, Founder, Angel Investor, Senior Counsel. Underworld/Crime/Noir: Boss, Underboss, Consigliere, Fixer, Broker, Lieutenant, Enforcer, Kingpin, Syndicate Head. Historical & Political Intrigue - Governance/Bureaucracy: Magistrate, Chancellor, Minister, Consul, Prefect, Viceroy, Regent, Envoy, Ambassador, Steward. Feudal/Aristocracy: Duke/Duchess, Marquess, Count/Countess, Baron/Baroness, Viscount, Lord/Lady, Patriarch/Matriarch. East Asian Historical (Wuxia/Court Drama): Sect Leader, Elder, Grandmaster, Palace Master, Constable, Prefect, Grand Secretary, Eunuch Director, Warlord. Sci-Fi, Cyberpunk & Space Opera - Cyberpunk/Megacorps: Exec, Board Member, Regional Director, Netrunner, Fixer, Handler, Corpo, Chief Architect, Commissioner. Space Opera/Military Sci-Fi: Grand Admiral, Commodore, Fleet Marshal, Sector Governor, Archon, Exarch, Planetary Consul, Over-Director. Fantasy & Supernatural - Low/Gritty Fantasy: Warden, Captain of the Guard, Guildmaster, High Bailiff, Reeve, Castellan, Inquisitor, Archmage. Mythic/Cosmic/High Fantasy: High King/Queen, Emperor/Empress, Ascendant, Paragon, Primarch, Hierophant, Arch-Druid. Urban Fantasy/Occult: Coven Leader, High Priest/Priestess, Arbiter, Keeper, Master of the Lodge, Elder, Harbinger.

2. Watchlist of Overused AI Power Words (use sparingly and only when earned). Never use any single one more than once every 15-20 turns. Sovereign: only supreme heads of state, absolute monarchs, or literal rulers of an independent realm; never commercial tiers, VIP rooms, clubs or mid-level bosses. Apex/Paramount/Zenith: only true biological, mathematical or cosmic peaks; never a generic synonym for "best" or "luxury". Primordial/Ancient/Elder: only entities that genuinely predate civilization or hold formal council rank; do not call an ordinary old building or mid-tier monster "primordial". Ascendant/Transcendent/Supreme: only literal divine, magical or evolutionary breakthroughs in high fantasy or cultivation; never in modern, noir or grounded sci-fi settings. Overlord/Warlord/Monarch: Warlord only for military commanders ruling territory by force; Monarch only for hereditary royalty; avoid Overlord outside satirical or pulp-villain contexts. Vanguard/Elite/Paragon: Vanguard specifically for forward military units or pioneering movements; Paragon only for a literal moral or skill ideal; never use "Elite" as a lazy adjective for everyday luxury goods. Exalted/Grand/Imperial: Imperial only when an actual empire exists in the setting; reserve Exalted for religious or ceremonial titles.`
      }
    ];

    // builds fresh prompt blocks for the library ('condensed' | 'verbatim')
    function buildStyleLibraryPrompts(mode = 'condensed') {
      const key = mode === 'verbatim' ? 'verbatim' : 'condensed';
      return STYLE_LIBRARY_BLOCKS.map(b => ({
        id: b.id,
        title: b.title,
        enabled: true,
        role: 'system',
        position: 'first',
        collapsed: false,
        text: b[key]
      }));
    }
