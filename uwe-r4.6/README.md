# Universal World Engine v2.0 Beta 2

**Release channel:** Public evaluation / pre-release  
**Stable baseline:** v1.9g  
**Status:** Beta build for user review; not the final v2.0 release.

Universal World Engine is a single-file browser text-RPG engine with modular JavaScript/CSS source, local campaign storage, direct AI-provider requests, genre presets and variant overlays.

## What this beta includes

- Shared Creation Draft foundation used by Guided/Basic, Custom/Advanced and AI-assisted creation.
- Draft-preserving mode, preset and variant transitions.
- Detached campaign candidate construction and safe campaign replacement work.
- Creation Review screen before campaign launch.
- Twelve canonical world foundations mapped safely to the retained legacy preset/variant catalogue.
- A 102-entry composable world modifier library with guided compatibility, four compatibility groups (Recommended, Available, Add with Caution and Unavailable), eight modifier categories, intensity/scope parameters and conflict validation.
- User modifier creation/editing/duplication/deletion, JSON export/import and structured Markdown import; custom definitions are snapshotted into new campaigns.
- Independent story premises and starting scenarios.
- Typed progression frameworks, per-character progression tracks and auditable progression events.
- Separate primary advancement, secondary skill/technique mastery and social/institutional rank systems.
- Source-backed migration of 14 legacy progression ladders, 71 faction-rank entries, 44 origins and 178 variant technique-pool entries.
- AI world-generation proposals with per-field acceptance; generated proposals do not silently overwrite the active draft.
- Classic Blue UWE branding, embedded favicon/touch icons and in-app mark.
- Existing v1.9g gameplay foundation and regression coverage.

## Modifier import format

See `phases/phase-02-world-modifiers/modifier-import-format.md` for the supported JSON and structured Markdown templates. Custom modifier definitions are stored in the browser's local user library; export a JSON backup to move them to another device.

## Important beta precautions

- Treat this as an evaluation build. Back up/export important campaigns before testing.
- Do not use your only copy of an important campaign as a test fixture.
- Keep the v1.9g stable build and its backups until beta testing is complete.
- The beta label does not mean every feature has passed interactive browser testing.
- No live AI-provider test or physical-device test is claimed in this package.

## Run locally

Open `dist/UWE-v2.0-beta2-phase-F1-progression-qa.html` in a modern browser. For a local static server, serve this directory with any simple HTTP server; no mandatory backend is required.

## Build and automated tests

From this `src/` directory:

```sh
node build.mjs
node tests/smoke-check.mjs
node tests/creation-draft-check.mjs
node tests/creation-transition-check.mjs
node tests/campaign-launch-check.mjs
node tests/campaign-launch-fault-check.mjs
node tests/preset-check.mjs
node tests/stream-check.mjs
```

The built single-file application is written to `dist/UWE-v2.0-beta2-phase-F1-progression-qa.html`.

## Feedback requested

Please report:
1. What screen/action you were using.
2. Exact steps to reproduce the issue.
3. What you expected and what happened instead.
4. Browser and device/screen size.
5. Whether it affects an existing save or only a new campaign.

Also share requested changes to the creation flow, review screen, AI proposal controls, branding, layout and terminology. Feedback can be supplied in ordinary language; no special format is required.

## Compatibility and release status

This beta intentionally retains the v1.9g stable baseline identity in the development history. No intentional save-schema, storage-key, preset-ID, variant-ID or provider-configuration migration is included in this beta increment. That is a source-level compatibility intention, not a substitute for testing real copies of existing saves.

The final v2.0 release will be prepared only after beta feedback is triaged, requested changes are implemented, and browser/storage compatibility checks are completed.

### Creation Studio workspace redesign — Beta 1 revision
The old accordion-based Guided setup and horizontal eight-tab Custom wizard have been removed from the active creation flow. Guided now follows a shorter six-stage journey; Custom exposes all eight stages. Both use a persistent stage navigator, a focused stage workspace, previous/next navigation and a live campaign blueprint rail that summarizes the world, protagonist, abilities, starting place, origin and opening hook. AI-assisted creation remains a separate brief-to-proposal workflow. All modes continue to use the same normalized campaign draft and explicit review/launch pipeline.

The individual field controls are reused where appropriate to preserve existing data mappings and campaign compatibility; the navigation, layout, stage sequence and live overview are new. Interactive browser QA remains outstanding.


## Current phase artifact

The current Phase F build is `dist/UWE-v2.0-beta2-phase-F1-progression-qa.html`. Phase F progression inventory and test evidence are included in this source package.

## Phase H progress update

- H0 modular library architecture: complete.
- H1.1–H1.3 content inventory, canonical schemas and registry interfaces: complete.
- H2.1–H2.3 presentation inventory, schemas and registry/composition bridge: complete.
- H3.1 package metadata, file structure, SemVer policy and package descriptor validation: complete.
- H3.2 dependency graph, installation planning, compatibility classification and unified diagnostics: complete.
- H3.3 package content and presentation contribution integration: complete.
- H4 deterministic five-layer package composition and conflict diagnostics: complete.
- Next: H5 complete legacy content and presentation migration.

### Phase H3.2 — Dependency and compatibility resolution

H3.2 adds deterministic package dependency planning, installed-vs-catalog awareness, SemVer constraint checks, dependency-cycle detection, foundation/variant/capability compatibility assessment and unified explainable diagnostics. Package compatibility is kept separate from technical loadability. Built-in package migration remains deferred to H5; the package catalog and lockfile are intentionally empty until that audit.

### Phase H3.3 — Package Content and Presentation Integration

