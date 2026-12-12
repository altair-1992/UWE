# Phase H1.3 — Registry Interfaces and Validation

This milestone adds a standalone registry engine and a read-only bridge to existing Beta 2 JavaScript content. It does not migrate legacy definitions into the new JSON library files; that remains H5 work.

## Runtime API

- `UWE_LIBRARY_REGISTRY_API.UWELibraryRegistry`
- `UWE_LIBRARY_REGISTRY_API.UWESchemaValidator`
- `UWE_LIBRARY_REGISTRY_API.UWERegistryError`
- `UWE_LEGACY_LIBRARY_ADAPTER.adaptCollection(registry, config)`
- `UWE_LEGACY_LIBRARY_ADAPTER.createRuntimeBridge(collections)`

The registry supports registration, duplicate detection, defensive retrieval, namespaced legacy aliases, category-based lookup, list/search, manifest-declared package loading, dependency validation, dependency-cycle detection, explicit cross-library reference checks, compatibility diagnostics and audit summaries.

The built-in validator implements the JSON Schema keywords currently used by UWE's checked-in schemas. It is intentionally not advertised as a complete Draft 2020-12 implementation; the full schema conformance suite uses the Python `jsonschema` Draft 2020-12 implementation.

## Legacy bridge

The bridge produces read-only `legacy-record` snapshots for existing Beta 2 registries. It preserves raw source payloads, source category, original IDs, owner relationships and source-file provenance. Cross-listed variants are deduplicated by variant ID while retaining all owner preset references. The bridge explicitly reports `migrationComplete: false`.

## Validation

Run:

```bash
node tests/phase-h1.3/registry-engine-check.mjs
node tests/phase-h1.2/schema-validation.mjs
node build.mjs
```

The entire `tests/**/*.mjs` suite is also run as part of the milestone QA.
