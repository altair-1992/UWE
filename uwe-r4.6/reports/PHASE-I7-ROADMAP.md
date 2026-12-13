# Phase I7 — Special Advantages

**Branch:** `src-r4.6`  
**Status:** I7.1–I7.6 automated implementation and acceptance complete on `src-r4.6`; physical-device and live-provider checks remain external release gates  
**Dependency:** Phase I6 automated acceptance passed

## Objective

Give exceptional starting features a clear, validated owner in Creation Studio. Support special advantages, unique traits, permissions and exceptional starting capabilities while preserving the existing legacy cheat editor, adaptive creation fields, secret-inheritance canon, campaign-save compatibility and data-only extension boundary.

## I7.1 source audit and ownership baseline

| Existing field/system | Current owner | Current destination / behavior | I7 decision |
|---|---|---|---|
| `draft.cheat` | Legacy CreationDraft special-ability record | Candidate builder normalizes it to `char.cheat`; includes enabled, preset/advantage ID, category, type, name, description, capabilities, activation, resources, side effects, unlocks, discovery risks, limits, trigger, stages and long-form canon | Preserve as compatibility input; do not silently discard or reinterpret user-authored text. |
| `draft.secretInheritance` | Separate CreationDraft canon record | Candidate builder normalizes it to `char.secretInheritance` when enabled | Keep distinct from an active power/advantage; inherited history, assets, obligations and hidden truths are not automatically executable abilities. |
| `draft.adaptiveCreationAnswers` | Answers to fields resolved from foundation, modifiers, premises, archetypes, progression and selected advantage | Candidate builder stores a versioned `char.adaptiveCreation` snapshot with resolved fields, answers and sources | Keep these answers canonical and source-traceable; do not make a second editable store. |
| `CHEAT_LIBRARY` / `CHEAT_LIBRARY_DETAILS` | Legacy curated cheat presets | Adapted into `UWE_SPECIAL_ADVANTAGES` as `legacy_cheat_<id>` data definitions | Keep stable legacy IDs and descriptions; presets are suggestions, not hard-coded effects. |
| `UWE_SPECIAL_ADVANTAGES` | Canonical extension registry | Holds category, description, details, suggested limits, growth stages, compatible worlds, conflicts, requirements, data-only effects and source metadata | Extend schema for structured costs/prerequisites/limits only where a real rules consumer can validate them. |
| `resolveUweAdvantageCompatibility()` | Creation extension rules helper | Checks foundation compatibility, missing requirements (warnings) and conflicts (blocking result) | Integrate its results into CreationDraft validation and campaign launch; distinguish warning from blocking conflict. |
| `registerUweCustomAdvantage()` | User-authored extension registration | Validates bounded custom definition, then registers it in memory | Preserve namespace, bounded fields and safe data-only definitions; persistent custom-registry lifecycle remains to be verified. |
| `renderAdaptiveCreationFields()` | Advantages stage UI | Renders foundation/modifier/premise/archetype/progression/one-cheat-derived fields | Keep dynamic fields in the same canonical draft and make their source visible. |
| `renderCheatCard()` | Advantages stage UI | Single optional cheat/system preset or custom editor, plus independent Secret Inheritance editor | Add structured advantage selection without removing unrestricted legacy editing or the separate inheritance editor. |

### Current gaps

- The UI exposes one legacy cheat record rather than a canonical collection of independently selectable advantages.
- The adaptive field resolver receives at most the single `draft.cheat.advantageId`.
- Compatibility checks exist but are currently guidance in the preset detail UI; `validateCreationDraft` does not enforce selected advantage IDs, requirements or conflicts.
- Missing requirements are warnings in the helper; conflict checks are not yet connected to launch validation.
- Custom advantage definitions accept data-only `effects`, but no general effect execution is implied. Effects must remain inert unless a supported consumer exists.
- Cost, prerequisite and limit semantics are not yet a shared validated contract. Avoid inventing a point budget or silently charging campaign resources without an explicit rules owner.
- Legacy cheat and Secret Inheritance are already separate concepts and must remain separate after migration.

## Work packages

