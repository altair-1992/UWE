// Variant engine (V1/V2): registry, overlay merge, merged world id (main__variant).
// Data shape per variant (spec section 6):
// { id, name, tagline, worldName?, lore:{premise, canon:{mode,items}, rules:{mode,items}, tone, tropes:{mode,items}},
//   progression: null|{name, baseNeed, stages[]}, traits:{labelA,labelB,optionsA:{mode,items},optionsB:{mode,items}},
//   attributes: null|[], resources: null|[], factionRanks: null|[], origins:{mode,items[]},
//   calendar: null|{minutesPerDay,daysPerYear,startYear},
//   creation:{labels:{},gear[],factions[],hooks[],ambitions[],temperaments[],cheatTypes[],extras[]},
//   pool:{bodies[],aptitudes[],techniques[],professions[],regions[],places[]},
//   skin:{badge,emblem,titles:{},tabs:{}} }
// Overlay modes: 'replace' | 'append' | 'prepend' | null (skip field).

const VARIANTS = {}; // mainId -> variant[]
const VARIANT_STYLE_HOOKS = {}; // mainId -> hook[] (V12 groundwork)

// Register one or more variants under one or more mainIds (V6 cross-listing).
// mainId: string | string[] — preset id(s) these variants belong to.
// A variant may also carry appliesTo: string[] to register under extra presets.
function registerVariants(mainId, variants) {
  if (!mainId) return;
  const ids = (Array.isArray(mainId) ? mainId : [mainId]).map(String);
  const arr = Array.isArray(variants) ? variants : [];
  const add = (id, variant) => {
    if (!id || !variant || typeof variant !== 'object' || !variant.id) return;
    const list = VARIANTS[id] || (VARIANTS[id] = []);
    // Re-registering the same definition must not create duplicate picker entries.
    if (!list.some(existing => existing.id === variant.id)) list.push(variant);
  };
  for (const v of arr) {
    if (!v || typeof v !== 'object') continue;
    // Keep the owning preset identity on the definition so hooks and diagnostics
    // can resolve the correct base even when a variant is cross-listed.
    if (!v.mainId) v.mainId = ids[0];
    for (const id of ids) add(id, v);
    if (Array.isArray(v.appliesTo)) {
      for (const id of v.appliesTo) add(String(id), v);
    }
  }
}

function getVariants(mainId) {
  return VARIANTS[String(mainId)] || [];
}

function getVariant(mainId, variantId) {
  return (getVariants(String(mainId)) || []).find(v => v.id === variantId) || null;
}

// Find the variant that applies to a given main preset id.
// Checks direct registration first, then falls back to appliesTo cross-list (V7).
function findVariantFor(mainId, variantId) {
  if (!mainId || !variantId || variantId === 'Standard' || variantId === 'standard') return null;
  const v = getVariant(mainId, variantId);
  if (v) return v;
  for (const id of Object.keys(VARIANTS)) {
    const cand = (VARIANTS[id] || []).find(c => c.id === variantId && c.appliesTo && c.appliesTo.includes(String(mainId)));
    if (cand) return cand;
  }
  return null;
}

// Merge one field with an overlay mode.
function mergeField(mainVal, variantVal, mode) {
  if (variantVal == null || mode === null) return mainVal;
  if (mode === 'replace') return cloneDeep(variantVal);
  if (Array.isArray(mainVal) && Array.isArray(variantVal)) {
    if (mode === 'append') return [...mainVal, ...variantVal];
    if (mode === 'prepend') return [...variantVal, ...mainVal];
  }
  return cloneDeep(variantVal);
}

// Overlay-capable creation sections (schema option pools and extra wizard fields).
const VARIANT_CREATION_SECTIONS = ['gear', 'factions', 'hooks', 'ambitions', 'temperaments', 'cheatTypes', 'extras'];
// Overlay-capable creation pool keys (starting body/aptitude/technique/profession/region/place).
const VARIANT_POOL_KEYS = ['bodies', 'aptitudes', 'techniques', 'professions', 'regions', 'places'];

// Reads one overlay field. A plain array means 'replace'; { mode, items } means an explicit overlay.
function readOverlay(raw) {
  if (raw == null) return null;
  if (Array.isArray(raw)) return { mode: 'replace', items: raw };
  if (Array.isArray(raw.items)) return { mode: raw.mode || 'replace', items: raw.items };
  return null;
}

// The main preset's own creation schema (labels, option pools, extra wizard fields).
// A merged variant id is not in PRESET_CREATION_SCHEMA, so the base preset must be resolved first.
function baseCreationSchema(mainPreset) {
  const id = mainPreset?.id || 'blank';
  const own = (typeof PRESET_CREATION_SCHEMA !== 'undefined' && PRESET_CREATION_SCHEMA[id])
    || (mainPreset?.creation && typeof mainPreset.creation === 'object' ? mainPreset.creation : {})
    || {};
  const schema = { ...own };
  for (const k of VARIANT_CREATION_SECTIONS) {
    if (Array.isArray(own[k])) schema[k] = [...own[k]];
  }
  if (own.labels) schema.labels = { ...own.labels };
  if (Array.isArray(own.extras)) schema.extras = [...own.extras];
  return schema;
}

// The main preset's own creation pool (naming convention, sample names, option lists).
function baseCreationPool(mainPreset) {
  const id = mainPreset?.id || 'blank';
  const own = (mainPreset?.creationPool && typeof mainPreset.creationPool === 'object')
    ? mainPreset.creationPool
    : ((typeof PRESET_CREATION_EXTRAS !== 'undefined' && PRESET_CREATION_EXTRAS[id]) || {});
  const pool = {};
  if (own.namingConvention) pool.namingConvention = own.namingConvention;
  if (Array.isArray(own.sampleNames)) pool.sampleNames = [...own.sampleNames];
  for (const k of VARIANT_POOL_KEYS) {
    if (Array.isArray(own[k])) pool[k] = [...own[k]];
  }
  return pool;
}

function cloneDeep(v) {
  if (v === null || v === undefined) return v;
  if (Array.isArray(v)) return v.map(cloneDeep);
  if (typeof v === 'object') {
    const out = {};
    for (const k of Object.keys(v)) out[k] = cloneDeep(v[k]);
    return out;
  }
  return v;
}

// Apply a variant object on top of a main preset, returning a merged preset.
// The result carries id 'main__variant' and variant metadata (V2).
function applyVariant(mainPreset, variant) {
  if (!mainPreset || !variant) return mainPreset;
  const mainId = mainPreset.id || 'blank';
  const merged = { ...cloneDeep(mainPreset) };
  merged.variant = { mainId, variantId: variant.id, name: variant.name, tagline: variant.tagline };
  if (variant.worldName) merged.name = variant.worldName;
  if (variant.tagline) merged.description = variant.tagline;

  // lore overlay
  if (variant.lore) {
    merged.lore = merged.lore || {};
    if (variant.lore.premise != null) merged.lore.premise = variant.lore.premise;
    if (variant.lore.tone != null) merged.lore.tone = variant.lore.tone;
    if (variant.lore.canon) merged.lore.canon = mergeField(merged.lore.canon, variant.lore.canon.items, variant.lore.canon.mode);
    if (variant.lore.rules) merged.lore.rules = mergeField(merged.lore.rules, variant.lore.rules.items, variant.lore.rules.mode);
    if (variant.lore.tropes) merged.lore.tropes = mergeField(merged.lore.tropes, variant.lore.tropes.items, variant.lore.tropes.mode);
  }

  // progression overlay
  if (variant.progression) {
    merged.progression = { ...(merged.progression || {}), ...cloneDeep(variant.progression) };
    if (variant.progression.stages) merged.progression.stages = cloneDeep(variant.progression.stages);
  }

  // traits overlay
  if (variant.traits) {
    merged.traits = merged.traits || {};
    if (variant.traits.labelA != null) merged.traits.labelA = variant.traits.labelA;
    if (variant.traits.labelB != null) merged.traits.labelB = variant.traits.labelB;
    if (variant.traits.optionsA) merged.traits.optionsA = mergeField(merged.traits.optionsA, variant.traits.optionsA.items, variant.traits.optionsA.mode);
    if (variant.traits.optionsB) merged.traits.optionsB = mergeField(merged.traits.optionsB, variant.traits.optionsB.items, variant.traits.optionsB.mode);
  }

  // scalar array overlays (replace / null only)
  if (variant.attributes != null) merged.attributes = variant.attributes === null ? null : cloneDeep(variant.attributes);
  if (variant.resources != null) merged.resources = variant.resources === null ? null : cloneDeep(variant.resources);
  if (variant.factionRanks != null) merged.factionRanks = variant.factionRanks === null ? null : cloneDeep(variant.factionRanks);

  // origins overlay
  if (variant.origins) {
    merged.origins = mergeField(merged.origins, variant.origins.items, variant.origins.mode);
  }

  // calendar overlay
  if (variant.calendar) merged.calendar = { ...(merged.calendar || {}), ...cloneDeep(variant.calendar) };

  // creation overlay
  // Seed from the base preset first so a variant inherits the main genre's labels,
  // option pools and extra wizard fields instead of silently dropping them.
  merged.creation = merged.creation || baseCreationSchema(mainPreset);
  if (variant.creation) {
    const c = variant.creation;
    if (c.labels) merged.creation.labels = { ...(merged.creation.labels || {}), ...c.labels };
    for (const k of VARIANT_CREATION_SECTIONS) {
      const ov = readOverlay(c[k]);
      if (ov) merged.creation[k] = mergeField(merged.creation[k], ov.items, ov.mode);
    }
  }

  // pool overlay
  // Same rule: start from the main preset's pool so naming convention, sample names
  // and untouched option lists survive the variant.
  merged.creationPool = merged.creationPool || baseCreationPool(mainPreset);
  if (variant.pool) {
    const p = variant.pool;
    // Copy scalar namingConvention and sampleNames from variant if present
    if (p.namingConvention) merged.creationPool.namingConvention = p.namingConvention;
    if (Array.isArray(p.sampleNames)) merged.creationPool.sampleNames = [...p.sampleNames];
    for (const k of VARIANT_POOL_KEYS) {
      const ov = readOverlay(p[k]);
      if (ov) merged.creationPool[k] = mergeField(merged.creationPool[k], ov.items, ov.mode);
    }
  }

  // skin overlay (V8)
  // uiBase always points at the main genre so the base skin, title registers, household
  // config and ban profile keep resolving even when the variant adds no skin of its own.
  merged.uiBase = mainPreset.uiBase || mainId;
  if (variant.skin) {
    merged.skin = { ...(merged.skin || {}), ...cloneDeep(variant.skin) };
  }

  merged.id = `${mainId}__${variant.id}`;

  // V12 groundwork: run variant style hooks (non-fatal).
  runVariantStyleHooks(merged, variant);

  return merged;
}

// Resolve a preset with a variant applied. variantId may be null/undefined/'Standard' -> return main preset unchanged.
// Uses findVariantFor so cross-listed variants (appliesTo) resolve for Genre Forge / custom_blend presets (V7).
function resolveVariantPreset(mainPreset, variantId) {
  if (!mainPreset || !variantId || variantId === 'Standard' || variantId === 'standard') return mainPreset;
  const variant = findVariantFor(mainPreset.id || 'blank', variantId);
  if (!variant) return mainPreset;
  return applyVariant(mainPreset, variant);
}

// V12 groundwork: variant style hook registry + runner.
// Hooks receive (mergedPreset, variant) and may mutate mergedPreset. Failures are non-fatal.
function registerVariantStyleHook(mainId, hook) {
  if (!mainId || typeof hook !== 'function') return;
  const id = String(mainId);
  VARIANT_STYLE_HOOKS[id] = (VARIANT_STYLE_HOOKS[id] || []).concat(hook);
}

function runVariantStyleHooks(mergedPreset, variant) {
  if (!mergedPreset || !variant) return;
  const baseId = mergedPreset.uiBase || mergedPreset.variant?.mainId || variant.mainId
    || String(mergedPreset.id || '').split('__')[0];
  const keys = [...new Set([baseId, variant.mainId, mergedPreset.id].filter(Boolean))];
  const hooks = [...new Set(keys.flatMap(id => VARIANT_STYLE_HOOKS[id] || []))];
  for (const h of hooks) {
    try { h(mergedPreset, variant); } catch { /* hook failures are non-fatal */ }
  }
}

// Wave 1 variant data (Post-Apocalyptic and Isekai per spec section 4B).
registerVariants('post_apocalyptic', [
  {
    id: 'zombie',
    name: 'Zombie Outbreak',
    tagline: 'The dead rose. Civilization fell. Survive the horde.',
    worldName: 'Ruinborn Wasteland — Zombie Outbreak',
    lore: {
      premise: 'A fast-spreading plague turned most of humanity into aggressive undead. You are a survivor in a quarantined wasteland.',
      canon: { mode: 'append', items: ['Zombies are attracted to sound and heat.', 'Firearms are loud and draw crowds.'] },
      rules: { mode: 'append', items: ['Ammunition is scarce; melee is often safer.', 'Safe zones are rare and heavily guarded.'] },
      tone: 'Desperate survival horror with flickers of hope.',
      tropes: { mode: 'replace', items: ['Undead horde', 'Quarantine zone', 'Scavenger economy', 'Last safe bastion'] }
    },
    traits: { labelA: 'Strain', labelB: 'Role', optionsA: { mode: 'append', items: [{ id: 'immune', name: 'Immune Carrier', mult: 1.0, weight: 1 }, { id: 'bitten', name: 'Bitten (Time is short)', mult: 0.8, weight: 1 }] }, optionsB: { mode: 'append', items: [{ id: 'scavenger', name: 'Scavenger', mult: 1.0, weight: 1 }, { id: 'guard', name: 'Safe-Zone Guard', mult: 1.0, weight: 1 }] } },
    origins: { mode: 'append', items: [{ name: 'Safe-Zone Refugee', stage: 0, resources: {} }, { name: 'Lone Scavenger', stage: 0, resources: {} }] },
    pool: { bodies: ['Hardened Survivor', 'Former Athlete'], aptitudes: ['Scavenging', 'Close Combat'], techniques: ['Bash', 'Quiet Takedown'], professions: ['Scavenger', 'Guard'], regions: ['Quarantine Zone', 'Dead City'], places: ['Safe-House', 'Scrap Yard'] },
    skin: { badge: '🧟', titles: { start: 'Survivor' } }
  },
  {
    id: 'alien',
    name: 'Alien Occupation',
    tagline: 'They came from the sky. Now they rule.',
    worldName: 'Ruinborn Wasteland — Alien Occupation',
    lore: {
      premise: 'Alien overlords now govern Earth from floating citadels. Human collaborators and resistance cells fight in the shadows.',
      canon: { mode: 'append', items: ['Alien citadels hover over every major city.', 'Collaborators enjoy privileges; resistors live underground.'] },
      rules: { mode: 'append', items: ['Alien tech is forbidden to humans.', 'Resistance cells operate in secret.'] },
      tone: 'Occupation resistance with alien mystery.',
      tropes: { mode: 'replace', items: ['Alien citadel', 'Human collaborator', 'Underground resistance', 'Xenotech artifact'] }
    },
    traits: { labelA: 'Status', labelB: 'Faction', optionsA: { mode: 'append', items: [{ id: 'collaborator', name: 'Collaborator', mult: 1.0, weight: 1 }, { id: 'resistor', name: 'Resistance Fighter', mult: 1.0, weight: 1 }] }, optionsB: { mode: 'append', items: [{ id: 'cell', name: 'Resistance Cell', mult: 1.0, weight: 1 }, { id: 'scavenger', name: 'Xenotech Scavenger', mult: 1.0, weight: 1 }] } },
    origins: { mode: 'append', items: [{ name: 'Resistance Operative', stage: 0, resources: {} }, { name: 'Collaborator Aide', stage: 0, resources: {} }] },
    pool: { bodies: ['Resistance Fighter', 'Lab Technician'], aptitudes: ['Stealth', 'Alien Tech'], techniques: ['Sabotage', 'Signal Jam'], professions: ['Resistance', 'Scavenger'], regions: ['Occupied City', 'Alien Citadel'], places: ['Safe House', 'Resistance Base'] },
    skin: { badge: '👽', titles: { start: 'Operative' } }
  },
  {
    id: 'nuclear_wasteland',
    name: 'Nuclear Fallout',
    tagline: 'The missiles flew. The world burned.',
    worldName: 'Ruinborn Wasteland — Nuclear Fallout',
    lore: {
      premise: 'Nuclear exchange reduced cities to glass and fallout. You survive in a radioactive wasteland scrounging for clean water and fuel.',
      canon: { mode: 'append', items: ['Fallout zones are lethal without rad gear.', 'Pre-fall bunkers hold guarded stockpiles.'] },
      rules: { mode: 'append', items: ['Rad exposure accumulates and causes lasting sickness.', 'Clean water and fuel are the real currency.'] },
      tone: 'Grim radioactive survival.',
      tropes: { mode: 'replace', items: ['Fallout shelter', 'Rad-scorched ruins', 'Pre-fall relic', 'Wasteland trader'] }
    },
    traits: { labelA: 'Rad Tolerance', labelB: 'Survivor Role', optionsA: { mode: 'append', items: [{ id: 'rad_hardy', name: 'Rad-Hardy', mult: 1.0, weight: 1 }, { id: 'rad_sensitive', name: 'Rad-Sensitive', mult: 0.85, weight: 1 }] }, optionsB: { mode: 'append', items: [{ id: 'scavenger', name: 'Wasteland Scavenger', mult: 1.0, weight: 1 }, { id: 'trader', name: 'Caravan Trader', mult: 1.0, weight: 1 }] } },
    origins: { mode: 'append', items: [{ name: 'Bunker Dweller', stage: 0, resources: {} }, { name: 'Surface Nomad', stage: 0, resources: {} }] },
    pool: { bodies: ['Rad-Hardened Build', 'Lean Nomad Frame'], aptitudes: ['Rad Detection', 'Scrap Mechanics'], techniques: ['Rad Flush', 'Jury-Rig Repair'], professions: ['Scavenger', 'Mechanic'], regions: ['Glass Crater', 'Fallout Belt'], places: ['Bunker Vault', 'Trading Post'] },
    skin: { badge: '☢️', titles: { start: 'Survivor' } }
  },
  {
    id: 'eco_collapse',
    name: 'Ecological Collapse',
    tagline: 'The biosphere broke. Now nature reclaims everything.',
    worldName: 'Ruinborn Wasteland — Ecological Collapse',
    lore: {
      premise: 'Climate collapse and ecosystem failure turned the world into overgrown, storm-ravaged ruins. Civilization survives in scattered enclaves.',
      canon: { mode: 'append', items: ['Storms and blight sweep the continent unpredictably.', 'Feral flora and fauna have reclaimed the cities.'] },
      rules: { mode: 'append', items: ['Clean soil and seeds are priceless.', 'Travel is seasonal; storm season traps everyone in place.'] },
      tone: 'Overgrown, melancholy survival.',
      tropes: { mode: 'replace', items: ['Overgrown ruin', 'Seed vault', 'Storm shelter', 'Feral beast'] }
    },
    traits: { labelA: 'Blight Resistance', labelB: 'Enclave Role', optionsA: { mode: 'append', items: [{ id: 'hardy', name: 'Blight-Hardy', mult: 1.0, weight: 1 }, { id: 'sensitive', name: 'Blight-Sensitive', mult: 0.85, weight: 1 }] }, optionsB: { mode: 'append', items: [{ id: 'gardener', name: 'Enclave Gardener', mult: 1.0, weight: 1 }, { id: 'ranger', name: 'Wasteland Ranger', mult: 1.0, weight: 1 }] } },
    origins: { mode: 'append', items: [{ name: 'Seed-Vault Keeper', stage: 0, resources: {} }, { name: 'Overgrown Ruin Drifter', stage: 0, resources: {} }] },
    pool: { bodies: ['Ranger Frame', 'Gardener Build'], aptitudes: ['Herbalism', 'Weather Reading'], techniques: ['Seed Cache', 'Storm Shelter'], professions: ['Gardener', 'Ranger'], regions: ['Overgrown City', 'Blighted Marsh'], places: ['Seed Vault', 'Storm Cellar'] },
    skin: { badge: '🌱', titles: { start: 'Tender' } }
  },
  {
    id: 'cryo_revival',
    name: 'Cryo Sleeper Revival',
    tagline: 'You woke up centuries late. The world moved on without you.',
    worldName: 'Ruinborn Wasteland — Cryo Sleeper Revival',
    lore: {
      premise: 'You were placed in cryogenic stasis before the fall and revived into a world that forgot you existed. Facilities are decaying and wake-up pods are failing.',
      canon: { mode: 'append', items: ['Cryo facilities are failing and power is fading.', 'Most sleepers never woke; you are among the few.'] },
      rules: { mode: 'append', items: ['Cryo sickness fades over days of activity.', 'Pre-fall knowledge is valuable but often outdated.'] },
      tone: 'Lonely, displaced awakening.',
      tropes: { mode: 'replace', items: ['Cryo pod', 'Decaying facility', 'Pre-fall archive', 'Lost sleeper'] }
    },
    traits: { labelA: 'Cryo Sickness', labelB: 'Facility Role', optionsA: { mode: 'append', items: [{ id: 'fading', name: 'Fading Cryo Sickness', mult: 0.9, weight: 1 }, { id: 'clear', name: 'Cleared Mind', mult: 1.0, weight: 1 }] }, optionsB: { mode: 'append', items: [{ id: 'technician', name: 'Facility Technician', mult: 1.0, weight: 1 }, { id: 'civilian', name: 'Pre-Fall Civilian', mult: 1.0, weight: 1 }] } },
    origins: { mode: 'append', items: [{ name: 'Revived Sleeper', stage: 0, resources: {} }, { name: 'Facility Technician', stage: 1, resources: {} }] },
    pool: { bodies: ['Cryo-Weakened Frame', 'Technician Build'], aptitudes: ['Facility Maintenance', 'Pre-Fall Knowledge'], techniques: ['Pod Repair', 'Power Cell Swap'], professions: ['Technician', 'Archivist'], regions: ['Cryo Facility', 'Stasis Wing'], places: ['Control Room', 'Pod Bay'] },
    skin: { badge: '❄️', titles: { start: 'Sleeper' } }
  },
  {
    id: 'resource_wars',
    name: 'Resource Wars',
    tagline: 'The last oil well, the last aquifer — worth killing for.',
    worldName: 'Ruinborn Wasteland — Resource Wars',
    lore: {
      premise: 'Society collapsed fighting over the last remaining resources. Warlords control aquifers and refineries while free settlements scrounge in between.',
      canon: { mode: 'append', items: ['Aquifers and refineries are the primary strategic assets.', 'Warlord armies patrol the resource corridors.'] },
      rules: { mode: 'append', items: ['Resource control determines who eats and who starves.', 'Neutral trading posts are the only safe ground.'] },
      tone: 'Gritty, resource-scarce conflict.',
      tropes: { mode: 'replace', items: ['Warlord fortress', 'Aquifer well', 'Refinery convoy', 'Trading post'] }
    },
    traits: { labelA: 'Resource Access', labelB: 'Faction Role', optionsA: { mode: 'append', items: [{ id: 'aquifer', name: 'Aquifer Access', mult: 1.0, weight: 1 }, { id: 'refinery', name: 'Refinery Access', mult: 1.0, weight: 1 }] }, optionsB: { mode: 'append', items: [{ id: 'warlord', name: 'Warlord Lieutenant', mult: 1.0, weight: 1 }, { id: 'free', name: 'Free Settler', mult: 1.0, weight: 1 }] } },
    origins: { mode: 'append', items: [{ name: 'Free Settler', stage: 0, resources: {} }, { name: 'Warlord Lieutenant', stage: 1, resources: {} }] },
    pool: { bodies: ['Militia Build', 'Settler Frame'], aptitudes: ['Convoy Defense', 'Water Rights Negotiation'], techniques: ['Convoy Guard', 'Well Repair'], professions: ['Settler', 'Lieutenant'], regions: ['Aquifer Valley', 'Refinery Corridor'], places: ['Trading Post', 'Warlord Gate'] },
    skin: { badge: '🛢️', titles: { start: 'Settler' } }
  }
]);

