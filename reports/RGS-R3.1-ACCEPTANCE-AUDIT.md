# RGS R3.1 — Relationship Workflow Acceptance Audit

**Status:** Audit recorded; remediation and browser acceptance remain open.  
**Baseline:** Uploaded `UWE-v2.0-beta2-RGS-R3-source.zip`  
**Baseline SHA-256:** `f9d5fa92f8e4cbbabda3e8f2ab0acbadd197679435518429e3f8978d41974786`

## Scope

R3.1 is a relationship-workflow acceptance and remediation milestone. It precedes R4.1. It must not be marked complete until the actual Creation Studio workflow, campaign handoff, persistence, and reciprocal RGS records have been exercised in a real browser.

## Source audit findings

The uploaded R3 archive was inspected and its ZIP integrity check passed. The extracted source was rebuilt twice with deterministic output.

The current Stage 7 relationship editor has a concrete UX weakness:

- The `Link party member` button does not ask the user which member to link.
- Its handler silently selects `available[0]`, creates a Friend link, repaints, and shows a notification.
- The target selector appears only after that automatic link has already been created.
- `available` is built only from active party profiles. A second player is included only when multiple-player mode is enabled; companions are included only when companion participation is enabled. With only the protagonist active, the button is disabled because there is no target.

This design can make the action appear unresponsive or unpredictable: the user cannot choose the intended target at the moment of linking, and the action is unavailable until another party member is active. The next source change should replace the automatic-first-member behavior with an explicit target-selection step and a clear empty-state explanation.

The existing helper layer does contain persistent, target-linked reciprocal records and stable relationship IDs. The helper-level tests verify reciprocal roles and draft-level creation. Those tests do not establish that the rendered control works in a browser.

## Verification performed against the uploaded archive

- ZIP integrity: passed.
- Build: passed.
- Deterministic rebuild: passed; repeated standalone output hash matched the R3 report.
- Node test scripts: 96/96 passed.
- JavaScript/MJS syntax checks: 202/202 passed.
- Browser acceptance: **not established**. Chromium in the execution environment was blocked from opening both local-file and local-HTTP app URLs by an organization policy. This is an environment limitation, not a product pass or failure.
- Android/device acceptance: pending.
- Historical campaign-save migration and save/reload acceptance: pending.

## Required R3.1 remediation

1. Replace automatic `available[0]` linking with an explicit party-member picker and confirm action.
2. When no target exists, explain that the user must enable a second player or companions; do not present an apparently actionable control.
3. Preserve stable character IDs and reject self-links, missing targets, and duplicate relationship IDs.
4. Keep reciprocal role synchronization and same-ID reciprocal records.
5. Ensure edit, retarget, and remove operations update both profiles and converge into canonical `S.rgs.relationshipsById` / `S.rgs.parentageById` correctly.
6. Preserve CreationDraft normalization and campaign-launch/save compatibility.
7. Add regression tests for the rendered interaction contract and helper behavior.

## Browser acceptance matrix

The following must be tested in a real browser before R3.1 can be accepted:

- Protagonist ↔ companion.
- Protagonist ↔ additional player character.
- Companion ↔ companion.
- Additional player ↔ companion.
- Parent ↔ child.
- Mentor ↔ student.
- Master ↔ disciple.
- Spouse ↔ spouse.
- Retarget an existing link.
- Edit relationship type, disposition, trust, and context.
- Remove a link and verify the reciprocal record is removed.
- Launch a campaign and inspect canonical RGS records.
- Save, reload, and verify links and derived kinship queries.

A visible row or passing Node test is not browser acceptance.

## Repository/source alignment warning

The repository's existing `uwe-dev/src` tree is an earlier source line and does not contain the RGS R3 relationship modules. Do not overwrite it with partial R3 files. The uploaded R3 archive is the current working baseline for this milestone. Source synchronization into the repository must preserve the complete source tree and build inputs, rather than copying isolated files into an incompatible tree.

## Exit criteria

R3.1 remains **open** until the explicit-picker remediation is implemented against the R3 source, automated regression checks pass, and the browser acceptance matrix is exercised. R4.1 must not start before this exit gate is satisfied.
