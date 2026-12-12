# RGS R8.3 — Event History and Profile Relationship Controls

**Status:** Implemented; latest CI build passed. The RGS regression runner reports 35 passed, 0 accepted baseline exceptions and 0 unaccepted failures (35 total).  
**Branch:** `src-r4.6`

## Event/history visibility correction

The character dossier previously treated every non-secret event as visible. That included private events even when the focused character was neither the actor nor a recorded subject, participant, recipient or witness.

The dossier now applies these rules:
- Public events are visible.
- Private events are visible when the focused character is the actor or is explicitly identified in supported character/participant fields.
- Secret events require explicit knowledge of the event or its associated fact. Merely being named as the actor or subject does not reveal a secret event.
- Event history labels now include the durable event ID, improving traceability and allowing users to distinguish events of the same type.

The emotional-history, social-effect and NPC-reaction projections continue to check their source-event visibility before display.

## Character-profile relationship status redesign

Added an interactive **Relationship status** panel directly inside the character relationship dossier/profile. It is a filtered projection of canonical RGS records and does not create a second relationship store.

The panel provides:
- Related-character selector.
- Nature-of-relationship selector.
- Relationship-status selector (active, ended, annulled, unknown).
- Matching relationship rows showing the other character, relationship nature, status, partnership status, public recognition and visibility.
- A Manage relationships action that opens the canonical relationship manager with the selected target and relationship nature preselected.

The relationship manager now accepts those initial selections, reducing repetitive navigation and making it easier to manage a specific pair.

## Design assessment

This is better than relying on a separate relationship manager alone. Character profiles become the natural place to inspect a character's current and historical social connections, while the dedicated manager remains the editing surface for detailed changes. This keeps the profile readable and avoids duplicating authoritative relationship data.

The separation is deliberate:
- Profile panel: discover, filter and inspect relationship status.
- Relationship manager: create, edit and end canonical relationships.
- RGS graph: sole authority for relationship facts and history.

## Regression updates

- R7.1 dossier test now checks for the in-profile selectors and relationship controls.
- R7.4 social-history test now checks visibility of a private event involving the character, known secret event visibility, and hidden unknown secret event suppression.
- The R7.4 social-history, R7.5 relationship-manager and R7.8 integration-audit harness defects have all been repaired. All three tests now pass as ordinary blocking regression tests; no baseline exceptions remain.

## Remaining R8.3 audit

Still required:
- NPC reactions and social consequences across all views, not only the dossier.
- Dynasty, legitimacy, inheritance and succession projections.
- Event consumers outside the dossier, including activity feeds and other profile/relationship surfaces.
- Browser interaction tests for the new selectors and manager hand-off.
- Full save/reload and Android WebView acceptance.

No claim of full R8.3 acceptance is made in this increment.
