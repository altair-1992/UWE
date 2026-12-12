# Phase H2.1 — Presentation Asset Inventory

## Scope and method

This inventory examines the H1.3 source baseline without changing runtime presentation behaviour. It inspects `styles.css`, `ui/story-text.js`, `data/genre-ui-dictionary.js`, `data/preset-variants.js`, `data/creation-options.js`, and the existing `presentation/` directory. The genre UI dictionary was evaluated using its own JavaScript definitions and `deriveSkin` logic.

## Inventory summary

| Area | Current inventory |
|---|---:|
| Appearance theme choices | 13 |
| Named CSS theme overrides (excluding default dark) | 12 |
| Genre-specific accent selectors | 21 |
| Narrative text styles | 9 |
| Genre UI profiles (including generic and legacy/alias entries) | 26 |
| Primary navigation entries per profile | 5 |
| Variant skin badges | 88 |
| Standalone image/font asset files | 0 |

## Existing theme system

The default dark palette is defined in `styles.css` using nine semantic color tokens: `--bg, --surface, --card, --card-elev, --bd, --bd-strong, --ac, --fg, --mut`. The selectable theme list is defined in `ui/story-text.js` and `app/settings-popup.js`. CSS contains 12 named theme override blocks plus the base dark palette. Theme selection is persisted through `cfg.themeMode`; genre accent synchronization is controlled by `cfg.genreThemeSync`.

Theme options: dark (Emerald Dark (Default)), light (Parchment Light), cyber-neon (Cyber Neon), crimson-dark (Crimson Dark), obsidian-slate (Obsidian Slate), midnight-blue (Midnight Blue), royal-purple (Royal Purple), forest-moss (Forest Moss), ocean-teal (Ocean Teal), amoled-black (AMOLED Black), nord-frost (Nord Frost), sepia-paper (Sepia Paper (Light)), rose-quartz (Rose Quartz (Light)).

There are 21 genre-specific accent selector IDs in CSS. This list includes legacy/genre identifiers and does not exactly match the current 12-foundation architecture. It must be mapped rather than copied blindly.

## Navigation, tabs and terminology

`data/genre-ui-dictionary.js` currently evaluates to 26 profiles. Each profile supplies five primary navigation icon/label entries, plus status, codex, atlas and archive tab definitions and eight creation-topic entries. The profiles include generic, active foundation-like entries, and older genre/alias entries. This is a useful source for presentation extraction, but it is not yet a canonical foundation-to-presentation mapping.

Profiles: generic, cultivation, hunter_gate, tower_climbing, isekai, medieval, scifi, murim, wuxia, post_apocalyptic, grimdark, urban_fantasy, xuanhuan, steampunk_mystery, regression, game_system, villainess, magic_academy, shonen, curse_sorcery, dungeon_core, seafaring, system_gates, tower_trials, time_timelines, shounen.

## Emblems, badges and glyphs

The dictionary contains profile-level emblem and skin-badge values. `data/preset-variants.js` contains 88 variant-level badge values in legacy `skin.badge` fields. These are predominantly Unicode emoji/text glyphs, not image files or stable icon asset references.

Raw Unicode codepoint occurrence counts in the scanned source files are recorded in the JSON inventory. They are codepoint counts, not counts of distinct semantic icons; joined emoji sequences may contain multiple codepoints.

## Narrative presentation

The current UI exposes 9 story text styles, four chat layout modes, three system-message display modes, three font-family choices and a font-size range of 12–22. Text styles are split between `ui/story-text.js` options and `styles.css` selectors; `classic` is the default and does not need a dedicated selector.

## Asset directory state

The `presentation/` subdirectories exist as placeholders, but currently contain only `presentation/README.md`. The source tree contains 0 standalone image/font asset files with the inspected extensions. Most presentation identity is currently embedded in CSS and JavaScript data.

## Migration and architecture findings

1. Extract theme palettes into independent presentation package files while preserving the current theme IDs and token values.
2. Extract genre accents as optional accent contributions, not as full theme replacements.
3. Normalize primary navigation and tab presentation by semantic IDs; keep labels and icons separate from navigation behaviour.
4. Convert legacy emoji fields into presentation references while preserving the original glyph as fallback and provenance. Do not replace all emoji automatically; some are intentionally decorative text.
5. Build a canonical mapping from the 12 active foundations to their presentation packages. Keep unmatched legacy profiles in a legacy namespace until H5 verifies migration.
6. Define status, progression, resource and archive display packages separately from gameplay definitions.
7. No visual assets should be deleted or renamed until a field-level presentation migration ledger exists.

## Known gaps

- No standalone icon/emblem/badge files or stable asset IDs are present.
- Theme definitions are embedded in CSS and duplicated across UI option lists and CSS selectors.
- The genre UI dictionary has 26 profiles, which requires explicit reconciliation with the 12 active foundations.
- Presentation registry folders are empty placeholders.
- Status/progression/resource display conventions are not yet independently packaged.

## H2.1 conclusion

The inventory is complete for the inspected H1.3 source baseline. No runtime migration has been performed. H2.2 should define presentation schemas and selective inheritance using this inventory as the source of truth.
