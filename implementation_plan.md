# SIH 2026 PS26054 — AI-Enabled Aero Piston Engine Digital Twin
## Frontend-Only Prototype — Implementation Plan

> **Engineering Honesty Notice:** This is a frontend prototype using simulated telemetry and deterministic demo models. All telemetry values are simulated. Health metrics, RUL estimates, and predictions are illustrative outputs of a demo model, not validated engineering results. The Rotax 915 is used as a reference engine asset.

---

## Technology Stack (Final)

| Layer | Choice | Rationale |
|---|---|---|
| Framework | React 18 + TypeScript + Vite | Fast HMR, small bundle, TS safety |
| 3D | Three.js + React Three Fiber + @react-three/drei | R3F for declarative 3D in React; drei for OrbitControls, loaders, etc. |
| State | Zustand | Minimal boilerplate, granular subscriptions, avoids full-tree re-render |
| Charts | Recharts | Lightweight, React-native, easy to throttle |
| Styling | Tailwind CSS v3 | Utility-first; enables rapid aerospace dark-theme iteration |
| Asset | `Rotax_915.FBX` → FBXLoader (direct) | Use FBX directly first. Convert to GLB only if needed. |
| Performance | `useFrame` for animations, `ref`-based telemetry | No React re-render per tick |

---

## Project Root

```
d:\Prototype_54\
├── Rotax_915.FBX          ← engine asset (copy into public/)
├── PS54_Prototype_Starter_Pack/  ← spec docs
└── twin-ui/               ← Vite project root
    ├── public/
    │   └── models/Rotax_915.FBX
    ├── src/
    │   ├── app/App.tsx
    │   ├── components/
    │   │   ├── layout/Header.tsx
    │   │   ├── layout/DashboardLayout.tsx
    │   │   ├── uav/Uav2DView.tsx
    │   │   ├── uav/UavControls.tsx
    │   │   ├── engine/EngineScene.tsx
    │   │   ├── engine/EngineModel.tsx
    │   │   ├── engine/EngineHotspots.tsx
    │   │   ├── engine/EngineModeToggle.tsx
    │   │   ├── engine/ComponentLabel.tsx
    │   │   ├── health/HealthSummary.tsx
    │   │   ├── health/SubsystemHealth.tsx
    │   │   ├── health/HealthGauge.tsx
    │   │   ├── telemetry/TelemetryPanel.tsx
    │   │   ├── telemetry/TelemetryChart.tsx
    │   │   ├── telemetry/TelemetryCard.tsx
    │   │   ├── diagnosis/DiagnosisCard.tsx
    │   │   ├── diagnosis/FaultLab.tsx
    │   │   ├── intervention/WhatIfPanel.tsx
    │   │   ├── intervention/RecommendationCard.tsx
    │   │   ├── intervention/ComparisonTable.tsx
    │   │   └── common/PerfMonitor.tsx
    │   ├── state/
    │   │   └── twinStore.ts
    │   ├── simulation/
    │   │   ├── telemetrySimulator.ts
    │   │   ├── faultScenarios.ts
    │   │   ├── interventionSimulator.ts
    │   │   └── recommendationEngine.ts
    │   ├── data/
    │   │   ├── engineComponentMap.ts
    │   │   └── demoScenarios.ts
    │   └── styles/
    │       └── globals.css
    ├── tailwind.config.ts
    ├── vite.config.ts
    └── tsconfig.json
```

---

## PHASE 0 — Project Setup & Visual System

### Goals
- Initialize Vite + React + TypeScript project inside `d:\Prototype_54\twin-ui\`
- Install all dependencies
- Configure Tailwind with aerospace dark-theme tokens
- Create the static dashboard shell layout (header, left, center, right, bottom panels)
- Copy `Rotax_915.FBX` → `public/models/Rotax_915.FBX`

### Tasks
1. `npm create vite@latest twin-ui -- --template react-ts`
2. Install: `three`, `@react-three/fiber`, `@react-three/drei`, `zustand`, `recharts`, `tailwindcss`, `postcss`, `autoprefixer`
3. Configure `tailwind.config.ts` with custom aerospace palette:
   - bg: `#050507`, `#0a0a0f`, `#0d0d14`
   - borders: `#1a1a2e`, `#16213e`
   - accent-blue: `#00d4ff`, `#0066cc`
   - health-green: `#00ff88`
   - health-amber: `#ffaa00`
   - health-red: `#ff3333`
   - text-primary: `#e0e8f0`, text-dim: `#4a5568`
