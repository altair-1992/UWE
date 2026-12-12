# RGS R7.4 — Social and Emotional History Interface

## Scope delivered

Extended the existing read-only character relationship dossier rather than introducing a second social-history store or a parallel UI data model.

### History projections
- Emotional-effect history from the canonical `emotionalEffectJournal`, scoped to the selected character.
- Directional social-effect history from `socialEffectJournal`, including the source event, timestamp, direction and recorded effect deltas.
- Current directional social-dynamics records remain separately visible from their change history.
- NPC reaction history from canonical `reactionsById`, including reaction type, status, timestamp, outcome/intent summary and source event.
- Existing RGS event history remains available as a separate timeline.

### Knowledge and secrecy
- Secret direct relationship edges are shown only when the selected character has an explicit `known`, `believed` or `suspected` knowledge record for the edge fact, `relationship:<id>`, or edge ID.
- Secret parentage edges use the equivalent fact/parentage-ID checks.
- Derived kinship query is now explicitly requested with `includeSecret: false`.
- Secret event history is shown only when the selected character has an eligible knowledge record for the event's referenced fact.
- Emotional changes, social changes and reaction records linked to a secret source event are subject to the same source-event visibility gate.
- Rumours and evidence remain separate sections; neither is promoted into established relationship truth.

## Architecture safeguards
- Read-only projection. No journal entries, knowledge records, relationships, parentage, emotional state or social dynamics are created or changed by opening the dossier.
- Uses existing RGS journal and profile records; no duplicate event/history database.
- Social dynamics remain directional. The view does not collapse A→B and B→A into one value.
- Unknown secret facts remain hidden; absence of a knowledge record is not treated as awareness.
- Existing character identity resolution by stable ID is unchanged.

## Test added
- `tests/rgs-r7.4-social-history-check.mjs`
- Covers the new history sections, emotional/social/reaction records, visible versus unknown secret events, visible versus unknown secret relationship edges, kinship secret exclusion and read-only state preservation.

## Verification status
- Updated dossier source was fetched back from `src-r4.6` and successfully parsed by the JavaScript runtime's function compiler after the final edit.
- The focused R7.4 Node test has been committed but was **not executed** in this environment.
- Full regression suite, build, browser interaction, mobile layout and save/reload acceptance remain pending.
- This increment is an implementation checkpoint, not a claim of full R7 acceptance.

## Files
- `app/character-relationship-dossier.js`
- `tests/rgs-r7.4-social-history-check.mjs`
- `reports/RGS-R7.4-SOCIAL-HISTORY-REPORT.md`
