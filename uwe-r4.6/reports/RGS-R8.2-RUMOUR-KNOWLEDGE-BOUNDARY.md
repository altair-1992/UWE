# RGS R8.2 — Rumour Listing Knowledge-Boundary Audit

## Finding
The R8 secrecy audit identified a disclosure defect in `rgsListRumours`.

The function applied the character-knowledge filter only after the secret-visibility filter, but its previous implementation allowed the knowledge check to be bypassed by passing `includeSecret: true`. The Knowledge & Evidence Manager calls the listing function with both a character ID and `includeSecret: true`. As a result, a character-scoped view could include secret rumours that the selected character had never learned.

This violated the RGS invariant that character knowledge is distinct from world truth and that characters must not magically know hidden facts.

## Production change
Updated:
- `engine/relationship-rumours.js`

The character-specific knowledge check now remains mandatory whenever a `characterId` is supplied. `includeSecret: true` only overrides the default secrecy-level filter; it does not grant knowledge to a character.

An unscoped internal query may still explicitly request secret rumours with `includeSecret: true`. This is intentionally distinct from a character-facing projection.

## Regression coverage
Added:
- `tests/rgs-r8.2-rumour-knowledge-boundary-check.mjs`

Assertions cover:
- An uninformed character cannot list a secret rumour in the default view.
- An uninformed character cannot list it when `includeSecret: true` is supplied.
- The custodian and explicitly informed recipient can list it in the secret-inclusive character view.
- An unscoped internal query excludes secret rumours by default and includes them only with the explicit override.
- No knowledge record is implicitly granted by listing.

## Verification status
- Source-level change committed to `src-r4.6`.
- The new R8.2 regression test passed in GitHub Actions under Node 22.
- The full existing RGS runner executed 31 tests: 28 passed and 3 failed. The failures are in the other R7.4 social-history, R7.5 relationship-manager and R7.8 integration-audit checks; none is the new R8.2 test. These failures remain open and are not attributed to this change without further investigation.
- The application HTML builder completed successfully and generated all three configured standalone HTML outputs.
- Real-browser and Android WebView acceptance remain open.

## Remaining R8 audit
Continue with evidence disclosure and assessment, event/history projections, NPC reactions and social consequences, and dynasty/succession summaries. In each case, preserve the distinction between public knowledge, character-specific knowledge, and trusted world-truth inspection.


## Subsequent B2-R acceptance update (2026-12-13)

The repository regression runner executed all 35 discovered RGS tests in GitHub Actions workflow `49069789666`: **35 passed, 0 accepted baseline exceptions, 0 unaccepted failures**. This includes this increment's regression test and the later R7/R8 integration, persistence and knowledge-boundary checks. The RGS runner has since been changed from `continue-on-error` to a blocking CI step (commit `578e7405318994e302b8062e7ecc03b33d68dbfe`).

The standalone application smoke test and native IndexedDB transaction/reconnect acceptance also passed in that workflow. Full interactive browser testing, Android/WebView acceptance, representative owner historical-save migration and live-provider privacy checks remain external release gates; the automated result does not claim those manual gates are complete.
