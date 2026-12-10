# H5.6f–H5.6g

Adds canonical libraries for world geography, character origins and starting scenarios.

## Library sizes
- 16 world-location definitions
- 12 world-region definitions
- 16 character-origin definitions
- 12 starting-scenario definitions
- 56 new packages total

## Architecture
- Geography definitions are separate from live campaign population, control, ownership and condition.
- Character origins are distinct from species, lineage, profession and advantages.
- Starting scenarios define editable opening conditions without mutating campaign state.
- All packages remain experimental and are not activated in the runtime catalog/lock; activation is deferred to H5.6h.

## Validation
```bash
node tests/phase-h5.6fg/world-origin-library-check.mjs
node tests/phase-h1.2/schema-validation.mjs
node build.mjs
node tests/smoke-check.mjs
```
