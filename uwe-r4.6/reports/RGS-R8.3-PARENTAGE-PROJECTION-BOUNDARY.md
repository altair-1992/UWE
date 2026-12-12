# RGS R8.3 — Parentage Projection Knowledge Boundary

**Branch:** `src-r4.6`  
**Scope:** Knowledge and evidence manager; active/disputed parentage projection.  
**Status:** Source fix and regression coverage committed; CI verification pending.

## Finding

The Knowledge & Evidence Manager correctly limited the parentage-claim list to claims authored by the selected character or explicitly known to that character. Its separate active-parentage selector had a broader condition: it included every active or disputed parentage record whenever the selected character appeared as either parent or child, even if that character had no knowledge record for the parentage fact.

This exposed hidden parentage through the selector's record ID and parent/child identifiers. Being named in a hidden parentage record must not itself grant knowledge of that record.

## Change

Updated `app/rgs-knowledge-evidence-manager.js` so the active/disputed parentage selector includes a record only when the selected character has an explicit `parentage:<record-id>` knowledge record.

The character's involvement in the parentage record is no longer treated as proof of awareness. Existing explicit discovery and knowledge records remain the access mechanism.

## Regression coverage

Added `tests/rgs-r8.3-parentage-projection-boundary-check.mjs`, derived from the existing Knowledge & Evidence Manager integration harness.

It checks that:
- A character listed as a parent in a hidden record does not see that record in the manager.
- A character with explicit knowledge of a parentage record can still see and select it.
- Existing evidence, claim and rumour knowledge-boundary checks continue to run in the harness.

## Remaining R8.3 audit

This is a focused fix, not completion of the full secrecy audit. Evidence disclosure and assessment, event/history projections, NPC reactions/social consequences, and dynasty/succession/inheritance views still require systematic review and tests.

## Verification boundary

The regression test is committed. CI must execute it and the full RGS suite. Browser and Android acceptance remain separate R8 gates.
