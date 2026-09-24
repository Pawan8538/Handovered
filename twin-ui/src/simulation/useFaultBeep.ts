import { useEffect, useRef } from 'react'
import { useTwinStore } from '../state/twinStore'

export function useFaultBeep() {
  const faultActive = useTwinStore(s => s.fault.active && s.fault.type !== 'none')
  const audioCtxRef = useRef<AudioContext | null>(null)
  const timerRef = useRef<number | null>(null)

  useEffect(() => {
    if (faultActive) {
      if (!audioCtxRef.current) {
        audioCtxRef.current = new (window.AudioContext || (window as any).webkitAudioContext)()
      }

      // Resume context if it was suspended (browser policy)
      if (audioCtxRef.current.state === 'suspended') {
        audioCtxRef.current.resume()
      }

      const playBeep = () => {
        const ctx = audioCtxRef.current
        if (!ctx) return

        const osc = ctx.createOscillator()
        const gain = ctx.createGain()

        osc.type = 'square'
        osc.frequency.setValueAtTime(880, ctx.currentTime) // A5 note

        // Quick envelope to avoid clicking
        gain.gain.setValueAtTime(0, ctx.currentTime)
        gain.gain.linearRampToValueAtTime(0.1, ctx.currentTime + 0.02)
        gain.gain.setValueAtTime(0.1, ctx.currentTime + 0.15)
        gain.gain.linearRampToValueAtTime(0, ctx.currentTime + 0.2)

        osc.connect(gain)
        gain.connect(ctx.destination)

        osc.start(ctx.currentTime)
        osc.stop(ctx.currentTime + 0.25)
      }

      // Play immediately, then loop
      playBeep()
      timerRef.current = window.setInterval(() => {
        playBeep()
      }, 1500)

    } else {
      // Clear loop
      if (timerRef.current) {
        clearInterval(timerRef.current)
        timerRef.current = null
      }
    }

    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current)
        timerRef.current = null
      }
    }
  }, [faultActive])
}
