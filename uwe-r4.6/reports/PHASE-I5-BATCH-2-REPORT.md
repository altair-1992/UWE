# Phase I5 Progress Report — Batch 2

**Branch:** `src-r4.6`  
**Scope:** I5.2 runtime simulation validation and I5.3 modifier composition validation  
**Status:** Implemented; latest full CI run pending at report time.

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

Run 237 predates the monotonic-time source fix and its added regression case. A new workflow run is required to validate the latest commit before treating Batch 2 as fully accepted.

## Remaining I5.2/I5.3 work

- Expand modifier compatibility tests across additional foundations and guided-warning cases.
- Add state-level tests for trade-route transfers, resource exhaustion and NPC development progression.
- Audit integration of composition mechanics with actual runtime consumers; authored directives must not be misrepresented as executable mechanics.
