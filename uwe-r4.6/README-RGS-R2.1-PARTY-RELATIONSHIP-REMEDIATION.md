# RGS R2.1 — Party Relationship Remediation

R2 still created an empty relationship row. CreationDraft normalisation discarded it on the immediate repaint because it had neither a target character ID nor a name. R2.1 changes Link Party Member to create a complete relationship with a selected party target and a reciprocal record in one operation.

Relationship labels are person-relative. For example, one profile can define itself as Parent, Mentor, Master, Lord, Guardian, Employer or Commander of another; the other profile receives Child, Student, Disciple, Vassal, Ward, Employee or Subordinate. Mutual relationships such as Spouse, Betrothed, Friend, Ally, Rival and Enemy retain the same label on both sides; betrothal is distinct from marriage in the canonical graph.

Canonical RGS import now preserves directional role categories. Declared half-sibling and cousin links are queryable without inventing biological or legal parentage.

Verification: 56/56 repository test scripts passed; 200/200 JS/MJS syntax checks passed; build and deterministic rebuild passed. Real-browser/device and historical-save acceptance remain pending. See `reports/RGS-R2.1-PARTY-RELATIONSHIP-REMEDIATION-REPORT.md`.
