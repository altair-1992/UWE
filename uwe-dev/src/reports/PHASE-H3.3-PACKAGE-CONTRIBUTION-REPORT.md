# Phase H3.3 — Package Content and Presentation Integration

## Outcome

H3.3 connects the H3.1 package descriptor format and H3.2 dependency/compatibility infrastructure to the H1 content registry and H2 presentation registry. Package data remains independently authored in files; the package loader stages, validates, annotates provenance and then registers contributions. The loader is data-only and receives its file reader from the caller, so it does not assume a browser filesystem or backend.

## Implemented

- `engine/package-contribution-loader.js`
  - Validates package descriptors using the H3.1 package-format API.
  - Enforces package-root-relative paths and rejects absolute paths, URI schemes and dot-segment traversal.
  - Reads content and presentation files independently according to descriptor file roles.
  - Accepts one JSON contribution or an array of JSON contribution objects per content/presentation file.
  - Retains package ID, package version, package type, source file, source package origin and contribution index in provenance.
  - Retains asset, documentation and schema file references as separate staged collections rather than treating them as content packages.
  - Missing optional files become warnings; missing required files and malformed JSON fail staging.
  - Preserves descriptor-level override declarations as explicit, inspectable metadata for H4 deterministic composition; H3.3 does not apply them prematurely.
  - Prevalidates every content and presentation contribution before registration.
  - Supports a single package or a package set; batch failure rolls back contributions already registered by that batch.
- `main.js` includes the loader after package-format and resolver infrastructure.
- `build.mjs` validates package contribution files against the content-category and presentation-category schemas when catalog packages exist. It stages all packages before integration and uses the H3.2 dependency resolver for graph validation.
- `manifest/library-index.json` documents the contribution loader and integration policy.
- `schemas/schema-index.json` references the loader.
- `tests/phase-h3.3/package-contribution-loader-check.mjs` covers path safety, descriptor validation, content/presentation staging, provenance, optional/required files, malformed JSON, schema validation, registration and rollback.

## Integration contract

The package descriptor owns identity, version, provenance, dependencies, compatibility and file declarations. Content files contain ordinary H1 content registry package envelopes; presentation files contain ordinary H2 presentation package envelopes. One package may contribute multiple content and presentation definitions. Each contribution remains independently addressable by its own stable ID, while provenance records the parent package and source file. The package loader does not merge gameplay definitions or presentation layers itself; it registers definitions into the existing registries, which remain responsible for their own validation and composition rules.

The loader does not mutate campaign state, execute gameplay effects, perform network access or invent package records. Callers must resolve package dependencies with H3.2 before activation and supply package files through `readFile`.

## QA

- Focused H3.3 assertions: 25 passed.
- Full project JavaScript test suite: 52 MJS test files passed.
- Python presentation schema suite: 30/30 passed.
- Full syntax checks, JSON parsing, standalone build, assembled inline-script parsing and ZIP integrity are recorded in `PHASE-H3.3-TEST-SUMMARY.txt`.
- Interactive browser, Android and live-provider testing were not performed.

## Scope boundary

No built-in foundations, variants, modifiers or presentation packages were migrated in H3.3. The catalog and lockfile remain empty until H5 performs the audited migration. H3.3 establishes the reusable package-to-registry integration contract; it does not implement Creation Studio UI or campaign import UI.
