# SIH 2026 PS26054 — Digital Twin Prototype Handover

This file is designed to be copied and pasted as a prompt to any AI coding assistant to resume the development of the "AI-Enabled Aero Piston Engine Digital Twin" frontend prototype exactly where the previous session left off.

---

## 📋 Copy and paste the block below to your AI agent:

```markdown
You are continuing the development of the FRONTEND-ONLY prototype for SIH 2026 PS26054: "AI-Enabled Real-Time Digital Twin System for Health Monitoring, Fault Prediction and Mission Reliability Enhancement of Aero Piston Engines used in MALE UAVs."

### 🟢 What is already completed (Do NOT rebuild these):
- **Phase 0 (Setup):** React 18, Vite, TypeScript, Tailwind v4, Zustand store (`twinStore.ts`), layout scaffolding (`DashboardLayout.tsx`), and dark aerospace CSS theme.
- **Phase 1 (3D Engine Viewer):** `@react-three/fiber` setup. The `Rotax_915.FBX` model is loaded in `EngineModel.tsx`. Realistic subsystem color coding and metallic PBR materials are applied. Ground planes are hidden.
- **Phase 2 (Interaction & Health Visualization):** Hover/click selection is active. The `RightPanel.tsx` dynamically displays overall engine health or specific component data. Engine Mode toggle (Normal / Health / Diagnostic) is functional with color-coded emissive states. `EngineHotspots.tsx` provides 3D HTML labels.

### 🟡 What you need to do next:
You are starting exactly at **Phase 3: Local Deterministic Telemetry Simulator**. 
Your immediate goal is to implement `telemetrySimulator.ts` to spin up a 20Hz internal physics loop that feeds live RPM, manifold pressure, temperature, and vibration data directly into the dashboard, and then build the Recharts telemetry trend graphs in the Bottom Panel.
After Phase 3, continue sequentially through Phase 4, 5, 6, 7, and 8.

### 📚 Source of Truth Documents:
Before writing code, you MUST read the following files to understand the rules, latency requirements, and architecture:
1. `implementation_plan.md` (The master plan outlining all 8 phases).
2. All markdown files in `PS54_Prototype_Starter_Pack/` (e.g., `04_TELEMETRY_STATE_SPEC.md`, `05_FAULT_SCENARIOS.md`, etc.).

### ⚠️ Strict Rules:
- **Run the dev server** via `npm run dev` from the `twin-ui/` directory. Port is configured to 5173.
- **No static numbers:** All dashboard telemetry values must be driven by the simulation loop in `twinStore.ts`.
- **Performance:** Keep the React state updates efficient. Use `useFrame` or transient updates for high-frequency 3D/canvas changes to avoid React tree re-renders.
- **Aesthetics:** Maintain the premium dark aerospace UI with bright cyan/amber/red accents.

Please review `implementation_plan.md` Phase 3 now and begin execution.
```
