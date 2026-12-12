# Phase H5.1 — Legacy Source Extraction and Preservation

## Status

H5.1 is complete. This is a non-destructive extraction milestone, not the completion of H5 migration. The original Beta 2 JavaScript registries remain in place and remain authoritative for the running application until later migration and parity work is accepted.

## Extraction method

- Evaluated the current source registries in an isolated Node.js VM context; no application runtime or campaign state was started.
- Wrote one JSON snapshot per source record under `libraries/legacy-snapshots/`.
- Each snapshot records the original key/ID, source file, category, owner list where relevant, and the complete original payload.
- Generated SHA-256 hashes for every snapshot.
- Generated a recursive field-level ledger. It records every object, array and scalar path, including nested variant overlay data, lore, traits, origins, pools, skin/presentation fields and custom payload fields.
- Added a repeatable extractor at `scripts/extract-legacy-h5.mjs`.

## Source inventory extracted

| Source collection | Records |
|---|---:|
| Active foundations | 12 |
| Legacy presets | 14 |
| Unique legacy variants | 88 |
| Built-in world modifiers | 102 |
| Story premises | 58 |
| Legacy progression definitions | 14 |
| Narrative profiles | 17 |
| Special advantages | 26 |
| Cheat templates | 26 |
| Genre UI presentation profiles | 26 |
| Built-in themes | 13 |
| **Total snapshots** | **396** |

Variant ownership registrations were preserved and checked: 88 registrations across the 13 legacy owners, with 88 unique variant IDs in this source set.

The extraction produced 21,517 field-path ledger entries and 769,704 bytes of JSON snapshots.

## Important interpretation

The source inventory's 12 active foundations are not the same thing as the 14 legacy preset bundles. Both were extracted separately. The 14 legacy bundles include `isekai`, `time_timelines` and `shounen`, which are not treated as active foundations. The `medieval` legacy bundle and its `high_fantasy` variant remain preserved separately from the active `low_fantasy` and `high_fantasy` foundation records.

Variant payloads are retained whole rather than flattened into one assumed category. Their lore, canon/rules overlays, traits, origins, pools, calendar, progression overrides and `skin` data remain together in the original payload snapshot. Semantic decomposition and destination mapping are subsequent H5 work.

## QA

- 396 snapshot files exist and parse as JSON.
- 396/396 SHA-256 hashes match the extraction manifest.
- 396/396 records have source identity and field ledger entries.
- Acceptance counts verified: 12 foundations, 14 presets, 88 variants and 102 modifiers.
- Supplementary collections verified: 58 premises, 14 progression definitions, 17 narrative profiles, 26 advantages, 26 cheat templates, 26 genre UI profiles and 13 themes.

## Not yet done

- Field-by-field semantic destination mapping into canonical libraries.
- Splitting bundled preset/variant payloads into independently reusable lore, canon, world-rule, origin, profession, archetype, scenario and resource records.
- Migration of all presentation contributions beyond the preserved theme and genre UI snapshots.
- Population of the runtime package catalog and lockfile with validated package descriptors.
- Registry integration, parity tests and removal of any legacy authority.

No legacy content was deleted, rewritten in place, or made unavailable to the existing app.
