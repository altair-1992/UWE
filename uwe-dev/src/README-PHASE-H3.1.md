# Phase H3.1 — Package Metadata, Structure and Versioning

## Implemented

- `schemas/package-descriptor.schema.json`: canonical package descriptor contract with stable identity, package type, independent schema/content versions, provenance, dependencies, compatibility and declared files.
- `schemas/package-catalog.schema.json` and `manifest/package-catalog.json`: explicit catalog of package descriptors. It is intentionally empty until audited package extraction; H3.1 does not fabricate or prematurely migrate built-in packages.
- `schemas/package-lock.schema.json` and `manifest/package-lock.json`: reproducible lock snapshot contract. It is intentionally empty until package files are authored/migrated and hashes can be verified.
- `schemas/PACKAGE-VERSIONING.md`: SemVer policy, supported dependency range grammar, schema-version distinction and stable-ID rules.
- `libraries/PACKAGE-STRUCTURE.md`: folder/file organization, package file roles, path policy and reuse rules.
- `libraries/_templates/foundation-template/`: authoring-only package descriptor and example content/presentation files. Excluded from runtime package catalogs.
- `engine/package-format.js`: descriptor validation, SemVer parsing/comparison, supported range evaluation, safe package-relative path checks and lock-record generation.
- `data/package-format-builtins.js`: build-generated embedded package descriptor/catalog/lock schemas and empty catalog/lock snapshots.
- `manifest/library-index.json`: declares the package format, descriptor filename, catalog, lockfile, SemVer policy and SHA-256 policy.

## Key decisions

1. Package version and `schemaVersion` are independent.
2. Package IDs are stable lowercase identifiers; changing a name does not change its ID.
3. Package descriptors are the authority for package metadata and list each content/presentation/asset/documentation/schema file with a role.
4. Files are package-relative and cannot traverse outside the package root.
5. Package dependencies declare an explicit version range.
6. Source authoring may omit hashes; release lock snapshots require SHA-256 for required non-documentation files.
7. Foundations and variants are intended to be independently maintainable packages. Shared definitions are referenced, not copied.
8. The template is not a built-in package. No legacy content has been extracted or migrated in H3.1.

## Supported version range grammar

`*`, exact versions, `^x.y.z`, `~x.y.z`, and whitespace-separated comparator clauses (`>`, `>=`, `<`, `<=`, `=`). Prerelease handling follows SemVer precedence and does not admit prereleases into ordinary stable ranges by default.

## Validation

```bash
node tests/phase-h3.1/package-format-check.mjs
node build.mjs
```

The package catalog and lockfile are empty by design at this stage. H3.2 will resolve dependencies and compatibility; H3.3 will connect package content and presentation contributions. H5 will populate built-in package records only after field-level migration is audited.
