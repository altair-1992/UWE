# RGS R8.3 — Dynasty and Succession Projection Knowledge Boundary

**Status:** Implemented; pending CI verification.  
**Branch:** `src-r4.6`

## Defect

A character could be allowed to see a succession assessment while some inheritance claims contributing to that assessment remained private. Rendering every candidate and the assessment's aggregate outcome could disclose a hidden claimant or imply a result that depended on claims the viewer had not learned.

## Change

The dynasty overview now projects only candidates whose underlying inheritance claim is visible to the selected character. It resolves candidate-to-claim linkage by stable claim ID, with a conservative claimant/subject/house/title fallback for older assessment records.

When one or more candidate claims are not visible:
- hidden candidate identities, outcomes and reasons are omitted;
- the assessment outcome is replaced with `unknown`;
- any provisional successor is withheld;
- the UI explicitly marks the assessment as partially redacted.

This does not alter canonical claims, assessments, rulings or title ownership. The management interface remains an administrative view; this restriction applies to the character-facing dynasty overview.

## Regression coverage

Extended `tests/rgs-r7.3-dynasty-overview-check.mjs` so a known assessment includes both a visible claim and a hidden claim. The test asserts that the hidden claimant and private reasoning are not rendered, the aggregate outcome is withheld, and the visible candidate remains available.

## Verification boundary

CI builds the standalone HTML and packages the complete source tree. Browser interaction, real save/reload persistence and Android WebView acceptance remain separate checks and are not implied by the Node regression suite.
