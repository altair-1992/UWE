# UWE v2.0 Beta 2 — Phase H5.4b

This phase adds deterministic canonical identities, a legacy alias index, and exact cross-library reference records. Read `reports/PHASE-H5.4b-IDENTITY-RESOLUTION-REPORT.md` for policy, counts and limitations.

Run:

```sh
node scripts/build-h5.4b-identity-resolution.mjs
node tests/phase-h5.4b/identity-resolution-check.mjs
node build.mjs
node tests/smoke-check.mjs
```

The migration identity/reference ledgers are not the active runtime package catalog. Runtime activation is deferred until strict adapters and parity checks pass.
