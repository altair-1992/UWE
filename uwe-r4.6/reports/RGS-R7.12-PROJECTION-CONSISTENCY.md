# RGS R7.12 — Character Dossier, Family Tree and Kinship Projection Consistency

## Finding
The projection audit found a secrecy-boundary defect in the shared genealogy/kinship layer.

Canonical parentage and spouse facts could be marked secret, but several derived query paths did not consistently honor that visibility:
- The genealogy index included secret parentage and spouse edges in its default cache.
- Ancestor and descendant traversal included secret parentage by default.
- Sibling, cousin and in-law helpers did not consistently propagate the explicit `includeSecret` option.
- Declared sibling/cousin relationship facts could enter derived kinship without a secrecy check.
- The family tree rendered secret parentage records and included them in its direct-parentage/direct-child counts.
- The dossier's direct parentage display already applied a knowledge gate, but its derived kinship network depended on the leaking shared query layer.

This meant a secret fact could be exposed indirectly even when the direct relationship row was hidden.

## Production changes
Updated:
- `engine/genealogy-engine.js`
- `engine/relationship-kinship.js`
- `app/family-tree.js`

Behavior now:
- Default genealogy and kinship queries exclude records with `secrecy.level === 'secret'`.
- Explicit `{ includeSecret: true }` opts into secret records for trusted/internal query contexts.
- The genealogy index cache key distinguishes secret-inclusive and default projections.
- Ancestor, descendant, sibling, cousin, step-family and in-law helpers propagate visibility options consistently.
- Declared sibling and cousin facts are also secrecy-filtered.
- Family Tree filters secret parentage and secret parentage claims before rendering cards, historical rows or counts.
- Dossier derived kinship uses its existing default non-secret query; its direct parentage display retains its existing knowledge gate.
- Canonical records are not modified by read-only projections.

No duplicate relationship or genealogy store was introduced.

## Regression test added
`tests/rgs-r7.12-projection-consistency-check.mjs`

It composes the actual RGS engine modules with the actual dossier and family-tree UI modules. It verifies:
- Public and secret parentage facts.
- Default versus explicit secret-inclusive ancestor and descendant queries.
- Default versus explicit secret-inclusive direct kinship.
- Parentage-derived siblings.
- Declared secret sibling and cousin facts.
- Cousin list behavior.
- Secret spouse and step-family derivation.
- In-law query behavior with and without explicit secret inclusion.
- Kinship network default visibility.
- Alternating default/secret-inclusive queries to exercise caches.
- Family tree hides secret names, claims and counts while showing public family.
- Character dossier hides secret-derived kinship while retaining public family facts.
- Read-only projection behavior.

## Verification performed
Source was retrieved from branch `src-r4.6` after the production commits.
- Syntax checks: genealogy engine, kinship engine, family tree, dossier and regression test module passed.
- Isolated runtime harness using the actual RGS engine and UI source: all 26 visibility and projection assertions passed.
- Confirmed default queries hide secret facts and explicit `includeSecret: true` queries can retrieve them.
- Confirmed family tree direct parentage count excludes secret records.
- Confirmed dossier and family tree both render public parentage and suppress secret test fixtures.

The harness ran in the tool execution runtime using an in-memory DOM shim. It is not a real browser, Android WebView, or full repository Node test-suite run.

## Remaining acceptance
- Run the committed regression test using the repository's Node test runner.
- Run existing R7.1–R7.4 and R7.7–R7.11 tests as a full regression set.
- Verify behavior in a real browser with actual campaign data and role/knowledge contexts.
- Verify Android WebView rendering and interaction.
- Review other secrecy-bearing projections (rumours, evidence, reactions and dynasty records) in a separate focused audit.

## Status
R7.12 secrecy-aware projection consistency fix committed to `src-r4.6`. Source-level checks and isolated runtime projection assertions pass. Browser and full-suite acceptance remain open.
