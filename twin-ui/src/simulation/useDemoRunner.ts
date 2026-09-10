import { useEffect, useRef } from 'react'
import { useTwinStore } from '../state/twinStore'

export function useDemoRunner() {
  const { demoMode, setUAVPhasePreset, setUAV, injectFault, acceptAction, resetSimulation, setDemoMode } = useTwinStore()
  
  const timeoutRefs = useRef<number[]>([])

  useEffect(() => {
    if (demoMode) {
      // Clear previous
      timeoutRefs.current.forEach(window.clearTimeout)
      timeoutRefs.current = []

      const schedule = (ms: number, action: () => void) => {
        const id = window.setTimeout(action, ms)
        timeoutRefs.current.push(id)
      }

      // t=0s: Reset and set to Cruise at 24,000ft
      resetSimulation()
      // Immediately turn demo back on since reset turns it off
      useTwinStore.setState({ demoMode: true })
      
      schedule(100, () => {
        setUAVPhasePreset('cruise')
        setUAV({ altitude_ft: 24000 })
      })

      // t=5s: Inject COOLING_DEGRADATION fault
      schedule(5000, () => {
        injectFault('cooling_degradation', 'moderate')
      })

      // t=15s: Auto-accept action (Descend 5,000 ft)
      // We look up the action ID for descend, let's just trigger acceptAction if it exists
      schedule(15000, () => {
        const candidates = useTwinStore.getState().candidates
        const descendAction = candidates.find(c => c.label.includes('Descend'))
        if (descendAction) {
          acceptAction(descendAction.id)
        }
      })

      // t=25s: Reset back to healthy baseline and exit demo mode
      schedule(25000, () => {
        resetSimulation()
      })
      
    } else {
      // Cleanup if demoMode is turned off
      timeoutRefs.current.forEach(window.clearTimeout)
      timeoutRefs.current = []
    }

    return () => {
      timeoutRefs.current.forEach(window.clearTimeout)
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [demoMode])
}
