# Phase I5 Progress Report — Batch 2

**Branch:** `src-r4.6`  
**Scope:** I5.2 runtime simulation validation and I5.3 modifier composition validation  
**Status:** Implemented and automated CI accepted on 2026-12-12.

## Runtime tests added

`tests/phase-i5-runtime-simulation-composition-check.mjs` loads the actual composition and simulation source in isolated Node VM contexts and tests real functions rather than source text patterns.

- Known foundation with no modifiers resolves.
- Unknown modifier is rejected.
- A registered modifier with an unmet prerequisite is rejected.
- A registered conflicting modifier pair is rejected.
- Identical seeded worlds produce identical simulation outputs and state.
- Repeating the same elapsed target does not duplicate economy ticks or production.
- Disabling background simulation still advances calendar aging while leaving background economy ticks disabled.
- Catch-up configuration bounds the number of processed ticks.
- A stale/backward target cannot rewind the simulation cursor, lower NPC age, or make already-processed economy ticks eligible again.

## Defect found and fixed

The runtime audit identified a genuine monotonic-time defect: `simulateWorldElapsed` previously used the requested target directly and could move `lastSimulatedMinute` backwards when a stale caller supplied an earlier time. That could also make previously processed intervals eligible for replay and reduce calendar-derived NPC ages.

The simulation now uses the greater of the requested target and the existing simulation cursor. NPC aging, tick selection, and the final cursor therefore remain monotonic. A dedicated regression fixture covers this case.

## CI evidence

Run 237 (commit `21bf60ac055bf889ace7eb8199cdad43fa2d7c74`) passed:
- RGS regression suite: 35 passed, 0 accepted baseline exceptions, 0 unaccepted failures.
- Existing Creation Studio/modifier and I4 contracts.
- I5 source integration contracts.
- I5 runtime simulation/composition fixtures.
- Standalone HTML build and lightweight Chromium smoke test.
- IndexedDB transaction/reconnect, multi-context upgrade/recovery, and cross-tab save conflict checks.
- Standalone app and source archive packaging/upload.

Run 241 (commit `950e57451fa382ed1586582d00aa74fcaac62bce`) passed after the monotonic-time fix and regression case were included. All workflow steps completed successfully, including packaging.

## Confirmed latest CI result

- Workflow run: [UWE RGS source build #241](https://github.com/altair-1992/UWE/actions/runs/48980414254)
- RGS regression: 35 passed, 0 accepted baseline exceptions, 0 unaccepted failures.
- I5 source contracts and runtime fixtures: passed.
- Standalone build, headless Chromium smoke, native IndexedDB, multi-context upgrade/recovery, and cross-tab save-conflict checks: passed.
- Artifact: `UWE-v2.0-beta2-Phase-I5-Integration-build` (20,024,092 bytes; expires 2027-01-11).

## Remaining I5.2/I5.3 work

- Expand modifier compatibility tests across additional foundations and guided-warning cases.
- Add state-level tests for trade-route transfers, resource exhaustion and NPC development progression.
- Audit integration of composition mechanics with actual runtime consumers; authored directives must not be misrepresented as executable mechanics.
