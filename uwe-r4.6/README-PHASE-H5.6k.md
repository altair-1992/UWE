# UWE Beta 2 — H5.6k Mechanical Validation

This source snapshot adds automated mechanical-definition validation, balance/exploit audits, deterministic repeated-use simulation, and hardening to the H5.6j effect transaction resolver.

Build with:

```sh
node build.mjs
```

Output: `dist/UWE-v2.0-beta2-phase-H5.6k-mechanical-validation.html`

Run tests with:

```sh
find tests -name '*.mjs' -print0 | xargs -0 -n1 node
```

See `reports/PHASE-H5.6k-MECHANICAL-VALIDATION-REPORT.md` and `reports/PHASE-H5.6k-TEST-SUMMARY.txt` for scope and validation results.
