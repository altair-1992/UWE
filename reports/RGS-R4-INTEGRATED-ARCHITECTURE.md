# RGS R4 — Integrated Relationship, Reproduction, Parentage, Legitimacy and Succession Design

**Status:** Consolidated implementation plan approved for development sequencing. This document does not claim R4.2–R4.6 are implemented.  
**Starting point:** RGS R3 baseline and R4.1 partnership patch series.  
**Development branch:** `rgs-r4-integrated`

## Decision: one integrated R4 delivery, internally staged

R4.1–R4.6 will be delivered as one coherent R4 system and one release candidate, rather than six disconnected features. Implementation remains internally staged because later systems depend on earlier authoritative records. Each stage must pass its own tests before the next is layered on. The user-facing result is one integrated system; the engineering process is not one unsafe, indivisible code dump.

R3.1 browser acceptance remains an independent open gate. R4 implementation does not convert it to accepted.

## Existing RGS source facts inspected

The R3 source already defines canonical campaign-owned stores for:
- `relationshipsById`
- `parentageById`
- `knowledgeById`
- `housesById`
- `inheritanceClaimsById`
- `eventJournal` and `pendingEvents`

It also has stable character-ID resolution, parentage normalization/cycle checks, genealogy projections, per-character knowledge records, houses and inheritance-claim normalization. These existing stores are the starting point. Do not create a parallel family database or duplicate derived kinship facts.

## Unified canonical model

### A. Partnership and relationship layer
Use the existing canonical relationship graph. Partnership records remain independent relationship facts with:
- stable relationship ID and character endpoint IDs;
- kind: marriage, romantic partnership, betrothal, or other supported relationship kind;
- lifecycle: active, separated, former, annulled, unknown;
- arrangement metadata (descriptive, not a global restriction);
- secrecy and public recognition as separate dimensions;
- legal and cultural recognition assessments with explicit policy provenance;
- event history retained when a partnership changes.

No global partner cap. Cultural/legal disapproval can affect recognition and consequences, not erase or prevent the relationship's existence.

### B. Reproductive and birth-event layer
Add a distinct, event-sourced reproductive history rather than encoding pregnancy as a relationship edge. Each record uses a stable ID and explicit participants/roles, with support for:
- conception attempt and confirmed conception (including unknown or disputed timing);
- pregnancy/gestation with start, status, expected/actual outcome and relevant world-time anchors;
- multiple gestation and multiple births;
- gestational carrier, genetic contributors, intended/legal parents and unknown contributors as distinct roles where applicable;
- natural, assisted, supernatural, artificial or setting-defined mechanisms without assuming one universal biology;
- pregnancy loss, termination, stillbirth, live birth, transfer or other world-configured outcomes;
- birth event and child identity linkage;
- event visibility, evidence, provenance and per-character knowledge.

Do not create a character record merely because a pregnancy/conception record exists. A child character ID is linked when an actual child entity exists. Do not infer a genetic parent from partnership status.

### C. Parentage and genealogy layer
Extend the existing `parentageById` canonical records, not the derived genealogy cache. Parentage dimensions remain distinct:
- biological/genetic;
- gestational;
- legal;
- adoptive;
- foster;
- step;
- social;
- guardian/ward or other explicitly modelled care roles.

Each parentage assertion carries status, certainty, source/provenance, evidence references, valid-time history and dispute state. Multiple parentage roles can coexist for the same people. Corrections append a superseding/corrective event and retain prior history; they do not silently overwrite it. Unknown parentage is representable without inventing an identity. Parentage graph cycle prevention remains mandatory for ancestry-forming edges; non-ancestral care/guardian relationships must not be forced into the ancestry graph.

### D. Knowledge, secrecy and discovery layer
Use `knowledgeById` and the existing knowledge/event mechanisms. Separate:
1. objective recorded world facts;
2. public/legal/cultural recognition;
3. what a specific character knows, suspects, believes or disputes.

A birth, adoption, discovery or court ruling does not automatically inform every character. Knowledge updates require explicit event recipients, witnesses, evidence transfer, communication or a configured propagation rule. Rumours and evidence are not proof. Confidence and evidence provenance remain explicit.

