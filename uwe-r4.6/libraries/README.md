# UWE modular content libraries

Each library is a source-of-truth collection of independently maintainable content packages. Keep definitions in JSON wherever practical; category-specific schemas validate each definition while `schemas/content-package.schema.json` defines the shared package envelope.

- One file per foundation and normally one file per variant.
- One file per progression framework.
- Small related entries may be grouped in categorized JSON collections where splitting them further would add unnecessary overhead.
- Lore and canon should support individually addressable keyed entries so retrieval can load only relevant records.
- Cross-library references use stable canonical IDs, never display names or array positions.
- Do not duplicate a dependency's full definition; reference its ID and declare dependency constraints.
- Preserve original source IDs in `provenance.legacyIds` and retain unmapped source fields until migration is verified.

No legacy definitions are migrated or removed by creating this directory structure. Phase H5 performs the audited extraction.
