# Phase H5.2 — Field-Level Semantic Migration Report

## Status

H5.2 completed as a source-library migration. H5.1 snapshots remain immutable and the Beta 2 runtime continues to use its existing legacy registries. No package catalog entries or runtime registration were introduced in this subphase.

## Results

| Metric | Result |
|---|---:|
| H5.1 source snapshots | 396 |
| H5.1 field paths | 21,517 |
| Field paths with exactly one destination | 21,517 |
| Semantic field mappings | 9,232 |
| Explicit preservation mappings | 12,285 |
| Generated semantic/preservation records | 3,561 |

### Generated collection counts

| Collection | Records |
|---|---:|
| Foundations | 12 |
| Legacy preset bundles | 14 |
| Variants | 88 |
| Lore premise entries | 102 |
| Canon entries | 330 |
| World-rule entries | 262 |
| Narrative conventions | 425 |
| Character traits/options | 457 |
| Origins | 219 |
| Ability/technique pool entries | 178 |
| Profession pool entries | 178 |
| Region pool entries | 178 |
| Location pool entries | 178 |
| Attributes | 53 |
| Resources | 36 |
| Progression frameworks | 14 |
| Faction-rank entries | 71 |
| World modifiers | 102 |
| Story premises | 58 |
| Narrative profiles | 17 |
| Special advantages | 26 |
| Cheat presets | 26 |
| Presentation themes | 13 |
| Genre UI profiles | 26 |
| Variant presentation contributions | 88 |
| Explicit preservation records | 410 |

### Deduplication and provenance

Progression definitions were present in both the legacy preset payload and the dedicated progression collection. The migration emits one reusable progression record per legacy progression ID and retains the second source under `provenance.alternateSources`. Conflicting duplicate IDs with different payloads stop the migration rather than silently selecting one.

Every extracted record retains source identity and payload hash. A generated-library SHA-256 manifest covers all 3,561 destination records. The destination map resolves both primary and alternate source paths. Unmapped/insufficiently typed source fields remain explicitly attached to preservation records rather than being dropped or assigned speculative meaning.

## QA

- H5.1 source snapshot hashes: 396/396 match.
- Raw payload preservation: 396/396 exact JSON payload matches.
- Field mapping: 21,517/21,517 mapped exactly once.
- Destination existence: every mapping points to an existing JSON record.
- Duplicate field mappings: zero.
- Duplicate IDs within generated collections: zero.
- Required inventory counts: 12 foundations, 14 presets, 88 variants, 102 modifiers, 58 story premises, 14 progression frameworks, 17 narrative profiles, 26 advantages, 26 cheat templates, 26 genre UI profiles and 13 themes.
- Progression source reconciliation: 14/14 records retain both original source origins.
- Focused H5.2 test: 79,645 assertions passed.

## Scope limitations

H5.2 is not the final package migration. Runtime package descriptors, package catalog/lock population, schema-level validation of every semantic record, and integration with the content/presentation registries remain for H5.3 and later. Some legacy values are intentionally retained as generic pools or source-preservation records until a canonical schema can represent them without inventing semantics. No browser or Android testing is applicable to this data-only migration.

## Reproduction

```bash
node scripts/migrate-legacy-h5.2.mjs
node tests/phase-h5.2/semantic-migration-check.mjs
```
