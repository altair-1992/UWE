# UWE v2.0 Beta 2 — Phase H5.5b: Foundation and Variant Adapters

## Scope
Adapt the current foundation and variant content libraries using the existing canonical category schemas. Preserve all source records and avoid inventing world-model capabilities or parent relationships.

## Results
- Foundations: 12/12 adapted to the foundation schema.
- Variants: 55/88 adapted to the variant schema with an exact, unambiguous parent foundation.
- Variants retained preservation-only: 33/88.
- Strict schema validation: 67/67 packages passed.
- Parent dependency resolution: all 55 adapted variant dependencies resolve in the isolated registry.
- Deterministic composition: all 55 adapted variants composed with their parent foundation in both input orders with identical output.

## Conservative foundation mapping
The source foundation records contain identity, description, tags, progression IDs and status, but do not define explicit world-model classifications or capability lists. The adapter therefore uses `worldModel.model: "custom"` as a schema-required migration classification and leaves `capabilities` empty. These are explicitly documented as unclassified—not source-authored claims. Legacy progression IDs are retained as `defaultProgression` references and listed in `progressionReferencesPending`; they are not treated as resolved canonical progression packages yet. Complete source records and hashes remain in `extensions.migrationRecord` and package metadata.

## Variant parent resolution
Exact parent matches were found for 55 variants. The other 33 were not assigned fabricated parents:
- `medieval`: 12 variants; ambiguous because both High Fantasy and Low Fantasy carry the same legacy parent alias.
- `isekai`: 11 variants; no corresponding foundation package exists in the current foundation library.
- `shounen`: 6 variants; no corresponding foundation package exists in the current foundation library.
- `time_timelines`: 4 variants; no corresponding foundation package exists in the current foundation library.

The latter three are treated as unresolved legacy parent concepts, not silently promoted into foundations. The `medieval` alias is recorded as ambiguous and is not auto-selected.

## Variant contribution mapping
- `lore.premise`, `lore.tone`, and `lore.tropes` → `content.lore`.
- `lore.canon` → `content.canon`.
- `lore.rules` → `content.worldRules`.
- `traits` → `content.traits`.
- `origins` → `content.origins`.
- `pool` → `content.characterPools`.
- `tagline` and `worldName` → `content.scenarioContext`.
- `skin` → package presentation contributions.
- Legacy append/replace modes are mapped to explicit merge policies; unspecified modes default to `conflict`.

Every adapted package retains the full original record and source hashes. Foundation aliases include both canonical legacy IDs and payload IDs; aliases with multiple candidates remain explicitly ambiguous. Variant skin data is stored once in the package-level presentation contribution, separate from gameplay content. The 33 unresolved variants remain untouched in their source library and are individually listed in the migration report.

## Activation status
The active runtime package catalog and lock remain unchanged and empty. Schema validity and exact parent resolution are necessary but not sufficient for runtime activation; later category adapters, dependency audits, presentation reconciliation and full composition acceptance remain required.

## Reproduction
```sh
node scripts/build-h5.5b-foundation-variant-adapters.mjs
node tests/phase-h5.5/foundation-variant-adapter-validation-check.mjs
node build.mjs
node tests/smoke-check.mjs
```

Full suite:
```sh
find tests -type f -name '*.mjs' -print0 | sort -z | xargs -0 -n1 node
```
