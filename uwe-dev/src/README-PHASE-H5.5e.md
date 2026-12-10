# Phase H5.5e — Character Definitions and Resource Adapters

## Scope

This phase adapts the existing H5.2 semantic libraries for attributes, abilities, professions, origins, character traits, advantages and resources into canonical package envelopes. It extends the character-definition schema only for source-backed definition kinds that were missing from its enum.

## Coverage

| Source collection | Records | Canonical type / definition kind |
|---|---:|---|
| attributes | 53 | character-definition / attribute |
| abilities | 178 | character-definition / ability |
| professions | 178 | character-definition / profession |
| origins | 219 | character-definition / origin |
| character-traits | 457 | character-definition / aptitude (178), body-template (177), trait (102) |
| advantages | 26 | character-definition / advantage |
| resources | 36 | resource-model |
| **Total** | **1,147** | **1,111 character definitions + 36 resource models** |

## Conservative semantic rules

- Attribute `base` values are represented in the canonical `attributes` field.
- Aptitude/body-template/trait classification is based only on the explicit legacy `sourceField` marker. The 102 records without that marker remain generic traits.
- Abilities and professions currently contain names and source-field markers only. No effects, costs, requirements or progression mechanics are fabricated.
- Origin `stage` and `resources` are preserved as legacy stage and starting-resource data; no progression interpretation is inferred.
- Resource numeric `start` values are represented as `storage.initialValue`. Regeneration, caps and consumption are not inferred.
- All source payload fields remain in `customFields.legacyPayload`; the complete source wrapper and SHA-256 hashes remain in package migration metadata.
- Package aliases are namespaced by source collection to avoid collisions.

## Explicitly unavailable source libraries

No records were present in `libraries/content/species`, `libraries/content/lineages` or `libraries/content/skills`. No species, lineage or standalone skill packages were invented. Body templates and aptitudes are not silently relabelled as species, lineages or skills.

## Runtime status

The 1,147 packages pass their actual category schemas and isolated registry registration tests. This does not activate them in campaigns. `manifest/package-catalog.json` and `manifest/package-lock.json` remain empty pending later dependency reconciliation, parity and full composition QA.

## Reproduction

```bash
node scripts/build-h5.5e-character-resource-adapters.mjs
node tests/phase-h5.5e/character-resource-adapter-check.mjs
node build.mjs
```
