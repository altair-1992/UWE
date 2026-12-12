# UWE v2.0 Beta 2 — Phase I4 Increment 3

## Status
Implemented on the supplied Phase I4 Increment 2 source archive. Phase I4 remains in progress; this increment does not claim complete I4 acceptance.

## Objective
Complete the remaining identity/background field-ownership audit, with emphasis on structured education and service history surviving canonical character normalization and post-launch profile editing.

## Changes
1. Extended `normalizeUweCharacter` education records to preserve `institution` and `field` independently from the display `name`.
2. Extended service records to preserve `organization` and `rank` independently from the display `name` and `role`.
3. Retained backward-compatible fallbacks: institution/organization can be sourced from legacy `name`, and rank can be sourced from legacy `role`.
4. Updated the post-launch character profile editor to display and parse the additional education and service fields while retaining the original leading column order for existing profiles.
5. Kept campaign creation's shared profile adapter connected to `draft.characterEducationRecords` and `draft.characterServiceRecords`; no parallel source of truth was introduced.
6. Added a focused regression test covering canonical normalization, repeated normalization, editor round-trip contract, and campaign adapter wiring.

## Verification
- Node/MJS automated test files: **85/85 passed**.
- JavaScript/MJS syntax checks: **passed** for all source files.
- Standalone build: **passed**.
- Deterministic build: **passed**; two consecutive build outputs were byte-identical.
- Deterministic standalone HTML SHA-256: `adbb94836229c63ca057c77f845e9796a03b45d0db83f4b054e225da387ccf2e`.
- ZIP integrity: verified on the final deliverable archive.

## Scope and limitations
- Automated tests verify data normalization and editor field contracts, not actual interactive browser editing.
- Live IndexedDB restoration, live AI-provider flow, cross-mode UI workflows, and Android-device acceptance remain outstanding for later integration/browser QA.
- No experimental content package was activated. Phase H review/provenance safeguards remain unchanged.
- Phase I4 is not complete; remaining identity/background acceptance work must be assessed before I5.

## Next increment
I4 Increment 4 should focus on the complete Creation Studio mode-parity and persistence audit: Guided, Custom, AI-assisted and Quick Start must all write the same canonical identity/background draft fields; checkpoint and storage restoration must preserve them; and legacy character-save migration must be tested against representative historical profiles. Then complete I4 acceptance before beginning I5.
