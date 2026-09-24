import React, { useRef, useCallback } from 'react'
import TelemetryCard from '../telemetry/TelemetryCard'
import { useTwinStore } from '../../state/twinStore'
import { FAULT_SCENARIOS } from '../../simulation/faultScenarios'
import type { FaultType, FaultSeverity, AlertLevel } from '../../state/twinStore'
import WhatIfPanel from '../intervention/WhatIfPanel'

const HEALTH_COLOR = (pct: number) => pct >= 80 ? '#00ff88' : pct >= 50 ? '#ffaa00' : '#ff3344'
const ALERT_COLOR: Record<AlertLevel, string> = { info: '#00d4ff', warn: '#ffaa00', crit: '#ff3344' }

// ── Severity → track percentage ──────────────────────────────────────────────
const severityToPct = (severity: FaultSeverity) =>
  severity === 'mild' ? 33 : severity === 'moderate' ? 66 : 100

const pctToSeverity = (pct: number): FaultSeverity =>
  pct < 45 ? 'mild' : pct < 78 ? 'moderate' : 'severe'

// ── Fault Slider — fully interactive with drag & click-on-track ─────────────
const FaultSlider: React.FC<{
  label: string
  icon: string
  isActive: boolean
  pct: number
  onActivate: (severity: FaultSeverity) => void
  onClear: () => void
}> = ({ label, icon, isActive, pct, onActivate, onClear }) => {
  const trackRef = useRef<HTMLDivElement>(null)
  const isDragging = useRef(false)

  const getPctFromPointer = useCallback((clientX: number): number => {
    if (!trackRef.current) return 0
    const rect = trackRef.current.getBoundingClientRect()
    return Math.max(1, Math.min(100, ((clientX - rect.left) / rect.width) * 100))
  }, [])

  const handlePointerDown = useCallback((e: React.PointerEvent) => {
    isDragging.current = true
    ;(e.currentTarget as HTMLElement).setPointerCapture(e.pointerId)
    const newPct = getPctFromPointer(e.clientX)
    onActivate(pctToSeverity(newPct))
  }, [getPctFromPointer, onActivate])

  const handlePointerMove = useCallback((e: React.PointerEvent) => {
    if (!isDragging.current) return
    const newPct = getPctFromPointer(e.clientX)
    onActivate(pctToSeverity(newPct))
  }, [getPctFromPointer, onActivate])

  const handlePointerUp = useCallback((e: React.PointerEvent) => {
    isDragging.current = false
    ;(e.currentTarget as HTMLElement).releasePointerCapture(e.pointerId)
  }, [])

  // Color of the track fill based on severity
  const trackColor = !isActive ? 'var(--color-accent)'
    : pct >= 78 ? '#ff3344'
    : pct >= 45 ? '#ffaa00'
    : '#00ccff'

  const severityLabel = !isActive ? '' : pct >= 78 ? 'SEVERE' : pct >= 45 ? 'MOD' : 'MILD'

  return (
    <div className="flex items-center gap-2 mb-2 group">
      {/* Status dot */}
      <div
        className="w-3 h-3 rounded-full flex-shrink-0 transition-all duration-200"
        style={{
          background: isActive ? trackColor : '#1a2535',
          boxShadow: isActive ? `0 0 6px ${trackColor}` : 'none',
          border: `1px solid ${isActive ? trackColor : '#2a3545'}`,
        }}
      />

      {/* Label */}
      <span className="w-[72px] font-mono text-[9px] text-text-sec flex-shrink-0">
        {icon} {label}
      </span>

      {/* Draggable Track */}
      <div
        ref={trackRef}
        className="flex-1 relative h-5 flex items-center cursor-pointer"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        style={{ touchAction: 'none' }}
      >
        {/* Track background */}
        <div className="absolute w-full h-[3px] rounded-full" style={{ background: '#1a2535' }} />

        {/* Severity zone markers */}
        <div className="absolute left-[33%] w-px h-[6px] top-[50%] -translate-y-1/2 bg-[#2a3848]" />
        <div className="absolute left-[66%] w-px h-[6px] top-[50%] -translate-y-1/2 bg-[#2a3848]" />

        {/* Active fill */}
        {isActive && (
          <div
            className="absolute h-[3px] rounded-full left-0 transition-all duration-150"
            style={{ width: `${pct}%`, background: trackColor, boxShadow: `0 0 5px ${trackColor}80` }}
          />
        )}

        {/* Knob */}
        <div
          className="absolute w-3.5 h-3.5 rounded-full border-2 transition-all duration-150"
          style={{
            left: isActive ? `calc(${pct}% - 7px)` : '-4px',
            borderColor: isActive ? trackColor : '#2a4060',
            background: isActive ? trackColor : '#0a1828',
            boxShadow: isActive ? `0 0 8px ${trackColor}` : 'none',
          }}
        />
      </div>

      {/* Severity label */}
      <span
        className="w-[40px] font-mono text-[8px] font-bold text-right flex-shrink-0 transition-all duration-200"
        style={{ color: isActive ? trackColor : '#2a3848' }}
      >
        {isActive ? severityLabel : 'OFF'}
      </span>

      {/* Clear button — only shown when active */}
      <button
        className="w-5 h-5 flex-shrink-0 flex items-center justify-center rounded text-[9px] transition-all duration-150"
        style={{
          background: isActive ? '#ff334422' : 'transparent',
          border: `1px solid ${isActive ? '#ff3344' : '#1a2535'}`,
          color: isActive ? '#ff6666' : '#2a3848',
          cursor: isActive ? 'pointer' : 'default',
        }}
        onClick={() => isActive && onClear()}
        title="Clear fault"
      >
        ✕
      </button>
    </div>
  )
}

