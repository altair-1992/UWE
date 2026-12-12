# Phase H2.1 — Presentation Asset Inventory: Complete

## Scope

Inventoried the H1.3 source baseline's presentation data without changing runtime rendering or migrating any legacy fields. Sources inspected: `styles.css`, `ui/story-text.js`, `app/settings-popup.js`, `app/lifecycle.js`, `app/paint.js`, `data/genre-ui-dictionary.js`, `data/preset-variants.js`, `data/creation-options.js`, and the `presentation/` directory.

## Inventory findings

- 13 selectable appearance themes (default dark plus 12 alternatives).
- 12 named CSS theme override blocks; the default dark palette is the root palette.
- 9 semantic base color tokens.
- 21 genre-specific accent selector IDs, including legacy identifiers.
- 9 story text styles.
- 4 chat layout modes, 3 system-message display modes and 3 font-family choices.
- 26 genre UI dictionary profiles, including generic and legacy/alias profiles.
- Each profile provides five primary navigation entries and eight creation-topic entries; status/codex/atlas/archive tab counts vary by profile.
- 88 legacy variant `skin.badge` values.
- 0 standalone image/font asset files with the inspected extensions.
- The `presentation/` directory currently contains only its README; category folders are placeholders.

The machine-readable inventory records theme tokens, profile-level labels/icons/tabs, variant badge values, raw Unicode glyph counts, source locations and known gaps.

## Architectural findings

1. Theme palettes and genre accents are embedded in CSS and should become independent presentation packages.
2. Navigation labels/icons and editor tab definitions live in `data/genre-ui-dictionary.js`; they need semantic IDs and a canonical mapping to the 12 active foundations.
3. The dictionary contains 26 profiles, so the active foundation mapping must not be inferred from matching names alone. Legacy/alias profiles must remain traceable until H5.
4. Variant badges are currently Unicode glyph values in `skin.badge`; preserve each exact glyph as fallback and provenance when introducing stable presentation IDs.
5. Status, progression, resource and archive display conventions need independent presentation schemas rather than being coupled to gameplay definitions.
6. No asset or legacy field was deleted, renamed or migrated in H2.1.

## Verification

- H2.1 inventory assertions: 11/11 passed.
- Complete project automated test suite: 43/43 passed.
- JavaScript/MJS syntax checks: 109 files, 0 failures.
- Standalone HTML build: passed; phase artifact copied from the regression-compatible H1.3 build output without changing the builder's existing output contract.
- Generated HTML structural/size check: passed.
- Source ZIP integrity: verified separately.
- Interactive browser and Android testing: not performed.

## Deliverables

- `reports/PHASE-H2.1-PRESENTATION-INVENTORY.md`
- `reports/PHASE-H2.1-PRESENTATION-INVENTORY.json`
- `reports/PHASE-H2.1-COMPLETION-REPORT.md`
- `reports/qa-h2.1/ALL-TESTS.txt`
- `reports/qa-h2.1/SUMMARY.txt`
- `reports/qa-h2.1/SYNTAX-RESULTS.txt`
- `reports/qa-h2.1/SYNTAX-SUMMARY.txt`
- `dist/UWE-v2.0-beta2-phase-H2.1-presentation-inventory.html`

## Next

H2.2 — Presentation Schemas and Inheritance. Define theme, icon/glyph reference, emblem, badge, terminology, navigation, status-indicator, progression-display, resource-display and archive-presentation schemas. Establish selective inheritance and override semantics before extracting legacy presentation definitions.
