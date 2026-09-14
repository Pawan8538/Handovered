import { useEffect, useRef } from 'react'
import { useTwinStore } from '../state/twinStore'
import type { EngineTelemetry, Alert } from '../state/twinStore'
import { computeEngineState } from './telemetrySimulator'

// ── Alert rules — deterministic, deduplication by id ─────────────────────
function evaluateAlerts(tel: EngineTelemetry, throttle_cmd: number, tick: number): Alert[] {
  const now = tick
  const alerts: Alert[] = []

  if (tel.overall_health_pct < 50) {
    alerts.push({
      id: 'crit_health',
      level: 'crit',
      title: 'CRITICAL ENGINE HEALTH',
      detail: `Overall health at ${tel.overall_health_pct.toFixed(0)}% — immediate action required`,
      timestamp: now,
    })
  } else if (tel.overall_health_pct < 80) {
    alerts.push({
      id: 'warn_health',
      level: 'warn',
      title: 'ENGINE HEALTH DEGRADED',
      detail: `Health at ${tel.overall_health_pct.toFixed(0)}% — monitor closely`,
      timestamp: now,
    })
  }

  if (tel.oil_pressure_bar < 2.0) {
    alerts.push({
      id: 'crit_oil',
      level: 'crit',
      title: 'OIL PRESSURE CRITICAL',
      detail: `${tel.oil_pressure_bar.toFixed(2)} bar — reduce RPM, prepare to RTB`,
      timestamp: now,
    })
  }

  const maxCht = Math.max(...tel.cht_c)
  if (maxCht > 210) {
    alerts.push({
      id: 'crit_cht',
      level: 'crit',
      title: 'THERMAL LIMIT EXCEEDED',
      detail: `Max CHT ${maxCht.toFixed(0)}°C — reduce throttle or descend`,
      timestamp: now,
    })
  } else if (maxCht > 190) {
    alerts.push({
      id: 'warn_cht',
      level: 'warn',
      title: 'CHT APPROACHING LIMIT',
      detail: `Max CHT ${maxCht.toFixed(0)}°C — thermal margin ${tel.thermal_margin_c.toFixed(0)}°C`,
      timestamp: now,
    })
  }

  if (tel.boost_bar < 0.9) {
    alerts.push({
      id: 'crit_boost',
      level: 'crit',
      title: 'BOOST LOSS DETECTED',
      detail: `Boost at ${tel.boost_bar.toFixed(2)} bar — turbo fault probable`,
      timestamp: now,
    })
  }

  // Thrust deficit: fault is hurting performance even though throttle is commanded high
  const thrustDeficit = throttle_cmd - tel.available_thrust_pct
  if (thrustDeficit > 20 && throttle_cmd > 50) {
    alerts.push({
      id: 'warn_thrust',
      level: 'crit',
      title: 'THRUST DEFICIT — FAULT IMPACT',
      detail: `Available thrust ${tel.available_thrust_pct.toFixed(0)}% vs commanded ${throttle_cmd.toFixed(0)}% — UAV performance degraded`,
      timestamp: now,
    })
  }

  if (tel.fault_type === 'sensor_drift') {
    alerts.push({
      id: 'warn_sensor',
      level: 'warn',
      title: 'SENSOR DRIFT DETECTED',
      detail: `CHT-3 confidence ${tel.cht_confidence[2].toFixed(0)}% — cross-validate readings`,
      timestamp: now,
    })
  }

  return alerts
}

