# Phase H3.2 — Dependency and Compatibility Resolution

## Outcome

H3.2 establishes deterministic package dependency resolution, installation planning, world/gameplay compatibility assessment and a common diagnostic format. Dependency requirements and world compatibility remain separate concerns: a package can be technically loadable while being unsuitable for the selected world context.

## Implemented modules

- `engine/package-diagnostics.js` — normalized diagnostics with stable ordering, severity, package and related-package IDs, field path, source, remediation, override metadata and aggregate counts.
- `engine/package-dependency-resolver.js` — dependency declaration checks, required/optional handling, SemVer matching through the H3.1 version utility, selected-package checks, cycle detection, deterministic dependency-first topological order and installed-vs-catalog installation planning.
- `engine/package-compatibility-resolver.js` — foundation, variant, capability, exclusion and note-based compatibility classification, with technical loadability separated from world compatibility.
- `tests/phase-h3.2/package-resolution-check.mjs` — focused positive and negative test coverage.

## Dependency resolution rules

Required missing dependencies, malformed declarations, duplicate dependency declarations, invalid ranges, incompatible available versions, required-but-unselected dependencies and cycles are errors. Optional missing or mismatched dependencies are warnings; optional available-but-unselected dependencies are informational. When multiple dependents constrain the same package, every constraint is evaluated against one candidate version; no arbitrary multi-version choice is made.

The resolver can receive `installedPackages` separately from the available catalog. It reports already installed IDs and a deterministic install/upgrade plan. Installed versions satisfying a dependency range are retained; a newer installed package is not downgraded to an older catalog version. Topological ordering emits dependencies before dependents and uses lexical tie-breaking for deterministic output.

## Compatibility rules

- Non-empty `compatibility.foundations` is an allow-list; a mismatch is unavailable.
- Non-empty `compatibility.variants` is a variant affinity/allow-list; no selected match is Add with Caution, not a hard block.
- `compatibility.capabilities` lists required world capabilities; missing capabilities are unavailable.
- `compatibility.exclusions` contains explicit foundation, variant or capability IDs that cannot be combined with the package; a match is unavailable.
- Compatibility notes create Add with Caution diagnostics.
- Results include `technicallyLoadable` and `worldCompatible` independently.
- Overrides require explicit resolver permission and a package-specific override flag. Overridden incompatibilities remain Add with Caution.

## Build integration

The standalone bundle now includes the three resolver modules. `build.mjs` loads package descriptors, validates catalog dependency graphs and sanity-checks context-free compatibility results. Existing package catalog and lockfile remain empty, so no built-in package records are fabricated ahead of H5 migration. Build output is now `UWE-v2.0-beta2-phase-H3.2-dependency-resolution.html`.

## QA results

- Focused H3.2 assertions: 25 passed.
- Full JavaScript test suite: 51 MJS test files passed; 339 PASS lines recorded.
- Python test suite: 1 test file passed, including 30/30 presentation schema checks.
- JavaScript/MJS syntax checks: 127 files passed.
- JSON validation: 56 files parsed successfully.
- Standalone HTML build: passed.
- Assembled HTML: 2 inline script blocks; both passed Node syntax validation; no include markers remain.
- Source ZIP integrity: passed.
- Interactive browser, Android and live-provider tests: not performed.

## Scope boundary

H3.2 does not migrate legacy definitions, populate the package catalog, alter presentation composition, mutate campaign state or implement UI. H3.3 connects package content and presentation contributions. H5 remains responsible for audited migration of the 14 legacy presets, 88 variants, 102 modifiers and all retained content/presentation assets.
