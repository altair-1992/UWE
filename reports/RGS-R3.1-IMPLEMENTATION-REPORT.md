# RGS R3.1 — Relationship Workflow Remediation

**Status:** Source patch implemented; fresh automated verification passed; browser/device acceptance remains pending.  
**Baseline:** `UWE-v2.0-beta2-RGS-R3-source.zip`  
**Baseline SHA-256:** `f9d5fa92f8e4cbbabda3e8f2ab0acbadd197679435518429e3f8978d41974786`

## Defect confirmed

The R3 Stage 7 `Link party member` handler silently selected `available[0]`, created a Friend relationship and repainted. The user had no opportunity to select the intended party member or relationship role before creation.

## Remediation

The R3.1 patch replaces automatic-first-member linking with an explicit inline composer:

- Select a target from active party members.
- Select the relationship role before creating the link.
- Confirm or cancel without mutating relationship records prematurely.
- Resolve the selected target by stable character ID at confirmation.
- Disable confirmation until a valid target is selected.
- Explain when no other active party member exists and how to enable one.
- Continue using `createUwePartyRelationship` so reciprocal role records share the same stable relationship ID.

The patch does not change the canonical RGS schema, campaign persistence format, or migration behavior.

## Reproducibility and automated verification

The uploaded ZIP was treated as immutable. The original versions of `main.js` and the unified relationship regression test were extracted directly from the ZIP. The committed unified patch was checked against those originals, applied to a clean staging directory, and byte-compared with the patched working source. Patch reproducibility passed.

Fresh verification against the patched full extracted source:

- `node build.mjs`: passed.
- All test scripts: 96/96 passed.
- JavaScript/MJS syntax checks: 202/202 passed.
- Patched standalone build SHA-256: `a4e2568e9aea564ce49fd03e9e69e093dbca5e885967befd0016b974e4ef6d2b`.

## Browser acceptance blocker

The Chromium environment is available, but the organization browser policy blocks `127.0.0.1`, `file:`, and `data:` navigation with an explicit “Your organization doesn’t allow you to view this site” page. The local HTTP server itself responds successfully, but the browser cannot load it. This is an environment restriction, not an application test result.

Consequently, browser interaction, campaign launch, IndexedDB/save-reload, and mobile acceptance have **not** been established.

## Still required

- Exercise the complete Creation Studio workflow in a real browser outside the restricted browser environment.
- Verify reciprocal edit, retarget, remove and campaign launch.
- Inspect canonical `S.rgs.relationshipsById` and `S.rgs.parentageById`.
- Save, reload and test derived kinship queries.
- Test Android/mobile and historical campaign saves.

## Repository packaging note

The repository's existing `uwe-dev/src` is an older source line and does not contain the RGS R3 module set. To avoid mixing incompatible source trees, this branch stores the R3.1 changes as a reproducible patch against the verified R3 ZIP baseline. The complete 41 MB ZIP and its 30,451 archive entries have not been synchronized into the repository. The available GitHub connector exposes text-file and Git-object operations but no binary release-asset upload action. The original uploaded archive remains the authoritative baseline.
