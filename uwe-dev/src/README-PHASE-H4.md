# Phase H4 — Deterministic Composition

## Scope

H4 implements the canonical package composition order:

1. Global presentation/content defaults
2. Foundation
3. Selected variants
4. World modifiers
5. Campaign overrides

The engine is pure and does not read files, mutate registries, or write authoritative campaign state. The caller supplies normalized layers.

## Merge and conflict rules

- Objects merge recursively.
- Arrays merge by stable `id` when every item has one. New IDs append in deterministic order; matching IDs merge recursively.
- Unkeyed arrays with differing values are retained from the earlier layer and produce a warning rather than being guessed or concatenated.
- Scalar collisions retain the earlier value unless a matching descriptor override declaration or explicit operation resolves them.
- Descriptor `override`/`replace` declarations apply the matching incoming field and emit `DECLARED_OVERRIDE_APPLIED` with provenance.
- Descriptor `conflict` declarations block a valid result and explain the reason.
- Operations support `add`, `extend`, `replace`, `override`, `disable`, `remove`, `reset`, and `conflict`.
- `add` never replaces an existing target. Replacement requires an explicit strategy and value.
- `reset` restores the value from before the current layer. `disable` preserves the previous value in a disabled wrapper and records it separately. `remove` is destructive only when explicitly declared.
- JSON Pointer targets are validated; malformed escapes are rejected.
- Package composition cannot target authoritative campaign/world/character/NPC state paths.

## Conflict policies

- `report`: return the deterministic earlier-value result and all diagnostics. Non-fatal collisions remain visible.
- `reject`: mark the composition invalid when unresolved collisions occur.
- `require-resolution`: mark the composition invalid and set `requiresResolution` when unresolved collisions occur.

Hard errors (invalid operations, invalid paths, declared conflicts, protected state writes, unknown layer types) invalidate all policies.

## Verification

Focused test: `tests/phase-h4/package-composer-check.mjs`.
The build validates the composition API and canonical layer order. The package catalog remains empty; H5 performs legacy package migration and population.