| Increment | Scope | Exit evidence |
|---|---|---|
| I7.1 | Audit existing advantage, cheat, secret-inheritance, adaptive-field, extension-registry and launch fields. | **Baseline recorded** above; current gaps and compatibility invariants identified. |
| I7.2 | Define a canonical structured starting-advantage collection and non-destructive adapter from the legacy cheat record. | **Implemented and CI-verified** with bounded records, stable IDs, registry definition IDs, per-selection overrides and optional custom-definition snapshots. Legacy cheat and Secret Inheritance remain intact. |
| I7.3 | Define and validate compatibility, requirements, conflicts, costs and limits using existing registries/rules. | **Implemented and CI-verified** for known/custom IDs, duplicates, requirements, conflicts, foundation compatibility, growth stages and bounded non-negative cost metadata. Blocking issues and adaptation warnings are distinct; effect execution is not implied. |
| I7.4 | Integrate validated advantages into campaign candidate construction and runtime character profile. | **Candidate-builder fixture passes CI**; selected definitions, custom snapshots, starting stages and adaptive fields reach the protagonist profile. |
| I7.5 | Verify autosave, checkpoint, templates, import/export, migration and campaign save/reload. | **CI-verified**: checkpoint restore, JSON template export/import, durable draft/template reload, and IndexedDB campaign save/reload preserve structured advantages and legacy records. |
| I7.6 | Refine Guided/Custom UI, explain preset/registry options, and complete acceptance/build packaging. | **CI-verified**: structured multi-select and custom-definition editor in the semantic Advantages stage; Guided/Custom/AI-assisted parity, standalone smoke test and source ZIP pass. |

## Invariants

- CreationDraft remains the sole authoring payload.
- Existing `draft.cheat` and `char.cheat` remain readable during migration.
- Secret Inheritance remains independent from active advantages.
- Registry definitions are data-only; never execute arbitrary custom JavaScript.
- A suggested preset is not proof of a mechanically implemented ability.
- Effects remain inert unless a typed consumer is present and tested.
- Compatibility warnings do not block launch; explicit conflicts and invalid references do.
- Custom advantage definitions must remain bounded and namespaced.
- No Playwright; retain the lightweight Node/Chromium CDP workflow.

## Acceptance

I7 is complete only when multiple structured advantages can be authored and validated, legacy cheat data remains compatible, requirements/conflicts/costs/limits have explicit rules owners, launch consumes only validated data, persistence is verified, and the standalone build/regression pipeline passes. Physical-device and live-provider checks remain separate external gates.


## Latest continuation batch

- Added `specialAdvantages[]` as a bounded canonical CreationDraft collection. Each record carries a stable selection ID, registry definition ID, category, starting stage, notes, editable overrides and optional custom-definition snapshot.
- Added normalization coverage proving multiple selections, custom definitions and adaptive answers survive repeated normalization while legacy `cheat` and independent `secretInheritance` remain unchanged.


- Added `validateUweSpecialAdvantageSelection()` and integrated it into `validateCreationDraft`, so missing requirements, explicit conflicts, unknown definitions, duplicate IDs and invalid starting stages block launch. Foundation mismatch remains a warning.
- Expanded custom advantage schema validation for stable requirement/conflict IDs, compatible-world lists, growth stages, maximum instances and bounded cost records.
- Updated adaptive-field resolution to include every selected structured advantage while retaining the legacy cheat ID as a compatibility source.


## Latest continuation batch

- Structured special advantages now resolve dynamic creation fields from both registered and embedded custom definitions.
- Campaign candidate construction copies the resolved definition snapshot, starting stage, overrides, requirements/conflicts, costs and data-only effects into the protagonist's normalized character profile.
- Added a multi-select Advantages editor with registered definitions, per-selection starting stages, personal notes, campaign-specific overrides, removal, and a bounded custom-definition creator. The legacy cheat editor and independent Secret Inheritance editor remain available.
- Added checkpoint/template/durable reload acceptance and campaign IndexedDB save/reload coverage for special advantages.


- Full Phase I7 validation, candidate-builder, persistence, IndexedDB campaign reload and UI contract suite passed in workflow `49068232636`.
- Build artifact naming is being advanced from I6 to I7 for the next packaging run.
