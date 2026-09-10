import type { FaultType, FaultSeverity } from '../state/twinStore'

export interface FaultDefinition {
  type: FaultType
  label: string
  icon: string
  description: string
  getSeverityMultiplier: (severity: FaultSeverity) => number
}

export const FAULT_SCENARIOS: FaultDefinition[] = [
  {
    type: 'cooling_degradation',
    label: 'Cooling',
    icon: '❄️',
    description: 'Simulates air baffle blockages or intercooler degradation. Causes CHT to rise and thermal margin to drop.',
    getSeverityMultiplier: (s) => (s === 'mild' ? 0.5 : s === 'moderate' ? 1.0 : 1.5),
  },
  {
    type: 'injector_degradation',
    label: 'Injector',
    icon: '⛽',
    description: 'Simulates cylinder imbalance or clogged injectors. Increases vibration, drops controls health.',
    getSeverityMultiplier: (s) => (s === 'mild' ? 0.5 : s === 'moderate' ? 1.0 : 1.5),
  },
  {
    type: 'oil_pressure_degradation',
    label: 'Oil Press.',
    icon: '🛢️',
    description: 'Simulates oil leak or pump failure. Drops oil pressure rapidly and increases vibration.',
    getSeverityMultiplier: (s) => (s === 'mild' ? 0.5 : s === 'moderate' ? 1.0 : 1.5),
  },
  {
    type: 'turbo_degradation',
    label: 'Turbo',
    icon: '🌪️',
    description: 'Simulates wastegate or overboost valve issues. Loses boost pressure and power.',
    getSeverityMultiplier: (s) => (s === 'mild' ? 0.5 : s === 'moderate' ? 1.0 : 1.5),
  },
  {
    type: 'sensor_drift',
    label: 'Sensor',
    icon: '🌡️',
    description: 'Simulates CHT3 sensor thermal drift over time, dropping data confidence.',
    getSeverityMultiplier: (s) => (s === 'mild' ? 0.5 : s === 'moderate' ? 1.0 : 1.5),
  },
]
