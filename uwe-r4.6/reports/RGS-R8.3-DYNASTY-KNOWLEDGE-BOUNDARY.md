# RGS R8.3 — Dynasty, Inheritance & Succession Knowledge Boundary

## Audit result

The character-facing dynasty overview previously rendered every inheritance claim and succession assessment from campaign state. Those records are world/campaign truth, but their presence in canonical state did not mean the protagonist or another character knew them.

The legitimacy engine is a world-truth evaluator: it derives legitimacy from canonical parentage, partnership and recognition inputs. It does not itself grant a character knowledge record. Succession assessments can snapshot those legitimacy results, so the character-facing projection must be gated before showing an assessment or its candidate reasons.

## Implemented

### Character-scoped dynasty overview

- `openRgsDynastyOverview({ characterId })` now renders claims and assessments from the selected character's knowledge perspective.
- The default viewer is `character:protagonist`.
- Claims use the stable knowledge fact ID `inheritance-claim:<claimId>`.
- Assessments use `succession-assessment:<assessmentId>`.
- Rulings use `succession-ruling:<rulingId>`.
- Knowledge states `known`, `suspected`, `believed` and `disputed` can expose a record. `unaware` suppresses it, including a generally public record.
- Public visibility means publicly accessible/recorded; it is not itself proof that a character personally learned the fact. An explicit character-specific `unaware` record takes precedence.
- Existing event-journal records are checked. A private/secret record is visible to its recorded author.
- An explicit private/secret record setting takes precedence over a public event-journal entry. Only legacy records without their own visibility field inherit event visibility.
- Assessment candidates and reasons are only rendered after the assessment itself passes the visibility check.

### Authoritative management surface

The Dynasty & House Management interface remains an administrative, canonical-record view. It is now explicitly labelled as such, to distinguish it from character-facing projections. This is intentional: campaign administration must still be able to inspect and repair authoritative records.

## Existing schema boundary — not silently redefined

The current house and succession-title records do not have a complete character-specific knowledge or public-recognition model. The overview continues to display house/title metadata as institutional campaign information. It does **not** infer house membership from ancestry, and it does not claim that institutional visibility equals character recognition.

A future explicit house/title recognition and knowledge contract is still needed before those records can be safely hidden or selectively disclosed. No new assumptions were inserted into the canonical data model in this increment.

## Regression

Updated `tests/rgs-r7.3-dynasty-overview-check.mjs` to verify:
- a character sees a claim and assessment they explicitly know;
- a different character does not see those private records without knowledge;
- secret claim/assessment content is not rendered;
- a public succession ruling remains visible;
- overview remains read-only.

The test is part of the full GitHub Actions regression run. Browser interaction and save/reload acceptance remain separate R8 gates.

## Files

- `app/dynasty-overview.js`
- `app/dynasty-management.js`
- `tests/rgs-r7.3-dynasty-overview-check.mjs`
- `reports/RGS-R8.3-DYNASTY-KNOWLEDGE-BOUNDARY.md`
- `reports/RGS-R8.3-DYNASTY-KNOWLEDGE-BOUNDARY.html`


## Subsequent B2-R acceptance update (2026-12-13)

The repository regression runner executed all 35 discovered RGS tests in GitHub Actions workflow `49069789666`: **35 passed, 0 accepted baseline exceptions, 0 unaccepted failures**. This includes this increment's regression test and the later R7/R8 integration, persistence and knowledge-boundary checks. The RGS runner has since been changed from `continue-on-error` to a blocking CI step (commit `578e7405318994e302b8062e7ecc03b33d68dbfe`).

The standalone application smoke test and native IndexedDB transaction/reconnect acceptance also passed in that workflow. Full interactive browser testing, Android/WebView acceptance, representative owner historical-save migration and live-provider privacy checks remain external release gates; the automated result does not claim those manual gates are complete.
