# Phase I3 — Semantic Creation Stage Migration (Increment 2)

## Status
Implemented in the verified H5.6l modular source baseline.

## Changes
- Replaced the Protagonist Archetype placeholder with a dedicated semantic-stage renderer.
- The Archetype stage now exposes the canonical archetype catalogue, search/category/sort controls, selected archetypes, and custom archetype entry.
- Archetypes are described and presented as narrative roles; the stage explicitly states that archetype does not determine identity, species, lineage, profession, skills, or progression.
- Added a dedicated Character Identity & Background stage renderer.
- The Identity stage owns protagonist name, age and appearance notes, species/gender/lineage controls, background/upbringing controls, personality/motivations, and a distinct profession panel.
- Profession controls are not rendered inside the Archetype stage.
- Existing `characterArchetypes` and `characterProfessions` draft collections remain separate; existing identity fields remain separate draft properties.
- The legacy all-in-one character editor remains available to older entry points; no premature legacy removal was performed.
- The semantic stage renderers continue to operate on the same shared CreationDraft.

## Verification
- Original archive ZIP integrity: passed.
- Original H5.6l standalone build reproduced byte-for-byte from the supplied source before modifications.
- Repeated post-change standalone builds produced the same SHA-256 output.
- `node --check main.js`: passed.
- `node --check data/creation-draft.js`: passed.
- Phase I3 Increment 1 migration check: passed.
- New Phase I3 Increment 2 separation check: passed.
- Full recursive `tests/**/*.mjs` suite: 82/82 passed.
- `node build.mjs`: passed.
- Rebuilt standalone HTML: generated successfully.

## Scope and limitations
- This increment separates the semantic renderers and their visible control ownership; it does not complete the full Identity/Background migration planned for I4.
- Profession remains a distinct panel within the Identity & Background stage; it is not an archetype attribute.
- The built-in archetype library in this source is currently an engine-level canonical library and does not carry per-entry package/version provenance fields. Existing IDs and custom catalogue entries are retained; package provenance must not be fabricated.
- Browser interaction QA, Guided/Custom mode switching in a live browser, IndexedDB restoration in a browser, and Android device testing remain outstanding.
- The remaining semantic stage mappings are unchanged and still require their planned increments.

## Exit assessment
I3 Increment 2 is implemented and automated-test accepted. Proceed to the next planned increment only after reviewing the updated source diff and preserving the existing Phase H content activation safeguards.
