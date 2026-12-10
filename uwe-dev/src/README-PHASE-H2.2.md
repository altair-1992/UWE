# Phase H2.2 — Presentation Schemas and Inheritance

H2.2 defines the category schemas and explicit inheritance contract for presentation packages. It preserves the source-library approach: each theme, icon set, emblem set, badge set, terminology package, navigation package and display package can be maintained independently as JSON.

See `schemas/presentation/README.md` and `schemas/presentation/schema-index.json`.

Validation:

```bash
python tests/phase-h2.2/presentation-schema-check.py
node tests/phase-h2.2/presentation-schema-runtime-check.mjs
```

No legacy presentation definitions have been migrated and no existing runtime rendering behavior has been changed.
