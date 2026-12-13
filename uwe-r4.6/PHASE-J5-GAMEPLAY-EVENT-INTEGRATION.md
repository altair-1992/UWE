# Phase J5 — Gameplay Event Integration

**Status:** J5 kickoff / contract design  
**Branch:** `j5-gameplay-event-integration-r4.6`  
**Baseline:** `src-r4.6` at `16ee84d1b654790d030eea55a1a228ca1faf8fbc`  
**Scope:** connect validated gameplay actions to existing campaign systems without allowing narration text or untrusted model output to mutate campaign state directly.

## Repository baseline

This branch is based on the identified current source branch, `src-r4.6`, rather than the older `main` branch. Preserve the complete `uwe-r4.6/` source tree and its existing IDs, save formats, package contracts and runtime behavior. The source branch includes the current J4 integration audit; inspect the actual J4.4 implementation and tests before modifying runtime code.

## Existing systems to integrate

The source tree includes the turn transaction, AI patch pipeline, progression system, world simulation, mechanics/effect registry, package system and experimental event/encounter content. J5 must integrate these existing systems rather than create parallel character, inventory, progression, economy or world-state models.

## Target architecture

1. **Narrative proposal:** narration is never authoritative state mutation.
2. **Structured action intent:** AI patches may propose bounded, typed actions; the sanitizer accepts only documented fields and values.
3. **Validation:** resolve stable actor/target IDs; check authority, prerequisites, allowed effects, resource bounds, conflicts and campaign context. Missing or ambiguous targets never create entities implicitly.
4. **Deterministic dispatch:** route validated actions to existing domain APIs. No model output or content package may execute arbitrary code.
5. **Event ledger:** append a versioned, auditable gameplay-event record with ID, type, actor, targets, source, turn, validated payload, outcome and applied-effect references. Keep this distinct from the progression-event ledger.
6. **Transactional commit:** dispatch inside the existing turn transaction. Hard failures restore campaign state. Retries and replay must be idempotent.
7. **Narration feedback:** only applied outcomes may be narrated as completed facts; rejected proposals remain explicitly rejected.

## Event envelope (proposed contract)

- `schemaVersion`: integer, initially 1.
- `id`: stable event identifier and deduplication key.
- `type`: registered event type only.
- `actorId`: existing campaign character/entity ID.
- `targetIds`: zero or more existing target IDs.
- `source`: controlled label (player command, validated AI patch, world simulation, system).
- `turn`: campaign turn index.
- `payload`: bounded JSON validated by the registered type handler.
- `status`: proposed, rejected, applied or failed.
- `effects`: references to domain mutations actually applied.
- `createdAt`: ISO timestamp.

Never persist arbitrary executable content, free-form handler names, provider credentials or unbounded model payloads.

## J5 subphases and exit gates

### J5.1 — Event contract and dispatcher foundation
- Finalize envelope, type registry, validation result and idempotency rules.
- Implement pure validation/normalization helpers and deterministic dispatcher boundary.
- Test malformed envelopes, unknown types, duplicate IDs, invalid actors/targets and bounded payloads.
- **Exit gate:** invalid events are side-effect free; valid events resolve only registered handlers.

### J5.2 — AI patch and player-action integration
- Extend the existing AI patch schema through its sanitizer; preserve legacy fields.
- Separate proposed actions from applied outcomes.
- Route player commands through explicit validated command handlers.
- **Exit gate:** prose-only claims do not mutate state; malformed/unsupported proposals are safely rejected.

### J5.3 — Domain handler integration
- Connect supported handlers to existing resource/inventory, relationship, world-simulation and progression APIs.
- Reuse the progression-event API for progression audit records; do not duplicate progression state.
- Resolve event/encounter definitions through existing package activation and mechanical validation gates.
- **Exit gate:** focused tests cover preconditions, state deltas, event records and failure behavior.

### J5.4 — Turn transaction, persistence and replay
- Dispatch within the existing transaction and rollback boundary.
- Persist the gameplay-event ledger; normalize legacy saves to an empty ledger.
- Add idempotent replay/redo/edit-turn behavior and bounded retention.
- **Exit gate:** failed turns leave no partial effects; save/load and replay do not double-apply effects.

### J5.5 — End-to-end gameplay acceptance
- Test representative character, social, progression, economy/inventory and world events.
- Test conflicting, stale, duplicated, unauthorized and malformed events.
- Verify logs and prompt context distinguish proposed, rejected and applied events.
- Run full regression suite and standalone build; report browser/device checks separately.
- **Exit gate:** automated tests/build pass with no legacy save, storage-key, preset/variant-ID or transaction regression.

## Non-goals and safety constraints

- Do not convert all narrative text into mechanics.
- Do not allow arbitrary function or effect-handler selection by the model.
- Do not grant ranks, achievements, resources, items, relationships or world changes without validated prerequisites.
- Do not silently change legacy save schemas, storage keys, preset/variant IDs or campaign identity.
- Do not treat Node tests as browser/device acceptance.
- Do not activate experimental content packages by default.

## Source audit correction — existing campaign event engine

The source audit confirms J3 already owns the canonical cross-domain event lifecycle in `S.campaignEvents`, implemented by `engine/campaign-events.js`. J4 adds typed domain commands in `engine/campaign-command-handlers.js` and applies mixed gameplay batches through that transaction. J5 must extend and integrate these systems; it must **not** introduce a second gameplay-event ledger, dispatcher, queue or campaign state root.

The canonical event record already supplies stable IDs, event type, minute, actor/participant IDs, visibility, causal references, preconditions, consequence payload and applied/rejected history. J5 should add only missing gameplay-specific semantics to this contract and preserve the specialized RGS and progression journals.

