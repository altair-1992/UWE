# RGS R7 → R8 Milestone Boundary and Acceptance Handoff

**Branch:** `src-r4.6`  
**Baseline commit:** `5da59fc65b8979bae813c4545f4920520f397978`  
**Baseline increment:** R7.12 — Projection Consistency  
**Status:** R7 feature scope frozen provisionally; R8 acceptance work not yet started.

## 1. Decision

R7 remains the feature-development milestone for the Character Dossier, Family Tree and Dynasty-facing relationship interface. R7.12 is the current recorded feature increment.

Do not move R7 implementation wholesale into R8. Instead:
- Keep the R7 feature work and its source history under R7.
- Freeze new R7 feature scope at R7.12 unless source inspection reveals a missing feature required by the agreed R7 definition.
- Move remaining cross-feature integration, browser acceptance, compatibility, performance and platform validation into R8.
- R7 is not marked accepted or complete merely because its isolated checks pass.

## 2. Evidence at the boundary

The R7.12 report records a secrecy leak in genealogy/kinship projections and changes to:
- `engine/genealogy-engine.js`
- `engine/relationship-kinship.js`
- `app/family-tree.js`

Its committed regression test covers default versus secret-inclusive ancestry, descendants, kinship, declared sibling/cousin facts, in-laws, cache separation, family-tree rendering and dossier projections.

Recorded verification is limited to syntax checks and an isolated runtime harness with an in-memory DOM shim. The report explicitly leaves repository-wide Node tests, real-browser acceptance, Android WebView and the wider secrecy projection audit open.

Therefore R7.12 is a source-level milestone increment, not final acceptance evidence.

## 3. R7 scope retained

R7 owns user-facing relationship and genealogy presentation:
1. Character relationship dossier/profile.
2. Family tree and direct/derived kinship presentation.
3. Dynasty-facing views and related navigation.
4. Consistent use of the canonical RGS graph and genealogy projections.
5. Secrecy-aware presentation rules established by R7.12.

R7 must not introduce a parallel relationship store or duplicate canonical facts.

## 4. R8 scope

R8 is the integration, hardening and acceptance milestone for R0–R7. It owns:

### R8.1 — Full regression execution
- Run committed R7.1–R7.12 tests using the repository's actual test runner.
- Run the wider existing RGS test suite.
- Record exact commands, environment, pass/fail totals and skipped tests.
- Fix regressions at their source; do not weaken assertions to obtain a pass.

### R8.2 — Browser end-to-end acceptance
- Exercise dossier, family tree, relationship manager and dynasty views in a real browser.
- Verify create, edit, end, navigate, refresh and reopen flows against an actual campaign.
- Confirm hidden facts do not leak through labels, counts, tooltips, empty states, search results or derived relationship summaries.
- Re-test the Link Party Member workflow and reciprocal role display.

### R8.3 — Secrecy and knowledge-boundary audit
Review every user-facing projection that can expose hidden relationship facts, including:
- Rumours and testimony.
- Evidence and discovery records.
- NPC reactions and social summaries.
- Dynasty, succession and inheritance views.
- Search, filters, notifications, logs and history panels.

World truth, public recognition and character knowledge/belief remain distinct. A projection must use the viewer's permitted knowledge context; a hidden fact must not be exposed indirectly through derived labels or counts.

### R8.4 — Persistence and compatibility
- Verify save/reload in the actual browser storage backend, including real IndexedDB transactions.
- Verify LocalStorage fallback and strict IndexedDB-only failure behavior.
- Confirm historical campaign records load without silent loss or identity guessing.
- Confirm relationship events remain durable, idempotent and retryable.
- Confirm derived caches rebuild from canonical records.

### R8.5 — Scale and platform validation
- Exercise large family trees and dense relationship graphs.
- Measure query/render behavior and address demonstrable bottlenecks.
- Verify responsive layouts and touch interactions.
- Run Android WebView acceptance.

### R8.6 — Final acceptance record
Publish one R8 report containing:
- Scope and exact source commit.
- Test commands and environment.
- Automated, browser and Android results separately.
- Known limitations and unresolved defects.
- Explicit pass/fail status for every acceptance gate.

## 5. Acceptance gates

| Gate | Required evidence | Current state |
|---|---|---|
| R7 source scope | Dossier, family tree and dynasty feature scope present and source-audited | Provisional; audit in R8 |
| R7 automated regression | R7 tests run with repository test runner | Open |
| Browser interaction | Real browser end-to-end checks | Open |
| Link Party Member | Reciprocal role and campaign persistence verified end-to-end | Open |
| Secrecy projections | All relevant user-facing projections audited | Partial; R7.12 covered genealogy/dossier/tree |
| Persistence | Real IndexedDB save/reload plus fallback checks | Partial; isolated harness only |
| Legacy compatibility | Historical campaign fixtures load and preserve facts | Open |
| Performance | Large graph/tree measurements | Open |
| Android | WebView interaction and rendering | Open |
| R8 final report | Evidence-backed acceptance report | Not started |

## 6. Execution order

1. Treat R7.12 commit as the current review baseline.
2. Inspect the current test scripts and package/build configuration before choosing test commands.
3. Establish the actual automated regression baseline; report failures without assuming they are caused by recent changes.
4. Continue with the R8 secrecy projection audit, then browser workflows and persistence.
5. Fix verified defects in small, reviewable increments.
6. Build/update the HTML deliverable for every development increment and keep its source/report counterpart in the repository.
7. Do not mark R7 or R8 complete until the relevant acceptance gates have evidence.

## 7. Explicit non-goals

- Do not redesign the canonical RGS data model during acceptance unless a reproducible defect requires it.
- Do not create separate player, companion, NPC or family relationship systems.
- Do not infer character identity from ambiguous names.
- Do not expose secret world facts merely because an internal query can retrieve them.
- Do not describe isolated harness checks as browser, Android or full-suite acceptance.

## 8. Current conclusion

R7 feature development is provisionally frozen at R7.12. R7 acceptance remains open. R8 is the next milestone and is responsible for integrated verification and hardening of R0–R7. No claim of final RGS completion is made by this handoff.
