# Phase I2 — Draft lifecycle integration increment

**Status:** Partial implementation complete; ten-stage UI migration remains in progress.
**Base:** Uploaded `UWE-v2.0-beta2-phase-H5.6l-source.zip`.

## Implemented in this increment

- Added a versioned `uwe.creation-draft` envelope (schema version 2) around the existing normalized flat draft payload.
- Defined canonical stage IDs: `foundation`, `modifiers`, `premise`, `archetype`, `identity`, `progression`, `starting_situation`, `advantages`, `narrative`, `review`.
- Defined canonical mode IDs: `guided`, `custom`, `ai_assisted`, `quick_start`.
- Added envelope creation and validation, revision updates, immutable checkpoint snapshots, checkpoint restoration, template serialization and isolated template instantiation.
- Added `syncCreationDraftEnvelope` and integrated it into `ensureSetupDraft` and `setCreationMode`. The envelope references the same in-memory draft object; it is a metadata/lifecycle wrapper, not a second editable store.
- Preserved the existing flat draft field names and existing campaign-save schema.

## Verification

- `node --check main.js`: PASS
- `node --check data/creation-draft.js`: PASS
- `node tests/phase-i2-draft-envelope-check.mjs`: PASS
- All recursive `tests/**/*.mjs`: **80 passed, 0 failed**
- `node build.mjs`: PASS; standalone HTML generated at `dist/UWE-v2.0-beta2-phase-H5.6l-content-integration.html`

## Not yet implemented

- The visible Creation Studio still uses its eight legacy stage IDs and renderers.
- The ten-stage navigation and renderer ownership migration is not complete.
- The envelope currently defaults `activeStage` to `foundation`; legacy `setupStep` has not yet been mapped because a one-to-one mapping would conceal the current mixed-stage content.
- Checkpoints and templates are lifecycle primitives only; user-facing save/restore/template management UI and durable storage are not included in this increment.
- Full semantic diff, AI proposal rebase/conflict handling, and complete package provenance diagnostics remain future work.

## Next implementation

1. Create a ten-stage navigation model independent of the legacy stage IDs.
2. Split the existing mixed renderers by semantic field ownership rather than aliasing old stages to new labels.
3. Move controls in small increments while preserving draft fields and callbacks.
4. Add stage-transition, mode-switch, and field-preservation regression tests.
5. Remove old stage renderers only after each replacement has parity and all references are accounted for.


## Subsequent implementation update — durable lifecycle and Creation Studio controls

**Branch:** `src-r4.6`

The lifecycle primitives now have durable browser-storage adapters using the application's backend-agnostic `kv` store (IndexedDB with the existing LocalStorage fallback policy):

- Save, load, list and delete versioned CreationDraft envelopes.
- Save and restore immutable checkpoints; checkpoint snapshots are persisted with the envelope.
- Save, load, list and delete reusable campaign templates.
- Creation Studio now exposes Save Draft, Load Draft, Save Checkpoint, Restore Checkpoint, Save Template and Load Template actions.
- Loading a saved draft or template restores its selected base preset and variant before repainting the studio.
- Regression coverage verifies envelope validation, persistence, checkpoint recovery, template isolation, listing/deletion, and reload through a fresh storage context.

**Remaining I2 scope:** richer management UI (search/rename/retention and safer selection than numbered prompts), autosave/debounced recovery, semantic draft diff, and AI proposal conflict/rebase handling. These are not claimed complete in this increment.
