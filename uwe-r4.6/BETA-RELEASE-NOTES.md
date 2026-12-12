# UWE v2.0 Beta 1 — Release Notes

This is the first consolidated beta intended for hands-on review before the final v2.0 build.

## Included
- Shared creation draft across Guided/Basic, Custom/Advanced and AI-assisted modes.
- Draft-preserving preset and variant transitions.
- Candidate campaign construction and guarded campaign launch.
- Pre-launch campaign review.
- AI-generated world proposals with explicit per-field acceptance.
- Classic Blue branding and embedded application icons.

## Deliberately not represented as complete
- Final v2.0 release certification.
- Full interactive browser QA across Chrome, Firefox and Safari.
- Real-browser IndexedDB and quota/failure injection matrix.
- Physical mobile/tablet testing.
- Live AI-provider compatibility matrix.
- v2.0a desktop multi-pane workspace and v2.0b Text Studio.

## How to give feedback
Use `BETA-TEST-GUIDE.md` and send the completed notes or describe requested changes in ChatGPT. Changes will be triaged before the final v2.0 release.

## Beta 1 UI correction — Creation Studio
The first Beta 1 package still displayed the legacy wizard shell. This correction replaces that visible entry shell with the new Creation Studio header and three workflow cards: Guided, Custom and AI-assisted. The existing creation controls remain connected to the shared draft, review, AI proposal and safe campaign launch flow. This is a UI-shell replacement; it does not yet constitute a complete field-by-field redesign of every Guided and Custom step.


## Beta 1 revision — Creation Studio workspace redesign
The legacy Guided accordion and Custom horizontal-tab wizard have been removed from the active creation flow. Guided now uses six stages and Custom uses all eight stages. The new workspace has a persistent stage navigator, focused editing area, guided navigation and a live campaign blueprint rail. AI-assisted creation remains a brief-to-proposal workflow. The shared draft, review, proposal acceptance and safe launch pipeline remain in place. Field controls are reused where appropriate; browser interaction testing remains outstanding.

## Beta 1 feedback fix — preset/variant persistence and randomizers

- Selecting a variant no longer makes the preset selector appear blank. The base preset remains visibly selected.
- The variant selector now repopulates from the base preset's variant registry after the world config is merged, and continues to display the active variant.
- Restored the protagonist name dice button; generated names respect the selected naming convention, including Mixed.
- Added randomizers where they help campaign setup: starting location, opening hook, and starting partner/bond names.
