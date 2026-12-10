# Phase H3.1 — Package Metadata, Structure and Versioning

## Outcome
H3.1 establishes a reusable, file-based package contract for UWE content and presentation libraries. Package descriptors are independent of the application release and declare package identity, type, schema version, package version, provenance, dependencies, compatibility and the files that belong to the package.

## Implemented files

- `schemas/package-descriptor.schema.json` — package descriptor schema.
- `schemas/package-catalog.schema.json` — package catalog schema.
- `schemas/package-lock.schema.json` — reproducible package lock schema.
- `schemas/PACKAGE-VERSIONING.md` — semantic-versioning and dependency-range policy.
- `schemas/schema-index.json` — package schema registrations.
- `manifest/package-catalog.json` — package catalog (empty until audited packages are populated).
- `manifest/package-lock.json` — lock snapshot (empty until package file hashes are available).
- `manifest/library-index.json` — package format, descriptor, catalog, lockfile and hash policy declarations.
- `libraries/PACKAGE-STRUCTURE.md` — recommended package folder and file-role conventions.
- `libraries/_templates/foundation-template/` — authoring-only descriptor plus example content and presentation files.
- `engine/package-format.js` — descriptor validation, SemVer parsing/comparison, supported range evaluation, path traversal protection and lock-record generation.
- `data/package-format-builtins.js` — generated embedded schemas/catalog/lock data.
- `tests/phase-h3.1/package-format-check.mjs` — focused positive/negative tests.

## Package model

A package is an independently versioned directory with a `package.json` descriptor and referenced files. File roles are `content`, `presentation`, `asset`, `documentation` and `schema`. Paths are package-relative, use forward slashes and cannot escape the package directory. Stable package IDs must not be reused for unrelated content.

Package `version` and `schemaVersion` are independent. Package versions use SemVer 2.0.0. The supported dependency range grammar is intentionally bounded to wildcard, exact, caret, tilde and whitespace-separated comparator clauses. Prerelease versions are not admitted by stable wildcard/caret/tilde ranges by default.

## Build integration

`build.mjs` now embeds package descriptor/catalog/lock schemas and current catalog/lock snapshots into the standalone HTML. It checks catalog and lock ID uniqueness, descriptor path containment/existence, descriptor validity, catalog identity/version agreement and lock-to-catalog consistency. Package catalogs are intentionally empty at H3.1; built-in package records will be added only after migration evidence is available.

## QA

- Focused H3.1 package-format assertions: 31 passed.
- Full existing project suite: 50 test files passed; 317 PASS/result lines recorded.
- JavaScript/MJS syntax checks: 122 files passed.
- JSON source files: 56 parsed successfully.
- Standalone HTML build: passed.
- Assembled HTML: 2 non-empty inline script blocks parsed successfully; zero include markers remain.
- Source ZIP integrity: passed.
- Interactive browser/Android testing: not performed.

## Migration boundary

No legacy definitions, presentation data or application runtime registries were migrated or removed in H3.1. The package catalog and lockfile remain empty intentionally. H3.2 handles dependency and compatibility resolution; H3.3 connects package content and presentation contributions; H5 performs audited legacy extraction and populates built-in package records.
