# UWE v2.0 Beta 2 — Phase H5.5d

Narrative profile semantic adapters. Converts all 17 legacy narrative profiles into canonical `narrative-profile` packages, preserving all 25 legacy control metrics and the full original source records. No voice/tone/pacing semantics are fabricated where the source does not define them. Narrative profiles remain presentation-only and are not activated in the runtime catalog.

Run:

```bash
node scripts/build-h5.5d-narrative-profile-adapters.mjs
node tests/phase-h5.5d/narrative-profile-adapter-check.mjs
node build.mjs
```

See `reports/PHASE-H5.5d-NARRATIVE-PROFILE-ADAPTER-REPORT.md`.
