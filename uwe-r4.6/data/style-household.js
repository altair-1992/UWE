// Household config per preset (S10): age-bracket distribution, household forms and
// show-don't-tell clues. Data only; engine/household.js rolls seeds and the model uses
// them. The 26-55 bracket is weighted to the user's 60-70% family-tie rule.
// ------------------------------------------------------------
    // default age brackets (young / adult / older) with weighted household statuses
    const HOUSEHOLD_BRACKETS = [
      { min: 18, max: 25, weights: { single: 45, dating: 20, withParents: 20, siblingsOrRoommates: 15 } },
      { min: 26, max: 55, weights: { married: 25, partnered: 20, single: 30, divorced: 10, widowed: 5, withChildren: 10 } },
      { min: 56, max: 120, weights: { married: 40, widowed: 30, single: 20, grandparent: 10 } }
    ];

    // status key -> the phrasing used in a seed line
    const HOUSEHOLD_STATUS_LABEL = {
      single: 'single',
      dating: 'dating',
      withParents: 'living with parents',
      siblingsOrRoommates: 'sharing with siblings or roommates',
      married: 'married',
      partnered: 'partnered',
      divorced: 'divorced',
      widowed: 'widowed',
      withChildren: 'married, raising children',
      grandparent: 'a grandparent with adult children'
    };

    // generic show-don't-tell clues (wedding band, child's toy, family photo, ...)
    const HOUSEHOLD_TELLS = [
      'a worn wedding band',
      'a child\u2019s toy behind the counter',
      'a framed family photo',
      'mentioning a spouse being picked up after work',
      'a teenager helping in the family business'
    ];

    // preset id -> setting-specific tells (S10)
    const PRESET_HOUSEHOLD_TELLS = {
      blank: [],
      cultivation: ['an ancestor tablet on the wall', 'a jade pendant worn close', 'a spirit-stone charm for a child'],
      wuxia: ['a faded jade token from a parent', 'a family sword kept above the hearth'],
      isekai: ['a family crest ring', 'a portrait in the manor hall'],
      medieval: ['a signet ring', 'an apron hung by the kitchen door', 'a reserved family pew'],
      post_apocalyptic: ['a ring kept among the salvage', 'a child\u2019s toy in the shelter'],
      grimdark: ['a relic medallion', 'a war pendant worn for a lost spouse'],
      urban_fantasy: ['a court sigil', 'a lodge ring', 'a warded family door'],
      scifi: ['a paired neural-band', 'a ship-family tattoo', 'a holo of a partner on the console'],
      seafaring: ['a knotted rope bracelet', 'a name carved into the ship\u2019s rail']
    };

    // preset id -> age brackets tuned to each world's culture/demographics (S10)
