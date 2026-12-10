# UWE presentation libraries

Presentation packages define how content is displayed. They must not define gameplay outcomes, progression calculations, simulation rules, or authoritative campaign state.

## Source organization

- `themes/`: one JSON package per selectable appearance theme.
- `icons/`: reusable icon-set packages.
- `emblems/`: reusable emblem-set packages.
- `badges/`: reusable badge-set packages.
- `terminology/`: semantic labels and locale-specific wording.
- `navigation/`: navigation groups, tabs, ordering and icon references.
- `status-indicators/`: presentation of status values.
- `progression-displays/`: visual representations of progression data.
- `resource-displays/`: visual representations of resource data.
- `archive/`: archive and chronicle presentation.
- `overlays/`: selective presentation contributions and legacy CSS overlays.

Each JSON file is independently maintainable and follows its category schema in `schemas/presentation/`. `manifest/library-index.json` declares package discovery. The build step regenerates `data/presentation-builtins.js` from the JSON package and schema files; that generated file exists so the standalone HTML can embed the source libraries without runtime file access.

## Runtime API

- `UWE_PRESENTATION_REGISTRY_API.UWEPresentationRegistry`
- `UWE_PRESENTATION_REGISTRY_API.UWEPresentationError`
- `UWE_LEGACY_PRESENTATION_ADAPTER.createRuntimeBridge(input)`
- `window.UWE_PRESENTATION_REGISTRY`
- `window.UWE_PRESENTATION_COMPOSER(layers, options)`

The registry supports category-schema validation, duplicate ID and alias detection, defensive retrieval, list/search, atomic batch registration, manifest-driven JSON loading, dependency checks and asset-reference diagnostics.

## Composition order

1. Global defaults
2. Foundation
3. Variant
4. World modifier
5. Campaign
6. User override

Supported operations are `extend`, `replace`, `override`, `disable` and `reset`. Object extension is recursive. Array extension requires stable string IDs and merges by ID. Same-layer/same-priority collisions are reported; `require-resolution` and `reject` policies do not apply conflicting contributions. Each resolved path records its source and strategy. Gameplay and authoritative-state paths are prohibited.

## Legacy bridge boundary

The Beta 2 CSS, genre UI dictionary, variant definitions and narrative text-style list remain authoritative. The bridge creates read-only snapshots and preserves original glyphs and IDs. It does not change existing rendering or claim H5 migration completion.
