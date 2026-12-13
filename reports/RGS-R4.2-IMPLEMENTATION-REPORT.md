# RGS R4.2 — Reproduction, Gestation, Birth, Adoption and Discovery

**Status:** Engine/API increment implemented and reproducibly patched against the uploaded R3 baseline. Automated verification passed. Browser/UI and save/reload acceptance remain pending.  
**Baseline ZIP:** `UWE-v2.0-beta2-RGS-R3-source.zip`  
**Baseline SHA-256:** `f9d5fa92f8e4cbbabda3e8f2ab0acbadd197679435518429e3f8978d41974786`  
**Integrated patch SHA-256:** `fdab1242878e66492b5ddf4711ea0f0a22c1eb86a594ca231b8acbd9dd162841`  
**Standalone RGS build SHA-256:** `8e11ae9a80f3508fd5aa9a6bfa2fa0e96d0ebfa67a76a356ab2d2f969fa40938`  
**Integrated source ZIP SHA-256:** `d6220cd8c83ac0bdcbbaf98ba98e3dbe5fb7fc62763a5595de67832159880467`  
**Integrated source ZIP integrity:** passed; 30,455 entries.

## Scope implemented

A new `engine/relationship-reproduction.js` module adds campaign-owned records within the existing `S.rgs` state:

- `conceptionsById`
- `pregnanciesById`
- `birthsById`
- `adoptionsById`

No parallel database or replacement campaign store was introduced. The module is included in the main application build and normalized through the existing RGS state normalization path.

### Conception and pregnancy

- Conception attempts and confirmed, unsuccessful, unknown or disputed conception states.
- Natural, assisted, supernatural, artificial, setting-defined and unknown mechanisms.
- Explicit participant and genetic-contributor IDs.
- Pregnancy records with gestational parent, genetic contributors, intended parents and legal parents stored as distinct roles.
- Gestation group/plurality metadata for multiple gestation.
- Active, completed, loss, termination, stillbirth, transfer, unknown and disputed pregnancy states.
- Expected and actual world-time anchors, visibility, evidence and notes.

### Birth

- Birth records link to an existing child character ID for live births; the engine does not fabricate a character from a pregnancy.
- Stillbirth/unknown outcomes can be recorded without inventing a living character identity.
- Multiple births can share a group ID while retaining separate child identities.
- Explicit genetic, gestational and legal roles from the pregnancy are materialised as separate parentage assertions at birth.
- Intended-parent status is not silently converted into legal or biological parentage.
- Parentage edges continue to use the canonical `parentageById` store and cycle prevention.

### Adoption and discovery

- Adoption adds adoptive parentage edges and recognised legal/social status without deleting or replacing biological ancestry.
- Reproductive discovery records update only explicitly named characters in `knowledgeById`.
- Events do not automatically reveal conception, pregnancy, birth or adoption facts to everyone.
- Evidence and confidence remain attached to character-specific knowledge.

### Event handling

- Stable IDs and idempotent event-journal entries for conception, pregnancy, outcome, birth, adoption and discovery operations.
- Terminal pregnancy outcomes cannot be silently overwritten.
- Normalization preserves valid records and drops malformed or unresolved participant references safely.

## Combined patch contents

The integrated patch contains 11 source/test files. It includes the previously developed R3.1 explicit party-link workflow and R4.1 partnership source changes, plus R4.2 reproduction APIs and regression tests, so the source patch can be applied to the original R3 ZIP as one cumulative change.

## Verification on a clean extraction

The patch was dry-run and applied to a fresh extraction of the original ZIP.

- Patch application: passed.
- Full automated test suite: 98/98 passed.
- JavaScript/MJS syntax checks: 205/205 passed.
- Application build: passed; all three standalone targets generated.
- Two consecutive RGS standalone builds: deterministic SHA-256 confirmed.

## Acceptance still pending

- Real-browser workflows and user-facing UI for creating/editing reproductive records.
- Campaign save/reload and historical-save compatibility.
- IndexedDB persistence acceptance.
- Android/mobile acceptance.
- R3.1 Link Party Member browser acceptance remains an independent open gate.

This milestone is an engine/API implementation, not browser acceptance or completion of R4.2 UI. R4.3–R4.6 remain pending.
