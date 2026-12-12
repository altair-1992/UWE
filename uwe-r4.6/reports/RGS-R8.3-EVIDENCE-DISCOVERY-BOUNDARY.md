# RGS R8.3 — Evidence and Parentage Discovery Boundary Audit

**Branch:** `src-r4.6`  
**Status:** Focused source fixes committed and regression verified. Latest complete CI suite: 35 passed, 0 accepted baseline exceptions, 0 unaccepted failures (35 total).  
**Scope:** Evidence visibility, custody, sharing, assessment, parentage discovery and knowledge projection.

## Confirmed behaviour

- Evidence records remain separate from world truth and do not automatically reveal the underlying fact.
- Evidence discovery is character-scoped.
- Private/secret evidence sharing is restricted to the custodian or a character with delegated access.
- Character-scoped evidence assessment filters evidence by public visibility, custody, delegated access or explicit evidence knowledge.
- Rumour transmission does not grant knowledge of the underlying fact.
- Character-scoped rumour projection enforces explicit knowledge even when the internal secret override is requested.
- Parentage claims and evidence do not create canonical parentage until an explicit adjudication accepts the claim.
- Parentage record projection requires explicit character knowledge (R8.3 parentage projection fix).

## Defect found and fixed

`rgsRecordParentageDiscovery` previously accepted any existing evidence IDs and copied their descriptions into each recipient's parentage knowledge record without checking whether the recipient could access that evidence. It also did not verify that the evidence referred to the parentage fact being disclosed.

This allowed a caller to attach unrelated or inaccessible evidence descriptions to a character's knowledge record.

The function now:
1. Resolves the target parentage claim/record when the fact ID references one.
2. Rejects missing parentage targets.
3. Verifies evidence is relevant to the disclosed parentage fact (including the supported child-specific and parent/child-specific evidence fact keys).
4. Requires every recipient to have public access, custody, delegated access or explicit knowledge of each attached evidence record.
5. Performs these checks before writing any knowledge records.

Added regression test: `tests/rgs-r8.3-parentage-discovery-evidence-boundary-check.mjs`.

## Regression baseline repair

The R7.4 social-history, R7.5 relationship-manager and R7.8 integration-audit harness defects have been repaired. The regression runner no longer carries accepted-exception entries: every discovered `rgs-*.mjs` test is blocking. All 35 tests pass with zero accepted or unaccepted failures.

## Remaining R8.3 audit

This increment covers the evidence and parentage-discovery boundary. Event/history projections, NPC reactions and social consequences, and dynasty/succession/inheritance views still require systematic review. R8.3 is not complete.

## Verification boundary

The new regression test and full RGS suite must be executed by CI. A successful build/package workflow does not by itself prove browser, IndexedDB or Android acceptance.
