# RGS R7.9 — Campaign Launch Party-Relationship Integration

## Finding
The Creation Studio Stage 7 editor created complete, reciprocal party-profile relationship rows with stable target character IDs. The campaign candidate builder, however, called `normalizeState(freshState)` before it assembled the final `freshState.party` roster.

The RGS normalizer imports party-profile relationships from `S.party.playerControlled` and `S.party.companions`. Because those profiles were attached after the initial normalization call, the new Stage 7 relationship records were not guaranteed to enter the canonical RGS graph before the candidate was persisted and installed as the live campaign.

This was a campaign hand-off integration gap, not a failure of the Stage 7 target-selection composer itself.

## Change
Updated `engine/campaign-creation.js` to call:

```js
if (typeof rgsNormalizeState === 'function') rgsNormalizeState(freshState);
```

after the party roster and starting legacy family/bond records have been assembled, and before the campaign candidate is returned for persistence.

This causes explicit, stable-ID party links to be imported into canonical `S.rgs.relationshipsById` or `S.rgs.parentageById` before launch persistence. The existing RGS identity resolver remains authoritative; names are not used to match party members.

## Acceptance test
Added `tests/rgs-r7.9-campaign-launch-party-relationship-check.mjs`.

The test verifies:
- Post-party-assembly normalization is present in the candidate builder.
- Relationship schema and genealogy engine are loaded before campaign creation.
- Protagonist ↔ companion relationship import.
- Protagonist ↔ additional player-controlled character relationship import.
- Companion ↔ companion relationship import.
- Mentor/student directional role conversion.
- Master/disciple directional role conversion.
- Parent/child draft relationship becomes a canonical biological parentage fact.
- Explicit party IDs resolve with no unresolved migration records.
- JSON save/reload normalization does not duplicate canonical relationship or parentage records.

## Verification performed
Source fetched from `src-r4.6` and checked in an isolated JavaScript runtime:
- Campaign creation, relationship schema, genealogy and draft helper syntax: PASS.
- Post-party normalization placement: PASS.
- Protagonist/companion canonical relationship: PASS.
- Additional player-character canonical relationship: PASS.
- Mentor/student and master/disciple direction: PASS.
- Parent/child canonical parentage: PASS.
- No unresolved party identity records: PASS.
- Save/reload relationship and parentage counts remain stable: PASS.
- Main include order: PASS.

These are source-level and isolated-runtime checks. The repository's full Node regression suite, a real-browser Creation Studio launch, IndexedDB save/reload, and Android testing have not been run in this checkpoint.

## Remaining work
- Execute the new test and full regression suite in the repository runtime.
- Reproduce the Link Party Member interaction in a real browser and confirm the user-visible flow.
- Exercise campaign launch with all supported party configurations.
- Verify actual IndexedDB persistence and reload.
- Verify post-launch relationship editing and reciprocal updates.
- Continue to R8 only after these acceptance gates pass.

## Status
R7.9 implementation and test committed to `src-r4.6`. The campaign launch hand-off gap is addressed at source level; full end-to-end acceptance remains open.


## Subsequent B2-R acceptance update (2026-12-13)

The repository regression runner executed all 35 discovered RGS tests in GitHub Actions workflow `49069789666`: **35 passed, 0 accepted baseline exceptions, 0 unaccepted failures**. This includes this increment's regression test and the later R7/R8 integration, persistence and knowledge-boundary checks. The RGS runner has since been changed from `continue-on-error` to a blocking CI step (commit `578e7405318994e302b8062e7ecc03b33d68dbfe`).

The standalone application smoke test and native IndexedDB transaction/reconnect acceptance also passed in that workflow. Full interactive browser testing, Android/WebView acceptance, representative owner historical-save migration and live-provider privacy checks remain external release gates; the automated result does not claim those manual gates are complete.
