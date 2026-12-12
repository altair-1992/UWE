# Phase I5 — Batch 7 Report and Automated Acceptance Closure

**Branch:** `src-r4.6`  
**Tested commit:** `cf1f52bb8b6419912a1ac32f25495d3f6f3a2d0c`  
**Workflow:** [UWE RGS source build #267](https://github.com/altair-1992/UWE/actions/runs/48984016145) — success  
**Artifact:** [UWE-v2.0-beta2-Phase-I5-Integration-build](https://github.com/altair-1992/UWE/actions/runs/48984016145/artifacts/16620926450)  
**Artifact ID:** `16620926450` · **Size:** 20,029,183 bytes · **Expires:** 2027-01-11

## I5.6 — Extended long-duration profile

Extended the actual-engine large-world test with a ten-year elapsed-time scenario using the maximum 90-day catch-up window.

The synthetic campaign contains 400 NPCs, 30 settlements, 90 resource stocks and 100 trade routes. The test verifies:
- Exactly 360 background ticks are processed for the 90-day catch-up window at six-hour intervals.
- Calendar aging advances across the full ten in-world years even though background catch-up work is capped.
- The simulation cursor reaches the requested target and remains monotonic.
- Activity and chronicle collections remain bounded.
- Generated records remain proportional to the capped tick count.

**Observed CI profile:** 554 ms for the ten-year bounded catch-up; the smaller two-day profile completed in 23 ms. These are synthetic GitHub-hosted runner measurements, not physical-device benchmarks.

## I5.7 — Automated beta integration acceptance

Run #267 completed successfully, including:
- RGS regression suite.
- Creation Studio and modifier preset checks.
- Phase I3 and I4 CreationDraft, migration, save/import, rollback and persistence contracts.
- I5 integration, runtime simulation/composition, 1,224-pair compatibility matrix and override semantics.
- I5 relationship event continuity.
- I5 player-facing diagnostics and both large-world performance profiles.
- Standalone HTML build.
- Lightweight headless Chromium smoke test confirming the application mounted and rendered.
- Native IndexedDB transaction/reconnect acceptance.
- Multi-context IndexedDB upgrade/recovery acceptance.
- Cross-tab save-conflict acceptance.
- Standalone application and complete source ZIP packaging/upload.

No Playwright was introduced.

## I4 browser harness follow-up

The multi-context upgrade test now holds an older IndexedDB connection open after receiving `versionchange`, verifies that the upgrade remains pending, then closes the older connection and verifies the upgrade resumes. Run #267 confirms the blocked notification, version-change handling, schema continuity and existing data preservation.

## Phase I5 decision

**Phase I5 implementation and automated CI acceptance are complete for the defined source/build scope.**

The phase does not claim:
- Physical Android or target WebView acceptance.
- Real-device memory/render performance.
- Live AI-provider acceptance with owner-supplied credentials.
- Compatibility with a representative owner-supplied historical-save corpus.

Those remain external release/field-acceptance gates and must be recorded separately before final v2.0 release approval.

## Artifact integrity

- Workflow run: [#267](https://github.com/altair-1992/UWE/actions/runs/48984016145)
- Artifact ID: `16620926450`
- SHA-256: `4628bd7e626ddcbe6b38a916c08bf11a0e3ae5309e84f7aad44af85431775ff5`
- Artifact contains the standalone HTML, source ZIP and RGS regression log/status.
