# RGS R6.1–R6.3 — NPC Reaction and Hybrid Simulation Implementation Report

## Scope
This implementation introduces a knowledge-gated reaction-intent layer and a bounded hybrid social-simulation cycle. It builds on the existing RGS event journal and character-specific knowledge records. It does not replace relationship, parentage, rumour, or genealogy facts.

## R6.1 — NPC Reaction Framework
- Added `engine/relationship-reactions.js` with `rgsRegisterReactionRule`, `rgsEvaluateReactionEvent`, `rgsListReactions`, and `rgsUpdateReactionStatus`.
- Rules define eligible event types, optional character scope, reaction type, priority, required knowledge states, minimum confidence, enablement and cooldown metadata.
- Reaction identity is deterministic from source event, character and rule, making retries idempotent.
- Reactions are queued intents (`queued`, `considered`, `dismissed`, `acted`, `expired`), not automatic world-state mutations.

## R6.2 — Knowledge-Aware Reactions
- An NPC is eligible only when an existing `rgsGetKnowledge` record exists for the event's explicit `factId` (or rule/input fact reference).
- Rule-level knowledge states and confidence thresholds are enforced. Supported states include known, believed, suspected and disputed.
- Event visibility does not itself grant knowledge. Public, private and secret events do not magically inform characters.
- Candidate characters must be explicitly supplied or be listed as event participants/witnesses. No population-wide broadcast is performed.

## R6.3 — Hybrid Social Simulation
- Added `rgsRunSocialSimulationCycle` to process a bounded slice of the durable event journal and optional explicit scheduled evaluations.
- Configurable per-cycle caps bound event and reaction work; defaults are 40 events and 100 reactions, with hard maximums.
- A persisted event cursor, last-cycle timestamp and cycle counter support resumable processing across JSON save/reload.
- Scheduled evaluations are opt-in, bounded, and use the same knowledge gates as event-driven reactions.

## State and integration
- `rgsEnsureState` now initializes `reactionRulesById`, `reactionsById` and `socialSimulation` without requiring a new persistence store.
- `main.js` includes the new engine module after the existing rumour/knowledge modules.
- Canonical relationship and parentage records are not mutated by reaction evaluation or simulation cycles.

## Verification
- `node tests/rgs-r6.1-6.3-reaction-simulation-check.mjs` — PASS.
- All 67 top-level `tests/*.mjs` files — PASS.
- `node --check engine/relationship-reactions.js` — PASS.
- `node --check main.js` — PASS.
- `node build.mjs` — PASS; three distributable HTML builds produced.
- The focused test covers hidden-event ignorance, known versus believed states, explicit candidate scope, deterministic/idempotent reaction IDs, bounded processing, cursor persistence, JSON reload and no direct canonical-fact mutation.

## Limitations / next work
- `cooldown` is currently stored as rule metadata; no time-based cooldown enforcement is applied yet.
- Reaction intents are not yet translated into validated NPC actions. That belongs in a later action-execution layer and must retain domain validation.
- Scheduled evaluations require explicit caller-supplied event/character pairs; this milestone does not introduce an autonomous full-population polling loop.
- Browser/mobile campaign acceptance and long-running performance profiling remain outstanding.