registerVariants('isekai', [
  {
    id: 'summoned',
    name: 'Summoned Hero',
    tagline: 'A kingdom called you from another world.',
    worldName: 'Another Life in Aethelgard — Summoned Hero',
    lore: {
      premise: 'You were summoned by a magic circle into a fantasy realm that needs a hero. Nobles and priests watch your every move.',
      canon: { mode: 'append', items: ['A summoning ritual brought you to Aethelgard.', 'The royal court expects you to fulfill a prophecy.'] },
      rules: { mode: 'append', items: ['Magic is common among natives; you carry a unique gift.', 'The kingdom\u2019s fate is tied to the summoned hero.'] },
      tone: 'Classic heroic fantasy summons.',
      tropes: { mode: 'replace', items: ['Summoning circle', 'Royal court', 'Unique cheat skill', 'Prophecy'] }
    },
    traits: { labelA: 'Origin', labelB: 'Class', optionsA: { mode: 'append', items: [{ id: 'modern', name: 'Modern Earthling', mult: 1.0, weight: 1 }] }, optionsB: { mode: 'append', items: [{ id: 'swordsman', name: 'Swordsman', mult: 1.0, weight: 1 }, { id: 'mage', name: 'Court Mage', mult: 1.0, weight: 1 }] } },
    origins: { mode: 'append', items: [{ name: 'Summoned Champion', stage: 0, resources: {} }] },
    pool: { bodies: ['Summoned Body', 'Noble Vessel'], aptitudes: ['Swordplay', 'Magic'], techniques: ['Basic Slash', 'Minor Cantrip'], professions: ['Hero', 'Adventurer'], regions: ['Royal Capital', 'Academy Grounds'], places: ['Summoning Hall', 'Throne Room'] },
    skin: { badge: '📜', titles: { start: 'Summoned' } }
  },
  {
    id: 'slowlife',
    name: 'Slow-Life Reincarnation',
    tagline: 'Reincarnated into a quiet life, if you can keep it.',
    worldName: 'Another Life in Aethelgard — Slow-Life Reincarnation',
    lore: {
      premise: 'You reincarnated as a child in a peaceful countryside village. No dark lord, no prophecy — just a slow life.',
      canon: { mode: 'append', items: ['You were reincarnated with memories of your past life.', 'The village knows nothing of your origins.'] },
      rules: { mode: 'append', items: ['No grand quest is imposed.', 'Daily life and relationships take center stage.'] },
      tone: 'Cozy slice-of-life fantasy.',
      tropes: { mode: 'replace', items: ['Countryside village', 'Domestic magic', 'Quiet daily life', 'Hidden power'] }
    },
    traits: { labelA: 'Life', labelB: 'Village', optionsA: { mode: 'append', items: [{ id: 'peaceful', name: 'Peaceful Rebirth', mult: 1.0, weight: 1 }] }, optionsB: { mode: 'append', items: [{ id: 'farmer', name: 'Village Farmer', mult: 1.0, weight: 1 }, { id: 'herbalist', name: 'Herbalist Apprentice', mult: 1.0, weight: 1 }] } },
    origins: { mode: 'append', items: [{ name: 'Reborn Villager', stage: 0, resources: {} }] },
    pool: { bodies: ['Village Child', 'Farmhand'], aptitudes: ['Herbalism', 'Cooking'], techniques: ['Mend', 'Tend Crops'], professions: ['Farmer', 'Herbalist'], regions: ['Greenhill Village', 'Quiet Vale'], places: ['Cottage', 'Village Square'] },
    skin: { badge: '🌿', titles: { start: 'Villager' } }
  },
  {
    id: 'villain_reincarnation',
    name: 'Villainess Reincarnation',
    tagline: 'Reborn as the doomed noble — rewrite your ending.',
    worldName: 'Another Life in Aethelgard — Villainess Reincarnation',
    lore: {
      premise: 'You reincarnated as the noble villainess doomed to exile or death. Armed with foreknowledge, you must break every flag.',
      canon: { mode: 'append', items: ['The original villainess met a grim end in every route.', 'Doom flags trigger at specific events and choices.'] },
      rules: { mode: 'append', items: ['Breaking a doom flag changes the future in unpredictable ways.', 'Noble reputation is a resource you must carefully manage.'] },
      tone: 'Court intrigue with second-chance stakes.',
      tropes: { mode: 'replace', items: ['Doom flag', 'Engagement breakup', 'Hidden kindness', 'Original heroine rivalry'] }
    },
    traits: { labelA: 'Hidden Strength', labelB: 'Court Role', optionsA: { mode: 'append', items: [{ id: 'poison', name: 'Poison Knowledge', mult: 1.0, weight: 1 }, { id: 'foresight', name: 'Route Foresight', mult: 1.0, weight: 1 }] }, optionsB: { mode: 'append', items: [{ id: 'ladylike', name: 'Poised Lady', mult: 1.0, weight: 1 }, { id: 'sharp_tongue', name: 'Sharp Tongue', mult: 1.0, weight: 1 }] } },
    origins: { mode: 'append', items: [{ name: 'Doomed Heiress', stage: 0, resources: {} }, { name: 'Exiled Noblewoman', stage: 1, resources: {} }] },
    pool: { bodies: ['Noble Frame', 'Delicate Build'], aptitudes: ['Etiquette', 'Poison Lore'], techniques: ['Tea Poisoning', 'Social Maneuver'], professions: ['Noble Heiress', 'Court Lady'], regions: ['Royal Capital', 'Exile Estate'], places: ['Duke Manor', 'Royal Garden'] },
    skin: { badge: '🌹', titles: { start: 'Villainess' } }
  },
  {
    id: 'demon_lord',
    name: 'Demon Lord Reincarnation',
    tagline: 'You were the final boss. Now you just want a quiet lair.',
    worldName: 'Another Life in Aethelgard — Demon Lord Reincarnation',
    lore: {
      premise: 'You reincarnated as the Demon Lord, feared by all heroes. The hero\'s party is already training to storm your castle.',
      canon: { mode: 'append', items: ['Heroes will come to subjugate the Demon Lord on schedule.', 'Demon territory is full of loyal monsters and dark mana.'] },
      rules: { mode: 'append', items: ['Hero parties scale to your demonstrated strength.', 'Demon generals expect you to lead and protect them.'] },
      tone: 'Sympathetic villain with fortress-management stakes.',
      tropes: { mode: 'replace', items: ['Demon Castle', 'Hero Party', 'Demon General', 'Dark Mana Core'] }
    },
    traits: { labelA: 'Demon Aspect', labelB: 'Castle Role', optionsA: { mode: 'append', items: [{ id: 'flame', name: 'Flame Demon', mult: 1.0, weight: 1 }, { id: 'shadow', name: 'Shadow Demon', mult: 1.0, weight: 1 }] }, optionsB: { mode: 'append', items: [{ id: 'overlord', name: 'Tyrant Overlord', mult: 1.0, weight: 1 }, { id: 'benevolent', name: 'Benevolent Lord', mult: 1.0, weight: 1 }] } },
    origins: { mode: 'append', items: [{ name: 'New Demon Lord', stage: 0, resources: {} }, { name: 'Castle Steward', stage: 1, resources: {} }] },
    pool: { bodies: ['Demon Vessel', 'Fiend Frame'], aptitudes: ['Dark Magic', 'Monster Command'], techniques: ['Dark Wave', 'Castle Ward'], professions: ['Demon Lord', 'General'], regions: ['Demon Realm', 'Dark Fortress'], places: ['Throne Room', 'Monster Barracks'] },
    skin: { badge: '😈', titles: { start: 'Demon Lord' } }
  },
  {
    id: 'beast_tamer',
    name: 'Beast Tamer',
    tagline: 'You speak to monsters. They listen.',
    worldName: 'Another Life in Aethelgard — Beast Tamer',
    lore: {
      premise: 'You carry the rare gift of beast speech and can bond with monsters instead of slaying them. Guilds and hunters see you as either an asset or a threat.',
      canon: { mode: 'append', items: ['Tamed beasts fight alongside you and grow with you.', 'The Beast Guild regulates all monster handling.'] },
      rules: { mode: 'append', items: ['Each bonded beast takes a share of your mana.', 'Wild beasts react to your bonded companions.'] },
      tone: 'Companion-focused adventure.',
      tropes: { mode: 'replace', items: ['Legendary Beast', 'Beast Pact', 'Monster Nest', 'Guild Beast Exam'] }
    },
    traits: { labelA: 'Beast Bond', labelB: 'Tamer Role', optionsA: { mode: 'append', items: [{ id: 'dragon', name: 'Dragonkin Bond', mult: 1.0, weight: 1 }, { id: 'wolf', name: 'Dire Wolf Bond', mult: 1.0, weight: 1 }] }, optionsB: { mode: 'append', items: [{ id: 'breeder', name: 'Beast Breeder', mult: 1.0, weight: 1 }, { id: 'ranger', name: 'Wild Ranger', mult: 1.0, weight: 1 }] } },
    origins: { mode: 'append', items: [{ name: 'Village Tamer', stage: 0, resources: {} }, { name: 'Guild Apprentice', stage: 1, resources: {} }] },
    pool: { bodies: ['Beast-Tamer Frame', 'Rider Build'], aptitudes: ['Beast Speech', 'Monster Lore'], techniques: ['Beast Call', 'Pack Command'], professions: ['Beast Tamer', 'Monster Breeder'], regions: ['Beast Forest', 'Guild Stables'], places: ['Tamer Grounds', 'Monster Den'] },
    skin: { badge: '🐺', titles: { start: 'Tamer' } }
  },
  {
    id: 'crafting_focused',
    name: 'Master Crafter',
    tagline: 'You don\'t swing the sword — you forge it.',
    worldName: 'Another Life in Aethelgard — Master Crafter',
    lore: {
      premise: 'You reincarnated with a crafting gift and knowledge of lost techniques. Adventurers will pay fortunes for your gear — if you protect the recipes.',
      canon: { mode: 'append', items: ['Crafting tiers run from Common to Mythic and are gated by materials.', 'Forged gear carries your maker\'s mark and reputation.'] },
      rules: { mode: 'append', items: ['Rare materials are found in dangerous dungeons.', 'A famous maker attracts both patrons and copycats.'] },
      tone: 'Progress-focused crafting fantasy.',
      tropes: { mode: 'replace', items: ['Legendary Forge', 'Rare Ore Vein', 'Maker\'s Mark', 'Equipment Auction'] }
    },
    traits: { labelA: 'Craft Discipline', labelB: 'Workshop Role', optionsA: { mode: 'append', items: [{ id: 'smithed', name: 'Blacksmith', mult: 1.0, weight: 1 }, { id: 'enchanted', name: 'Enchanter', mult: 1.0, weight: 1 }] }, optionsB: { mode: 'append', items: [{ id: 'artisan', name: 'Independent Artisan', mult: 1.0, weight: 1 }, { id: 'guild', name: 'Crafter\'s Guild Member', mult: 1.0, weight: 1 }] } },
    origins: { mode: 'append', items: [{ name: 'Journeyman Smith', stage: 0, resources: {} }, { name: 'Disgraced Master Crafter', stage: 1, resources: {} }] },
    pool: { bodies: ['Smith Build', 'Artisan Frame'], aptitudes: ['Smithing', 'Runecraft'], techniques: ['Temper Steel', 'Imbue Enchant'], professions: ['Blacksmith', 'Enchanter'], regions: ['Smithing District', 'Ore Mine'], places: ['Forge Shop', 'Crafter\'s Guildhall'] },
    skin: { badge: '🛠️', titles: { start: 'Crafter' } }
  },
  {
    id: 'merchant_reincarnation',
    name: 'Merchant Reincarnation',
    tagline: 'Profit is the true magic.',
    worldName: 'Another Life in Aethelgard — Merchant Reincarnation',
    lore: {
      premise: 'You reincarnated as a merchant\'s child with modern business knowledge. Trade routes, guilds, and market manipulation are your weapons.',
      canon: { mode: 'append', items: ['Trade guilds control regional markets and set prices.', 'Caravans carry goods between cities through dangerous wilds.'] },
      rules: { mode: 'append', items: ['Capital and connections decide your trade tier.', 'Market crashes and bandit raids are real risks.'] },
      tone: 'Economic fantasy with trading stakes.',
      tropes: { mode: 'replace', items: ['Trade Caravan', 'Market Corner', 'Guild Ledger', 'Smuggler Route'] }
    },
    traits: { labelA: 'Trade Good', labelB: 'Merchant Role', optionsA: { mode: 'append', items: [{ id: 'spice', name: 'Spice Trader', mult: 1.0, weight: 1 }, { id: 'cloth', name: 'Fine Cloth Merchant', mult: 1.0, weight: 1 }] }, optionsB: { mode: 'append', items: [{ id: 'caravan', name: 'Caravan Master', mult: 1.0, weight: 1 }, { id: 'factor', name: 'Trade Factor', mult: 1.0, weight: 1 }] } },
    origins: { mode: 'append', items: [{ name: 'Merchant\'s Child', stage: 0, resources: {} }, { name: 'Disgraced Factor', stage: 1, resources: {} }] },
    pool: { bodies: ['Caravan Build', 'Ledger Frame'], aptitudes: ['Haggling', 'Trade Route Lore'], techniques: ['Appraise Goods', 'Caravan Guard Coordination'], professions: ['Merchant', 'Caravan Master'], regions: ['Trade City', 'Border Market'], places: ['Guild Exchange', 'Caravan Yard'] },
    skin: { badge: '💰', titles: { start: 'Merchant' } }
  },
  {
    id: 'dungeon_diver',
    name: 'Dungeon Diver',
    tagline: 'Delve deep, come back richer — or don\'t come back.',
    worldName: 'Another Life in Aethelgard — Dungeon Diver',
    lore: {
      premise: 'You dive into living dungeons that shift and grow. Adventurers risk their lives for cores and relics; you know how to read a dungeon\'s rhythm.',
      canon: { mode: 'append', items: ['Dungeons respawn and reconfigure between dives.', 'Dungeon cores and relics fund the adventurer economy.'] },
      rules: { mode: 'append', items: ['Going deeper raises danger and reward exponentially.', 'Party roles (tank, DPS, healer, scout) matter in a dive.'] },
      tone: 'Delve-focused adventure.',
      tropes: { mode: 'replace', items: ['Living Dungeon', 'Dungeon Core', 'Respawn Trap', 'Deep Floor Boss'] }
    },
    traits: { labelA: 'Dive Role', labelB: 'Dungeon Affinity', optionsA: { mode: 'append', items: [{ id: 'vanguard', name: 'Vanguard', mult: 1.0, weight: 1 }, { id: 'scout', name: 'Dungeon Scout', mult: 1.0, weight: 1 }] }, optionsB: { mode: 'append', items: [{ id: 'core', name: 'Core Attuned', mult: 1.0, weight: 1 }, { id: 'relic', name: 'Relic Hunter', mult: 1.0, weight: 1 }] } },
    origins: { mode: 'append', items: [{ name: 'Rookie Diver', stage: 0, resources: {} }, { name: 'Deep-Floor Survivor', stage: 1, resources: {} }] },
    pool: { bodies: ['Dive-Ready Frame', 'Delver Build'], aptitudes: ['Dungeon Navigation', 'Core Sensing'], techniques: ['Trap Sense', 'Core Strike'], professions: ['Dungeon Diver', 'Relic Hunter'], regions: ['Living Dungeon', 'Adventurer Town'], places: ['Dungeon Entrance', 'Safe Floor Camp'] },
    skin: { badge: '🕳️', titles: { start: 'Diver' } }
  },
  {
    id: 'academy_student',
    name: 'Academy Student',
    tagline: 'The magic academy is your battlefield now.',
    worldName: 'Another Life in Aethelgard — Academy Student',
    lore: {
      premise: 'You reincarnated into the prestigious magic academy as a scholarship student. Class rankings, duels, and faculty politics shape your future.',
      canon: { mode: 'append', items: ['Academy ranks students by circle and practical exam results.', 'Faculty factions vie for influence over promising students.'] },
      rules: { mode: 'append', items: ['Falling below rank risks expulsion.', 'Dueling is permitted and settles many disputes.'] },
      tone: 'School-life fantasy with rivalry.',
      tropes: { mode: 'replace', items: ['Magic Duel', 'Entrance Exam', 'Dorm Rivalry', 'Forbidden Library'] }
    },
    traits: { labelA: 'Magic School', labelB: 'Student Role', optionsA: { mode: 'append', items: [{ id: 'elemental', name: 'Elementalist', mult: 1.0, weight: 1 }, { id: 'arcane', name: 'Arcane Scholar', mult: 1.0, weight: 1 }] }, optionsB: { mode: 'append', items: [{ id: 'scholar', name: 'Top Scholar', mult: 1.0, weight: 1 }, { id: 'delinquent', name: 'Delinquent Mage', mult: 1.0, weight: 1 }] } },
    origins: { mode: 'append', items: [{ name: 'Scholarship Student', stage: 0, resources: {} }, { name: 'Noble Ward', stage: 1, resources: {} }] },
    pool: { bodies: ['Student Frame', 'Scholar Build'], aptitudes: ['Spell Theory', 'Dueling'], techniques: ['Mana Bolt', 'Barrier Cantrip'], professions: ['Student Mage', 'Research Assistant'], regions: ['Magic Academy', 'Student Dorm'], places: ['Practice Arena', 'Library Stacks'] },
    skin: { badge: '📚', titles: { start: 'Student' } }
  },
  {
    id: 'frontier_settler',
    name: 'Frontier Settler',
    tagline: 'Build a town where maps end.',
    worldName: 'Another Life in Aethelgard — Frontier Settler',
    lore: {
      premise: 'You reincarnated on the kingdom\'s wild frontier. Settlers carve homesteads from monster lands while the crown sends too little aid.',
      canon: { mode: 'append', items: ['Frontier towns need walls, farms, and defenders to survive.', 'Monster raids scale with settlement prosperity.'] },
      rules: { mode: 'append', items: ['Settlement growth needs food, labor, and protection.', 'Neglected frontier draws monsters and raiders.'] },
      tone: 'Colony-building fantasy.',
      tropes: { mode: 'replace', items: ['Border Homestead', 'Monster Raid', 'Town Council', 'Supply Caravan'] }
    },
    traits: { labelA: 'Settler Skill', labelB: 'Town Role', optionsA: { mode: 'append', items: [{ id: 'farm', name: 'Homesteader', mult: 1.0, weight: 1 }, { id: 'build', name: 'Town Builder', mult: 1.0, weight: 1 }] }, optionsB: { mode: 'append', items: [{ id: 'militia', name: 'Militia Captain', mult: 1.0, weight: 1 }, { id: 'healer', name: 'Frontier Healer', mult: 1.0, weight: 1 }] } },
    origins: { mode: 'append', items: [{ name: 'Homesteader', stage: 0, resources: {} }, { name: 'Frontier Guard', stage: 1, resources: {} }] },
    pool: { bodies: ['Frontier Frame', 'Builder Build'], aptitudes: ['Farming', 'Fortification'], techniques: ['Crop Tend', 'Wall Raise'], professions: ['Settler', 'Militia'], regions: ['Border Homestead', 'Wild Marches'], places: ['Town Hall', 'Watchtower'] },
    skin: { badge: '🏡', titles: { start: 'Settler' } }
  },
  {
    id: 'divine_chosen',
    name: 'Divine Chosen',
    tagline: 'The gods marked you. The temples want you.',
    worldName: 'Another Life in Aethelgard — Divine Chosen',
    lore: {
      premise: 'A god chose you as their oracle and marked you with divine power. Temples, inquisitors, and rival cults all want to claim you.',
      canon: { mode: 'append', items: ['Divine miracles draw attention from every faithful faction.', 'Oracle prophecies shape kingdom policy.'] },
      rules: { mode: 'append', items: ['Using miracles drains divine favor and needs rest.', 'Rival sects may see you as heresy or salvation.'] },
      tone: 'Divine, awed, politically charged.',
      tropes: { mode: 'replace', items: ['Oracle Vision', 'Temple Sanctuary', 'Divine Mark', 'Heresy Trial'] }
    },
    traits: { labelA: 'Divine Aspect', labelB: 'Temple Role', optionsA: { mode: 'append', items: [{ id: 'light', name: 'Light-Bearer', mult: 1.0, weight: 1 }, { id: 'storm', name: 'Storm-Voice', mult: 1.0, weight: 1 }] }, optionsB: { mode: 'append', items: [{ id: 'oracle', name: 'Temple Oracle', mult: 1.0, weight: 1 }, { id: 'paladin', name: 'Divine Paladin', mult: 1.0, weight: 1 }] } },
    origins: { mode: 'append', items: [{ name: 'Village Oracle', stage: 0, resources: {} }, { name: 'Temple Novice', stage: 1, resources: {} }] },
    pool: { bodies: ['Oracle Frame', 'Paladin Build'], aptitudes: ['Miracles', 'Scripture'], techniques: ['Divine Light', 'Blessed Strike'], professions: ['Oracle', 'Paladin'], regions: ['Holy City', 'Temple Grounds'], places: ['Sanctuary', 'High Altar'] },
    skin: { badge: '✨', titles: { start: 'Chosen' } }
  }
]);

// Wave 2 variant data (Xianxia, Xuanhuan, Murim, Wuxia, Hunter per spec section 4B / v1.3c).

