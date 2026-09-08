# Prescriptive Health-Preservation Layer

## Objective
Do not stop at `fault detected`. Determine which feasible operating action best reduces future engine stress/degradation.

## Prototype action space
- altitude change
- throttle reduction
- RPM/load reduction
- optional loiter-duration reduction

## Candidate evaluation
1. Clone current state.
2. Apply candidate action.
3. Run a short deterministic forecast.
4. Calculate predicted thermal margin, health, degradation rate, RUL proxy and mission completion probability.
5. Reject candidates violating hard safety constraints.
6. Rank remaining candidates.

## UI output
Show current state, recommendation, alternatives, and predicted benefit.

Example demo form:
`Descend 24,000 -> 19,000 ft | CHT -17 C | degradation rate -31% | RUL proxy +0.9 h | mission probability 71% -> 94%`

Those numbers are illustrative demo outputs only until validated.

## Closed-loop verification
After accepting an action, run the simulation using it and compare predicted direction vs resulting demo state. Log predicted vs observed demo outcome.
