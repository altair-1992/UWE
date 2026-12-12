# UWE v2.0 Beta 2 — Phase E Implementation Notes

## Current milestone

**Phase E — Character Identity Framework (combined E1–E3 foundation pass)**

This pass establishes the shared registries, legacy migration ledger and structured background data model. It is the first integrated Phase E implementation, not final Phase E acceptance.

## Implemented

### Archetypes
- Canonical character archetype registry expanded from 24 to 28.
- Added Inquisitor, Mentor, Trickster and Reluctant Hero.
- World-composition archetype resolution now derives from the canonical character registry rather than maintaining an independent definition list.
- Added explicit semantic mappings for all 32 legacy personality/archetype labels.

### Professions
- Canonical profession registry expanded from 31 to 51.
- Added cross-world occupations identified in legacy preset/variant pools.
- Added specialization metadata to selected professions.
- Added specialization selection to the detailed protagonist, additional protagonist and companion editors where a profession defines specializations.
- Fixed the `merchant_sailor` / `shipmaster` identifier mismatch through a canonical `shipmaster` ID and backward-compatible alias.
- Added legacy profession name aliases for common old labels.

### Backgrounds
- Preserved all 21 existing background templates.
- Added ten optional structured background fields: family history, education history, social standing, previous occupations, previous affiliations, achievements, failures, secrets, enemies and chronological timeline.
- Added an optional disclosure-based editor for structured history in the detailed protagonist editor.
- Structured fields survive draft normalization, campaign construction, character-profile normalization and initial narration context.
- Existing free-form background notes and upbringing fields remain intact.

### Legacy audit and migration
- Added `PHASE-E-LEGACY-CONTENT-AUDIT.md` with Keep / Merge / Reclassify decisions.
- Added `data/character-library-migration.js` with 220 unique legacy profession-like labels and source provenance across preset and variant pools.
- Classification: 140 retain as profession/specialization candidates, 29 merge into canonical professions, 51 reclassify out of the profession picker.
- All 32 mixed legacy archetype labels have explicit semantic destinations.
- No legacy preset or variant pool was destructively edited. Old save data and identifiers remain available during migration.

### Follow-up migration pass — profession specializations and legacy role reclassification
- All 140 retained legacy profession-like labels now have a canonical profession family and a stable specialization label in the migration ledger.
- The migration loader materializes these as specializations under the existing profession families; it does not create 140 new top-level professions.
- Family assignments are explicit in the ledger and have been checked for valid canonical targets. A small number of edge-case family choices still warrant editorial review during foundation-adaptive tuning.
- The 51 reclassified labels now leave the normalized active profession list and are preserved in `legacyRoleHistory` with their original label, destination category and source provenance.
- Normalization also places them into typed buckets: education status, affiliation status, social position, rank status, character status, narrative role, party role, temporal identity and gameplay role. Existing profession rows not marked for reclassification remain intact.
- The reclassification is idempotent: normalizing a previously migrated character does not duplicate its role history or bucket entries.

## Current limitations / remaining Phase E work

1. The old mixed archetype and profession pools still exist in legacy wizard data. The 51 reclassified profession labels are migrated out of normalized character profession records, but their old preset/variant source pools remain intact for compatibility. The legacy archetype picker also remains pending migration.
2. The 140 retained candidates are now structured as specializations under canonical profession families. Foundation-adaptive descriptions, compatibility guidance and an editorial pass on edge-case family assignments remain.
3. Reclassified labels currently enter typed interim buckets. Dedicated UI controls and exact sub-destination mapping for education, affiliation, rank/progression, relationship, narrative role and gameplay role are still required before destructive cleanup of legacy pools.
4. The full structured background editor is currently exposed in the detailed protagonist flow. Compact companion and additional-protagonist editors retain their compact background controls; their shared normalized profile schema can store the structured fields, but the expanded UI remains to be added where useful.
5. Foundation-adaptive descriptions and compatibility guidance for all profession specializations still need completion.
6. AI-assisted generation and previewable background consequences remain later Phase E work.

## Verification

