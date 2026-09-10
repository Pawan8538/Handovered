import React from 'react'
import { useTwinStore } from '../../state/twinStore'

const UavFlightStatus: React.FC = () => {
  const { uav } = useTwinStore()

  return (
    <div className="w-56 pointer-events-auto bg-[#050508]/80 backdrop-blur-md border border-tech rounded-lg overflow-hidden flex flex-col shadow-2xl">
      
      {/* Header */}
      <div className="p-3 border-b border-tech bg-gradient-to-r from-accent/10 to-transparent flex items-center justify-between">
        <span className="text-xs font-mono font-bold text-accent uppercase tracking-widest">UAV View</span>
        <div className="flex gap-2 text-[8px] font-mono text-[#7a9ab0]">
          <span>LIVE FLIGHT</span>
          <span>TERRAIN</span>
        </div>
      </div>

      {/* Flight Status List */}
      <div className="p-4 flex flex-col gap-3">
        <div className="text-[10px] font-mono font-bold text-[#c8d8e8] uppercase tracking-wider mb-2">Flight Status</div>
        
        <div className="flex justify-between items-center">
          <span className="text-[10px] font-mono text-[#7a9ab0] uppercase">Altitude</span>
          <span className="text-xs font-mono text-emerald-400 font-bold">{uav.altitude_ft.toFixed(0)} ft</span>
        </div>
        
        <div className="flex justify-between items-center">
          <span className="text-[10px] font-mono text-[#7a9ab0] uppercase">Airspeed</span>
          <span className="text-xs font-mono text-emerald-400 font-bold">{uav.airspeed_kt.toFixed(0)} kt</span>
        </div>
        
        <div className="flex justify-between items-center">
          <span className="text-[10px] font-mono text-[#7a9ab0] uppercase">Throttle</span>
          <span className="text-xs font-mono text-amber-400 font-bold">{uav.throttle_pct.toFixed(0)}%</span>
        </div>
        
        <div className="flex justify-between items-center">
          <span className="text-[10px] font-mono text-[#7a9ab0] uppercase">Flight Phase</span>
          <span className="text-xs font-mono text-accent font-bold uppercase">{uav.phase}</span>
        </div>
        
        <div className="flex justify-between items-center">
          <span className="text-[10px] font-mono text-[#7a9ab0] uppercase">Heading</span>
          <span className="text-xs font-mono text-white font-bold">{uav.heading_deg.toFixed(0)}°</span>
        </div>
      </div>

      {/* GPS Block */}
      <div className="p-4 border-t border-tech bg-black/40">
        <div className="text-[9px] font-mono text-[#7a9ab0] uppercase mb-2">GPS (LAT, LON)</div>
        <div className="flex flex-col gap-1">
          <span className="text-xs font-mono text-emerald-400">23.5931° N</span>
          <span className="text-xs font-mono text-emerald-400">78.9621° E</span>
        </div>
      </div>

      {/* Mini Map placeholder */}
      <div className="h-32 border-t border-tech bg-[#0a1018] relative overflow-hidden flex items-center justify-center">
        <div className="absolute inset-0 opacity-30" style={{ backgroundImage: 'radial-gradient(circle at center, #1a2040 1px, transparent 1px)', backgroundSize: '10px 10px' }} />
        {/* Simple SVG flight path */}
        <svg className="absolute inset-0 w-full h-full" viewBox="0 0 100 100" preserveAspectRatio="none">
          <path d="M 10 90 Q 40 40 90 10" fill="none" stroke="var(--color-accent)" strokeWidth="1.5" strokeDasharray="4 2" />
          <circle cx="90" cy="10" r="3" fill="var(--color-accent)" />
          <circle cx="50" cy="45" r="2" fill="#fff" />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="text-[20px]">✈️</span>
        </div>
        <div className="absolute bottom-2 right-2 text-[8px] font-mono text-[#7a9ab0] bg-black/50 px-1 rounded">10 km</div>
        <div className="absolute top-2 left-2 flex flex-col items-center">
          <span className="text-[8px] font-mono text-white">N</span>
          <div className="w-4 h-4 border border-white rounded-full flex items-center justify-center">
            <div className="w-1 h-1 bg-accent rounded-full" />
          </div>
        </div>
      </div>

    </div>
  )
}

export default UavFlightStatus
