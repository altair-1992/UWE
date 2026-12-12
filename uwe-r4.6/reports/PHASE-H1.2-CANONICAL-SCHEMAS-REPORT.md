# Phase H1.2 — Canonical Content Schemas

## Status
**H1.2.1, H1.2.2 and H1.2.3 completed.** This milestone defines the canonical schema contracts. It does not yet migrate existing runtime registries or populate the modular libraries with legacy content.

## Implemented schema architecture

- Shared package envelope remains `schemas/content-package.schema.json`.
- Shared reusable definitions: `schemas/common-definitions.schema.json`.
- Schema catalog and registry-to-schema routing: `schemas/schema-index.json`.
- Cross-library reference contract: `schemas/cross-reference.schema.json`.
- Category-specific schemas are maintained independently under `schemas/categories/`.

### Category schemas

| Schema | Package type | Purpose |
|---|---|---|
| foundation | foundation | World model, capabilities and default references |
| variant | variant | Multi-registry content contributions and parent foundation references |
| modifier | world-modifier | Modifier scope, contributions, requirements and conflicts |
| progression-framework | progression-framework | Advancement model, tracks, stages and track relations |
| character-definition | character-definition | Species, lineage, attributes, skills, abilities, professions, archetypes and origins |
| resource-model | resource-model | Resource semantics, storage, regeneration, consumption and conversion |
| organization | organization | Factions, sects, guilds, corporations and institutions |
| lore-entry | lore-entry | Individually keyed lore records and retrieval metadata |
| canon-entry | canon-entry | Canonical statements with explicit authority levels |
| world-rule | world-rule | Domain-scoped rules, conditions and effects |
| scenario | starting-scenario | Opening state and starting references |
| event-encounter | event-encounter | Event/encounter triggers, conditions, outcomes and effects |
| narrative-profile | narrative-profile | Voice, tone, pacing, verbosity and formatting constraints |

The schema catalog maps 22 logical registries to these 13 schemas. Related registries deliberately share a schema where their internal payloads are distinguished by a `kind` discriminator; this avoids needless schema duplication while preserving separate library folders and package IDs.

## Important design decisions

1. **Shared envelope, distinct payload schemas.** The common envelope standardizes identity, version, provenance, dependencies, compatibility and contribution structure. Category schemas validate the payload without pretending every content type has the same internal model.
2. **Stable IDs for references.** Cross-library references use canonical IDs, not display names, array offsets or filenames.
3. **Presentation remains separate.** Content schemas can reference presentation packages but do not define UI rendering or gameplay visual behavior.
4. **Variant contributions are multi-category.** A variant can contribute to several registries; the schema does not constrain it to one content category.
5. **Open extension points are deliberate.** Domain-specific fields remain extensible while required semantic fields and known enums are validated. H1.3 will add runtime structural and cross-reference diagnostics.
6. **No premature migration.** No legacy content was extracted, renamed, deleted or rewritten during H1.2.

## Validation

- 17 JSON Schemas passed Draft 2020-12 meta-schema validation.
- 13 category schemas each passed positive and negative package validation.
- Cross-library reference schema passed positive and negative examples.
- All 22 registry-to-schema mappings resolve to existing schema files.
- 41 project test scripts passed after updating stale milestone-name assertions to the H1.2 build name.
- 105 JavaScript/MJS files passed `node --check`.
- Standalone HTML build completed successfully.
- Existing application smoke checks are included in the 41 passing scripts.

## Known limitations / not claimed

- JSON Schema validates package shape; it does not prove that referenced package IDs exist. Runtime reference resolution belongs to H1.3/H3.
- Schema definitions are source-side architecture at this milestone. They are not yet wired into the live runtime registry or import UI.
- No legacy field-level migration has occurred; H5 remains responsible for that audit.
- No interactive browser or Android testing was performed for this schema-only milestone.

## Files

- `schemas/content-package.schema.json`
- `schemas/common-definitions.schema.json`
- `schemas/cross-reference.schema.json`
- `schemas/schema-index.json`
- `schemas/categories/*.schema.json`
- `tests/phase-h1.2/schema-validation.mjs`
- `reports/PHASE-H1.2-EXISTING-TESTS.txt`
- `reports/PHASE-H1.2-SYNTAX-RESULTS.txt`
