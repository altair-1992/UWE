> **Superseded by RGS R2.1.** The R2 remediation described below was incomplete: the Link Party Member action still created a blank row that CreationDraft normalisation removed on repaint. R2.1 fixes this by creating a complete target-linked record and reciprocal profile entry, and expands person-relative relationship roles. See `RGS-R2.1-PARTY-RELATIONSHIP-REMEDIATION-REPORT.md` for the corrected implementation and current verification results.

# UWE Relationship & Genealogy System — R2 Implementation Report

**Project:** UWE v2.0 Beta 2  
**Increment:** RGS R2 — party-link persistence remediation and extended derived genealogy  
**Baseline:** RGS R1 source with the unified Stage 7 Starting Relationships editor  
**Status:** Source implementation, automated regression suite, syntax validation and deterministic build pass. Real-browser/device and historical-save acceptance remain pending.

## 1. Priority defect fixed — Link Party Member

The protagonist profile used by the Creation Studio relationship editor was reconstructed on each render. Its `relationships` property referenced `draft.protagonistRelationships`, but the draft field was not initialised before the temporary profile was created. When it was absent, the editor assigned an empty array only to that temporary object. Adding a link then triggered a repaint, reconstructed the protagonist profile and discarded the newly-added row. This made the Link Party Member control appear non-functional for the protagonist.

R2 fixes the underlying state ownership:

- `draft.protagonistRelationships` is initialised as a persistent draft array before the temporary protagonist profile is constructed.
- The protagonist editor now always edits that draft-owned array.
- Additional player-character and companion profiles receive stable IDs before the relationship picker is built.
- The picker roster is derived from the exact profile objects passed to the reciprocal synchronizer, avoiding mismatches between fallback picker IDs and profile IDs.
- Reciprocal synchronization validates both source and target identities and rejects self-links.
- New relationship row IDs include a random component to reduce same-millisecond collisions.
- Campaign creation already transfers the protagonist relationship rows into the protagonist character profile; regression coverage now verifies that hand-off and canonical RGS import.

## 2. Party-link regression coverage

The new `tests/rgs-r2-party-link-and-genealogy-check.mjs` verifies:

- persistent protagonist relationship draft ownership;
- exact shared profile/picker identity mapping;
- protagonist-to-companion and protagonist-to-additional-player linking;
- reciprocal record creation and removal;
- self-link rejection;
- campaign profile hand-off;
- canonical RGS import;
- JSON save/reload and RGS normalisation preserving the link.

## 3. Extended genealogy projections

Direct parentage records remain canonical truth. R2 adds a rebuildable genealogy index and derived query APIs:

- `rgsGetGenealogyIndex(S)` — indexes active parentage and spouse edges without storing derived kinship as canonical facts.
- `rgsGetCousins(S, characterId)` — derives first cousins through shared grandparents and the parents' sibling relationships.
- `rgsGetStepRelations(S, characterId)` — derives step-parents, step-children and step-siblings from parentage plus spouse edges.
- `rgsGetInLaws(S, characterId)` — derives spouse-family, sibling-in-law and child-in-law sets.
- `rgsGetKinshipSummary(S, characterId)` — combines parents, children, siblings, ancestors, descendants, cousins, step-relations and in-laws.

The index is held in a runtime `WeakMap`, not in campaign state. It rebuilds after load and invalidates when either genealogy or relationship projection revisions change. This is important because spouse changes affect step-family and in-law results even when parentage itself has not changed.

Existing parentage types continue to distinguish biological, adoptive, legal, social, foster, guardian and step relationships. Existing cycle prevention and explicit identity resolution remain in force. Full and half siblings are distinguished by comparing complete direct-parent sets; no separate stored sibling truth is introduced. Stepchildren are children of a spouse who are not also children of the focal character; a child’s spouse is correctly treated as an in-law, not a stepchild.

## 4. Files changed

- `main.js` — persistent protagonist relationship draft, stable party profile IDs, picker identity alignment, collision-resistant link IDs.
- `data/creation-draft.js` — stricter reciprocal relationship helper validation.
- `engine/genealogy-engine.js` — rebuildable kinship index, cousin/step/in-law/summary query APIs.
- `build.mjs` — standalone RGS build output renamed to `UWE-v2.0-beta2-RGS-R2.html`.
- `tests/rgs-r2-party-link-and-genealogy-check.mjs` — new R2 regression and domain tests.

## 5. Verification

| Check | Result |
|---|---:|
| Repository test scripts under `tests/` | **95/95 passed** |
| JavaScript and MJS syntax checks | **200/200 passed** |
| RGS R0 domain tests | Passed |
| RGS R1 contract tests | Passed |
| Unified Creation Studio relationship tests | Passed |
| R2 party-link persistence and genealogy tests | Passed |
| Source build | Passed |
| Consecutive deterministic rebuild | Passed |
| Build SHA-256 | `f191fe2eaf3486a4f906b5fad1ce2abaf1fdab1f3d9346bf627ffc1831f8704e` |

## 6. Acceptance boundaries

The automated tests include source-level assertions and Node runtime harnesses. They do not substitute for a real browser interaction session. The previous headless Chromium attempt timed out; R2 does not claim browser acceptance. Physical-device testing, representative historical-save migration/round-trip, undo/redo interaction and live provider/AI acceptance remain pending.

The genealogy work in this increment provides derived engine queries. A full interactive family-tree/dynasty presentation remains a later UI milestone. R1's browser/device acceptance limitations are still open and should be completed before a release-acceptance claim.
