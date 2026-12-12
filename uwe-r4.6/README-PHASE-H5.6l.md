# UWE Beta 2 — H5.6l Content Library Integration

H5.6l integrates the 172 authored H5.6 packages into the reproducible package catalog and lock. They are registered as experimental, schema-valid baselines. No package is made canonical-active or campaign-selectable by default because context-dependent values and explicit review approval are still required.

The 2,981 adapted legacy packages remain preserved outside the runtime catalog. All 1,359 generated legacy-completion packages retain their review gate.

Build:

```sh
node scripts/build-h5.6l-content-catalog.mjs
node build.mjs
```

Run all tests:

```sh
find tests -name '*.mjs' -print0 | xargs -0 -n1 node
```

See `reports/PHASE-H5.6l-CONTENT-INTEGRATION-REPORT.md`, `reports/PHASE-H5.6l-TEST-SUMMARY.txt`, and `libraries/migration/h5.6l/CROSS-LIBRARY-INTEGRATION-MAP.json`.