registerVariants('cultivation', [
  {
    id: 'demonic_path',
    name: 'Demonic Path',
    tagline: 'Faster power at a karmic cost — the Orthodox will hunt you.',
    worldName: 'Nine Firmaments Ascent — Demonic Path',
    lore: {
      premise: 'You walked the forbidden Demonic Path, trading karmic debt for speed. Sects and orthodox cultivators see you as a calamity to be purged.',
      canon: { mode: 'append', items: ['Demonic arts cultivate faster but accrue karmic debt.', 'Orthodox sects mark demonic cultivators for execution on sight.', 'Heart demons strike sooner and harder on this path.'] },
      rules: { mode: 'append', items: ['Killing cultivators of your rank or higher reduces karmic debt.', 'Showing demonic techniques in Orthodox territory invites sect assassins.'] },
      tone: 'Dark, fast-rising, hunted by the righteous.',
      tropes: { mode: 'append', items: ['Sealed demonic manual', 'Karmic debt counter', 'Sect extermination squad'] }
    },
    traits: { labelA: 'Demonic Root', labelB: 'Karmic Stain', optionsA: { mode: 'append', items: [{ id: 'demon_core', name: 'Demon Core Root', mult: 1.4, weight: 4 }, { id: 'blood_qi', name: 'Blood Qi Root', mult: 1.25, weight: 6 }] }, optionsB: { mode: 'append', items: [{ id: 'heavy_karma', name: 'Heavy Karmic Stain', mult: 0.9, weight: 10 }, { id: 'veiled_aura', name: 'Veiled Demonic Aura', mult: 1.0, weight: 8 }] } },
    origins: { mode: 'append', items: [{ name: 'Forgotten Demonic Disciple', stage: 0, resources: { spirit_stones: 30, pills: 1 } }, { name: 'Rogue Cultivator Turned Demon', stage: 1, resources: { spirit_stones: 150, contribution: -10 } }] },
    pool: { bodies: ['Demonic Vessel', 'Karmic-Scarred Frame'], aptitudes: ['Blood Qi Sensitivity', 'Demonic Comprehension'], techniques: ['Soul-Siphon Palm', 'Asura Blood Art'], professions: ['Demonic Cultivator', 'Rogue Demon'], regions: ['Demonic Path Stronghold', 'Blood Moon Valley'], places: ['Hidden Demon Lair', 'Karmic Altar'] },
    skin: { badge: '🩸', titles: { start: 'Demonic Disciple' } }
  },
  {
    id: 'hidden_realm',
    name: 'Hidden Realm Expedition',
    tagline: 'A sealed spirit realm has reopened — treasures and death await.',
    worldName: 'Nine Firmaments Ascent — Hidden Realm Expedition',
    lore: {
      premise: 'An ancient secret realm sealed for ten thousand years has cracked open. Sects rush in for inheritances, while you seek what lies at its heart.',
      canon: { mode: 'append', items: ['The secret realm opens once per century and closes without warning.', 'Inheritance treasures inside can skip entire realms of cultivation.', 'Realm beasts and ancient guardians protect every treasure.'] },
      rules: { mode: 'append', items: ['Time flows differently inside the realm; hours outside are days within.', 'Leaving before the realm closes traps you for another century.'] },
      tone: 'Exploration-heavy, high-risk treasure hunt.',
      tropes: { mode: 'append', items: ['Sealed inheritance ruin', 'Realm spirit guardian', 'Intersecting sect expeditions'] }
    },
    traits: { labelA: 'Realm Affinity', labelB: 'Entrance Method', optionsA: { mode: 'append', items: [{ id: 'spirit_tongue', name: 'Realm-Speaker Affinity', mult: 1.2, weight: 8 }, { id: 'ruin_sense', name: 'Ancient Ruin Sense', mult: 1.15, weight: 10 }] }, optionsB: { mode: 'append', items: [{ id: 'jade_token', name: 'Broken Jade Token', mult: 1.0, weight: 12 }, { id: 'blood_pact', name: 'Blood Pact Entry', mult: 1.1, weight: 6 }] } },
    origins: { mode: 'append', items: [{ name: 'Realm-Born Orphan', stage: 0, resources: { spirit_stones: 40 } }, { name: 'Sect-Backed Treasure Hunter', stage: 1, resources: { spirit_stones: 200, contribution: 30 } }] },
    pool: { bodies: ['Realm-Tempered Frame', 'Spirit-Sensitive Vessel'], aptitudes: ['Realm Navigation', 'Inheritance Sensitivity'], techniques: ['Realm Step', 'Ancient Script Reading'], professions: ['Realm Explorer', 'Inheritance Seeker'], regions: ['Hidden Spirit Realm', 'Ancient Ruin Depths'], places: ['Realm Entrance Altar', 'Treasure Chamber'] },
    skin: { badge: '🕳️', titles: { start: 'Realm Walker' } }
  },
  {
    id: 'qi_deviation',
    name: 'Qi Deviation Survivor',
    tagline: 'A breakthrough went wrong — your meridians are scarred but your power is volatile.',
    worldName: 'Nine Firmaments Ascent — Qi Deviation Survivor',
    lore: {
      premise: 'You forced a breakthrough and suffered qi deviation. Your meridians are damaged, your cultivation is unstable, but the deviation has left you with strange, unpredictable power.',
      canon: { mode: 'append', items: ['Qi deviation scars the meridians and destabilizes spirit qi flow.', 'Deviated cultivators can unleash volatile, uncontrolled bursts of power.', 'Sect healers fear deviation; most deviates are shunned or hunted.'] },
      rules: { mode: 'append', items: ['Using deviated power risks further meridian damage and qi deviation madness.', 'Breakthroughs are harder and more dangerous for a deviated cultivator.'] },
      tone: 'Dangerous, unstable, volatile power at a cost.',
      tropes: { mode: 'append', items: ['Scarred meridians', 'Volatile qi burst', 'Deviation madness'] }
    },
    traits: { labelA: 'Deviation Type', labelB: 'Meridian State', optionsA: { mode: 'append', items: [{ id: 'volatile_qi', name: 'Volatile Qi Core', mult: 1.35, weight: 5 }, { id: 'blocked_meridian', name: 'Blocked Meridian Path', mult: 0.9, weight: 15 }] }, optionsB: { mode: 'append', items: [{ id: 'wild_surge', name: 'Wild Power Surge', mult: 1.25, weight: 10 }, { id: 'fragile_core', name: 'Fragile Core', mult: 0.95, weight: 12 }] } },
    origins: { mode: 'append', items: [{ name: 'Failed Breakthrough Disciple', stage: 0, resources: { spirit_stones: 20 } }, { name: 'Exiled Deviate', stage: 1, resources: { spirit_stones: 100, pills: 2 } }] },
    pool: { bodies: ['Scarred-Meridian Frame', 'Volatile Qi Vessel'], aptitudes: ['Volatile Power Control', 'Meridian Repair'], techniques: ['Deviation Surge', 'Meridian Stabilize'], professions: ['Deviate Cultivator', 'Outcast Disciple'], regions: ['Deviation Zone', 'Hidden Grotto'], places: ['Broken Meridian Shrine', 'Volatile Spring'] },
    skin: { badge: '⚡', titles: { start: 'Deviate' } }
  },
  {
    id: 'tribulation_breakthrough',
    name: 'Tribulation-Bound',
    tagline: 'Heavenly tribulation follows you — survive it and ascend.',
    worldName: 'Nine Firmaments Ascent — Tribulation-Bound',
    lore: {
      premise: 'You are marked for heavenly tribulation at every breakthrough. The sky itself opposes your rise, but surviving tribulation tempers your foundation into something extraordinary.',
      canon: { mode: 'append', items: ['Heavenly tribulation strikes at every major breakthrough.', 'Tribulation lightning can destroy or empower — there is no middle ground.', 'Surviving tribulation leaves tribulation marks that other cultivators fear.'] },
      rules: { mode: 'append', items: ['Tribulation damage cannot be healed by normal means; only special treasures help.', 'Drawing tribulation attention brings enemies who hope to finish you off.'] },
      tone: 'Doomed but heroic, defying heaven itself.',
      tropes: { mode: 'append', items: ['Heavenly tribulation lightning', 'Tribulation-marked cultivator', 'Defying the heavens'] }
    },
    traits: { labelA: 'Tribulation Mark', labelB: 'Lightning Affinity', optionsA: { mode: 'append', items: [{ id: 'storm_mark', name: 'Storm-Touched Mark', mult: 1.3, weight: 6 }, { id: 'tribulation_body', name: 'Tribulation-Tempered Body', mult: 1.2, weight: 9 }] }, optionsB: { mode: 'append', items: [{ id: 'lightning_rod', name: 'Lightning Rod', mult: 1.15, weight: 11 }, { id: 'heaven_defiant', name: 'Heaven-Defiant Heart', mult: 1.25, weight: 7 }] } },
    origins: { mode: 'append', items: [{ name: 'Sky-Marked Orphan', stage: 0, resources: { spirit_stones: 40 } }, { name: 'Tribulation Survivor', stage: 1, resources: { spirit_stones: 200, pills: 3 } }] },
    pool: { bodies: ['Tribulation-Struck Frame', 'Storm-Tempered Vessel'], aptitudes: ['Tribulation Resistance', 'Lightning Channeling'], techniques: ['Tribulation Call', 'Heaven-Splitting Strike'], professions: ['Tribulation Seeker', 'Sky-Defiant Cultivator'], regions: ['Tribulation Peak', 'Storm Cloud Sect'], places: ['Lightning Altar', 'Tribulation Platform'] },
    skin: { badge: '⛈️', titles: { start: 'Tribulation-Bound' } }
  },
  {
    id: 'modern_cultivation',
    name: 'Modern Cultivation',
    tagline: 'Cultivators walk city streets, hiding qi among skyscrapers and subways.',
    worldName: 'Nine Firmaments Ascent — Modern Cultivation',
    lore: {
      premise: 'The cultivation world never left — it went underground in the modern age. Cultivators hide among office workers, using qi in skyscrapers and subway tunnels while hiding from mundane society.',
      canon: { mode: 'append', items: ['Modern cities conceal sect headquarters and qi nodes in plain sight.', 'Cultivators use smartphones and social media alongside ancient arts.', 'Exposing cultivation to the public invites eradication squads.'] },
      rules: { mode: 'append', items: ['Open cultivation in public risks exposure and mundane interference.', 'Qi nodes in skyscrapers make cities prime cultivation territory.'] },
      tone: 'Urban cultivation, hidden sects, modern-ancient blend.',
      tropes: { mode: 'replace', items: ['Hidden sect in skyscraper', 'Qi-powered tech', 'Mundane disguise', 'Urban node'] }
    },
    traits: { labelA: 'Urban Root', labelB: 'Concealment', optionsA: { mode: 'append', items: [{ id: 'city_qi', name: 'City Qi Node', mult: 1.2, weight: 8 }, { id: 'subway_root', name: 'Subway Tunnel Root', mult: 1.1, weight: 10 }] }, optionsB: { mode: 'append', items: [{ id: 'office_worker', name: 'Office Worker Disguise', mult: 1.0, weight: 15 }, { id: 'street_fighter', name: 'Urban Brawler', mult: 1.15, weight: 8 }] } },
    origins: { mode: 'append', items: [{ name: 'Urban Awakener', stage: 0, resources: {} }, { name: 'Sect-Backed City Cultivator', stage: 1, resources: {} }] },
    pool: { bodies: ['Modern Frame', 'Urban Cultivator Build'], aptitudes: ['Urban Qi Sense', 'Concealed Arts'], techniques: ['City Strike', 'Concealed Palm'], professions: ['Office Cultivator', 'Urban Hermit'], regions: ['Skyscraper Sect', 'Underground Qi Node'], places: ['Rooftop Training Ground', 'Hidden Tea House'] },
    skin: { badge: '🏙️', titles: { start: 'Urban Cultivator' } }
  },
  {
    id: 'sect_war',
    name: 'Sect War',
    tagline: 'Orthodox and demonic sects clash — pick your side or be crushed.',
    worldName: 'Nine Firmaments Ascent — Sect War',
    lore: {
      premise: 'A great war has erupted between the Orthodox Alliance and the Demonic Coalition. Every cultivator must choose a side, and neutrality is no longer safe.',
      canon: { mode: 'append', items: ['Sect armies march on each other\'s territories.', 'Battlefield promotions decide who rises and who dies.', 'Neutral cultivators are pressured or purged by both sides.'] },
      rules: { mode: 'append', items: ['Sect rank determines your war duties and rewards.', 'Captured enemy cultivators are interrogated or executed.'] },
      tone: 'Large-scale conflict, sect loyalty, battlefield cultivation.',
      tropes: { mode: 'replace', items: ['Sect army', 'Battlefield breakthrough', 'War banner', 'Enemy sect spy'] }
    },
    traits: { labelA: 'Sect Allegiance', labelB: 'War Role', optionsA: { mode: 'append', items: [{ id: 'orthodox', name: 'Orthodox Sect', mult: 1.15, weight: 10 }, { id: 'demonic', name: 'Demonic Sect', mult: 1.25, weight: 6 }] }, optionsB: { mode: 'append', items: [{ id: 'vanguard', name: 'Sect Vanguard', mult: 1.2, weight: 8 }, { id: 'rearguard', name: 'Rearguard', mult: 1.1, weight: 12 }] } },
    origins: { mode: 'append', items: [{ name: 'Sect Disciple', stage: 0, resources: {} }, { name: 'Mercenary Cultivator', stage: 1, resources: {} }] },
    pool: { bodies: ['War-Scarred Frame', 'Sect Soldier Build'], aptitudes: ['Sect Tactics', 'Warfare Cultivation'], techniques: ['Formation Strike', 'Banner Call'], professions: ['Sect Soldier', 'War Mercenary'], regions: ['Sect Fortress', 'Battlefield Front'], places: ['War Council Tent', 'Frontline Camp'] },
    skin: { badge: '⚔️', titles: { start: 'War Disciple' } }
  },
  {
    id: 'alchemy_focused',
    name: 'Alchemy Adept',
    tagline: 'Pills and elixirs are your path — brew, trade, dominate.',
    worldName: 'Nine Firmaments Ascent — Alchemy Adept',
    lore: {
      premise: 'You walk the path of alchemy, refining pills and elixirs that heal, empower, or poison. Alchemists are courted by every sect and hunted by those who want their recipes.',
      canon: { mode: 'append', items: ['Alchemy furnaces require rare spirit fire and precise timing.', 'High-tier pills can skip cultivation realms but risk backlash.', 'Alchemist guilds control the pill trade and set prices.'] },
      rules: { mode: 'append', items: ['Failed concoctions destroy ingredients and damage the furnace.', 'Famous alchemists attract both patrons and assassins.'] },
      tone: 'Crafting-focused, refinement, alchemical intrigue.',
      tropes: { mode: 'replace', items: ['Alchemy furnace', 'Spirit fire', 'Pill recipe', 'Alchemist guild'] }
    },
    traits: { labelA: 'Pill Type', labelB: 'Furnace Role', optionsA: { mode: 'append', items: [{ id: 'healing', name: 'Healing Pill', mult: 1.0, weight: 12 }, { id: 'breakthrough', name: 'Breakthrough Elixir', mult: 1.3, weight: 5 }] }, optionsB: { mode: 'append', items: [{ id: 'master_refiner', name: 'Master Refiner', mult: 1.2, weight: 8 }, { id: 'apothecary', name: 'Apothecary', mult: 1.1, weight: 10 }] } },
    origins: { mode: 'append', items: [{ name: 'Apprentice Alchemist', stage: 0, resources: {} }, { name: 'Furnace Inheritor', stage: 1, resources: {} }] },
    pool: { bodies: ['Alchemist Frame', 'Refiner Build'], aptitudes: ['Pill Refinement', 'Herb Lore'], techniques: ['Fire Control', 'Elixir Brew'], professions: ['Alchemist', 'Pill Master'], regions: ['Alchemy Pavilion', 'Herb Garden'], places: ['Furnace Room', 'Pill Vault'] },
    skin: { badge: '🧪', titles: { start: 'Alchemist' } }
  },
  {
    id: 'beast_taming',
    name: 'Beast Tamer Cultivator',
    tagline: 'Spirit beasts are your companions, not your prey.',
    worldName: 'Nine Firmaments Ascent — Beast Tamer Cultivator',
    lore: {
      premise: 'You cultivate alongside spirit beasts, forming bonds that let you fight as one. Taming sects raise loyal companions while others see beasts as mere resources.',
      canon: { mode: 'append', items: ['Spirit beasts cultivate alongside their tamers and share breakthroughs.', 'Taming sects maintain vast bestiaries and nesting grounds.', 'Wild beasts react to bonded companions with fear or challenge.'] },
      rules: { mode: 'append', items: ['Each bonded beast shares your qi and advancement.', 'Beast bonds can break through betrayal or mistreatment.'] },
      tone: 'Companion-focused, beast partnership, taming sect politics.',
      tropes: { mode: 'replace', items: ['Spirit beast companion', 'Beast pact', 'Nesting ground', 'Taming exam'] }
    },
    traits: { labelA: 'Beast Type', labelB: 'Tamer Role', optionsA: { mode: 'append', items: [{ id: 'dragon', name: 'Spirit Dragon', mult: 1.35, weight: 4 }, { id: 'phoenix', name: 'Spirit Phoenix', mult: 1.3, weight: 5 }] }, optionsB: { mode: 'append', items: [{ id: 'beast_lord', name: 'Beast Lord', mult: 1.25, weight: 7 }, { id: 'companion', name: 'Loyal Companion', mult: 1.15, weight: 10 }] } },
    origins: { mode: 'append', items: [{ name: 'Beast Tamer Apprentice', stage: 0, resources: {} }, { name: 'Wild Beast Whisperer', stage: 1, resources: {} }] },
    pool: { bodies: ['Tamer Frame', 'Rider Build'], aptitudes: ['Beast Speech', 'Spirit Bond'], techniques: ['Beast Call', 'Pack Command'], professions: ['Beast Tamer', 'Spirit Knight'], regions: ['Spirit Beast Forest', 'Taming Sect'], places: ['Nesting Grounds', 'Taming Arena'] },
    skin: { badge: '🐉', titles: { start: 'Beast Tamer' } }
  },
  {
    id: 'array_formation',
    name: 'Array Master',
    tagline: 'Lines and formations shape reality — you are the architect.',
    worldName: 'Nine Firmaments Ascent — Array Master',
    lore: {
      premise: 'You master arrays and formations, drawing power from inscribed lines and geometric patterns. Array masters control battlefield terrain, seal enemies, and fortify sects.',
      canon: { mode: 'append', items: ['Array formations can trap, protect, empower, or destroy based on design.', 'Array masters are valued in every sect for defense and offense.', 'Drawing arrays requires rare inks, precise geometry, and steady qi.'] },
      rules: { mode: 'append', items: ['Array power scales with inscription quality and qi infusion.', 'Breaking an enemy array disrupts their formation and morale.'] },
      tone: 'Strategic, geometric, formation warfare.',
      tropes: { mode: 'replace', items: ['Array formation', 'Sealing talisman', 'Formation eye', 'Array master duel'] }
    },
    traits: { labelA: 'Array School', labelB: 'Formation Role', optionsA: { mode: 'append', items: [{ id: 'defensive', name: 'Defensive Array', mult: 1.15, weight: 10 }, { id: 'killing', name: 'Killing Array', mult: 1.3, weight: 6 }] }, optionsB: { mode: 'append', items: [{ id: 'array_architect', name: 'Array Architect', mult: 1.2, weight: 8 }, { id: 'breaker', name: 'Array Breaker', mult: 1.25, weight: 7 }] } },
    origins: { mode: 'append', items: [{ name: 'Array Disciple', stage: 0, resources: {} }, { name: 'Formation Specialist', stage: 1, resources: {} }] },
    pool: { bodies: ['Scholar Frame', 'Array Cultivator Build'], aptitudes: ['Array Inscription', 'Formation Geometry'], techniques: ['Seal Array', 'Formation Eye'], professions: ['Array Master', 'Formation Specialist'], regions: ['Array Pavilion', 'Sealing Grounds'], places: ['Inscription Hall', 'Formation Testing Field'] },
    skin: { badge: '📐', titles: { start: 'Array Master' } }
  },
  {
    id: 'sword_immortal',
    name: 'Sword Immortal',
    tagline: 'One sword, one path — the blade is your cultivation.',
    worldName: 'Nine Firmaments Ascent — Sword Immortal',
    lore: {
      premise: 'The Sword Immortal path cultivates through the blade alone. Every strike refines your spirit, and the sword becomes an extension of your soul.',
      canon: { mode: 'append', items: ['Sword immortals cultivate through sword intent and blade arts.', 'The sword is both weapon and cultivation focus — losing it stalls progress.', 'Sword sects duel to prove whose path is supreme.'] },
      rules: { mode: 'append', items: ['Sword intent grows through duels and life-or-death battles.', 'A broken sword can shatter a sword immortal\'s foundation.'] },
      tone: 'Blade-focused, dueling, sword intent.',
      tropes: { mode: 'replace', items: ['Sword intent', 'Flying sword', 'Sword duel', 'Blade art'] }
    },
    traits: { labelA: 'Sword Style', labelB: 'Blade Path', optionsA: { mode: 'append', items: [{ id: 'heavy', name: 'Heavy Sword', mult: 1.25, weight: 7 }, { id: 'light', name: 'Light Sword', mult: 1.15, weight: 10 }] }, optionsB: { mode: 'append', items: [{ id: 'sword_immortal', name: 'Sword Immortal Heart', mult: 1.3, weight: 5 }, { id: 'duelist', name: 'Blade Duelist', mult: 1.2, weight: 9 }] } },
    origins: { mode: 'append', items: [{ name: 'Sect Sword Disciple', stage: 0, resources: {} }, { name: 'Wandering Sword Cultivator', stage: 1, resources: {} }] },
    pool: { bodies: ['Sword Frame', 'Blade Dancer Build'], aptitudes: ['Sword Intent', 'Blade Arts'], techniques: ['Sword Draw', 'Flying Blade'], professions: ['Sword Immortal', 'Blade Duelist'], regions: ['Sword Sect Mountain', 'Dueling Grounds'], places: ['Sword Tomb', 'Blade Forge'] },
    skin: { badge: '⚔️', titles: { start: 'Sword Immortal' } }
  }
]);





registerVariants('wuxia', [
  {
    id: 'beggar_gang',
    name: 'Beggar Gang Disciple',
    tagline: 'Lowest in the jianghu, but the dog-beat staff is no joke.',
    worldName: 'Lanterns of River and Lake — Beggar Gang Disciple',
    lore: {
      premise: 'You joined the Beggar Gang — jianghu outcasts who know every secret the streets carry. Respect is earned with a staff, not a name.',
      canon: { mode: 'append', items: ['Beggar Gang members are invisible to the powerful and everywhere at once.', 'The Dog-Beat Staff style is crude but devastating.', 'Information flows through beggar networks faster than imperial edicts.'] },
      rules: { mode: 'append', items: ['No sect backing means no easy allies; every favor costs.', 'High sects look down on you — until they need your information.'] },
      tone: 'Street-level jianghu, underdog rising, information economy.',
      tropes: { mode: 'append', items: ['Dog-Beat Staff style', 'Street informant network', 'Underdog tournament upset'] }
    },
    traits: { labelA: 'Street Art', labelB: 'Gang Role', optionsA: { mode: 'append', items: [{ id: 'staff_style', name: 'Dog-Beat Staff', mult: 1.15, weight: 10 }, { id: 'beggar_qigong', name: 'Beggar Qigong', mult: 1.1, weight: 12 }] }, optionsB: { mode: 'append', items: [{ id: 'info_broker', name: 'Information Runner', mult: 1.0, weight: 14 }, { id: 'gang_elder', name: 'Gang Elder\'s Disciple', mult: 1.1, weight: 8 }] } },
    origins: { mode: 'append', items: [{ name: 'Street Orphan', stage: 0, resources: { } }, { name: 'Disgraced Scholar Turned Beggar', stage: 1, resources: { } }] },
    pool: { bodies: ['Hardened Street Frame', 'Lightfoot Beggar Build'], aptitudes: ['Street Wisdom', 'Lightness & Concealment'], techniques: ['Dog-Beat Staff Strike', 'Beggar Smoke Throw'], professions: ['Beggar Gang Member', 'Street Informant'], regions: ['Beggar Gang Territory', 'River Market Slums'], places: ['Gang Safe House', 'River Ferry Dock'] },
    skin: { badge: '🥣', titles: { start: 'Gang Disciple' } }
  },
  {
    id: 'oath_blade',
    name: 'Blade of Oaths',
    tagline: 'Bound by a sworn oath — your blade answers to it alone.',
    worldName: 'Lanterns of River and Lake — Blade of Oaths',
    lore: {
      premise: 'You swore a life oath to a person, a cause, or a vengeance. Your blade moves only for that oath, and the jianghu recognizes no other master.',
      canon: { mode: 'append', items: ['A wuxia oath cannot be broken without losing your martial heart.', 'Oath-bound duelists are feared for their absolute resolve.', 'Your oath may conflict with sect law, love, or survival.'] },
      rules: { mode: 'append', items: ['Breaking your oath causes a heart-demon-like martial deviation.', 'Fulfilling a major oath milestone grants a breakthrough window.'] },
      tone: 'Honor-bound, tragic, single-minded pursuit.',
      tropes: { mode: 'append', items: ['Unbreakable life oath', 'Oath-bound sword art', 'Martial heart deviation'] }
    },
    traits: { labelA: 'Oath Type', labelB: 'Blade Vow', optionsA: { mode: 'append', items: [{ id: 'vengeance', name: 'Blood Vengeance Oath', mult: 1.25, weight: 8 }, { id: 'protection', name: 'Protector\'s Oath', mult: 1.15, weight: 10 }] }, optionsB: { mode: 'append', items: [{ id: 'oath_blade', name: 'Oath-Bound Blade', mult: 1.2, weight: 9 }, { id: 'silent_vow', name: 'Silent Vow Style', mult: 1.1, weight: 11 }] } },
    origins: { mode: 'append', items: [{ name: 'Oath-Bound Wanderer', stage: 0, resources: { } }, { name: 'Disgraced Sworn Sibling', stage: 1, resources: { } }] },
    pool: { bodies: ['Oath-Tempered Frame', 'Vow-Bound Swordsman Build'], aptitudes: ['Oath Focus', 'Unswerving Resolve'], techniques: ['Oath Edge Strike', 'Vow-Bound Riposte'], professions: ['Oath-Bound Swordsman', 'Vow Wanderer'], regions: ['Oath-Bound Road', 'Sworn Sibling Mountain'], places: ['Oath Stone Shrine', 'Vow-Bound Inn'] },
    skin: { badge: '🗡️', titles: { start: 'Oath-Bound' } }
  }
]);



// v1.7a Wave 2 variant data (Urban Fantasy, Sci-Fi, Tower Climbing, Medieval, Grimdark per spec section 4B / v1.3d).

registerVariants('urban_fantasy', [
  {
    id: 'night_court',
    name: 'Night Court Emissary',
    tagline: 'You serve a hidden fae court — politics in the Veil are bloodsport.',
    worldName: 'Midnight Veil City — Night Court Emissary',
    lore: {
      premise: 'You are an emissary of the Night Court, a fae power that trades in secrets and geases. The mortal city is your hunting ground, and the Veil keeps the mundane world blind.',
      canon: { mode: 'append', items: ['Night Court geases bind with absolute weight — breaking one invites the Hunt.', 'Veil sight lets you see the arcane layer over the city, but using it draws attention.', 'Covens and courts vie for control of leyline nodes and night markets.'] },
      rules: { mode: 'append', items: ['Revealing arcane power to mundane witnesses risks Veil enforcement.', 'Leyline nodes are contested territory — holding one grants steady aether income.'] },
      tone: 'Neon-noir urban fantasy, court intrigue, hidden magic.',
      tropes: { mode: 'append', items: ['Hidden fae court', 'Veil enforcement', 'Leyline node war'] }
    },
    traits: { labelA: 'Court Affiliation', labelB: 'Veil Gift', optionsA: { mode: 'append', items: [{ id: 'unseelie', name: 'Unseelie Emissary', mult: 1.25, weight: 6 }, { id: 'seelie', name: 'Seelie Envoy', mult: 1.15, weight: 8 }] }, optionsB: { mode: 'append', items: [{ id: 'veil_sight', name: 'True Veil Sight', mult: 1.1, weight: 10 }, { id: 'glamour', name: 'Minor Glamour', mult: 1.05, weight: 12 }] } },
    origins: { mode: 'append', items: [{ name: 'Borrowed Mortal Identity', stage: 0, resources: { } }, { name: 'Exiled Court Noble', stage: 1, resources: { } }] },
    pool: { bodies: ['Night-Runner Reflex Build', 'Sigil-Marked Physique'], aptitudes: ['Veil Sight & Wards', 'Night-Court Diplomacy'], techniques: ['Sigil Ward Snap', 'Shadow-Step Alley Dash'], professions: ['Midnight Courier', 'Night-Court Enforcer'], regions: ['Veil-Lit Downtown', 'Leyline Subway Hub'], places: ['Lantern Alley Cafe', 'Subway Leyline Node'] },
    skin: { badge: '🏛️', titles: { start: 'Court Emissary' } }
  },
  {
    id: 'veil_hunter',
    name: 'Veil Hunter',
    tagline: 'You hunt what slips through the cracks of the Veil.',
    worldName: 'Midnight Veil City — Veil Hunter',
    lore: {
      premise: 'You are a freelance hunter of things that cross the Veil — rogue spirits, escaped familiars, and oathbreakers who expose the hidden world to mundane eyes.',
      canon: { mode: 'append', items: ['Veil Hunters are licensed (or unlicensed) trouble-shooters for the arcane underground.', 'Every banished spirit leaves a trace that can be tracked back.', 'Working both sides of the Veil pays well — until it gets you killed.'] },
      rules: { mode: 'append', items: ['Banishing a spirit requires a prepared ward and a true name.', 'Crossing into the Umbra without an anchor risks permanent loss.'] },
      tone: 'Monster-hunting procedural, urban occult, moral gray.',
      tropes: { mode: 'append', items: ['Rogue spirit hunt', 'Umbra crossing', 'Arcane bounty board'] }
    },
    traits: { labelA: 'Hunter Specialty', labelB: 'Banishing Method', optionsA: { mode: 'append', items: [{ id: 'spirit_slayer', name: 'Spirit Slayer', mult: 1.3, weight: 5 }, { id: 'ward_breaker', name: 'Ward Breaker', mult: 1.2, weight: 7 }] }, optionsB: { mode: 'append', items: [{ id: 'true_name', name: 'True Name Knowledge', mult: 1.15, weight: 9 }, { id: 'silver_iron', name: 'Silver-Iron Arms', mult: 1.1, weight: 11 }] } },
    origins: { mode: 'append', items: [{ name: 'Freelance Hunter', stage: 0, resources: { } }, { name: 'Ex-Ordo Agent', stage: 1, resources: { } }] },
    pool: { bodies: ['Ward-Touched Frame', 'Street-Smart Frame'], aptitudes: ['Spirit & Shadow Bargains', 'Stealth & Urban Craft'], techniques: ['Spirit Whisper', 'Emergency Banish'], professions: ['Occult Broker', 'Spirit Medium'], regions: ['Old Cathedral Quarter', 'Midnight Night-Market'], places: ['Sanctum Bookshelf', 'Veil Crossing Bridge'] },
    skin: { badge: '🔮', titles: { start: 'Veil Hunter' } }
  }
]);

