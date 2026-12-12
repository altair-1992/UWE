# RGS R5.1 — Evidence and Rumour Domain

## Status
Implemented and locally verified against the R4.6 source baseline. This is the first implementation increment of R5; it does not claim completion of the full R5 information-transmission and parentage-discovery roadmap.

## Delivered
- Added canonical `evidenceById` and `rumoursById` stores to campaign-owned `S.rgs`. Older saves receive empty stores during normal state initialization.
- Added provenance-bearing evidence records with stable fact references, evidence type, source character, reliability, authenticity, secrecy, provenance, observation time and recorder.
- Added explicit evidence discovery. A character receives knowledge of the evidence record only; discovering evidence does not silently reveal or prove the underlying fact.
- Added rumour records as non-authoritative claims tied to stable fact references. Rumours may cite existing evidence records for the same fact.
- Added explicit rumour transmission. A sender must already know, believe or suspect that rumour; recipients are explicitly named and receive scoped knowledge records.
- Rumour transmission never grants knowledge of the underlying fact and never changes canonical relationship or parentage truth.
- Added rumour status changes (`active`, `withdrawn`, `discredited`, `resolved`) without mutating the referenced fact.
- Added query helpers for retrieving rumours and listing only rumours known to a specified character.
- Integrated the module into `main.js` and the build include path.

## Design invariants
1. World truth, evidence, rumours and character knowledge remain separate.
2. No character receives evidence or rumour knowledge unless explicitly named in a discovery or transmission operation.
3. A rumour is never promoted into canonical genealogy by its existence, credibility or spread.
4. Evidence authenticity is recorded independently from reliability and does not automatically resolve the fact.
5. Transmission is explicit and idempotent by event ID; repeated event IDs do not duplicate journal events.
6. New state stores are additive and initialized for legacy saves.

## Verification
- `node tests/rgs-r5.1-rumour-evidence-check.mjs` — PASS.
- All 64 top-level `tests/*.mjs` checks — PASS.
- `node --check engine/relationship-rumours.js`, `engine/relationship-schema.js`, `main.js` — PASS.
- `node build.mjs` — PASS; all three configured distributable builds generated.

## Remaining R5 work
- Evidence access/custody and controlled evidence sharing beyond initial discovery.
- Parentage discovery workflows combining claims, evidence quality, character knowledge and explicit adjudication.
- Rumour generation from witnessed events and social sources, plus bounded propagation policies.
- Information loss, distortion, correction and contradiction handling across transmissions.
- UI for evidence dossiers, rumour logs and character-specific knowledge views.
- Browser-level save/reload and multi-character acceptance.
