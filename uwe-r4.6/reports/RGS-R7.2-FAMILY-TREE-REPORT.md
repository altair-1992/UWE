# RGS R7.2 — Interactive Multi-Generation Family Tree

## Scope
R7.2 adds a navigable family-tree view as a read-only projection of the canonical RGS parentage graph. It does not create a second genealogy store and does not write derived kinship back into campaign state.

## Delivered
- Three-column ancestor / selected-character / descendant presentation.
- Bounded generation-depth selector (1–8 generations; default 3).
- Multi-generation traversal through the existing `rgsGetAncestors` and `rgsGetDescendants` query APIs.
- Multiple parentage types retain their labels, including biological, gestational, adoptive, legal, social, foster and guardian.
- Direct disputed, ended and unknown-status parentage records are displayed separately from active lineage.
- Parentage claims attached to the selected character are surfaced as claims, not promoted to established ancestry.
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
- Focused family-tree acceptance test executed against mocked campaign state: PASS.
- Verified ancestor and descendant generation display, disputed parentage, unresolved claims, dossier navigation, tree re-centering, depth selector and no campaign-state mutation.

## Acceptance still outstanding
- Full production build was not executed in this environment.
- Full top-level regression suite was not rerun for this milestone.
- Real browser DOM interaction, mobile layout, keyboard/focus accessibility and representative campaign save/reload remain outstanding.
- The tree currently presents direct non-active records and claims for the selected character separately; it does not attempt to infer missing parent identities or invent placeholder relatives.

## Status
R7.2 implementation and focused acceptance test are committed to `src-r4.6`. This is an engine-backed UI milestone with focused mocked-DOM acceptance, not yet full browser/device acceptance.
