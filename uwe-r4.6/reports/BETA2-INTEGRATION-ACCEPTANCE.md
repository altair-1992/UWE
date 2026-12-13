# Beta 2 — Integrated Release Candidate Acceptance

**Branch:** src-r4.6  
**Status:** Automated integration acceptance passed; manual/platform and campaign-specific activation gates remain before release.

## Acceptance baseline

Workflow 49070144325 completed successfully on the current integration branch with blocking RGS and H5 regression gates.

### Relationship systems
- 35 discovered RGS Node tests passed.
- 0 accepted baseline exceptions.
- 0 unaccepted failures.
- RGS regression is a blocking CI step.

### Modular content and libraries
- 27 H5 migration/package tests passed.
- 0 H5 failures.
- Presentation JSON Schema: 225 packages valid, 0 errors.
- 172 authored H5.6 packages passed descriptor, payload, hash, strict schema, dependency, reference and package-loader integration checks.
- 3,827 mechanical decision slots resolved; generated legacy completions remain review-gated.
- All 172 authored packages remain experimental and 0 are campaign-selectable by default pending explicit campaign-context approval.

### Creation Studio and gameplay integration
- I1–I9 semantic Creation Studio contracts passed, including draft lifecycle, starting situation, special advantages, narrative preferences and review/launch.
- B2-I2 variant-specific modifier recommendations and custom preset persistence passed.
- Campaign builder and campaign launch/rollback tests passed.
- I5 runtime simulation, relationship event continuity, diagnostics and bounded performance checks passed.
- I6–I8 IndexedDB campaign save/reload preserves affiliations, relationships, resources, special advantages and narrative preferences.

### Build and browser persistence
- Standalone HTML build passed.
- Headless Chromium application smoke test passed.
- Native IndexedDB transaction-abort, atomic replacement, stale-revision rejection and reconnect tests passed.
- Multi-context blocked-upgrade and stale-tab compare-and-write checks passed.

## Release limitations and external gates

Automated acceptance does not equal public release readiness. The following still require explicit field/owner acceptance:

1. Full-browser interactive test of Link Party Member through Creation Studio, campaign launch and relationship dossier inspection.
2. Android WebView/mobile layout, storage and reconnect acceptance.
3. Representative historical owner-save migration, export/import and recovery round-trips.
4. Live AI-provider testing for action validation, prompt consistency and relationship/evidence/rumour knowledge privacy.
5. Campaign-specific approval and activation of any H5.6 experimental content packages; no blanket activation is permitted.
6. Long-duration campaign balance and performance checks for any newly activated mechanics.

## Decision

**Beta 2 automated integration acceptance is closed on src-r4.6.** The branch has blocking RGS and H5 suites, Creation Studio/campaign launch regression, standalone smoke and native IndexedDB acceptance. It is an integration release-candidate baseline, not a claim that Android, live-provider, historical-owner-save or manual UI release gates are complete.

## Final integrated artifact

The labeled Beta 2 integration candidate was packaged by workflow `49070332629` from commit `af32a9ee`; artifact: `UWE-v2.0-beta2-Integration-RC-build` (ID `16658055418`). It contains the standalone HTML and source ZIP. This is an automated integration candidate, not a public release approval; the external gates above remain open.
