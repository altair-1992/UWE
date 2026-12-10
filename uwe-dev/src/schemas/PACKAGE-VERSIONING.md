# UWE Package Versioning Policy

UWE package versions are independent of the application release version and use Semantic Versioning: `MAJOR.MINOR.PATCH[-prerelease][+build]`.

- **MAJOR**: incompatible package contract or content changes; dependent packages may need updates.
- **MINOR**: backward-compatible additions, new definitions, optional fields or contributions.
- **PATCH**: backward-compatible corrections, metadata fixes and presentation adjustments that do not change public identifiers or meaning.
- **Prerelease**: e.g. `2.0.0-beta.1`; not treated as a stable release.
- **Build metadata**: informational only and ignored for precedence.

`schemaVersion` is separate from `version`: increment it only when the package descriptor/content schema contract changes. Application versions never substitute for package versions.

## Dependency range syntax

H3 supports a deliberately small, deterministic range grammar: `*`, exact `x.y.z`, caret `^x.y.z`, tilde `~x.y.z`, and whitespace-separated comparators using `>`, `>=`, `<`, `<=`, `=`. Prerelease versions are excluded from wildcard/caret/tilde/comparator ranges unless the range explicitly names a prerelease. Build metadata does not affect comparisons.

## Identity and files

Package IDs are stable, lowercase namespaced identifiers (for example `foundation.cultivation`). Do not reuse an ID for different content. Renames require an explicit legacy alias/migration record. Paths in descriptors are relative to the package directory, must remain inside it, contain no URI or drive prefix, and use forward slashes. File hashes are optional during authoring and required for release lock snapshots where reproducibility is needed.

## Compatibility policy

A package's `version` describes its content/API compatibility; `schemaVersion` describes the descriptor schema. A package can be upgraded without changing its schema version. A descriptor schema migration must be explicit and preserve the original package provenance.
