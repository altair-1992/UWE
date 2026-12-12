# UWE v2.0 Beta 2 — I4 Increment 9 Relationship System Fix

Date: 11 December 2026
Baseline: `UWE-v2.0-beta2-Phase-I4-Increment-9.zip`

## Reported issue

The user reported that the relationship system did not allow linking companions and player characters.

## Source audit findings

1. The party relationship editor was rendered for AI companions and the second player-controlled protagonist, but not for the main protagonist.
2. The main protagonist's canonical campaign profile used the legacy `characterRelationships` list, while the party editor's `targetCharacterId` links were held on individual party profiles.
3. Party relationship records were one-sided. Creating a relationship from a companion profile did not create the matching relationship on the player profile, and removing a relationship did not remove a counterpart record.

## Changes made

- Added a dedicated `protagonistRelationships` collection to `CreationDraft` normalization.
- Added the main protagonist to the shared party-profile roster with the stable ID `character:protagonist` and exposed the relationship editor in Stage 5 (Character Identity & Background).
- Kept second-protagonist and companion editors wired to the same party roster. Only currently enabled party members are offered as link targets; disabled companion profiles remain retained in the draft.
- Added `synchronizeUwePartyRelationship()` as a draft-only helper. It creates or updates the reciprocal record using the same relationship ID, mirrors type/disposition/trust/context, and removes the reciprocal record when the originating relationship is removed or retargeted.
- Included the main protagonist's party links in the canonical character profile passed to campaign candidate construction. Companion and second-protagonist profile relationship records continue through their own normalized profiles.
- Extended automated checks for draft round-trip, reciprocal relationship creation/update/removal, main protagonist UI exposure and campaign profile persistence.

## Verification

- 52/52 `.mjs` test files passed.
- 189/189 JavaScript and MJS syntax checks passed.
- Production standalone build completed.
- Two consecutive post-bootstrap builds produced identical output.
- ZIP archive integrity checked after packaging.
- Standalone HTML SHA-256: `4e2d4d3dd372445c391cefc9bcdce8b52bea6c7d66a241c8079325257bfb59c5`

## Acceptance limitations

- Live browser UI acceptance was not run: the connected browser context was unavailable in this session. This report does not claim real-browser verification.
- Android/device, historical-save and live AI-provider acceptance remain outstanding from I4.

## Result

The missing main-protagonist relationship editor and one-sided relationship storage are fixed in source and covered by automated regression checks. Phase I4 remains open pending live browser and remaining environment acceptance.
