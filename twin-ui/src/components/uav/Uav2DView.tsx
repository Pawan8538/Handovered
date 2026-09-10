import React from 'react'
import { useTwinStore } from '../../state/twinStore'

const Uav2DView: React.FC = () => {
  const { uav } = useTwinStore()

  // Animate UAV position based on simTick or just a simple pulse for now
  const { simTick } = useTwinStore()
  
  // Calculate relative position based on tick for simple animation
  const uavX = 20 + ((simTick % 100) / 100) * 10
  const uavY = 20 + Math.sin(simTick * 0.1) * 2

  return (
    <div className="flex-1 flex flex-col items-center justify-center border border-[#1a2040] rounded bg-[#090910] relative overflow-hidden p-2">
      <svg width="100%" height="80" viewBox="0 0 100 60" fill="none">
        {/* Route Line */}
        <line x1="0" y1="30" x2="100" y2="30" stroke="#1a2040" strokeWidth="1" strokeDasharray="4 4" />
        
        {/* UAV Group */}
        <g transform={`translate(${uavX}, ${uavY}) scale(0.6)`}>
          <path d="M30 20 L10 25 L30 22 L50 25 Z" fill="#00d4ff" stroke="#00d4ff" strokeWidth="0.8"/>
          <path d="M30 20 L26 10 L30 21 L34 10 Z" fill="#0066cc" stroke="#0066cc" strokeWidth="0.8"/>
          <path d="M28 22 L22 30 L30 23 L38 30 L32 22" fill="#0066cc" stroke="#00d4ff" strokeWidth="0.6"/>
          <circle cx="30" cy="20" r="1.5" fill="#fff" />
        </g>
      </svg>
      
      <div className="absolute top-2 left-2 flex flex-col space-y-1">
        <div className="text-[9px] font-mono text-[#7a9ab0] uppercase tracking-wider">Alt</div>
        <div className="text-xs font-mono text-emerald-400">{uav.altitude_ft} ft</div>
      </div>
      
      <div className="absolute top-2 right-2 flex flex-col space-y-1 items-end">
        <div className="text-[9px] font-mono text-[#7a9ab0] uppercase tracking-wider">Speed</div>
        <div className="text-xs font-mono text-emerald-400">{uav.airspeed_kt.toFixed(0)} kt</div>
      </div>
      
      <div className="absolute bottom-2 left-2 flex flex-col space-y-1">
        <div className="text-[9px] font-mono text-[#7a9ab0] uppercase tracking-wider">Phase</div>
        <div className="text-xs font-mono text-accent uppercase">{uav.phase}</div>
      </div>
      
      <div className="absolute bottom-2 right-2 flex flex-col space-y-1 items-end">
        <div className="text-[9px] font-mono text-[#7a9ab0] uppercase tracking-wider">Throttle</div>
        <div className="text-xs font-mono text-amber-400">{uav.throttle_pct.toFixed(0)}%</div>
      </div>
    </div>
  )
}

export default Uav2DView
