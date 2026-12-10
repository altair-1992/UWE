# Changelog — H3.2

- Added unified structured package diagnostics and deterministic sorting/summaries.
- Added dependency graph validation, SemVer range checks, duplicate/missing/optional dependency handling, cycle detection and deterministic topological ordering.
- Added installed-vs-catalog package awareness and deterministic installation/upgrade planning.
- Added foundation, variant, capability, exclusion and note-based compatibility classification.
- Added explicit opt-in compatibility overrides, with overridden packages remaining marked Add with Caution.
- Integrated dependency validation into the source build and included all resolver modules in the standalone application bundle.
- Updated current build target and regression assertions to identify H3.2.
- No built-in package migration or legacy content deletion; catalog and lockfile remain intentionally empty.
