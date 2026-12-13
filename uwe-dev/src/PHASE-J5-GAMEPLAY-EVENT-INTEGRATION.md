# Phase J5 — Gameplay Event Integration

**Status:** J5 kickoff / contract design  
**Branch:** `j5-gameplay-event-integration`  
**Baseline commit:** `13f7ad8cbc0182820e09fb0deb3642d0e0cf8ecd` (`main`)  
**Scope:** connect validated gameplay actions to existing campaign systems without allowing narration text or untrusted model output to mutate campaign state directly.

## Repository handoff constraint

The connected repository's `main` branch does not contain the J4.4 implementation described in the current project conversation. Its current head is the baseline above, and no J4 branch or J4.4 commit is available in the repository's branch/commit listing. This J5 branch is therefore a planning checkpoint based on the available source, not a claim that the latest conversational J4 source has been merged or pushed. Sync the verified J4.4 source before integrating runtime code; do not overwrite it with this older baseline.

## Existing systems to integrate

The available baseline already contains:

- A turn transaction in `app/turns.js` with pre-turn snapshots and rollback on failure.
- AI patch extraction and validation in `app/prompt-and-patch.js` and `engine/mechanics.js`.
- Typed progression tracks and progression-event records in `engine/progression-system.js`.
- World elapsed-time simulation in `engine/world-sim.js`.
- A mechanical effect registry, validation and completion pipeline.
- Experimental event/encounter content packages. Their existence does not mean they are campaign-triggered or executable.

J5 must integrate these existing systems rather than create parallel character, inventory, progression, economy or world-state models.

## Target architecture

1. **Narrative proposal:** the narrator may describe an action or consequence, but prose alone is never treated as an authoritative state change.
2. **Structured action intent:** the AI patch may optionally propose bounded, typed gameplay actions. The patch sanitizer accepts only documented fields and values; unknown or malformed actions are rejected with a diagnostic.
3. **Validation:** resolve stable action/target IDs against the current campaign; check actor authority, prerequisites, allowed effect types, resource bounds, conflicts and campaign context. Missing or ambiguous targets do not create entities implicitly.
4. **Deterministic dispatch:** route validated actions to existing domain APIs (resources, inventory, relationships, world simulation and progression). No imported package or model output may execute code.
5. **Event ledger:** append an auditable, versioned gameplay-event record containing event ID, type, actor, target, source, turn, timestamp, validated payload, outcome and applied-effect references. Keep this distinct from the existing progression-event ledger.
6. **Transactional turn commit:** dispatch inside the existing turn transaction. Any hard failure restores campaign state, turns, entities, codex and undo history. Replayed or retried events must be idempotent.
7. **Narration feedback:** return a concise outcome summary to the turn log and subsequent prompt context. Rejected proposals must not be narrated as completed facts.

## Event envelope (proposed contract)

- `schemaVersion`: integer, initially 1.
- `id`: stable event identifier; deduplication key.
- `type`: registered event type only.
- `actorId`: existing campaign character/entity ID.
- `targetIds`: zero or more existing target IDs.
- `source`: controlled source label (player command, validated AI patch, world simulation, system).
- `turn`: campaign turn index.
- `payload`: bounded JSON data validated by the registered type handler.
- `status`: proposed, rejected, applied, or failed.
- `effects`: references to domain mutations actually applied.
- `createdAt`: ISO timestamp.

Do not store arbitrary executable content, free-form handler names, raw provider credentials, or unbounded model payloads in the ledger.

## J5 subphases and exit gates

### J5.1 — Event contract and dispatcher foundation
- Finalize the event envelope, type registry, validation result format and idempotency rules.
- Implement pure validation/normalization helpers and a deterministic dispatcher boundary.
- Add unit tests for malformed envelopes, unknown types, duplicate IDs, invalid actors/targets and bounded payloads.
- **Exit gate:** invalid events are side-effect free; valid events resolve only registered handlers.

### J5.2 — AI patch and player-action integration
- Extend the AI patch schema through the existing sanitizer; preserve all legacy patch fields.
- Separate proposed actions from applied outcomes.
- Keep direct player commands authoritative only through explicit, validated command handlers.
- **Exit gate:** prose-only claims do not mutate state; malformed/unsupported proposals are rejected safely.

### J5.3 — Domain handler integration
- Connect supported handlers to existing resource/inventory, relationship, world simulation and progression APIs.
- Reuse the progression-event API for progression-specific audit records; do not duplicate progression state.
- Resolve package-based event/encounter definitions through the existing package activation and mechanical validation gates.
- **Exit gate:** each handler has focused tests for preconditions, state deltas, event records and failure behavior.

### J5.4 — Turn transaction, persistence and replay
- Dispatch within the existing turn transaction and rollback boundary.
- Persist the gameplay-event ledger with campaign state and ensure old saves normalize to an empty ledger.
- Add idempotent replay/redo/edit-turn behavior and verify bounded ledger retention.
- **Exit gate:** no partial event effects survive a failed turn; save/load and turn replay do not double-apply effects.

### J5.5 — End-to-end gameplay acceptance
- Test representative character, social, progression, economy/inventory and world events.
- Test conflicting, stale, duplicated, unauthorized and malformed events.
- Verify prompt context and turn logs distinguish proposed, rejected and applied events.
- Run the full regression suite and standalone build; report browser/device checks separately.
- **Exit gate:** all automated tests/build pass and no legacy save, storage key or campaign transaction regression is introduced.

## Non-goals and safety constraints

- Do not convert all narrative text into game mechanics.
- Do not let the model select arbitrary functions or effect handlers.
- Do not grant ranks, achievements, resources, items, relationships or world changes without validated prerequisites.
- Do not silently change legacy save schemas, storage keys, preset/variant IDs or campaign identity.
- Do not mark browser/device acceptance complete based on Node tests.
- Do not activate experimental content packages by default.

## Current checkpoint

- J5.1 design contract recorded in this document.
- Runtime event dispatcher, patch-schema changes, domain handlers and tests are **not yet implemented** on this branch.
- J4.4 source synchronization remains a prerequisite for safely applying the J5 runtime changes to the latest project state.
