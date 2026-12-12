# UWE Relationship & Genealogy System — R3 Implementation Report

**Project:** UWE v2.0 Beta 2  
**Increment:** RGS R3 — Automatic Kinship Propagation  
**Baseline:** RGS R2.1 party-link and role-based relationship remediation  
**Status:** Source implementation and automated verification complete; browser/device and historical-save acceptance remain pending.

## 1. Objective

Derive extended kinship automatically from canonical parentage and spouse facts. A character should be able to ask what another known character is to them and receive person-relative labels, without storing every inferred aunt, cousin, grandparent or in-law as an independent truth record.

## 2. Implementation

### New service

`engine/relationship-kinship.js` adds:

- `rgsGetKinshipBetween(S, characterId, otherCharacterId, options)` — returns all applicable relationships from the focal character's perspective.
- `rgsGetKinshipNetwork(S, characterId, options)` — enumerates known related party/NPC characters and their derived/direct labels.
- Ancestor-distance and ordinal helpers for cousin-degree/removal calculation.
- A WeakMap query cache keyed by RGS revision and relationship/genealogy projection revisions.

`main.js` includes the new module after `engine/genealogy-engine.js`.

### Automatic family derivation

The service derives direct parent/child labels by parentage type; multi-generation grandparent/grandchild; full/half siblings; aunt/uncle; niece/nephew; cousin degree and removal; step-parent/child/sibling; spouse; parent-in-law; sibling-in-law; and child-in-law.

Explicitly declared extended-family roles are retained when parentage is unknown. A declared cousin or aunt/uncle link is not converted into invented biological parentage.

### Relationship editor refinement

The Creation Studio picker now groups relationship roles into meaningful categories and previews the reciprocal label. The existing stable relationship ID and two-profile reciprocal synchronization are preserved. Best friend and former spouse remain distinct relationship subtypes.

### Cache and persistence

Derived kinship is not written into `S.rgs.relationshipsById` or `S.rgs.parentageById`. The genealogy index and kinship query cache remain runtime-only and rebuild from campaign state. Parentage mutations advance genealogy revision; relationship events advance relationship revision. Traversal defaults to 32 generations and is capped at 100; network results default to 500 and are capped at 1,000.

## 3. Files changed

- `engine/relationship-kinship.js` — new derived kinship and network APIs.
- `engine/genealogy-engine.js` — bounded ancestor/descendant traversal.
- `engine/relationship-schema.js` — declared extended-family role migration and reciprocal direction handling.
- `main.js` — include R3 service and grouped relationship editor with reciprocal preview.
- `styles.css` — responsive, muted reciprocal-role preview styling.
- `build.mjs` — versioned R3 standalone output.
- `tests/rgs-r3-automatic-kinship-propagation-check.mjs` — R3 runtime regression coverage.
- `tests/rgs-creation-studio-unified-relationships-check.mjs` — grouped editor and reciprocal-preview assertions.

## 4. Verification

| Check | Result |
|---|---:|
| Repository test scripts | **57/57 passed** |
| JS/MJS syntax checks | **202/202 passed** |
| Build | Passed |
| Deterministic rebuild | Passed; consecutive standalone SHA-256 identical |
| Standalone SHA-256 | `8ffb69ca3b193e0e19aa47077dba236c67226f7dcefb451c33ece2ff63ec247c` |
| Source ZIP integrity | Passed after packaging |

R3 tests cover: parent/child direction; biological/adoptive parentage; grandparents; full/half siblings; aunt/uncle; first cousins; spouse and in-laws; step-family; mentor/student; master/disciple; declared extended-family roles; best friend; former spouse; relationship network; revision-based cache invalidation; and the invariant that inferred kinship never creates duplicate canonical relationship records.

## 5. Acceptance boundary

A real-browser smoke attempt on the R3 standalone build used headless Chromium with a 25-second timeout; Chromium exited with timeout code 124 and produced zero DOM bytes. This is an environment/browser-launch failure, not a successful browser acceptance. No physical-device acceptance is claimed. Representative historical campaign saves have not been supplied for round-trip testing. Live provider/AI behavior is outside this R3 increment. R2.1's Link Party Member control remains subject to real-browser acceptance even though its source helper and automated persistence tests pass.