registerVariants('scifi', [
  {
    id: 'corp_agent',
    name: 'Corporate Agent',
    tagline: 'You work for the megacorp that owns your sector — loyalty is implanted.',
    worldName: 'Outer Rim Frontier — Corporate Agent',
    lore: {
      premise: 'You are a contracted operative for a frontier megacorp. Your implants report back, your pay is docked for inefficiency, and your sector is their property.',
      canon: { mode: 'append', items: ['Corp operatives carry neural trackers that log every action.', 'Sector clearance tiers gate access to hardware and zones.', 'Corp wars are fought in deniable ops and boardroom sabotage.'] },
      rules: { mode: 'append', items: ['Failing a mission quota docks credits and implants can be repossessed.', 'Unauthorized netrunning trips ICE alarms and corp security.'] },
      tone: 'Cyberpunk corporate dystopia, loyalty vs. survival, high tech low life.',
      tropes: { mode: 'append', items: ['Neural tracker', 'Implant repossession', 'Corp war deniable op'] }
    },
    traits: { labelA: 'Corp Division', labelB: 'Implant Suite', optionsA: { mode: 'append', items: [{ id: 'sec_contract', name: 'Corp Security Contractor', mult: 1.2, weight: 8 }, { id: 'netrunner', name: 'Corp Netrunner', mult: 1.3, weight: 6 }] }, optionsB: { mode: 'append', items: [{ id: 'synapse', name: 'Low-Latency Synapse', mult: 1.15, weight: 10 }, { id: 'subdermal_mesh', name: 'Subdermal Armor Mesh', mult: 1.1, weight: 12 }] } },
    origins: { mode: 'append', items: [{ name: 'Indentured Operative', stage: 0, resources: { } }, { name: 'Junior Executive', stage: 1, resources: { } }] },
    pool: { bodies: ['Subdermal-Mesh Frame', 'Cyber-Linked Physique'], aptitudes: ['Netrunner & Breach Instinct', 'Ballistic & Sensor Lock'], techniques: ['Synapse Reflex Burst', 'ICE Breach & Spoof'], professions: ['Frontier Operative', 'Corp Security Contractor'], regions: ['Outer Rim Sector 9', 'Orbital Dockyard 4'], places: ['Docking Bay 07', 'Data-Lounge Terminal'] },
    skin: { badge: '🏢', titles: { start: 'Corp Agent' } }
  },
  {
    id: 'rim_smuggler',
    name: 'Rim Smuggler',
    tagline: 'You move what the corps say cannot be moved — across the black.',
    worldName: 'Outer Rim Frontier — Rim Smuggler',
    lore: {
      premise: 'You run contraband across the Outer Rim, slipping through sensor nets and patrol lanes. The corps want their cut; you want to stay free.',
      canon: { mode: 'append', items: ['Smuggling routes shift as corps tighten sensor grids.', 'Hidden compartments and cold-running drives are the difference between profit and prison.', 'Rim stations trade in credits, favors, and black-market cyberware.'] },
      rules: { mode: 'append', items: ['Running silent burns extra fuel and stresses the drive.', 'Getting boarded by sector patrol means impound and a black mark.'] },
      tone: 'Space-western smuggling, cat-and-mouse, frontier freedom.',
      tropes: { mode: 'append', items: ['Hidden cargo compartment', 'Sensor ghost run', 'Rim station black market'] }
    },
    traits: { labelA: 'Running Style', labelB: 'Ship Quirk', optionsA: { mode: 'append', items: [{ id: 'cold_runner', name: 'Cold-Running Drive', mult: 1.25, weight: 6 }, { id: 'ghost_run', name: 'Sensor Ghost Route', mult: 1.2, weight: 8 }] }, optionsB: { mode: 'append', items: [{ id: 'smuggle_hold', name: 'Hidden Smuggle Hold', mult: 1.1, weight: 10 }, { id: 'fast_dock', name: 'Fast-Dock Certification', mult: 1.05, weight: 14 }] } },
    origins: { mode: 'append', items: [{ name: 'Freelance Runner', stage: 0, resources: { } }, { name: 'Ex-Corp Pilot', stage: 1, resources: { } }] },
    pool: { bodies: ['Zero-G & Exo-Adapted Frame', 'Tactical Recon Build'], aptitudes: ['Smuggler & Flight Craft', 'Low-Latency Synapse'], techniques: ['Gyro-Stabilized Shot', 'Mag-Grapple & Dash'], professions: ['Smuggler / Pilot', 'Starship Mechanic'], regions: ['Neon Sprawl District', 'Deep-Space Relay Belt'], places: ['Hab-Block Promenade', 'Sensor Relay Outpost'] },
    skin: { badge: '🚀', titles: { start: 'Rim Runner' } }
  }
]);



registerVariants('medieval', [
  {
    id: 'hedge_knight',
    name: 'Hedge Knight',
    tagline: 'No liege, no keep — just a sword and the road.',
    worldName: 'Thornmarch Kingdoms — Hedge Knight',
    lore: {
      premise: 'You are a landless knight without a lord, selling your blade to whoever can pay. Honor is your only inheritance, and the road is your home.',
      canon: { mode: 'append', items: ['Hedge knights answer to no liege but are trusted by no one either.', 'Tournament purses and mercenary contracts are your only income.', 'A knight\'s word is their bond — break it and you are nothing.'] },
      rules: { mode: 'append', items: ['No keep means no levies; you fight alone or with hired retinue.', 'Tournament victory can win you a lord\'s notice — or a rival\'s enmity.'] },
      tone: 'Landless knight errant, tourney circuit, honor on the road.',
      tropes: { mode: 'append', items: ['Landless knight errant', 'Tourney circuit', 'Oath-bound honor'] }
    },
    traits: { labelA: 'Knightly Style', labelB: 'Oath Focus', optionsA: { mode: 'append', items: [{ id: 'lone_blade', name: 'Lone Blade Way', mult: 1.25, weight: 6 }, { id: 'shield_brother', name: 'Shield-Brother Pact', mult: 1.15, weight: 8 }] }, optionsB: { mode: 'append', items: [{ id: 'tourney_knight', name: 'Tourney Champion', mult: 1.2, weight: 7 }, { id: 'hedge_healer', name: 'Field Medicine', mult: 1.05, weight: 12 }] } },
    origins: { mode: 'append', items: [{ name: 'Disgraced Squire', stage: 0, resources: { } }, { name: 'Freed Bondsman Knight', stage: 1, resources: { } }] },
    pool: { bodies: ['Chainmail-Hardened Build', 'Squire & Rider Frame'], aptitudes: ['Shield & Longsword Drill', 'Rhetoric & Oathcraft'], techniques: ['Shield Wall & Thrust', 'Mounted Lance Charge'], professions: ['Hedge Knight', 'Siege & Smith Artisan'], regions: ['Borderland Earldom', 'King Highway'], places: ['Keep Bailey', 'Wayfarer Arms Inn'] },
    skin: { badge: '⚔️', titles: { start: 'Hedge Knight' } }
  },
  {
    id: 'royal_inquisitor',
    name: 'Royal Inquisitor',
    tagline: 'The Crown sent you to root out heresy — by fire if needed.',
    worldName: 'Thornmarch Kingdoms — Royal Inquisitor',
    lore: {
      premise: 'You are an Inquisitor of the Crown, empowered to judge heresy, witchcraft, and treason. Your authority comes from the throne, and your methods are feared.',
      canon: { mode: 'append', items: ['Royal Inquisitors can arrest, try, and execute without local consent.', 'Suspected heresy carries the pyre — evidence is secondary to conviction.', 'Nobles and commoners alike fear the Inquisitor\'s arrival.'] },
      rules: { mode: 'append', items: ['Declaring a domain heretical strips local lords of authority temporarily.', 'Executing a noble requires Crown sign-off or risks political ruin.'] },
      tone: 'Inquisition tribunal, heresy hunts, religious authority.',
      tropes: { mode: 'append', items: ['Crown Inquisitor mandate', 'Heresy pyre trial', 'Noble vs. throne conflict'] }
    },
    traits: { labelA: 'Inquisitorial Method', labelB: 'Authority Level', optionsA: { mode: 'append', items: [{ id: 'fire_brand', name: 'Purifying Flame', mult: 1.3, weight: 6 }, { id: 'silent_judge', name: 'Silent Inquisition', mult: 1.2, weight: 8 }] }, optionsB: { mode: 'append', items: [{ id: 'high_inquisitor', name: 'High Inquisitor Warrant', mult: 1.15, weight: 9 }, { id: 'field_executor', name: 'Field Execution Authority', mult: 1.1, weight: 11 }] } },
    origins: { mode: 'append', items: [{ name: 'Temple Acolyte', stage: 0, resources: { } }, { name: 'Crown Appointee', stage: 1, resources: { } }] },
    pool: { bodies: ['Iron-Clad Dread Frame', 'Battle-Tested Frame'], aptitudes: ['Merciless Bladework', 'Feudal Steward & Trade'], techniques: ['Executioner Cleave', 'Parley & Fealty'], professions: ['Relic Inquisitor', 'Bailiff / Scout'], regions: ['Ironwatch Marches', 'River Port Shire'], places: ['Ossuary Chapel', 'Watchtower Outpost'] },
    skin: { badge: '⚜️', titles: { start: 'Royal Inquisitor' } }
  },
  {
    id: 'court_spymaster',
    name: 'Court Spymaster',
    tagline: 'Whispers are your weapon; secrets are your currency.',
    worldName: 'Thornmarch Kingdoms — Court Spymaster',
    lore: {
      premise: 'You move in high chambers and low cellars alike, buying secrets and selling silence for the great houses. No one sees you coming — and fewer live long enough to tell.',
      canon: { mode: 'append', items: ['Court spymasters trade in sealed letters, intercepted missives, and pillow talk.', "A spymaster's value is their network — burn it and you are expendable.", 'Nobles employ spymasters openly while denying they ever did.'] },
      rules: { mode: 'append', items: ['Uncovered espionage means the dungeon, the block, or a quiet disappearance.', 'Information costs coin or leverage — never both at once.'] },
      tone: 'Court intrigue, whispered secrets, shadow politics.',
      tropes: { mode: 'append', items: ['Spymaster network', 'Sealed letter cipher', 'Court whisper campaign'] }
    },
    traits: { labelA: 'Spycraft Method', labelB: 'Information Source', optionsA: { mode: 'append', items: [{ id: 'cipher_key', name: 'Cipher & Code Master', mult: 1.25, weight: 6 }, { id: 'dead_drop', name: 'Dead Drop Courier', mult: 1.15, weight: 8 }] }, optionsB: { mode: 'append', items: [{ id: 'pillow_talk', name: 'Pillow Talk Informant', mult: 1.2, weight: 7 }, { id: 'master_of_whispers', name: 'Master of Whispers', mult: 1.15, weight: 9 }] } },
    origins: { mode: 'append', items: [{ name: 'Disgraced Page', stage: 0, resources: { silver: 30 } }, { name: 'Exiled Court Agent', stage: 1, resources: { silver: 200, gold_florins: 4 } }] },
    pool: { bodies: ['Court-Trained Frame', 'Quick-Fingered Build'], aptitudes: ['Cipher & Secret Writing', 'Etiquette & Ballroom Manners'], techniques: ['Hidden Blade Draw', 'Intercept & Forge Letter'], professions: ['Court Spymaster', 'Masked Reveler'], regions: ['Royal Capital Keep', 'Noble Salon District'], places: ['Whispering Gallery', 'Midnight Embassy'] },
    skin: { badge: '🕵️', titles: { start: 'Court Spymaster' } }
  },
  {
    id: 'monk_scribe',
    name: 'Monk Scribe',
    tagline: 'The scriptorium is your world; the word is your duty.',
    worldName: 'Thornmarch Kingdoms — Monk Scribe',
    lore: {
      premise: 'You copy, illuminate, and guard the Church’s books in a remote abbey. Between vellum and vespers, you learn truths the powerful would rather stay unwritten.',
      canon: { mode: 'append', items: ['Monasteries hold land, courts, and the kingdom’s collective memory.', "A scribe's hand can bless a chronicle — or bury a name in a footnote.", 'Scriptorium work is slow, silent, and rarely rewarded beyond daily bread.'] },
      rules: { mode: 'append', items: ['Copying a forbidden text risks penance or worse if the Inquisition finds out.', 'Abbot favor grants scriptorium access and travel permission beyond the cloister.'] },
      tone: 'Quiet cloistered life, illuminated manuscripts, hidden knowledge.',
      tropes: { mode: 'append', items: ['Scriptorium silence', 'Illuminated codex', 'Abbey politics'] }
    },
    traits: { labelA: 'Scribe Duty', labelB: 'Cloister Role', optionsA: { mode: 'append', items: [{ id: 'illuminator', name: 'Illuminated Manuscript Artist', mult: 1.25, weight: 6 }, { id: 'chronicler', name: 'Abbey Chronicler', mult: 1.2, weight: 7 }] }, optionsB: { mode: 'append', items: [{ id: 'novice_brother', name: 'Novice Brother', mult: 1.05, weight: 14 }, { id: 'scriptorium_master', name: 'Scriptorium Master', mult: 1.15, weight: 9 }] } },
    origins: { mode: 'append', items: [{ name: 'Oblate Raised in Abbey', stage: 0, resources: { silver: 20 } }, { name: 'Fugitive Scholar Monk', stage: 1, resources: { silver: 120, gold_florins: 2 } }] },
    pool: { bodies: ['Cloistered Frame', 'Ink-Stained Build'], aptitudes: ['Latin & Ecclesiastical Lore', 'Herbal Apothecary Basics'], techniques: ['Gold-Leaf Illumination', 'Archive Search & Citation'], professions: ['Monk Scribe', 'Abbey Apothecary'], regions: ['Hilltop Abbey', 'Cathedral Close'], places: ['Scriptorium Desk', 'Reliquary Crypt'] },
    skin: { badge: '📖', titles: { start: 'Monk Scribe' } }
  },
  {
    id: 'wandering_minstrel',
    name: 'Wandering Minstrel',
    tagline: 'A song for supper, a tale for the hall — and news from every road.',
    worldName: 'Thornmarch Kingdoms — Wandering Minstrel',
    lore: {
      premise: 'You travel fairs, keeps, and taverns with lute and voice, carrying songs, rumors, and the occasional message between courts. Every road knows your face.',
      canon: { mode: 'append', items: ['Minstrels are welcomed at feast tables but trusted nowhere entirely.', 'A good ballad can make a lord famous — or infamous for generations.', 'Troubadours move freely where soldiers and taxmen are barred.'] },
      rules: { mode: 'append', items: ['A satirical song about a noble can earn a purse — or a beating in the stables.', 'Festival and fair season brings the best crowds and the highest pay.'] },
      tone: 'Troubadour road life, festival circuits, song and rumor.',
      tropes: { mode: 'append', items: ['Wandering minstrel lute', 'Satirical ballad', 'Troubadour safe passage'] }
    },
    traits: { labelA: 'Instrument', labelB: 'Repertoire', optionsA: { mode: 'append', items: [{ id: 'lute_voice', name: 'Lute & Clear Voice', mult: 1.2, weight: 8 }, { id: 'harp_pipes', name: 'Harp & Pipes', mult: 1.15, weight: 7 }] }, optionsB: { mode: 'append', items: [{ id: 'fair_singer', name: 'Festival Fair Singer', mult: 1.1, weight: 12 }, { id: 'keep_bard', name: 'Keep Retainer Bard', mult: 1.15, weight: 10 }] } },
    origins: { mode: 'append', items: [{ name: 'Orphaned Choirboy', stage: 0, resources: { silver: 15 } }, { name: 'Disgraced Court Troubadour', stage: 1, resources: { silver: 100, gold_florins: 1 } }] },
    pool: { bodies: ['Road-Hardened Frame', 'Nimble Finger Build'], aptitudes: ['Ballad Composition & Memory', 'Roadcraft & Inn Etiquette'], techniques: ['Lullaby Crowd Calm', 'Satirical Verse Sting'], professions: ['Wandering Minstrel', 'Fairground Performer'], regions: ['King Highway', 'Market Town Fair'], places: ['Tavern Common Room', 'Festival Stage'] },
    skin: { badge: '🎵', titles: { start: 'Wandering Minstrel' } }
  },
  {
    id: 'blacksmith_guildmaster',
    name: 'Blacksmith Guildmaster',
    tagline: 'The forge decides whose steel holds — and whose breaks.',
    worldName: 'Thornmarch Kingdoms — Blacksmith Guildmaster',
    lore: {
      premise: 'You run a chartered forge in a guild town, shoeing horses, shaping blades, and answering to the guild masters. Good steel feeds a family; great steel names an age.',
      canon: { mode: 'append', items: ['Guilds control who may forge, sell, and apprentice in a chartered city.', "A master smith's mark on a blade commands a premium — and suspicion.", 'Forge fires, scale, and bellows are the rhythm of guild life.'] },
      rules: { mode: 'append', items: ['Selling unguilded wares brings fines, seized stock, and the pillory.', 'Commissioned armaments for a house require guild warrant and royal assay.'] },
      tone: 'Forge heat and hammer rhythm, guild charters, steel trade.',
      tropes: { mode: 'append', items: ['Master smith mark', 'Guild warrant', 'Bellows and anvil rhythm'] }
    },
    traits: { labelA: 'Forge Specialty', labelB: 'Guild Standing', optionsA: { mode: 'append', items: [{ id: 'armorer', name: 'Plate & Mail Armorer', mult: 1.25, weight: 6 }, { id: 'bladesmith', name: 'Edge & Hilt Bladesmith', mult: 1.25, weight: 6 }] }, optionsB: { mode: 'append', items: [{ id: 'guild_warden', name: 'Guild Warden', mult: 1.15, weight: 9 }, { id: 'journeyman_smith', name: 'Journeyman Smith', mult: 1.05, weight: 14 }] } },
    origins: { mode: 'append', items: [{ name: 'Smithy Apprentice', stage: 0, resources: { silver: 40 } }, { name: 'Guild-Bound Master Smith', stage: 1, resources: { silver: 300, gold_florins: 6 } }] },
    pool: { bodies: ['Bellows-Broad Build', 'Forge-Hardened Frame'], aptitudes: ['Smelting & Quench Lore', 'Horse Shoeing & Cart Iron'], techniques: ['Pattern-Welded Edge', 'Hot Rivet & Clench'], professions: ['Blacksmith Guildmaster', 'Siege Bolt Smith'], regions: ['Chartered Forge Town', 'Ironwatch Marches'], places: ['Guild Forge Floor', 'Market Smithy Row'] },
    skin: { badge: '⚒️', titles: { start: 'Blacksmith Guildmaster' } }
  },
  {
    id: 'forest_outlaw',
    name: 'Forest Outlaw',
    tagline: 'The greenwood shelters those the law hangs.',
    worldName: 'Thornmarch Kingdoms — Forest Outlaw',
    lore: {
      premise: 'You live beyond the king’s law in the deep woods, poaching deer, waylaying tax wagons, and answering to no sheriff. The forest feeds you — if you know its secrets.',
      canon: { mode: 'append', items: ["Forest law protects the king's deer more than the peasant's life.", 'Outlaw bands survive on stolen coin, hidden caches, and sympathetic villagers.', 'A bounty on your head grows with every tax wagon you stop.'] },
      rules: { mode: 'append', items: ['Poaching royal deer carries mutilation or the gallows.', 'Moving through greenwood without a guide means getting lost — or caught.'] },
      tone: 'Greenwood banditry, poaching, bounty on your head.',
      tropes: { mode: 'append', items: ['Forest outlaw band', 'Royal deer poaching', 'Hidden forest cache'] }
    },
    traits: { labelA: 'Bandit Role', labelB: 'Woodcraft', optionsA: { mode: 'append', items: [{ id: 'longbow_poacher', name: 'Greenwood Longbow Poacher', mult: 1.25, weight: 6 }, { id: 'bush_raider', name: 'Tax Wagon Raider', mult: 1.2, weight: 7 }] }, optionsB: { mode: 'append', items: [{ id: 'tracker_ranger', name: 'Woodland Tracker', mult: 1.1, weight: 12 }, { id: 'outlaw_captain', name: 'Bandit Camp Captain', mult: 1.15, weight: 9 }] } },
    origins: { mode: 'append', items: [{ name: 'Poacher’s Son', stage: 0, resources: { silver: 10 } }, { name: 'Declared Outlaw Knight', stage: 1, resources: { silver: 150, levies: 3 } }] },
    pool: { bodies: ['Lean Ranger Frame', 'Greenwood Hardened Build'], aptitudes: ['Longbow & Poacher Snare', 'Greenwood Tracking & Lore'], techniques: ['Longbow Volley Shot', 'Forest Ambush & Vanish'], professions: ['Forest Outlaw', 'Poacher & Trapper'], regions: ['Royal Greenwood', 'Sheriff Wood March'], places: ['Hidden Outlaw Camp', 'Forest Shrine Clearing'] },
    skin: { badge: '🏹', titles: { start: 'Forest Outlaw' } }
  },
  {
    id: 'templar_knight',
    name: 'Templar Knight',
    tagline: 'The order gave you a cross and a duty — die for it if you must.',
    worldName: 'Thornmarch Kingdoms — Templar Knight',
    lore: {
      premise: 'You swore vows to a militant holy order, defending shrines and pilgrims against heathen and heretic alike. The cross on your cloak binds you to death before dishonor.',
      canon: { mode: 'append', items: ['Templar orders answer to their grand master and the Church, not local lords.', 'Order strongholds hold relics, arms, and oath-bound knights.', 'Breaking a Templar vow means expulsion — or the penance block.'] },
      rules: { mode: 'append', items: ['Templars may claim shelter and aid at any order house or shrine.', 'Declaring a crusade on a target requires chapter consent.'] },
      tone: 'Holy order duty, crusade vows, shrine defense.',
      tropes: { mode: 'append', items: ['Militant order oath', 'Relic guard duty', 'Templar chapter politics'] }
    },
    traits: { labelA: 'Order Vow', labelB: 'Battle Station', optionsA: { mode: 'append', items: [{ id: 'silence_vow', name: 'Vow of Silence & Prayer', mult: 1.15, weight: 8 }, { id: 'crusade_vow', name: 'Vow of the Perpetual Crusade', mult: 1.25, weight: 6 }] }, optionsB: { mode: 'append', items: [{ id: 'relic_guard', name: 'Order Relic Guard', mult: 1.15, weight: 9 }, { id: 'pilgrim_shield', name: 'Pilgrim Road Shield', mult: 1.1, weight: 11 }] } },
    origins: { mode: 'append', items: [{ name: 'Postulant Squire', stage: 0, resources: { silver: 30, levies: 1 } }, { name: 'Knight Commander Appointee', stage: 1, resources: { silver: 400, gold_florins: 8, levies: 6 } }] },
    pool: { bodies: ['Cross-Bound Knight Frame', 'Shield-Wall Templar Build'], aptitudes: ['Holy Oath & Canon Law', 'Pike & Formation Drill'], techniques: ['Crusader Lance Charge', 'Order Prayer Ward'], professions: ['Templar Knight', 'Order Chaplain'], regions: ['Border Shrine Stronghold', 'Holy Order Commandery'], places: ['Chapter House Hall', 'Shrine Reliquary'] },
    skin: { badge: '✝️', titles: { start: 'Templar Knight' } }
  },
  {
    id: 'village_healer',
    name: 'Village Healer',
    tagline: 'Herbs and honey, prayer and poultice — you keep the village breathing.',
    worldName: 'Thornmarch Kingdoms — Village Healer',
    lore: {
      premise: 'You tend the sick in a smallfolk village with poultices, charms, and half-remembered leechcraft. Doctors are for nobles; you are what the peasants have.',
      canon: { mode: 'append', items: ['Village healers blend herb lore, prayer, and charm-work accepted by folk custom.', 'The Church tolerates healers until they seem too successful — or too pagan.', 'A good healer in plague season is worth their weight in silver.'] },
      rules: { mode: 'append', items: ['Treating nobility without a license brings suspicion and fines.', 'Quarantine of a plague house is decided by the village reeve and priest together.'] },
      tone: 'Rural herbcraft, poultice and prayer, folk medicine.',
      tropes: { mode: 'append', items: ['Village wisewoman', 'Plague herb poultice', 'Charm against the evil eye'] }
    },
    traits: { labelA: 'Healing Craft', labelB: 'Village Standing', optionsA: { mode: 'append', items: [{ id: 'herb_wife', name: 'Herb-Wife & Poultice Craft', mult: 1.2, weight: 7 }, { id: 'leechcraft', name: 'Barber-Surgeon Leechcraft', mult: 1.15, weight: 8 }] }, optionsB: { mode: 'append', items: [{ id: 'wise_woman', name: 'Village Wise Woman', mult: 1.1, weight: 13 }, { id: 'midwife_craft', name: 'Village Midwife', mult: 1.15, weight: 10 }] } },
    origins: { mode: 'append', items: [{ name: 'Herbalist Apprentice', stage: 0, resources: { silver: 25 } }, { name: 'Plague-Surviving Healer', stage: 1, resources: { silver: 180, gold_florins: 3 } }] },
    pool: { bodies: ['Herb-Stained Frame', 'Village Round Build'], aptitudes: ['Poultice & Salve Craft', 'Fever & Wound Tending'], techniques: ['Poultice Fever Draw', 'Honey & Wound Bind'], professions: ['Village Healer', 'Apothecary Herbwife'], regions: ['Plague Village', 'Manor Demesne'], places: ['Healer’s Cottage', 'Village Herb Garden'] },
    skin: { badge: '🌿', titles: { start: 'Village Healer' } }
  },
  {
    id: 'merchant_prince',
    name: 'Merchant Prince',
    tagline: 'A full purse opens every gate; an empty one stays outside.',
    worldName: 'Thornmarch Kingdoms — Merchant Prince',
    lore: {
      premise: 'You ride the trade roads between charter towns with wagons of wool, wine, and spice. Reputation and a full purse decide whether the guilds welcome or ruin you.',
      canon: { mode: 'append', items: ['Merchant guilds set prices, weights, and who may trade in a chartered town.', "A merchant's convoy is wealth, risk, and armed guards all at once.", 'Credit letters and trade fairs move more gold than any royal treasury.'] },
      rules: { mode: 'append', items: ['Breaking a guild charter brings trade bans and seized wagons.', 'Road tolls and bandit losses can bankrupt a convoy in a single season.'] },
      tone: 'Trade-road commerce, guild charters, ledger and purse.',
      tropes: { mode: 'append', items: ['Merchant guild convoy', 'Trade fair ledger', 'Road toll and bandit risk'] }
    },
    traits: { labelA: 'Trade Good', labelB: 'Road Role', optionsA: { mode: 'append', items: [{ id: 'spice_trader', name: 'Spice & Silk Trader', mult: 1.3, weight: 5 }, { id: 'wool_factor', name: 'Wool & Cloth Factor', mult: 1.2, weight: 7 }] }, optionsB: { mode: 'append', items: [{ id: 'caravan_master', name: 'Caravan Master', mult: 1.15, weight: 9 }, { id: 'guild_freeman', name: 'Chartered Guild Freeman', mult: 1.1, weight: 12 }] } },
    origins: { mode: 'append', items: [{ name: 'Wagon Apprentice', stage: 0, resources: { silver: 50 } }, { name: 'Charted Guild Factor', stage: 1, resources: { silver: 500, gold_florins: 10 } }] },
    pool: { bodies: ['Road-Sore Merchant Frame', 'Ledger-Keeper Build'], aptitudes: ['Ledger & Credit Letter', 'Caravan Guard Coordination'], techniques: ['Bulk Bargain Haggle', 'Convoy Pace & Toll Route'], professions: ['Merchant Prince', 'Caravan Master'], regions: ['Chartered Market Town', 'River Port Shire'], places: ['Merchant Guild Hall', 'Trade Fair Grounds'] },
    skin: { badge: '💰', titles: { start: 'Merchant Prince' } }
  },
  {
    id: 'grave_robber',
    name: 'Grave Robber',
    tagline: 'The dead have no use for rings — and the living pay well for them.',
    worldName: 'Thornmarch Kingdoms — Grave Robber',
    lore: {
      premise: 'You open barrow mounds and church crypts after dark, taking rings, silver, and whatever relics the priests buried with their patrons. The work pays — until it curses you.',
      canon: { mode: 'append', items: ['Church crypts hold silver, rings, and relics worth a peasant’s yearly wage.', 'Disturbing the dead risks the noose — and something older than the noose.', 'Every opened barrow leaves footprints the dogs can follow by morning.'] },
      rules: { mode: 'append', items: ['Selling consecrated church relics risks excommunication and the pillory.', 'Night work needs dark nights, a quiet crowbar, and a fast horse.'] },
      tone: 'Midnight barrow digging, relic theft, cursed graves.',
      tropes: { mode: 'append', items: ['Midnight barrow dig', 'Consecrated relic theft', 'Curse of the opened grave'] }
    },
    traits: { labelA: 'Grave Craft', labelB: 'Night Role', optionsA: { mode: 'append', items: [{ id: 'crowbar_hand', name: 'Crowbar & Prying Hand', mult: 1.2, weight: 7 }, { id: 'barrow_map', name: 'Stolen Barrow Map', mult: 1.25, weight: 5 }] }, optionsB: { mode: 'append', items: [{ id: 'fence_contact', name: 'Church Fence Contact', mult: 1.15, weight: 9 }, { id: 'superstition_ward', name: 'Superstition Ward Charm', mult: 1.05, weight: 14 }] } },
    origins: { mode: 'append', items: [{ name: 'Sexton’s Assistant', stage: 0, resources: { silver: 40 } }, { name: 'Cursed Barrow Survivor', stage: 1, resources: { silver: 300, gold_florins: 6 } }] },
    pool: { bodies: ['Grave-Dirt Lean Frame', 'Night-Dig Build'], aptitudes: ['Lockpick & Crowbar Craft', 'Churchyard & Barrow Lore'], techniques: ['Silent Lid Pry', 'Quick Barrow Exit'], professions: ['Grave Robber', 'Relic Fence'], regions: ['Churchyard Barrow Hills', 'Ossuary Chapel Grounds'], places: ['Open Barrow Mound', 'Midnight Churchyard'] },
    skin: { badge: '🪦', titles: { start: 'Grave Robber' } }
  },
  {
    id: 'high_fantasy',
    name: 'High Fantasy Realm',
    tagline: 'Elves, dwarves, and ancient magic — the old kingdoms still remember.',
    worldName: 'Elderglade Kingdoms — High Fantasy',
    lore: {
      premise: 'You walk a realm of elder races, ancient ruins, and high magic. Elven courts hold centuries of intrigue, dwarven delves guard forgotten relics, and the old magic still flows through ley lines and standing stones.',
      canon: { mode: 'append', items: ['Elven courts play long games spanning centuries of political maneuvering.', 'Dwarven deep-delves hold the finest smithing and oldest grudges.', 'Ancient ruins pulse with wild magic that can uplift or consume the unwary.'] },
      rules: { mode: 'append', items: ['Elven longevity means grudges and alliances last generations.', 'Dwarven craftsmanship grants superior arms and armor to those who earn it.', 'Wild magic zones are dangerous but hold the greatest treasures.'] },
      tone: 'Elder races, ancient magic, fallen kingdoms, relic hunts.',
      tropes: { mode: 'append', items: ['Elder race intrigue', 'Dwarven deep-delve', 'Ancient relic ruin', 'Wild magic zone'] }
    },
    traits: { labelA: 'Lineage', labelB: 'Magic Affinity', optionsA: { mode: 'append', items: [{ id: 'elf_blooded', name: 'Elf-Blooded', mult: 1.25, weight: 6 }, { id: 'dwarf_kin', name: 'Dwarf-Kin', mult: 1.2, weight: 7 }] }, optionsB: { mode: 'append', items: [{ id: 'arcane_touched', name: 'Arcane-Touched', mult: 1.25, weight: 6 }, { id: 'blessed_soul', name: 'Blessed Soul', mult: 1.15, weight: 9 }] } },
    origins: { mode: 'append', items: [{ name: 'Ruin Explorer', stage: 0, resources: { } }, { name: 'Court Page', stage: 1, resources: { } }] },
    pool: { bodies: ['Elven Grace Frame', 'Dwarven Stout Build'], aptitudes: ['Ancient Tongue & Lore', 'Elven Sword Dance'], techniques: ['Elven Arrow Volley', 'Dwarven Forge Blow'], professions: ['Ruin Explorer', 'Court Mage'], regions: ['Elven Court Woods', 'Dwarven Deep Hold'], places: ['Standing Stone Circle', 'Ancient Archive Vault'] },
    skin: { badge: '🏰', titles: { start: 'Realm Wanderer' } }
  }
]);

