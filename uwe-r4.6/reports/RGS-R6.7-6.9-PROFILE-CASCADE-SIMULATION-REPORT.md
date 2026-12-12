# RGS R6.7–R6.9 — Personality, Social Cascades and Simulation Integration

## R6.7 — Personality- and Motivation-Aware Decisions
- Reaction rules now accept explicit weighting maps for personality traits, motivations and temperament tokens.
- The evaluator reads the existing normalized character profile from the NPC dossier or party profile; it does not create a parallel personality model.
- Matching tokens contribute to a bounded profile-fit score. Rules can set a minimum fit threshold.
- Queued reactions retain matched profile tokens, profile availability, profile-fit score and a decision score for explainability.
- Profile weighting is rule-authored and deterministic. The engine does not infer what a trait or motivation means on its own, and a missing profile is neutral rather than fabricated.

## R6.8 — Knowledge-Gated Social Cascades
- Added `rgsRegisterSocialCascadeRule` and `rgsApplySocialCascadeForEvent`.
- A cascade is eligible only for an executed NPC reaction, and only observers with an explicit knowledge record for the reaction fact can be affected.
- Candidate observers are limited to explicit observer IDs and characters connected to the reacting NPC by active, non-secret canonical relationship edges.
- Cascade rules specify allowed knowledge states, confidence thresholds and bounded directional social deltas.
- Effects are idempotent and update social-attitude records only. They do not create or alter partnerships, parentage, legitimacy or genealogy.

## R6.9 — Campaign Simulation Integration
- The existing `simulateWorldElapsed` loop now invokes one bounded RGS social-simulation cycle after its elapsed-time batch.
- Processing is limited by configurable event, reaction and cascade-observer budgets, with conservative defaults.
- Only the RGS domain event journal is processed; ambient world-simulation proposals are not promoted into canonical RGS events.
- The campaign stores the last world minute and a compact cycle summary in the existing RGS simulation state.
- Integration can be disabled with `relationshipSocialSimulation: false` in the simulation configuration.
- The loop queues reactions; it does not execute arbitrary NPC actions. Action execution still requires an explicit domain validator.

## Persistence and safety
- Cascade rules use the existing `S.rgs` persistence object.
- Character profiles are read from the existing character/dossier structures.
- Knowledge gates remain mandatory. Observers are never informed merely because they are socially connected.
- Social attitude changes remain directional and separate from canonical relationship facts.

## Verification
- Focused R6.7–R6.9 test covers profile weighting, minimum-fit gating, explainable decision metadata, action execution, explicit observer knowledge, relationship-scoped cascade candidates, cascade idempotency, JSON save/reload and actual `simulateWorldElapsed` execution, including its disable switch and persisted cycle summary.
- R6.1–R6.3 and R6.4–R6.6 regression tests pass in the local source workspace.
- All 69 top-level `tests/*.mjs` tests pass in that workspace.
- Syntax checks pass for the changed engine files and `node build.mjs` completes with all three existing distributable HTML targets.
- Browser/mobile long-run acceptance and runtime profiling remain outstanding.

## R6 completion status
R6.1–R6.9 engine-level implementation is now present. R6 is ready for an integrated acceptance pass, not yet a claim of browser/device acceptance. R7 should build the reaction/social dossier views and family-tree/dynasty interfaces on these stable APIs.
