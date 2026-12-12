# UWE v2.0 Beta 2 — Phase I4 Increment 9 Report

**Checkpoint:** I4 Increment 9 — Creation Studio party configuration and workflow differentiation  
**Baseline:** `UWE-v2.0-beta2-Phase-I4-Increment-8.zip`  
**Date:** 2026-12-11  
**Status:** Source implementation and automated verification complete; I4 remains open pending real-browser and broader acceptance.

## 1. Findings against Increment 8

The party model and companion editor existed in the source, but the new ten-stage Creation Studio did not expose them in its stage-specific renderers. Stage 4 rendered only archetype controls, and Stage 5 rendered identity/background controls without party structure or the second player-character editor. The party and companion controls were only reachable through the older broad character renderer.

The existing party schema supports a single protagonist or two player-controlled protagonists, optionally with AI companions. The draft normalizer retains one additional player profile and up to twenty companion profiles. The UI's second protagonist editor was hard-coded, rather than dynamically repeated.

Guided and Custom both displayed the ten-stage catalogue, but navigation was effectively the same. The mode labels and descriptions did not create a sufficiently distinct workflow.

## 2. Implemented changes

### Stage 5 — Character Identity & Background

- Exposed the canonical party-structure selector in the semantic ten-stage flow.
- Selecting a two-protagonist party exposes the second player-controlled protagonist profile editor.
- The second protagonist can have independent identity, species/lineage, archetypes, profession/specialization, appearance, background, personality, motivations, skills, progression notes, resources and relationships.
- Switching to a single-protagonist configuration hides the second editor without deleting the second profile from the shared draft.

### Stage 7 — Starting Situation & Affiliations

- Integrated the companion editor into the semantic Starting Situation stage.
- Companion configuration remains separate from player-controlled protagonists.
- Existing companion profiles remain in the draft when companions are disabled in the selected party structure; they are not included in the launched party unless the chosen configuration enables companions.
- The existing companion creation, random generation, editing, removal and relationship controls are reused rather than duplicated.

### Guided and Custom workflows

- Guided is now a sequential ten-stage path. Future stages are visibly disabled until reached; completed stages remain revisitable. Previous/Continue controls support the guided sequence.
- Custom retains direct navigation to every stage and permits configuring stages in any order.
- The mode selector and stage headings now explain the actual workflow difference.
- Both modes continue to operate on the same versioned `CreationDraft`; switching modes does not recreate or discard the draft.

### Campaign candidate and data integrity

- Kept the existing canonical party representation: player-controlled characters remain in `party.playerControlled`, and AI-controlled companions remain in `party.companions`.
- Added automated coverage proving that the second protagonist and companions survive candidate construction as distinct control classes.
- Added relationship-reference assertions for protagonist-to-protagonist and companion-to-protagonist relationships.
- Preserved the existing transactional launch/rollback boundary; no launch transaction code was replaced.

## 3. Current party-model scope

The current registered party configurations support:

- Single protagonist
- Two player-controlled protagonists
- Single protagonist plus AI companions
- Two player-controlled protagonists plus AI companions

The current editor supports up to twenty companion profiles. It does **not** yet implement three or more player-controlled protagonists; the existing schema and profile editor are explicitly two-player-character oriented. This increment exposes and verifies the existing supported multi-protagonist configuration rather than silently implying unlimited player characters.

## 4. Verification results

| Verification | Result |
|---|---:|
| Automated `.mjs` test suite | **52/52 passed** |
| JavaScript / MJS syntax checks | **189/189 passed** |
| Production standalone build | Passed |
| Consecutive build determinism | Passed; byte-identical output |
| ZIP archive integrity | Passed |
| Unexpanded include-marker scan in standalone output | No markers found |
| Standalone HTML size | 2,271,435 bytes |
| Standalone HTML SHA-256 | `9dbe8bc64dfba742e8355e9c2b18055f157b1d5c250d30fee61bf6c95e4c3e74` |

New/updated automated coverage includes:

- Stage 5 party selector and second-protagonist renderer integration.
- Stage 7 companion renderer integration.
- Party configuration and character-profile draft normalization.
- Protagonist and companion campaign-candidate separation.
- Relationship target preservation.
- Guided sequential navigation versus Custom free navigation.
- Existing mode-switch/shared-draft lifecycle contracts.

## 5. Acceptance limitations and remaining work

- **Real-browser UI acceptance: pending.** Chromium was present, but a headless launch timed out even on `about:blank`; no DOM or visual browser result was produced. This is an environment/browser-runner limitation, not a passing test.
- **IndexedDB browser acceptance: pending.** The isolated browser harness was not executed because Chromium could not start reliably.
- **Historical-save migration and restore: pending.** No historical user save set was supplied for this increment.
- **Physical Android/mobile-device acceptance: pending.** No physical device was available.
- **Live AI-provider acceptance: pending.** Provider-backed generation and runtime NPC behavior were not exercised in this source-only run.
- **Three-or-more player-controlled protagonists: not supported by the current party schema/UI.** This is documented rather than represented as implemented.

## 6. Phase status

Increment 9 addresses the reported Creation Studio visibility and workflow problems at source/model integration level, with automated tests covering draft and campaign-candidate preservation. **Phase I4 is not closed.** Complete real-browser Creation Studio acceptance, IndexedDB acceptance, historical-save checks when fixtures are available, and mobile/device checks before advancing to the next phase.
