# H5.5f — World, Narrative and Preset-Cheat Adapter Report

## Outcome

Adapted **865/865** records from five existing semantic collections into dedicated canonical package types. All packages passed their actual category schemas and registered in an isolated registry.

| Source collection | Records | Package type | Notes |
|---|---:|---|---|
| story-premises | 58 | story-premise | Preserved compatibility and composition directives |
| locations | 178 | world-location | Source contains name and sourceField only |
| regions | 178 | world-region | Source contains name and sourceField only |
| narrative-conventions | 425 | narrative-convention | 323 tropes, 88 tones, 14 narration directives |
| cheat-presets | 26 | cheat-preset | Preserved category, limits, stages and rich details |
| **Total** | **865** | | **2,646 source payload fields** |

## Semantic boundaries

1. Story premises are not starting scenarios. They remain creation/world-composition inputs. Their compatible-world declarations, requirements, added mechanics, tags, categories, conflicts, overrides, rule directives, creation fields, compatibility modes and parameters are retained. The complete source payload is also preserved.
2. Locations and regions remain distinct reusable libraries. The source records contain only `name` and `sourceField`. The adapter does not invent coordinates, parent regions, climate, ownership, traversal or spatial mechanics.
3. Narrative conventions are marked `narrative-only`. The 323 trope values, 88 tone descriptions and 14 narration directives do not alter simulation, progression, world rules or character mechanics.
4. Preset cheats remain separate from character advantages, Secret Inheritance and Unlimited Freeform Cheat. Category, limits, stages and detailed overview/capabilities/activation/progression/resources/risks/hooks are preserved.
5. Canonical IDs derive from deterministic source filenames because some raw IDs repeat within a collection. Registry aliases are unique and collection-scoped; a separate alias index retains all raw-ID-to-package relationships without silently selecting one.
6. Every package preserves the full source wrapper, source hash, payload hash and source field inventory.

## Missing standalone collections

No standalone source records were found under `libraries/content` for:

- organizations
- factions
- events
- encounters

No records were synthesized from faction-rank ladders, locations, variants or adjacent content. Existing category schemas remain available for future source-backed packages. Story premises were not forced into the starting-scenario schema.

## Schema additions

- `schemas/categories/story-premise.schema.json`
- `schemas/categories/world-location.schema.json`
- `schemas/categories/world-region.schema.json`
- `schemas/categories/narrative-convention.schema.json`
- `schemas/categories/cheat-preset.schema.json`

`schemas/schema-index.json` and registry mappings now include all five package types.

## Runtime safety

All 865 packages were registered only in an isolated test registry. The active `manifest/package-catalog.json` and `manifest/package-lock.json` remain empty. No campaign state or active runtime registry was changed.

## Reproduction

```bash
node scripts/build-h5.5f-world-narrative-adapters.mjs
node tests/phase-h5.5f/world-narrative-adapter-check.mjs
node tests/phase-h1.2/schema-validation.mjs
node build.mjs
node tests/smoke-check.mjs
```
