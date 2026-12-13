# RGS R7.7 — Integration & Consistency Audit

## Purpose
R7.7 adds a read-only campaign integrity audit across the canonical RGS records. It is exposed from the character relationship dossier as **RGS Integrity Audit**.

The audit does not migrate, repair, delete, normalize or otherwise mutate campaign data. It reports findings for developer review.

## Coverage
- Relationship records: stable character references, self-links and duplicate active relationship keys.
- Parentage: parent/child references, self-parentage, duplicate active parentage, evidence references and active ancestry cycles.
- Parentage claims: child/parent references, target parentage and evidence references.
- Character knowledge: knowledge owner and fact identifiers, including evidence references where explicitly typed.
- Evidence: source, recorder, custodian and delegated-access character references.
- Rumours: creator, evidence, correction links, transmission senders and recipients.
- Inheritance: claimant, subject, house and title references.
- Succession: title-to-house links, current and historical holders, assessment subjects/candidates, ruling-to-assessment links and successors.
- Legitimacy assessments: character and house references where those fields are present.
- Event journals: duplicate event IDs, unresolved event actors and pending events already present in the durable journal.

## Implementation
- `engine/relationship-audit.js` — `rgsRunIntegrityAudit(S, options)`
- `app/rgs-integrity-audit-panel.js` — read-only audit results panel
- `app/character-relationship-dossier.js` — audit entry point
- `main.js` — module inclusion
- `tests/rgs-r7.7-integrity-audit-check.mjs` — clean-state, duplicate, cycle, missing-owner, duplicate-event and no-mutation checks

## Verification performed
- JavaScript syntax parsing: passed for audit engine, audit panel, knowledge/evidence manager, dossier and main bundle.
- Test-file syntax parsing: passed for the R7.6 manager check and R7.7 audit check.
- R7.7 audit test logic executed in an isolated JavaScript harness: passed.
- R7.6 knowledge/evidence manager integration test logic executed in an isolated JavaScript harness: passed.
- Behavioral audit probes confirmed clean state, duplicate relationship detection, ancestry cycle detection, unknown knowledge-owner detection, duplicate event detection and non-mutation.

## Not yet accepted
- Full project Node test suite has not been run.
- Full application build and deterministic rebuild have not been run.
- Actual Chromium/browser interaction has not been completed.
- Mobile/Android acceptance has not been completed.
- Representative campaign save/reload and migration round-trip have not been completed.
- This increment does not close the historically reported Link Party Member defect.

## Acceptance status
R7.7 implementation checkpoint committed to `src-r4.6`. The audit is a diagnostic tool, not a repair or migration mechanism. Findings must be reviewed before any corrective data changes are made.


## Subsequent B2-R acceptance update (2026-12-13)

The repository regression runner executed all 35 discovered RGS tests in GitHub Actions workflow `49069789666`: **35 passed, 0 accepted baseline exceptions, 0 unaccepted failures**. This includes this increment's regression test and the later R7/R8 integration, persistence and knowledge-boundary checks. The RGS runner has since been changed from `continue-on-error` to a blocking CI step (commit `578e7405318994e302b8062e7ecc03b33d68dbfe`).

The standalone application smoke test and native IndexedDB transaction/reconnect acceptance also passed in that workflow. Full interactive browser testing, Android/WebView acceptance, representative owner historical-save migration and live-provider privacy checks remain external release gates; the automated result does not claim those manual gates are complete.
