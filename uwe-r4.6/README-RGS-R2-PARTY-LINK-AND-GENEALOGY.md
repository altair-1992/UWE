> **Update:** This R2 note is superseded for party-link behavior by RGS R2.1. The previous blank-row creation path was still filtered by CreationDraft normalisation. R2.1 creates a complete target-linked row and adds reciprocal, person-relative relationship roles. See `README-RGS-R2.1-PARTY-RELATIONSHIP-REMEDIATION.md`.

# RGS R2 — Party Link Fix and Extended Genealogy

## Priority fix

The Creation Studio protagonist relationship editor was losing newly-added links because the protagonist's relationship array could be created only on a temporary render object. R2 initialises and owns the array on `CreationDraft` before rendering. Party profile IDs and picker IDs are now derived from the same stable profile objects, and reciprocal synchronisation validates both endpoints.

## Genealogy additions

R2 adds rebuildable derived indexes and query helpers for first cousins, full/half siblings, step-relations, in-laws and a combined kinship summary. Stepchildren and children-in-law are kept distinct. The index is runtime-only and invalidated by parentage or spouse relationship revisions; it is rebuilt after loading a save. Direct parentage and relationship records remain the only canonical facts.

## Verification

- 95/95 repository tests passed.
- 200/200 JS/MJS syntax checks passed.
- Build and deterministic rebuild passed.
- Real-browser/device acceptance and historical-save round-trip remain pending.

See `reports/RGS-R2-IMPLEMENTATION-REPORT.md` for implementation and verification boundaries.
