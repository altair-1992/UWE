# Phase I8 — Narrative Configuration

**Branch:** `src-r4.6`  
**Status:** I8.1–I8.7 automated implementation and acceptance complete on `src-r4.6`; physical-device and live-provider checks remain external release gates  
**Dependency:** Phase I7 automated acceptance passed

## Objective

Give campaign narrative preferences a clear, validated owner in Creation Studio. Configure presentation style, pacing, viewpoint, tense, player-agency boundaries and content preferences without altering canonical world rules, simulation outcomes or global application settings.

## I8.1 source audit and ownership baseline

| Existing field/system | Current owner | Current destination / behavior | I8 decision |
|---|---|---|---|
| `draft.pacing` | Flat CreationDraft presentation preference | Campaign candidate maps to `options.pacing`; narrative prompt/runtime reads it as presentation guidance | Preserve the legacy field and expose it in the Narrative stage. It is not simulation speed or world time. |
| `worldComposition.narrativeStyles[]` | Canonical world-composition selection | Versioned campaign composition snapshot; `campaign-creation.js` adds profile names to the opening narrative direction | Keep registry IDs stable and use profiles as prose/scene-framing guidance only. |
| `worldComposition.narrativeControls{}` | Canonical world-composition selection | 0–100 control overrides are persisted and included in composition prompt | Keep controls bounded and traceable to selected profiles; do not let them change mechanics. |
| `UWE_NARRATIVE_PROFILES` / `UWE_NARRATIVE_STYLES` | Narrative profile registry | Eight general-purpose profiles plus legacy compatibility bridge; profiles provide tags and numeric controls | Reuse the registry; do not duplicate profile definitions in CreationDraft. |
| `cfg.systemPrompts[]` | Global AI Hub settings | Ordered system/user prompt blocks are included in every AI request according to position and role | Keep global prompt protocols global; do not copy them into each campaign draft. |
| `cfg.customPrompt`, `cfg.responseLength`, `cfg.customResponseLength` | Global AI Hub settings | Added to AI request assembly; not part of the campaign candidate | Keep global response-length and custom-prompt settings distinct from campaign narrative preferences. |
| `STYLE_LIBRARY_BLOCKS` / style-rule protocols | Global prompt/style library | Optional naming, household and title protocols are included by the prompt builder | Preserve global library and deduplication behavior; campaign-level narrative settings may reference but must not duplicate these blocks. |
| `worldRules`, composition mechanics/rules | Canonical simulation/world-rule configuration | Passed to campaign state and narrative context as rule guidance | Do not store tone, point of view or prose preferences in world rules. |
| Player-agency prompt rules | Existing global system prompt blocks and runtime instructions | General guidance already exists, but no campaign-specific structured field is present | Add a campaign-level agency preference without weakening hard engine validation or letting AI commit actions. |

### Current gaps

- Narrative stage currently exposes pacing, selected style profiles and their numeric controls only.
- There is no canonical campaign-level point of view, tense, viewpoint scope, dialogue preference, content-boundary profile or player-agency setting.
- Existing system prompt blocks and custom prompts are global application settings, not campaign-specific fields.
- Composition prompt states that narrative styles are presentation-only, but no structured campaign-level presentation contract exists for viewpoint, content boundaries or agency.
- The candidate builder stores styles and controls in the composition snapshot and opening prompt; new preferences must follow the same validated, versioned path.
- Narrative settings must not override simulation rules, viewer-specific knowledge, character permissions, relationship privacy or the player's control of their protagonist.

## Work packages

| Increment | Scope | Exit evidence |
|---|---|---|
| I8.1 | Audit narrative profiles, pacing, prompt protocols, campaign candidate mapping and global AI settings. | **Baseline recorded** above; global and campaign-specific ownership boundaries identified. |
| I8.2 | Define a versioned, bounded campaign narrative-preferences object and non-destructive defaults for legacy drafts/saves. | **CI-verified**: legacy drafts receive second-person/present/strict defaults; enums and nested content settings are bounded and validated; existing pacing/style IDs remain readable. |
| I8.3 | Add structured viewpoint, tense, viewpoint scope, dialogue/narration and content-boundary controls using explicit enums and bounded custom notes. | **CI-verified** Narrative stage controls for perspective, tense, viewpoint, dialogue, violence, romance, horror, language, avoid-themes and custom notes. |
| I8.4 | Add explicit player-agency and AI-behavior preferences while retaining hard engine authorization and validation boundaries. | **CI-verified** strict/guided/cinematic agency guidance; all modes preserve the hard rule against choosing protagonist actions or bypassing engine permissions. |
| I8.5 | Integrate preferences into candidate campaign state, composition snapshot and prompt assembly without changing world mechanics. | **CI-verified** candidate fixture proves preferences reach campaign snapshot, opening prompt and ongoing AI turns as presentation-only guidance. |
| I8.6 | Verify Guided/Custom/AI-assisted parity, autosave, checkpoint, templates, import/export and campaign save/reload. | **CI-verified** checkpoint restore, JSON template import/export, durable draft reload and IndexedDB campaign save/reload preserve preferences. |
| I8.7 | Complete UI acceptance, standalone build, smoke test and source packaging. | **CI-verified** UI contract, standalone build, headless smoke test and source packaging. Artifact naming advanced to I8. |

## Invariants

- CreationDraft remains the sole authoring payload.
- Campaign narrative preferences are distinct from global AI Hub settings.
- Narrative styles and controls affect presentation only, never simulation rules or outcomes.
- User-facing content preferences cannot override platform safety requirements.
- Player-agency preferences cannot grant the AI authority to commit player actions or bypass campaign rules.
- Viewpoint and knowledge scope must respect existing character knowledge and relationship privacy boundaries.
- Legacy `draft.pacing`, `worldComposition.narrativeStyles` and `narrativeControls` remain readable.
- No Playwright; retain the lightweight Node/Chromium CDP workflow.

## Acceptance

I8 is complete only when campaign narrative preferences have a validated canonical owner, remain separate from global settings and simulation facts, are honored by prompt assembly within existing authorization/knowledge boundaries, survive all persistence paths, and pass the standalone regression/build pipeline. Physical-device and live-provider checks remain separate external gates.


- Full I8 validation, UI, candidate/prompt integration, persistence and IndexedDB contracts passed in workflow `49068775896`.
- Narrative preferences are campaign-specific and remain separate from global AI Hub prompt/settings controls and canonical world rules.
