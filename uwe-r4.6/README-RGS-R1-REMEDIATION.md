# UWE v2.0 Beta 2 — RGS R1 Workflow Convergence

## Scope

This increment continues from the R0 domain foundation and corrects the R1 integration gaps between Creation Studio party profiles, the campaign character register, and the Relationship Network.

## Changes

### Canonical identity resolution
- Party profile IDs are authoritative for player-controlled characters and companions.
- Companion `entityId` aliases resolve to the associated stable party profile ID before the NPC dossier namespace is considered.
- Independent NPC dossier IDs remain valid RGS character IDs.
- No identity is inferred from a display name.

### Party-profile migration
- `rgsImportPartyProfileRelationships` imports explicit `profile.relationships` records from `party.playerControlled` and `party.companions`.
- Records require `targetCharacterId` (or explicit `toCharacterId`). Name-only rows are retained in the migration unresolved report.
- Migration is idempotent and retries unresolved explicit IDs on later normalization passes.
- Reciprocal friend, ally, and colleague profile records converge to a single undirected canonical edge.

### Parentage integration
- Legacy `parent_child` links migrate into `S.rgs.parentageById`, not the ordinary relationship edge collection.
- The legacy `S.socialLinks` projection includes active parentage records for compatibility with existing Family Tree / Relationship Network views.
- Secrecy is retained separately from legal/social recognition.
- The common `rgsCreateRelationship` entry point routes `parent_child` creation to the genealogy service.
- Parentage can be edited and ended; ending retains the historical record and appends an event.

### Unified campaign editing
- The Relationship Network participant picker includes the protagonist, additional player-controlled characters, companions, and independent NPCs.
- Companion dossier aliases are de-duplicated against their canonical party profile IDs.
- The character profile editor no longer exposes a separate free-text relationship writer. Existing profile relationship data is preserved; relationship changes go through the canonical Relationship Network.
- Relationship edit/remove actions now support both ordinary relationship edges and parentage records.

## Verification

- Full repository test suite: **54/54 passed**.
- JavaScript syntax checks: **198/198 passed**.
- Source build: **passed**.
- Deterministic rebuild: **passed** (SHA-256 identical across consecutive builds).
- RGS R0 domain tests: passed.
- RGS R1 contract/integration tests: passed.

## Not yet verified

- Real-browser interaction acceptance was not run in this environment.
- Physical Android/iOS device acceptance was not run.
- Historical user save round-trip testing was not run because no representative historical saves were supplied.
- Live provider/AI acceptance was not run.

## Architecture boundary retained

`S.rgs` remains the canonical campaign-owned relationship/genealogy state. `S.socialLinks` is a compatibility projection, not a second authoritative writer. Existing `S.rel` affection/trust/disposition remains separately owned by the bond system. RGS knowledge remains character-scoped and does not imply world truth.
