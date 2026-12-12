# Phase H0 — Modular Library Architecture

## Decision
UWE source content is organized as independent JSON libraries, separate from JavaScript registry, validation, dependency, and composition infrastructure. Presentation definitions are maintained in separate presentation libraries. The build process bundles source files into the standalone HTML release; the source ZIP remains modular and editable.

## Architecture boundaries
1. Content packages describe what exists.
2. Presentation packages describe how content is displayed.
3. Registry infrastructure discovers, validates, indexes, and retrieves packages.
4. Composition infrastructure combines contributions deterministically.
5. The campaign snapshot records the resolved definitions used by a campaign.

## File granularity
Foundations and variants are separate files. Progression frameworks are separate files. Related small catalogue entries may be grouped by category. Lore and canon must remain addressable by stable keys. Assets may be stored as files with metadata manifests.

## Contracts
- Shared content envelope: `schemas/content-package.schema.json`.
- Presentation envelope: `schemas/presentation-package.schema.json`.
- Manifest/discovery: `manifest/library-index.json`.
- Category-specific schemas will be added as H1 develops; the envelope does not replace category schemas.

## Loading strategy
The source tree remains modular. For the current standalone HTML delivery, `build.mjs` will resolve manifest-listed library files at build time and bundle them. Runtime network access is not required. A future mobile/package build may load the same library files directly.

## Non-goals in H0
No legacy data has been migrated, no current runtime registry has been replaced, and no old content has been deleted. Those changes require H1-H5 inventories, contracts, adapters, and field-level migration evidence.
