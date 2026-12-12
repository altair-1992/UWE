// Name pools (S4). Original given-name and surname lists per naming convention, used
// by the Name Bank (S5) to offer fresh, culturally-appropriate candidates. Every entry
// is hand-picked to avoid the banned stock/cliché names and real franchise names.
// Pure data plus small pure lookups.
// ------------------------------------------------------------
    // Per-convention pools. `order` is how a full name is assembled: 'given' = "Given Surname",
    // 'surname' = "Surname Given" (East Asian). Surnames are drawn from the same convention.
    const CONVENTION_NAME_POOLS = {
      Chinese: {
        order: 'surname',
        given: ['Bao', 'Huan', 'Ruolan', 'Yian', 'Zhenhua', 'Xiaowen', 'Yulong', 'Haoran', 'Zhiyuan', 'Fen',
          'Ling', 'Shuqin', 'Junjie', 'Daxu', 'Wencai', 'Ping', 'Caihong', 'Lingyun', 'Tian', 'Ruizhi'],
        surnames: ['Zhang', 'Wang', 'Li', 'Zhao', 'Chen', 'Liu', 'Yang', 'Huang', 'Wu', 'Zhou',
          'Xu', 'Sun', 'Ma', 'Zhu', 'Hu', 'Guo', 'Lin', 'He', 'Gao', 'Luo']
      },
      Korean: {
        order: 'surname',
        given: ['Dae-sik', 'Hyunwoo', 'Min-jae', 'Seo-yeon', 'Ji-hoon', 'Eun-ji', 'Tae-hyun', 'Soo-bin', 'Young-ho', 'Chan-woo',
          'Na-ri', 'Bo-ram', 'Do-yun', 'Ha-eun', 'Jun-seo', 'Mi-ran', 'Sung-min', 'Ye-jin', 'Gyu-ri', 'Woo-jin'],
        surnames: ['Kim', 'Lee', 'Park', 'Choi', 'Jung', 'Kang', 'Yoon', 'Jang', 'Lim', 'Han',
          'Oh', 'Seo', 'Shin', 'Ryu', 'Kwon', 'Hwang', 'Ahn', 'Song']
      },
      Japanese: {
        order: 'given',
        given: ['Haruka', 'Ayame', 'Takumi', 'Rina', 'Souta', 'Mio', 'Kaede', 'Ren', 'Nao', 'Hikaru',
          'Yumi', 'Daichi', 'Sakura', 'Tsubaki', 'Kaito', 'Aoi', 'Riku', 'Mana', 'Emi', 'Shota'],
        surnames: ['Tanaka', 'Sato', 'Suzuki', 'Takahashi', 'Watanabe', 'Ito', 'Yamamoto', 'Nakamura', 'Kobayashi', 'Kato',
          'Yoshida', 'Yamada', 'Sasaki', 'Matsumoto', 'Inoue', 'Kimura']
      },
      English: {
        order: 'given',
        given: ['Tamsin', 'Alaric', 'Rowena', 'Gideon', 'Prudence', 'Cormac', 'Elspeth', 'Desmond', 'Imogen', 'Rupert',
          'Beatrix', 'Cedric', 'Harriet', 'Nigel', 'Wendell', 'Ophelia', 'Gareth', 'Millicent', 'Hollis', 'Baxter'],
        surnames: ['Ashford', 'Blackwood', 'Thornton', 'Whitfield', 'Holloway', 'Pemberton', 'Fairfax', 'Larkin', 'Doyle', 'Marsh',
          'Quill', 'Wrenfield', 'Harlow', 'Beaumont', 'Crane']
      },
      Fantasy: {
        order: 'given',
        given: ['Teodor', 'Aymer', 'Corvin', 'Sorel', 'Naevys', 'Fenrik', 'Calira', 'Orin', 'Vesh', 'Amaranth',
          'Kestrel', 'Pellen', 'Isolde', 'Ronan', 'Talith', 'Bramble'],
        surnames: ['Vance', 'Duskvale', 'Emberly', 'Thornwood', 'Ashwick', 'Nightbriar', 'Hollowmere', 'Gilden', 'Vale', 'Wren',
          'Blackmere', 'Stonemoor', 'Farrow']
      },
      Elven: {
        order: 'given',
        given: ['Thalira', 'Elandor', 'Sylwen', 'Vaeril', 'Myril', 'Caelum', 'Lirien', 'Orien', 'Faelan', 'Nimue',
          'Elowen', 'Thalion', 'Seraphine', 'Aerendil', 'Lunara'],
        surnames: ['Moonwhisper', 'Starlight', 'Riverwind', 'Silverleaf', 'Dawnbreeze', 'Nightshade', 'Stormweaver', 'Frostbloom', 'Shadowglen', 'Sunshadow',
          'Emberwind', 'Duskvale', 'Thistledown', 'Goldenshade', 'Everdew', 'Brightwood']
      }
    };
    // combined pools for cross-convention naming options (all cultures pooled together)
    const COMBINED_GIVEN = [...CONVENTION_NAME_POOLS.Chinese.given, ...CONVENTION_NAME_POOLS.Korean.given,
      ...CONVENTION_NAME_POOLS.Japanese.given, ...CONVENTION_NAME_POOLS.English.given,
      ...CONVENTION_NAME_POOLS.Fantasy.given, ...CONVENTION_NAME_POOLS.Elven.given];
    const COMBINED_SURNAMES = [...CONVENTION_NAME_POOLS.Chinese.surnames, ...CONVENTION_NAME_POOLS.Korean.surnames,
      ...CONVENTION_NAME_POOLS.Japanese.surnames, ...CONVENTION_NAME_POOLS.English.surnames,
      ...CONVENTION_NAME_POOLS.Fantasy.surnames, ...CONVENTION_NAME_POOLS.Elven.surnames];

    Object.assign(CONVENTION_NAME_POOLS, {
      All: { order: 'given', given: COMBINED_GIVEN, surnames: COMBINED_SURNAMES },
      Mixed: { order: 'given', given: COMBINED_GIVEN, surnames: COMBINED_SURNAMES }
    });

    // the conventions a Name Bank can use
    const NAMING_CONVENTIONS = Object.keys(CONVENTION_NAME_POOLS);

    // resolves a pool by convention name, falling back to English for unknown values.
    function getConventionNamePool(convention) {
      const key = String(convention || '').trim();
      return CONVENTION_NAME_POOLS[key] || CONVENTION_NAME_POOLS.English;
    }