### E. Legitimacy and recognition layer
Legitimacy is a contextual legal/social/dynastic assessment, not a biological property and not a synonym for marriage. An assessment is explainable and records:
- applicable jurisdiction, culture, house/dynasty and rule-set versions;
- parent/guardian recognition and relevant rulings;
- partnership recognition at the relevant historical time;
- birth/conception context only where the governing rule explicitly requires it;
- status, effective date, evidence and reasons.

The same child can have different recognition outcomes in different jurisdictions, houses or periods. Legitimacy never changes biological parentage. A contested or unknown status remains representable.

### F. Inheritance and succession layer
Use the existing `housesById` and `inheritanceClaimsById` foundations, extended only where required. Eligibility is computed by a versioned, explainable ruleset; it is not copied from biological or legitimacy fields. Support:
- houses, dynasties, titles, offices, estates and succession lines;
- configurable succession principles and eligible relation classes;
- competing, conditional, disputed and disqualified claims;
- designation, adoption, legitimisation/recognition rulings, disinheritance and restoration where the world rules allow them;
- precedence, representation, seniority, gender/age/branch rules as configurable policy, not hard-coded universal law;
- contested succession, regency and interim holders where relevant;
- a decision trace explaining why each claimant is eligible, ineligible or contested.

A biological child can be ineligible; a non-biological/legal/adopted heir can be eligible if the applicable rules permit it. Legitimacy and inheritance eligibility are separate assessments.

## Event and temporal contract

All consequential changes use stable, idempotent event IDs and explicit timestamps in campaign/world time. Events must be retryable without double-creating children, parentage, knowledge, claims or succession outcomes. Distinguish event time from the time a character learns the fact. Corrections and reversals append events; they do not erase the historical journal. Pending events remain retryable and failures explainable.

## Migration and compatibility

- Preserve existing R3/R4.1 relationship and parentage records.
- Keep legacy projections as compatibility views until downstream writers/readers are proven migrated.
- Never resolve ambiguous people by display name alone.
- Do not infer biological parentage from spouse/romantic links, family labels, surnames or narrative prose.
- Migrate only supported explicit facts; place ambiguous legacy records in unresolved migration review with raw source retained.
- Version all new schemas and make migration idempotent.
- Do not introduce a separate IndexedDB database unless measured scale or transaction boundaries require it.
- Keep existing saves loadable; unknown fields and older schema versions must be handled safely.

## Internal delivery gates

| Gate | Scope | Required exit evidence |
|---|---|---|
| R4.1 | Partnerships | Concurrent partnership, lifecycle, secrecy/recognition, event idempotency and legacy compatibility tests |
| R4.2 | Conception, gestation, birth, adoption and discovery events | Event lifecycle, multiple gestation/birth, participant roles, privacy/knowledge, retries and save/reload tests |
| R4.3 | Parentage assertions and disputes | All parentage dimensions, certainty/evidence, corrections, cycle prevention, history and derived genealogy tests |
| R4.4 | Legitimacy and recognition | Jurisdiction/house/time-aware explainable assessments and non-interference with biology |
| R4.5 | Inheritance and succession | Configurable rule evaluation, competing claims, rulings, explainability and historical succession tests |
| R4.6 | Integration and acceptance | Full cross-layer regression, migration, persistence, performance, browser and mobile acceptance |

## Integration scenarios required before R4 release

1. Secret conception and birth: only explicitly informed/witness characters know; public/legal recognition remains separate.
2. Multiple partners: partnership count/arrangement does not dictate genetic parentage or automatic legal parenthood.
3. Gestational carrier and genetic contributors: gestation and genetic parentage remain distinct.
4. Adoption: adoptive/legal parentage is added without deleting biological ancestry.
5. Parentage dispute: claim, evidence, knowledge and ruling evolve over time; prior assertions remain auditable.
6. Different jurisdictions/houses: one child can have distinct legitimacy/recognition assessments under different rules.
7. Succession dispute: biological, adoptive, recognised and designated heirs are evaluated by configurable rules with a reason trace.
8. Historical correction: a corrected parentage fact updates derived genealogy and future eligibility without rewriting the event journal or what characters knew in the past.
9. Save/reload: all records, event IDs, pending events and projections rebuild deterministically.
10. Legacy save: old relationships and family records migrate without name-based identity guessing or data loss.

## Current boundary

This is the unified R4 architecture and delivery contract. It does not certify R4.1 browser acceptance and does not claim R4.2–R4.6 source implementation. Implementation should now proceed against this contract, reusing the R3 canonical stores and R4.1 patch after source-level integration review.
