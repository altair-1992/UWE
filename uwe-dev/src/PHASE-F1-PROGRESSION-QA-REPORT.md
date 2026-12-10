# UWE v2.0 Beta 2 — Phase F.1 Progression QA Report

## Result
Phase F.1 implementation and source-level QA are complete. The progression architecture remains Beta 2-compatible and preserves all audited legacy progression content.

## Implemented

1. **Owner-aware secondary progression**
   - `syncUweTechniqueProgression(S, technique, ownerIdOverride)` now accepts an explicit owner ID.
   - Technique records are attached to the correct character's secondary progression list instead of always being written to `character:protagonist`.
   - Existing protagonist calls remain compatible.

2. **Institutional rank mutation path**
   - `setUweInstitutionalProgressionRank(...)` updates a character's rank for one specific institution, preserving separate tracks for separate organizations.
   - `awardUweInstitutionalRank(...)` applies the update to campaign state and appends a `rank_awarded` progression event.
   - Reusing an institution track with a changed framework now replaces its framework snapshot while preserving the track identity and merged metadata.
   - This supplies a reusable gameplay API; it does not claim that every AI-generated narrative action is automatically interpreted as a promotion. That requires the later gameplay-action integration layer.

3. **Custom framework validation**
   - Validates advancement method, finite numeric ranges, experience base requirements, structure, stage IDs/names, stage arrays, requirement/cost/reward object shapes, branching references, dependencies/conflicts and compatible-world declarations.
   - Rejects malformed custom definitions before registration.

4. **Foundation progression defaults**
   - Creation now reads the canonical foundation's progression recommendations.
   - Recommended secondary and social frameworks seed their respective slots.
   - Primary defaults use a recommended framework only when its advancement method is currently executable by the Beta 2 XP runtime; otherwise the matching preserved legacy XP ladder remains the fallback. This is deliberate, not a silent claim that practice/examination/trial primary advancement is already playable.

## Regression and build verification

- All 32 `tests/*.mjs` scripts passed.
- 93 JavaScript/MJS files passed `node --check`.
- `node build.mjs` produced the standalone HTML artifact.
- The standalone HTML smoke test passed: all include markers expanded, assembled module syntax passed, and campaign/storage/creation/progression smoke checks passed.
- The source ZIP is checked for integrity after packaging.

## Boundaries / remaining work

- No full interactive browser acceptance or Android-device acceptance is claimed in this report.
- Automated tests exercise progression APIs and source integration, not every possible campaign narrative path.
- XP-based primary progression is still the only primary method wired to the current Beta 2 gameplay runtime. Practice, resource-cost, achievement, examination, trial, recognition, hybrid and manual methods remain registered for the later gameplay engine.
- Social rank updates now have a callable runtime adapter; automatic promotion/demotion detection from story events remains a later gameplay integration task.

## Artifacts

- `dist/UWE-v2.0-beta2-phase-F1-progression-qa.html`
- `UWE-v2.0-beta2-phase-F1-progression-qa-source.zip`
- `PHASE-F1-PROGRESSION-QA-REPORT.md`
- `phase_f1_results/test-results.txt`
