# RGS R4.5 — Inheritance, Claims, Titles and Succession

**Status:** Engine/API increment implemented in the cumulative R4.5 source archive. Automated verification and clean patch-application checks passed. Campaign-facing succession UI, real-browser workflows, save/reload in the running app, IndexedDB, mobile and historical-save acceptance remain pending.

## Baseline and artifacts

- Input archive: `UWE-v2.0-beta2-RGS-R4.4-integrated-source.zip`
- Input archive SHA-256: `71c1e8d7c68bf39eb91e15f2a26061d6c7eb9bdf77c656cf7e8b359b5c112a0c`
- Input ZIP integrity: passed.
- RGS schema: v4 (additive succession stores).
- Cumulative patch SHA-256: `939dcd679771a96d6b1ea57aa068cd316f26e029caa436f7af09ef3a002e851c`
- Integrated source ZIP SHA-256: `0c89c3f7022090ba5ef25c941571e2fcb83d18a8419926356ce43bf4d736994d`
- Source ZIP: 30,466 entries; 133,450,688 bytes uncompressed; ZIP integrity passed.

## Implemented

### Canonical stores

Added to the existing campaign-owned `S.rgs` state:
- `successionTitlesById`
- `successionAssessmentsById`
- `successionRulingsById`

Existing `housesById` and `inheritanceClaimsById` remain authoritative. No parallel database was added.

### Houses, titles and claims

- House records can carry versioned/configurable succession policy.
- Titles belong to a house and track current holder, status and ownership history.
- Claims reference stable claimant, predecessor/subject, house and optional title IDs.
- Claims record basis, evidence, designation, disqualification, explicit priority, status and history.
- Claim states include active, contested, accepted, rejected, resolved and withdrawn.
- Claim updates append an auditable history record and idempotent event.
- Legacy claims remain compatible; title/house mismatches fail closed for new claims.

### Policy-driven eligibility

- Succession rules are ordered by rule priority, with stable ID tie-breaking.
- Rule conditions can consider relationship class, parentage types, claim basis, designation, explicit disqualification, legitimacy status, house and title.
- Rule outcome and candidate precedence are separate concepts. Rule priority selects which rule applies; `successionRank` or explicit claim priority determines precedence between eligible candidates.
- Biological, adoptive, legal, foster and other parentage paths remain distinct and can be included/excluded by policy.
- Legitimacy can be considered by policy but is not a universal requirement.
- No universal primogeniture, gender, age, legitimacy or bloodline rule is hard-coded.
- If no rule applies, outcome remains unknown.
- Equal-precedence eligible claimants produce a contested outcome.
- Any unresolved/contested competing claim prevents a premature provisional-successor declaration.
- Assessment returns candidate-level outcomes, matched rule IDs, relationship facts, legitimacy context and reasons.

### Rulings and ownership

- Assessment never changes title ownership.
- A separate explicit succession ruling records the decision, authority, reason, evidence and effective time.
- Only the ruling changes current title holder.
- Previous holder and successor are retained in title history.
- A ruling may leave a title vacant.
- A ruling must refer to an assessed claimant; no name-based identity matching.

### Preservation and compatibility

- RGS schema advanced additively from v3 to v4.
- Older saves receive empty succession stores.
- Unresolved title/assessment/ruling identity references are retained with integrity markers rather than silently discarded by the new succession normalizer.
- Existing relationship, parentage, reproduction, legitimacy, house and claim stores are preserved.
- No automatic title transfer occurs from biology, legitimacy or a computed assessment.

## Verification

On the extracted R4.4 source after implementing R4.5:

- Build: passed; all three standalone outputs generated.
- Two consecutive standalone RGS builds: identical SHA-256 `372e87ab8f94c9e4062b8f14245799e7bfcbd24dac7444fc7111e78be8601e12`.
- Automated test scripts: 62/62 passed.
- JavaScript/MJS syntax checks: 209/209 passed.
- Cumulative patch dry-run: passed against a fresh R4.4 extraction.
- Cumulative patch application: passed.
- R4.5 succession regression rerun on the patched extraction: passed.

The R4.5 regression covers policy rule evaluation, direct biological and adoptive heirs, competing claims, separate rule priority and succession rank, contested ties, unknown fallback, unresolved claim blocking, disqualification, idempotent claim/event handling, explicit title rulings, ownership history and state normalization/save-reload simulation.

## Acceptance still pending

- Real-browser creation and editing of houses, titles and inheritance claims.
- Browser assessment and contested-succession workflows.
- Browser ruling and title transfer workflow.
- Actual campaign save/reload and IndexedDB acceptance.
- Android/mobile acceptance.
- Historical campaign-save compatibility.
- R3.1 Link Party Member browser acceptance remains an independent open gate.

Automated tests, syntax checks, deterministic builds and JSON normalization do not establish browser acceptance. R4.6 remains the final integration and acceptance milestone.

## GitHub source note

This draft PR contains the implementation report and verification record. The complete cumulative source archive and patch are supplied as separate artifacts in the development handoff; the binary ZIP is not committed to this PR.
