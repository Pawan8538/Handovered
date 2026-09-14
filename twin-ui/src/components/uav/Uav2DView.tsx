import React from 'react'
import { useTwinStore } from '../../state/twinStore'

const Uav2DView: React.FC = () => {
  const { uav } = useTwinStore()

  return (
    <div className="flex-1 flex flex-col border border-[#1a2040] rounded bg-[#090910] relative overflow-hidden">
      
      {/* Telemetry HUD header */}
      <div className="p-2 border-b border-[#1a2040] bg-[#0c1018] flex justify-between items-center">
        <span className="text-[10px] font-mono text-accent uppercase tracking-widest">Flight Status</span>
        <span className="status-dot live" />
      </div>

      {/* Basic HUD metrics instead of the SVG plane */}
      <div className="grid grid-cols-2 gap-px bg-[#1a2040]">
        <div className="bg-[#090910] p-2 flex flex-col justify-center items-center">
          <div className="text-[9px] font-mono text-[#7a9ab0] uppercase tracking-wider mb-1">Altitude</div>
          <div className="text-sm font-mono text-emerald-400">{uav.altitude_ft.toFixed(0)} ft</div>
        </div>
        <div className="bg-[#090910] p-2 flex flex-col justify-center items-center">
          <div className="text-[9px] font-mono text-[#7a9ab0] uppercase tracking-wider mb-1">Airspeed</div>
          <div className="text-sm font-mono text-emerald-400">{uav.airspeed_kt.toFixed(0)} kt</div>
        </div>
        <div className="bg-[#090910] p-2 flex flex-col justify-center items-center">
          <div className="text-[9px] font-mono text-[#7a9ab0] uppercase tracking-wider mb-1">Throttle</div>
          <div className="text-sm font-mono text-amber-400">{uav.throttle_pct.toFixed(0)}%</div>
        </div>
        <div className="bg-[#090910] p-2 flex flex-col justify-center items-center">
          <div className="text-[9px] font-mono text-[#7a9ab0] uppercase tracking-wider mb-1">Phase</div>
          <div className="text-xs font-mono text-accent uppercase">{uav.phase}</div>
        </div>
      </div>
    </div>
  )
}

export default Uav2DView