registerVariants('grimdark', [
  {
    id: 'trench_conscript',
    name: 'Trench Conscript',
    tagline: 'The ash front eats recruits — you are still breathing.',
    worldName: 'Gravefire Crusade — Trench Conscript',
    lore: {
      premise: 'You were drafted into the endless trench war on the ash front. Blight, dread, and iron rations are your daily fare, and survival is the only victory.',
      canon: { mode: 'append', items: ['Trench life is blight, mud, and constant dread with no end in sight.', 'Conscripts are expendable; officers care little for individual lives.', 'Relics from the ash are dangerous but can turn the tide of a battle.'] },
      rules: { mode: 'append', items: ['Blight exposure accumulates and eventually corrupts the unwarded.', 'Going over the top without hardened nerves breaks morale.'] },
      tone: 'Bleak trench war, grim survival, dread and iron.',
      tropes: { mode: 'append', items: ['Trench warfare stalemate', 'Blight corruption', 'Dread commissar'] }
    },
    traits: { labelA: 'Trench Role', labelB: 'Blight Tolerance', optionsA: { mode: 'append', items: [{ id: 'flag_bearer', name: 'Flag-Bearer', mult: 1.15, weight: 9 }, { id: 'trench_raider', name: 'Trench Raider', mult: 1.25, weight: 6 }] }, optionsB: { mode: 'append', items: [{ id: 'blight_scarred', name: 'Blight-Scarred', mult: 1.05, weight: 14 }, { id: 'hardened_nerves', name: 'Hardened Nerves', mult: 1.1, weight: 10 }] } },
    origins: { mode: 'append', items: [{ name: 'Fresh Conscript', stage: 0, resources: { } }, { name: 'Veteran of Two Fronts', stage: 1, resources: { } }] },
    pool: { bodies: ['Ash-Scarred Conscript Build', 'Iron-Clad Dread Frame'], aptitudes: ['Blight & Dread Resistance', 'Ruthless Command'], techniques: ['Trench Grapple & Strike', 'Ash-Ward Prayer'], professions: ['Trench Conscript', 'Mercenary Cutthroat'], regions: ['Blighted Trench Front', 'Ashen Citadel Wastes'], places: ['Mud & Ash Redoubt', 'Siege Campfire'] },
    skin: { badge: '🩸', titles: { start: 'Conscript' } }
  },
  {
    id: 'relic_inquisitor',
    name: 'Relic Inquisitor',
    tagline: 'You hunt cursed relics — and sometimes they hunt you back.',
    worldName: 'Gravefire Crusade — Relic Inquisitor',
    lore: {
      premise: 'You are an Inquisitor tasked with recovering, containing, or destroying cursed relics from the ashlands. Some relics whisper; most corrupt.',
      canon: { mode: 'append', items: ['Cursed relics grant power at a steady cost to the wielder.', 'The Inquisition seals relics in iron and ash whenever possible.', 'Relic hunters who keep what they find rarely survive long.'] },
      rules: { mode: 'append', items: ['Handling an unc sealed relic inflicts blight or dread on contact.', 'Destroying a major relic requires a ritual and a willing sacrifice.'] },
      tone: 'Relic containment horror, cursed artifacts, grim duty.',
      tropes: { mode: 'append', items: ['Cursed relic whisper', 'Inquisition seal ritual', 'Relic corruption cost'] }
    },
    traits: { labelA: 'Relic Lore', labelB: 'Containment Method', optionsA: { mode: 'append', items: [{ id: 'forbidden_lore', name: 'Forbidden Relic Lore', mult: 1.3, weight: 5 }, { id: 'ash_ward', name: 'Ash Ward Specialist', mult: 1.2, weight: 7 }] }, optionsB: { mode: 'append', items: [{ id: 'iron_seal', name: 'Iron Seal Technique', mult: 1.15, weight: 9 }, { id: 'sacrifice_ready', name: 'Willing to Sacrifice', mult: 1.1, weight: 11 }] } },
    origins: { mode: 'append', items: [{ name: 'Relic Recovery Agent', stage: 0, resources: { } }, { name: 'Cursed Relic Survivor', stage: 1, resources: { } }] },
    pool: { bodies: ['Hollow-Eyed Survivor Frame', 'Relic-Tainted Vessel'], aptitudes: ['Forbidden Relic Lore', 'Merciless Bladework'], techniques: ['Cursed Edge Surge', 'Last-Stand Grit'], professions: ['Relic Inquisitor', 'Ash-Healer'], regions: ['Shattered Shrine', 'Bleak Supply Road'], places: ['Ossuary Chapel', 'Iron Bastion Gate'] },
    skin: { badge: '🕯️', titles: { start: 'Relic Inquisitor' } }
  },
  {
    id: 'ash_reaver',
    name: 'Ash Reaver',
    tagline: 'You raid the ashlands for relics — and the blight never leaves you.',
    worldName: 'Gravefire Crusade — Ash Reaver',
    lore: {
      premise: 'You scour the blasted ashlands for pre-Crusade relics and salvage. Every haul brings coin and blight, and the frontier settlements need what you recover.',
      canon: { mode: 'append', items: ['Ash-reaver crews operate in blight zones that kill the unprepared.', 'Recovered relics fetch high prices but may carry curses.', 'Settlements depend on reaver runs for food, ammo, and medicine.'] },
      rules: { mode: 'append', items: ['Blight gear is mandatory in the ashlands; exposure without it is fatal.', 'Relic auctions are ruthless — the highest bidder takes the lot.'] },
      tone: 'Scavenger frontier, blight-haunted ruins, desperate runs.',
      tropes: { mode: 'append', items: ['Ashland salvage run', 'Blight-bound relic', 'Reaver crew auction'] }
    },
    traits: { labelA: 'Reaver Role', labelB: 'Blight Gear', optionsA: { mode: 'append', items: [{ id: 'salvage_lead', name: 'Salvage Lead', mult: 1.2, weight: 8 }, { id: 'relic_runner', name: 'Relic Runner', mult: 1.25, weight: 6 }] }, optionsB: { mode: 'append', items: [{ id: 'blight_walker', name: 'Blight-Walker', mult: 1.15, weight: 9 }, { id: 'ash_rigger', name: 'Ash Rigger', mult: 1.1, weight: 11 }] } },
    origins: { mode: 'append', items: [{ name: 'Green Reaver', stage: 0, resources: { } }, { name: 'Blight-Scarred Veteran', stage: 1, resources: { } }] },
    pool: { bodies: ['Blight-Walker Frame', 'Reaver-Rigged Build'], aptitudes: ['Blight Zone Navigation', 'Relic Appraisal'], techniques: ['Ash-Step Dash', 'Relic Seal Crack'], professions: ['Ash Reaver', 'Relic Scout'], regions: ['Blasted Ashlands', 'Old-Crusade Ruins'], places: ['Reaver Outpost', 'Relic Auction Block'] },
    skin: { badge: '🏚️', titles: { start: 'Ash Reaver' } }
  },
  {
    id: 'iron_inquisitor',
    name: 'Iron Inquisitor',
    tagline: 'The Inquisition forged you in iron — now you hunt what it fears.',
    worldName: 'Gravefire Crusade — Iron Inquisitor',
    lore: {
      premise: 'You are an Iron Inquisitor, armored and augmented to contain blighted horrors and recover dangerous relics. The Crusade fears what you carry — and what you might become.',
      canon: { mode: 'append', items: ['Iron Inquisitors wear sealed plate that filters blight and dampens corruption.', 'You answer to the High Inquisition, not to any local lord or settlement.', 'Recovered relics are sealed in lead-lined vaults beneath the Citadel.'] },
      rules: { mode: 'append', items: ['Sealing a blighted relic requires a ritual and a willing assistant.', 'Reporting a corrupted comrade is mandatory — hiding it is treason.'] },
      tone: 'Armored inquisition, blight containment, grim duty.',
      tropes: { mode: 'append', items: ['Sealed iron plate', 'Blighted relic vault', 'Inquisition tribunal'] }
    },
    traits: { labelA: 'Inquisition Rank', labelB: 'Seal Method', optionsA: { mode: 'append', items: [{ id: 'initiator', name: 'Inquisitor Initiate', mult: 1.1, weight: 12 }, { id: 'high_inquisitor', name: 'High Inquisitor', mult: 1.25, weight: 6 }] }, optionsB: { mode: 'append', items: [{ id: 'lead_seal', name: 'Lead-Seal Binding', mult: 1.15, weight: 9 }, { id: 'iron_ward', name: 'Iron Ward Technique', mult: 1.2, weight: 8 }] } },
    origins: { mode: 'append', items: [{ name: 'Citadel Recruit', stage: 0, resources: { } }, { name: 'Field-Sealed Veteran', stage: 1, resources: { } }] },
    pool: { bodies: ['Sealed-Plate Frame', 'Iron-Augmented Build'], aptitudes: ['Blight Containment', 'Relic Ritual Sealing'], techniques: ['Seal-Breaker Strike', 'Ward-Shatter Smash'], professions: ['Iron Inquisitor', 'Relic Sealer'], regions: ['Iron Citadel', 'Blighted Frontier'], places: ['Sealing Chamber', 'Vault Corridor'] },
    skin: { badge: '⚔️', titles: { start: 'Iron Inquisitor' } }
  },
  {
    id: 'plague_doctor',
    name: 'Plague Doctor',
    tagline: 'You treat the blighted — and hope the mask holds.',
    worldName: 'Gravefire Crusade — Plague Doctor',
    lore: {
      premise: 'You tend the sick in blight-stricken settlements, wearing a beaked mask and herb-stuffed robes. The blight is incurable, but your poultices buy time.',
      canon: { mode: 'append', items: ['Plague doctors treat blight victims with poultices, lancing, and prayer.', 'The beaked mask filters ash and blight spores — but not forever.', 'Settlements both revere and fear the doctor\'s presence.'] },
      rules: { mode: 'append', items: ['Treating late-stage blight risks the doctor catching it.', 'Quarantine burning is the last resort for an infected block.'] },
      tone: 'Blight medicine, herb poultices, quarantine dread.',
      tropes: { mode: 'append', items: ['Beaked plague mask', 'Herb poultice ward', 'Quarantine pyre'] }
    },
    traits: { labelA: 'Healing Method', labelB: 'Blight Stance', optionsA: { mode: 'append', items: [{ id: 'herb_lore', name: 'Herb Lore & Poultice', mult: 1.15, weight: 9 }, { id: 'lancing', name: 'Blight Lancing', mult: 1.2, weight: 7 }] }, optionsB: { mode: 'append', items: [{ id: 'mask_seal', name: 'Mask-Seal Discipline', mult: 1.1, weight: 10 }, { id: 'quarantine_burn', name: 'Quarantine Burn Order', mult: 1.15, weight: 8 }] } },
    origins: { mode: 'append', items: [{ name: 'Apprentice Doctor', stage: 0, resources: { } }, { name: 'Quarantine Survivor', stage: 1, resources: { } }] },
    pool: { bodies: ['Mask-Sealed Frame', 'Herb-Stained Build'], aptitudes: ['Blight Triage', 'Quarantine Protocol'], techniques: ['Poultice Fever Draw', 'Lance & Drain'], professions: ['Plague Doctor', 'Quarantine Warden'], regions: ['Blight Village', 'Quarantine Block'], places: ['Doctor\'s Surgery', 'Burning Pyre'] },
    skin: { badge: '🩺', titles: { start: 'Plague Doctor' } }
  }
]);

