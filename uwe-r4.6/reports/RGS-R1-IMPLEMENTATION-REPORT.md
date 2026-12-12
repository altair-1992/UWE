# UWE Relationship & Genealogy System — R1 Implementation Report

**Status:** R1 foundation implemented; source and automated acceptance checks pass.  
**Baseline:** UWE v2.0 Beta 2 — Phase I4 Increment 9 Relationship-Fix.  
**Scope:** Canonical relationship schema, identity resolution, event journal, legacy migration, and first-party writer integration.  
**Not included:** Full parentage/genealogy engine, knowledge engine, culture/legal engine, dynasty/inheritance engine, scheduled NPC relationship evaluation, or final RGS UI.

## 1. Files changed

- `engine/relationship-schema.js` — new RGS v1 schema, identity resolver, relationship normalisation, migration, legacy projection, event operations.
- `engine/state.js` — campaign load/save sanitisation integration; legacy family name matching disabled; spouse adapter records canonical relationship facts; secrecy retained in compatibility projection.
- `engine/household.js` — structured family-tie creation routed through canonical RGS API.
- `engine/world-sim.js` — confirmed off-screen social-bond outcomes routed through canonical RGS API.
- `app/npc-social-editor.js` — add/edit/end operations now use canonical RGS APIs.
- `app/repair.js` — relationship repair no longer merges character identities by matching names; unresolved migration references are surfaced for review.
- `main.js` — RGS schema module included before state normalisation.
- `build.mjs` — retains the established build output and adds `dist/UWE-v2.0-beta2-RGS-R1.html`.
- `tests/rgs-r1-contract-check.mjs` — executable R1 schema, migration, event and integration tests.

## 2. Implemented contracts

### Canonical state

RGS is stored in `S.rgs` with schema version, revision, relationship records, reserved future collections, durable event journal, pending events, projection metadata and migration status.

### Identity

- `player` and `protagonist` resolve to `character:protagonist`.
- NPC and party identities resolve only through stable IDs already present in campaign character/dossier/party state.
- Names are not identity keys.
- Name-only family records remain unresolved; they are not converted into guessed character identities.
- Unresolved legacy social links retain their source snapshot and can be retried when their stable identity becomes available.

### Graph and events

- Canonical relationship records support directed and undirected relationship categories.
- Create, update and end operations validate endpoints and duplicate relationships.
- Relationship event IDs are idempotent.
- Ended relationships remain in canonical history but are omitted from the active legacy projection.
- Legacy imports receive durable migration events.
- The RGS event journal is not truncated to the existing bounded world-event or NPC-life-event limits.

### Migration and compatibility

- `S.socialLinks` is now a compatibility projection of active canonical RGS relationships.
- The NPC social editor, household family-tie creation, world-simulation social-bond outcomes and spouse adapter route relationship creation through RGS.
- Existing emotional bond values in `S.rel` remain independently owned; RGS does not duplicate affection/trust/disposition.
- `S.npcRecords` remains the NPC dossier owner.
- Legacy family spouse/child rows migrate only when they contain an explicit resolvable ID.
- Relationship repair no longer merges identities solely because names match.

## 3. Validation results

- Baseline before R1 changes: **91/91 existing `.mjs` tests passed**.
- After implementation: **92/92 `.mjs` tests passed**, including the new RGS R1 contract test.
- JavaScript syntax validation: **all 79 `.js` source files passed** `node --check`.
- Build: passed using `node build.mjs`.
- Deterministic consecutive build: passed; standalone output SHA-256:

  `fa3c72f7e733231880e213aed2435b162c26d15223774a192e746567938acb5c`

- RGS runtime contract harness verifies canonical identity mapping, legacy import, name-only non-resolution, unresolved identity retry, explicit family ID migration, event idempotency, duplicate prevention, invalid endpoint rejection, update/end behaviour and secret visibility preservation.

## 4. Evidence boundaries and outstanding work

The checks above are source-level, Node runtime-harness, syntax and build evidence. They do **not** establish real-browser acceptance, physical-device acceptance, historical-save acceptance against user-provided saves, or live-provider acceptance. Those remain unclaimed.

The existing browser automation environment previously timed out even on a blank page; no new browser acceptance claim is made here.

## 5. R1 completion status

The canonical R1 foundation and first-party writer integration are implemented. Before declaring R1 fully release-accepted, the remaining acceptance work is:

1. Run real-browser campaign creation, relationship editing, save/reload, undo and import/export checks when a functioning browser runtime is available.
2. Validate migration against representative historical campaign saves, especially legacy family rows with ambiguous or missing IDs.
3. Confirm the repair diagnostics presentation for unresolved identity records in the running UI.
4. Measure event-journal growth under long-running campaigns before considering a separate IndexedDB store.

R2 genealogy work must not begin until these R1 acceptance limitations are reviewed and the R1 milestone is accepted.
