import { useEffect, useRef } from 'react'
import { useTwinStore } from '../state/twinStore'
import type { EngineTelemetry } from '../state/twinStore'
import { computeEngineState } from './telemetrySimulator'

export function useTelemetryLoop() {
  const store = useTwinStore()
  
  // Create refs to avoid stale closures in the interval
  const stateRef = useRef(store)
  useEffect(() => {
    const unsub = useTwinStore.subscribe((state) => {
      stateRef.current = state
    })
    return unsub
  }, [])

  useEffect(() => {
    let intervalId: number | undefined
    let t = 0 // time parameter in seconds

    if (store.simRunning) {
      intervalId = window.setInterval(() => {
        const state = stateRef.current
        
        // 1. Calculate next state
        const dt = 1 / 25 // 25Hz
        t += dt
        
        // We mutate fault duration if active
        if (state.fault.active) {
            useTwinStore.setState(s => ({
                fault: { ...s.fault, duration_s: s.fault.duration_s + dt }
            }))
        }
        
        // Get updated fault state for the calculation
        const updatedState = stateRef.current

        const newTelemetry = computeEngineState(
          updatedState.uav,
          updatedState.fault,
          updatedState.telemetry,
          t
        )
        
        // 2. Commit to store
        // Update the main telemetry state
        useTwinStore.getState().updateTelemetry(newTelemetry)
        
        // Update tick count
        useTwinStore.setState(s => ({ simTick: s.simTick + 1 }))

        // 3. Push to history for charts (throttle to ~5Hz)
        // 25Hz means every 5th tick is 5Hz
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
