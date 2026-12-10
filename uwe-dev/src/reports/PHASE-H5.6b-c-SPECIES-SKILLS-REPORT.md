# H5.6b–H5.6c — Species, Lineage, Skill, Ability and Profession Libraries

## Outcome

Created five independently stored, versioned content libraries with dedicated category schemas. The libraries are reusable across foundations and are not hardcoded to one genre. New authored content is marked `experimental` and `gameplay-ready-baseline`; it is not silently activated in the runtime.

## H5.6b — Species and lineages

- 12 species definitions: Human, Elf, Dwarf, Orc, Beastkin, Dragon, Spirit, Demon, Undead, Construct, Celestial and Elemental.
- 12 lineage definitions: Ancient Dragon Bloodline, Primordial Phoenix Lineage, Celestial Bloodline, Demonic Sovereign Lineage, Primordial Human Lineage, Storm Dragon Lineage, Frostborn Lineage, Spirit-Touched Lineage, Beast King Lineage, Titanic Lineage, Abyssal Lineage and Moonlit Lineage.
- Species and lineage are separate schemas and package namespaces.
- Species definitions distinguish body plan, lifespan, maturity, needs, reproduction and transformation.
- Lineage definitions distinguish inheritance, awakening stages, dilution and mixed-heritage policy.
- Multiple lineages are supported subject to explicit compatibility rules; species transformations require explicit events or abilities.

## H5.6c — Skills, abilities and professions

- 20 skill definitions across physical, utility, knowledge, craft, social and combat categories.
- 20 ability definitions with active/passive mode, targeting, cost policy, scaling, range, duration, cooldown and stacking policy.
- 12 profession templates with suggested starting proficiencies, advancement and specialization policies.
- Attributes, skills and abilities are distinct concepts. Profession templates suggest skills but do not own or duplicate skill definitions.
- Existing 178 legacy ability/technique and 178 legacy profession records remain intact as `legacy-preserved`; no mechanics were inferred from their names.

## Architecture rules

1. Character instances reference species and lineage package IDs; they do not copy or mutate library definitions.
2. Species defines baseline physiology; lineage adds inheritable traits and effects.
3. Skills define proficiency and resolution; abilities define executable effects.
4. Profession templates provide career structure and starting suggestions, not hard-coded character classes.
5. All mechanics that depend on a foundation, resource, attribute or progression framework must resolve through explicit references or campaign rules.
6. Package authoring and validation do not activate packages. Runtime catalog and lock remain empty pending H5.6h composition integration.

## Coverage and limitations

The 76 packages are a curated first library, not a claim that all species or genre archetypes are covered. Definitions use a generic baseline; campaign-specific biology, cosmology, skill resolution and effect magnitude remain configurable. `gameplay-ready-baseline` means structurally complete enough for engine integration contracts, not that the current Beta 2 runtime executes these packages.

## Validation

- 5 dedicated category schemas registered in schema index.
- 76/76 packages validated against their category schema.
- All 76 registered together in an isolated registry with unique IDs.
- Dependency validation passed.
- Existing legacy source packages and active runtime catalog/lock remain unchanged.
- Full repository test suite, syntax, JSON parsing, smoke build and archive integrity results are recorded in `PHASE-H5.6b-c-TEST-SUMMARY.txt`.
