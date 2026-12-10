# H5.5b — Foundation and Variant Adapter Report

## Summary
- 12 foundation records adapted.
- 55 of 88 variants adapted with exact parent resolution.
- 33 variants remain preservation-only pending parent resolution.
- 67 adapted packages pass the actual foundation or variant category schema.
- 55 parent dependencies resolve in an isolated registry.
- 55 deterministic composition checks pass with input order reversed.

## Unresolved parent groups
| Legacy parent | Variant count | Status | Handling |
|---|---:|---|---|
| medieval | 12 | Ambiguous | High Fantasy and Low Fantasy both carry this alias; no selection made |
| isekai | 11 | Unresolved | No matching foundation package in current foundation library |
| shounen | 6 | Unresolved | No matching foundation package in current foundation library |
| time_timelines | 4 | Unresolved | No matching foundation package in current foundation library |

## Foundation inventory and schema classifications
The source content library contains 12 foundation records. Other application tests identify 14 base presets; this adapter does not assume the inventories are interchangeable. The two-count discrepancy remains an explicit follow-up rather than a reason to fabricate packages.

The legacy foundation records do not contain explicit `worldModel.model` or `capabilities` values. The adapter uses `custom` as the required model classification and an empty capability array. Both are recorded as migration-safe placeholders/unclassified data, not as inferred source facts. Progression IDs are carried as `defaultProgression` references and listed as pending canonical resolution for the upcoming progression adapter tranche.

## Variant contribution mapping
- Lore premise, tone and tropes → `content.lore`.
- Canon append/replace entries → `content.canon`.
- World-rule append/replace entries → `content.worldRules`.
- Traits → `content.traits`.
- Origins → `content.origins`.
- Pools → `content.characterPools`.
- Tagline and world name → `content.scenarioContext`.
- Skin/badge/title metadata → package-level `presentation.skin`.

Legacy append/replace modes are translated to explicit merge-policy declarations. Unspecified merge behavior defaults to conflict. This phase verifies the declarations are preserved in schema-valid packages; full runtime application of every category's merge policy remains part of later registry integration.

## Identity and preservation
Foundation aliases include raw record IDs, payload IDs and legacy preset IDs. The `medieval` alias remains explicitly ambiguous with two candidate foundations. No arbitrary candidate is selected.

All adapted packages contain the complete original source record in `extensions.migrationRecord`, plus SHA-256 source and payload hashes. Unresolved variants remain untouched in their source library and are individually listed in `libraries/migration/h5.5b/FOUNDATION-VARIANT-ADAPTER-REPORT.json`.

## Runtime activation
No package was added to the active runtime catalog or lock. Schema validity and exact parent resolution are necessary but not sufficient for runtime activation. Remaining work includes progression reference resolution, unresolved parent reconciliation, adapters for other content categories, presentation reconciliation and full strict composition acceptance.

## QA
- 65 JavaScript/MJS test scripts passed.
- 151 JavaScript/MJS syntax checks passed.
- 17,633 JSON files parsed successfully.
- Beta 2 smoke checks passed.
- Standalone HTML build passed.
- Browser/Android hands-on testing not performed.
