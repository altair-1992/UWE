# Phase H5.5g — Final Content Reconciliation

This phase completes the H5.5 source inventory and reconciliation.

## Run

```bash
node scripts/build-h5.5g-final-reconciliation.mjs
node tests/phase-h5.5g/final-reconciliation-check.mjs
node tests/phase-h1.2/schema-validation.mjs
node build.mjs
node tests/smoke-check.mjs
```

## Output

- `libraries/migration/h5.5g/H5.5-FINAL-COVERAGE-REPORT.json`
- `reports/PHASE-H5.5g-FINAL-CONTENT-RECONCILIATION-REPORT.md`
- `reports/PHASE-H5.5g-TEST-SUMMARY.txt`
- `dist/UWE-v2.0-beta2-phase-H5.5g-final-reconciliation.html`

## What changed

- Added canonical `calendar-model` schema and 14 packages from explicit legacy calendar records.
- Added archival `legacy-preset-bundle` schema and 14 bridge packages, with H5.2 field-level destination maps.
- Namespaced all package legacy aliases by source collection and preserved raw aliases.
- Audited all 23 H5.2 content collections and all 3,434 source records.
- Added a final coverage report that records missing source categories, unresolved variant parents, unresolved progression references and the adjacent H5.3 presentation-manifest discrepancy.

## Important boundaries

- Legacy preset bundles are archival compatibility packages, not runtime foundations.
- Calendar packages preserve only explicit values; no timekeeping mechanics are inferred.
- 33 variants and 18 foundation progression references remain unresolved.
- No records were invented for missing species, lineages, skills, organizations, factions, events, encounters or starting scenarios.
- The H5.3 `emblems/legacy-emblems.json` discrepancy remains outside H5.5.
- Active runtime package catalog and lock remain empty.
