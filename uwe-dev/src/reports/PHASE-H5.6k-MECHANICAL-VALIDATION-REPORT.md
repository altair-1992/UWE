# H5.6k — Automated Mechanical Validation and Simulation

## Outcome
Added a data-driven mechanical-definition auditor and deterministic repeated-use simulation harness. The H5.6k module is available as `UWE_MECHANICAL_VALIDATION` in the standalone application and as a CommonJS API for automated tests.

## Definition validation
- Stable definition identity and effect-array checks.
- Known effect-family allowlist and category-specific required fields.
- Finite, non-negative magnitude checks.
- Duration and scaling validation.
- Cost aggregation and malformed cost detection.
- Cooldown validation.
- Warnings for inert effects, permanent statuses without an explicit permanence policy, and repeatable zero-cost restorative/item-generating actions.

## Balance and exploit audit
- Configurable damage/healing magnitude review thresholds.
- High scaling-coefficient and unusually long-duration warnings.
- Zero-cost positive-value effect review flags.
- Repeatable action audit for potentially exploitable free healing, resource restoration and item generation.
- Warnings are not silently converted into hard failures: balance thresholds are context-dependent and require design review.

## Deterministic simulation harness
- Bounded repeated-use runs (maximum 10,000 rounds).
- Aggregate resource costs and stop-on-insufficient-resource behavior.
- Damage resistance and immunity handling.
- Actor resource depletion and target health/resource caps.
- Structured per-round resolved/blocked event output.
- Input actor/target objects are copied; simulation does not mutate caller inputs.

## H5.6j resolver hardening
- Duplicate resource costs are aggregated before affordability checks, preventing split-cost bypass.
- Duplicate item-removal operations are aggregated and preflighted before transaction creation.
- Damage supports typed resistance (0–100%) and immunity (`damageType` or `all`).
- Shields absorb damage after resistance, in insertion order.
- Invalid resistance values fail closed.
- Status stacking supports `replace`, `stack`, `refresh`, and `max` duration policies.

## Legacy mechanization audit
Audited all 2,981 adapted legacy packages from H5.6h/i. All 2,981 profiles were present and structurally readable; zero malformed profiles. 2,302 profiles still require review and 3,827 unresolved design decisions remain. This phase validates the existing mechanization metadata; it does not claim that every legacy package is now a fully specified executable definition.

## Scope boundaries
- This simulation harness is a test/analysis facility, not the authoritative campaign turn engine.
- Repeated-use simulation currently models numeric health/resource effects; it does not fully simulate every effect family.
- Resistance and immunity are implemented in the shared damage transaction handler, but full damage-type taxonomies, penetration, vulnerability, layered defenses and condition-specific resistance rules remain future work.
- Timed-effect scheduling/expiration, area targeting/line-of-sight, complete crafting/inventory recipes, and full world/faction consequence engines remain outside H5.6k.
- Balance warnings identify review candidates; no universal power curve or canonical balance values are invented.

## Validation
- 77 Node/MJS test scripts passed; 0 failed.
- 171 JavaScript/MJS syntax checks passed; 0 failed.
- 19,886 JSON files parsed; 0 invalid.
- H5.6j regression tests passed with hardened cost, damage and status behavior.
- Beta 2 smoke tests passed.
- Standalone build passed: `dist/UWE-v2.0-beta2-phase-H5.6k-mechanical-validation.html`.
- Runtime package catalog remains empty; package lock remains empty.
- Browser and physical Android acceptance testing not performed.
