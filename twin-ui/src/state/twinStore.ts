import { create } from 'zustand'
import { subscribeWithSelector } from 'zustand/middleware'

// ── Types ──────────────────────────────────────────────────────────────────

export type EngineMode = 'normal' | 'health' | 'diagnostic'
export type EngineViewMode = 'external' | 'exploded' | 'section'
export type WorldCameraMode = 'engine_view' | 'uav_follow' | 'uav_free' | 'combined_mission'
export type FlightPhase = 'climb' | 'cruise' | 'loiter' | 'descend' | 'rtb' | 'ground'
export type UavMode = 'manual' | 'auto'
export type FaultType =
  | 'none'
  | 'cooling_degradation'
  | 'injector_degradation'
  | 'oil_pressure_degradation'
  | 'turbo_degradation'
  | 'sensor_drift'

export type HealthLevel = 'ok' | 'warn' | 'crit'
export type FaultSeverity = 'mild' | 'moderate' | 'severe'
export type AlertLevel = 'info' | 'warn' | 'crit'

// ── Flight Controls (commanded inputs — separate from actual UAV state) ────
export interface FlightControls {
  throttle_cmd: number   // 0–100 commanded throttle (user input)
  pitch_cmd: number      // -1 to 1
  roll_cmd: number       // -1 to 1
  yaw_cmd: number        // -1 to 1
}

// ── UAV Context (actual aircraft state — derived from commands + physics) ──
export interface UAVContext {
  altitude_ft: number        // 1000–30000
  throttle_pct: number       // 0–100 commanded (for engine sim input)
  airspeed_kt: number        // actual, may bleed if thrust insufficient
  heading_deg: number        // 0–359
  phase: FlightPhase
}

// ── Alert ──────────────────────────────────────────────────────────────────
export interface Alert {
  id: string
  level: AlertLevel
  title: string
  detail: string
  timestamp: number   // sim tick when fired
}

// ── Engine Telemetry State ────────────────────────────────────────────────
export interface EngineTelemetry {
  // Raw engine
  rpm: number
  power_kw: number
  torque_nm: number
  fuel_flow_lph: number
  boost_bar: number
  // Available thrust (fault-reduced)
  available_thrust_pct: number
  available_power_kw: number
  // Cylinder data
  cht_c: [number, number, number, number]
  egt_c: [number, number, number, number]
  // Oil system
  oil_pressure_bar: number
  oil_temp_c: number
  // Vibration
  vibration_rms: number
  vibration_x: number
  vibration_y: number
  vibration_z: number
  // Electrical
  battery_v: number
  alternator_v: number
  injection_timing_deg: number
  // Ambient
  ambient_temp_c: number
  engine_load_pct: number
  // Derived health
  overall_health_pct: number
  thermal_margin_c: number
  degradation_rate_pct_hr: number
  rul_lower_hr: number
  rul_upper_hr: number
  fault_type: FaultType
  fault_confidence_pct: number
  mission_completion_pct: number
  data_confidence_pct: number
  // Subsystem health
  cooling_health_pct: number
  lubrication_health_pct: number
  turbo_health_pct: number
  controls_health_pct: number
  sensors_health_pct: number
  // Sensor confidence per channel
  cht_confidence: [number, number, number, number]
  // Residuals (observed - expected)
  cht_residual: [number, number, number, number]
  // Recommendation text
  recommendation: string
}

// ── Fault State ───────────────────────────────────────────────────────────
export interface FaultState {
  type: FaultType
  severity: FaultSeverity
  active: boolean
  injected_at: number        // simulation tick when injected
  duration_s: number         // seconds since injection
}

// ── What-If Candidate Action ──────────────────────────────────────────────
export interface CandidateAction {
  id: string
  label: string
  description: string
  altitude_delta_ft: number
  throttle_delta_pct: number
  predicted_cht_max: number
  predicted_thermal_margin: number
  predicted_health_pct: number
  predicted_degradation_rate: number
  predicted_rul_lower: number
  predicted_mission_pct: number
  health_delta: number
  degradation_delta_pct: number
  feasible: boolean
  recommended: boolean
  rank: number
}

