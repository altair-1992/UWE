# Phase H2.3 — Presentation Registry

H2.3.1 implements the presentation package registry, category-schema routing, manifest-driven JSON loading, aliases, atomic batch registration, dependencies and asset-reference diagnostics.

H2.3.2 implements deterministic six-layer presentation composition, the five declared merge operations, same-layer collision diagnostics, source provenance, and gameplay-path protection.

H2.3.3 adds a read-only adapter for the existing Beta 2 CSS themes, genre UI dictionary, navigation labels/tabs, status labels/tabs, variant badge glyphs, genre emblems, genre-specific accent selectors and narrative text styles.

The source-of-truth themes remain separate JSON files. The build script generates `data/presentation-builtins.js` from those files and the presentation schemas so the standalone HTML can load them without a filesystem dependency.

No existing CSS theme application, UI rendering, gameplay rules or campaign state behavior was replaced. H5 remains responsible for audited field-level migration.

## Validation commands

```bash
node tests/phase-h2.3/presentation-registry-check.mjs
node tests/phase-h2.3/presentation-composition-check.mjs
node tests/phase-h2.3/legacy-presentation-bridge-check.mjs
node tests/phase-h2.3/presentation-manifest-load-check.mjs
node tests/phase-h2.3/legacy-source-integration-check.mjs
node build.mjs
```
