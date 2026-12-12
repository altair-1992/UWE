# UWE RGS R3 — Automatic Kinship Propagation

R3 builds on R2.1's party-link remediation and person-relative relationship labels. Its purpose is to derive the family relationship between any two known characters from canonical parentage and partnership facts, without requiring every extended-family connection to be manually entered or permanently duplicated.

## What changed

- Added `engine/relationship-kinship.js`, included in the application bundle after the genealogy engine.
- Added `rgsGetKinshipBetween(S, characterId, otherCharacterId, options)` to return every applicable relationship from the focal character's point of view.
- Added `rgsGetKinshipNetwork(S, characterId, options)` to enumerate known related party members and NPCs, with a bounded result limit.
- Extended ancestry and descendant traversal with a bounded depth (default 32 generations; maximum 100).
- Kinship query results are cached outside campaign state and keyed by RGS revisions. Parentage create/update/end and relationship events advance those revisions, so the next query sees the new facts.
- Derived kinship is never written back as a second set of canonical relationship edges. Parentage, spouse and direct social relationship records remain the only source facts.

## Derived family relationships

R3 can derive biological, adoptive, legal, social, foster, guardian and step-parent/child labels; grandparents and grandchildren across multiple generations; full and half siblings; aunt/uncle and niece/nephew; cousin degree and removal; step-parents, step-children and step-siblings; spouse family, parent-in-law, sibling-in-law and child-in-law.

Where parentage is not established, explicitly declared half-sibling, cousin, grandparent/grandchild and aunt/uncle/niece/nephew links remain queryable as declared facts. They do not fabricate biological or legal parentage.

## Person-relative roles

The Creation Studio relationship picker is now grouped into Family & lineage, Marriage & partnership, Friendship & social, Guidance & hierarchy, and Other. Each saved relationship previews both sides, for example “Your role: Master · Other member's role: Disciple”. Reciprocal role values remain synchronised. Best friend and former spouse are retained as distinct subtypes rather than flattened into generic friend/spouse labels.

## API contract

`rgsGetKinshipBetween` returns `{ ok, characterId, otherCharacterId, relations }`. Each relation contains a stable `code`, display `label`, `category`, and supporting metadata such as parentage ID, generation, cousin degree/removal, common ancestor or the relationship record ID.

`rgsGetKinshipNetwork` returns `{ ok, characterId, revision, members, truncated }`. `limit` defaults to 500 and is capped at 1,000.

These APIs report world-state facts and derived kinship, not what a particular NPC knows. Character-scoped knowledge, secrecy and belief checks remain a separate layer; callers must apply those checks before showing hidden facts to a character.

## Verification boundary

The R3 automated suite covers directional labels, parentage types, extended family, cousin degree, step-family, in-laws, social hierarchy, declared relations, cache invalidation and the no-duplicate-derived-write invariant. Automated tests and syntax/build checks do not replace real-browser, physical-device or historical-save acceptance.
