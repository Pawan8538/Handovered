import React from 'react'
import { useTwinStore } from '../../state/twinStore'

const ProgressBar: React.FC<{ label: string; pct: number }> = ({ label, pct }) => {
  const color = pct >= 80 ? 'var(--color-ok)' : pct >= 50 ? 'var(--color-warn)' : 'var(--color-crit)'
  return (
    <div className="flex flex-col gap-1 mb-2">
      <div className="flex justify-between items-end">
        <span className="font-mono text-[9px] text-[#8aa0b0] uppercase tracking-wider">{label}</span>
        <span className="font-mono text-[11px] font-bold" style={{ color }}>{pct.toFixed(1)}%</span>
      </div>
      <div className="h-1.5 w-full bg-[#0a1520] rounded-sm overflow-hidden border border-[#1a3040]">
        <div 
          className="h-full rounded-sm transition-all duration-300"
          style={{ width: `${pct}%`, background: color, boxShadow: `0 0 6px ${color}80` }}
        />
      </div>
    </div>
  )
}

const DetailRow: React.FC<{ label: string; value: React.ReactNode }> = ({ label, value }) => (
  <div className="flex justify-between items-center py-1.5 border-b border-[#1a2535] last:border-0">
    <span className="font-mono text-[9px] text-[#6a8090] uppercase">{label}</span>
    <span className="font-mono text-[9px] text-[#c8d8e8] font-bold text-right">{value}</span>
  </div>
)

const EngineRightSidebar: React.FC = () => {
  const { telemetry, fault, simRunning, engineViewMode, setEngineViewMode } = useTwinStore()

  const faultActive = fault.active && fault.type !== 'none'
  const sysStatus = faultActive ? 'FAULT' : simRunning ? 'NOMINAL' : 'STANDBY'

  return (
    <div className="w-full h-full flex flex-col gap-1.5">
      
      {/* ── Top Panel: Camera / View Toggles ── */}
      <div className="flex-none p-1.5 rounded-lg border border-border-tech bg-panel/90 backdrop-blur flex gap-1">
        <button 
          onClick={() => setEngineViewMode('external')}
          className={`flex-1 py-1 font-mono text-[8px] rounded ${engineViewMode === 'external' ? 'bg-accent/20 border border-accent text-accent shadow-[0_0_8px_rgba(0,200,240,0.2)]' : 'text-[#6a8090] border border-transparent hover:border-border-tech'}`}
        >EXTERNAL</button>
        <button 
          onClick={() => setEngineViewMode('exploded')}
          className={`flex-1 py-1 font-mono text-[8px] rounded ${engineViewMode === 'exploded' ? 'bg-accent/20 border border-accent text-accent shadow-[0_0_8px_rgba(0,200,240,0.2)]' : 'text-[#6a8090] border border-transparent hover:border-border-tech'}`}
        >EXPLODED</button>
        <button 
          onClick={() => setEngineViewMode('section')}
          className={`flex-1 py-1 font-mono text-[8px] rounded ${engineViewMode === 'section' ? 'bg-accent/20 border border-accent text-accent shadow-[0_0_8px_rgba(0,200,240,0.2)]' : 'text-[#6a8090] border border-transparent hover:border-border-tech'}`}
        >SECTION</button>
      </div>

      {/* ── Engine Health ── */}
      <div className="flex-none flex flex-col p-3 rounded-lg border border-border-tech bg-panel/90 backdrop-blur">
        <div className="flex items-center gap-2 mb-4">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--color-accent)" strokeWidth="2">
            <path d="M22 12h-4l-3 9L9 3l-3 9H2" />
          </svg>
          <span className="font-mono text-[10px] text-text-pri font-bold uppercase tracking-widest">Engine Health</span>
        </div>
        
        <div className="flex flex-col mb-4">
          <span className="font-mono text-2xl font-bold text-ok">{telemetry.overall_health_pct.toFixed(1)}%</span>
          <span className="font-mono text-[8px] text-[#8aa0b0] uppercase tracking-widest">Overall Health</span>
        </div>

        <div className="flex flex-col gap-1">
          <ProgressBar label="Cooling" pct={telemetry.cooling_health_pct} />
          <ProgressBar label="Lubrication" pct={telemetry.lubrication_health_pct} />
          <ProgressBar label="Turbo/Boost" pct={telemetry.turbo_health_pct} />
          <ProgressBar label="Controls" pct={telemetry.controls_health_pct} />
          <ProgressBar label="Sensors" pct={telemetry.sensors_health_pct} />
        </div>
      </div>

      {/* ── Engine Overview ── */}
      <div className="flex-1 flex flex-col p-3 rounded-lg border border-border-tech bg-panel/90 backdrop-blur min-h-0">
        <div className="flex items-center gap-2 mb-3">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--color-accent)" strokeWidth="2">
            <circle cx="12" cy="12" r="10" />
            <circle cx="12" cy="12" r="4" />
            <path d="M12 2v2M12 20v2M2 12h2M20 12h2" />
          </svg>
          <span className="font-mono text-[10px] text-text-pri font-bold uppercase tracking-widest">Engine Overview</span>
        </div>

        <div className="flex flex-col overflow-y-auto pr-1">
          <DetailRow label="Model" value="Rotax 915 iS" />
          <DetailRow label="Type" value="Turbocharged (4 cyl)" />
          <DetailRow label="Displacement" value="1,352 cc" />
          <DetailRow label="Max Power" value="141 hp" />
          <DetailRow label="Fuel Type" value="AVGAS 100LL" />
          <DetailRow label="Status" value={
            <div className="flex items-center gap-1.5 justify-end">
              <span className={`w-1.5 h-1.5 rounded-full ${faultActive ? 'bg-crit' : 'bg-ok'}`} />
              <span className={faultActive ? 'text-crit' : 'text-ok'}>{sysStatus}</span>
            </div>
          } />
        </div>
      </div>

    </div>
  )
}

export default EngineRightSidebar
