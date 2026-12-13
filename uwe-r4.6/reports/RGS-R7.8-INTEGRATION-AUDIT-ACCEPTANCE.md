# RGS R7.8 — Integration and Audit Acceptance

## Scope
R7.8 strengthens the R7.7 diagnostic checkpoint with an acceptance test that composes the real RGS schema/identity module with the audit engine and exercises the actual audit panel entry point.

This is not a replacement for end-to-end campaign acceptance and does not claim the historical Link Party Member defect is resolved.

## Added test
`tests/rgs-r7.8-integration-audit-acceptance-check.mjs`

The test covers:
- A newly initialized canonical RGS state passing with no errors.
- Read-only audit behavior against campaign state.
- Duplicate active relationship detection.
- Active parentage cycle detection.
- Unknown knowledge owner detection.
- Invalid evidence recorder detection.
- Invalid rumour creator and missing rumour evidence detection.
- Duplicate durable event ID detection.
- Malformed/missing RGS stores being rejected.
- Audit panel rendering and error summary display.
- Main bundle include wiring for audit engine and panel.
- Character dossier action wiring.

The test uses the actual `relationship-schema.js`, `relationship-audit.js`, and `rgs-integrity-audit-panel.js` source rather than replacing the identity resolver with a stub.

## Verification performed for this checkpoint
- Syntax parsing: schema, audit engine, audit panel, main bundle, dossier and new test file passed.
- Isolated runtime composition: fresh RGS state passed.
- Defect fixtures: all seven expected finding classes were detected.
- UI panel: rendered and displayed the expected audit title and error state.
- Wiring: module includes and dossier action were present.

These checks were run in an isolated JavaScript runtime harness using source fetched from the branch. They are not evidence of a full Node test-suite run or real-browser acceptance.

## Outstanding acceptance
- Run the test with the repository's Node runtime and full regression suite.
- Run the complete application build and deterministic rebuild.
- Exercise the dossier and audit controls in a real browser.
- Perform campaign save/reload and historical migration round-trip.
- Reproduce and resolve the reported Link Party Member failure through the complete Creation Studio -> launch -> canonical RGS -> persistence path.
- Perform Android/mobile acceptance.

## Status
R7.8 test and report committed to `src-r4.6`. RGS integration remains partially verified; full application acceptance is still open.


## Subsequent B2-R acceptance update (2026-12-13)

The repository regression runner executed all 35 discovered RGS tests in GitHub Actions workflow `49069789666`: **35 passed, 0 accepted baseline exceptions, 0 unaccepted failures**. This includes this increment's regression test and the later R7/R8 integration, persistence and knowledge-boundary checks. The RGS runner has since been changed from `continue-on-error` to a blocking CI step (commit `578e7405318994e302b8062e7ecc03b33d68dbfe`).

The standalone application smoke test and native IndexedDB transaction/reconnect acceptance also passed in that workflow. Full interactive browser testing, Android/WebView acceptance, representative owner historical-save migration and live-provider privacy checks remain external release gates; the automated result does not claim those manual gates are complete.
