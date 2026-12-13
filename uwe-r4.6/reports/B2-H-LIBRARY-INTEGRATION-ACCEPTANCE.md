# B2-H — Modular Content and Library Integration Acceptance

**Branch:** src-r4.6  
**Status:** H5 migration, schema, package and catalog integration automated acceptance complete; campaign-ready activation remains context-dependent and is not bulk-promoted.

## Current catalog state

- 172 authored content packages are registered in the reproducible package catalog and lock.
- All 172 remain experimental; 0 are canonical active and 0 are campaign-selectable by default.
- 2,981 adapted legacy packages remain preserved outside the runtime catalog.
- 1,359 packages with generated mechanical completions retain explicit review gates.
- All 3,827 H5.6k.1 decision slots are resolved; 0 remain unresolved.
- Source provenance and original migration payload hashes remain preserved.

The lack of blanket activation is intentional. Catalog registration proves structural validity and package integration, not universal campaign readiness. A package can be promoted only after explicit review approval, resolved campaign context, supported runtime handlers and valid dependencies are available.

## Blocking regression acceptance

The new scripts/run-h5-regression.mjs runner discovers every test under tests/phase-h5* and executes Node and Python schema tests. GitHub Actions now installs the JSON Schema validator and runs this suite as a blocking step.

Workflow 49070144325 completed successfully:

- **27 H5 tests passed**
- **0 H5 test failures**
- Presentation JSON Schema: **225 packages valid, 0 errors**
- H5.6l content integration: **172/172 package descriptors and payloads valid**
- Dependency graph and declared references: passed
- Payload and descriptor hashes: 172/172 verified
- Package contribution staging/integration: 172/172 passed
- Campaign-selectable packages: 0, by explicit activation policy

The same workflow also passed the blocking RGS regression suite, the Creation Studio contract suites, standalone HTML build, headless Chromium smoke and native IndexedDB acceptance.

## Content and provenance integrity

The package catalog includes 11 types:

| Type | Count |
|---|---:|
| Species | 12 |
| Lineage | 12 |
| Skill | 20 |
| Ability | 20 |
| Profession | 12 |
| Organization | 16 |
| Event and encounter | 24 |
| World location | 16 |
| World region | 12 |
| Character origin | 16 |
| Starting scenario | 12 |
| **Total** | **172** |

Each package has a stable descriptor, payload, source provenance and SHA-256 lock hashes. The cross-library integration map covers character identity, capabilities, institutions, geography, world activity and campaign opening. Declared references and dependencies are validated; context-specific links are not fabricated during generic migration.

## Decision and remaining release gates

**B2-H automated migration/integration acceptance is closed.** The 172 authored packages are validated, reproducibly catalogued and ready for explicit context review. This does not mean they are all campaign-ready.

Remaining gates before Beta 2 release:

1. Approve only the packages needed by a selected campaign foundation/scenario, after confirming required values and runtime handlers.
2. Exercise package discovery/selection and campaign activation in a supported full browser.
3. Verify physical Android/WebView behavior.
4. Run long-duration campaign simulation and balance acceptance for any promoted mechanics.
5. Preserve review flags for generated legacy completions until domain owners approve them.

Do not bulk-promote the 172 experimental packages or the 1,359 review-gated legacy completions merely to make the catalog appear active.