# Phase H3.2 — Dependency and Compatibility Resolution

H3.2 adds deterministic dependency planning and a separate world/gameplay compatibility assessment layer. It does not migrate built-in content or change campaign state.

## Runtime modules

- `engine/package-diagnostics.js`: normalized diagnostics with stable severity ordering, package/reference fields, source, remediation, override metadata and summaries.
- `engine/package-dependency-resolver.js`: validates dependency declarations, checks SemVer constraints, distinguishes available catalog packages from installed package records, produces install/upgrade plans, and computes dependency-first topological order.
- `engine/package-compatibility-resolver.js`: assesses foundation, variant, capability and exclusion rules independently from technical package loadability.

## Dependency behavior

- Required missing, invalid, duplicate, unselected, mismatched and cyclic dependencies are errors.
- Optional missing or mismatched dependencies are warnings; available-but-unselected optional dependencies are informational.
- All selected dependents must accept the same available package version. A single candidate that cannot satisfy all declared ranges produces a mismatch rather than an arbitrary choice.
- When `installedPackages` is supplied, the resolver distinguishes already installed versions from catalog candidates and returns a deterministic `installPlan` for selected packages and needed dependencies.
- The dependency order is deterministic: dependencies precede dependents, with lexical tie-breaking among equally ready packages.

## Compatibility behavior

- `foundations` is an allow-list when non-empty. A foundation mismatch is unavailable.
- `variants` is a preferred/allowed variant list when non-empty. No selected match produces Add with Caution rather than a hard block.
- `capabilities` lists required world capabilities. Missing capabilities are unavailable.
- `exclusions` lists explicit incompatible foundation, variant or capability IDs and produces unavailable status.
- `notes` produce Add with Caution.
- `technicallyLoadable` is reported separately from `worldCompatible`.
- Compatibility overrides require both `allowOverrides: true` and a package-specific `overrides[packageId] = true`; an override remains visible as Add with Caution.

## Build integration and migration boundary

`build.mjs` validates dependency graph integrity for catalog packages and sanity-checks context-free compatibility assessments. The catalog and lockfile remain empty until H5 completes audited migration. No legacy content, presentation data, runtime registries or campaign data was modified.

## Verification

See `reports/PHASE-H3.2-TEST-SUMMARY.txt` and `reports/PHASE-H3.2-DEPENDENCY-RESOLUTION-REPORT.md` for the exact results. Interactive browser and Android testing are not claimed.
