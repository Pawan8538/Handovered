# Antigravity Implementation Context

Build a **frontend-only prototype** for SIH2026 PS26054.

## Non-negotiables
- Big interactive 3D engine in center.
- Small 2D UAV context/control.
- No backend dependency for first build.
- Local deterministic telemetry.
- Low-latency feel.
- Engine visually dominant.
- Try the provided `Rotax_915.FBX` directly before using Blender.
- Mark demo/simulated values clearly.
- Focus on component interaction, fault injection, health visualization, prediction and prescriptive what-if.

## Main interaction
1. Inject a fault.
2. Engine visual state changes.
3. Telemetry changes.
4. Health changes.
5. Prediction appears.
6. System offers 2–3 operating actions.
7. Run What-If.
8. Show quantified before/after result.
9. Accept an action.
10. Show verification trend.

## Do not build yet
Full physics solver, real ML, real CAN, edge deployment, 3D terrain, complex UAV flight dynamics.
