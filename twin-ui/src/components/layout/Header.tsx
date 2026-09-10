import React, { useEffect, useRef, useState } from 'react'
import { useTwinStore } from '../../state/twinStore'
import FaultSimulationModal from '../diagnosis/FaultSimulationModal'

const Header: React.FC = () => {
  const { fault, simRunning, perfFps, uav, resetSimulation, setDemoMode, demoMode } = useTwinStore()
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
    <header
      className="area-header panel flex items-center justify-between px-3 border-b"
      style={{ borderColor: 'var(--color-border-tech)', background: 'var(--color-void)', borderBottom: '1px solid var(--color-border-tech)' }}
    >
      {/* ── Left: Branding ── */}
      <div className="flex items-center gap-4">
        {/* DRDO badge */}
        <div className="flex items-center gap-2">
          <div style={{
            width: 22, height: 22, border: '1px solid var(--color-accent)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 8, fontFamily: 'var(--font-mono)', color: 'var(--color-accent)',
            letterSpacing: '0.05em', lineHeight: 1.1, textAlign: 'center'
          }}>
            DR<br/>DO
          </div>
          <div style={{ width: 1, height: 18, background: 'var(--color-border-tech)' }} />
        </div>

        {/* Title */}
        <div className="flex items-center gap-2">
          <span style={{
            fontFamily: 'var(--font-mono)',
            fontSize: 12,
            fontWeight: 700,
            letterSpacing: '0.12em',
            color: 'var(--color-accent)',
          }}>
            ROTAX-915
          </span>
          <span style={{ color: 'var(--color-border-tech)', fontSize: 10 }}>//</span>
          <span style={{
            fontFamily: 'var(--font-mono)',
            fontSize: 10,
            letterSpacing: '0.14em',
            color: 'var(--color-text-sec)',
          }}>
            AERO-PISTON ENGINE DIGITAL TWIN
          </span>
          <span style={{
            fontFamily: 'var(--font-mono)',
            fontSize: 8,
            letterSpacing: '0.1em',
            color: 'var(--color-text-dim)',
            padding: '1px 5px',
            border: '1px solid var(--color-border-dim)',
            marginLeft: 4,
          }}>
            SIH2026 · PS26054
          </span>
        </div>

        {/* System Status */}
        <div className="flex items-center gap-2 ml-4">
          <span className="status-dot live" />
          <span style={{ fontFamily: 'var(--font-mono)', fontSize: 9, letterSpacing: '0.16em', color: 'var(--color-text-dim)' }}>
            SYS:
          </span>
          <span style={{ fontFamily: 'var(--font-mono)', fontSize: 9, letterSpacing: '0.14em' }} className={statusClass}>
            {systemStatus}
          </span>
        </div>
      </div>

      {/* ── Center: Flight info ── */}
      <div className="flex items-center gap-5">
        <StatusPill label="ALT" value={`${Math.round(uav.altitude_ft / 1000 * 10) / 10}k ft`} />
        <StatusPill label="THR" value={`${Math.round(uav.throttle_pct)}%`} warn={uav.throttle_pct > 90} />
        <StatusPill label="IAS" value={`${Math.round(uav.airspeed_kt)} kt`} />
        <StatusPill label="PHASE" value={uav.phase.toUpperCase()} />
      </div>

      {/* ── Right: System indicators ── */}
      <div className="flex items-center gap-4">
        {/* Fault indicator */}
        {faultActive && (
          <div className="flex items-center gap-1 glow-crit" style={{
            padding: '2px 8px', border: '1px solid var(--color-crit)',
            background: 'var(--color-crit-dim)', borderRadius: 2,
          }}>
            <span className="status-dot crit" />
            <span style={{ fontFamily: 'var(--font-mono)', fontSize: 9, letterSpacing: '0.14em', color: 'var(--color-crit)' }}>
              FAULT ACTIVE
            </span>
          </div>
        )}

        {/* Sim indicator */}
        <div className="flex items-center gap-1">
          <span className={`status-dot ${simRunning ? 'live' : 'warn'}`} />
          <span style={{ fontFamily: 'var(--font-mono)', fontSize: 9, letterSpacing: '0.14em', color: 'var(--color-text-sec)' }}>
            {simRunning ? 'SIM ACTIVE' : 'SIM PAUSED'}
          </span>
        </div>

        {/* FPS */}
        <span style={{ fontFamily: 'var(--font-mono)', fontSize: 9, color: 'var(--color-text-dim)' }}>
          {perfFps.toFixed(0)} FPS
        </span>

        {/* Clock */}
        <span style={{ fontFamily: 'var(--font-mono)', fontSize: 9, color: 'var(--color-text-dim)', letterSpacing: '0.1em' }}>
          {time.toUTCString().slice(17, 25)} UTC
        </span>

        {/* Divider */}
        <div style={{ width: 1, height: 16, background: 'var(--color-border-dim)' }} />

        {/* Fault Lab Button */}
        <button
          className="btn"
          onClick={() => setIsFaultModalOpen(true)}
          style={{ fontSize: 9, padding: '3px 8px', borderColor: 'var(--color-warn)', color: 'var(--color-warn)' }}
        >
          FAULT LAB
        </button>

        {/* Demo button */}
        <button
          className={`btn ${demoMode ? 'btn-active' : ''}`}
          onClick={() => setDemoMode(!demoMode)}
          style={{ fontSize: 9, padding: '3px 8px' }}
        >
          {demoMode ? '▶ DEMO' : 'DEMO'}
        </button>

        {/* Reset */}
        <button
          className="btn"
          onClick={resetSimulation}
          style={{ fontSize: 9, padding: '3px 8px' }}
        >
          RESET
        </button>
      </div>

      <FaultSimulationModal isOpen={isFaultModalOpen} onClose={() => setIsFaultModalOpen(false)} />
    </header>
  )
}

// ── Status pill ────────────────────────────────────────────────────────────
const StatusPill: React.FC<{ label: string; value: string; warn?: boolean }> = ({ label, value, warn }) => (
  <div className="flex items-center gap-1">
    <span style={{ fontFamily: 'var(--font-mono)', fontSize: 8, letterSpacing: '0.16em', color: 'var(--color-text-dim)' }}>
      {label}
    </span>
    <span style={{
      fontFamily: 'var(--font-mono)', fontSize: 10, fontWeight: 600,
      color: warn ? 'var(--color-warn)' : 'var(--color-text-pri)',
    }}>
      {value}
    </span>
  </div>
)

export default Header
