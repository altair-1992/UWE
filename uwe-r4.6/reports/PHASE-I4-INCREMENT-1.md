# Phase I4 — Identity and Background (Increment 1)

## Status
Implemented as the first I4 integration increment on the supplied Phase I3 Increment 2 source baseline.

## Objective
Strengthen the canonical CreationDraft-to-character-profile contract so that identity, appearance, background history and upbringing survive structured profile construction and synchronization without losing existing legacy fields.

## Changes
- Expanded `buildUweProfileFromCreationDraft` to carry nationality, civilization, birthplace, residence, social status and legal identity alongside name, age, gender, species and lineage.
- Included the canonical `characterAppearance` object in the structured character profile, with legacy `appearance` text as a fallback.
- Expanded `syncUweStructuredIdentityToDraft` to synchronize identity fields, appearance, background entries and notes, all ten structured background-history fields, and upbringing details back into the shared CreationDraft.
- Preserved array-valued history fields as newline-separated draft text for compatibility with the existing editor controls.
- Updated CreationDraft normalization so older drafts containing only the legacy `appearance` field populate `characterAppearance.description` without overwriting a supplied description.
- Added an I4 contract test covering normalization, legacy appearance migration, background deduplication, identity fields, upbringing, and structured profile integration.

## Verification
- New I4 contract test: passed.
- JavaScript/MJS syntax checks: passed across source files.
- Build: passed; standalone HTML generated.
- Deterministic build: to be confirmed by repeated build hash comparison in this release package.
- Automated tests: 43 of 44 test files passed. One unrelated existing Phase H0 library-architecture test fails because the manifest references empty/missing category directories such as `libraries/foundations/` and `presentation/icons/`; this is a source-package/manifest directory-layout discrepancy, not introduced by I4 changes. It remains open and is not waived.
- Browser interaction, live AI provider, IndexedDB browser restoration and Android device QA remain outstanding.

## Scope boundary
This is I4 Increment 1, not completion of I4. It establishes the round-trip contract for identity and background data. Further work is still required for comprehensive field-level UI review, custom background catalogue validation, mode parity, persistence/checkpoint QA, and full semantic stage acceptance.

## Next increment
I4 Increment 2: audit and complete the identity/background field experience, including explicit field ownership, structured record editing, custom catalogue validation, and preservation tests across draft checkpoints and mode changes.
