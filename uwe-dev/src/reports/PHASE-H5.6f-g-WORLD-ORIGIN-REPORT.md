# H5.6f–H5.6g — World Geography, Character Origins and Starting Scenarios

## H5.6f — Locations and regions

Created 16 reusable world-location packages and 12 world-region packages.

Location templates cover settlements, ports, institutional sites, fortifications, ruins, dungeons, natural sites, underground communities, orbital stations, outposts and travel services. Each definition keeps reusable identity separate from campaign state and provides structured areas for geography, access, travel connections, population/infrastructure, claims versus actual control, resources and hazards.

Region templates cover political, physical, marine, hazard, anomalous, space and frontier regions. Definitions provide boundary models, subregions, location references, neighbors, travel networks, environment, political claims/controllers, economy and mapping/knowledge state.

A key invariant is preserved: geographical identity and structural relationships are library content; current population, ownership, control, disputes, condition and discovered knowledge are campaign state.

## H5.6g — Origins and starting scenarios

Created 16 character-origin packages and 12 starting-scenario packages.

Origins cover familial, social, institutional, regional, historical, situational and supernatural backgrounds. They define background context, possible connections, assets, obligations and selection constraints. Origin is explicitly separate from species, lineage, profession, advantages and scenario.

Added a dedicated `character-origin` package category and schema. The `origins` registry now maps to that category instead of the generic character-definition category.

Starting scenarios cover arrival, academy entry, sect initiation, frontier survival, caravan travel, city intrigue, recovery, inheritance disputes, expeditions, refugee migration, contracts and quiet beginnings. Each provides an editable opening-state contract, with references to locations, factions and events left explicit and optional until composition. Scenario templates do not mutate campaign state.

## Architecture constraints

- Location and region definitions do not own live campaign population, ownership, political control or condition.
- Region/location references are explicit; no inferred geographic topology is created from names.
- Character origins do not replace species, lineage, profession or advantages.
- Starting scenarios are opening-state templates, not autonomous event resolvers.
- All 56 new packages remain `experimental`; runtime activation is deferred to H5.6h.
- Package catalog and lock remain empty.
- Existing legacy/adapted geography and origin records remain preserved; the new canonical libraries do not rewrite those records.

## Validation

- 16 world-location packages, 12 world-region packages, 16 character-origin packages and 12 starting-scenario packages.
- 56/56 packages pass category-schema validation and isolated registry registration.
- Dependency validation passes; package IDs are unique.
- Full repository suite: 74 Node/MJS test scripts passed, 0 failed.
- JavaScript/MJS syntax checks: 165 passed, 0 failed.
- JSON files: 19,882 valid, 0 invalid.
- Schema validation: 31 schemas structurally valid; 27 category schemas passed positive/negative validation; 34 registry mappings verified.
- Beta 2 smoke suite passed; standalone HTML build passed.
- Browser and physical Android acceptance were not performed.
