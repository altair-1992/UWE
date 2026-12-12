# R8.1 — Automated RGS Regression Baseline

**Branch:** `src-r4.6`  
**Purpose:** Establish one repeatable command for the complete committed RGS test set and the application HTML build.  
**Status:** Runner added; execution result pending a Node.js runtime.

## Repository inspection

The source tree contains individual RGS regression scripts under `tests/`, named `rgs-*.mjs`. The application build is defined by `build.mjs` and writes distributable HTML files into `dist/`.

The inspected `uwe-r4.6` directory has no `package.json` and the repository root has no `.github/workflows` directory on this branch. Consequently, this increment does not invent an npm test command or claim a GitHub Actions run.

## New runner

Run:

```sh
node scripts/run-rgs-regression.mjs
```

The runner:
1. Discovers all `tests/rgs-*.mjs` files in lexical order.
2. Executes each script as a separate Node.js process, sequentially.
3. Prints each test's stdout/stderr and exit status.
4. Runs `node build.mjs` after the test batch, even when one or more tests fail.
5. Returns a non-zero exit code if any test or the HTML build fails.

To deliberately skip the application build:

```sh
node scripts/run-rgs-regression.mjs --no-build
```

The normal command includes the HTML build. Use `--no-build` only for a focused test-only pass.

## Build outputs

The current `build.mjs` writes:
- `dist/UWE-v2.0-beta2-phase-H5.6l-content-integration.html`
- `dist/UWE-v2.0-beta2-RGS-R2.1.html`
- `dist/UWE-v2.0-beta2-RGS-R3.html`

These are the output names defined by the inspected builder. This increment does not rename or overwrite the historical build outputs.

## Execution status

**Not executed in this environment.** The GitHub connector can read and commit repository files, but it does not provide a Node.js execution environment. A direct clone attempt from the available container also failed because outbound DNS/network access to GitHub is unavailable. No test pass, build pass, or artifact generation is claimed.

The first local execution should be performed from the checked-out `uwe-r4.6` directory. Record the Node.js version, full command, test totals, failing test names, and build result in the next R8.1 report. Fix failures only after reproducing and classifying them.

## Acceptance boundary

This runner is an execution aid, not acceptance evidence. A passing run still does not replace:
- real-browser end-to-end interaction tests;
- actual IndexedDB transaction and reload tests;
- Android WebView validation;
- historical campaign fixture compatibility;
- large-graph performance measurements.
