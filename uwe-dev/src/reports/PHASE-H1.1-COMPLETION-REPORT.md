# Phase H0 + H1.1 — Modular Library Foundation and Inventory

## Completed

### H0 — Modular Library Architecture
- Established separate `libraries/` and `presentation/` source trees.
- Added a shared content package envelope schema.
- Added a separate presentation package schema.
- Added a manifest describing 22 logical content registries and 10 presentation registries.
- Documented file granularity, stable-ID references, provenance, build-time bundling, and strict separation between content, presentation, registry infrastructure, composition, and campaign snapshots.
- Kept current runtime definitions intact. No legacy content was migrated or deleted.

### H1.1 — Existing Content Inventory
The inventory script evaluated the actual G5 source definitions and recorded:

| Registry | Verified count |
|---|---:|
| Legacy presets | 14 |
| Active foundations | 12 |
| Variant registrations | 88 |
| Unique variant IDs | 88 |
| Built-in world modifiers | 102 |
| Story premises | 58 |
| Progression frameworks | 10 |
| Narrative profiles | 17 |
| Special advantages | 26 |
| Legacy cheat templates | 26 |

No duplicate variant IDs were found in the evaluated registration set.

The full IDs, variant ownership, inspected source files, file sizes, and limitations are recorded in `reports/PHASE-H1.1-INVENTORY.json` and `.md`.

## Verification
- 41 test files passed (40 existing tests plus the new H0/H1.1 architecture check).
- 105 JavaScript/MJS files passed `node --check`.
- Standalone HTML build completed.
- Build output contains no unresolved include directives.
- ZIP integrity checked separately at packaging time.

## Important limitations
- H1.1 is an inventory, not a migration. No legacy definition was moved into the new JSON libraries.
- The current app still consumes its existing JavaScript registries. H1.3 will introduce registry interfaces/adapters after canonical schemas are designed.
- Presentation data is distributed across legacy preset skins, the genre UI dictionary, title/style data, and UI source. H2 must inventory actual assets and semantics.
- The package envelope is an architectural contract baseline, not the final category-specific schema set. H1.2/H1.3 must define and validate those schemas.
- The 14 legacy preset count includes the blank/custom forge entry. The 12 active foundations are a separate canonical list.
- No browser or Android interaction testing was performed in this subphase.

## Next
H1.2 — Define canonical content schemas and reference conventions, using the inventory as the source baseline. Do not begin field-level migration until those contracts are reviewed and tested.