J4.4 source is present on `src-r4.6`. Its audit records the typed migration of character, inventory, economy, location, progression, relationship, family, child, style, milestone and advantage-stage mutations, plus the post-commit entity-write outbox and manual social-editor transaction routing. The audit distinguishes implementation from acceptance: the latest narration-scanner changes and final persistence/reload paths must be checked against the actual branch head and CI evidence before J4.4 is declared fully accepted.

## Current checkpoint

- J5 kickoff document committed on top of `src-r4.6`.
- J3 canonical event engine and J4 typed command integration identified and audited.
- No duplicate event ledger or dispatcher is being created.
- **J5.1 implementation increment:** added bounded JSON-only payload validation to the canonical campaign event engine. New queued events reject functions, non-finite numbers, cycles/shared references, non-plain objects, unsafe object keys, sparse/oversized arrays, excessive nesting, oversized strings and serialized payloads above 64 KiB. Persisted malformed event payloads are excluded during normalization.
- **J5.1 regression coverage:** added `tests/phase-j5-gameplay-event-integration-check.mjs` for payload validation, dispatch, replay idempotency, due-event scheduling, rollback, viewer privacy and AI patch integration contracts.
- **CI wiring:** the source-build workflow now includes the J5 contract test, accepts pushes to this J5 branch and checks out the triggering ref rather than always checking out `src-r4.6`.
- **J5.1 CI acceptance:** workflow run [#735](https://github.com/altair-1992/UWE/actions/runs/49095785902) passed. It includes RGS, H5, I4, I6–I9, J1–J5 tests, J4.4 transactions, I5 suites, standalone build, headless startup and all three IndexedDB browser acceptance suites. Artifact: `16667964834`.
- **J5.2 AI rejection guard:** when an AI gameplay patch is rejected by the atomic campaign batch, returned narration receives a deterministic system notice stating that none of the proposed changes were applied and claimed mechanical effects remain unconfirmed.
- **J5.2 post-turn progression migration:** technique mastery, skill practice/achievement unlock processing and primary-stage promotion now execute inside a single `gameplay.post_turn.progression` event on the canonical campaign event engine. The event runs against a candidate state, so a rejected handler cannot leak partial progression mutations; stable turn-derived IDs make replay idempotent. Added runtime and static regression assertions.
- **I5 regression contract alignment:** updated the older I5.4 contract to assert canonical event dispatch rather than direct calls from the turn loop; the skill-practice adapter's rules and mastery behavior remain unchanged.
- **J5.2 CI acceptance:** workflow run [#743](https://github.com/altair-1992/UWE/actions/runs/49099773326) passed on commit `407978849f4b0c92f28f7e2e322e84394689bc0a`. Full RGS/H5/I/J regression, J5 and J4.4 suites, I5 integration/simulation suites, standalone build, headless Chromium startup, all IndexedDB browser acceptance checks, and artifact packaging/upload succeeded.
- **Remaining J5.2 audit items:** style cooldown bookkeeping and world elapsed simulation still run as post-turn functions; world simulation has its own event integration and must be assessed separately. Player input still needs explicit structured action-intent validation beyond deterministic skill-practice attribution.
- The AI rejection guard, progression migration and regression tests are committed on the J5 branch; the latest full CI run is green.
- **Audit disposition:** style cooldown updates only the bounded style-telemetry maps (`wordUse`/`wordCount`) and does not award gameplay effects; keep it as a deterministic post-turn style subsystem for now. `simulateWorldElapsed` is the world-simulation subsystem's authoritative elapsed-time entry point, maintains a monotonic simulation cursor, and already produces/records bounded world events; migrate its internal consequences only through the existing world-simulation/campaign-event integration, not by wrapping it in a second dispatcher.
- **J5.2 structured player-action validation:** added the optional `opts.actionIntent` turn contract. Before narration or turn effects, the turn flow queues and processes `gameplay.player_action.validate` through the canonical campaign event engine. The typed validator allowlists action kinds, resolves the actor against the protagonist/known party companions, resolves every target against existing relationship/NPC/companion/inventory/technique records, rejects ambiguous/missing/duplicate targets and requires targets for talk/interact/attack/defend. It never creates missing actors or targets and validation itself does not mutate gameplay state. Ordinary free-text turns remain backward compatible; callers must supply the structured intent explicitly rather than having the runtime guess player intent from prose.
- **J5.2 regression coverage:** valid intent, unknown actor, unknown target, unsupported action, missing required target, no mutation during validation, and pre-narration rejection are covered in the J5 test.
- **Next J5.2 gap:** connect actual UI/player command producers to the optional structured intent contract and verify their actor/target IDs are supplied from selected campaign entities. Until a producer supplies `opts.actionIntent`, legacy free-text turns intentionally remain narration-driven and do not receive this additional structured-action gate.

- **J5.2 UI producer audit (current branch head):** inspected the live Story composer in `app/paint.js`, including keyboard-send, send-button, suggestion-chip, failed-send retry and edit/retry paths. The composer accepts free text; its suggestion source is `S.nextChoices` or `deriveDynamicSuggestions(...).map(s => s.action)`, and chips only add/remove prose lines. No current producer exposes a typed action kind plus selected actor/target entity IDs. Therefore no safe producer can yet populate `opts.actionIntent`; inferring IDs or action types from suggestion prose would violate the explicit-intent contract. Free-text, retry and replay paths remain intentionally backward compatible. Added a regression assertion documenting this boundary so future UI work must introduce real typed selections before forwarding structured intents.
- **J5.2 remaining UI work:** introduce an explicit structured-action control sourced from existing campaign entities (action kind, actor selection, and relevant target selection), then forward that envelope to `play(input, { actionIntent })`. Keep ordinary narrative text separate. This is an actual UX/API addition, not a safe patch to the existing prose-only chips, so it remains open rather than being marked complete.
