# RGS R8.3 — Viewer-scoped legitimacy assessment

**Status:** Implemented; pending regression verification.  
**Branch:** `src-r4.6`

## Change

Added `rgsGetLegitimacyAssessmentForViewer(S, assessmentId, viewerCharacterId)`. The existing administrative getters remain unchanged for simulation and management use.

The viewer-scoped getter:
- denies private assessments to characters who are neither the recorded actor nor the assessed child, unless the character has explicit knowledge of the assessment;
- honours explicit `unaware` knowledge;
- removes secret parentage facts from the viewer-facing snapshot;
- limits partnership facts to relationships whose parentage is visible;
- withholds the aggregate legitimacy status and matched rule when underlying facts are hidden, returning an explicit `unknown` projection instead.

Canonical assessment records and historical fact snapshots are not mutated.

## Regression coverage

Extended `tests/rgs-r4-legitimacy-check.mjs` to check private assessment access, explicit knowledge, secret parentage redaction, withholding of the aggregate outcome, and JSON save/reload normalization of viewer knowledge and redaction.

## Verification boundary

Node regression tests and the generated standalone HTML/source packages are CI-verified when the corresponding workflow completes. Browser UI, save/reload persistence in an actual browser, and Android WebView remain separate acceptance tasks.
