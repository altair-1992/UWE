# H5.6i — Mechanical Definition Generation

## Outcome
Generated a versioned, typed mechanization contract for all 2,981 legacy-preserved adapted packages. Contracts are stored in `extensions.mechanization`; character-definition records also receive a compact `mechanicalProfile` in their definition contribution.

### Generation method
| Method | Packages |
|---|---:|
| Source-defined or structured evidence | 1,018 |
| Context-inferred candidates | 241 |
| Designed completion proposals | 1,722 |
| **Total** | **2,981** |

### Operational domains
The profiles distinguish character, aptitude, body-template, origin, profession, ability, trait, attribute, advantage, world-system, geography, world-variant, timekeeping, player-modifier, narrative, composition, resources, rules, progression, organization and knowledge semantics.

Every profile includes:
- A typed operational domain and subtype.
- A lifecycle / execution contract.
- Explicit source evidence and keyword-derived candidate effect families.
- Confidence and generation method.
- Campaign-state mutation policy.
- Unresolved design decisions and review flags.
- A declaration that the original migration payload remains preserved.

## Critical correctness boundary
This is a structured definition-generation phase, not a claim that every legacy record is already runtime-executable. No numeric damage, resource costs, cooldowns, scaling curves, prerequisites or state transitions are fabricated when the source does not support them. Name/description keyword matches are candidate cues, not canonical facts.

Many legacy ability and profession records are name-only. They now have complete typed lifecycle contracts and explicit missing-mechanics lists, but their concrete effects and career capabilities still require design completion and shared engine handlers in H5.6j onward. No packages are activated in this phase.
