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
