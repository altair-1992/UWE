# Phase I5 — Integration, Simulation Reliability and Gameplay Readiness

**Branch:** `src-r4.6`  
**Baseline:** Phase I4 completion commit `bea052fb1ed385317e10d5ec99899f5d38dfa328`  
**Execution model:** grouped implementation batches; standalone HTML and source ZIP remain required build outputs.  
**Browser testing:** retain lightweight Node + Chromium DevTools Protocol smoke tests; do not add Playwright.

## Objective

Make the existing UWE systems behave as one coherent engine before expanding gameplay scope. I5 prioritizes integration correctness, deterministic simulation, modifier/composition validation, campaign continuity, diagnostics, and release confidence. It must not imply that narration directives are executable mechanics unless a real state model and consumer exist.

## Stage plan

| Stage | Scope | Exit evidence |
|---|---|---|
| I5.1 Integration baseline | Map runtime entry points and data contracts across composition, simulation, campaign persistence, save import, and relationship systems. Identify duplicate owners and unconsumed declarations. | Source-backed integration matrix and executable contract checks. |
| I5.2 Simulation correctness | Verify elapsed-time bounds, repeat-call behavior, catch-up caps, aging, settlement economy, and deterministic outcomes. Fix demonstrated defects only. | Deterministic fixtures, boundary tests, and regression evidence. |
| I5.3 Composition and modifier integrity | Verify foundation/modifier identity, prerequisite/conflict severity, parameter handling, override transparency, and effect-consumer boundaries. | Compatibility matrix and pairwise/negative tests. |
| I5.4 Campaign/relationship continuity | Trace authoritative relationship state through campaign turns, events, save/load, and historical records. | Round-trip and transition tests preserving stable IDs and lifecycle state. |
| I5.5 Diagnostics and player feedback | Surface validation issues, simulation summaries, event provenance, and actionable recovery messages without exposing secrets. | UI contracts and representative scenario walkthroughs. |
| I5.6 Performance and device stability | Profile large worlds and long sessions; check memory growth, render churn, mobile layout and target WebView behavior. | Repeatable performance baselines plus explicitly recorded manual device results. |
| I5.7 Beta integration acceptance | Run full regression, standalone build, source packaging, smoke test, persistence checks, and final limitations report. | Green automated workflow and downloadable build/source artifacts. |

## First grouped implementation batch

### I5.1 — integration contracts
- Pin the existing canonical composition resolver, elapsed-world simulation entry point, save import preflight, and IndexedDB campaign transaction boundary.
- Assert that source files retain these boundaries and that save import validates state and record collections before replacing campaign data.
- Keep narration/provider configuration separate from authoritative simulation state.

### I5.2 — simulation boundary audit
- Verify that elapsed simulation clamps target time and catch-up intervals.
- Verify that background simulation can be disabled without skipping calendar aging.
- Verify that settlement economy uses bounded stock values and avoids reapplying an already processed minute.
- Treat these as source contracts until deterministic runtime fixtures exercise real state.

### I5.3 — composition integrity audit
- Verify unique foundation/modifier IDs and resolver presence.
- Verify prerequisite/conflict metadata remains available to the resolver.
- Verify warning and compatibility outputs remain distinguishable.
- Do not invent executable mechanics for declarations without a consumer.

## Acceptance policy
- Every fix must include a regression test and preserve existing save compatibility.
- Source-pattern checks are structural evidence, not proof of runtime correctness.
- Do not claim physical Android/WebView, live-provider, or owner-supplied historical-save corpus acceptance unless those tests actually run.
- Build standalone HTML and source ZIP after each completed batch.
- Do not introduce Playwright.


## Progress update — Batch 6

- I5.1–I5.4: completed in Batches 1–5 with source contracts, runtime simulation/composition fixtures, the 1,224-pair compatibility matrix, relationship event continuity and campaign/RGS bridge tests.
- I5.5: player-facing World-screen diagnostics are implemented. The panel exposes aggregate tick, pending-queue, cursor-lag and social-cycle information without rendering private event payloads.
- I5.6: a synthetic large-world bounded-work profile is now part of CI. The current fixture covers 400 NPCs, 30 settlements, 90 resource stocks and 100 trade routes; it processed eight capped ticks in 21 ms on the GitHub Actions runner.
- I4's multi-context IndexedDB browser harness received a stability correction and passed in the same workflow.
- Latest automated acceptance: [workflow run #263](https://github.com/altair-1992/UWE/actions/runs/48983758169), tested commit `1de6b764720c80c6551e500884cda030ebaf5c4c`. Standalone HTML and source ZIP packaging passed.
- Remaining: broader long-duration scenario profiles, manual Android/WebView and mobile performance acceptance, then I5.7 final beta integration acceptance. Owner-supplied historical saves and live provider credentials remain external acceptance inputs.


## Final automated acceptance update — Batch 7

**Status: I5 implementation and automated CI acceptance complete.**

- I5.6 extended the synthetic large-world profile to a ten-year elapsed-time request with a 90-day catch-up cap: 400 NPCs, 30 settlements, 90 resource stocks, 100 trade routes and 360 bounded ticks. The run completed in 554 ms on the GitHub Actions runner; the two-day profile completed in 23 ms.
- I5.7 full automated beta integration gate passed in [workflow run #267](https://github.com/altair-1992/UWE/actions/runs/48984016145), including RGS, I3/I4/I5 contracts, standalone build, lightweight Chromium smoke, IndexedDB transaction/reconnect, multi-context upgrade/recovery, cross-tab conflict and packaging.
- Artifact: [UWE-v2.0-beta2-Phase-I5-Integration-build](https://github.com/altair-1992/UWE/actions/runs/48984016145/artifacts/16620926450), artifact ID `16620926450`.
- The multi-context IndexedDB acceptance harness now verifies a live older connection receives `versionchange`, holds the upgrade pending, and permits the upgrade to resume after explicit close.
- Phase I5 is closed for source implementation and automated CI acceptance. Physical Android/WebView, real-device performance, live-provider and owner-supplied historical-save-corpus checks remain external release gates; they are not represented as passed.
- Full evidence: `reports/PHASE-I5-BATCH-7-ACCEPTANCE-REPORT.md`.