// ── Intervention State ────────────────────────────────────────────────────
export interface InterventionState {
  accepted: boolean
  accepted_action_id: string | null
  accepted_at: number | null
  verified: boolean
  verification_note: string
}

// ── Telemetry History (for charts) ───────────────────────────────────────
export interface TelemetryPoint {
  t: number          // seconds since start
  rpm: number
  cht_avg: number
  oil_pressure: number
  health: number
  boost: number
}

// ── Full Store ────────────────────────────────────────────────────────────
export interface TwinStore {
  // Engine 3D state
  engineMode: EngineMode
  engineViewMode: EngineViewMode
  worldCameraMode: WorldCameraMode
  selectedComponent: string | null
  hoveredComponent: string | null

  // UAV control mode
  uavMode: UavMode
  flightControls: FlightControls

  // UAV context (actual state)
  uav: UAVContext

  // Telemetry (updated at ~5Hz for React, 25Hz internal)
  telemetry: EngineTelemetry

  // Fault
  fault: FaultState

  // Alerts
  alerts: Alert[]

  // What-If panel
  whatIfOpen: boolean
  candidates: CandidateAction[]
  intervention: InterventionState

  // Telemetry history (rolling 120s)
  history: TelemetryPoint[]

  // Simulation
  simRunning: boolean
  simTick: number              // internal tick counter
  simStartTime: number         // Date.now() when sim started

  // Demo/replay
  demoMode: boolean
  demoStep: number

  // Performance monitor
  perfFps: number
  perfTickMs: number
  perfRecMs: number
  perfLoadMs: number

  // Actions
  setEngineMode: (mode: EngineMode) => void
  setEngineViewMode: (mode: EngineViewMode) => void
  setWorldCameraMode: (mode: WorldCameraMode) => void
  setSelectedComponent: (id: string | null) => void
  setHoveredComponent: (name: string | null) => void
  setUavMode: (mode: UavMode) => void
  setFlightControls: (partial: Partial<FlightControls>) => void
  setUAV: (partial: Partial<UAVContext>) => void
  updateUavState: (partial: Partial<UAVContext>) => void
  setUAVPhasePreset: (phase: FlightPhase) => void
  injectFault: (type: FaultType, severity: FaultSeverity) => void
  clearFault: () => void
  setWhatIfOpen: (open: boolean) => void
  acceptAction: (actionId: string) => void
  pushHistory: (point: TelemetryPoint) => void
  updateTelemetry: (t: EngineTelemetry) => void
  updateCandidates: (c: CandidateAction[]) => void
  updatePerf: (fps: number, tickMs: number, recMs: number) => void
  setSimRunning: (running: boolean) => void
  resetSimulation: () => void
  setDemoMode: (on: boolean) => void
  setDemoStep: (step: number) => void
  setPerfLoadMs: (ms: number) => void
  addAlert: (alert: Alert) => void
  clearAlerts: () => void
}

// ── Default Flight Controls ───────────────────────────────────────────────
const DEFAULT_FLIGHT_CONTROLS: FlightControls = {
  throttle_cmd: 70,
  pitch_cmd: 0,
  roll_cmd: 0,
  yaw_cmd: 0,
}

// ── Default UAV Context ───────────────────────────────────────────────────
const DEFAULT_UAV: UAVContext = {
  altitude_ft: 18000,
  throttle_pct: 70,
  airspeed_kt: 85,
  heading_deg: 45,
  phase: 'cruise',
}

// ── Default Fault ─────────────────────────────────────────────────────────
const DEFAULT_FAULT: FaultState = {
  type: 'none',
  severity: 'mild',
  active: false,
  injected_at: 0,
  duration_s: 0,
}

