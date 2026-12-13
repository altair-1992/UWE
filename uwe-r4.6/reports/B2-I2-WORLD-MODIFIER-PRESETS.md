# B2-I2 — World Modifier Presets

**Branch:** `src-r4.6`  
**Status:** B2-I2.1–B2-I2.6 automated implementation and acceptance complete on `src-r4.6`; physical-device checks remain external  
**Dependency:** Phase I Creation Studio automated acceptance closed

## Objective

Provide curated modifier combinations as a convenience layer over the canonical world-modifier registry. Each world variant should have a relevant suggested preset, an explanation and a visible list of preselected modifiers. Applying a preset must continue through the existing composition resolver and must never silently erase manual choices.

## Source audit baseline

### Existing implementation found

- `data/world-modifier-presets.js` already defines eleven built-in modifier presets: Balanced World, High Magic, Low Magic, Political Intrigue, Ancient Civilization, Monster Apocalypse, Divine Conflict, Technological Advancement, Cultivation World, Dark Fantasy and Mythological World.
- Presets reference canonical modifier IDs from `UWE_WORLD_MODIFIERS` / `UWE_USER_WORLD_MODIFIERS`; validation rejects unresolved IDs and unsupported schema versions.
- Preset modifier parameters preserve intensity and scope.
- `resolveUweWorldModifierPreset()` validates a selected preset through `resolveUweWorldComposition()` and returns blocking errors separately from warnings.
- Custom presets are bounded, schema-versioned and persisted in local storage.
- The World Modifiers UI already has a dropdown, preset explanation, preselected modifier count, manual-selection mode, custom-preset save and added/removed diff confirmation before replacing a non-empty selection.
- Manual edits are retained and mark the selected preset as customized.
- `data/preset-variants.js` contains 80+ registered world variants, but variants had no explicit modifier-preset recommendation metadata or lookup path. The modifier preset dropdown was therefore generic rather than contextual to the selected variant.

### New variant recommendation layer

- `UWE_VARIANT_MODIFIER_PRESET_DEFAULTS` maps each variant family to a curated baseline preset.
- `UWE_VARIANT_MODIFIER_PRESET_OVERRIDES` refines recommendations for variants with a distinct theme.
- `getUweRecommendedModifierPresetForVariant(mainPresetId, variantId)` resolves the selected variant to a preset and returns the preset definition, variant display name and explanatory text.
- The dropdown now has a dedicated “Recommended for [variant]” group. All other presets remain available under “All modifier presets”.
- A recommendation is not applied automatically when a variant changes. The user must choose it in the dropdown; if existing modifiers would be replaced, the existing added/removed confirmation remains in force.
- Applying the recommendation loads the preset's existing modifier IDs, intensity and scope through the same canonical composition path. Manual editing remains available afterward.

## Work packages

| Increment | Scope | Exit evidence |
|---|---|---|
| B2-I2.1 | Audit modifier registry, built-in/custom presets, variant registry, UI, resolver and persistence. | **Baseline recorded** above. |
| B2-I2.2 | Map every registered world variant to an explained modifier preset recommendation. | **CI-verified**: every registered variant in the current variant catalogue resolves to a valid preset with an explanation and preselected modifier set. |
| B2-I2.3 | Surface recommendations in the dropdown and preserve explicit confirmation before replacing manual modifiers. | **CI-verified**: variant-specific dropdown group, explanatory text, no automatic replacement and existing added/removed confirmation. |
| B2-I2.4 | Preserve custom preset validation, schema versioning, storage and manual customization. | **CI-verified** custom preset validation, unknown-ID rejection and local-storage reload; existing manual customization and draft persistence checks pass. |
| B2-I2.5 | Verify preset modifier IDs and parameter sets against the canonical resolver. | **CI-verified** all eleven built-in presets and all variant recommendations resolve through the canonical world-composition validator without blocking errors. |
| B2-I2.6 | Build, smoke-test and package standalone HTML and source ZIP. | **CI-verified** workflow `49069712085`; final artifact naming advanced to B2-I2 for the next packaging run. |

## Invariants

- Modifier presets never replace or duplicate the canonical modifier registry.
- Variant recommendations are suggestions, not implicit state changes.
- Applying a preset always shows the added/removed modifier diff when existing selections would be replaced.
- Manual additions/removals remain possible after preset application.
- Custom presets cannot reference unknown modifier IDs.
- World foundation compatibility, modifier dependencies and conflicts remain owned by `resolveUweWorldComposition()`.
- All creation modes use the same canonical `draft.worldComposition` object.
- No Playwright; retain the lightweight Node/Chromium CDP workflow.

## Acceptance

B2-I2 is complete when every registered variant has an explained recommendation, all built-in/custom presets validate against the canonical modifier registry, selection changes are explicit and reversible, custom presets survive persistence, and the standalone build/regression pipeline passes. Physical-device checks remain external release gates.


- Full B2-I2 preset, variant mapping, custom storage, composition resolver, standalone smoke and source packaging contracts passed in workflow `49069712085` (commit `90d1656969fe4df8e74a16ee9092cb396c3e185a`).
- The artifact from that run predates the final B2-I2 artifact label update; a packaging-only workflow is running with the corrected B2-I2 label.
