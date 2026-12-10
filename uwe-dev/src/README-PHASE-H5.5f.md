# UWE v2.0 Beta 2 — H5.5f World and Narrative Content Adapters

## Scope

H5.5f adapts five existing semantic libraries into independent canonical package types:

- 58 story premises (`story-premise`)
- 178 locations (`world-location`)
- 178 regions (`world-region`)
- 425 narrative conventions (`narrative-convention`): 323 tropes, 88 tones and 14 narration directives

- 26 preset cheats (`cheat-preset`)

Total: **865 source records adapted into 865 packages**.

## Architecture decisions

- Story premises remain distinct from starting scenarios. Their compatible-world declarations, requirements, mechanics directives, conflicts, overrides, rule directives, creation fields, category metadata and parameters are preserved.
- Locations and regions remain separate reusable libraries. The source records contain only `name` and `sourceField`; no coordinates, parent-child geography, climate, ownership or travel rules are invented.
- Narrative conventions are explicitly `narrative-only`. They cannot mutate simulation outcomes, world rules, progression or character mechanics.
- Source wrappers and payload hashes are preserved in every package. Duplicate raw IDs are resolved using deterministic filename-derived canonical IDs and unique collection-scoped aliases. Raw alias groups remain in a separate index.
- Preset cheats remain separate from advantages, secret inheritance and unlimited freeform cheats. Their category, limits, stages and full details are retained.
- No standalone organization, faction, event or encounter records were found in `libraries/content`; none were synthesized from rank ladders, locations or variant contributions.

## New schemas

- `schemas/categories/story-premise.schema.json`
- `schemas/categories/world-location.schema.json`
- `schemas/categories/world-region.schema.json`
- `schemas/categories/narrative-convention.schema.json`
- `schemas/categories/cheat-preset.schema.json`

The schema index and registry mappings were updated accordingly.

## Reproduction

```bash
node scripts/build-h5.5f-world-narrative-adapters.mjs
node tests/phase-h5.5f/world-narrative-adapter-check.mjs
node build.mjs
node tests/smoke-check.mjs
```

The active runtime package catalog and lock remain empty. Packages are validated in an isolated registry only; this phase does not activate migrated content in campaigns.
