# RGS R5.5–R5.7 — Event Rumours, Propagation and Correction Lifecycle

## Delivery scope
Three connected RGS milestones are implemented in the `src-r4.6` development branch.

### R5.5 — Event-based rumour generation
- Added `rgsGenerateRumourFromEvent` to create a rumour from a recorded domain event.
- The source must exist in the durable event journal and use an eligible event type.
- The creator must be the event actor or a character explicitly recorded as a witness/participant.
- Claim text, fact reference and recipients remain explicit inputs. The engine does not invent a claim or broadcast to every witness.
- Generated rumours retain the source event ID and use deterministic IDs for retry-safe creation.

### R5.6 — Controlled propagation and information loss
- Transmission now records channel, fidelity, confidence, message variant, information-loss markers and optional parent transmission ID.
- Supported channel defaults distinguish face-to-face, private message, letter, intermediary and public gossip.
- Callers may provide a changed message variant; the engine deliberately does not fabricate textual distortion.
- Recipient knowledge is scoped to named recipients. The original rumour claim remains unchanged.
- Transmission event IDs remain idempotent.

### R5.7 — Contradiction, correction and retraction
- Added symmetric contradiction links between rumours concerning the same fact.
- Contradiction records do not automatically discredit or resolve either account.
- Added correction as a new linked rumour, preserving the original wording and transmission history.
- Optional explicit discrediting changes only the original rumour status.
- Added informed-character retraction; an unaware character cannot retract a rumour they do not know.

## Invariants preserved
1. Rumours are not canonical world facts.
2. Event-derived rumours require an actual recorded source event and an eligible witness/actor.
3. Recipients are explicit; no automatic population-wide broadcast.
4. Propagation metadata records uncertainty and information loss without silently changing the source claim.
5. Contradiction does not decide truth.
6. Correction is append-oriented: the original claim and history remain available.
7. Rumour lifecycle changes do not mutate parentage, partnership, legitimacy or inheritance records.
8. Existing R5.1–R5.4 evidence, knowledge and parentage APIs remain in place.

## Verification
- Added `tests/rgs-r5.5-5.7-rumour-lifecycle-check.mjs`.
- Dedicated acceptance covers event provenance and witness scope, event eligibility, explicit recipients, transmission fidelity and variants, information-loss history, contradiction links, correction, retraction permissions, non-mutation of canonical relationships and JSON reload.
- Full suite: 66 top-level test files passed.
- Syntax checks passed for the modified rumour engine and main entry point.
- `node build.mjs` passed and generated all three configured distributables.

## Not included
- Autonomous NPC social decision-making and reaction scheduling (R6).
- Automatic generation of natural-language distortions.
- Rumour UI, dossier screens and family-tree integration (R7).
- Browser/device save-reload acceptance and performance qualification (R8).

## Status
R5.5, R5.6 and R5.7 are implemented at engine/API and automated-test level. Browser-level acceptance remains outstanding.