H3.3 connects modular package files to the existing content and presentation registries. Package descriptors declare independent content, presentation, asset, documentation and schema files. The loader validates and stages each contribution, retains parent-package provenance, and registers content and presentation definitions through their respective registries. Batch registration is rolled back if any contribution fails. Build-time catalog validation checks contribution envelopes against their category schemas. No legacy content migration is performed in H3.3; H5 remains the migration phase.

### Phase H4 — Deterministic Composition

H4 adds a pure composition engine with the fixed precedence order global defaults → foundation → selected variants → world modifiers → campaign overrides. It merges objects recursively, merges arrays by stable item IDs, retains field-level provenance, and reports collisions rather than silently replacing earlier values. Explicit operations support add, extend, replace/override, disable, remove, reset and declared conflict. Unresolved collisions can be reported, rejected, or require explicit resolution. Authoritative campaign state paths are protected from package composition. H4 does not populate the package catalog; legacy migration remains H5.

## Current Phase H4 build

The current versioned standalone build is `dist/UWE-v2.0-beta2-phase-H5.4-package-catalog.html`. The modular source archive and Phase H4 implementation/test reports accompany this build.

## Phase H5 progress

- H5.1 — Legacy source extraction and preservation: complete. 396 individual JSON snapshots, SHA-256 manifest and 21,517 field-path ledger entries. Original runtime sources remain authoritative; no destructive migration.
- H5.2 — Field-level semantic migration: complete. 21,517/21,517 field paths mapped; 9,232 semantic mappings and 12,285 explicit preservation mappings; 3,561 generated records. Duplicate progression definitions are consolidated with alternate provenance retained.
- H5.3 — Presentation package migration: complete. 224 schema-valid independent packages; 13 themes, 26 genre UI profiles, 26 navigation/terminology/status profiles, 88 variant skins, 114 badges, 790 icons, 26 emblems, 21 accent pairs, 62 genre CSS rules and 9 narrative text styles. All 6,376 presentation field/rule ledger entries and source hashes are retained.
- H5.4 — Package descriptors/catalog/lock population, registry integration and full parity audit: next.

### Phase H5.3 — Presentation Package Migration

H5.3 migrates presentation into 224 independent schema-valid package definitions under `libraries/presentation/packages/`. It preserves the full 26 genre UI profiles, 88 variant skins, 13 themes, base semantic tokens, CSS theme overrides, accent palettes, genre-specific CSS conventions, narrative text styles, navigation, terminology, status displays, icons, emblems and badges. A 6,376-entry source field/rule ledger and SHA-256 manifest provide traceability. Legacy CSS and registries remain runtime-authoritative until H5.4 package integration and parity checks pass.


## Phase H5.4 — Migration package catalog (in progress)

H5.4 generated 3,249 isolated package descriptors for the H5.2/H5.3 migrated libraries: 3,024 content records and 225 presentation records. The migration catalog and lock are stored separately in `manifest/H5.4-migration-package-catalog.json` and `manifest/H5.4-migration-package-lock.json`. The runtime-authoritative `manifest/package-catalog.json` remains empty until canonical content adapters and strict schema parity are complete; this prevents generic legacy-preservation envelopes from being mistaken for runtime-ready content.

The package source records are staged and registered in isolated test registries, with 3,024 content and 225 presentation records accepted. Descriptor validation, source file hashes, lock parity and package identity checks pass. Runtime activation and field-level semantic parity remain pending.

The current standalone build is `dist/UWE-v2.0-beta2-phase-H5.4-package-catalog.html`.

## v2.0 Beta 2 — H5.5d Narrative Profile Adapters

All 17 legacy narrative profiles are now adapted to the canonical narrative-profile schema. Eight control-driven profiles preserve 25 original control metrics; nine metadata-only styles remain without invented controls. The required voice field uses an explicit `unspecified` migration placeholder because the legacy source does not define voice. Full source records, hashes, aliases and H5.1 snapshot parity are retained. Narrative profiles remain presentation-only; active runtime catalog and lock remain empty. See `README-PHASE-H5.5d.md` and `reports/PHASE-H5.5d-NARRATIVE-PROFILE-ADAPTER-REPORT.md`.

## H5.5g final content reconciliation
The H5.5g audit covers all 23 H5.2 content collections and 3,434 source records. It adds 14 calendar models and 14 archival legacy-preset bridge packages, and validates 2,948 content-adapted packages together in an isolated registry. See `README-PHASE-H5.5g.md` and `reports/PHASE-H5.5g-FINAL-CONTENT-RECONCILIATION-REPORT.md`. Unresolved variants, progression references and source categories without records remain explicitly listed; the active runtime catalog remains empty.

## H5.6b–H5.6c starter content libraries
Independent schemas and reusable starter packages are now available for species, lineages, skills, abilities and professions. See `README-PHASE-H5.6b-c.md` and `reports/PHASE-H5.6b-c-SPECIES-SKILLS-REPORT.md`. These 76 authored packages remain experimental and outside the active runtime catalog pending H5.6h integration.

## Phase I4 Increment 7 — Native IndexedDB acceptance page

A browser-runnable acceptance page is available at `tests/phase-i4-increment-7-indexeddb-acceptance.html`. It embeds the current `openIDB` and `replaceCampaignData` functions from `core/storage.js` and runs them against native browser IndexedDB using an isolated database (`uwe_v15_db_i4_acceptance_test`). The checks cover failed transaction atomicity, successful replacement, preservation of unrelated settings, and persistence after closing/reopening the database connection.

Regenerate the page after changing the storage helpers with:

```sh
node scripts/build-phase-i4-increment-7-browser-harness.mjs
```

Open the generated HTML in a desktop browser, or serve the project over localhost and open the page. The harness does not access or clear the normal UWE campaign database. A passing result is browser-level storage acceptance only; it does not close the full I4 UI, historical-save, or Android acceptance gates.
