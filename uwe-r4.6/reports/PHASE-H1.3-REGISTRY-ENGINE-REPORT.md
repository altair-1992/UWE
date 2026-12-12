# Phase H1.3 — Registry Interfaces and Validation

## Status
**H1.3.1, H1.3.2 and H1.3.3 completed at source and automated-test level.** The registry engine is implemented and included in the standalone build. The legacy bridge is read-only and is not a substitute for the field-level H5 migration.

## H1.3.1 — Registry engine
Implemented `engine/library-registry.js` with:

- Package registration and retrieval.
- Duplicate canonical-ID rejection.
- Namespaced legacy alias resolution.
- Atomic preflight for duplicate aliases (failed registration does not leave a partial package).
- Defensive copies on registration and retrieval.
- Registry grouping, listing, text/tag/type/status search.
- Manifest-declared file loading through an injected reader.
- Category-schema routing through `schemas/schema-index.json`.
- Structured registry errors and diagnostics.

The manifest now has explicit `files` arrays for each content and presentation library group. They are empty at this stage because the canonical JSON libraries are intentionally not populated until audited migration work.

## H1.3.2 — Validation and diagnostics
Implemented:

- Package-envelope and category-schema validation.
- Required-field, type, enum/const, pattern, length, numeric-bound, array uniqueness/length, object-property and composed-schema checks for the JSON Schema keywords used by the current UWE schema set.
- Missing required dependency diagnostics.
- Circular dependency detection.
- Explicit cross-library reference validation using the H1.2 reference contract.
- Foundation compatibility and explicit exclusion diagnostics.
- Combined audit report.

**Validator scope:** the in-app validator implements the keywords used by the checked-in UWE schemas; it is not claimed to be a complete JSON Schema Draft 2020-12 implementation. The independent schema conformance suite uses Python `jsonschema` Draft 2020-12.

## H1.3.3 — Legacy registry integration
Added `engine/legacy-library-adapter.js` and included a read-only bridge during app initialization.

- Preserves raw legacy payloads instead of destructively translating fields.
- Adds source category, source file, original ID and `legacy-preserved` status.
- Uses namespaced aliases to avoid collisions between unrelated legacy categories.
- Deduplicates variants by stable variant ID while retaining all legacy owner relationships.
- Keeps the original Beta 2 registries authoritative.
- Explicitly reports `migrationComplete: false`.

The adapter is tested with representative synthetic collections. Automated source tests confirm the bridge wiring is included in the built HTML, but a full interactive browser run did not complete in this environment; no Android testing is claimed.

## Files added or updated

- `engine/library-registry.js`
- `engine/legacy-library-adapter.js`
- `schemas/content-package.schema.json` (cross-reference collection contract; composed-schema strictness correction)
- `schemas/categories/*.schema.json` (composed-schema `unevaluatedProperties` handling)
- `manifest/library-index.json` (explicit file lists)
- `main.js` (registry and read-only adapter integration)
- `build.mjs` (H1.3 artifact name)
- `tests/phase-h1.3/registry-engine-check.mjs`
- Updated build-version assertions in the regression suite.

## Verification

- **42/42** test files passed across the complete `tests/**/*.mjs` suite.
- **107/107** JavaScript and MJS source files passed `node --check`.
- Assembled standalone module passed `node --check` (1.8 MB source module).
- **17** JSON schemas passed Draft 2020-12 structural validation.
- **13/13** category schemas passed positive and negative validation.
- Cross-reference schema and **22/22** registry-to-schema mappings verified.
- Standalone HTML build passed.
- Source ZIP integrity checked after packaging.

## Explicit limitations

- No canonical JSON content packages have been migrated yet.
- Manifest `files` arrays are currently empty by design.
- Presentation package loading and validation will be completed with H2.
- Full dependency version-range semantics are not implemented yet; dependency existence and cycles are checked.
- Compatibility checks currently enforce declared foundation allow-lists and explicit exclusions; capability negotiation and richer compatibility grading remain future work.
- Browser interaction and Android acceptance remain unverified.

## Next
H1 is now complete at architecture/interface level. Next roadmap work is **H2.1 — Presentation Asset Inventory**, not H3 package composition. Inventory existing icons, emblems, badges, themes, terminology, navigation labels, status indicators, progression displays, resource displays and archive presentation before designing H2 schemas and adapters.
