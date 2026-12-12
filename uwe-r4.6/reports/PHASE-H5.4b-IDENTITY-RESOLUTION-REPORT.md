# Phase H5.4b — Identity, aliases and cross-library references

## Outcome

Generated a deterministic identity registry for all 3,434 records in the 23 content-library collections.

- 3,434 namespaced canonical IDs (`content.<collection>.<record-id>`).
- 3,417 distinct raw aliases.
- 3,401 aliases resolve to exactly one record.
- 16 aliases are ambiguous and map to 33 possible targets. These are explicitly marked ambiguous and are never auto-resolved.
- 2,880 cross-library references were emitted from exact provenance relationships or exact modifier compatibility identifiers.
- 43 potential references remain unresolved and are listed with their source path and raw target.

## Resolution rules

1. Every canonical ID includes its source collection, so equal raw IDs in different libraries cannot collide.
2. Raw source IDs remain aliases; no source identifier is overwritten.
3. A unique alias may resolve to its sole target. An ambiguous alias must be explicitly disambiguated by collection or canonical ID.
4. Variant/foundation provenance references are emitted only when the exact referenced legacy ID exists in the corresponding collection.
5. Modifier compatibility references are emitted only when the compatibility value exactly matches a foundation ID.
6. No inferred or guessed dependency is emitted. Unresolved candidates are preserved in the unresolved ledger.
7. The active runtime catalog and lock remain unchanged and empty pending strict canonical adapter coverage and parity.

## Files

- `libraries/migration/h5.4b/IDENTITY-REGISTRY.json`
- `libraries/migration/h5.4b/CROSS-LIBRARY-REFERENCES.json`
- `libraries/migration/h5.4b/SUMMARY.json`
- `scripts/build-h5.4b-identity-resolution.mjs`
- `tests/phase-h5.4b/identity-resolution-check.mjs`

## Validation

Identity test verifies canonical-ID uniqueness, alias target validity, explicit ambiguity, source-file hashes, cross-reference uniqueness and source/target existence. Beta 2 smoke checks passed after the build output was versioned for H5.4b. The migration registry is not activated in the runtime catalog.

## Remaining work

- H5.4c: strict schema-backed registry integration and deterministic composition.
- H5.4d: field-level parity against original snapshots and migration ledgers.
- Resolve the 43 unresolved references through source review; do not auto-correct them.
- Browser and Android acceptance testing remains outstanding.
