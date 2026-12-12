# H5.5e — Character Definition and Resource Adapter Report

## Outcome

Adapted all 1,147 records present in seven audited semantic collections into canonical packages: 1,111 `character-definition` packages and 36 `resource-model` packages. Every package passed its category schema and registered in an isolated registry test.

## Source inventory and adaptation

| Collection | Source records | Adapted | Kind breakdown |
|---|---:|---:|---|
| attributes | 53 | 53 | attribute: 53 |
| abilities | 178 | 178 | ability: 178 |
| professions | 178 | 178 | profession: 178 |
| origins | 219 | 219 | origin: 219 |
| character-traits | 457 | 457 | aptitude: 178; body-template: 177; trait: 102 |
| advantages | 26 | 26 | advantage: 26 |
| resources | 36 | 36 | resource: 36 |
| **Total** | **1,147** | **1,147** | **1,111 character definitions; 36 resource models** |

The source payloads contain 3,092 top-level payload fields across the 1,147 records. Every source wrapper is preserved byte-semantically as parsed JSON in `extensions.migrationRecord`; source and payload SHA-256 hashes are recorded. Every payload field is also retained in `customFields.legacyPayload` for character definitions or `resourceModel.customFields.legacyPayload` for resource models.

## Schema changes

The character-definition schema was extended to admit five source-backed kinds that were not previously in its enum: `attribute`, `aptitude`, `trait`, `body-template` and `advantage`. Existing `species`, `lineage`, `skill`, `ability`, `profession`, `archetype`, `origin` and `background` kinds remain available. Registry mappings were added for `character-traits`, `advantages` and resource-model aliases.

## Mapping policy and limits

1. Attribute `base` values are retained as structured attribute entries.
2. Character-trait records use `sourceField=aptitudes` or `sourceField=bodies` to classify aptitude and body-template. The 102 remaining records with no `sourceField` are generic traits.
3. Ability and profession records have only `name` and `sourceField` in their semantic payloads. No missing effects, costs, requirements or mechanics are fabricated.
4. Origin `stage` and `resources` are preserved as legacy stage and starting-resource values without inventing progression semantics.
5. Numeric resource `start` values map to `storage.initialValue`; no caps, regeneration or consumption rules are inferred.
6. Advantages remain their own `advantage` definition kind and retain all structured detail.
7. No dependency on a foundation, progression framework, species, lineage or other package is inferred from names alone.

## Missing libraries

The audited `libraries/content` tree contains no records for `species`, `lineages` or standalone `skills`. These are reported as unavailable, not adapted from adjacent categories. The 177 body-template records are not treated as species or lineages; the 178 aptitude records are not treated as standalone skills.

## Runtime safety

The packages were registered only in an isolated test registry. The active package catalog and lock remain empty. No campaign state or active runtime registry was changed.

## Reproduction

- Generator: `scripts/build-h5.5e-character-resource-adapters.mjs`
- Test: `tests/phase-h5.5e/character-resource-adapter-check.mjs`
- Machine report: `libraries/migration/h5.5e/CHARACTER-RESOURCE-ADAPTER-REPORT.json`
- Alias index: `libraries/migration/h5.5e/CHARACTER-RESOURCE-ALIASES.json`
