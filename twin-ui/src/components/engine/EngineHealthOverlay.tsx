import React from 'react'
import { useTwinStore } from '../../state/twinStore'

const EngineHealthOverlay: React.FC = () => {
  const { telemetry } = useTwinStore()

  // Helper to format health bars
  const HealthBar = ({ label, value }: { label: string, value: number }) => {
    let colorClass = 'bg-emerald-500'
    if (value < 50) colorClass = 'bg-red-500'
    else if (value < 80) colorClass = 'bg-amber-500'

    return (
      <div className="flex flex-col gap-1 mb-3">
        <div className="flex justify-between items-center">
          <span className="font-mono text-[10px] text-[#7a9ab0] uppercase">{label}</span>
          <span className={`font-mono text-[10px] font-bold ${value < 50 ? 'text-red-400' : value < 80 ? 'text-amber-400' : 'text-emerald-400'}`}>
            {value.toFixed(1)}%
          </span>
        </div>
        <div className="h-1 bg-[#1a2030] rounded-full overflow-hidden">
          <div className={`h-full ${colorClass} transition-all duration-500`} style={{ width: `${value}%` }} />
        </div>
      </div>
    )
  }

  return (
    <div className="w-64 pointer-events-auto bg-[#050508]/80 backdrop-blur-md border border-tech rounded-lg overflow-hidden flex flex-col shadow-2xl">
      
      {/* Header */}
      <div className="p-3 border-b border-tech bg-gradient-to-l from-accent/10 to-transparent flex items-center justify-between">
        <div className="flex gap-2 text-[8px] font-mono text-[#7a9ab0]">
          <span>3D MODEL</span>
          <span>REAL-TIME DATA</span>
        </div>
        <span className="text-xs font-mono font-bold text-accent uppercase tracking-widest">Engine View</span>
      </div>

      {/* Engine Health Bars */}
      <div className="p-4 border-b border-tech bg-[#0a0f16]/60">
        <div className="text-[10px] font-mono font-bold text-[#c8d8e8] uppercase tracking-wider mb-3">Engine Health</div>
        <HealthBar label="Cooling" value={telemetry.cooling_health_pct} />
        <HealthBar label="Lubrication" value={telemetry.lubrication_health_pct} />
        <HealthBar label="Turbo/Boost" value={telemetry.turbo_health_pct} />
        <HealthBar label="Controls" value={telemetry.controls_health_pct} />
        <HealthBar label="Sensors" value={telemetry.sensors_health_pct} />
      </div>

      {/* Engine Overview Specs */}
      <div className="p-4 bg-black/40">
        <div className="text-[10px] font-mono font-bold text-[#c8d8e8] uppercase tracking-wider mb-3">Engine Overview</div>
        
        <div className="flex flex-col gap-2">
          <div className="flex justify-between items-center border-b border-tech/50 pb-1">
            <span className="text-[9px] font-mono text-[#7a9ab0]">MODEL</span>
            <span className="text-[10px] font-mono text-white">Rotax 915 iS</span>
          </div>
          <div className="flex justify-between items-center border-b border-tech/50 pb-1">
            <span className="text-[9px] font-mono text-[#7a9ab0]">TYPE</span>
            <span className="text-[10px] font-mono text-white">Turbocharged (4 cyl)</span>
          </div>
          <div className="flex justify-between items-center border-b border-tech/50 pb-1">
            <span className="text-[9px] font-mono text-[#7a9ab0]">DISPLACEMENT</span>
            <span className="text-[10px] font-mono text-white">1,352 cc</span>
          </div>
          <div className="flex justify-between items-center border-b border-tech/50 pb-1">
            <span className="text-[9px] font-mono text-[#7a9ab0]">MAX POWER</span>
            <span className="text-[10px] font-mono text-white">141 hp</span>
          </div>
          <div className="flex justify-between items-center border-b border-tech/50 pb-1">
            <span className="text-[9px] font-mono text-[#7a9ab0]">FUEL TYPE</span>
            <span className="text-[10px] font-mono text-white">AVGAS 100LL</span>
          </div>
          <div className="flex justify-between items-center pt-1">
            <span className="text-[9px] font-mono text-[#7a9ab0]">STATUS</span>
            <span className="text-[10px] font-mono text-emerald-400 font-bold flex items-center gap-1">
              <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              NOMINAL
            </span>
          </div>
        </div>
      </div>

    </div>
  )
}

export default EngineHealthOverlay
