import type { FaultType, UAVContext, EngineTelemetry, CandidateAction } from '../state/twinStore'
import { computeEngineState } from './telemetrySimulator'

export function generateCandidates(
  faultType: FaultType,
  currentCtx: UAVContext,
  currentTelemetry: EngineTelemetry,
  t: number
): CandidateAction[] {
  if (faultType === 'none') return []

  const candidates: CandidateAction[] = []
  
  // Create a helper to simulate an action and return its result
  const simulateAction = (
    id: string,
    label: string,
    description: string,
    altitudeDelta: number,
    throttleDelta: number,
    recommended: boolean,
    rank: number
  ): CandidateAction => {
    // We do a brief look-ahead simulation (e.g., 60 seconds into the future)
    const futureCtx = {
      ...currentCtx,
      altitude_ft: Math.max(1000, currentCtx.altitude_ft + altitudeDelta),
      throttle_pct: Math.max(20, Math.min(100, currentCtx.throttle_pct + throttleDelta)),
    }
    
    // We assume the fault is still active, but the context has changed
    const futureState = computeEngineState(futureCtx, { type: faultType, severity: 'moderate', active: true, injected_at: 0, duration_s: 60 }, currentTelemetry, t + 60)
    
    const health_delta = futureState.overall_health_pct - currentTelemetry.overall_health_pct
    const degradation_delta = futureState.degradation_rate_pct_hr - currentTelemetry.degradation_rate_pct_hr

    return {
      id,
      label,
      description,
      altitude_delta_ft: altitudeDelta,
      throttle_delta_pct: throttleDelta,
      predicted_cht_max: Math.max(...futureState.cht_c),
      predicted_thermal_margin: futureState.thermal_margin_c,
      predicted_health_pct: futureState.overall_health_pct,
      predicted_degradation_rate: futureState.degradation_rate_pct_hr,
      predicted_rul_lower: futureState.rul_lower_hr,
      predicted_mission_pct: futureState.mission_completion_pct,
      health_delta,
      degradation_delta_pct: degradation_delta,
      feasible: true,
      recommended,
      rank
    }
  }

  // Generate candidates based on fault type
  switch (faultType) {
    case 'cooling_degradation':
      candidates.push(simulateAction('c_1', 'Continue Profile', 'Take no action.', 0, 0, false, 3))
      candidates.push(simulateAction('c_2', 'Reduce Throttle -20%', 'Decrease engine load to reduce heat generation.', 0, -20, true, 1))
      candidates.push(simulateAction('c_3', 'Descend 5,000 ft', 'Descend into denser, cooler air.', -5000, 0, false, 2))
      break
    case 'injector_degradation':
      candidates.push(simulateAction('i_1', 'Continue Profile', 'Take no action.', 0, 0, false, 3))
      candidates.push(simulateAction('i_2', 'Reduce Throttle -15%', 'Decrease fuel demand and vibration.', 0, -15, true, 1))
      candidates.push(simulateAction('i_3', 'Descend and Loiter', 'Reduce load and prepare for possible RTB.', -3000, -25, false, 2))
      break
    case 'oil_pressure_degradation':
      candidates.push(simulateAction('o_1', 'Continue Profile', 'Take no action. High risk.', 0, 0, false, 3))
      candidates.push(simulateAction('o_2', 'Immediate RTB', 'Abort mission and return to base at minimum safe power.', -10000, -40, true, 1))
      candidates.push(simulateAction('o_3', 'Reduce RPM', 'Drop throttle to 40% to reduce oil loss rate.', 0, -30, false, 2))
      break
    case 'turbo_degradation':
      candidates.push(simulateAction('t_1', 'Continue Profile', 'Take no action. Accept speed loss.', 0, 0, false, 3))
      candidates.push(simulateAction('t_2', 'Descend 8,000 ft', 'Descend to denser air where boost is less critical.', -8000, -10, true, 1))
      candidates.push(simulateAction('t_3', 'Increase Throttle +15%', 'Attempt to compensate for lost power (Risky).', 0, 15, false, 2))
      break
    case 'sensor_drift':
      candidates.push(simulateAction('s_1', 'Continue Profile', 'Ignore sensor anomaly.', 0, 0, true, 1))
      candidates.push(simulateAction('s_2', 'Cross-Validate', 'Run automated sensor diagnostic.', 0, 0, false, 2))
      candidates.push(simulateAction('s_3', 'Reduce Power', 'Conservative response to uncertain data.', 0, -15, false, 3))
      break
  }

  return candidates.sort((a, b) => a.rank - b.rank)
}
