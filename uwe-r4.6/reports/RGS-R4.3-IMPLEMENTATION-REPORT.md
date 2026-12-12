# RGS R4.3 — Parentage Assertions, Disputes and Historical Corrections

**Status:** Engine, normalization, and campaign relationship-editor implementation completed. Automated verification passed. Real-browser, persistence, mobile, and historical-save acceptance remain pending.

## Baseline

- Starting archive: `UWE-v2.0-beta2-RGS-R4.2-integrated-source.zip`
- Starting archive SHA-256: `d6220cd8c83ac0bdcbbaf98ba98e3dbe5fb7fc62763a5595de67832159880467`
- RGS schema version: 2
- R4.3 cumulative patch SHA-256: `2561518d2290e6d6c5e13188a47e8d4113392f45e4e2bb9937b8512eb58f7da6`
- Full source ZIP integrity: passed; 30,457 entries.

## Implemented

### Parentage assertion model

- Added canonical `S.rgs.parentageClaimsById` for claims that are not yet established genealogy facts.
- Unknown parent identity can be represented without inventing a character record or creating an ancestry edge.
- Candidate parentage claims retain stable child/parent IDs where known, parentage type, state, certainty, source/provenance, evidence references, asserting character, jurisdiction, and timestamps.
- Claim states: proposed, disputed, accepted, rejected, unknown.
- Claims are excluded from ancestor/descendant/kinship projections until explicitly accepted into `parentageById`.

### Disputes and corrections

- `rgsDisputeParentage` marks an existing assertion disputed and records a linked dispute claim with alternate candidate/evidence.
- Disputed assertions remain historically stored but are excluded from active genealogy projections.
- `rgsCorrectParentage` validates a replacement edge before mutation, ends the previous assertion, creates a new stable assertion, links it through `supersedesParentageId`, and records correction reason, provenance, evidence, and valid-time bounds.
- Related dispute claims are resolved as accepted/rejected based on the corrected assertion.
- Cycle and duplicate checks run before committing corrections; failed corrections leave the prior edge unchanged.
- Existing biological, gestational, adoptive, legal, foster, step, social, and guardian parentage dimensions remain distinct.

### Character knowledge

- `rgsRecordParentageDiscovery` records knowledge only for explicitly named characters.
- Correcting world truth does not silently rewrite what a character knew in the past.

### Campaign editor

- Parent-child entry now distinguishes confirmed parentage from proposed, disputed, and unknown claims.
- Parentage type, provenance, and evidence can be recorded.
- Existing parentage can be disputed or corrected through the campaign relationship editor.
- Type/identity corrections use a new superseding assertion rather than overwriting the historical edge; ordinary edit only changes notes.

### Compatibility

- RGS schema version advanced from 1 to 2.
- Older saves receive an empty `parentageClaimsById` store during normalization.
- Existing parentage records and legacy projections remain in place.
- No separate database or name-based identity resolution was introduced.

## Verification

Fresh checks against the complete extracted R4.2 source after applying the R4.3 changes:

- Full test suite: 99/99 passed.
- JavaScript/MJS syntax checks: 206/206 passed.
- Build: passed; all three standalone outputs generated.
- Clean application of the cumulative R4.3 patch to the R4.2 baseline: passed.
- Clean patched extraction rerun: all 99/99 tests passed.
- Two consecutive standalone RGS builds produced the same SHA-256:
  `ff69868c9eb934d1a1969cc799e568722832e69928e4c551552d24b5a3f975e3`

The R4.3 regression covers unknown parent identities, candidate claims, evidence/provenance, disputes, correction history, supersession, cycle-safe failure, scoped character knowledge, normalization, and campaign-editor entry points.

## Acceptance still pending

- Real-browser testing of creating claims, disputing and correcting parentage.
- Campaign save/reload and historical save compatibility.
- IndexedDB persistence acceptance.
- Android/mobile acceptance.
- R3.1 Link Party Member browser acceptance remains independently open.

Node tests and syntax checks do not establish browser acceptance. R4.4 legitimacy and recognition, R4.5 inheritance/succession, and R4.6 full integration remain pending.
