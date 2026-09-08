// Engine Component Map — Rotax 915 iS
// 
// Initial mapping based on spec doc 03_ENGINE_ASSET_AND_COMPONENTS.md.
// Real FBX mesh names are logged to browser console on first load.
// Update this map once actual names are confirmed from the hierarchy log.

export type EngineSystem =
  | 'engine'
  | 'cooling'
  | 'lubrication'
  | 'turbo'
  | 'controls'
  | 'sensors'
  | 'transmission'

export interface ComponentDef {
  system: EngineSystem
  label: string
  description: string
  faultSystems: string[]   // which fault scenarios affect this component
}

// Keyed by the exact FBX mesh/object name (case-sensitive)
// Update keys after reading the browser console hierarchy log
export const COMPONENT_MAP: Record<string, ComponentDef> = {
  // ── From spec doc 03 ───────────────────────────────────────────────────
  'Main_engine': {
    system: 'engine',
    label: 'Main Engine Block',
    description: 'Rotax 915 iS 4-cylinder boxer, turbocharged, fuel-injected',
    faultSystems: ['injector_degradation'],
  },
  'Intercooler': {
    system: 'cooling',
    label: 'Intercooler',
    description: 'Charge-air cooling system for turbocharged intake',
    faultSystems: ['cooling_degradation'],
  },
  'Oil_tank': {
    system: 'lubrication',
    label: 'Oil Tank / Reservoir',
    description: 'Engine lubrication oil reservoir',
    faultSystems: ['oil_pressure_degradation'],
  },
  'Tranny': {
    system: 'transmission',
    label: 'Reduction Gearbox',
    description: 'Propeller reduction gearbox',
    faultSystems: [],
  },
  'Overboost_valve': {
    system: 'turbo',
    label: 'Turbo Overboost Valve',
    description: 'Wastegate / overboost protection valve for turbocharger',
    faultSystems: ['turbo_degradation'],
  },
  'Magnetovalve': {
    system: 'controls',
    label: 'Magnetovalve',
    description: 'Electronically-controlled fuel/air valve',
    faultSystems: ['injector_degradation'],
  },
  'ECU': {
    system: 'controls',
    label: 'Engine Control Unit',
    description: 'Dual-channel FADEC / engine management system',
    faultSystems: [],
  },
  'Ambient_sensor': {
    system: 'sensors',
    label: 'Ambient Pressure/Temp Sensor',
    description: 'Measures ambient air pressure and temperature for density altitude correction',
    faultSystems: ['sensor_drift'],
  },
  'Air_baffles': {
    system: 'cooling',
    label: 'Air Baffles',
    description: 'Cylinder head cooling air baffles / shrouding',
    faultSystems: ['cooling_degradation'],
  },
}

// ── Hotspot positions for components not separately selectable in FBX ─────
// These are 3D world-space positions relative to centered model
// Adjust once model is loaded and dimensions are known
export interface HotspotDef {
  id: string
  label: string
  position: [number, number, number]
  system: EngineSystem
  alwaysShow: boolean
}

export const HOTSPOTS: HotspotDef[] = [
  {
    id: 'cyl1',
    label: 'CYL 1 · CHT',
    position: [-0.45, 0.15, 0.3],
    system: 'engine',
    alwaysShow: false,
  },
  {
    id: 'cyl2',
    label: 'CYL 2 · CHT',
    position: [-0.45, -0.15, 0.3],
    system: 'engine',
    alwaysShow: false,
  },
  {
    id: 'cyl3',
    label: 'CYL 3 · CHT',
    position: [0.45, 0.15, 0.3],
    system: 'engine',
    alwaysShow: false,
  },
  {
    id: 'cyl4',
    label: 'CYL 4 · CHT',
    position: [0.45, -0.15, 0.3],
    system: 'engine',
    alwaysShow: false,
  },
]

// ── Fault → affected component names ─────────────────────────────────────
export const FAULT_COMPONENT_MAP: Record<string, string[]> = {
  cooling_degradation:      ['Intercooler', 'Air_baffles'],
  injector_degradation:     ['Main_engine', 'Magnetovalve'],
  oil_pressure_degradation: ['Oil_tank'],
  turbo_degradation:        ['Overboost_valve'],
  sensor_drift:             ['Ambient_sensor'],
}
