# H4 — Deterministic Composition

- Added a pure deterministic package composition engine.
- Enforced global → foundation → variant → modifier → campaign layer precedence.
- Added recursive object merging and stable-ID array merging.
- Added field-level provenance and collision diagnostics.
- Added explicit add, extend, replace, override, disable, remove, reset and conflict operations.
- Applied descriptor-level override declarations to matching contribution fields.
- Added report, reject and require-resolution conflict policies.
- Protected authoritative campaign/world/character/NPC state paths from package composition.
- Added focused composition tests and included the engine in the standalone application bundle.
- Updated the versioned build target and stale milestone assertions.
- Legacy package migration remains deferred to H5.
