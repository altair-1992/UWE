# Phase H2.3 — Presentation Registry and Legacy Bridge

## Status

**H2.3.1, H2.3.2 and H2.3.3 implemented.** The presentation registry is available in the standalone runtime. The current Beta 2 presentation remains authoritative through a read-only bridge; no full H5 migration is claimed.

## H2.3.1 — Registry engine

Implemented `engine/presentation-registry.js` with:

- Category-aware package validation using the H2.2 schema catalog.
- Registration, lookup, listing, search and defensive copies.
- Stable IDs and legacy aliases.
- Duplicate ID and alias detection.
- Atomic batch registration with rollback on failure.
- Manifest-driven JSON package loading (`loadFromManifest` / `fromManifest`).
- Dependency and asset-reference diagnostics.
- Registry audit output.

The manifest currently declares 13 theme JSON files and one legacy accent-overlay JSON file. Other presentation library directories are registered as independent future extension points and are not falsely reported as populated.

## H2.3.2 — Deterministic composition

Implemented six fixed layers:

1. Global
2. Foundation
3. Variant
4. World modifier
5. Campaign
6. User override

Supported operations:

- `extend`: recursive object merge; arrays require stable string IDs and merge by ID.
- `replace`: replace the complete target value.
- `override`: set an exact JSON Pointer target.
- `disable`: preserve the definition and return a separate disabled-path record.
- `reset`: restore the value from the lower-precedence snapshot.

The resolver sorts layers deterministically, records source provenance for contributed and overridden paths, diagnoses same-layer/same-priority collisions, supports `report`, `require-resolution` and `reject` policies, and rejects operations targeting gameplay or authoritative campaign paths.

## H2.3.3 — Read-only legacy presentation bridge

The adapter was tested against the actual Beta 2 source registries, not only mock data. It registered 121 schema-valid presentation packages:

| Package group | Count |
|---|---:|
| Theme packages | 13 |
| Genre UI profile overlays | 26 |
| Navigation packages | 26 |
| Terminology packages | 26 |
| Status display packages | 26 |
| Variant badge set | 1 package containing 88 variant glyphs and 26 genre skin badges |
| Genre emblem set | 1 package containing 26 emblems |
| Genre accent overlay | 1 package containing 21 genre accent profiles |
| Narrative text-style overlay | 1 package containing 9 styles |
| **Total** | **121** |

The 13 themes are extracted as independent JSON files. The accent overlay preserves the 21 legacy CSS genre accent profiles, including dark/light values where present. The genre dictionary snapshot retains all original raw profile data, including tab arrays and labels. The badge package retains original variant IDs and glyph fallback strings.

The bridge explicitly reports `readOnly: true` and `migrationComplete: false`. Existing CSS and UI dictionary rendering were not replaced.

## Build integration

`build.mjs` now regenerates `data/presentation-builtins.js` from the independent JSON theme packages, the legacy accent overlay, and the presentation schema catalog. This allows the source to remain modular while the distributed HTML remains standalone.

The runtime exposes `window.UWE_PRESENTATION_REGISTRY` and `window.UWE_PRESENTATION_COMPOSER(layers, options)`.

## Verification

- New H2.3 registry, composition, bridge, manifest and actual-source integration tests: 27/27 assertions/checks passed across five test files (individual test output is included).
- Complete project test suite: 50 test files, zero failures (49 Node test files and one Python schema test).
- JavaScript/MJS syntax: 117 files, zero failures.
- Assembled standalone module syntax: passed.
- Standalone HTML build: passed; no unresolved include markers.
- HTML output size: approximately 2.06 MB.
- Manifest loader: 14 independent JSON packages loaded and validated (13 themes plus one accent overlay).
- Actual legacy bridge audit: 121 packages, 253 aliases, no dependency or asset-reference diagnostics.
- Chromium headless DOM run: timed out before DOM output; interactive browser/device validation remains outstanding.

## Scope boundaries

- Existing CSS and legacy UI dictionary remain the active rendering source.
- No live theme switching or UI label replacement was introduced by the registry.
- No actual icon/font image assets were invented; glyph fallbacks are preserved.
- Full migration ledger and extraction of all legacy presentation fields remain H5 work.
