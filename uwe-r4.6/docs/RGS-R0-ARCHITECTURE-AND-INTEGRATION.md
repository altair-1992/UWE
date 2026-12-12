# UWE Relationship & Genealogy System (RGS)
## R0 — Architecture audit, domain contracts and integration foundation

**Baseline:** UWE v2.0 Beta 2 — RGS R1 source archive supplied for this project  
**Status:** R0 implementation foundation; R1 workflow remediation remains a subsequent increment  
**Persistence decision:** campaign-owned `S.rgs` inside the existing campaign state and save/rollback path

---

## 1. R0 objective

R0 establishes one authoritative relationship and genealogy domain for Creation Studio, campaign character profiles, NPC social tools, family/dynasty views and background simulation. It defines data ownership and service boundaries before further UI or simulation work. R0 does not claim that every legacy editor has already been redirected to the canonical service.

## 2. Baseline audit — observed in the supplied source

The current source contains `engine/relationship-schema.js` and an `S.rgs` envelope with relationship, parentage, knowledge, house, inheritance, event-journal and migration collections. It already provides stable-ID resolution, basic relationship create/update/end events, legacy `S.socialLinks` projection and a conservative migration path for social links and explicitly identified legacy spouse/child rows.

The following gaps are material to the architecture:

- `relationshipsById` is normalised and has CRUD operations, but the baseline has no dedicated graph query module.
- `parentageById`, `knowledgeById`, `housesById` and `inheritanceClaimsById` are placeholders in the envelope; they do not yet have complete domain services.
- `S.socialLinks` remains a compatibility projection. `S.rel` remains the owner of NPC affection/trust/disposition and must not be duplicated into RGS.
- `S.family.spouses` and `S.family.children` are legacy structures. Name-only identity must not be guessed during migration.
- Creation Studio retains relationship data in draft/profile arrays (`protagonistRelationships`, `additionalPlayerCharacters[].relationships`, `companions[].relationships`, and `characterRelationships`). These are not yet proven to converge on one canonical draft graph.
- Campaign NPC social tooling and character profile tooling are separate integration surfaces. The existence of RGS helpers does not establish that all editors call them.
- `engine/world-sim.js` has a bounded activity feed and chronicle. These are not durable relationship truth and must not become the genealogy event journal.
- `main.js` expands source includes through `build.mjs`; new runtime modules must be included in that source build path.

## 3. Ownership boundaries

| Domain | Canonical owner | RGS responsibility |
|---|---|---|
| Character identity and stable IDs | Existing character/party/NPC systems | Validate and reference IDs; never own duplicate character profiles |
| Direct relationship facts | `S.rgs.relationshipsById` | Create, update, end, query and journal direct edges |
| Parentage and lineage facts | `S.rgs.parentageById` | Store explicit parent-child facts and their distinct legal/social/biological dimensions |
| Affection, trust and disposition | Existing `S.rel` | Read through a future query adapter; do not copy or dual-write |
| Character knowledge/belief | `S.rgs.knowledgeById` | Store per-character knowledge of a stable fact; never equate knowledge with world truth |
| Houses and inheritance claims | `S.rgs.housesById`, `S.rgs.inheritanceClaimsById` | Store dynasty identity and claims; succession resolution remains a separate policy service |
| Event history | `S.rgs.eventJournal` | Durable, idempotent domain history; not the capped activity feed |
| Legacy social graph | `S.socialLinks` | Temporary compatibility projection only; no long-term second writer |
| Legacy family rows | `S.family` | Migration input/compatibility only until migration acceptance |

## 4. Canonical state envelope

`S.rgs` remains embedded in the campaign state to inherit existing save, load, rollback and export behaviour:

- `schemaVersion`, `revision`
- `relationshipsById`
- `parentageById`
- `knowledgeById`
- `housesById`
- `inheritanceClaimsById`
- `eventJournal`, `pendingEvents`
- `projectionMetadata` for relationship/genealogy cache revisions
- `migration` with imported source keys and unresolved records

Do not introduce a separate IndexedDB store until measured campaign size, write amplification or query latency demonstrates a need. If that threshold is reached, storage migration must be transactional and preserve existing export/import semantics.

## 5. Relationship graph contract

A relationship edge is a direct fact between two stable character IDs. Its fields include category/type, subtype, status, time bounds, secrecy, public recognition, notes and origin event. Directed types retain endpoint order; spouse and sibling edges are treated as undirected for duplicate/query purposes. Ending an edge preserves its historical record.

The graph query layer must support:
- all active or historical edges for a character;
- filtering by relationship type and visibility;
- relationships between two characters;
- stable-ID validation and explicit failure for missing/ambiguous identities.

No editor may write directly to a second relationship array after the canonical RGS editor is integrated.

## 6. Parentage and genealogy contract

Parentage is a direct fact, not a derived kinship label. The record separates:
- parent and child stable IDs;
- parentage type: biological, adoptive, legal, social, foster, guardian or step;
- genetic contribution and gestational-parent indicators;
- legal recognition and social recognition;
- legitimacy and inheritance eligibility;
- certainty/dispute state, origin and history.

