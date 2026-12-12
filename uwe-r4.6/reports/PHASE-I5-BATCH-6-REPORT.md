# Phase I5 — Batch 6 Report

**Branch:** `src-r4.6`  
**Tested commit:** `1de6b764720c80c6551e500884cda030ebaf5c4c`  
**Workflow:** [UWE RGS source build #263](https://github.com/altair-1992/UWE/actions/runs/48983758169) — success  
**Artifact:** `UWE-v2.0-beta2-Phase-I5-Integration-build`  
**Artifact ID:** `16620254107` · **Size:** 20,028,727 bytes · **Expires:** 2027-01-11

## I5.5 — Player-facing simulation diagnostics

Added a compact diagnostics section to the World screen showing:
- Total processed background-simulation ticks.
- Pending campaign relationship events.
- Non-negative lag between world time and the simulation cursor.
- Last recorded relationship simulation cycle counts, when available.
- Both world time and simulation cursor timestamps.

The panel reports queue counts and aggregate summaries only. It does not render secret/private event payloads or the event journal's underlying content. It also explains when there are pending events and when no cycle summary exists.

## I5.6 — Large-world bounded-work profile

Added `tests/phase-i5-diagnostics-performance-check.mjs` and registered it in CI.

The fixture loads the actual world-simulation engine and exercises:
- 400 known NPCs.
- 30 settlements.
- 90 resource stocks.
- 100 trade routes.
- One elapsed in-world year with a two-day catch-up cap and six-hour intervals.

Acceptance asserts exactly eight simulation ticks, monotonic cursor advancement, no permanent NPC invention, bounded event/chronicle collections, valid bounded resource stock and prices, and route processing at the final permitted catch-up tick.

**Observed CI profile:** 21 ms for the fixture on the GitHub Actions runner. This is a repeatable synthetic baseline, not a claim about physical mobile-device performance.

## I4 browser harness stability follow-up

The same workflow exposed an assumption in the multi-context IndexedDB upgrade harness: it required the browser to dispatch `onblocked` within a fixed two-second window. The harness now explicitly observes the older context's `versionchange` notification, verifies that the upgrade remains pending while that connection is held open, and verifies that closing the older context allows the upgrade to finish. The `onblocked` callback is still recorded when delivered, but is no longer the only proof that the old connection held the upgrade.

This is a test-harness correction; no production storage behavior was changed.

## CI acceptance — Run #263

All workflow steps passed:
- RGS regression suite.
- Creation Studio, modifier, I3, I4 and I5 contracts.
- I5 runtime composition/simulation fixtures and 1,224 foundation/modifier compatibility pairs.
- Relationship event continuity.
- New player-facing diagnostics and large-world performance fixture.
- Standalone HTML build.
- Lightweight headless Chromium application mount smoke test.
- Native IndexedDB transaction/reconnect acceptance.
- Multi-context IndexedDB upgrade/recovery acceptance.
- Cross-tab campaign save-conflict acceptance.
- Standalone HTML and source ZIP packaging/upload.

No Playwright was added.

## Remaining I5 work

I5 is **not complete**. Remaining:
1. I5.6 — longer multi-day economy, trade-route, NPC-development and relationship-cascade profiles, with baselines for larger campaign sizes.
2. I5.6 — real Android/WebView and mobile memory/render stability checks; these remain manual.
3. I5.7 — final beta integration acceptance, including full regression and final limitations/release report.
4. External acceptance — owner-supplied historical-save corpus, physical Android devices and live AI-provider credentials remain outside CI and must not be claimed as tested.

## Artifact details

- Workflow run: [#263](https://github.com/altair-1992/UWE/actions/runs/48983758169)
- Artifact ID: `16620254107`
- SHA-256: `9db69a5529db501e18dee31be357e460932ea4f7beac16d9a869c90d3466430e`
- The artifact contains the standalone HTML application, source ZIP and RGS regression log/status.
