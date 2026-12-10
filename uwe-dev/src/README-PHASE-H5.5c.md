# UWE v2.0 Beta 2 — Phase H5.5c: Progression Adapters

## Scope and result

This phase adapts 14 legacy progression frameworks and 71 legacy faction-rank records.

- 14/14 progression framework packages adapted.
- 79 progression stage labels preserved in source order.
- 14/14 institutional rank ladders adapted.
- 71/71 faction-rank records preserved.
- 28 packages pass their actual category schemas.
- 18 foundation progression references are recorded but remain unresolved; no non-exact mapping is guessed.

## Semantic safeguards

- `advancementModel` is `custom` because the source does not declare a canonical model.
- Legacy `baseNeed` is preserved as an advancement-rule value with `preserved-uninterpreted` semantics. No XP formula is invented.
- Rank order follows the explicit legacy `factionRanks[index]` provenance path.
- Institutional ranks remain separate from character power progression tracks.
- Raw legacy aliases are kept in a separate alias index because the same preset ID identifies both a progression framework and a rank ladder.
- Full source records and hashes remain in package migration extensions.

## Important unresolved references

The 18 foundation progression references do not exactly match any of the 14 progression framework legacy IDs. They are recorded in `libraries/migration/h5.5c/FOUNDATION-PROGRESSION-REFERENCE-MAP.json` for later source review. Foundation package files were not changed in this tranche.

## Main files

- Generator: `scripts/build-h5.5c-progression-adapters.mjs`
- New schema: `schemas/categories/organization-rank-ladder.schema.json`
- Schema index: `schemas/schema-index.json`
- Progression packages: `libraries/packages/content-adapted/progression-frameworks/`
- Rank ladders: `libraries/packages/content-adapted/organization-rank-ladders/`
- Migration report: `libraries/migration/h5.5c/PROGRESSION-ADAPTER-REPORT.json`
- Foundation reference map: `libraries/migration/h5.5c/FOUNDATION-PROGRESSION-REFERENCE-MAP.json`
- Alias index: `libraries/migration/h5.5c/LEGACY-PROGRESSION-ALIASES.json`
- Test: `tests/phase-h5.5c/progression-adapter-check.mjs`
- Detailed report: `reports/PHASE-H5.5c-PROGRESSION-ADAPTER-REPORT.md`

## Runtime activation

The authoritative runtime package catalog and lock remain unchanged and empty. Package adaptation and schema validity do not imply activation. Foundation references and wider category dependencies must be reconciled before runtime integration.

## Build

```sh
node scripts/build-h5.5c-progression-adapters.mjs
node tests/phase-h5.5c/progression-adapter-check.mjs
node build.mjs
```