const PRESET_HOUSEHOLD_BRACKETS = {
  blank: HOUSEHOLD_BRACKETS,
  cultivation: [
    { min: 16, max: 25, weights: { single: 40, withParents: 30, dating: 15, siblingsOrRoommates: 15 } },
    { min: 26, max: 55, weights: { married: 30, partnered: 15, single: 25, withChildren: 15, divorced: 5, widowed: 5, withParents: 5 } },
    { min: 56, max: 120, weights: { married: 35, widowed: 30, single: 15, grandparent: 20 } }
  ],
  wuxia: [
    { min: 16, max: 25, weights: { single: 40, withParents: 25, dating: 15, siblingsOrRoommates: 20 } },
    { min: 26, max: 55, weights: { married: 30, partnered: 15, single: 30, withChildren: 10, divorced: 5, widowed: 5, withParents: 5 } },
    { min: 56, max: 120, weights: { married: 40, widowed: 25, single: 15, grandparent: 20 } }
  ],
  medieval: [
    { min: 16, max: 25, weights: { single: 30, withParents: 35, dating: 15, siblingsOrRoommates: 20 } },
    { min: 26, max: 55, weights: { married: 40, partnered: 10, single: 15, withChildren: 20, divorced: 5, widowed: 5, withParents: 5 } },
    { min: 56, max: 120, weights: { married: 45, widowed: 25, single: 10, grandparent: 20 } }
  ],
  grimdark: [
    { min: 16, max: 25, weights: { single: 50, withParents: 20, dating: 15, siblingsOrRoommates: 15 } },
    { min: 26, max: 55, weights: { married: 25, partnered: 15, single: 30, withChildren: 15, divorced: 10, widowed: 5 } },
    { min: 56, max: 120, weights: { married: 35, widowed: 35, single: 20, grandparent: 10 } }
  ],
  post_apocalyptic: [
    { min: 16, max: 25, weights: { single: 45, withParents: 25, dating: 15, siblingsOrRoommates: 15 } },
    { min: 26, max: 55, weights: { married: 20, partnered: 15, single: 30, withChildren: 20, divorced: 10, widowed: 5 } },
    { min: 56, max: 120, weights: { married: 30, widowed: 30, single: 25, grandparent: 15 } }
  ],
  urban_fantasy: [
    { min: 18, max: 25, weights: { single: 45, dating: 20, withParents: 20, siblingsOrRoommates: 15 } },
    { min: 26, max: 55, weights: { married: 25, partnered: 20, single: 30, divorced: 10, widowed: 5, withChildren: 10 } },
    { min: 56, max: 120, weights: { married: 40, widowed: 30, single: 20, grandparent: 10 } }
  ],
  scifi: [
    { min: 18, max: 25, weights: { single: 50, dating: 20, siblingsOrRoommates: 20, withParents: 10 } },
    { min: 26, max: 55, weights: { married: 20, partnered: 25, single: 30, divorced: 10, widowed: 5, withChildren: 10 } },
    { min: 56, max: 120, weights: { married: 35, widowed: 30, single: 25, grandparent: 10 } }
  ],
  isekai: [
    { min: 16, max: 25, weights: { single: 70, dating: 10, withParents: 10, siblingsOrRoommates: 10 } },
    { min: 26, max: 55, weights: { married: 25, partnered: 15, single: 35, withChildren: 10, divorced: 10, widowed: 5 } },
    { min: 56, max: 120, weights: { married: 40, widowed: 25, single: 20, grandparent: 15 } }
  ],
  seafaring: [
    { min: 16, max: 25, weights: { single: 55, dating: 15, siblingsOrRoommates: 15, withParents: 15 } },
    { min: 26, max: 55, weights: { married: 25, partnered: 15, single: 30, withChildren: 15, divorced: 10, widowed: 5 } },
    { min: 56, max: 120, weights: { married: 40, widowed: 25, single: 25, grandparent: 10 } }
  ]
};

// merges the generic config with any preset-specific brackets and tells
function householdConfigFor(world) {
  const id = world?.uiBase || world?.id || '';
  const brackets = (id && PRESET_HOUSEHOLD_BRACKETS[id]) ? PRESET_HOUSEHOLD_BRACKETS[id] : HOUSEHOLD_BRACKETS;
  const tells = (id && Array.isArray(PRESET_HOUSEHOLD_TELLS[id]) && PRESET_HOUSEHOLD_TELLS[id].length)
    ? PRESET_HOUSEHOLD_TELLS[id]
    : HOUSEHOLD_TELLS;
  return { brackets, tells };
}


    // v1.9b: household flavour for the four current presets missing from the old register.
    Object.assign(PRESET_HOUSEHOLD_TELLS, {
      system_gates: ['a hunter association badge beside a family photograph', 'a gate-alert charm kept near the door'],
      tower_trials: ['a sponsor token wrapped in a family keepsake', 'a hand-drawn floor map shared by siblings'],
      time_timelines: ['a photograph from a future that has not happened', 'an object kept as proof of a changed event'],
      shounen: ['a team photograph pinned above the desk', 'a training keepsake from a parent or mentor']
    });
    Object.assign(PRESET_HOUSEHOLD_BRACKETS, {
      system_gates: HOUSEHOLD_BRACKETS,
      tower_trials: HOUSEHOLD_BRACKETS,
      time_timelines: HOUSEHOLD_BRACKETS,
      shounen: HOUSEHOLD_BRACKETS
    });