The system must permit multiple parents and preserve distinct dimensions. A legal parent is not automatically a genetic parent; social recognition is not proof of biological parentage; legitimacy and inheritance eligibility are not inferred from relationship status.

Ancestors, descendants and siblings are derived from direct parentage edges. Cousins, aunts/uncles, nieces/nephews and in-laws are subsequent query projections. Derived kinship must be rebuildable and must not be persisted as independent truth. Parentage creation rejects cycles. Half-siblings are supported; query policy can require all or any shared parent.

## 7. Knowledge and secrecy contract

World truth and character knowledge are separate. A character-specific knowledge record references a stable fact ID and records one of: known, suspected, believed, unaware or disputed, plus confidence, discovery time, source and evidence. A secret relationship or parentage fact does not become visible to an NPC merely because it exists in `S.rgs`.

Visibility is evaluated for the observing character at query time. UI visibility and narrative prompting must use that character's knowledge, not global state as omniscient input.

## 8. Culture, law and unrestricted formation

Relationship and marriage formation is unrestricted. Cultural/legal rules may affect public recognition, legitimacy, inheritance, social standing and consequences; they do not block the underlying relationship or partnership record from being created. Emotional state remains separate from legal/marital status.

## 9. Dynasty and inheritance contract

Houses/dynasties are stable entities. Membership, lineage and inheritance claims must reference stable IDs. A claim records claimant, subject/estate, house, basis, status and priority/evidence. Parentage and partnership facts may inform succession policy but do not silently decide it. Contested claims remain representable.

## 10. Event processing and hybrid simulation

RGS uses event-driven immediate updates for confirmed player/system actions and bounded scheduled evaluations for NPC/background behaviour. The event journal is durable and idempotent. Pending work is separate from completed history. A simulation proposal is not a confirmed relationship fact: it must remain a proposal until an explicit rule or authorised actor confirms it.

The existing elapsed-time simulation scheduler may call RGS evaluation services at bounded intervals. It must not directly mutate relationships based solely on speculative narrative text. Event processing must be retryable and duplicate-safe.

## 11. Migration policy

Migration is versioned, idempotent and non-destructive:

1. Stable character IDs are authoritative.
2. Legacy names may help a user review candidate matches, but never silently resolve an identity.
3. Import `S.socialLinks` only when both endpoints resolve.
4. Import legacy spouse/child rows only when an explicit stable identity resolves and the parent role is unambiguous.
5. Keep unresolved raw records and a reason for later reconciliation.
6. Do not convert `S.rel` affection/trust into relationship facts.
7. Do not promote free-text profile/background descriptions or AI proposals into confirmed graph edges.
8. Retain legacy data until parity and rollback acceptance; then make legacy collections read-only projections before eventual retirement.

## 12. UI and Creation Studio integration

The intended Creation Studio remains ten semantic stages. Initial aptitude, attributes, skills, techniques, talents and starting mastery belong under **Protagonist Archetype & Profession**. **Progression & Abilities** owns advancement frameworks, tracks, unlock rules and long-term development, not a duplicate initial skill editor.

Character identity/background remain distinct from mechanics. Family and relationships use the same canonical graph/parentage service. The user-facing workflow must have one relationship editor and one participant selector covering protagonist, additional player characters and AI companions. No separate player-only and companion-only relationship button paths are to remain.

The starting-situation stage may expose the unified starting relationship/party workflow, but any alternate entry point must edit the same canonical draft records. It must not create a second graph or a separate relationship persistence model.

## 13. Module boundaries introduced by R0

- `engine/relationship-schema.js` — canonical state envelope, stable-ID resolver, migration compatibility and core relationship writes.
- `engine/relationship-events.js` — durable event journal and pending-event helpers.
- `engine/relationship-graph.js` — graph queries over canonical relationship edges.
- `engine/genealogy-engine.js` — parentage validation, cycle prevention and derived ancestor/descendant/sibling queries.
- `engine/relationship-knowledge.js` — character-scoped knowledge records.
- `engine/relationship-culture.js` — recognition/consequence assessment without formation blocking.
- `engine/relationship-dynasty.js` — house and inheritance-claim records.

These services are included by `main.js` and therefore flow through the existing `build.mjs` source expansion. The services operate on `S.rgs`; none creates a parallel state store.

## 14. R0 exit criteria

- [x] Source baseline and current RGS integration surfaces audited.
- [x] Ownership and state boundaries documented.
- [x] Graph query layer introduced.
- [x] Parentage record, cycle guard and basic kinship queries introduced.
- [x] Character-specific knowledge record service introduced.
- [x] Recognition assessment preserves unrestricted formation.
- [x] House and inheritance-claim record services introduced.
- [x] Durable event journal/pending-event helpers introduced.
- [x] New modules included in the actual source build graph.
- [ ] R1 editor/workflow convergence and party-profile migration.
- [ ] Full genealogy projections (cousins, in-laws, step/adoptive views) and UI.
- [ ] Hybrid NPC relationship evaluation and confirmed-event integration.
- [ ] Browser/device and real-save acceptance.

R0 is an architecture foundation, not the RGS release-completion milestone. The unchecked items remain explicit follow-on work.