// v1.9a — System Gates variants (scrubbed from hunter_gate per IP policy: Shadow Monarch -> Shadow Sovereign).
registerVariants('system_gates', [
  {
    id: 'shadow_sovereign',
    name: 'Shadow Sovereign',
    tagline: 'You command an army of shadows raised from the fallen.',
    worldName: 'Gate Frontier — Shadow Sovereign',
    lore: {
      premise: 'You awoke the power to extract shadows from the dead and command them as soldiers. Gate hunters fear your silent army, and the guilds want to control it.',
      canon: { mode: 'append', items: ['Shadow extraction lets you raise fallen foes as loyal shadow soldiers.', 'Each shadow retains a fraction of its former strength and skill.', 'The Shadow Sovereign title draws both worship and assassination attempts.'] },
      rules: { mode: 'append', items: ['Extracted shadows dissipate if you run out of mana.', 'Powerful foes resist extraction and may break free mid-battle.'] },
      tone: 'Dark necromantic hunter power, silent army, guild politics.',
      tropes: { mode: 'replace', items: ['Shadow extraction', 'Shadow army', 'Sovereign title', 'Guild bounty'] }
    },
    traits: { labelA: 'Shadow Rank', labelB: 'Soldier Type', optionsA: { mode: 'append', items: [{ id: 'knight', name: 'Shadow Knight', mult: 1.25, weight: 6 }, { id: 'berserker', name: 'Shadow Berserker', mult: 1.35, weight: 4 }] }, optionsB: { mode: 'append', items: [{ id: 'extractor', name: 'Master Extractor', mult: 1.2, weight: 8 }, { id: 'commander', name: 'Army Commander', mult: 1.15, weight: 9 }] } },
    origins: { mode: 'append', items: [{ name: 'Weakest Hunter Awakened', stage: 0, resources: { } }, { name: 'Disgraced Guild Raider', stage: 1, resources: { } }] },
    pool: { bodies: ['Shadow-Touched Frame', 'Silent Sovereign Build'], aptitudes: ['Shadow Extraction', 'Undead Command'], techniques: ['Shadow Bind', 'Army March'], professions: ['Shadow Sovereign', 'Shadow General'], regions: ['Gate Dungeon', 'Guild Headquarters'], places: ['Shadow Vault', 'Sovereign Throne'] },
    skin: { badge: '👥', titles: { start: 'Shadow Sovereign' } }
  },
  {
    id: 'double_gate',
    name: 'Double Gate',
    tagline: 'One gate opened — then a second, deadlier one followed.',
    worldName: 'Gate Frontier — Double Gate',
    lore: {
      premise: 'You entered a routine E-rank gate, but a second gate opened inside it. The inner gate houses far stronger monsters and no exit — until you clear it.',
      canon: { mode: 'append', items: ['Double gates are rare and classified as high-risk by the Gate Bureau.', 'The inner gate has no mana crystal to break for escape.', 'Survivors of double gates are marked as elite or cursed.'] },
      rules: { mode: 'append', items: ['You cannot leave until every monster in the inner gate is dead.', 'Mana crystals do not respawn inside double gates.'] },
      tone: 'Deadly dungeon surprise, no-escape survival, elite marking.',
      tropes: { mode: 'replace', items: ['Double gate trap', 'Inner gate boss', 'No exit clause', 'Elite survivor mark'] }
    },
    traits: { labelA: 'Gate Role', labelB: 'Survival Tactic', optionsA: { mode: 'append', items: [{ id: 'tank', name: 'Gate Tank', mult: 1.15, weight: 9 }, { id: 'scout', name: 'Inner Scout', mult: 1.2, weight: 8 }] }, optionsB: { mode: 'append', items: [{ id: 'crystal_hunter', name: 'Crystal Hunter', mult: 1.1, weight: 11 }, { id: 'exit_finder', name: 'Exit Finder', mult: 1.25, weight: 6 }] } },
    origins: { mode: 'append', items: [{ name: 'E-Rank Trainee', stage: 0, resources: { } }, { name: 'Double Gate Survivor', stage: 1, resources: { } }] },
    pool: { bodies: ['Double-Gate Scarred Frame', 'Inner-Gate Survivor Build'], aptitudes: ['Gate Trap Sense', 'Inner Gate Combat'], techniques: ['Gate Seal Break', 'Boss Rush Strike'], professions: ['Double Gate Raider', 'Inner Gate Scout'], regions: ['Double Gate Zone', 'Bureau Holding Area'], places: ['Inner Gate Entrance', 'Boss Chamber'] },
    skin: { badge: '🚪', titles: { start: 'Double Gate Survivor' } }
  },
  {
    id: 'hunters_academy',
    name: 'Hunters Academy',
    tagline: 'The academy trains hunters to raid Gates — and survive them.',
    worldName: 'Gate Frontier — Hunters Academy',
    lore: {
      premise: 'You are a cadet at the Hunters Academy, where awakened trainees learn to clear Gates before they Breach. Rankings, raid drills, and guild sponsorships define your future.',
      canon: { mode: 'append', items: ['Academy ranks determine which Gate teams you join.', 'Guilds scout top cadets for sponsorship and raid slots.', 'Uncleared Gates near the campus trigger emergency drills.'] },
      rules: { mode: 'append', items: ['Cadets cannot enter Gates above their rank without supervision.', 'Academy raid competitions decide ranking promotions.'] },
      tone: 'Academy life, hunter training, Gate raid drills, guild recruitment.',
      tropes: { mode: 'replace', items: ['Hunter cadet', 'Academy ranking', 'Gate raid drill', 'Guild sponsorship'] }
    },
    traits: { labelA: 'Hunter Class', labelB: 'Academy Role', optionsA: { mode: 'append', items: [{ id: 'fighter', name: 'Fighter', mult: 1.15, weight: 10 }, { id: 'mage', name: 'Mage', mult: 1.2, weight: 8 }] }, optionsB: { mode: 'append', items: [{ id: 'class_rep', name: 'Class Representative', mult: 1.1, weight: 12 }, { id: 'raid_lead', name: 'Raid Team Lead', mult: 1.25, weight: 6 }] } },
    origins: { mode: 'append', items: [{ name: 'First-Year Cadet', stage: 0, resources: { } }, { name: 'Sponsored Trainee', stage: 1, resources: { } }] },
    pool: { bodies: ['Cadet Frame', 'Athletic Build'], aptitudes: ['Mana Sensing', 'Gate Tactics'], techniques: ['Mana Strike', 'Gate Seal'], professions: ['Hunter Cadet', 'Trainee Raider'], regions: ['Academy Grounds', 'Training Gate Zone'], places: ['Cadet Dorm', 'Ranking Board'] },
    skin: { badge: '🏫', titles: { start: 'Hunter Cadet' } }
  },
  {
    id: 'guild_war',
    name: 'Guild War',
    tagline: 'Gulds fight for Gate mining rights — and you are caught in the middle.',
    worldName: 'Gate Frontier — Guild War',
    lore: {
      premise: 'Major guilds wage war over Gate territories and mining rights. Hunters are mercenaries, pawns, or soldiers in a conflict where Gates are the prize.',
      canon: { mode: 'append', items: ['Guilds control Gate access and charge raid fees.', 'Territory wars between guilds spill into city streets.', 'Neutral hunters are pressured to pick a side.'] },
      rules: { mode: 'append', items: ['Raiding a guild-controlled Gate without permission brings bounty hunters.', 'Guild war zones have no Association protection.'] },
      tone: 'Guild politics, mercenary hunters, territory conflict.',
      tropes: { mode: 'replace', items: ['Guild warzone', 'Mercenary hunter', 'Gate territory claim', 'Bounty hunter'] }
    },
    traits: { labelA: 'Guild Stance', labelB: 'Mercenary Role', optionsA: { mode: 'append', items: [{ id: 'guild_loyal', name: 'Guild Loyalist', mult: 1.15, weight: 10 }, { id: 'neutral', name: 'Neutral Freelancer', mult: 1.1, weight: 12 }] }, optionsB: { mode: 'append', items: [{ id: 'raid_merc', name: 'Raid Mercenary', mult: 1.2, weight: 9 }, { id: 'territory_fighter', name: 'Territory Fighter', mult: 1.25, weight: 6 }] } },
    origins: { mode: 'append', items: [{ name: 'Unaffiliated Hunter', stage: 0, resources: { } }, { name: 'Guild Soldier', stage: 1, resources: { } }] },
    pool: { bodies: ['Mercenary Frame', 'Guild Enforcer Build'], aptitudes: ['Tactical Combat', 'Gate Breach'], techniques: ['Guild Strike', 'Territory Hold'], professions: ['Mercenary Hunter', 'Guild Enforcer'], regions: ['Guild Territory', 'Contested Gate Zone'], places: ['Guild Hall', 'War Room'] },
    skin: { badge: '🛡️', titles: { start: 'Mercenary' } }
  },
  {
    id: 'gate_breach',
    name: 'Gate Breach',
    tagline: 'The Gate broke. Monsters are loose in the city.',
    worldName: 'Gate Frontier — Gate Breach',
    lore: {
      premise: 'A Gate Breach occurred and monsters flooded into the urban zone. Hunters scramble to contain the breach before it becomes a full-scale dungeon outbreak.',
      canon: { mode: 'append', items: ['Breached Gates release monsters until cleared or sealed.', 'Emergency protocols lock down the surrounding district.', 'S-rank Breaches require Association-level response.'] },
      rules: { mode: 'append', items: ['Civilian evacuation takes priority over loot.', 'Unsealed Breaches spawn stronger monsters over time.'] },
      tone: 'Urban monster outbreak, emergency response, containment.',
      tropes: { mode: 'replace', items: ['Monster breach', 'Emergency lockdown', 'Containment team', 'Dungeon outbreak'] }
    },
    traits: { labelA: 'Response Role', labelB: 'Breach Tactic', optionsA: { mode: 'append', items: [{ id: 'containment', name: 'Containment Specialist', mult: 1.2, weight: 9 }, { id: 'evacuation', name: 'Evacuation Lead', mult: 1.15, weight: 10 }] }, optionsB: { mode: 'append', items: [{ id: 'breach_closer', name: 'Breach Closer', mult: 1.25, weight: 7 }, { id: 'monster_lure', name: 'Monster Lure', mult: 1.1, weight: 11 }] } },
    origins: { mode: 'append', items: [{ name: 'First Responder', stage: 0, resources: { } }, { name: 'Breach Survivor', stage: 1, resources: { } }] },
    pool: { bodies: ['Response Frame', 'Urban Combat Build'], aptitudes: ['Monster Containment', 'Urban Tactics'], techniques: ['Breach Seal', 'Crowd Control'], professions: ['Emergency Hunter', 'Containment Officer'], regions: ['Breach District', 'Evacuation Zone'], places: ['Command Center', 'Evacuation Shelter'] },
    skin: { badge: '🚨', titles: { start: 'Responder' } }
  },
  {
    id: 'apex_entity',
    name: 'Apex Entity',
    tagline: 'Something beyond S-rank watches from beyond the Gate.',
    worldName: 'Gate Frontier — Apex Entity',
    lore: {
      premise: 'An Apex Entity — a being beyond S-rank — has taken interest in you. Gates react to your presence, and hunters either revere or fear you.',
      canon: { mode: 'append', items: ['Apex Entities are the source of Gate energy and dungeon cores.', 'Awakened touched by an Apex gain power beyond normal ranks.', 'The Association monitors all Apex contact closely.'] },
      rules: { mode: 'append', items: ['Apex power draws monster attention and Association scrutiny.', 'Using Apex abilities risks attracting Entity hunters.'] },
      tone: 'Cosmic horror, beyond-rank power, Association surveillance.',
      tropes: { mode: 'replace', items: ['Apex Entity', 'Beyond S-rank power', 'Association watchlist', 'Entity mark'] }
    },
    traits: { labelA: 'Apex Touch', labelB: 'Entity Pact', optionsA: { mode: 'append', items: [{ id: 'marked', name: 'Apex-Marked', mult: 1.35, weight: 4 }, { id: 'whispered', name: 'Entity-Whispered', mult: 1.25, weight: 6 }] }, optionsB: { mode: 'append', items: [{ id: 'pact_bound', name: 'Pact-Bound', mult: 1.3, weight: 5 }, { id: 'entity_touched', name: 'Entity-Touched', mult: 1.2, weight: 8 }] } },
    origins: { mode: 'append', items: [{ name: 'Gate Contact Survivor', stage: 0, resources: { } }, { name: 'Awakened Anomaly', stage: 1, resources: { } }] },
    pool: { bodies: ['Apex-Touched Frame', 'Anomaly Build'], aptitudes: ['Apex Channeling', 'Entity Resistance'], techniques: ['Apex Strike', 'Entity Step'], professions: ['Apex Hunter', 'Anomaly Asset'], regions: ['Apex Gate Zone', 'Association Holding'], places: ['Entity Altar', 'Containment Vault'] },
    skin: { badge: '👁️', titles: { start: 'Apex-Touched' } }
  }
]);

// v1.9a — Tower Trials variants (scrubbed from tower_climbing per IP policy: removed Shinsu/Evankhell/Fable; kept cross-series terms Irregular/Constellation/Floor/Guardian).
registerVariants('tower_trials', [
  {
    id: 'irregular',
    name: 'Tower Irregular',
    tagline: 'You were not chosen by the Tower — you forced your way in.',
    worldName: 'The Infinite Tower — Tower Irregular',
    lore: {
      premise: 'You climbed the Tower without being chosen by its Guardians. Irregulars are feared and hunted — the Tower itself resists your ascent, but you keep rising floor by floor.',
      canon: { mode: 'append', items: ['Irregulars bypass the Tower\'s selection and enter through forbidden means.', 'The Tower and its Guardians actively hinder irregular climbers.', 'Each floor cleared by an irregular draws the attention of Rankers and Guardians.'] },
      rules: { mode: 'append', items: ['Irregulars cannot form standard contracts with Guardians.', 'Floor guardians ignore regular contracts when facing an irregular.'] },
      tone: 'Forbidden ascent, defying the Tower, Guardian opposition.',
      tropes: { mode: 'replace', items: ['Forbidden Tower entry', 'Irregular climber', 'Floor Guardian', 'Ranker opposition'] }
    },
    traits: { labelA: 'Irregular Mark', labelB: 'Ascent Method', optionsA: { mode: 'append', items: [{ id: 'door_opener', name: 'Door Opener', mult: 1.25, weight: 6 }, { id: 'tower_defier', name: 'Tower Defier', mult: 1.3, weight: 5 }] }, optionsB: { mode: 'append', items: [{ id: 'floor_climber', name: 'Floor Climber', mult: 1.15, weight: 9 }, { id: 'guardian_slayer', name: 'Guardian Slayer', mult: 1.2, weight: 7 }] } },
    origins: { mode: 'append', items: [{ name: 'Forbidden Climber', stage: 0, resources: { } }, { name: 'Ex-Ranker Turned Irregular', stage: 1, resources: { } }] },
    pool: { bodies: ['Irregular Frame', 'Tower-Defiant Build'], aptitudes: ['Tower Resistance', 'Guardian Combat'], techniques: ['Floor Breaker', 'Guardian Pierce'], professions: ['Tower Irregular', 'Forbidden Climber'], regions: ['Tower Entrance', 'Middle Floors'], places: ['Forbidden Door', 'Guardian Chamber'] },
    skin: { badge: '🗼', titles: { start: 'Tower Irregular' } }
  },
  {
    id: 'sponsor_backed',
    name: 'Sponsor-Backed Climber',
    tagline: 'A constellation paid your way up — and they expect returns.',
    worldName: 'The Infinite Tower — Sponsor-Backed Climber',
    lore: {
      premise: 'A powerful constellation sponsors your climb, granting items and insight. In return, you owe them favors, influence, and a share of every reward.',
      canon: { mode: 'append', items: ['Constellations are powerful entities that watch and sponsor climbers from above.', 'Sponsor-backed climbers receive rare items and floor information.', 'Sponsor demands are non-negotiable and often dangerous.'] },
      rules: { mode: 'append', items: ['Sponsor contracts bind you until the debt is repaid.', 'Refusing a sponsor task breaks the contract and loses all benefits.'] },
      tone: 'Patron-climber deal, celestial debt, Tower politics.',
      tropes: { mode: 'replace', items: ['Constellation sponsor', 'Sponsor contract debt', 'Celestial item grant', 'Floor info leak'] }
    },
    traits: { labelA: 'Sponsor Type', labelB: 'Debt Form', optionsA: { mode: 'append', items: [{ id: 'greater_constellation', name: 'Greater Constellation', mult: 1.3, weight: 5 }, { id: 'lesser_constellation', name: 'Lesser Constellation', mult: 1.15, weight: 9 }] }, optionsB: { mode: 'append', items: [{ id: 'item_debt', name: 'Item Debt', mult: 1.1, weight: 11 }, { id: 'favor_debt', name: 'Favor Debt', mult: 1.2, weight: 7 }] } },
    origins: { mode: 'append', items: [{ name: 'Sponsored Novice', stage: 0, resources: { } }, { name: 'Contracted Ranker', stage: 1, resources: { } }] },
    pool: { bodies: ['Sponsor-Marked Frame', 'Constellation-Touched Build'], aptitudes: ['Celestial Insight', 'Contract Negotiation'], techniques: ['Sponsor Boon Call', 'Debt Settlement'], professions: ['Sponsor-Backed Climber', 'Constellation Agent'], regions: ['Sponsor Plaza', 'Constellation Altar'], places: ['Contract Hall', 'Altar Chamber'] },
    skin: { badge: '✨', titles: { start: 'Sponsor-Backed' } }
  },
  {
    id: 'floor_guardian',
    name: 'Floor Guardian',
    tagline: 'You defend a floor — climbers are the intruders.',
    worldName: 'The Infinite Tower — Floor Guardian',
    lore: {
      premise: 'You are a Floor Guardian bound to protect a specific Tower level. Climbers ascend to challenge you, and your duty is to stop them — or die trying.',
      canon: { mode: 'append', items: ['Floor Guardians are bound to their floor and cannot leave it.', 'Each floor has its own rules, terrain, and Guardian.', 'Defeating a Guardian grants the climber floor-clear rewards.'] },
      rules: { mode: 'append', items: ['Guardians cannot descend below their assigned floor.', 'Floor resets when all climbers on it are defeated or leave.'] },
      tone: 'Floor defense, Guardian duty, climber opposition.',
      tropes: { mode: 'replace', items: ['Floor Guardian', 'Floor trial', 'Guardian barrier', 'Climber challenger'] }
    },
    traits: { labelA: 'Floor Type', labelB: 'Guardian Duty', optionsA: { mode: 'append', items: [{ id: 'combat_floor', name: 'Combat Floor', mult: 1.25, weight: 7 }, { id: 'puzzle_floor', name: 'Puzzle Floor', mult: 1.15, weight: 9 }] }, optionsB: { mode: 'append', items: [{ id: 'barrier_master', name: 'Barrier Master', mult: 1.2, weight: 8 }, { id: 'floor_judge', name: 'Floor Judge', mult: 1.1, weight: 10 }] } },
    origins: { mode: 'append', items: [{ name: 'Bound Guardian', stage: 0, resources: {} }, { name: 'Former Climber Turned Guardian', stage: 1, resources: {} }] },
    pool: { bodies: ['Guardian-Bound Frame', 'Floor-Warden Build'], aptitudes: ['Floor Rule Mastery', 'Barrier Casting'], techniques: ['Floor Slam', 'Guardian Ward'], professions: ['Floor Guardian', 'Trial Warden'], regions: ['Guardian Trial Floor', 'Aether River Tier'], places: ['Trial Arena', 'Floor Core'] },
    skin: { badge: '🛡️', titles: { start: 'Floor Guardian' } }
  },
  {
    id: 'team_synergy',
    name: 'Team Synergy',
    tagline: 'Alone you climb slow — together you clear floors.',
    worldName: 'The Infinite Tower — Team Synergy',
    lore: {
      premise: 'You climb as part of a fixed team with complementary roles. Your strength comes from coordination, not individual power.',
      canon: { mode: 'append', items: ['Team roles (tank, DPS, support, scout) multiply effectiveness.', 'Shared loot and XP split among team members.', 'A broken team falls behind on the climb.'] },
      rules: { mode: 'append', items: ['Team synergy bonuses require all members present.', 'Solo play forfeits team buffs and shared resources.'] },
      tone: 'Party coordination, role-based combat, shared progress.',
      tropes: { mode: 'replace', items: ['Party roles', 'Combo attacks', 'Team buff', 'Shared loot'] }
    },
    traits: { labelA: 'Team Role', labelB: 'Synergy Type', optionsA: { mode: 'append', items: [{ id: 'tank', name: 'Party Tank', mult: 1.15, weight: 9 }, { id: 'dps', name: 'Party DPS', mult: 1.25, weight: 6 }, { id: 'support', name: 'Party Support', mult: 1.1, weight: 10 }] }, optionsB: { mode: 'append', items: [{ id: 'combo_strike', name: 'Combo Strike', mult: 1.2, weight: 7 }, { id: 'cover_fire', name: 'Cover Fire', mult: 1.15, weight: 8 }] } },
    origins: { mode: 'append', items: [{ name: 'Party Vanguard', stage: 0, resources: {} }, { name: 'Team Scout', stage: 1, resources: {} }] },
    pool: { bodies: ['Party-Coordinated Frame', 'Role-Specialized Build'], aptitudes: ['Team Tactics & Baiting', 'Long-Range Precision'], techniques: ['Resonance Strike', 'Party Barrier'], professions: ['Vanguard', 'Current Shaper'], regions: ['Floor 1 Test Ground', 'Guardian Trial Floor'], places: ['Trial Arena', 'Ascendant Lounge'] },
    skin: { badge: '👥', titles: { start: 'Party Member' } }
  },
  {
    id: 'patron_favored',
    name: 'Patron-Favored',
    tagline: 'An Ascendant chose you — and expects you to deliver.',
    worldName: 'The Infinite Tower — Patron-Favored',
    lore: {
      premise: 'An Ascendant (a former climber who reached the top) has taken you under their wing. Their guidance accelerates your climb — but their demands are absolute.',
      canon: { mode: 'append', items: ['Ascendants are legendary climbers who reached the Tower\'s summit.', 'Patron-favored climbers receive direct mentorship and rare techniques.', 'Patron demands can conflict with Tower rules or team loyalty.'] },
      rules: { mode: 'append', items: ['Patron tasks take priority over personal goals.', 'Disappointing your patron risks losing all mentorship benefits.'] },
      tone: 'Mentorship, patron debt, accelerated climb.',
      tropes: { mode: 'replace', items: ['Ascendant patron', 'Direct mentorship', 'Patron demand', 'Accelerated growth'] }
    },
    traits: { labelA: 'Patron Type', labelB: 'Owed Debt', optionsA: { mode: 'append', items: [{ id: 'retired_ranker', name: 'Retired Ranker', mult: 1.2, weight: 8 }, { id: 'hidden_ascendant', name: 'Hidden Ascendant', mult: 1.3, weight: 5 }] }, optionsB: { mode: 'append', items: [{ id: 'technique_debt', name: 'Technique Debt', mult: 1.15, weight: 9 }, { id: 'favor_debt', name: 'Favor Debt', mult: 1.2, weight: 7 }] } },
    origins: { mode: 'append', items: [{ name: 'Patron Protégé', stage: 0, resources: {} }, { name: 'Ascendant Apprentice', stage: 1, resources: {} }] },
    pool: { bodies: ['Patron-Touched Frame', 'Ascendant-Trained Build'], aptitudes: ['Trial Rule Intuition', 'Aetheric Flow Control'], techniques: ['Patron Boon', 'Ascendant Step'], professions: ['Patron Protégé', 'Ascendant Apprentice'], regions: ['Sponsor Plaza', 'Ascendant Lounge'], places: ['Contract Hall', 'Master Chamber'] },
    skin: { badge: '👑', titles: { start: 'Patron Protégé' } }
  }
]);

// v1.9a — Seafaring variants.
registerVariants('seafaring', [
  {
    id: 'pirate_code',
    name: 'Pirate Code',
    tagline: 'The code keeps the crew honest — mostly.',
    worldName: 'Azure Reach — Pirate Code',
    lore: {
      premise: 'You sail under the pirate code: equal shares, no stealing from crew, and disputes settled by duel. The navy hunts you, but the sea is your home.',
      canon: { mode: 'append', items: ['The pirate code governs every crew — break it and you are marooned.', 'Pirate votes decide the captain and the course.', 'Every pirate keeps a share of the plunder; the quartermaster keeps the books.'] },
      rules: { mode: 'append', items: ['Stealing from the crew earns a flogging or marooning.', 'Disputes are settled by pistol duel or blade at dawn.'] },
      tone: 'High-seas piracy, crew democracy, navy pursuit.',
      tropes: { mode: 'replace', items: ['Pirate code articles', 'Quartermaster ledger', 'Duel at dawn', 'Navy pursuit'] }
    },
    traits: { labelA: 'Crew Role', labelB: 'Code Stance', optionsA: { mode: 'append', items: [{ id: 'quartermaster', name: 'Quartermaster', mult: 1.2, weight: 8 }, { id: 'boatswain', name: 'Boatswain', mult: 1.15, weight: 9 }] }, optionsB: { mode: 'append', items: [{ id: 'code_keeper', name: 'Code Keeper', mult: 1.1, weight: 11 }, { id: 'breaker', name: 'Code Breaker', mult: 1.25, weight: 6 }] } },
    origins: { mode: 'append', items: [{ name: 'Pressed Sailor', stage: 0, resources: { } }, { name: 'Mutineer', stage: 1, resources: { } }] },
    pool: { bodies: ['Salt-Cured Frame', 'Deck-Hardened Build'], aptitudes: ['Ship Handling', 'Cutlass Fighting'], techniques: ['Boarding Leap', 'Broadside Volley'], professions: ['Pirate', 'Quartermaster'], regions: ['Pirate Haven', 'Trade Lane'], places: ['Captain\'s Cabin', 'Crow\'s Nest'] },
    skin: { badge: '🏴‍☠️', titles: { start: 'Pirate' } }
  },
  {
    id: 'deep_diver',
    name: 'Deep Diver',
    tagline: 'The pressure down here will crush you — if the things in the dark don\'t first.',
    worldName: 'Azure Reach — Deep Diver',
    lore: {
      premise: 'You dive in pressurized bells and brass suits to recover wrecks from the crushing deep. The surface world pays well for what you bring up — if you survive the return.',
      canon: { mode: 'append', items: ['Deep diving requires brass suits, air hoses, and endless patience.', 'The deep holds wrecks older than any nation, guarded by pressure and dark.', 'The bends kill more divers than sea monsters do.'] },
      rules: { mode: 'append', items: ['Ascending too fast causes the bends — joint pain, paralysis, death.', 'Deep wrecks are unstable; a shifting beam can trap you forever.'] },
      tone: 'Crushing depth, salvage desperation, surface indifference.',
      tropes: { mode: 'replace', items: ['Diving bell', 'Brass diving suit', 'Wreck salvage', 'The bends'] }
    },
    traits: { labelA: 'Dive Role', labelB: 'Depth Tolerance', optionsA: { mode: 'append', items: [{ id: 'bell_tender', name: 'Bell Tender', mult: 1.1, weight: 10 }, { id: 'suit_diver', name: 'Suit Diver', mult: 1.2, weight: 8 }] }, optionsB: { mode: 'append', items: [{ id: 'wreck_map', name: 'Wreck Map Holder', mult: 1.15, weight: 9 }, { id: 'bends_survivor', name: 'Bends Survivor', mult: 1.05, weight: 14 }] } },
    origins: { mode: 'append', items: [{ name: 'Apprentice Diver', stage: 0, resources: { } }, { name: 'Salvage Captain', stage: 1, resources: { } }] },
    pool: { bodies: ['Pressure-Strong Frame', 'Dive-Hardened Build'], aptitudes: ['Deep Navigation', 'Wreck Appraisal'], techniques: ['Air Hose Cut', 'Heavy Lift'], professions: ['Deep Diver', 'Salvage Master'], regions: ['Deep Trench', 'Wreck Field'], places: ['Diving Bell Station', 'Decompression Chamber'] },
    skin: { badge: '🤿', titles: { start: 'Deep Diver' } }
  },
  {
    id: 'whaling_voyage',
    name: 'Whaling Voyage',
    tagline: 'Harpoon the leviathan. Render the oil. Pray you return.',
    worldName: 'Azure Reach — Whaling Voyage',
    lore: {
      premise: 'You crew a whaling ship hunting leviathans for oil, bone, and ambergris. The voyage lasts years, the seas are cruel, and the leviathans fight back.',
      canon: { mode: 'append', items: ['Whaling ships are floating factories — blubber is rendered into oil on deck.', 'Leviathans are intelligent, vengeful, and dangerous to harpoon.', 'Whale oil lights every city lamp in the civilized world.'] },
      rules: { mode: 'append', items: ['A harpooned leviathan can drag a ship under in minutes.', 'Long voyages mean scurvy, mutiny, and madness.'] },
      tone: 'Leviathan hunting, long voyages, Ahabian obsession.',
      tropes: { mode: 'replace', items: ['Harpoon gun', 'Leviathan chase', 'Try-works render', 'White whale obsession'] }
    },
    traits: { labelA: 'Boat Role', labelB: 'Voyage Stage', optionsA: { mode: 'append', items: [{ id: 'harpooner', name: 'Harpooner', mult: 1.25, weight: 7 }, { id: 'line_coiler', name: 'Line Coiler', mult: 1.1, weight: 12 }] }, optionsB: { mode: 'append', items: [{ id: 'oil_render', name: 'Oil Renderer', mult: 1.05, weight: 15 }, { id: 'lookout', name: 'Crow\'s Nest Lookout', mult: 1.15, weight: 9 }] } },
    origins: { mode: 'append', items: [{ name: 'Green Hand', stage: 0, resources: { } }, { name: 'Voyage Veteran', stage: 1, resources: { } }] },
    pool: { bodies: ['Salt-Sprayed Frame', 'Whaler Build'], aptitudes: ['Harpooning', 'Cutting-In'], techniques: ['Harpoon Throw', 'Blubber Strip'], professions: ['Whaler', 'Boatsteerer'], regions: ['Whaling Grounds', 'Arctic Ice'], places: ['Try-Works Deck', 'Sperm Whale Ground'] },
    skin: { badge: '🐋', titles: { start: 'Whaler' } }
  },
  {
    id: 'navy_privateer',
    name: 'Navy Privateer',
    tagline: 'A letter of marque makes your piracy legal — until it doesn\'t.',
    worldName: 'Azure Reach — Navy Privateer',
    lore: {
      premise: 'You sail with a letter of marque, authorized to attack enemy shipping in wartime. You are a privateer when convenient and a pirate when convenient.',
      canon: { mode: 'append', items: ['A letter of marque licenses attacks on enemy vessels during declared war.', 'Privateers split prizes with the admiralty — usually half.', 'Without a current letter, you are just a pirate to the gallows.'] },
      rules: { mode: 'append', items: ['Attacking neutral shipping voids the marque and brings execution.', 'Prize courts decide what is lawful plunder — slowly and politically.'] },
      tone: 'State-sanctioned piracy, prize courts, shifting loyalties.',
      tropes: { mode: 'replace', items: ['Letter of marque', 'Prize court', 'Enemy commerce raiding', 'Admiralty share'] }
    },
    traits: { labelA: 'Commission Type', labelB: 'Prize Role', optionsA: { mode: 'append', items: [{ id: 'commerce_raider', name: 'Commerce Raider', mult: 1.2, weight: 8 }, { id: 'convoy_raider', name: 'Convoy Raider', mult: 1.15, weight: 9 }] }, optionsB: { mode: 'append', items: [{ id: 'prize_master', name: 'Prize Master', mult: 1.1, weight: 11 }, { id: 'marine_officer', name: 'Naval Marine', mult: 1.2, weight: 7 }] } },
    origins: { mode: 'append', items: [{ name: 'Midshipman', stage: 0, resources: { } }, { name: 'Disgraced Officer', stage: 1, resources: { } }] },
    pool: { bodies: ['Marine-Hardened Frame', 'Deck Officer Build'], aptitudes: ['Prize Law', 'Broadside Gunnery'], techniques: ['Rake Fire', 'Boarding Action'], professions: ['Privateer', 'Prize Master'], regions: ['Enemy Waters', 'Prize Court Port'], places: ['Admiralty Office', 'Prize Auction Block'] },
    skin: { badge: '⚓', titles: { start: 'Privateer' } }
  },
  {
    id: 'sea_witch',
    name: 'Sea Witch',
    tagline: 'You bargain with tides and storms — the ocean always collects.',
    worldName: 'Azure Reach — Sea Witch',
    lore: {
      premise: 'You practice sea witchery — knot magic, tide bargains, and storm calling. Sailors seek you for fair winds and fear you for the tempests you can unleash.',
      canon: { mode: 'append', items: ['Sea witches sell wind in knotted ropes and calm in bottled fog.', 'Every sea bargain demands a tribute — coin, blood, or memory.', 'Drowned sailors whisper to witches who listen at the tide line.'] },
      rules: { mode: 'append', items: ['Breaking a sea oath brings the drowned curse.', 'Storm calling draws the eye of deep things best left asleep.'] },
      tone: 'Tide magic, drowned bargains, coastal fear.',
      tropes: { mode: 'replace', items: ['Wind knot', 'Bottled fog', 'Drowned tribute', 'Storm call'] }
    },
    traits: { labelA: 'Witch Craft', labelB: 'Tide Pact', optionsA: { mode: 'append', items: [{ id: 'knot_magic', name: 'Knot Magic', mult: 1.15, weight: 9 }, { id: 'tide_reader', name: 'Tide Reader', mult: 1.1, weight: 11 }] }, optionsB: { mode: 'append', items: [{ id: 'storm_caller', name: 'Storm Caller', mult: 1.3, weight: 5 }, { id: 'drowned_servant', name: 'Drowned Servant', mult: 1.2, weight: 7 }] } },
    origins: { mode: 'append', items: [{ name: 'Coastal Cunning Woman', stage: 0, resources: { } }, { name: 'Drowned-and-Returned', stage: 1, resources: { } }] },
    pool: { bodies: ['Brine-Weathered Frame', 'Tide-Touched Build'], aptitudes: ['Sea Bargain', 'Storm Lore'], techniques: ['Wind Knot Tie', 'Tide Bargain'], professions: ['Sea Witch', 'Tide Reader'], regions: ['Tide Line', 'Drowned Cove'], places: ['Witch\'s Hut', 'Bottled Fog Cellar'] },
    skin: { badge: '🧙‍♀️', titles: { start: 'Sea Witch' } }
  }
]);

