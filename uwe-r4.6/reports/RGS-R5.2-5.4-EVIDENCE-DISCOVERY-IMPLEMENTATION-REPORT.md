# RGS R5.2–R5.4 — Evidence Custody, Assessment and Parentage Discovery

## Delivery scope
This increment combines three related RGS milestones on `src-r4.6`.

### R5.2 — Evidence custody and controlled sharing
- Evidence records now retain a custodian and an explicit access list.
- Private/secret evidence discovery is limited to the custodian and explicitly authorized characters.
- `rgsShareEvidence` records a deliberate sharing action and grants knowledge only to named recipients.
- Unauthorized sharing is rejected. Existing legacy evidence without custody metadata remains readable for compatibility.

### R5.3 — Advisory evidence assessment
- `rgsAssessEvidence` summarizes selected evidence by authenticity, reliability, independent-source count and declared contradictions.
- Results are advisory signals (including unresolved, corroborated, contested and forgery concern), not truth determinations.
- A character-scoped assessment includes only evidence the character can access.
- Assessment does not change claims, parentage, legitimacy or inheritance.

### R5.4 — Evidence-linked parentage discovery and adjudication
- Parentage claims can reference stable evidence IDs, validated against the claim's child/fact scope.
- Parentage discovery can attach evidence IDs while granting only the explicitly selected knowledge state to named characters.
- Evidence and claims remain separate from canonical genealogy.
- Only the existing explicit claim-resolution operation can create a canonical parentage edge; accepted edges preserve their evidence references.
- Save normalization retains claim and parentage evidence references.

## Invariants preserved
1. Evidence is not world truth.
2. Evidence reliability and authenticity remain independent.
3. Rumours do not become evidence merely through repetition.
4. Discovery does not imply acceptance.
5. Parentage claims do not enter ancestry projections until explicit adjudication.
6. Knowledge is character-scoped; no automatic broadcast is introduced.
7. Existing saves receive additive defaults and legacy records remain compatible.

## Verification
- Dedicated R5.2–R5.4 test covers custody, unauthorized/authorized sharing, scoped knowledge, forged and authentic evidence, contradictory assessment, evidence-linked claims, non-adjudicating discovery, explicit acceptance and JSON reload.
- Existing R5.1 regression test remains part of the suite.
- Full suite: 65 top-level test files passed.
- Syntax checks passed for modified engine files and `main.js`.
- `node build.mjs` passed and generated all three configured distributables.

## Not included
- Automatic evidence generation from events or NPC testimony.
- Rumour propagation policies, distortion and correction networks.
- UI dossiers and character-facing evidence/rumour logs.
- Full browser save/reload and multi-device acceptance.
- R6 NPC reaction and hybrid social simulation.

## Status
R5.2, R5.3 and R5.4 are implemented at engine/API and automated-test level. Browser-level acceptance remains outstanding.
