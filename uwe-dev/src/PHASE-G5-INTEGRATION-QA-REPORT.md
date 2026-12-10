# Phase G5 — Integration, QA and Collapsible Section Pass

**Status:** Automated integration and regression checks passed. Interactive browser, Android and live-provider acceptance remain outstanding.

## Scope

Phase G5 closes the planned Phase G sequence by auditing the combined creation-extension workflow and applying the shared collapsible-section component to long or independently configurable Creation Studio sections.

## Collapsible-section implementation

The shared `uwSection` component is used through `wrapCreationSection`. It provides:
- Stable section IDs.
- Persistent open/closed state in the app configuration (`wizOpen`).
- Accessible button headers with `aria-expanded`.
- A concise summary while collapsed.
- Default-open choices for the most important first-use sections.
- Existing theme-aware shared styling.

### Creation Studio sections now collapsible

| Stage | Collapsible section | Default |
|---|---|---|
| World | World Foundation | Open |
| World | World Modifiers & Systems | Closed |
| World | Universal World Settings | Closed |
| World | Genre & Foundation Details | Closed |
| Canon | Story Premises | Open |
| Canon | Campaign Objectives | Closed |
| Canon | World Premise | Open |
| Canon | Preset Canon & Lore | Closed |
| Canon | World Rules, Laws & Canon | Closed |
| Canon | Import World from Document | Closed |
| Abilities | Progression Frameworks | Open |
| Abilities | Starting Attributes & Traits | Open |
| Location | Starting Location & Danger | Open |
| Identity | Identity & Personality | Open |
| Identity | Adaptive World & Character Details | Open only when essential fields exist |
| Identity | Special Cheat / Unique Advantage | Open only when enabled |
| Identity | Secret Inheritance | Open only when enabled |
| Identity | Character Structure & Party | Closed |
| Origin | Origin & Affiliations | Open |
| Relationships | Relationships & Assets | Open |
| Opening | Narrative Style | Open when a style is selected |
| Opening | Starting Scenario | Open |
| Opening | Opening Event | Closed |
| Opening | Custom Opening Hook & Scene | Open |

The identity and party sections have alternate Quick Start/full-creation render paths, so their stable IDs appear in two mutually exclusive render branches. They are not duplicated within one rendered stage.

Adaptive creation retains its nested collapsible groups: Identity & Heritage, Progression, Metaphysical, Capabilities, Society & Affiliations, Condition, World-Specific and Additional Details.

## Integration and regression review

- Verified the creation extension resolver remains wired to foundation, modifier, premise, archetype, progression and advantage selections.
- Verified adaptive answer persistence, active-field campaign snapshotting and initial narration integration remain covered by Phase G4 tests.
- Verified narrative profile, cheat preset, unlimited freeform cheat and secret inheritance integrations remain covered by their prior phase tests.
- Verified cheat and secret inheritance remain separate collapsible sections.
- Verified the shared collapsible component persists state using stable section IDs and exposes accessible expanded/collapsed state.
- Updated the standalone build name and historical tests that assert the current build output.

## Verification

- **39/39** test scripts passed individually, including the complete smoke suite.
- **102/102** JavaScript/MJS files passed `node --check`.
- Standalone HTML build succeeded.
- Assembled module syntax passed.
- Unresolved include markers: **0**.
- ZIP integrity verified after packaging.

Not performed: interactive browser acceptance, mobile Android device testing, accessibility testing with assistive technology, and live AI-provider testing. Automated checks do not replace those acceptance tests.

## Further collapsible opportunities (not implemented in this phase)

1. **Campaign review:** Separate collapsible summaries for world, canon, protagonist, progression, party, advantages/inheritance and opening setup. Keep validation errors visible even when a section is collapsed.
2. **Settings:** Group long settings screens into collapsible categories such as AI providers, model parameters, narration, storage/import-export, accessibility and advanced controls. Keep frequently used controls visible.
3. **Lore/Codex/Archives:** Collapse entries by top-level category or document heading; keep search and filters outside the collapsible groups.
4. **Character profile editor:** Collapse optional biography, history, affiliations, secrets and advanced identity sections. Keep horizontal tabs for major editor views rather than replacing tabs with nested accordions.
5. **Imported lore preview:** Allow each imported heading/key to expand independently, with a compact summary and clear conflict/duplicate indicators.
6. **Modifier and premise libraries:** Use collapsible category groups only when a category contains many entries; keep selected/removable chips and search/filter controls outside the groups.
7. **Status dashboards:** Continue using collapsible sections for secondary details, but keep critical health/resources/current state visible without expanding.

Do not collapse every individual field. The useful unit is a meaningful section with enough content to justify hiding it. Keep critical identity, current status, warnings and launch blockers visible.

## Beta 2 boundary

Phase G remains a creation-definition and persistence layer. This phase does not execute gameplay mechanics for advantages, inherited powers, adaptive fields, or narrative profiles. Runtime simulation effects remain Beta 3 work.
