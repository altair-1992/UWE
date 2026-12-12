# UWE Phase H1.2 — Canonical Content Schemas

This milestone defines category-specific JSON Schema contracts for the modular content libraries. See `reports/PHASE-H1.2-CANONICAL-SCHEMAS-REPORT.md` for decisions, coverage and limitations.

Run validation:

```bash
node tests/phase-h1.2/schema-validation.mjs
```

Build standalone HTML:

```bash
node build.mjs
```

No legacy definitions have been migrated. H1.3 will implement registry interfaces, registration-time validation and cross-library reference diagnostics.
