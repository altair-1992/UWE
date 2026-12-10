# H5.6j — Shared Mechanical Effect Registry

## Outcome
Introduced a versioned, data-driven shared effect registry and deterministic effect resolution API. The registry contains 25 effect families and is generated into browser builtins from `libraries/mechanics/effect-registry.json` during the standalone build.

## Effect families
Damage; healing; resource restore/drain; shields; attribute modifiers; status application/removal; cleanse; movement; teleportation; summoning; transformation; barriers; reveal/knowledge; crafting; item creation/removal; relationship and reputation changes; organization, territory and environment proposals; and time advancement.

## Resolution contract
1. Validate actor and target.
2. Validate supported requirements.
3. Validate and reserve declared resource costs in the prepared transaction.
4. Check cooldowns.
5. Resolve explicit flat/attribute/skill/mastery scaling.
6. Validate and stage allowlisted effects.
7. Return a prepared transaction with base campaign revision.
8. Commit explicitly against the same revision, returning a detached updated state.

Preparation is pure and does not mutate campaign state. Commit rejects stale revisions, missing targets, unaffordable costs, unsupported operations and invalid cooldowns. AI proposals are not trusted commits. Unknown effects and requirement types fail closed.

## Scope boundary
This is the shared execution foundation, not the final complete simulation for every domain. Organization, territory and environmental changes currently create typed proposals for their domain engines rather than directly simulating complex political or ecological consequences. Crafting validates the declared recipe/output contract but does not yet run a full recipe/inventory ingredient engine. Duration metadata is stored; a world-turn scheduler must advance and expire timed effects in a later phase. Resistance, immunity, stacking policies beyond the implemented status behavior, and complex area/line-of-sight targeting remain future engine integrations.

The 2,981 H5.6h/i mechanized legacy packages remain preserved and inactive. This phase does not auto-activate or silently reinterpret their source records. Existing runtime catalog and lock remain empty.

## Validation
- 25 unique effect families represented in the registry and API.
- 76 Node/MJS test scripts passed; 0 failed.
- 169 JavaScript/MJS syntax checks passed.
- 19,885 JSON files parsed; 0 invalid.
- Standalone build passed.
- Beta 2 smoke checks passed.
- Existing H5.6h inventory still reports 2,981 adapted packages.
- Runtime package catalog: 0; package lock: 0.
- Browser/physical Android acceptance testing not performed.
