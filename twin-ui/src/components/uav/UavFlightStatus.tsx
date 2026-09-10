import React from 'react'
import { useTwinStore } from '../../state/twinStore'

const UavFlightStatus: React.FC = () => {
  const { uav } = useTwinStore()

  return (
    <div className="w-56 pointer-events-auto bg-[#03060a]/90 backdrop-blur-md border border-border-tech rounded-lg overflow-hidden flex flex-col shadow-2xl">
      
      {/* Header */}
      <div className="p-2 border-b border-border-tech bg-gradient-to-r from-accent/10 to-transparent flex items-center justify-between">
        <span className="text-[10px] font-mono font-bold text-accent uppercase tracking-widest flex items-center gap-2">
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M5 12h14M12 5l7 7-7 7" />
          </svg>
          3D NAV VIEW
        </span>
        <div className="flex gap-2 text-[8px] font-mono text-[#7a9ab0] uppercase">
          <span>LIVE FLIGHT TERRAIN</span>
        </div>
      </div>

      {/* Flight Status List */}
      <div className="p-3 flex flex-col gap-1.5">
        <div className="flex items-center gap-1.5 mb-1">
          <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="var(--color-accent)" strokeWidth="2">
            <path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
          </svg>
          <div className="text-[9px] font-mono font-bold text-[#c8d8e8] uppercase tracking-wider">Flight Status</div>
        </div>
        
        <div className="flex justify-between items-center">
          <span className="text-[9px] font-mono text-[#7a9ab0] uppercase">Altitude</span>
          <span className="text-[10px] font-mono text-emerald-400 font-bold">{uav.altitude_ft.toFixed(0)} ft</span>
        </div>
        
        <div className="flex justify-between items-center">
          <span className="text-[9px] font-mono text-[#7a9ab0] uppercase">Airspeed</span>
          <span className="text-[10px] font-mono text-emerald-400 font-bold">{uav.airspeed_kt.toFixed(0)} kt</span>
        </div>
        
        <div className="flex justify-between items-center">
          <span className="text-[9px] font-mono text-[#7a9ab0] uppercase">Throttle</span>
          <span className="text-[10px] font-mono text-amber-400 font-bold">{uav.throttle_pct.toFixed(0)}%</span>
        </div>
        
        <div className="flex justify-between items-center">
          <span className="text-[9px] font-mono text-[#7a9ab0] uppercase">Flight Phase</span>
          <span className="text-[10px] font-mono text-accent font-bold uppercase">{uav.phase}</span>
        </div>
        
        <div className="flex justify-between items-center">
          <span className="text-[9px] font-mono text-[#7a9ab0] uppercase">Heading</span>
          <span className="text-[10px] font-mono text-white font-bold">{uav.heading_deg.toFixed(0)}°</span>
        </div>
      </div>

      {/* GPS Block */}
      <div className="p-3 pt-0 flex flex-col gap-1.5">
        <div className="flex items-center gap-1.5 mb-1">
          <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="var(--color-accent)" strokeWidth="2">
            <circle cx="12" cy="12" r="10" />
            <circle cx="12" cy="12" r="3" />
          </svg>
          <div className="text-[9px] font-mono text-[#7a9ab0] uppercase tracking-wider">GPS (LAT, LON)</div>
        </div>
        <div className="flex flex-col gap-0.5 pl-4">
          <span className="text-[10px] font-mono text-emerald-400">28.5931° N</span>
          <span className="text-[10px] font-mono text-emerald-400">78.9621° E</span>
        </div>
      </div>

    </div>
  )
}

export default UavFlightStatus