- Build: passed.
- All 30 automated test scripts: passed, including specialization materialization and role-reclassification preservation/idempotence checks.
- All source JavaScript files: `node --check` passed.
- Both assembled inline script blocks: `node --check` passed.
- Interactive browser, physical-device and live-provider acceptance: not performed in this pass.

### Follow-up migration pass — editor exposure and active archetype picker cleanup
- The shared post-launch character profile editor now exposes the structured background-history fields for any edited protagonist, co-protagonist or companion. List-valued fields use semicolon-separated entries; scalar fields remain independent.
- The same editor now exposes all nine typed role/status buckets populated by legacy profession reclassification. Users can review, edit or remove migrated labels without losing their typed destination.
- Active Creation Studio archetype pickers now use the canonical character archetype registry plus non-legacy world-specific schema additions. The 32 mixed legacy personality/archetype labels are no longer appended wholesale to the active archetype picker; known legacy labels are translated to their canonical archetype destination at the picker boundary.
- The original `PERSONALITY_ARCHETYPES` constant and old preset/variant pools remain in source for migration, compatibility and old-save interpretation. No source catalogue was destructively deleted.
- The phase 05 migration test now asserts the role/background editor controls and canonical picker path.

## Latest verification update
- All 30 automated test scripts passed after this pass.
- All source JavaScript files passed `node --check`.
- Both inline script blocks in the rebuilt HTML passed `node --check`.
- Build passed.
- Interactive browser, physical-device and live-provider acceptance remain outstanding.

### Follow-up migration pass — semantic archetype normalization and role editor refinement
- Legacy archetype normalization now applies the full declared mapping rather than only mapping archetype IDs. Secondary archetypes, personality traits, motivations and background entries are populated from the legacy label mapping where defined.
- Legacy archetype labels that represent only personality, motivation or background are no longer silently dropped from character data during normalization.
- The migration remains idempotent: re-normalizing a migrated profile does not duplicate archetypes, traits, motivations or background entries.
- Replaced the packed role-history textarea with nine separate editable fields in the shared post-launch profile editor. Each field has a domain-specific label and helper text, while the underlying typed `roleBuckets` schema remains unchanged.
- This refinement applies to protagonists, additional protagonists and companions through the shared editor.

## Latest verification update — semantic migration pass
- All 30 automated test scripts passed.
- Added assertions for secondary archetype, personality, motivation and background migration, including repeat-normalization checks.
- Added assertions that all nine role/status groups have distinct editor fields.
- All source JavaScript syntax checks passed.
- Both built inline script blocks passed `node --check`.
- Build passed.
- Interactive browser, physical-device and live-provider acceptance remain outstanding.

### Follow-up pass — identity dropdown scope and undefined-reference regression
- Fixed the reported `Promise Rejection: makeGenderSelect is not defined` error. The helper had been declared inside `renderCharacterArchitectureControls` but was also called by the legacy wizard identity renderer, outside that function's lexical scope.
- Moved `getSystemGenderOptions`, `makeGenderSelect`, `makeSpeciesSelect` and `speciesDetailsCard` to module scope so all creation surfaces share the same implementations.
- Removed the renderer-local `getWorld(S)` gender lookup, which referenced an undefined `S` in `renderCharacterArchitectureControls`. The shared helper now receives the active app state and reads the configured world gender options safely.
- Quick Start now uses the same world-aware gender option helper rather than maintaining a second copy of the gender-selection logic.
- Added a regression test that checks helper scope, executes the helper functions with a minimal DOM-builder stub, verifies world-configured and fallback gender options, and exercises gender/species change handlers and species details rendering.
- Updated the Quick Start regression assertion to target the shared helper contract.

## Latest verification update — identity helper regression
- All 30 automated test scripts passed.
- All 87 source `.js` / `.mjs` files passed `node --check`.
- Both built HTML inline script blocks passed `node --check`.
- Build passed.
- The reported helper-scope regression is covered by an executable test.
- A full interactive browser session could not be completed in this environment; physical Android/device and live-provider testing remain outstanding.

