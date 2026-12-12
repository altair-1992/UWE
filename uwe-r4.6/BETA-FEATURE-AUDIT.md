# UWE v2.0 Beta 1 — Feature retention audit

## Confirmed accidental regression and correction
- Genre Forge (mix genres) implementation was still present in `app/genre-forge.js`, including a lead genre, up to two weighted supporting genres, a fusion rule, blend summary and merge logic.
- During the Creation Studio cleanup, `renderGenreForgeCard()` was simplified to show only schema extras and stopped mounting `renderGenreForgeBlendCard()`. The feature therefore disappeared from the UI even though its implementation remained in the bundle.
- Restored the Genre Forge card to Stage 01 for the blank/custom world path and added a regression assertion.

## Intentional UI removals/replacements
- The old Guided accordion and Custom horizontal-tab wizard were removed from the active creation flow and replaced with the staged Creation Studio workspace. Their supported creation fields remain mapped into the shared draft; Guided is a six-stage subset and Custom exposes all eight stages.
- The duplicate variant selector and duplicate variant-change panel were removed; the single selector and explanation remain in Universal Settings.
- Static protagonist name sample chips were removed at the user's request; convention-aware random name generation remains.

## Features still present in the source and build
- Preset catalogue and preset variants, including base-preset identity handling.
- Genre Forge blend engine and UI (UI mount restored in this revision).
- Preset-specific creation schema extras and creation option pools.
- Guided, Custom and AI-assisted creation paths over the shared normalized draft.
- Creation Review and explicit confirmation before campaign launch.
- AI world proposal preview and per-field acceptance; AI-assisted mode is still world-blueprint focused rather than a complete AI creator for every protagonist/progression/starting-situation field.
- Transactional campaign construction/launch and rollback safeguards.
- Existing gameplay modules remain in the source build: turns, chat actions, profiles, settings, save/import/export, undo/lore save, repair, memory recap, codex, NPC social editor, cheat editor, maps/atlas, entity links, story text, scroll controls, prompt/patch and household/world simulation.
- Existing branding, responsive layout, naming randomizer and contextual randomizers.

## Scope limitations, not removals in this beta increment
- Desktop workspace, dedicated UI modes and Chat & Text Studio are documented as post-v2.0 work.
- Full AI-assisted generation across every creation stage is not yet implemented.
- Interactive browser/device QA and live AI-provider validation remain outstanding.

## Verification
- Source build regenerated; all automated test scripts pass.
- This is a source/build inventory and regression audit, not a claim that every legacy feature was interactively exercised in a browser.
