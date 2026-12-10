# Phase H5.2 — Field-Level Semantic Migration

## Purpose

Convert the immutable H5.1 source snapshots into reusable, category-oriented JSON libraries while preserving original payloads and traceability. This phase does not yet register packages in the runtime catalog or replace legacy runtime authority.

## Generated libraries

- Foundations and legacy preset bundles
- Variant contribution records
- Keyed lore premise records
- Individual canon and world-rule entries
- Narrative conventions (tone, tropes and narration directives)
- Character traits and creation options
- Origins
- Ability/technique pools
- Profession, region and location pools
- Attributes and resources
- Progression frameworks and faction ranks
- World modifiers and story premises
- Narrative profiles, special advantages and cheat presets
- Presentation themes, genre UI profiles and per-variant skin contributions
- Explicit source-preservation records for fields not yet normalized into a canonical schema

Each generated record carries source ID, source category, source file, snapshot path, source path and SHA-256 of the complete source payload. When the same progression definition occurs in both a legacy preset and the dedicated progression collection, it is emitted once and both source origins are retained under `provenance.alternateSources`.

## Field ledger

`libraries/migration/H5.2-FIELD-DESTINATION-MAP.json` maps every H5.1 field path exactly once to an existing destination record. `H5.2-MIGRATION-SUMMARY.json` records the resulting collection counts and mapping totals. `H5.2-SEMANTIC-LIBRARY-MANIFEST.json` records SHA-256 and byte size for every generated record.

- 396 immutable source snapshots
- 21,517 field paths mapped
- 9,232 field paths mapped to semantic records
- 12,285 field paths mapped to explicit source-preservation records
- 3,561 generated semantic/preservation records

## Interpretation boundaries

- The 88 variant records remain available intact, while their nested lore, rules, traits, origins, pools and skin are also exposed as separate reusable contributions.
- Body and aptitude pool strings are retained as character-creation options; they are not silently promoted into a species/lineage ontology.
- Profession, region and place pool entries remain source-labelled values pending richer profession, geography and location schemas.
- Legacy calendar objects are retained in source-preservation records; no new calendar semantics are inferred.
- Original source snapshots are never rewritten or deleted.
- No package catalog or lockfile entries are created in H5.2. Package descriptors, registry registration, dependency references and composition are subsequent migration/integration work.

## Reproduction

From the project root:

```bash
node scripts/migrate-legacy-h5.2.mjs
node tests/phase-h5.2/semantic-migration-check.mjs
```