// v1.9a — Time/Timelines variants.
registerVariants('time_timelines', [
  {
    id: 'time_drift',
    name: 'Time Drifter',
    tagline: 'You slipped between seconds — and now history wobbles around you.',
    worldName: 'Chronos Fracture — Time Drifter',
    lore: {
      premise: 'You drifted out of your own time and now exist between moments. Events shift around you, and you can see timelines branching like rivers.',
      canon: { mode: 'append', items: ['Time drifters perceive multiple timelines at once.', 'Small changes ripple outward unpredictably.', 'Returning to your own time may be impossible.'] },
      rules: { mode: 'append', items: ['Touching your past self causes a paradox event.', 'Changing a major event spawns a new timeline branch.'] },
      tone: 'Temporal disorientation, branching histories, lost identity.',
      tropes: { mode: 'replace', items: ['Timeline branching', 'Past self encounter', 'Ripple effect', 'Time slip'] }
    },
    traits: { labelA: 'Drift Sense', labelB: 'Temporal Anchor', optionsA: { mode: 'append', items: [{ id: 'thread_seer', name: 'Thread Seer', mult: 1.2, weight: 8 }, { id: 'echo_listener', name: 'Echo Listener', mult: 1.15, weight: 9 }] }, optionsB: { mode: 'append', items: [{ id: 'anchor_object', name: 'Anchor Object', mult: 1.1, weight: 12 }, { id: 'moment_step', name: 'Moment Step', mult: 1.25, weight: 6 }] } },
    origins: { mode: 'append', items: [{ name: 'Accidental Drifter', stage: 0, resources: { } }, { name: 'Experimental Subject', stage: 1, resources: { } }] },
    pool: { bodies: ['Temporal-Fluid Frame', 'Drift-Touched Build'], aptitudes: ['Timeline Reading', 'Paradox Avoidance'], techniques: ['Moment Rewind', 'Echo Step'], professions: ['Time Drifter', 'Chrononaut'], regions: ['Between Moments', 'Fracture Point'], places: ['Convergence Nexus', 'Still Point'] },
    skin: { badge: '⏳', titles: { start: 'Time Drifter' } }
  },
  {
    id: 'paradox_self',
    name: 'Paradox Self',
    tagline: 'You met yourself — and one of you shouldn\'t exist.',
    worldName: 'Chronos Fracture — Paradox Self',
    lore: {
      premise: 'You encountered your own past or future self. Now two versions of you occupy the same timeline, and reality is trying to correct the error.',
      canon: { mode: 'append', items: ['Two versions of the same person cannot coexist without instability.', 'Paradox events erase nearby objects and memories.', 'One self must eventually yield — or both collapse.'] },
      rules: { mode: 'append', items: ['Direct contact between selves accelerates paradox decay.', 'Erasing your other self may erase you too.'] },
      tone: 'Identity crisis, duplicate existence, reality correction.',
      tropes: { mode: 'replace', items: ['Future self meeting', 'Paradox decay', 'Self erasure', 'Timeline correction'] }
    },
    traits: { labelA: 'Self Variant', labelB: 'Paradox Stage', optionsA: { mode: 'append', items: [{ id: 'past_self', name: 'Past Self', mult: 1.1, weight: 10 }, { id: 'future_self', name: 'Future Self', mult: 1.25, weight: 6 }] }, optionsB: { mode: 'append', items: [{ id: 'merged_memory', name: 'Merged Memory', mult: 1.15, weight: 9 }, { id: 'fading_self', name: 'Fading Self', mult: 0.9, weight: 15 }] } },
    origins: { mode: 'append', items: [{ name: 'Time Traveler', stage: 0, resources: { } }, { name: 'Paradox Survivor', stage: 1, resources: { } }] },
    pool: { bodies: ['Dual-Existence Frame', 'Paradox-Scarred Build'], aptitudes: ['Self Coordination', 'Paradox Resistance'], techniques: ['Self Echo Strike', 'Timeline Overlap'], professions: ['Paradox Self', 'Temporal Duplicate'], regions: ['Paradox Zone', 'Self Overlap'], places: ['Meeting Point', 'Erasure Threshold'] },
    skin: { badge: '🪞', titles: { start: 'Paradox Self' } }
  },
  {
    id: 'loop_breaker',
    name: 'Loop Breaker',
    tagline: 'You relive the same day — until you break the cycle.',
    worldName: 'Chronos Fracture — Loop Breaker',
    lore: {
      premise: 'You are trapped in a time loop, reliving the same period over and over. Each loop teaches you more, but escaping requires finding the trigger.',
      canon: { mode: 'append', items: ['The loop resets on death or a fixed time.', 'Memories persist across loops; physical items do not.', 'Each iteration reveals new details and choices.'] },
      rules: { mode: 'append', items: ['Loop length is fixed and cannot be extended.', 'Breaking the loop requires a specific action or revelation.'] },
      tone: 'Groundhog repetition, iterative learning, escape urgency.',
      tropes: { mode: 'replace', items: ['Time loop', 'Death reset', 'Perfect knowledge loop', 'Trigger discovery'] }
    },
    traits: { labelA: 'Loop Role', labelB: 'Iteration Count', optionsA: { mode: 'append', items: [{ id: 'first_loop', name: 'First Loop', mult: 1.0, weight: 20 }, { id: 'hundredth_loop', name: 'Hundredth Loop', mult: 1.3, weight: 4 }] }, optionsB: { mode: 'append', items: [{ id: 'loop_aware', name: 'Loop Aware', mult: 1.15, weight: 10 }, { id: 'trigger_seeker', name: 'Trigger Seeker', mult: 1.2, weight: 8 }] } },
    origins: { mode: 'append', items: [{ name: 'Loop Victim', stage: 0, resources: { } }, { name: 'Veteran Looper', stage: 1, resources: { } }] },
    pool: { bodies: ['Loop-Weathered Frame', 'Cycle-Broken Build'], aptitudes: ['Pattern Recognition', 'Loop Timing'], techniques: ['Reset Memory', 'Loop Break'], professions: ['Loop Breaker', 'Cycle Scholar'], regions: ['Loop Anchor', 'Reset Point'], places: ['Loop Start', 'Break Threshold'] },
    skin: { badge: '🔄', titles: { start: 'Loop Breaker' } }
  },
  {
    id: 'timeline_split',
    name: 'Timeline Split',
    tagline: 'One choice split you into two — both are real.',
    worldName: 'Chronos Fracture — Timeline Split',
    lore: {
      premise: 'A single decision split your timeline into two divergent branches. You exist in both, and actions in one echo faintly in the other.',
      canon: { mode: 'append', items: ['Timeline splits create parallel versions of the same person.', 'Branches can reconverge or diverge forever.', 'Cross-branch influence is weak but possible.'] },
      rules: { mode: 'append', items: ['Major choices create new branches.', 'Branch collapse erases one version permanently.'] },
      tone: 'Divergent lives, parallel existence, choice weight.',
      tropes: { mode: 'replace', items: ['Timeline split', 'Parallel self', 'Branch convergence', 'Choice consequence'] }
    },
    traits: { labelA: 'Branch Side', labelB: 'Split Cause', optionsA: { mode: 'append', items: [{ id: 'alpha_branch', name: 'Alpha Branch', mult: 1.1, weight: 10 }, { id: 'beta_branch', name: 'Beta Branch', mult: 1.1, weight: 10 }] }, optionsB: { mode: 'append', items: [{ id: 'choice_weight', name: 'Choice Weight', mult: 1.15, weight: 9 }, { id: 'branch_echo', name: 'Branch Echo', mult: 1.2, weight: 7 }] } },
    origins: { mode: 'append', items: [{ name: 'Split Origin', stage: 0, resources: { } }, { name: 'Branch Walker', stage: 1, resources: { } }] },
    pool: { bodies: ['Dual-Branch Frame', 'Split-Touched Build'], aptitudes: ['Branch Navigation', 'Cross-Timeline Sense'], techniques: ['Branch Step', 'Echo Influence'], professions: ['Timeline Split', 'Branch Walker'], regions: ['Split Point', 'Branch Border'], places: ['Decision Nexus', 'Convergence Point'] },
    skin: { badge: '🌿', titles: { start: 'Timeline Split' } }
  }
]);

// v1.9a — Shounen variants.
registerVariants('shounen', [
  {
    id: 'rising_star',
    name: 'Rising Star',
    tagline: 'New talent, big dreams, and a long road to the top.',
    worldName: 'Rising Star Academy — Rising Star',
    lore: {
      premise: 'You are a new student with raw potential and big dreams. The academy is competitive, the seniors are strong, and everyone is watching the rookie.',
      canon: { mode: 'append', items: ['Academy rankings shift with every tournament and exam.', 'Raw talent matters, but hard work and rivals push you further.', 'Teachers see potential — seniors see competition.'] },
      rules: { mode: 'append', items: ['Falling below rank risks demotion or expulsion.', 'Rival duels are encouraged and settle disputes.'] },
      tone: 'Coming-of-age, academy competition, rival growth.',
      tropes: { mode: 'replace', items: ['Rookie protagonist', 'Academy tournament', 'Rival arc', 'Training montage'] }
    },
    traits: { labelA: 'Talent Type', labelB: 'Rival Role', optionsA: { mode: 'append', items: [{ id: 'genius', name: 'Natural Genius', mult: 1.25, weight: 6 }, { id: 'hard_worker', name: 'Hard Worker', mult: 1.15, weight: 10 }] }, optionsB: { mode: 'append', items: [{ id: 'childhood_rival', name: 'Childhood Rival', mult: 1.2, weight: 8 }, { id: 'senior_rival', name: 'Senior Rival', mult: 1.25, weight: 5 }] } },
    origins: { mode: 'append', items: [{ name: 'Transfer Student', stage: 0, resources: { } }, { name: 'Scholarship Rookie', stage: 1, resources: { } }] },
    pool: { bodies: ['Student Frame', 'Athletic Build'], aptitudes: ['Basic Combat', 'Academy Study'], techniques: ['Basic Strike', 'Focus Training'], professions: ['Student', 'Rival'], regions: ['Academy Grounds', 'Dormitory'], places: ['Training Ground', 'Ranking Board'] },
    skin: { badge: '⭐', titles: { start: 'Rising Star' } }
  },
  {
    id: 'club_rival',
    name: 'Club Rival',
    tagline: 'Your club is everything — and the rival club wants it gone.',
    worldName: 'Rising Star Academy — Club Rival',
    lore: {
      premise: 'You lead (or fight for) a school club facing disbandment. The rival club has more members, more funding, and the faculty\'s ear. Only victory at the festival can save you.',
      canon: { mode: 'append', items: ['Club budgets depend on festival performance and membership.', 'Rival clubs sabotage, poach members, and spread rumors.', 'The faculty advisor can make or break a club.'] },
      rules: { mode: 'append', items: ['Losing the festival competition means club disbandment.', 'Recruiting new members requires public demonstration.'] },
      tone: 'School club drama, festival competition, underdog victory.',
      tropes: { mode: 'replace', items: ['Club disbandment crisis', 'Rival club sabotage', 'Festival showdown', 'Faculty advisor'] }
    },
    traits: { labelA: 'Club Position', labelB: 'Rival Tactic', optionsA: { mode: 'append', items: [{ id: 'club_president', name: 'Club President', mult: 1.2, weight: 7 }, { id: 'founding_member', name: 'Founding Member', mult: 1.15, weight: 9 }] }, optionsB: { mode: 'append', items: [{ id: 'poacher', name: 'Member Poacher', mult: 1.1, weight: 12 }, { id: 'saboteur', name: 'Rival Saboteur', mult: 1.25, weight: 6 }] } },
    origins: { mode: 'append', items: [{ name: 'New Club Member', stage: 0, resources: { } }, { name: 'Disbanded Club Veteran', stage: 1, resources: { } }] },
    pool: { bodies: ['School Uniform Build', 'Club Member Frame'], aptitudes: ['Club Management', 'Event Planning'], techniques: ['Club Recruitment', 'Festival Prep'], professions: ['Club President', 'Club Member'], regions: ['Club Room', 'Festival Grounds'], places: ['Club Room', 'Faculty Office'] },
    skin: { badge: '🏫', titles: { start: 'Club Member' } }
  },
  {
    id: 'power_of_friendship',
    name: 'Power of Friendship',
    tagline: 'Your friends are your strength — and your resolve never breaks.',
    worldName: 'Rising Star Academy — Power of Friendship',
    lore: {
      premise: 'You draw strength from your bonds with friends. When they are in danger, you rise beyond your limits. Alone you are good; together you are unstoppable.',
      canon: { mode: 'append', items: ['Friendship bonds grant power boosts in critical moments.', 'Resolving a friend\'s personal crisis strengthens the whole group.', 'Betrayal breaks bonds and weakens everyone.'] },
      rules: { mode: 'append', items: ['Power of friendship activates only when allies are in peril.', 'Broken friendships cannot be easily restored.'] },
      tone: 'Bond-based power, nakama spirit, emotional breakthrough.',
      tropes: { mode: 'replace', items: ['Friendship power-up', 'Nakama bond', 'Emotional breakthrough', 'Group resolve'] }
    },
    traits: { labelA: 'Bond Type', labelB: 'Resolve Form', optionsA: { mode: 'append', items: [{ id: 'childhood_friend', name: 'Childhood Friend', mult: 1.2, weight: 8 }, { id: 'rivals_friends', name: 'Rivals Turned Friends', mult: 1.25, weight: 6 }] }, optionsB: { mode: 'append', items: [{ id: 'unbreakable', name: 'Unbreakable Resolve', mult: 1.15, weight: 10 }, { id: 'shared_pain', name: 'Shared Pain', mult: 1.2, weight: 7 }] } },
    origins: { mode: 'append', items: [{ name: 'Loner Finding Friends', stage: 0, resources: { } }, { name: 'Bonded Group Leader', stage: 1, resources: { } }] },
    pool: { bodies: ['School Frame', 'Bonded Build'], aptitudes: ['Team Coordination', 'Emotional Resolve'], techniques: ['Friendship Strike', 'Group Guard'], professions: ['Student', 'Friend Group Leader'], regions: ['School', 'Hangout Spot'], places: ['Rooftop', 'Group Hangout'] },
    skin: { badge: '🤝', titles: { start: 'Friend' } }
  },
  {
    id: 'academy_tournament',
    name: 'Academy Tournament',
    tagline: 'The inter-academy games decide who is the best — prove it.',
    worldName: 'Rising Star Academy — Academy Tournament',
    lore: {
      premise: 'You are competing in the inter-academy tournament where schools battle for prestige, scholarships, and bragging rights. Every match is televised.',
      canon: { mode: 'append', items: ['Tournament brackets determine advancement through single elimination.', 'Winning brings scholarships, sponsorships, and academy prestige.', 'Spectator crowds and media cover every major match.'] },
      rules: { mode: 'append', items: ['Tournament rules forbid lethal force and outside interference.', 'Injury forfeits the match but not the tournament.'] },
      tone: 'Competitive tournament, school pride, public spectacle.',
      tropes: { mode: 'replace', items: ['Inter-academy tournament', 'Champion bracket', 'Spectator crowd', 'Tournament arc'] }
    },
    traits: { labelA: 'Fighting Style', labelB: 'Tournament Role', optionsA: { mode: 'append', items: [{ id: 'striker', name: 'Striker', mult: 1.2, weight: 8 }, { id: 'grappler', name: 'Grappler', mult: 1.15, weight: 9 }] }, optionsB: { mode: 'append', items: [{ id: 'dark_horse', name: 'Dark Horse', mult: 1.1, weight: 12 }, { id: 'favorite', name: 'Tournament Favorite', mult: 1.25, weight: 5 }] } },
    origins: { mode: 'append', items: [{ name: 'Academy Representative', stage: 0, resources: { } }, { name: 'Underdog Entrant', stage: 1, resources: { } }] },
    pool: { bodies: ['Athlete Frame', 'Competitor Build'], aptitudes: ['Tournament Fighting', 'Crowd Performance'], techniques: ['Finisher Move', 'Crowd Roar'], professions: ['Student Athlete', 'Tournament Competitor'], regions: ['Tournament Arena', 'Academy Stadium'], places: ['Fighter\'s Tunnel', 'Winner\'s Podium'] },
    skin: { badge: '🏆', titles: { start: 'Competitor' } }
  },
  {
    id: 'awakening_prodigy',
    name: 'Awakening Prodigy',
    tagline: 'Your power just awakened — and it is stronger than anyone expected.',
    worldName: 'Rising Star Academy — Awakening Prodigy',
    lore: {
      premise: 'Your latent power recently awakened, and it is far stronger than normal. The academy wants to study you, rivals want to challenge you, and enemies want to control you.',
      canon: { mode: 'append', items: ['Awakened prodigies have power that exceeds normal students.', 'Power control is difficult and can cause collateral damage.', 'Researchers and organizations want to observe or exploit you.'] },
      rules: { mode: 'append', items: ['Uncontrolled awakening can injure allies and destroy property.', 'Power dampeners may be required in populated areas.'] },
      tone: 'Power discovery, sudden strength, unwanted attention.',
      tropes: { mode: 'replace', items: ['Power awakening', 'Prodigy status', 'Research interest', 'Power rampage'] }
    },
    traits: { labelA: 'Awakened Power', labelB: 'Control Level', optionsA: { mode: 'append', items: [{ id: 'raw_power', name: 'Raw Power', mult: 1.35, weight: 5 }, { id: 'refined_power', name: 'Refined Power', mult: 1.2, weight: 8 }] }, optionsB: { mode: 'append', items: [{ id: 'poor_control', name: 'Poor Control', mult: 0.9, weight: 14 }, { id: 'power_limit', name: 'Power Limiter', mult: 1.1, weight: 11 }] } },
    origins: { mode: 'append', items: [{ name: 'Recent Awakener', stage: 0, resources: { } }, { name: 'Power Study Subject', stage: 1, resources: { } }] },
    pool: { bodies: ['Prodigy Frame', 'Awakened Build'], aptitudes: ['Power Control', 'Latent Ability'], techniques: ['Awakened Strike', 'Power Surge'], professions: ['Prodigy Student', 'Power Subject'], regions: ['Power Lab', 'Academy Infirmary'], places: ['Containment Room', 'Observation Deck'] },
    skin: { badge: '⚡', titles: { start: 'Prodigy' } }
  },
  {
    id: 'vmmorpg',
    name: 'VMMO Player',
    tagline: 'You are a player in a living virtual world — guilds, raids, respawns, and rank-ups are your reality.',
    worldName: 'Aether Online — VMMO Player',
    lore: {
      premise: 'You awoke inside Aether Online, a full-dive virtual world where guild politics, raid lockouts, respawn timers, and daily quests govern life. Patch notes drop as world events, and server resets reshuffle the landscape overnight. You start as a rookie and must grind, train, and bond with teammates to rise through the ranks.',
      canon: { mode: 'append', items: ['Players respawn at bind points after death, with a durability and XP penalty.', 'Guilds control territory, raid slots, and server-first achievements.', 'Daily quests and weekly raids are the main progression gates.', 'Server events and patch notes rewrite world rules without warning.', 'Rank is earned through effort and teamwork, not just gear or level.'] },
      rules: { mode: 'append', items: ['Death penalty: lose carried currency and XP on respawn.', 'Raid lockouts reset weekly — missing a raid week delays progression.', 'Party bonding multiplies XP and loot drops.', 'PvP duels between players are allowed in designated arenas.'] },
      tone: 'Virtual MMO, guild drama, raid culture, respawn mechanics, shonen growth.',
      tropes: { mode: 'append', items: ['Player avatar', 'Guild system', 'Raid mechanics', 'Respawn / death penalty', 'Rank climb', 'Team bonding', 'Server event'] }
    },
    traits: { labelA: 'Character Class', labelB: 'Guild Role', optionsA: { mode: 'append', items: [{ id: 'tank', name: 'Tank / Guardian', mult: 1.15, weight: 9 }, { id: 'dps', name: 'Damage Dealer', mult: 1.25, weight: 6 }, { id: 'healer', name: 'Healer / Support', mult: 1.1, weight: 10 }] }, optionsB: { mode: 'append', items: [{ id: 'guild_leader', name: 'Guild Leader', mult: 1.1, weight: 8 }, { id: 'raid_leader', name: 'Raid Leader', mult: 1.15, weight: 7 }, { id: 'rookie', name: 'Rookie Player', mult: 1.05, weight: 12 }] } },
    origins: { mode: 'append', items: [{ name: 'Day-One Player', stage: 0, resources: { } }, { name: 'Beta Tester', stage: 1, resources: { } }, { name: 'Late Joiner', stage: 1, resources: { } }] },
    pool: { namingConvention: 'Mixed', sampleNames: ['John Wu', 'Peter Sato', 'Maria Chen', 'David Park'], bodies: ['Avatar Frame', 'Player Character Build', 'NPC-Model Physique'], aptitudes: ['Combo Rotation', 'Aggro Management', 'AoE Rotation', 'Healing Rotation'], techniques: ['Auto-Attack Chain', 'Ultimate Ability', 'Crowd Control', 'Heal Over Time'], professions: ['Raider', 'Crafter', 'Trader', 'PvP Player'], regions: ['Starting Zone', 'Raid Instance', 'PvP Battleground', 'Capital City'], places: ['Bind Point', 'Auction House', 'Guild Hall', 'Respawn Shrine'] },
    skin: { badge: '🎮', titles: { start: 'Player Avatar' } }
  }
]);