### Follow-up pass — foundation-aware profession specialization guidance
- Each retained legacy specialization now receives provenance metadata: original label, source count and the canonical foundations associated with its source preset/variant.
- Provenance is derived from the canonical foundation registry rather than hardcoded duplicate foundation lists.
- The profession editor shows `Recommended here` when a specialization was present in the selected foundation's legacy option set. It shows `Cross-world option` when the specialization originated elsewhere, and explicitly keeps it selectable. Specializations without legacy provenance remain general options.
- The same guidance is shown in the compact companion and additional-protagonist profession editors.
- This is recommendation metadata, not a compatibility lock or gameplay restriction. Custom worlds and unusual cross-world character concepts remain supported.
- Added executable tests for source-to-foundation mapping, metadata presence across all 140 retained specializations, recommended status and cross-world status.

## Integrated Phase E completion milestone — structured identity, consequences and assisted history

### Structured character identity destinations
- Reclassified legacy role/status values now populate dedicated normalized destinations in addition to the preserved legacy `roleBuckets` and `legacyRoleHistory` compatibility records.
- `educationRecords` stores institution, level/qualification, status, mentor, dates and notes. Legacy education-status labels become education records.
- `serviceRecords` stores organization, service type, rank/grade, status, dates and notes. Legacy rank-status labels become service/rank records.
- Existing `affiliations` records now receive legacy affiliation-status labels as former/unspecified organization connections when no matching record exists.
- `socialProfile` stores standing, class, title, inheritance, legal status, positions and notes. Legacy social-position labels are retained as positions.
- Character statuses, narrative roles, party roles, temporal identity and gameplay roles now have separate normalized fields. Legacy bucket values are carried into these fields.
- The existing legacy role buckets and migration history remain preserved; normalization is repeatable without duplicate records.

### Character editor coverage
- The Creation Studio protagonist editor now exposes structured social standing, education records, service/rank records, character statuses, narrative roles, party roles, temporal identity and gameplay roles.
- Additional protagonists and companions use the same structured identity editor in their optional details.
- Compact party editors now expose the ten structured background-history fields rather than only a single short background note.
- The shared post-launch character profile editor now edits social profile, education/service records, relationships, affiliations, status/role fields and temporal identity. Linked party relationship IDs are retained in its line-based editor.
- Creation draft normalization now preserves complete shared character profiles for companions and additional protagonists instead of narrowing them to a small subset of fields. Campaign construction and narration context carry the structured records forward.

### Review-first background consequences
- Added deterministic consequence rules for relevant background circumstances, including suggested contacts, obligations and assets.
- Prior affiliations and enemies can also create reviewable affiliation/rivalry suggestions.
- Suggestions are not applied automatically. Each consequence must be explicitly selected and accepted.
- Existing relationships, affiliations and resources are checked to avoid obvious duplicate suggestions.

### AI-assisted background generation
- Added AI background proposals using the existing narration model routing and credential policy.
- AI proposals are parsed and normalized into a strict field allowlist. Invalid/empty output is rejected.
- The proposal UI supports per-field acceptance, editing before acceptance, locking fields against regeneration and regenerating individual fields.
- AI-generated contacts, obligations, assets and affiliations remain separate consequence proposals until accepted.
- Creation Studio, compact party editors and the post-launch profile editor expose background proposal workflows.
- AI output never mutates the character until the user accepts selected fields/consequences.

### Regression and verification
- Added `tests/phase-e-completion-check.mjs` covering typed legacy migration destinations, repeat normalization, consequence proposal generation, full party draft profile preservation, AI proposal normalization, field-only regeneration, selective acceptance and campaign/UI wiring.
- All 31 automated test scripts pass.
- All 90 source JavaScript/MJS files pass `node --check`.
- The assembled single-file HTML module passes `node --check`.
- TypeScript static analysis of the assembled module reports zero TS2304 unresolved identifiers and zero TS1117 duplicate object keys. Other TypeScript diagnostics are type-model/property-shape warnings from the existing dynamically composed application and are not treated as runtime failures.
- Headless Chromium did not complete startup in this environment (DBus/mojo startup errors and timeout); interactive browser acceptance remains outstanding. Physical Android/device and live-provider tests were not performed.

**Status:** The integrated Phase E implementation work is substantially complete. Phase E is not formally accepted until interactive browser/mobile QA, legacy save round-trip verification and AI-provider workflow testing are completed.
