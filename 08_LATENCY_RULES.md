# Latency and Performance Rules

## Prototype targets
- UI interactions should feel immediate.
- Component highlight: same/next rendered frame.
- Fault propagation: target <100 ms perceived response.
- Health card update: target <100–200 ms.
- What-if preview: target <500 ms when possible.
- Local telemetry simulation: ~20–30 Hz.

These are prototype engineering targets, not certification requirements.

## Rules
1. Keep prototype telemetry in memory/local.
2. Avoid cloud calls in the critical UI loop.
3. Never recreate the 3D scene on every telemetry tick.
4. Preload the engine asset.
5. Keep high-frequency state granular.
6. Throttle expensive charts.
7. Lazy-load secondary views.
8. Prefer GLB/glTF for final runtime asset.

## Measure, don't claim
Provide a dev-only panel for:
- FPS
- simulation tick duration
- recommendation computation time
- 3D asset load time

## Future edge path
`CAN/SocketCAN -> edge ingestion -> state estimation -> physics -> AI -> WebSocket -> GCS`
