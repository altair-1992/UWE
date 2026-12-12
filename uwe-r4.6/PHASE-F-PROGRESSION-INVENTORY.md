# UWE v2.0 Beta 2 — Phase F Progression Inventory

**Status:** Implemented in source; automated acceptance pending.  
**Source baseline:** `UWE-v2.0-beta2-phase-E-character-identity-source.zip`  
**Scope:** Progression architecture and source-backed extraction of legacy progression content.

## 1. Legacy source accounting

The source contains 14 base preset records (including the Custom Genre Forge/blank source) and 88 registered variants. The extracted progression inventory preserves the original definitions rather than inferring or renaming their mechanics.

| Legacy preset ID | Preset | Original progression | Stages | Base XP | Faction ranks | Origins |
|---|---|---|---:|---:|---:|---:|
| `blank` | Custom Genre Forge | Tier | 6 | 100 | 6 | 4 |
| `cultivation` | Nine Firmaments Ascent | Cultivation Realm | 7 | 120 | 7 | 4 |
| `wuxia` | Lanterns of River and Lake | Heroic Standing | 5 | 100 | 5 | 3 |
| `isekai` | Another Life in Aethelgard | Circle / Aura Tier | 6 | 100 | 5 | 4 |
| `medieval` | Thornmarch Kingdoms | Social & Martial Standing | 6 | 100 | 5 | 3 |
| `post_apocalyptic` | Ruinborn Wasteland | Wasteland Tier | 5 | 100 | 5 | 3 |
| `grimdark` | Gravefire Crusade | Bleak Rank | 4 | 115 | 4 | 2 |
| `urban_fantasy` | Midnight Veil City | Veil Initiation | 4 | 100 | 4 | 2 |
| `scifi` | Outer Rim Frontier | Clearance & Augmentation Tier | 5 | 110 | 5 | 3 |
| `system_gates` | Gate Raid Chronicles | Hunter Rank | 7 | 100 | 5 | 4 |
| `tower_trials` | Ascent of the Spire | Spire Tier | 6 | 110 | 5 | 3 |
| `seafaring` | Tideborn Seas | Sea Rank | 5 | 100 | 5 | 3 |
| `time_timelines` | Reverse Timeline | Timeline Mastery | 5 | 110 | 4 | 3 |
| `shounen` | Rising Star Academy | Rank | 8 | 100 | 6 | 3 |
| **Total** | **14 sources** | | **79 stages** | | **71 ranks** | **44 origins** |

The old global experience formula is retained as `round(baseNeed * 1.65 ^ currentStageIndex)`. The framework records the base requirement and growth rate explicitly. The original stage names, order and base requirements are copied into the new definitions.

## 2. Variant findings

- All 88 variants are listed in `UWE_LEGACY_VARIANT_PROGRESSION_AUDIT`.
- The inspected variant objects contain zero direct `progression` overrides and zero direct `factionRanks` overrides.
- The 88 variants contribute 178 `pool.techniques` entries (172 unique names; six repeated occurrences remain preserved with their source provenance).
- These technique pools are not progression ladders. They are preserved as a separate technique catalogue, suitable for secondary mastery tracks.
- This finding does **not** prove that variant lore, canon, traits, origins, rules or other pool fields have no indirect progression effects. Those require the broader Beta 2 content migration audit in Phase H.

## 3. New progression model

The engine now distinguishes:

1. **Framework** — the reusable definition of an advancement system.
2. **Track** — a framework instance attached to a character, skill or institution.
3. **Progression event** — an auditable record of practice, XP, advancement, rank or mastery activity.

Track types:

- `primary`: main character advancement.
- `secondary`: skill, technique or ability mastery.
- `social`: formal institutional rank or general reputation.

Supported framework advancement methods are `experience`, `practice`, `resource_cost`, `achievement`, `examination`, `trial`, `recognition`, `hybrid` and `manual`. Framework structure supports `linear`, `branching` and `open_ended` progression.

## 4. Legacy migration policy

- Every base preset primary ladder becomes a separate `legacy_<preset>_progression` framework.
- Every base preset faction-rank ladder becomes a separate `legacy_<preset>_institutional_ranks` social template.
- Rank templates are cloned per institution; two organizations must not share one live social track.
- The complete original 44 origin objects are preserved, not just their labels. Their starting stage continues to initialize the character's primary track.
- The 178 variant technique-pool entries are preserved separately with base preset, variant ID, field and original index provenance.
- Existing `char.stage`, `char.xp`, `getStage()`, `xpNeeded()`, `awardXP()` and `checkPromotion()` remain operational through a primary-track adapter.
- Existing technique mastery (`mastery` and `exp`) remains authoritative during Beta 2 and is mirrored into secondary progression tracks. No mastery reset or reinterpretation is performed.
- Beta 2 currently permits experience-based primary frameworks in the Creation Studio because the existing gameplay runtime still uses XP-based promotion. Other advancement methods remain registered and validated but are not presented as active primary runtime choices yet.

## 5. Phase F implementation files

- `data/progression-frameworks.js` — source-backed extracted definitions and variant audit.
- `engine/progression-system.js` — typed framework registry, track normalization, validation, event records, next-stage resolution, social-track management and legacy adapters.
- `engine/state.js` — campaign progression state normalization and save integration.
- `engine/mechanics.js` — XP promotion and technique mastery adapters.
- `engine/campaign-creation.js` — selected framework application, track initialization and campaign snapshot/narration integration.
- `main.js` and `styles.css` — primary, secondary and social framework selectors in the existing abilities stage.
- `tests/progression-system-check.mjs` — source inventory, framework, adapter and state tests.

## 6. Known limitations / not yet claimed

- Full practice/resource/examination/trial/recognition-based primary runtime resolution is deferred to the Beta 3 gameplay engine rebuild.
- Full custom progression framework authoring/import/export UI is not yet implemented.
- Secondary mastery is mirrored for techniques; a complete generalized skill mastery and advancement action system remains future work.
- Social tracks are modeled independently per institution, but full organization/faction simulation integration belongs to Beta 3.
- Variant indirect effects on progression must be audited alongside all other variant payloads in Phase H.
- Browser visual acceptance, physical Android acceptance and long-running gameplay acceptance remain outstanding.
