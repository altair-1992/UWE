# UWE v2.0 Beta 2 — Phase H5.5a: Semantic Adapters

## Scope
This tranche adapts only the three text-bearing collections whose source semantics map directly to existing category schemas: lore, canon and world rules.

## Results
- Lore: 102/102 records adapted.
- Canon: 330/330 records adapted.
- World rules: 262/262 records adapted.
- Total: 694 packages, each validated against its actual category schema.
- Every package has a namespaced canonical ID, source provenance, SHA-256 source hashes and the complete original record in `extensions.migrationRecord`.

## Conservative classifications
- Lore text/body is mapped directly; title/name and scope/category are retained as labels.
- Canon text/statement is mapped directly. `authority: provisional` is a migration-safe classification because the source records do not define a canonical authority level; it must not be mistaken for a source-authored authority assertion.
- World-rule text/statement is mapped directly. `domain: custom` is used where the source does not explicitly define a schema domain.
- No compatibility, dependencies, or cross-record references are invented.

## Not included
Foundations, variants, narrative profiles, progression, character definitions, resources, organizations, scenarios, events/encounters and presentation packages remain pending dedicated adapters or reconciliation. The active runtime catalog and lock remain empty. The 694 adapted packages are schema-valid migration outputs, not yet approved for campaign runtime activation.

## Reproduction
```sh
node scripts/build-h5.5a-semantic-adapters.mjs
node tests/phase-h5.5/semantic-adapter-validation-check.mjs
node build.mjs
node tests/smoke-check.mjs
```

Run the full test set with:
```sh
find tests -type f -name '*.mjs' -print0 | sort -z | xargs -0 -n1 node
```
