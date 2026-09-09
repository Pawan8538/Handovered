import type { UAVContext, FaultState, EngineTelemetry } from '../state/twinStore'

// A small utility for generating deterministic noise based on time
function noise(t: number, frequency: number, amplitude: number, phase: number = 0): number {
  return Math.sin(t * frequency + phase) * amplitude + Math.sin(t * frequency * 2.3 + phase) * (amplitude * 0.5)
}

export function computeEngineState(
  ctx: UAVContext,
  fault: FaultState,
  prevState: EngineTelemetry,
  t: number
): EngineTelemetry {
  
  // Base UAV context effects
  const altitude_ft = ctx.altitude_ft
  const throttle_pct = ctx.throttle_pct
  
  // Fault modifiers
  // We will build faultScenarios.ts later, but for now we apply defaults
  let coolingEfficiency = 1.0
  let injectorBias = [1.0, 1.0, 1.0, 1.0]
  let oilLeakFactor = 1.0
  let boostLossFactor = 1.0
  let sensorDrift = 0
  
  // Phase 4 faults preview
  if (fault.active) {
    const severityMult = fault.severity === 'mild' ? 0.5 : fault.severity === 'moderate' ? 1.0 : 1.5
    switch (fault.type) {
      case 'cooling_degradation':
        coolingEfficiency = Math.max(0.2, 1.0 - (0.4 * severityMult))
        break
      case 'injector_degradation':
        injectorBias = [1.0, 1.0 - (0.2 * severityMult), 1.0, 1.0 - (0.1 * severityMult)]
        break
      case 'oil_pressure_degradation':
        oilLeakFactor = Math.max(0.1, 1.0 - (0.3 * severityMult))
        break
      case 'turbo_degradation':
        boostLossFactor = Math.max(0.3, 1.0 - (0.4 * severityMult))
        break
      case 'sensor_drift':
        sensorDrift = (fault.duration_s * 1.5 * severityMult) // drift increases over time
        break
    }
  }

  // 1. Core Physics
  const ambient_temp_c = 15 - (altitude_ft / 1000) * 1.98
  const air_density_ratio = Math.exp(-altitude_ft / 27000)
  
  // Speed load factor from airspeed
  const speed_load_factor = (ctx.airspeed_kt / 150) * 0.15 
  const engine_load_pct = Math.min(100, Math.max(0, throttle_pct * 0.85 + speed_load_factor * 100))

  // RPM
  const base_rpm = 2300 + engine_load_pct * 28
  const rpm = Math.max(0, base_rpm + noise(t, 2, 15))

  // Boost
  const boost_demand = (throttle_pct / 100) * air_density_ratio * 1.8
  const boost_bar = 1.0 + (boost_demand * boostLossFactor) + noise(t, 5, 0.02)

  // Power
  const power_kw = (rpm / 5800) * 141 * (engine_load_pct / 100) * boostLossFactor

  // Torque
  const torque_nm = power_kw > 0 ? (power_kw * 9549) / rpm : 0

  // Fuel Flow
  const fuel_flow_lph = (power_kw * 0.28) * ((injectorBias[0] + injectorBias[1] + injectorBias[2] + injectorBias[3])/4) + noise(t, 1.5, 0.5)

  // 2. Temperatures (CHT and EGT)
  const cht_c: [number, number, number, number] = [0, 0, 0, 0]
  const egt_c: [number, number, number, number] = [0, 0, 0, 0]
  const cht_residual: [number, number, number, number] = [0, 0, 0, 0]
  const cylinderOffsets = [0, 2, -1, 3]

  for (let i = 0; i < 4; i++) {
    // Expected target based on load and ambient
    const target_cht = 130 + (engine_load_pct * 0.6) + ambient_temp_c * 0.2 + cylinderOffsets[i]
    
    // Applying cooling efficiency (lower efficiency means higher temp target)
    let actual_target_cht = target_cht
    if (coolingEfficiency < 1.0) {
      actual_target_cht += (1.0 - coolingEfficiency) * 80
    }
    
    // Injector bias affects temp
    if (injectorBias[i] < 1.0) {
      actual_target_cht += (1.0 - injectorBias[i]) * 40
    }

    // Sensor drift for CHT_3 (index 2)
    if (fault.active && fault.type === 'sensor_drift' && i === 2) {
        actual_target_cht += sensorDrift
    }

    // Smooth approach to target temp (thermal inertia)
    const current_cht = prevState.cht_c[i]
    cht_c[i] = current_cht + (actual_target_cht - current_cht) * 0.05 + noise(t, 3 + i, 0.5, i)

    // Expected vs actual for residuals
    const expected_cht = target_cht
    cht_residual[i] = cht_c[i] - expected_cht

    // EGT is roughly related to CHT and load
    egt_c[i] = cht_c[i] * 3.5 + engine_load_pct * 1.2 + noise(t, 4 + i, 2)
  }

  // 3. Oil System
  const oil_temp_target = 85 + engine_load_pct * 0.25 + (1.0 - coolingEfficiency) * 30
  const oil_temp_c = prevState.oil_temp_c + (oil_temp_target - prevState.oil_temp_c) * 0.02 + noise(t, 1, 0.2)
  
  const base_oil_pressure = 4.5 - (rpm / 5800) * 0.3
  const oil_pressure_bar = Math.max(0.5, (base_oil_pressure * oilLeakFactor) + noise(t, 8, 0.05))

  // 4. Vibration
  let base_vib = 0.15 + (rpm / 5800) * 0.2
  if (injectorBias.some(b => b < 1.0)) base_vib += 0.3 // Imbalance causes vibration
  if (oilLeakFactor < 0.5) base_vib += 0.2
  
  const vibration_x = base_vib * 0.8 + noise(t, 20, 0.05)
  const vibration_y = base_vib * 1.1 + noise(t, 25, 0.08)
  const vibration_z = base_vib * 0.9 + noise(t, 22, 0.06)
  const vibration_rms = Math.sqrt(vibration_x**2 + vibration_y**2 + vibration_z**2) / Math.sqrt(3)

  // 5. Electrical
  const alternator_v = rpm > 1500 ? 14.2 + noise(t, 2, 0.02) : 12.5 - noise(t, 1, 0.1)
  const battery_v = 13.8

  // 6. Health & Diagnostics
  const max_cht = Math.max(...cht_c)
  const thermal_margin_c = 230 - max_cht
  
  // Subsystem health (0-100)
  const cooling_health_pct = Math.max(0, Math.min(100, 100 - (1.0 - coolingEfficiency) * 100 - (max_cht > 200 ? (max_cht - 200)*2 : 0)))
  const lubrication_health_pct = Math.max(0, Math.min(100, (oil_pressure_bar / 4.5) * 100 - (oil_temp_c > 120 ? (oil_temp_c - 120) * 2 : 0)))
  const turbo_health_pct = Math.max(0, Math.min(100, boostLossFactor * 100))
  let controls_health_pct = 100
  if (injectorBias.some(b => b < 1.0)) controls_health_pct -= 25
  const sensors_health_pct = fault.active && fault.type === 'sensor_drift' ? 70 : 100

  // Sensor confidences
  const cht_confidence: [number, number, number, number] = [100, 100, 100, 100]
  if (fault.active && fault.type === 'sensor_drift') {
     cht_confidence[2] = Math.max(10, 100 - (fault.duration_s * 2)) // degrading confidence on CHT 3
  }
  const data_confidence_pct = Math.min(...cht_confidence) // simplified overall confidence

  const overall_health_pct = (cooling_health_pct + lubrication_health_pct + turbo_health_pct + controls_health_pct + sensors_health_pct) / 5

  // Rate of degradation (simplified for now)
  const degradation_rate_pct_hr = fault.active ? ((100 - overall_health_pct) / 10) * (fault.severity === 'severe' ? 2 : 1) : 0.05
  
  const rul_lower_hr = (overall_health_pct > 50 && degradation_rate_pct_hr > 0) ? ((overall_health_pct - 50) / degradation_rate_pct_hr) * 0.8 : 999
  const rul_upper_hr = (overall_health_pct > 50 && degradation_rate_pct_hr > 0) ? ((overall_health_pct - 50) / degradation_rate_pct_hr) * 1.2 : 999
  
  const mission_remaining_hr = 2.5
  let mission_completion_pct = 100
  if (rul_lower_hr < mission_remaining_hr) {
     mission_completion_pct = Math.max(0, Math.min(100, (rul_lower_hr / mission_remaining_hr) * 100))
  }
  
  const fault_confidence_pct = fault.active ? Math.min(99, 85 + (fault.duration_s > 10 ? 10 : fault.duration_s)) : 10

  let recommendation = 'Engine nominal. Continue mission profile.'
  if (fault.active) {
     if (fault.type === 'cooling_degradation') recommendation = 'Reduce altitude or throttle to lower CHT.'
     if (fault.type === 'oil_pressure_degradation') recommendation = 'Immediate: reduce RPM; if < 2.5 bar, RTB.'
     if (fault.type === 'injector_degradation') recommendation = 'Reduce engine load; schedule injector inspection.'
     if (fault.type === 'turbo_degradation') recommendation = 'Reduce demand; power margin limited.'
     if (fault.type === 'sensor_drift') recommendation = 'CHT3 sensor drift detected; cross-validate with adjacent channels.'
  }

  return {
    rpm, power_kw, torque_nm, fuel_flow_lph, boost_bar,
    cht_c, egt_c,
    oil_pressure_bar, oil_temp_c,
    vibration_rms, vibration_x, vibration_y, vibration_z,
    battery_v, alternator_v, injection_timing_deg: 28,
    ambient_temp_c, engine_load_pct,
    overall_health_pct, thermal_margin_c,
    degradation_rate_pct_hr, rul_lower_hr, rul_upper_hr,
    fault_type: fault.active ? fault.type : 'none',
    fault_confidence_pct,
    mission_completion_pct, data_confidence_pct,
    cooling_health_pct, lubrication_health_pct, turbo_health_pct, controls_health_pct, sensors_health_pct,
    cht_confidence, cht_residual,
    recommendation
  }
}
