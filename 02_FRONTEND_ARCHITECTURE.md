# Frontend Architecture

## Stack
- React + TypeScript + Vite
- Three.js + React Three Fiber
- @react-three/drei
- Zustand or similarly lightweight state store
- Recharts or ECharts
- CSS/Tailwind if already familiar

R3F is a React renderer for Three.js and supports interactive scene events. Three.js recommends glTF/GLB for runtime delivery because it is designed for compact, efficient loading.

## Asset path
Initial: `Rotax_915.FBX -> browser test`
Preferred later: `FBX -> GLB -> R3F`

Do not add Blender to the critical path unless the FBX is unusable or needs cleanup/separation.

## UI hierarchy
1. Header / mission state.
2. Large engine viewport.
3. Right-side performance + health + diagnosis.
4. Small 2D UAV + controls.
5. Bottom telemetry / health trend.
6. Fault lab + intervention simulator.

## Engine modes
- **Normal:** realistic opaque model.
- **Health:** health/thermal outlines and component states.
- **Diagnostic:** transparency/labels where mesh structure permits.

The 3D view must reflect application state; it is not decorative.
