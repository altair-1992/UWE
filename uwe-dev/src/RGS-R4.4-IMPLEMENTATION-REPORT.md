# RGS R4.4 — Contextual Legitimacy and Recognition

**Status:** Engine/API and schema implementation complete; automated verification passed. Campaign-facing assessment UI, browser acceptance, save/reload acceptance, mobile acceptance and historical-save acceptance remain pending.

## Verified baseline

- Input archive: UWE-v2.0-beta2-RGS-R4.3-integrated-source.zip
- Input archive SHA-256: 3d2f079c1125f8efa9b854ef4213abf5683a0e4a6a2a62dad1e5695f1801cd9b
- Input ZIP integrity: passed.
- RGS schema version before R4.4: 2.
- RGS schema version after R4.4: 3.
- Cumulative source patch SHA-256: a40a003d9cb86149167a1fa679769a79614b19a225602c52fc79917933946d43.

## Implemented

### Contextual assessment model

Added engine/relationship-legitimacy.js and the canonical campaign-owned S.rgs.legitimacyAssessmentsById store.

Each assessment records the child character ID, outcome, jurisdiction, culture, house/dynasty and assessed world-time context, policy ID/version, matched rule ID, reasons, relevant parentage/partnership fact snapshot, optional superseded assessment ID, event ID and timestamp.

Outcomes: legitimate, illegitimate, unrecognised, contested and unknown.

### Rule evaluation

Policies supply ordered legitimacyRules with explicit conditions. Supported conditions include jurisdiction, culture, house, parentage types, minimum recognised parentage count, presence of parentage, disputed parentage, recognised partnership and partnership kinds.

Rules are evaluated by descending priority with stable ID tie-breaking. If no rule matches and no explicit policy default is configured, the result is unknown; the engine does not invent universal marriage, birth, adoption or legitimacy laws.

### Historical context

Assessment facts are evaluated against requested world-time where the clock is comparable (numeric, ISO date/time, or same-prefix numbered labels such as year-10). Opaque incomparable clocks are not guessed. Former/annulled partnerships and ended parentage can contribute to a historical assessment only when their stored validity interval supports it.

### Separation of concerns

- Legitimacy assessment does not alter biological/genetic parentage.
- It does not create, delete or rewrite parentage assertions.
- It does not modify inheritance eligibility or inheritance claims.
- Adoption can be considered by policy while biological ancestry remains intact.
- Disputed parentage is visible to the assessment as disputed context, not silently resolved.
- Unaccepted parentage claims do not become established genealogy edges.

### Persistence and events

- Schema v3 adds legitimacyAssessmentsById additively; existing RGS stores are preserved.
- Assessments are append-only; a new assessment can explicitly supersede an earlier one.
- Event IDs are idempotent.
- Normalization retains valid assessments and drops invalid character references/outcomes.

## Verification

- Full automated test suite: 100/100 passed.
- JavaScript/MJS syntax checks: 208/208 passed.
- Build: passed; all three standalone outputs generated.
- Two consecutive builds: deterministic RGS standalone output SHA-256 ab41f4f70e7bccc0e0596ea52185388ea4fa79ed4dce408fa26016a4fa23f3e1.
- Cumulative patch dry-run and clean application to a fresh extraction of the R4.3 archive: passed.
- Input ZIP integrity: passed.

## Acceptance still pending

- Campaign-facing UI to create/view/reassess legitimacy assessments.
- Real-browser workflow acceptance.
- Campaign save/reload and historical save compatibility.
- IndexedDB persistence acceptance.
- Android/mobile acceptance.
- R3.1 Link Party Member browser acceptance remains independently open.

Node tests, syntax checks and deterministic builds do not establish browser acceptance. R4.5 inheritance/succession and R4.6 full integration/acceptance remain pending.
