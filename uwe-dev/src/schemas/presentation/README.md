# UWE presentation schema catalog — H2.2

Presentation package schemas are independent from content schemas. Every package uses a common metadata envelope (`id`, `type`, `schemaVersion`, `version`, `name`, `provenance`, `definition`) while each presentation category has its own `definition` shape.

## Category schemas

- `theme.schema.json`: semantic colors, typography, spacing, surfaces, borders and effects.
- `icon-set.schema.json`, `emblem-set.schema.json`, `badge-set.schema.json`: stable asset references with optional exact legacy glyph fallbacks.
- `terminology.schema.json`: semantic term keys and localized labels/aliases.
- `navigation.schema.json`: menus, ordered entries, labels, icon references and nested entries.
- `status-display.schema.json`: status indicator display choices, labels, thresholds and visibility.
- `progression-display.schema.json`: progression visualization conventions, independent from progression mechanics.
- `resource-display.schema.json`: resource visualization conventions, independent from resource rules/state.
- `archive-display.schema.json`: archive layouts, grouping, sorting and provenance visibility.
- `presentation-overlay.schema.json`: ordered presentation layers and explicit override operations.

## Inheritance and composition contract

`inheritance.schema.json` fixes precedence as:

1. Global defaults
2. Foundation
3. Variant
4. World modifier
5. Campaign
6. User override

Supported explicit operations:

- `extend`: deep-merge objects; arrays only append when stable-ID uniqueness is defined.
- `replace`: replace the complete target value.
- `override`: set the exact JSON Pointer target while preserving unrelated siblings.
- `disable`: mark a target disabled without deleting its definition.
- `reset`: restore the value from the next lower-precedence layer.

No implicit destructive array merge is allowed. Conflicts are reported or require resolution according to package policy. Every operation retains source/provenance. Presentation paths must not target gameplay rules, progression calculations, simulation state or other authoritative data.

## Scope boundary

These schemas define and validate data contracts. H2.2 does not extract legacy themes or labels, does not implement the runtime inheritance engine, and does not alter existing rendering. Legacy extraction belongs to later migration; runtime registration/composition belongs to H2.3/H3/H4 as appropriate.
