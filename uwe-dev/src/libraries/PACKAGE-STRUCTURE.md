# UWE Modular Package Structure

A package is a directory with a required `package.json` descriptor and one or more independently maintained files. The descriptor is the authoritative source for package identity, package version, schema version, provenance, dependencies, compatibility and file roles. Content/presentation files are referenced by relative path; they do not redefine package identity.

```text
libraries/
  foundations/
    cultivation/
      package.json
      content/
        world-model.json
        rules.json
        resources.json
      presentation/
        terminology.json
        theme-overlay.json
      assets/
        emblem.svg
      docs/
        README.md
```

Use one package per foundation and normally one package per variant. Smaller catalogue items can be grouped in collection files when they share lifecycle and compatibility. Lore/canon entries remain individually addressable even if physically stored in chunked collections. Presentation files may be in the package or referenced from a shared presentation package; avoid copying shared definitions.

## File roles

- `content`: gameplay/world definitions, validated by category schemas.
- `presentation`: theme, terminology, navigation and display contributions.
- `asset`: binary or text visual assets with explicit media type and stable asset IDs.
- `documentation`: human-readable package notes.
- `schema`: package-specific extension schemas.

Paths are relative to the package directory, use `/`, and cannot escape the package root. Package descriptors do not embed large binary assets or duplicate dependency definitions.

The `_templates` directory is authoring material only and is not a runtime library.
