import React, { useEffect, useRef, useState } from 'react'
import { useTwinStore } from '../../state/twinStore'
import FaultSimulationModal from '../diagnosis/FaultSimulationModal'

const Header: React.FC = () => {
  const { fault, simRunning, perfFps, resetSimulation, setDemoMode, demoMode } = useTwinStore()
  const [time, setTime] = useState(new Date())
  const [isFaultModalOpen, setIsFaultModalOpen] = useState(false)
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null)

  useEffect(() => {
    timerRef.current = setInterval(() => setTime(new Date()), 1000)
    return () => { if (timerRef.current) clearInterval(timerRef.current) }
  }, [])

  const faultActive = fault.active && fault.type !== 'none'
  const systemStatus = faultActive ? 'FAULT' : simRunning ? 'NOMINAL' : 'STANDBY'
  const statusClass = faultActive ? 'health-crit' : simRunning ? 'health-ok' : 'health-warn'

  return (
    <header className="w-full h-full panel flex items-center justify-between px-4 rounded-lg border border-border-tech bg-panel/90 backdrop-blur">
      
      {/* ── Left: Branding ── */}
      <div className="flex items-center gap-4">
        {/* DRDO badge */}
        <div className="flex items-center gap-2">
          <div style={{
            width: 20, height: 20, border: '1px solid var(--color-accent)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 7, fontFamily: 'var(--font-mono)', color: 'var(--color-accent)',
            letterSpacing: '0.05em', lineHeight: 1, textAlign: 'center'
          }}>
            DR<br/>DO
          </div>
          <div className="w-px h-5 bg-border-tech" />
        </div>

        {/* Title */}
        <div className="flex items-center gap-2">
          <span className="font-mono text-[13px] font-bold tracking-[0.12em] text-accent">ROTAX-915</span>
          <span className="text-border-tech text-[10px]">/</span>
          <span className="font-mono text-[10px] tracking-[0.14em] text-text-sec">AERO-PISTON ENGINE DIGITAL TWIN</span>
          <span className="font-mono text-[9px] tracking-[0.1em] text-text-dim px-1.5 py-0.5 border border-border-dim ml-2 rounded-sm">
            S/N: 2826 - P526054
          </span>
        </div>

        {/* System Status */}
        <div className="flex items-center gap-2 ml-4 bg-void/50 px-2 py-0.5 rounded border border-border-tech">
          <span className="status-dot live" />
          <span className="font-mono text-[9px] tracking-[0.14em] text-text-dim">SYS:</span>
          <span className={`font-mono text-[9px] tracking-[0.14em] ${statusClass}`}>{systemStatus}</span>
        </div>
      </div>

      {/* ── Center: Remote Control Button ── */}
      <div className="flex-1 flex justify-center">
        <button className="flex items-center gap-2 px-6 py-1 rounded-full border border-accent text-accent font-mono text-[9px] tracking-[0.15em] uppercase hover:bg-accent-glow transition-colors shadow-[0_0_10px_rgba(0,200,240,0.15)]">
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="12" cy="12" r="10" />
            <circle cx="12" cy="12" r="3" />
            <path d="M12 2v2m0 16v2m10-10h-2M4 12H2" />
          </svg>
          REMOTE
        </button>
      </div>

      {/* ── Right: System indicators & Actions ── */}
      <div className="flex items-center gap-4">
        
        {/* Sim indicator */}
        <div className="flex items-center gap-1.5 bg-void/50 px-2 py-1 rounded border border-border-tech">
          <span className={`w-1.5 h-1.5 rounded-full ${simRunning ? 'bg-ok shadow-[0_0_6px_var(--color-ok)]' : 'bg-warn'}`} />
          <span className="font-mono text-[9px] tracking-[0.12em] text-text-sec">
            {simRunning ? 'SIM ACTIVE' : 'SIM PAUSED'}
          </span>
        </div>

        {/* FPS */}
        <span className="font-mono text-[9px] text-text-dim w-10 text-right">{perfFps.toFixed(0)} FPS</span>

        {/* Clock — IST (UTC+5:30) */}
        <span className="font-mono text-[9px] text-text-pri tracking-[0.1em]">
          {new Date(time.getTime() + 5.5 * 60 * 60 * 1000).toISOString().slice(11, 19)} IST
        </span>

        {/* Divider */}
        <div className="w-px h-4 bg-border-tech mx-1" />

        {/* Action Buttons */}
        <div className="flex gap-1.5">
          <button
            onClick={() => setIsFaultModalOpen(true)}
            className="px-3 py-1 font-mono text-[8px] uppercase tracking-wider rounded border border-warn text-warn hover:bg-warn-dim transition-colors"
          >
            FAULT LAB
          </button>
          
          <button
            onClick={() => setDemoMode(!demoMode)}
            className={`px-3 py-1 font-mono text-[8px] uppercase tracking-wider rounded border border-border-tech text-text-sec transition-colors ${demoMode ? 'bg-accent/20 border-accent text-accent' : 'hover:bg-border-dim'}`}
          >
            {demoMode ? '▶ DEMO' : 'DEMO'}
          </button>
          
          <button
            onClick={resetSimulation}
            className="px-3 py-1 font-mono text-[8px] uppercase tracking-wider rounded border border-border-tech text-text-sec hover:bg-border-dim transition-colors"
          >
            RESET
          </button>
        </div>
      </div>

      <FaultSimulationModal isOpen={isFaultModalOpen} onClose={() => setIsFaultModalOpen(false)} />
    </header>
  )
}

export default Header