4. Create `DashboardLayout.tsx` with CSS Grid: `[left 240px] [center 1fr] [right 280px]` + `[bottom 200px]`
5. Create static `Header.tsx` with branding, status indicators

### Visual Design Targets
- Pure black backgrounds (#050507)
- Thin 1px technical borders in `#1a2040`
- Uppercase `letter-spacing: 0.15em` labels (monospace font — JetBrains Mono or Space Mono)
- Status dots (green/amber/red) in header
- Zero decorative gradients in panels (only purposeful data glows)

### Verification
- `npm run dev` serves a runnable dark dashboard shell
- Layout visible at all viewport sizes ≥ 1280px

---

## PHASE 1 — Rotax 915 FBX Loading & 3D Viewer

### Goals
- Load `Rotax_915.FBX` via Three.js `FBXLoader` inside React Three Fiber `<Canvas>`
- Inspect and log the object hierarchy in the browser console
- Set up OrbitControls (orbit, zoom, pan)
- Professional aerospace lighting
- Loading progress + error states

### Tasks

#### 1.1 — FBXLoader setup
```tsx
// EngineModel.tsx
import { useFBX } from '@react-three/drei'
const model = useFBX('/models/Rotax_915.FBX')
```
- Log `model.traverse(obj => console.log(obj.name, obj.type))` to map the real hierarchy
- Document all named meshes for use in Phase 2

#### 1.2 — Scene setup (`EngineScene.tsx`)
```tsx
<Canvas camera={{ fov: 35, position: [0, 1.5, 5] }} gl={{ antialias: true, toneMapping: ACESFilmicToneMapping }}>
  <ambientLight intensity={0.3} />
  <directionalLight position={[5, 8, 5]} intensity={1.2} castShadow />
  <pointLight position={[-3, 2, -3]} color="#0066cc" intensity={0.5} />
  <EngineModel />
  <OrbitControls enablePan={true} minDistance={1} maxDistance={12} />
  <Environment preset="night" />
</Canvas>
```

#### 1.3 — Loading state overlay
- Suspense fallback: animated spinner with "LOADING ENGINE MODEL" text
- Log load time to perf monitor

#### 1.4 — FBX hierarchy inspection
- After loading, enumerate all `Mesh` and `Group` objects
- Build `engineComponentMap.ts` from actual hierarchy (not assumptions)

#### 1.5 — Model centering & scaling
- Use `Box3.setFromObject()` → center + normalize scale

### Verification
- Engine renders in center viewport
- OrbitControls work
- Console shows real object names
- Loading spinner appears and disappears
- FPS > 55 on mid-range hardware

---

## PHASE 2 — Component Interaction & Health Visualization

### Goals
- Hover highlight on named meshes
- Click to select → show component name + health in right panel
- Three engine visualization modes: Normal / Health / Diagnostic
- Health color mapping on materials (green/amber/red glow)
- Fallback callout hotspots for non-separately-addressable components

### Tasks

#### 2.1 — Mode toggle (`EngineModeToggle.tsx`)
Three buttons stored in Zustand: `engineMode: 'normal' | 'health' | 'diagnostic'`

| Mode | Visual |
|---|---|
| Normal | Standard PBR materials, neutral lighting |
| Health | Component emissive color = health state color; outline effect on affected parts |
| Diagnostic | Reduced opacity on outer shell; wireframe overlay; diagnostic labels; affected component highlight |

#### 2.2 — Component interaction (`EngineModel.tsx` + `EngineHotspots.tsx`)
- `onPointerOver` / `onPointerOut` → cursor + outline
- `onClick` → set `selectedComponent` in Zustand
- Use `@react-three/drei`'s `<Outlines />` or manual `MeshBasicMaterial` swap for selection glow

#### 2.3 — Health color mapping
For each named mesh, map to a subsystem with health state:
```ts
// engineComponentMap.ts
export const COMPONENT_MAP: Record<string, ComponentDef> = {
  'Intercooler': { system: 'cooling', label: 'Intercooler / Cooling' },
  'Oil_tank':    { system: 'lubrication', label: 'Oil System' },
  'Tranny':      { system: 'transmission', label: 'Transmission' },
  'Overboost_valve': { system: 'turbo', label: 'Turbo/Boost Valve' },
  'ECU':         { system: 'controls', label: 'Engine Control Unit' },
  'Magnetovalve':{ system: 'controls', label: 'Magnetovalve' },
  'Ambient_sensor': { system: 'sensors', label: 'Ambient Sensor' },
  'Air_baffles': { system: 'cooling', label: 'Air Baffles' },
  'Main_engine': { system: 'engine', label: 'Main Engine Block' },
}
```

#### 2.4 — Hotspot overlays (HTML overlay via R3F `<Html>`)
For cylinders/pistons not separately addressable:
```tsx
<Html position={[x, y, z]}>
  <div className="hotspot">CYL 3 — CHT 191°C ⚠</div>
</Html>
```

#### 2.5 — Diagnostic mode
- `MeshPhongMaterial` with `transparent: true, opacity: 0.35` for outer shell
- Wireframe overlay for selected component
- Component labels with lines (R3F Html)

### Verification
- Clicking engine parts highlights them and updates right panel
- Mode toggle visually changes engine appearance
- Health colors appear in Health mode
- Hotspot overlays appear for non-selectable subsystems

---

## PHASE 3 — Local Deterministic Telemetry Simulator

### Goals
- 20–30 Hz in-memory simulation loop
- Telemetry values driven by UAV context (altitude, throttle, airspeed)
- Derived health + diagnostic values
- Live charts using Recharts (downsampled to 5 Hz for chart updates)
- Telemetry cards for all required signals

### Tasks

#### 3.1 — Telemetry simulator (`telemetrySimulator.ts`)
```ts
// Pure function — no side effects
export function computeEngineState(ctx: UAVContext, fault: FaultState, t: number): EngineState
```

**Core physics-inspired formulas (deterministic demo):**
```
rpm = 2300 + throttle_pct * 28 + noise(t)
power_kw = (rpm / 5800) * 141 * engine_load_pct
boost_bar = 1.2 + (altitude_ft / 30000) * -0.4 + throttle_pct * 0.008
cht_c[i] = 150 + engine_load_pct * 0.6 + (altitude_ft / 30000) * 15 + noise_i(t)
egt_c[i] = cht_c[i] * 1.3 + cylinder_offset[i]
oil_pressure_bar = 4.5 - (rpm / 5800) * 0.3 + oil_fault_factor
thermal_margin_c = 230 - max(cht_c)   // 230°C limit (illustrative)
overall_health_pct = f(subsystem_health_scores, fault_severity)
```

#### 3.2 — Simulation loop (in `App.tsx` or store)
```ts
// Run at 25 Hz using setInterval; write to a ref, not state
// Every 200ms: batch-commit to Zustand for React to read
```

#### 3.3 — Telemetry panel (`TelemetryPanel.tsx`)
Cards for:
- RPM, Power kW, Torque Nm, Fuel Flow lph
- Boost bar, Oil Pressure, Oil Temp
- Vibration RMS
- Battery V, Alternator V, Injection timing
- CHT 1–4 (mini bar charts), EGT 1–4

#### 3.4 — Trend charts (`TelemetryChart.tsx`)
- Recharts `<LineChart>` with 60-second rolling window
- Throttled to 5 Hz update rate for chart data
- Charts for: RPM, CHT avg, Oil Pressure, Health %

#### 3.5 — Overall + subsystem health
```
Cooling health   = f(max_cht, thermal_margin)
Lubrication health = f(oil_pressure, oil_temp)
Turbo health     = f(boost_bar, boost_trend)
Controls health  = f(ecm_flags, sensor_confidence)
Overall health   = weighted average of subsystems × fault severity multiplier
```

### Verification
- Telemetry values update live at ~5 Hz visible rate
- CHT/RPM values change when throttle slider moves
- Charts update without freezing UI
- Performance monitor shows tick < 2ms

---

## PHASE 4 — Fault Injection (Fault Lab)

### Goals
- 5 injectable fault scenarios
- Each fault changes multiple related telemetry signals
- Affected engine component highlights in 3D view
- Fault can be cleared

### Fault Definitions (`faultScenarios.ts`)

#### FAULT_COOLING_DEGRADATION
```
trigger: { coolingEfficiency: 0.5 }
effects:
  cht_all += 35°C (ramping over ~5s)
  thermal_margin -= 35
  overall_health -= 18%
  cooling_health -= 30%
  3D: Intercooler, Air_baffles → AMBER/RED glow
  recommendation: "Reduce altitude or throttle to lower CHT"
```

#### FAULT_INJECTOR_DEGRADATION
```
trigger: { injectorBias: [1.0, 0.75, 1.0, 0.85] }  // per-cylinder imbalance
effects:
  egt[1] += 45°C, egt[3] += 25°C  (cylinder imbalance)
  fuel_flow += 8%
  vibration_rms += 0.4
  overall_health -= 12%
  3D: Main_engine → AMBER glow
  recommendation: "Reduce engine load; schedule injector inspection"
```

#### FAULT_OIL_PRESSURE_DEGRADATION
```
trigger: { oilLeakFactor: 0.7 }
effects:
  oil_pressure_bar -= 1.8 (ramp)
  oil_temp_c += 12
  vibration_rms += 0.2
  overall_health -= 20%
  3D: Oil_tank → RED glow
  recommendation: "Immediate: reduce RPM; if < 2.5 bar, RTB"
```

#### FAULT_TURBO_DEGRADATION
```
trigger: { boostLossFactor: 0.6 }
effects:
  boost_bar -= 0.35
  power_kw *= 0.88
  throttle response sluggish (simulated)
  overall_health -= 10%
  3D: Overboost_valve → AMBER glow
  recommendation: "Reduce demand; power margin limited"
```

#### FAULT_SENSOR_DRIFT
```
trigger: { sensorChannel: 'CHT_3', driftRate: +2.5 }
effects:
  cht_c[2] drifts up at 2.5°C/s independently
  data_confidence_pct[CHT3] → 40%
  Mark CHT3 reading with ⚠ low-confidence flag
  overall_health NOT automatically decreased (sensor only)
  3D: Ambient_sensor → yellow sensor marker
  recommendation: "CHT3 sensor drift detected; cross-validate with adjacent channels"
```

### Fault Lab UI (`FaultLab.tsx`)
- Row of 5 fault buttons with icon + label
- Active fault shown with pulsing border
- Fault severity slider (mild / moderate / severe)
- CLEAR FAULT button
- Fault timeline (when injected, current duration)

### Verification
- Each fault triggers visible telemetry changes within 200ms
- Affected 3D component changes color/glow within 100ms
- Fault can be cleared and engine returns toward baseline
- Multiple faults can be stacked

---

## PHASE 5 — Predictive Layer (Health Trend, RUL, Confidence)

### Goals
- Health trend visualization (last 60s + projected 5 min)
- Degradation rate (% per hour equivalent)
- RUL proxy (lower/upper bound hours)
- Mission completion probability
- AI confidence display
- Failure risk card with urgency level

### Tasks

#### 5.1 — Derived metrics (`telemetrySimulator.ts` extension)
```ts
degradation_rate_pct_hr = (health_60s_ago - health_now) / (60/3600) * fault_amplifier
rul_lower_hr = (health_now - 50) / degradation_rate_pct_hr * 0.75  // conservative
rul_upper_hr = (health_now - 50) / degradation_rate_pct_hr * 1.35  // optimistic
mission_completion_pct = sigmoid(rul_lower_hr - mission_remaining_hr) * 100
fault_confidence_pct = fault_active ? 85 + severity * 10 : 15  // demo value
```

#### 5.2 — Prediction card (`DiagnosisCard.tsx`)
```
┌─ AI DIAGNOSIS ──────────────────────────┐
│ FAULT: Cooling Degradation              │
│ Confidence: 87% [SIMULATED]             │
│ Severity: MODERATE → CRITICAL (trend)   │
│                                         │
│ HEALTH: 64%  ████████░░░░░░░░           │
│ DEGRADATION: -3.1%/hr                   │
│ RUL PROXY: 4.2 – 7.8 hr [DEMO EST.]    │
│ MISSION PROB: 61%                       │
│                                         │
│ Residuals: CHT3 +15°C above expected    │
└─────────────────────────────────────────┘
```

#### 5.3 — Health trend chart
- Recharts area chart showing health % over time
- Projected trend line (dashed) extrapolated forward
- Threshold lines at 70% (warning) and 50% (critical)

### Verification
- With no fault: health ~95%, RUL shows "NOMINAL", degradation near 0
- With cooling fault: health drops, RUL appears, confidence increases
- Prediction card updates within 200ms of fault injection

---

## PHASE 6 — Prescriptive Health-Preservation (What-If)

### Goals
- "What-If" simulation panel (`WhatIfPanel.tsx`)
- 3 candidate actions per active fault
- Side-by-side comparison table for all actions
- Quantified benefit display
- Accept action → apply to simulation + show verification trend

### Tasks

#### 6.1 — Candidate action generation (`recommendationEngine.ts`)
```ts
// For each fault type, generate 3 candidates:
interface CandidateAction {
  id: string
  label: string           // "Reduce Throttle to 70%"
  altitudeDelta: number   // ft
  throttleDelta: number   // %
  predicted: SimulatedState
  benefit: string         // "CHT -17°C | Degrad -31% | RUL +0.9hr | Mission 71→94%"
  feasible: boolean
  rank: number
}
```

**Example candidates for FAULT_COOLING_DEGRADATION:**
```
A. Continue current profile
   → CHT 194°C, margin 36°C, health 64%, degr -3.1%/hr, mission 61%

B. Reduce throttle 20% (recommended ★)
   → CHT 177°C, margin 53°C, health 68%, degr -1.8%/hr, mission 79%

C. Descend to 19,000 ft
   → CHT 168°C, margin 62°C, health 71%, degr -1.2%/hr, mission 89%

D. Immediate RTB
   → CHT 155°C, margin 75°C, health 74%, degr -0.6%/hr, mission N/A
```

#### 6.2 — What-If panel layout (`WhatIfPanel.tsx`)
```
┌─ WHAT-IF HEALTH-PRESERVATION SIMULATION ─────────────────────────────┐
│ FAULT: Cooling Degradation   CURRENT ALT: 24,000 ft  CHT: 194°C      │
│                                                                        │
│ ┌── ACTION A ──────┐ ┌── ACTION B ★ ──┐ ┌── ACTION C ─────┐          │
│ │ Continue         │ │ Throttle -20%  │ │ Descend 19k ft │          │
│ │ CHT: 194°C       │ │ CHT: 177°C     │ │ CHT: 168°C     │          │
│ │ Margin: 36°C     │ │ Margin: 53°C   │ │ Margin: 62°C   │          │
│ │ Health: 64%      │ │ Health: 68%    │ │ Health: 71%    │          │
│ │ Degrad: -3.1%/hr │ │ Degrad: -1.8%  │ │ Degrad: -1.2%  │          │
│ │ RUL: 4.2h        │ │ RUL: 7.1h      │ │ RUL: 9.8h      │          │
│ │ Mission: 61%     │ │ Mission: 79%   │ │ Mission: 89%   │          │
│ │                  │ │ [ACCEPT ★]     │ │ [ACCEPT]       │          │
│ └──────────────────┘ └────────────────┘ └────────────────┘          │
│                                                                        │
│ [SIMULATED VALUES — DEMO MODEL — NOT VALIDATED ENGINEERING DATA]       │
└───────────────────────────────────────────────────────────────────────┘
```

#### 6.3 — Accept action flow
1. User clicks ACCEPT on a candidate
2. UAV context updates (altitude/throttle change animated in 2D view)
3. Telemetry simulator runs the accepted action's parameters
4. Health card shows "→ INTERVENTION APPLIED"
5. After 3s: show "Verification: CHT trending as predicted ↓" with mini sparkline

#### 6.4 — Comparison table (`ComparisonTable.tsx`)
Full tabular view of all candidates with delta columns highlighted green/red.

### Verification
- What-If panel appears when a fault is active
- All 3 actions show distinct predicted values
- Accepting an action changes engine simulation context
- Verification trend shows improvement direction

---

## PHASE 7 — 2D UAV Panel & Engine Coupling

### Goals
- Small 2D SVG/Canvas UAV visualization (left panel, secondary)
- Altitude, airspeed, heading, throttle display
- Manual controls: ALT +/-, THROTTLE +/-, LEFT, RIGHT
- Mission phase presets: Climb, Cruise, Loiter, Descend, RTB
- Changes to UAV controls update engine simulation context

### Tasks

#### 7.1 — Uav2DView.tsx
SVG-based top-down/side-view:
- Route line (dashed horizontal path)
- UAV icon (simple fixed-wing silhouette SVG)
- Altitude indicator (vertical bar, left)
- Heading arrow
- Mission phase label
- Animated "movement" (UAV icon translates slightly along route line based on speed)

#### 7.2 — UavControls.tsx
```
[▲ ALT+] [▼ ALT-]   [◀ LEFT] [▶ RIGHT]
[▲ THR+] [▼ THR-]
[CLIMB] [CRUISE] [LOITER] [DESCEND] [RTB]
```
All controls update `uavContext` in Zustand.

#### 7.3 — Engine coupling formulas (deterministic demo)
```ts
// altitude effect
ambient_temp_c = 15 - (altitude_ft / 1000) * 1.98  // ISA lapse rate
air_density_ratio = Math.exp(-altitude_ft / 27000)
boost_demand = throttle_pct * air_density_ratio

// throttle effect
engine_load_pct = throttle_pct * 0.85 + speed_load_factor
rpm = 2300 + engine_load_pct * 28

// RTB preset
rtbPreset = { altitude_ft: 5000, throttle_pct: 60, phase: 'RTB' }
```

### Verification
- Increasing altitude raises CHT and lowers boost (ISA-inspired, demo only)
- RTB preset visually moves UAV and changes engine context
- UAV panel never dominates; max 240px wide left strip

---

## PHASE 8 — Performance Polish, Demo Flow, Reset/Replay

### Goals
- Dev-only performance monitor (FPS, tick time, recommendation time, model load time)
- Demo reset button (engine back to healthy baseline)
- Replay/Demo mode: auto-runs the scripted demo flow
- Responsive layout (min 1280px primary; graceful degradation to 1024px)
- Error boundaries on 3D viewport
- Asset + license notice footer
- Engineering honesty banners

### Tasks

#### 8.1 — PerfMonitor.tsx (dev only)
```
FPS: 62  |  TICK: 0.8ms  |  REC: 12ms  |  LOAD: 2.1s
```
Shown as small overlay in corner; `import.meta.env.DEV` guard.

#### 8.2 — Demo replay (`demoScenarios.ts`)
```ts
// Scripted timeline:
// t=0s:   Engine NOMINAL, Cruise at 24,000ft
// t=10s:  Inject COOLING_DEGRADATION fault
// t=20s:  CHT peaks, health drops to ~64%
// t=25s:  Diagnosis card appears
// t=30s:  What-If panel opens automatically
// t=35s:  Recommend "Descend to 19,000 ft"
// t=40s:  Auto-accept action, UAV descends
// t=50s:  Health improves, verification confirms
// t=60s:  RESET → healthy baseline
```

#### 8.3 — Reset flow
One button: "RESET SIMULATION"
- Clears all faults
- Resets UAV context to default cruise
- Clears telemetry history
- Resets health to nominal
- Resets 3D engine materials

#### 8.4 — Engineering honesty
- Red [SIM] badge on all telemetry cards
- Footer: "Prototype · Simulated telemetry · Reference engine · Not validated engineering data"
- What-If panel watermark

#### 8.5 — Final visual polish
- Scanline CSS effect on panels (subtle)
- Pulsing dot animation for live sim indicator in header
- Smooth material transitions (lerp health colors, not snap)
- Glow effect on fault-affected components (CSS filter + R3F emissive)
- Cylinder CHT mini sparklines in 4-up grid

---

## Visual Design Specification

### Color Tokens
```css
--bg-void:     #050507;   /* canvas */
--bg-panel:    #090910;   /* panel background */
--bg-surface:  #0d0d18;   /* card surface */
--border-dim:  #141428;   /* thin panel borders */
--border-tech: #1a2040;   /* accent border */
--accent-blue: #00d4ff;   /* primary accent */
--accent-blue-dim: #0066cc;
--health-ok:   #00ff88;
--health-warn: #ffaa00;
--health-crit: #ff3344;
--text-pri:    #d0dcea;
--text-dim:    #3a4a5a;
--text-tech:   #7a9ab0;
--font-tech:   'JetBrains Mono', 'Space Mono', monospace;
--font-ui:     'Inter', sans-serif;
```

### Layout Grid
```
┌─────────────────────────────────────────────────────────┐
│ HEADER [full width]                                      │
├──────────┬──────────────────────────────┬───────────────┤
│ LEFT     │                              │ RIGHT         │
│ 240px    │   CENTER ENGINE VIEWPORT     │ 280px         │
│          │   (flex-grow: 1)             │               │
│ UAV 2D   │                              │ Health        │
│ +Controls│                              │ Diagnosis     │
│          │                              │ RUL           │
├──────────┴──────────────────────────────┴───────────────┤
│ BOTTOM [full width, ~200px]                              │
│ Telemetry charts │ Fault Lab │ What-If Panel            │
└─────────────────────────────────────────────────────────┘
```

---

## Key Engineering Honesty Rules (Enforced in Code)

1. All telemetry values: suffix `[SIM]` in UI labels
2. All predictions: "(Simulated — demo model)"
3. What-If results: "Illustrative demo outputs only"
4. RUL estimates: "Not a validated RUL model"
5. No Rotax-proprietary simulation claimed
6. No DRDO validation claimed
7. No ML accuracy claimed

---

## Dependency Installation Command

```bash
cd d:\Prototype_54\twin-ui
npm create vite@latest . -- --template react-ts --yes
npm install three @react-three/fiber @react-three/drei zustand recharts
npm install -D tailwindcss postcss autoprefixer @types/three
npx tailwindcss init -p
```

---

## Open Questions / Decisions

> [!IMPORTANT]
> **FBX Hierarchy Unknown**: The actual named meshes in `Rotax_915.FBX` must be verified in Phase 1 by logging the traversal output. The component map in Phase 2 will be built from real mesh names, not assumptions. If cylinders/pistons are not individually addressable, hotspot HTML overlays will be used.

> [!IMPORTANT]
> **FBX vs GLB**: The prototype will use `FBXLoader` directly (Phase 1). If the model loads slowly (>3s) or has material issues, a one-time offline conversion to GLB will be done using `npx gltf-pipeline` or equivalent — this does NOT require Blender.

> [!NOTE]
> **Tailwind vs pure CSS**: Tailwind v3 is specified for rapid dark-theme iteration. If the user prefers pure CSS/CSS-modules, Phase 0 can be switched. Decision needed before Phase 0 begins.

> [!NOTE]
> **Chart library**: Recharts is the default. ECharts is an alternative with better performance for high-frequency data. Current plan uses Recharts with 5 Hz throttling, which should be sufficient.

---

## Verification Plan

### Per-Phase Runnable Check
Each phase ends with `npm run dev` showing a working application — no broken states between phases.

### Phase-end acceptance criteria
| Phase | Pass Condition |
|---|---|
| 0 | Dark layout shell renders; no errors |
| 1 | Rotax 915 FBX loads and is interactive in viewport |
| 2 | Click engine parts → right panel updates; mode toggle works |
| 3 | Telemetry changes live with throttle/altitude slider |
| 4 | Inject fault → 3D + telemetry + health all change |
| 5 | Health trend + RUL + confidence cards show up |
| 6 | What-If shows 3 actions; accept changes sim context |
| 7 | UAV controls change altitude/throttle → engine values change |
| 8 | Demo replay runs unattended; reset works |

---

*Plan written against spec docs: 01–12, reference screenshot (TF-9 Turbojet Digital Twin), SIH2026 PS26054. Implementation is frontend-only prototype using simulated/deterministic telemetry.*