// ── Default Telemetry (placeholder — overwritten by simulator instantly) ──
const DEFAULT_TELEMETRY: EngineTelemetry = {
  rpm: 4200,
  power_kw: 90,
  torque_nm: 205,
  fuel_flow_lph: 28,
  boost_bar: 1.6,
  available_thrust_pct: 100,
  available_power_kw: 90,
  cht_c: [168, 171, 170, 166],
  egt_c: [720, 735, 728, 718],
  oil_pressure_bar: 4.2,
  oil_temp_c: 105,
  vibration_rms: 0.18,
  vibration_x: 0.12,
  vibration_y: 0.15,
  vibration_z: 0.09,
  battery_v: 13.8,
  alternator_v: 14.1,
  injection_timing_deg: 28,
  ambient_temp_c: -5,
  engine_load_pct: 70,
  overall_health_pct: 96,
  thermal_margin_c: 62,
  degradation_rate_pct_hr: 0.12,
  rul_lower_hr: 280,
  rul_upper_hr: 420,
  fault_type: 'none',
  fault_confidence_pct: 8,
  mission_completion_pct: 97,
  data_confidence_pct: 98,
  cooling_health_pct: 97,
  lubrication_health_pct: 96,
  turbo_health_pct: 95,
  controls_health_pct: 99,
  sensors_health_pct: 99,
  cht_confidence: [99, 99, 99, 99],
  cht_residual: [1, -1, 2, 0],
  recommendation: 'Engine nominal. Continue mission profile.',
}

const DEFAULT_INTERVENTION: InterventionState = {
  accepted: false,
  accepted_action_id: null,
  accepted_at: null,
  verified: false,
  verification_note: '',
}

// ── Phase presets ─────────────────────────────────────────────────────────
const PHASE_PRESETS: Record<FlightPhase, Partial<UAVContext>> = {
  climb:   { altitude_ft: 24000, throttle_pct: 90, airspeed_kt: 90, phase: 'climb' },
  cruise:  { altitude_ft: 18000, throttle_pct: 70, airspeed_kt: 85, phase: 'cruise' },
  loiter:  { altitude_ft: 15000, throttle_pct: 50, airspeed_kt: 65, phase: 'loiter' },
  descend: { altitude_ft: 8000,  throttle_pct: 35, airspeed_kt: 80, phase: 'descend' },
  rtb:     { altitude_ft: 5000,  throttle_pct: 55, airspeed_kt: 95, phase: 'rtb' },
  ground:  { throttle_pct: 0, phase: 'ground' }, // smoothly descends in useTelemetryLoop
}

