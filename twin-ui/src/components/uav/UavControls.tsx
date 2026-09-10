import React from 'react'
import { useTwinStore } from '../../state/twinStore'
import type { FlightPhase } from '../../state/twinStore'

const UavControls: React.FC = () => {
  const { uav, setUAV, setUAVPhasePreset } = useTwinStore()

  const handleAltChange = (delta: number) => {
    setUAV({ altitude_ft: Math.max(0, Math.min(30000, uav.altitude_ft + delta)) })
  }

  const handleThrottleChange = (delta: number) => {
    setUAV({ throttle_pct: Math.max(0, Math.min(100, uav.throttle_pct + delta)) })
  }

  const phases: FlightPhase[] = ['climb', 'cruise', 'loiter', 'descend', 'rtb']

  return (
    <div className="flex flex-col space-y-4 mt-4 p-2 bg-[#0d0d18] border border-[#1a2040] rounded">
      <div className="text-[10px] font-mono text-[#7a9ab0] uppercase tracking-wider mb-2 text-center">Manual Overrides</div>
      
      <div className="flex justify-between space-x-2">
        <div className="flex flex-col space-y-2 flex-1">
          <button onClick={() => handleAltChange(1000)} className="btn-tech">▲ ALT +1k</button>
          <button onClick={() => handleAltChange(-1000)} className="btn-tech">▼ ALT -1k</button>
        </div>
        <div className="flex flex-col space-y-2 flex-1">
          <button onClick={() => handleThrottleChange(10)} className="btn-tech">▲ THR +10</button>
          <button onClick={() => handleThrottleChange(-10)} className="btn-tech">▼ THR -10</button>
        </div>
      </div>

      <div className="h-px bg-[#1a2040] w-full my-1" />
      
      <div className="text-[10px] font-mono text-[#7a9ab0] uppercase tracking-wider mb-1 text-center">Mission Phase</div>
      <div className="grid grid-cols-2 gap-2">
        {phases.map(phase => (
          <button 
            key={phase} 
            onClick={() => setUAVPhasePreset(phase)}
            className={`py-1 px-2 text-[9px] font-mono uppercase tracking-wider transition-colors border ${
              uav.phase === phase 
                ? 'bg-accent/20 text-accent border-accent' 
                : 'bg-[#090910] text-[#7a9ab0] border-[#1a2040] hover:border-[#4a5568]'
            }`}
          >
            {phase}
          </button>
        ))}
      </div>
    </div>
  )
}

export default UavControls
