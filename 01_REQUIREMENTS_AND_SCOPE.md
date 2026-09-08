# PS54 Requirements and Scope

## Explicit SIH requirements
The problem asks for a synchronized digital twin using engine sensor data, thermodynamic behavior models, engine performance maps, failure/degradation logs and AI/ML; real-time visualization; health monitoring; fault prediction; degradation/RUL; mission/environment simulation; replay; required engine parameters and fault classes; adaptive AI/ML; predictive maintenance recommendations; and future suitability for GCS, test rigs and fleet monitoring.

Required health signals include RPM, CHT, EGT, oil pressure/temperature, fuel flow, vibration, battery/alternator health and injection timing. Required fault areas include misfire, injector abnormalities, degradation, lubrication, sensor drift/failure, combustion instability, overheating and abnormal vibration.

## Extra layer we add
1. Mission completion probability.
2. Dynamic safe operating envelope.
3. Mission-conditioned RUL.
4. Health-preservation optimization.
5. Counterfactual multi-action comparison.
6. Quantified intervention benefit.
7. Individual-engine adaptive baseline.
8. Closed-loop intervention verification.
9. Unknown/open-set fault handling.
10. Uncertainty-aware recommendation.
11. Causal fault propagation visualization.
12. Live UAV controls linked to engine context.

## Prototype priorities
### P0
3D engine, camera controls, component interaction where possible, health overlays, telemetry cards, fault injection, recommendation card, what-if comparison, small 2D UAV.

### P1
RPM-linked animation, cylinder visualization, trends, mission probability, replay.

### P2
Physics/ML backend, Kalman filter, real degradation/RUL, CAN/SocketCAN, edge deployment.
