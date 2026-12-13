# RGS R4.1 — Unrestricted Partnerships

**Status:** Engine and campaign-editor implementation completed in the R3 working tree; automated verification passed. Browser/device and historical-save acceptance remain pending.  
**Base:** Immutable uploaded `UWE-v2.0-beta2-RGS-R3-source.zip`  
**Base SHA-256:** `f9d5fa92f8e4cbbabda3e8f2ab0acbadd197679435518429e3f8978d41974786`  
**Patch SHA-256:** `2ff6a3879eeefc1788ed383bbc85d2f8bd5e5f3bfb5f7ccf6532da2da742983e`

## Implemented

- Added a normalized partnership detail object to canonical RGS relationship records: kind, lifecycle status, arrangement, legal recognition, cultural recognition, and optional separation reason.
- Added `rgsCreatePartnership` and `rgsChangePartnershipStatus` APIs.
- Added a durable `relationship.partnership_status_changed` event path with idempotent event IDs.
- Supported marriage, romantic partnership and betrothal as distinct kinds.
- Supported active, separated, former, annulled and unknown partnership states.
- Separation retains the active legal marriage edge; former/divorced relationships remain in history; annulment is distinct from divorce.
- Historical former spouses, romantic partners and betrothed relationships are queryable through kinship output.
- No global partner limit or exclusivity enforcement was introduced. Arrangement is descriptive metadata, not a creation gate.
- Culture/legal recognition affects recognition and consequences only; it never blocks relationship creation.
- Secret/public visibility and public recognition remain separate dimensions.
- Extended the campaign NPC relationship editor to create, edit, separate, end/divorce and annul partnerships.
- Added romantic and betrothed to the legacy social-link compatibility type list.

## Verification

The patch was applied to a clean staging copy restored from the uploaded R3 ZIP, not merely tested against the modified working directory.

- Patch application: passed.
- R4.1 focused partnership test: passed.
- Full test suite: 97/97 passed.
- JavaScript/MJS syntax checks: 203/203 passed.
- Build: passed; all three standalone build targets generated.
- Standalone R3 build SHA-256 after patch: `55d90303c8baa26327c5b9715dbbdfcc47079483c21909d2b5b78b7b181af758`.

## Acceptance still pending

- Real-browser UI testing of create/edit/separate/divorce/annul.
- Verify multiple simultaneous partnerships through the rendered campaign editor.
- Verify save/reload and legacy compatibility on real campaign saves.
- Android/mobile acceptance.
- Browser environment currently blocks local app navigation; Node tests do not substitute for browser acceptance.

## Scope boundary

R4.1 is the partnership model and editor increment only. Conception/pregnancy/birth/adoption/discovery remain R4.2; expanded parentage certainty/corrections R4.3; legitimacy R4.4; inheritance/succession R4.5; cross-system integration/regression R4.6. R3.1 browser acceptance remains independently open.
