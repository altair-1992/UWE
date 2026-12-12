# UWE v2.0 Beta 2 — RGS R1.1 Starting Relationships Integration

## Purpose

This increment completes the Creation Studio side of R1 workflow convergence. The Starting Situation & Affiliations stage is the single place where starting relationships between player-controlled characters and AI companions are authored.

## Creation Studio changes

- Added one unified `Starting Relationships` section to Stage 7 (`starting_situation`).
- The section uses the same relationship editor component for the protagonist, second player-controlled character and all enabled companions.
- Removed relationship editor controls from the Stage 5 protagonist identity view, the second-protagonist profile card and individual companion cards.
- Removed the competing free-text relationship editor tab from the character profile workspace. Legacy free-text relationship data remains preserved for migration/compatibility; it is not silently discarded.
- Kept organizational affiliations separate from person-to-person relationships.
- Kept reciprocal party links synchronized using stable character IDs and one link ID.

## Directional relationship semantics

- Parent / Child are inverse views of one parentage fact.
- Mentor / Student are inverse views of one mentorship fact.
- Sibling, Spouse, Friend, Ally, Rival, Enemy and Colleague remain available.
- During RGS import, Child and Student rows reverse endpoints before canonical graph import. Reciprocal parent/child rows therefore converge on one parentage record.
- Parentage is stored in `S.rgs.parentageById`, not as an ordinary social edge.

## Compatibility

- Existing draft `protagonistRelationships`, additional-player `relationships`, and companion `relationships` arrays remain the pre-launch draft representation.
- Existing free-text `characterRelationships` are retained, but no longer compete with the stable-ID party relationship editor.
- On campaign normalization, the RGS migration imports explicit stable-ID links. It does not guess a target from a name.

## Verification

- All 94 repository `.mjs` test scripts passed.
- All 199 JavaScript and module syntax checks passed.
- Source build passed.
- Consecutive builds produced identical SHA-256 output.
- ZIP integrity check passed.
- Headless Chromium did not complete within the available execution window; browser interaction acceptance remains pending.
