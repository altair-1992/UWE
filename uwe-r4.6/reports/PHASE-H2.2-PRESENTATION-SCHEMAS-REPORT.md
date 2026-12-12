# Phase H2.2 — Presentation Schemas and Inheritance

## Status

**H2.2.1, H2.2.2 and H2.2.3 complete.** The presentation schema catalog and inheritance contract are now defined as independent source files. No legacy presentation definitions were extracted or migrated, and existing UI rendering behavior was not changed.

## H2.2.1 — Theme and asset schemas

Created schemas for:

- Themes and semantic design tokens (colors, typography, spacing, surfaces, borders and effects).
- Icon sets.
- Emblem sets.
- Badge sets.

Asset references use stable semantic asset IDs and can preserve exact legacy Unicode glyphs as fallbacks. This avoids replacing or losing the 88 inventoried variant badge values during later migration.

## H2.2.2 — Terminology and interface schemas

Created schemas for:

- Terminology packages with semantic keys, labels, singular/plural forms and aliases.
- Navigation packages with ordered menus, entries, labels, icons, badges and nested entries.
- Status display packages with indicator presentation, thresholds, priorities and visibility modes.

These schemas describe presentation only. They do not define authoritative status values or gameplay calculations.

## H2.2.3 — Gameplay-adjacent presentation schemas and inheritance

Created schemas for:

- Progression displays: ladders, trees, tracks, timelines, rank lists and milestone maps.
- Resource displays: counters, bars, stacks, inventories, currencies, pools and capacities.
- Archive displays: timelines, chronicles, grouped lists, cards, ledgers and map-linked views.
- Presentation overlays: ordered layers and explicit operations.

Progression/resource/archive schemas describe how data is shown, not how progression, resources or events work.

## Inheritance contract

Precedence is fixed and validated:

1. Global defaults
2. Foundation
3. Variant
4. World modifier
5. Campaign
6. User override

Explicit operations:

- `extend`: deep-merge objects; arrays append only where stable-ID uniqueness is declared.
- `replace`: replace the complete target value.
- `override`: set an exact JSON Pointer path while preserving unrelated siblings.
- `disable`: mark an entry disabled without deleting its definition.
- `reset`: restore the next lower-precedence layer's value.

`disable` and `reset` do not require a value; `extend`, `replace` and `override` do. Implicit destructive array merging is prohibited. Conflicts are reportable/resolvable/rejectable according to package policy. Every operation carries provenance/source information. Presentation overrides must not target gameplay rules, progression calculations, simulation state or authoritative campaign data.

## Manifest and source organization

- Added `schemas/presentation/` with 11 category schemas, the inheritance schema, schema index and documentation.
- Updated the generic presentation package envelope so it no longer incorrectly requires theme-only `tokens`; every package instead has a category-specific `definition`.
- Added presentation schema-index reference to the main library manifest.
- Mapped all 11 presentation registries to their package types and added a dedicated overlay library directory.
- Kept presentation libraries as separate files, consistent with H0's modular source architecture.

## Verification

- Presentation schema positive/negative tests: 30/30 passed.
- Runtime presentation schema checks: 25/25 passed.
- All JSON Schema documents structurally valid: 31/31.
- Complete project test suite: 45/45 test files passed.
- JavaScript/MJS syntax checks: 110 files, 0 failures.
- Standalone HTML build: passed.
- HTML structural/size and source ZIP integrity checks: recorded in the QA summary.
- Interactive browser, Android and assistive-technology testing: not performed.

## Scope limitations

- H2.2 defines contracts; it does not implement runtime presentation inheritance/composition. That is a later implementation step.
- Existing themes, CSS overrides, genre UI dictionary labels, tabs and legacy badge glyphs remain in their original locations.
- No presentation asset files were invented; the H2.1 inventory found no standalone image/font assets.
- Legacy presentation extraction and field-level provenance remain part of H5 migration.
