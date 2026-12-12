# UWE Relationship & Genealogy System — R2.1 Party Relationship Remediation

**Project:** UWE v2.0 Beta 2  
**Increment:** RGS R2.1 — Link Party Member persistence and role-based relationship semantics  
**Baseline:** RGS R2 source with Stage 7 Starting Relationships editor  
**Status:** Source remediation complete; automated tests, syntax checks, build and deterministic rebuild pass. Real-browser/device and historical-save acceptance remain pending.

## 1. Why the R2 button still appeared not to work

R2 fixed the protagonist's array ownership, but the UI still created an empty relationship row with no `targetCharacterId` and no `name`. `app.paint()` runs `normalizeCreationDraft()`, whose relationship normalizer intentionally filters rows unless they have a target ID or name. The new row was therefore discarded during the repaint immediately after the button click.

R2.1 fixes the actual failing transition rather than relaxing validation:

- The Link Party Member action now calls `createUwePartyRelationship()`.
- The helper validates both party members, creates a complete row with a stable target ID and target name, and immediately creates the reciprocal row.
- The complete row survives CreationDraft and character-profile normalisation.
- Failed links return an explicit reason and show an error notification; successful links repaint and confirm the linked names.
- The helper is covered by runtime tests, including reciprocal creation and RGS import.

## 2. Relationship semantics are now person-relative

The relationship label is defined from the perspective of the character whose profile section is being edited. The other character receives the reciprocal label automatically. Examples:

| Character A selects | Character B sees |
|---|---|
| Parent | Child |
| Adoptive parent | Adopted child |
| Foster parent | Foster child |
| Step-parent | Step-child |
| Mentor | Student |
| Master | Disciple |
| Lord | Vassal |
| Guardian | Ward |
| Employer | Employee |
| Commander | Subordinate |
| Spouse / Friend / Rival / Enemy | Same mutual relationship |

The editor also supports sibling, half-sibling, cousin, aunt/uncle, niece/nephew, grandparent, grandchild, former spouse, betrothed (kept distinct from marriage), romantic partner, best friend, ally, colleague and business partner.

The reciprocal labels are not separate guesses or duplicate user inputs: one relationship ID is shared by both profile views. The canonical RGS edge stores the correct direction for hierarchical roles. Parentage types (biological, adoptive, foster and step) continue through the genealogy engine. Declared half-sibling and cousin relationships are queryable without inventing unknown parentage.

## 3. Source changes

- `main.js` — Link Party Member now creates a complete selected-target link and explains the person-relative relationship convention.
- `data/creation-draft.js` — added `createUwePartyRelationship()` and a central reciprocal-role map; robust endpoint and duplicate-ID validation.
- `engine/relationship-schema.js` — expanded canonical relationship types and imported directional role mapping.
- `engine/genealogy-engine.js` — sibling and cousin queries include explicit declared links without fabricating parentage.
- `tests/rgs-creation-studio-unified-relationships-check.mjs` — complete-link creation, reciprocal role labels, parentage, mentor/student, master/disciple, declared sibling/cousin and canonical RGS import.
- `tests/rgs-r2-party-link-and-genealogy-check.mjs` — updated to assert the complete-link creation path rather than the removed blank-row behavior.
- `build.mjs` — standalone RGS output is now versioned as `UWE-v2.0-beta2-RGS-R2.1.html`.

## 4. Verification performed

| Check | Result |
|---|---:|
| Repository test scripts (`tests/*.mjs`) | **56/56 passed** |
| JavaScript and MJS syntax checks | **200/200 passed** |
| Build | Passed |
| Consecutive deterministic rebuild | Passed |
| Standalone build SHA-256 | `b9da856641f725f06fddee7f969f509a298e94d1c43a5f4fd011a9ec18faf434` |
| Source ZIP integrity | To be verified at packaging |

The tests include Node runtime harnesses and source-level integration assertions. They do not substitute for a real browser session. A headless Chromium attempt on the R2.1 standalone build timed out after 25 seconds and produced no DOM output, so browser interaction is not claimed as accepted. Physical-device testing, representative historical-save round-trip, undo/redo interaction and live provider/AI acceptance remain pending.

## 5. Acceptance boundary

R2.1 corrects the known normalisation failure and exercises the helper-to-RGS path in automated tests. It is not labelled fully browser-accepted until the Creation Studio control is exercised in a real browser with a multi-member party and the resulting campaign is saved and reloaded.
