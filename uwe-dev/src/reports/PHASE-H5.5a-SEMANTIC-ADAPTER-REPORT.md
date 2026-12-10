# Phase H5.5a — Semantic Adapter Report

## Outcome
Implemented the first semantic-adapter tranche for text-bearing lore, canon and world-rule records. The adapters use existing category schemas and preserve source data losslessly.

## Inventory
| Collection | Source records | Adapted | Preservation-only |
|---|---:|---:|---:|
| lore | 102 | 102 | 0 |
| canon | 330 | 330 | 0 |
| world-rules | 262 | 262 | 0 |
| **Total** | **694** | **694** | **0** |

## Mapping rules
- Lore: `payload.text` or `payload.body` → `contributions.entry.body`; `title`/`name` → title; source scope/category and tags retained.
- Canon: `payload.text` or `payload.statement` → `contributions.entry.statement`; source scope/category retained. Authority is set to `provisional` as a conservative migration classification because source authority was not explicit.
- World rules: `payload.text` or `payload.statement` → `contributions.rule.statement`; domain is set to `custom` unless the source has a dedicated domain field (the current adapter deliberately does not infer a domain from prose).
- Every package includes `extensions.migrationRecord`, source hash, source payload hash and transformation metadata.
- IDs use the collection namespace to avoid cross-library collisions.

## Validation
- 694/694 packages pass the actual category schema using the UWE schema validator.
- Canonical IDs are unique within this tranche.
- SHA-256 hashes match the corresponding source library records.
- A deliberately invalid lore package with its required body removed is rejected.
- All 63 JavaScript/MJS test files passed.
- All 148 JavaScript/MJS syntax checks passed.
- All 17,564 JSON files parsed successfully (files only; directories with `.json` suffix excluded).
- Beta 2 smoke tests passed.
- Standalone HTML build passed: `dist/UWE-v2.0-beta2-phase-H5.5a-semantic-adapters.html`.
- Source ZIP integrity checked.

## Boundaries and outstanding work
This is not complete semantic coverage. Foundation, variant, narrative-profile, progression, character-definition, resource, organization, scenario, event/encounter and presentation packages still require dedicated mapping and validation. Some source fields are intentionally retained only in the migration record until their meaning and target schema are clear. No migrated package was added to the active runtime catalog. Browser and Android acceptance tests were not performed in this tranche.