// ── Store ─────────────────────────────────────────────────────────────────
export const useTwinStore = create<TwinStore>()(
  subscribeWithSelector((set, get) => ({
    // Initial State
    engineMode: 'normal',
    engineViewMode: 'external',
    worldCameraMode: 'engine_view',
    selectedComponent: null,
    hoveredComponent: null,
    uavMode: 'auto',
    flightControls: { ...DEFAULT_FLIGHT_CONTROLS },
    uav: { ...DEFAULT_UAV },
    telemetry: { ...DEFAULT_TELEMETRY },
    fault: { ...DEFAULT_FAULT },
    alerts: [],
    whatIfOpen: false,
    candidates: [],
    intervention: { ...DEFAULT_INTERVENTION },
    history: [],
    simRunning: false,
    simTick: 0,
    simStartTime: Date.now(),
    demoMode: false,
    demoStep: 0,
    perfFps: 0,
    perfTickMs: 0,
    perfRecMs: 0,
    perfLoadMs: 0,

    // Actions
    setEngineMode: (mode) => set({ engineMode: mode }),
    setEngineViewMode: (mode) => set({ engineViewMode: mode }),
    setWorldCameraMode: (mode) => set({ worldCameraMode: mode }),
    setSelectedComponent: (id) => set({ selectedComponent: id }),
    setHoveredComponent: (name) => set({ hoveredComponent: name }),
    setUavMode: (mode) => set({ uavMode: mode }),
    setFlightControls: (partial) => set((s) => ({
      flightControls: { ...s.flightControls, ...partial },
    })),

    setUAV: (partial) => set((s) => ({
      uav: { ...s.uav, ...partial },
    })),

    // Alias used by UavRemoteControl
    updateUavState: (partial) => set((s) => ({
      uav: { ...s.uav, ...partial },
    })),

    setUAVPhasePreset: (phase) => set((s) => ({
      uav: { ...s.uav, ...PHASE_PRESETS[phase] },
      flightControls: { ...s.flightControls, throttle_cmd: PHASE_PRESETS[phase].throttle_pct ?? s.flightControls.throttle_cmd },
    })),

    injectFault: (type, severity) => set((s) => ({
      fault: {
        type,
        severity,
        active: true,
        injected_at: s.simTick,
        duration_s: 0,
      },
      whatIfOpen: false,
      intervention: { ...DEFAULT_INTERVENTION },
    })),

    clearFault: () => set({
      fault: { ...DEFAULT_FAULT },
      whatIfOpen: false,
      candidates: [],
      intervention: { ...DEFAULT_INTERVENTION },
    }),

    setWhatIfOpen: (open) => set({ whatIfOpen: open }),

    acceptAction: (actionId) => {
      const candidates = get().candidates
      const action = candidates.find((c) => c.id === actionId)
      if (!action) return
      set((s) => ({
        intervention: {
          accepted: true,
          accepted_action_id: actionId,
          accepted_at: s.simTick,
          verified: false,
          verification_note: 'Applying intervention…',
        },
        // Apply UAV context changes from accepted action
        uav: {
          ...s.uav,
          altitude_ft: Math.max(1000, s.uav.altitude_ft + action.altitude_delta_ft),
          throttle_pct: Math.max(20, Math.min(100, s.uav.throttle_pct + action.throttle_delta_pct)),
        },
        flightControls: {
          ...s.flightControls,
          throttle_cmd: Math.max(20, Math.min(100, s.flightControls.throttle_cmd + action.throttle_delta_pct)),
        },
        whatIfOpen: false,
      }))
    },

    pushHistory: (point) => set((s) => {
      const next = [...s.history, point]
      return { history: next.length > 240 ? next.slice(-240) : next }
    }),

    updateTelemetry: (t) => set({ telemetry: t }),

    updateCandidates: (c) => set({ candidates: c }),

    updatePerf: (fps, tickMs, recMs) =>
      set({ perfFps: fps, perfTickMs: tickMs, perfRecMs: recMs }),

    setSimRunning: (running) => set({ simRunning: running }),

    addAlert: (alert) => set((s) => {
      // Deduplicate: don't add if same id already exists
      if (s.alerts.find(a => a.id === alert.id)) return s
      const next = [alert, ...s.alerts].slice(0, 50) // keep last 50
      return { alerts: next }
    }),

    clearAlerts: () => set({ alerts: [] }),

    resetSimulation: () => set({
      uav: { ...DEFAULT_UAV },
      flightControls: { ...DEFAULT_FLIGHT_CONTROLS },
      telemetry: { ...DEFAULT_TELEMETRY },
      fault: { ...DEFAULT_FAULT },
      alerts: [],
      whatIfOpen: false,
      candidates: [],
      intervention: { ...DEFAULT_INTERVENTION },
      history: [],
      simTick: 0,
      simStartTime: Date.now(),
      selectedComponent: null,
      demoMode: false,
      demoStep: 0,
      uavMode: 'auto',
    }),

    setDemoMode: (on) => set({ demoMode: on }),
    setDemoStep: (step) => set({ demoStep: step }),
    setPerfLoadMs: (ms) => set({ perfLoadMs: ms }),
  }))
)

// ── Selectors (memoized access patterns) ──────────────────────────────────
export const selectHealthLevel = (pct: number): HealthLevel =>
  pct >= 80 ? 'ok' : pct >= 50 ? 'warn' : 'crit'

export const selectHealthColor = (pct: number): string =>
  pct >= 80 ? 'var(--color-ok)' : pct >= 50 ? 'var(--color-warn)' : 'var(--color-crit)'

export const selectHealthClass = (pct: number): string =>
  pct >= 80 ? 'health-ok' : pct >= 50 ? 'health-warn' : 'health-crit'
