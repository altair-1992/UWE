# RGS R8.3 — Social Consequence and NPC Reaction Knowledge Boundary

**Status:** Implemented and CI-verified.  
**Branch:** `src-r4.6`  
**Verification:** 35 passed / 0 accepted baseline exceptions / 0 unaccepted failures.

## Defect addressed

The RGS reaction engine exposed aggregate emotional state, social dynamics and NPC reaction records without an optional viewer-perspective filter. Those aggregate stores are valid authoritative world state for simulation, but they are not safe as character-facing projections: they can include consequences sourced from private events the viewer was not involved in, or secret events the viewer has not learned about.

## Implementation

Added `rgsCanCharacterSeeSocialSource` as the shared provenance gate for social-history projections.

- Public source events are visible.
- Private source events are visible only to the actor or an explicitly recorded participant, subject, recipient, witness or other supported character field.
- Secret source events require explicit knowledge of the associated fact or event.
- Reaction-derived sources (`reaction:<id>`) resolve through the reaction's original source event.
- Missing or unresolvable source events are not visible.

Added viewer-aware projection options while preserving existing unscoped authoritative getters for internal simulation and administration:

- `rgsGetEmotionalState(S, characterId, { viewerCharacterId })`
- `rgsGetSocialDynamics(S, fromCharacterId, toCharacterId, { viewerCharacterId })`
- `rgsListReactions(S, { characterId, viewerCharacterId })`

Viewer-scoped projections rebuild values from provenance-checked journals; they do not read the authoritative aggregate as a shortcut. Existing callers without a viewer option retain the previous internal aggregate behaviour.

## Regression coverage

Added `tests/rgs-r8.3-social-projection-knowledge-boundary-check.mjs`. It verifies:

- Public, involved-private and known-secret effects are included.
- Unrelated private and unknown-secret effects are excluded.
- Emotional and social projections are reconstructed from visible journal entries.
- Reaction lists hide records whose source event is not visible.
- Unscoped internal getters remain available and preserve authoritative aggregate values.

## Regression harness repairs

Also repaired the R7.5 relationship-manager test harness by providing the manager's required clone and persistence dependencies and removing a duplicate app binding. Repaired the R7.8 audit acceptance harness by removing its duplicate `rgsCleanText` declaration. The R7.4, R7.5 and R7.8 tests now pass normally.

The regression runner has no accepted-baseline exceptions. Every discovered RGS test failure is blocking.

## Remaining R8.3 work

This increment does not complete R8.3. Continue with:
- Audit every event/history consumer outside the dossier and dynasty overview.
- Verify dynasty, legitimacy, inheritance and succession projections against character knowledge.
- Exercise profile selectors and relationship-manager hand-off in a browser.
- Verify save/reload persistence and Android WebView behaviour.

No full browser, IndexedDB round-trip or Android acceptance is claimed by this CI result.
