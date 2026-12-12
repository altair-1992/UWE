# Phase H5.3 — Presentation Package Migration

H5.3 extracts the complete Beta 2 presentation layer into independent schema-valid JSON packages. See `reports/PHASE-H5.3-PRESENTATION-MIGRATION-REPORT.md` for counts, limitations and QA evidence.

Run:

```bash
node scripts/migrate-presentation-h5.3.mjs
node tests/phase-h5.3/presentation-migration-check.mjs
python3 tests/phase-h5.3/presentation-jsonschema-check.py
```

The migration is repeatable and preserves immutable H5.1 source snapshots. It does not modify runtime authority or populate the package catalog. H5.4 handles descriptor/catalog registration and parity.