export function useTelemetryLoop() {
  const store = useTwinStore()
  
  // Keep a ref to always-fresh state in the interval callback
  const stateRef = useRef(store)
  useEffect(() => {
    const unsub = useTwinStore.subscribe((state) => {
      stateRef.current = state
    })
    return unsub
  }, [])

  useEffect(() => {
    let intervalId: number | undefined
    let t = 0

    if (store.simRunning) {
      intervalId = window.setInterval(() => {
        const state = stateRef.current
        const dt = 1 / 25 // 25 Hz

        t += dt

        // Tick fault duration
        if (state.fault.active) {
          useTwinStore.setState(s => ({
            fault: { ...s.fault, duration_s: s.fault.duration_s + dt }
          }))
        }

        const updatedState = stateRef.current

        // ── Engine simulation ──────────────────────────────────────────
        const newTelemetry = computeEngineState(
          updatedState.uav,
          updatedState.fault,
          updatedState.telemetry,
          t
        )

        // ── Reverse propagation: fault → UAV performance bleed ─────────
        // Only apply when engine is producing less thrust than commanded
        // NEVER overwrite the user throttle_pct command
        const { uav, flightControls, uavMode } = updatedState
        const thrustDeficit = flightControls.throttle_cmd - newTelemetry.available_thrust_pct

        if (thrustDeficit > 5) {
          // Bleed airspeed and altitude proportional to deficit severity
          const bleedRate = (thrustDeficit / 100) * dt
          const newAirspeed = Math.max(30, uav.airspeed_kt - bleedRate * 8)
          const newAltitude = Math.max(500, uav.altitude_ft - bleedRate * 150)

          useTwinStore.setState(s => ({
            uav: {
              ...s.uav,
              airspeed_kt: newAirspeed,
              altitude_ft: newAltitude,
            }
          }))
        } else if (uavMode === 'auto' && thrustDeficit <= 0) {
          // In auto mode with no deficit, slowly recover toward commanded targets
          const targetAirspeed = flightControls.throttle_cmd * 1.1 + 30  // rough airspeed from throttle
          const newAirspeed = uav.airspeed_kt + (targetAirspeed - uav.airspeed_kt) * 0.01
          useTwinStore.setState(s => ({
            uav: { ...s.uav, airspeed_kt: Math.min(180, newAirspeed) }
          }))
        }

        // ── Commit telemetry ───────────────────────────────────────────
        useTwinStore.getState().updateTelemetry(newTelemetry)
        useTwinStore.setState(s => ({ simTick: s.simTick + 1 }))

        // ── Alerts ─────────────────────────────────────────────────────
        if (updatedState.simTick % 10 === 0) {  // evaluate ~2.5Hz
          const newAlerts = evaluateAlerts(
            newTelemetry,
            flightControls.throttle_cmd,
            updatedState.simTick
          )
          // Remove alerts that are no longer relevant, add new ones
          const store = useTwinStore.getState()
          const currentAlertIds = new Set(newAlerts.map(a => a.id))
          
          // Clear stale alerts (conditions no longer true)
          const filtered = store.alerts.filter(a => currentAlertIds.has(a.id))

          // Add new alerts
          newAlerts.forEach(alert => {
            if (!filtered.find(a => a.id === alert.id)) {
              filtered.unshift({ ...alert, timestamp: updatedState.simTick })
            }
          })

          if (filtered.length !== store.alerts.length ||
              newAlerts.some(a => !store.alerts.find(x => x.id === a.id))) {
            useTwinStore.setState({ alerts: filtered.slice(0, 50) })
          }
        }

        // ── History push (throttled to ~5Hz) ──────────────────────────
        if (updatedState.simTick % 5 === 0) {
          useTwinStore.getState().pushHistory({
            t,
            rpm: newTelemetry.rpm,
            cht_avg: (newTelemetry.cht_c[0] + newTelemetry.cht_c[1] + newTelemetry.cht_c[2] + newTelemetry.cht_c[3]) / 4,
            oil_pressure: newTelemetry.oil_pressure_bar,
            health: newTelemetry.overall_health_pct,
            boost: newTelemetry.boost_bar,
          })
        }

      }, 40) // 40ms = 25Hz
    }

    return () => {
      if (intervalId) window.clearInterval(intervalId)
    }
  }, [store.simRunning])
}
