# Prototype Fault Scenarios

Keep the first demo deterministic and small.

## 1. Cooling degradation
Fault -> CHT rises, thermal margin shrinks, health falls. Recommendation: lower altitude and/or load. What-if compares alternatives.

## 2. Injector degradation
Fault -> cylinder imbalance/combustion indicators change. Health and degradation trend change. Recommendation: reduce stress/load as justified by simulation.

## 3. Oil-pressure degradation
Fault -> oil pressure falls, possible oil-temperature/vibration changes. Recommendation becomes conservative load reduction or RTB depending on simulated severity.

## 4. Turbo/boost degradation
Fault -> boost and achievable power margin fall. Recommendation: reduce demand/operating stress.

## 5. Sensor drift/failure
One channel diverges while other evidence remains consistent. Mark sensor confidence low rather than automatically collapsing engine health.

## Required demo chain
`fault -> telemetry change -> health change -> prediction -> recommendation`
