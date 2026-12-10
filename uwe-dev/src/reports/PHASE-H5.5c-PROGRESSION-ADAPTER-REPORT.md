# Phase H5.5c — Progression Framework and Institutional Rank Adapters

## Outcome

H5.5c adds strict canonical adapters for all 14 legacy progression-framework records and all 71 legacy faction-rank records. Character power progression and institutional rank ladders remain separate categories.

| Source collection | Source records | Adapted packages | Semantic records |
|---|---:|---:|---:|
| Progression frameworks | 14 | 14 | 79 ordered stages |
| Faction ranks | 71 | 14 grouped ladders | 71 ordered ranks |
| **Total** | **85** | **28** | **150** |

All 28 generated packages pass their actual category schemas.

## Progression mapping

Each framework is represented as one `progression-framework` package with one primary track. Stage labels retain their exact legacy names and source order. Stage IDs are deterministic and namespaced by the legacy framework ID.

The legacy `baseNeed` numeric value is retained as an advancement rule with `interpretation: preserved-uninterpreted`. The source does not define the complete formula semantics, so the adapter does not infer an XP formula or assign a more specific advancement model. `advancementModel` is `custom` as a migration classification.

## Institutional rank mapping

The 71 faction-rank records are grouped into 14 independent `organization-rank-ladder` packages. Their order is derived from the source provenance path `factionRanks[index]`. Each rank retains its exact label, source record ID and SHA-256 hash; the package retains the complete original source records.

A new category schema was added at `schemas/categories/organization-rank-ladder.schema.json` and registered in `schemas/schema-index.json` as `organization-rank-ladder`. The `faction-ranks` registry mapping points to this new category.

Institutional ranks are deliberately not appended to character progression tracks. This avoids conflating sect, guild, faction or institutional standing with a character's power advancement.

## Foundation progression references

The H5.5b foundation records contain 18 progression references. None exactly matches one of the 14 progression framework legacy IDs. All 18 are therefore recorded as unresolved in `libraries/migration/h5.5c/FOUNDATION-PROGRESSION-REFERENCE-MAP.json` rather than guessed from thematic similarity.

This is a real remaining integration issue. The foundation package files were not mutated in this phase. A later reconciliation must determine whether these references point to additional progression tracks, composite tracks, or aliases that require explicit source-backed mapping.

## Identity and alias handling

The same legacy preset ID is used by both its progression framework and its faction-rank ladder. Since the registry's direct alias table allows only one target per alias, package-level aliases are namespaced (`progression-framework:<id>` and `organization-rank-ladder:<id>`). Raw legacy aliases and their multiple targets are preserved separately in `libraries/migration/h5.5c/LEGACY-PROGRESSION-ALIASES.json`.

## Validation and preservation

- 14/14 progression packages validated against `progression-framework.schema.json`.
- 14/14 rank-ladder packages validated against `organization-rank-ladder.schema.json`.
- 79/79 progression stages preserved.
- 71/71 institutional ranks preserved.
- Full source records and hashes verified for progression frameworks and rank ladders.
- Ordered stage/rank checks passed.
- Regression check confirms no institutional ranks were injected into character progression tracks.
- Foundation reference map contains 18 explicitly unresolved references.

## Runtime activation

The authoritative runtime package catalog and lock remain empty and unchanged. Schema-valid migrated packages are not automatically activated. Dependency reconciliation and broader category composition are still required.

## Reproduction

```sh
node scripts/build-h5.5c-progression-adapters.mjs
node tests/phase-h5.5c/progression-adapter-check.mjs
node build.mjs
```
