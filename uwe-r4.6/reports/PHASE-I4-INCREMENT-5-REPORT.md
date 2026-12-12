# UWE v2.0 Beta 2 — Phase I4 Increment 5

## Status
Implemented on the supplied Phase I4 Increment 4 source archive. This increment adds an explicit adapter for pre-character-profile campaign saves. Phase I4 is **not closed** because interactive browser persistence, full mode-switch QA and Android-device acceptance have not been completed.

## Objective
Migrate legacy `s.char` records into the canonical character profile without mutating or deleting the original legacy fields, and make ambiguous/unmapped legacy data visible for review.

## Changes
1. Added `migrateLegacyUweCharacterRecord(legacy, options)` in `engine/character-system.js`.
2. The adapter maps legacy identity, appearance, archetype, profession, background, upbringing, personality, ambition, attributes, skills/abilities, relationships, affiliations, resources, custom extras, progression, and milestone history into the canonical profile.
3. Added explicit migration provenance (`source`, `sourceSchema`, `reviewRequired`, `unmappedFields`, and notes) to the normalized character profile.
4. Extended canonical character normalization to preserve bounded migration provenance through repeated normalization.
5. Updated `normalizeState` to prefer an existing canonical `characterProfile`; when absent, it now uses the explicit legacy adapter. The original `s.char` record remains present and is not replaced by the adapter.
6. Kept existing state-level cheat and secret-inheritance normalization intact. These legacy fields are not silently reclassified as ordinary character identity fields; they remain in the original save and can trigger review.
7. Added migration regression coverage for classic, enriched and sparse legacy profile shapes, source immutability, repeated normalization, mapped-field preservation, unknown-field review flags, and state-loader integration.

## Verification
- Node/MJS automated test files: **87/87 passed**.
- JavaScript/MJS syntax checks: **184/184 passed**.
- Standalone build: **passed**.
- Deterministic build: **passed**; two consecutive generated HTML files were byte-identical.
- Standalone HTML SHA-256: `d62d3d06e90c7daf9a2e85c70fa6dccf066af743146157dcd9b93c8c65624cfe`.
- The existing campaign creation, campaign launch, character normalization, party conversion, and state-related regression tests in the full suite passed.
- ZIP integrity: verified on the final deliverable archive.

## Migration semantics and safeguards
- The migration adapter is additive: it returns a canonical profile and does not mutate its input.
- Existing canonical profiles take precedence over legacy fallback conversion.
- The source legacy `s.char` record remains in the save; no automatic deletion or destructive replacement is performed.
- Ambiguous legacy profession/origin fields and unknown legacy keys are flagged for review. Review is not equivalent to a failed migration; it means the source semantics should be confirmed before compatibility data is removed.
- Fields such as legacy cheat/secret-inheritance data continue through their existing dedicated state normalizers rather than being flattened into the character profile.
- The regression profiles are synthetic fixtures based on the legacy field shapes and migration paths present in this source tree. No external user save files were available for validation.

## Outstanding acceptance work
- Chromium headless smoke attempt did not complete within the execution window; no browser acceptance is claimed.
- Live IndexedDB save/reload and migration-in-place verification remain outstanding.
- Guided, Custom, AI-assisted and Quick Start interactive workflows still require browser QA against the running application.
- AI proposal acceptance/rejection, undo/rollback and mobile touch workflows remain outstanding.
- Android-device testing remains outstanding.
- Representative real-world historical user saves should be tested before removing any legacy compatibility fields.

## I4 decision
Increment 5 closes the code-level legacy character adapter work, but **does not close Phase I4**. I4 can only be accepted after browser persistence, interactive mode parity, representative real-save migration, and desktop/mobile acceptance are completed and documented. Do not begin I5 until those gates are satisfied or explicitly approved as deferred release blockers.