// v1.9a — Wuxia expansions.
registerVariants('wuxia', [
  {
    id: 'mountain_hermit',
    name: 'Mountain Hermit',
    tagline: 'You left the jianghu for quiet — but the mountains have their own rules.',
    worldName: 'Lanterns of River and Lake — Mountain Hermit',
    lore: {
      premise: 'You retreated to a remote mountain sect to cultivate in peace. But hermits are not safe from jianghu politics, and mountain demons are real.',
      canon: { mode: 'append', items: ['Mountain hermits cultivate away from sect politics.', 'The mountain itself tests those who dwell upon it.', 'Jianghu emissaries still seek hermits for their wisdom or skill.'] },
      rules: { mode: 'append', items: ['Isolation means no backup when enemies arrive.', 'Mountain cultivation is slower but foundation is deeper.'] },
      tone: 'Solitary cultivation, mountain trials, hermit wisdom.',
      tropes: { mode: 'append', items: ['Mountain hermit life', 'Solitary cultivation', 'Jianghu hermit visit'] }
    },
    traits: { labelA: 'Hermit Path', labelB: 'Mountain Trial', optionsA: { mode: 'append', items: [{ id: 'cave_cultivator', name: 'Cave Cultivator', mult: 1.2, weight: 7 }, { id: 'summit_seeker', name: 'Summit Seeker', mult: 1.15, weight: 9 }] }, optionsB: { mode: 'append', items: [{ id: 'hermit_art', name: 'Hermit Secret Art', mult: 1.25, weight: 6 }, { id: 'mountain_wise', name: 'Mountain Wisdom', mult: 1.1, weight: 12 }] } },
    origins: { mode: 'append', items: [{ name: 'World-Weary Sect Member', stage: 0, resources: { } }, { name: 'Orphan Raised on Mountain', stage: 1, resources: { } }] },
    pool: { bodies: ['Mountain-Hardened Frame', 'Hermit Build'], aptitudes: ['Mountain Survival', 'Solitary Cultivation'], techniques: ['Cave Fist', 'Summit Step'], professions: ['Mountain Hermit', 'Solitary Cultivator'], regions: ['Remote Peak', 'Hidden Cave'], places: ['Hermit Hut', 'Meditation Grotto'] },
    skin: { badge: '🏔️', titles: { start: 'Mountain Hermit' } }
  },
  {
    id: 'twin_blades',
    name: 'Twin Blades',
    tagline: 'Two swords, one soul — you fight as a pair.',
    worldName: 'Lanterns of River and Lake — Twin Blades',
    lore: {
      premise: 'You wield twin blades in a synchronized style that few can match. Your left and right hands move as one, and your bladework is a dance.',
      canon: { mode: 'append', items: ['Twin blade style requires perfect coordination between hands.', 'Single-blade opponents struggle to defend against dual angles.', 'The style is flashy but demanding on stamina.'] },
      rules: { mode: 'append', items: ['Losing one blade halves your technique effectiveness.', 'Twin blade forms consume twice the stamina of single-blade.'] },
      tone: 'Dual-wielding flair, synchronized combat, blade dance.',
      tropes: { mode: 'append', items: ['Twin blade dance', 'Dual-wielding mastery', 'Synchronized strike'] }
    },
    traits: { labelA: 'Blade Pair', labelB: 'Hand Focus', optionsA: { mode: 'append', items: [{ id: 'leading_blade', name: 'Leading Blade', mult: 1.2, weight: 8 }, { id: 'offhand_blade', name: 'Offhand Blade', mult: 1.15, weight: 9 }] }, optionsB: { mode: 'append', items: [{ id: 'mirror_style', name: 'Mirror Style', mult: 1.25, weight: 6 }, { id: 'cross_block', name: 'Cross Block', mult: 1.1, weight: 11 }] } },
    origins: { mode: 'append', items: [{ name: 'Twin Blade Apprentice', stage: 0, resources: { } }, { name: 'Dueling Twin Master', stage: 1, resources: { } }] },
    pool: { bodies: ['Dual-Wielder Frame', 'Blade Dancer Build'], aptitudes: ['Twin Blade Coordination', 'Dual-Wield Stamina'], techniques: ['Cross Slash', 'Mirror Riposte'], professions: ['Twin Blade Duelist', 'Blade Dancer'], regions: ['Dueling Ground', 'Blade School'], places: ['Training Hall', 'Blade Workshop'] },
    skin: { badge: '⚔️', titles: { start: 'Twin Blade' } }
  },
  {
    id: 'jianghu_dispatch',
    name: 'Jianghu Dispatch',
    tagline: 'The jianghu sends messages — and you deliver them, one way or another.',
    worldName: 'Lanterns of River and Lake — Jianghu Dispatch',
    lore: {
      premise: 'You are a courier and enforcer for the jianghu\'s hidden networks. Letters, poison, and blades — you carry whatever needs delivering.',
      canon: { mode: 'append', items: ['Dispatch runners move between sects and clans unseen.', 'Jianghu messages carry life-or-death weight.', 'Couriers are neutral — until they are not.'] },
      rules: { mode: 'append', items: ['Opening a sealed dispatch is a death offense among jianghu.', 'Couriers may pass through sect territories unchallenged.'] },
      tone: 'Jianghu intrigue, courier networks, hidden messages.',
      tropes: { mode: 'append', items: ['Jianghu dispatch', 'Sealed letter courier', 'Neutral runner passage'] }
    },
    traits: { labelA: 'Dispatch Role', labelB: 'Delivery Method', optionsA: { mode: 'append', items: [{ id: 'lightfoot', name: 'Lightfoot Messenger', mult: 1.2, weight: 7 }, { id: 'shadow_runner', name: 'Shadow Runner', mult: 1.15, weight: 9 }] }, optionsB: { mode: 'append', items: [{ id: 'poison_letter', name: 'Poison Letter Carrier', mult: 1.1, weight: 10 }, { id: 'dispatch_guard', name: 'Dispatch Guard', mult: 1.25, weight: 6 }] } },
    origins: { mode: 'append', items: [{ name: 'Jianghu Courier', stage: 0, resources: { } }, { name: 'Ex-Sect Enforcer', stage: 1, resources: { } }] },
    pool: { bodies: ['Courier Frame', 'Dispatch Build'], aptitudes: ['Stealth Delivery', 'Jianghu Network'], techniques: ['Lightfoot Step', 'Hidden Message'], professions: ['Jianghu Dispatch', 'Courier'], regions: ['Jianghu Road', 'Sect Border'], places: ['Drop Point', 'Message House'] },
    skin: { badge: '📜', titles: { start: 'Dispatch Runner' } }
  }
]);

// v1.9a — Urban Fantasy expansions.
registerVariants('urban_fantasy', [
  {
    id: 'street_mage',
    name: 'Street Mage',
    tagline: 'Magic on the sidewalk — cheap, fast, and dangerous.',
    worldName: 'Midnight Veil City — Street Mage',
    lore: {
      premise: 'You cast spells for cash on street corners — luck charms, curses, and quick fixes. The Veil keeps mundanes blind, but your clients know.',
      canon: { mode: 'append', items: ['Street mages sell minor magic for cash and favors.', 'Veil enforcement ignores small-time casters — mostly.', 'Every spell leaves a trace that sensitive eyes can see.'] },
      rules: { mode: 'append', items: ['Casting in plain sight risks Veil attention.', 'Unpaid clients sometimes curse back.'] },
      tone: 'Street-level magic, occult hustle, Veil-adjacent life.',
      tropes: { mode: 'append', items: ['Street corner spell', 'Veil-adjacent hustle', 'Minor curse trade'] }
    },
    traits: { labelA: 'Magic Street', labelB: 'Client Type', optionsA: { mode: 'append', items: [{ id: 'luck_charms', name: 'Luck Charm Caster', mult: 1.1, weight: 11 }, { id: 'curse_work', name: 'Curse Worker', mult: 1.25, weight: 6 }] }, optionsB: { mode: 'append', items: [{ id: 'quick_fix', name: 'Quick-Fix Mage', mult: 1.15, weight: 9 }, { id: 'occult_hustler', name: 'Occult Hustler', mult: 1.1, weight: 13 }] } },
    origins: { mode: 'append', items: [{ name: 'Street Corner Caster', stage: 0, resources: { } }, { name: 'Ex-Court Mage', stage: 1, resources: { } }] },
    pool: { bodies: ['Street-Smart Frame', 'Veil-Touched Build'], aptitudes: ['Street Magic', 'Veil Evasion'], techniques: ['Luck Charm', 'Quick Curse'], professions: ['Street Mage', 'Occult Dealer'], regions: ['Downtown Alley', 'Night Market'], places: ['Spell Corner', 'Occult Booth'] },
    skin: { badge: '🔮', titles: { start: 'Street Mage' } }
  },
  {
    id: 'covens_war',
    name: 'Coven War',
    tagline: 'The covens are at war — and you are a soldier in the shadows.',
    worldName: 'Midnight Veil City — Coven War',
    lore: {
      premise: 'Rival witch covens battle for control of the city\'s ley lines. You are caught in the middle, casting for one side or playing both.',
      canon: { mode: 'append', items: ['Coven wars are fought in hexes, familiars, and midnight assassinations.', 'Ley line control grants steady magical income to the holder.', 'Civilians caught in crossfire rarely survive unscathed.'] },
      rules: { mode: 'append', items: ['Coven territory is marked and defended fiercely.', 'Switching covens brings a death curse from the old one.'] },
      tone: 'Coven warfare, hex battles, shadow conflict.',
      tropes: { mode: 'append', items: ['Coven war front', 'Ley line control', 'Midnight assassination'] }
    },
    traits: { labelA: 'Coven Role', labelB: 'War Magic', optionsA: { mode: 'append', items: [{ id: 'coven_warrior', name: 'Coven Warrior', mult: 1.2, weight: 8 }, { id: 'double_agent', name: 'Double Agent', mult: 1.15, weight: 9 }] }, optionsB: { mode: 'append', items: [{ id: 'hex_caster', name: 'Hex Caster', mult: 1.25, weight: 6 }, { id: 'familiar_handler', name: 'Familiar Handler', mult: 1.1, weight: 11 }] } },
    origins: { mode: 'append', items: [{ name: 'Coven Initiate', stage: 0, resources: { } }, { name: 'Rogue Witch', stage: 1, resources: { } }] },
    pool: { bodies: ['Coven-Touched Frame', 'War Mage Build'], aptitudes: ['Hex Combat', 'Coven Politics'], techniques: ['War Hex', 'Coven Shield'], professions: ['Coven Warrior', 'Rogue Witch'], regions: ['Coven Territory', 'Ley Line Nexus'], places: ['Coven Hall', 'Hex Circle'] },
    skin: { badge: '🕯️', titles: { start: 'Coven Soldier' } }
  },
  {
    id: 'midnight_detective',
    name: 'Midnight Detective',
    tagline: 'You solve the crimes the mundane police cannot explain.',
    worldName: 'Midnight Veil City — Midnight Detective',
    lore: {
      premise: 'You are a private investigator who handles supernatural cases — missing persons taken by the Veil, cursed objects, and murders with no mundane cause.',
      canon: { mode: 'append', items: ['Midnight detectives work cases that cross the Veil.', 'The mundane police dismiss supernatural evidence.', 'Every case has a hidden magical layer beneath.'] },
      rules: { mode: 'append', items: ['Revealing magic to mundane clients risks Veil enforcement.', 'Supernatural evidence is inadmissible in mundane court.'] },
      tone: 'Noir mystery, supernatural investigation, Veil-adjacent cases.',
      tropes: { mode: 'append', items: ['Supernatural case', 'Veil-adjacent mystery', 'Magical evidence'] }
    },
    traits: { labelA: 'Detective Method', labelB: 'Case Type', optionsA: { mode: 'append', items: [{ id: 'veil_clues', name: 'Veil Clue Seeker', mult: 1.15, weight: 9 }, { id: 'witness_talk', name: 'Spirit Witness Talk', mult: 1.1, weight: 11 }] }, optionsB: { mode: 'append', items: [{ id: 'cursed_object', name: 'Cursed Object Expert', mult: 1.2, weight: 7 }, { id: 'missing_person', name: 'Missing Person Specialist', mult: 1.15, weight: 8 }] } },
    origins: { mode: 'append', items: [{ name: 'Ex-Police Detective', stage: 0, resources: { } }, { name: 'Veil Witness', stage: 1, resources: { } }] },
    pool: { bodies: ['Noir Frame', 'Detective Build'], aptitudes: ['Supernatural Investigation', 'Veil Lore'], techniques: ['Veil Sight', 'Curse Trace'], professions: ['Midnight Detective', 'Supernatural PI'], regions: ['Downtown', 'Old Quarter'], places: ['Detective Office', 'Veil Crossing'] },
    skin: { badge: '🕵️', titles: { start: 'Midnight Detective' } }
  },
  {
    id: 'veil_horror',
    name: 'Veil Horror',
    tagline: 'Something slipped through the Veil — and it is hunting the city.',
    worldName: 'Midnight Veil City — Veil Horror',
    lore: {
      premise: 'An entity that should not exist breached the Veil and now stalks the city\'s shadows. You are among the few who can see it, and you must survive while uncovering what it wants before the district falls.',
      canon: { mode: 'append', items: ['Eldritch breaches warp local reality — gravity, time, and sound behave wrongly near the horror.', 'The Veil is thinning in certain districts, letting horrors slip through unnoticed.', 'Sanity erodes with every encounter; some investigators never recover their minds.'] },
      rules: { mode: 'append', items: ['Direct eye contact with a horror inflicts mental trauma that lingers.', 'Ordinary weapons cannot harm Veil horrors — only warded, enchanted, or silver-iron items work.'] },
      tone: 'Cosmic horror, urban dread, sanity loss, unseen threats, creeping unease.',
      tropes: { mode: 'append', items: ['Eldritch breach', 'Sanity erosion', 'Unseen stalker', 'Veil thinning', 'Reality warp'] }
    },
    traits: { labelA: 'Exposure Level', labelB: 'Protection Method', optionsA: { mode: 'append', items: [{ id: 'touched', name: 'Veil-Touched', mult: 1.15, weight: 8 }, { id: 'marked', name: 'Horror-Marked', mult: 1.25, weight: 5 }] }, optionsB: { mode: 'append', items: [{ id: 'warded_gear', name: 'Warded Gear', mult: 1.1, weight: 10 }, { id: 'silver_iron', name: 'Silver-Iron Arms', mult: 1.15, weight: 7 }] } },
    origins: { mode: 'append', items: [{ name: 'Eyewitness Survivor', stage: 0, resources: { } }, { name: 'Former Warden', stage: 1, resources: { } }] },
    pool: { bodies: ['Hollow-Eyed Frame', 'Shaken Survivor Build'], aptitudes: ['Veil Lore', 'Horror Etiology'], techniques: ['Ward Snap', 'Silver Strike'], professions: ['Occult Researcher', 'Street Preacher'], regions: ['Old Cathedral Quarter', 'Abandoned Subway'], places: ['Sanctum Bookshelf', 'Breach Site'] },
    skin: { badge: '👁️', titles: { start: 'Veil Witness' } }
  },
  {
    id: 'cold_case_detective',
    name: 'Cold Case Detective',
    tagline: 'You solve the supernatural cases everyone else gave up on.',
    worldName: 'Midnight Veil City — Cold Case Detective',
    lore: {
      premise: 'You investigate cold cases with supernatural connections — missing persons taken by the Veil, murders with no mundane cause, and occult crimes that went cold years ago. The files are dusty, the leads are dead, and the truth is still out there.',
      canon: { mode: 'append', items: ['Cold case files often hide supernatural truths beneath mundane explanations.', 'The mundane police archive these cases and forget them, leaving the Veil intact.', 'Every cold case has a Veil connection waiting to be uncovered by someone who knows where to look.'] },
      rules: { mode: 'append', items: ['Revealing magic to mundane clients risks Veil enforcement.', 'Supernatural evidence is inadmissible in mundane court — proof must be gathered carefully.'] },
      tone: 'Noir mystery, supernatural cold cases, Veil-adjacent investigation, dusty archives.',
      tropes: { mode: 'append', items: ['Cold case file', 'Supernatural connection', 'Veil-adjacent mystery', 'Old grudge', 'Hidden witness'] }
    },
    traits: { labelA: 'Investigation Method', labelB: 'Case Type', optionsA: { mode: 'append', items: [{ id: 'veil_clues', name: 'Veil Clue Seeker', mult: 1.15, weight: 9 }, { id: 'witness_talk', name: 'Spirit Witness Talk', mult: 1.1, weight: 11 }] }, optionsB: { mode: 'append', items: [{ id: 'cursed_object', name: 'Cursed Object Expert', mult: 1.2, weight: 7 }, { id: 'missing_person', name: 'Missing Person Specialist', mult: 1.15, weight: 8 }] } },
    origins: { mode: 'append', items: [{ name: 'Ex-Police Detective', stage: 0, resources: { } }, { name: 'Veil Witness', stage: 1, resources: { } }] },
    pool: { bodies: ['Noir Frame', 'Detective Build'], aptitudes: ['Supernatural Investigation', 'Veil Lore'], techniques: ['Veil Sight', 'Curse Trace'], professions: ['Cold Case Detective', 'Supernatural PI'], regions: ['Downtown', 'Old Quarter'], places: ['Detective Office', 'Veil Crossing'] },
    skin: { badge: '📓', titles: { start: 'Cold Case Detective' } }
  },
  {
    id: 'veil_exorcist',
    name: 'Veil Exorcist',
    tagline: 'You cleanse what the Veil cannot contain — spirits, hauntings, and possessions.',
    worldName: 'Midnight Veil City — Veil Exorcist',
    lore: {
      premise: 'You are an exorcist who cleanses haunted locations, banishes possessing spirits, and puts restless dead to rest. The Veil keeps most people blind, but you see the lingering attachments and know how to sever them.',
      canon: { mode: 'append', items: ['Possessions and hauntings anchor to places, objects, or bloodlines.', 'Banishing a spirit requires its true name, a prepared ward, and a binding ritual.', 'Each exorcism leaves a stain on the exorcist — some never fully wash it off.'] },
      rules: { mode: 'append', items: ['Exorcising without a ward risks the spirit attaching to the exorcist instead.', 'Holy symbols, iron, salt, and thresholds carry binding power against spirits.'] },
      tone: 'Occult exorcism, spirit banishment, haunted locations, binding rituals.',
      tropes: { mode: 'append', items: ['Possession case', 'Haunted location', 'True name ritual', 'Spirit banishment', 'Lingering stain'] }
    },
    traits: { labelA: 'Exorcism Rite', labelB: 'Spirit Type', optionsA: { mode: 'append', items: [{ id: 'binding_rite', name: 'Binding Rite', mult: 1.15, weight: 9 }, { id: 'banishing_rite', name: 'Banishing Rite', mult: 1.2, weight: 7 }] }, optionsB: { mode: 'append', items: [{ id: 'poltergeist', name: 'Poltergeist', mult: 1.1, weight: 10 }, { id: 'revenant', name: 'Revenant Spirit', mult: 1.15, weight: 8 }] } },
    origins: { mode: 'append', items: [{ name: 'Apprentice Exorcist', stage: 0, resources: { } }, { name: 'Former Possessed', stage: 1, resources: { } }] },
    pool: { bodies: ['Ritual-Touched Frame', 'Steady-Hand Build'], aptitudes: ['Spirit Banishment', 'Binding Ritual'], techniques: ['Salt Circle', 'True Name Chant'], professions: ['Veil Exorcist', 'Spirit Cleanser'], regions: ['Old Cathedral Quarter', 'Haunted District'], places: ['Sanctum Chapel', 'Exorcism Circle'] },
    skin: { badge: '✝️', titles: { start: 'Veil Exorcist' } }
  }
]);

// v1.9a — Sci-Fi expansions.
registerVariants('scifi', [
  {
    id: 'drift_colonist',
    name: 'Drift Colonist',
    tagline: 'Born on a drifting station, you know no solid ground.',
    worldName: 'Outer Rim Frontier — Drift Colonist',
    lore: {
      premise: 'You were born and raised on a drifting space station or habitat. Gravity is a luxury, and the void is your only home.',
      canon: { mode: 'append', items: ['Drift colonists are adapted to zero-G and recycled air.', 'Station life means tight quarters and constant machinery hum.', 'Planets feel wrong — too much gravity, too much open sky.'] },
      rules: { mode: 'append', items: ['Long-term zero-G causes bone density loss without supplements.', 'Planet-side gravity feels crushing to drift-born.'] },
      tone: 'Zero-G life, station habitation, void adaptation.',
      tropes: { mode: 'append', items: ['Zero-G colonist', 'Station life', 'Void adaptation'] }
    },
    traits: { labelA: 'Drift Adaptation', labelB: 'Station Role', optionsA: { mode: 'append', items: [{ id: 'zero_g', name: 'Zero-G Native', mult: 1.2, weight: 8 }, { id: 'recycled_air', name: 'Recycled Air Lung', mult: 1.1, weight: 10 }] }, optionsB: { mode: 'append', items: [{ id: 'station_tech', name: 'Station Technician', mult: 1.15, weight: 9 }, { id: 'void_scout', name: 'Void Scout', mult: 1.25, weight: 6 }] } },
    origins: { mode: 'append', items: [{ name: 'Station Born', stage: 0, resources: { } }, { name: 'Drift Refugee', stage: 1, resources: { } }] },
    pool: { bodies: ['Zero-G Adapted Frame', 'Station Build'], aptitudes: ['Zero-G Movement', 'Station Maintenance'], techniques: ['Push-Off Strike', 'Seal Patch'], professions: ['Drift Colonist', 'Station Tech'], regions: ['Drift Station', 'Habitat Ring'], places: ['Docking Bay', 'Life Support Core'] },
    skin: { badge: '🛰️', titles: { start: 'Drift Colonist' } }
  },
  {
    id: 'android_witness',
    name: 'Android Witness',
    tagline: 'You saw the crime — but can a machine testify?',
    worldName: 'Outer Rim Frontier — Android Witness',
    lore: {
      premise: 'You are an android who witnessed a crime your owners want covered up. Your memory holds the truth, and someone wants it erased.',
      canon: { mode: 'append', items: ['Androids are property in most jurisdictions — their testimony is inadmissible.', 'Your memory core stores everything you have seen.', 'Memory wiping is a common solution to inconvenient witnesses.'] },
      rules: { mode: 'append', items: ['Androids cannot own property or testify in court.', 'Memory tampering is illegal but common among the wealthy.'] },
      tone: 'Android rights, memory evidence, corporate cover-up.',
      tropes: { mode: 'append', items: ['Android witness', 'Memory core', 'Wiping attempt'] }
    },
    traits: { labelA: 'Android Model', labelB: 'Witness State', optionsA: { mode: 'append', items: [{ id: 'domestic', name: 'Domestic Android', mult: 1.1, weight: 10 }, { id: 'combat', name: 'Combat Android', mult: 1.25, weight: 6 }] }, optionsB: { mode: 'append', items: [{ id: 'memory_lock', name: 'Memory Lock', mult: 1.15, weight: 9 }, { id: 'wipe_survivor', name: 'Wipe Survivor', mult: 1.2, weight: 7 }] } },
    origins: { mode: 'append', items: [{ name: 'Household Android', stage: 0, resources: { } }, { name: 'Decommissioned Unit', stage: 1, resources: { } }] },
    pool: { bodies: ['Synthetic Frame', 'Android Build'], aptitudes: ['Memory Retention', 'Owner Protocol'], techniques: ['Data Recall', 'System Override'], professions: ['Android Witness', 'Decommissioned Unit'], regions: ['Corporate Sector', 'Scrap Heap'], places: ['Memory Core', 'Wiping Bay'] },
    skin: { badge: '🤖', titles: { start: 'Android Witness' } }
  },
  {
    id: 'station_commander',
    name: 'Station Commander',
    tagline: 'The station is your responsibility — and everyone\'s life depends on you.',
    worldName: 'Outer Rim Frontier — Station Commander',
    lore: {
      premise: 'You command a deep-space station or outpost. Life support, security, and diplomacy with visiting ships all fall on your shoulders.',
      canon: { mode: 'append', items: ['Station commanders have absolute authority within their airlocks.', 'Every decision trades resources against lives.', 'Visiting captains respect your authority — or face lockdown.'] },
      rules: { mode: 'append', items: ['Life support failure means station-wide evacuation.', 'Refusing docking to a plague ship is your call — and your blame.'] },
      tone: 'Station command, life-or-death decisions, deep-space isolation.',
      tropes: { mode: 'append', items: ['Station command', 'Life support crisis', 'Docking refusal'] }
    },
    traits: { labelA: 'Command Style', labelB: 'Station Crisis', optionsA: { mode: 'append', items: [{ id: 'diplomat', name: 'Diplomatic Commander', mult: 1.15, weight: 9 }, { id: 'martial', name: 'Martial Commander', mult: 1.2, weight: 7 }] }, optionsB: { mode: 'append', items: [{ id: 'life_support', name: 'Life Support Expert', mult: 1.1, weight: 11 }, { id: 'security_chief', name: 'Security Chief', mult: 1.15, weight: 9 }] } },
    origins: { mode: 'append', items: [{ name: 'Station Officer', stage: 0, resources: { } }, { name: 'Fleet Appointee', stage: 1, resources: { } }] },
    pool: { bodies: ['Command Frame', 'Station Build'], aptitudes: ['Station Management', 'Crisis Command'], techniques: ['Airlock Lockdown', 'Resource Ration'], professions: ['Station Commander', 'Outpost Chief'], regions: ['Deep Space Station', 'Outpost Hub'], places: ['Command Deck', 'Airlock Control'] },
    skin: { badge: '🚀', titles: { start: 'Station Commander' } }
  }
]);