const BottomPanel: React.FC = () => {
  const { telemetry, fault, alerts, injectFault, clearFault } = useTwinStore()
  const maxCht = Math.max(...telemetry.cht_c)

  const getStatus = (val: number, warnThresh: number, critThresh: number, isHigherWorse = true) => {
    if (isHigherWorse) {
      if (val >= critThresh) return 'crit'
      if (val >= warnThresh) return 'warn'
      return 'ok'
    } else {
      if (val <= critThresh) return 'crit'
      if (val <= warnThresh) return 'warn'
      return 'ok'
    }
  }

  return (
    <div className="w-full h-full flex flex-col gap-1.5">

      {/* ── Top Row: Metric Cards ── */}
      <div className="flex-none grid grid-cols-7 gap-1.5 h-14">
        <TelemetryCard label="Power" value={telemetry.power_kw} unit="kW" />
        <TelemetryCard label="Boost" value={telemetry.boost_bar} unit="bar" status={getStatus(telemetry.boost_bar, 0.9, 0.7, false)} />
        <TelemetryCard label="Fuel" value={telemetry.fuel_flow_lph} unit="L/h" />
        <TelemetryCard label="Max CHT" value={maxCht} unit="°C" status={getStatus(maxCht, 185, 210)} />
        <TelemetryCard label="Oil Press" value={telemetry.oil_pressure_bar} unit="bar" status={getStatus(telemetry.oil_pressure_bar, 2.5, 2.0, false)} />
        <TelemetryCard label="Oil Temp" value={telemetry.oil_temp_c} unit="°C" status={getStatus(telemetry.oil_temp_c, 110, 130)} />
        <TelemetryCard label="Vibration" value={telemetry.vibration_rms} unit="g" status={getStatus(telemetry.vibration_rms, 0.4, 0.6)} />
      </div>

      {/* ── Bottom Row: 3 Panels ── */}
      <div className="flex-1 flex gap-1.5 min-h-0">

        {/* Panel 1: Engine Health Summary */}
        <div className="flex-1 flex flex-col p-2.5 rounded-lg border border-border-tech bg-panel/90 backdrop-blur">
          <div className="flex items-center gap-2 mb-3">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--color-accent)" strokeWidth="2">
              <path d="M22 12h-4l-3 9L9 3l-3 9H2" />
            </svg>
            <span className="font-mono text-[10px] text-text-pri font-bold uppercase tracking-widest">Engine Health</span>
          </div>
          
          <div className="grid grid-cols-2 gap-x-6 gap-y-3 pl-2">
            {[
              { label: 'Cooling',  val: telemetry.cooling_health_pct },
              { label: 'Oil Sys.', val: telemetry.lubrication_health_pct },
              { label: 'Turbo',    val: telemetry.turbo_health_pct },
              { label: 'Controls', val: telemetry.controls_health_pct },
              { label: 'Sensors',  val: telemetry.sensors_health_pct },
            ].map(({ label, val }) => (
              <div key={label} className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="#6a8090" strokeWidth="2">
                    <circle cx="12" cy="12" r="10" /><circle cx="12" cy="12" r="3" />
                  </svg>
                  <span className="font-mono text-[10px] text-text-sec">{label}</span>
                </div>
                <span className="font-mono text-[10px] font-bold" style={{ color: HEALTH_COLOR(val) }}>{val.toFixed(0)}%</span>
              </div>
            ))}
          </div>
        </div>

        {/* Panel 2: Fault Lab */}
        <div className="flex-[1.5] flex flex-col p-2.5 rounded-lg border border-border-tech bg-panel/90 backdrop-blur">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--color-accent)" strokeWidth="2">
                <path d="M9 3H5a2 2 0 0 0-2 2v4m6-6h10a2 2 0 0 1 2 2v4M9 3v18m0 0h10a2 2 0 0 0 2-2v-4M9 21H5a2 2 0 0 1-2-2v-4m0 0h18" />
              </svg>
              <span className="font-mono text-[10px] text-text-pri font-bold uppercase tracking-widest">Fault Lab</span>
            </div>
            {/* Global clear button */}
            {fault.active && (
              <button
                onClick={clearFault}
                className="px-2 py-0.5 font-mono text-[8px] uppercase tracking-wider rounded border border-crit text-crit hover:bg-crit/10 transition-all"
              >
                Clear All
              </button>
            )}
          </div>

          {/* Severity scale legend */}
          <div className="flex items-center gap-1 mb-2 pl-[89px]">
            <div className="flex-1 flex justify-between px-1">
              <span className="font-mono text-[7px] text-[#2a4060]">MILD</span>
              <span className="font-mono text-[7px] text-[#2a4060]">MOD</span>
              <span className="font-mono text-[7px] text-[#2a4060]">SEVERE</span>
            </div>
            <span className="w-5" />
          </div>

          <div className="flex flex-col">
            {FAULT_SCENARIOS.map((scenario) => {
              const isActive = fault.active && fault.type === scenario.type
              const pct = isActive ? severityToPct(fault.severity) : 0

              return (
                <FaultSlider
                  key={scenario.type}
                  label={scenario.label}
                  icon={scenario.icon}
                  isActive={isActive}
                  pct={pct}
                  onActivate={(severity) => injectFault(scenario.type as FaultType, severity)}
                  onClear={clearFault}
                />
              )
            })}
          </div>

          {/* Active fault info */}
          {fault.active && (
            <div className="mt-1 pt-1.5 border-t border-border-tech">
              <div className="font-mono text-[8px] text-warn">
                ⚡ {fault.type.replace(/_/g, ' ').toUpperCase()} — {fault.severity.toUpperCase()} · {fault.duration_s.toFixed(0)}s elapsed
              </div>
            </div>
          )}
        </div>

        {/* Panel 3: Alert Log */}
        <div className="flex-[1.2] flex flex-col p-2.5 rounded-lg border border-border-tech bg-panel/90 backdrop-blur">
          <div className="flex justify-between items-center mb-3">
            <div className="flex items-center gap-2">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--color-accent)" strokeWidth="2">
                <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
                <path d="M13.73 21a2 2 0 0 1-3.46 0" />
              </svg>
              <span className="font-mono text-[10px] text-text-pri font-bold uppercase tracking-widest">Alert Log</span>
            </div>
            <select className="bg-void border border-border-tech text-[#7a9ab0] font-mono text-[9px] px-1 py-0.5 rounded outline-none">
              <option>All Systems</option>
            </select>
          </div>

          <div className="flex-1 flex flex-col gap-1.5 overflow-y-auto pr-1">
            {alerts.length === 0 ? (
              <div className="flex items-center gap-2 py-1">
                <span className="w-1.5 h-1.5 rounded-full bg-ok shadow-[0_0_4px_var(--color-ok)]" />
                <span className="font-mono text-[9px] text-[#3a6080]">All systems nominal</span>
              </div>
            ) : (
              alerts.map((alert, i) => (
                <div key={`${alert.id}-${i}`} className="flex gap-2 items-center py-0.5">
                  <span className="w-1.5 h-1.5 rounded-full flex-shrink-0"
                    style={{ background: ALERT_COLOR[alert.level], boxShadow: `0 0 4px ${ALERT_COLOR[alert.level]}` }} />
                  <span className="font-mono text-[8px] text-[#6a8090] w-[50px]">{new Date(alert.timestamp).toISOString().slice(11, 19)}</span>
                  <span className="font-mono text-[9px]" style={{ color: ALERT_COLOR[alert.level] }}>
                    [{alert.level.toUpperCase()}]
                  </span>
                  <span className="font-mono text-[9px] text-text-pri truncate" title={alert.title}>
                    {alert.title}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>

      </div>
    </div>
  )
}

export default BottomPanel
