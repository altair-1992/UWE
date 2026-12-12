# RGS R7.2 — Interactive Multi-Generation Family Tree

## Scope
R7.2 adds a navigable family-tree view as a read-only projection of the canonical RGS parentage graph. It does not create a second genealogy store and does not write derived kinship back into campaign state.

## Delivered
- Ancestor / selected-character / descendant presentation using a responsive auto-fit grid that collapses for narrow viewports.
- Bounded generation-depth selector (1–8 generations; default 3).
- Multi-generation traversal through the existing `rgsGetAncestors` and `rgsGetDescendants` query APIs.
- Multiple parentage types retain their labels, including biological, gestational, adoptive, legal, social, foster and guardian.
- Direct disputed and ended parentage records are displayed separately from active lineage.
- Incomplete active parentage facts (such as a known child with no recorded parent ID) are explicitly surfaced rather than silently disappearing from the tree.
- Parentage claims attached to the selected character are surfaced as claims, not promoted to established ancestry. The renderer uses the canonical claim fields (`childCharacterId`, `parentCharacterId`, `state`, `certainty`, `source`) and explicitly labels an absent parent identity as unknown.
- Character cards link to the existing R7.1 dossier and can re-centre the tree on another character.
- Family Tree action is available from the R7.1 character dossier.
- Stable character IDs remain the navigation keys; names are display labels only.

## Integration
- Added `app/family-tree.js`.
- Included it in `main.js` immediately after the R7.1 dossier module.
- Added the Family Tree action to the R7.1 dossier header.
- Added `tests/rgs-r7.2-family-tree-check.mjs`.

## Verification
- Family tree module JavaScript parse: PASS.
- R7.1 dossier module JavaScript parse: PASS.
- Main application source JavaScript parse: PASS.
- Focused mocked-DOM runtime harness: PASS (15/15 expected rendered labels, including unresolved parent identity and canonical claim state).
- R7.2 Node test file syntax: PASS (historical report). The test was expanded to include incomplete active parentage and responsive-layout assertions; that updated test has not been executed in this session.
- Verified ancestor and descendant generation display, disputed parentage, unresolved claims, dossier navigation, tree re-centering, depth selector and no campaign-state mutation.

## Acceptance still outstanding
- Full production build was not executed in this environment.
- Full top-level regression suite was not rerun for this milestone.
- Real browser DOM interaction, mobile layout, keyboard/focus accessibility and representative campaign save/reload remain outstanding.
- The latest source/test edits were committed through GitHub, but no local Node runtime was available to rerun the expanded test in this session.
- The tree currently presents direct non-active records and claims for the selected character separately; it does not attempt to infer missing parent identities or invent placeholder relatives.

## Status
R7.2 implementation and focused checks are committed to `src-r4.6`. A source audit found and corrected a claim-schema mismatch: the view previously looked for `status` / `subjectCharacterId`, while canonical RGS claims use `state` / `childCharacterId`. The regression fixture now uses canonical records. This is an engine-backed UI milestone with focused mocked-DOM acceptance, not yet full browser/device acceptance.
