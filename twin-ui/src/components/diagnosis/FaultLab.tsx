import React, { useState } from 'react'
import { useTwinStore } from '../../state/twinStore'
import type { FaultSeverity } from '../../state/twinStore'
import { FAULT_SCENARIOS } from '../../simulation/faultScenarios'

const FaultLab: React.FC = () => {
  const { fault, injectFault, clearFault } = useTwinStore()
  const [selectedSeverity, setSelectedSeverity] = useState<FaultSeverity>('moderate')

  return (
    <div className="w-full h-full flex flex-col p-4 bg-[#090910] border-r border-[#1a2040]">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center space-x-2">
          <span className={`w-2 h-2 rounded-full ${fault.active ? 'bg-red-500 animate-pulse' : 'bg-[#4a5568]'}`} />
          <span className="text-sm font-mono text-[#7a9ab0] uppercase tracking-wider">Fault Lab</span>
        </div>
        {fault.active && (
          <button 
            onClick={clearFault}
            className="px-2 py-1 bg-red-900/30 text-red-500 text-[10px] font-mono border border-red-900/50 rounded hover:bg-red-900/50 transition-colors"
          >
            CLEAR FAULT
          </button>
        )}
      </div>

      <div className="flex space-x-4 mb-4 text-xs">
        {['mild', 'moderate', 'severe'].map((sev) => (
          <label key={sev} className="flex items-center space-x-1 cursor-pointer text-[#d0dcea] font-mono">
            <input 
              type="radio" 
              name="severity" 
              value={sev} 
              checked={selectedSeverity === sev}
              onChange={() => setSelectedSeverity(sev as FaultSeverity)}
              className="accent-red-500"
            />
            <span className="capitalize">{sev}</span>
          </label>
        ))}
      </div>

      <div className="flex-1 overflow-y-auto space-y-2 pr-2 custom-scrollbar">
        {FAULT_SCENARIOS.map((scenario) => {
          const isActive = fault.active && fault.type === scenario.type
          return (
            <button
              key={scenario.type}
              onClick={() => injectFault(scenario.type, selectedSeverity)}
              className={`w-full text-left p-2 border transition-colors flex flex-col ${
                isActive 
                  ? 'border-red-500 bg-red-900/20' 
                  : 'border-[#141428] bg-[#0d0d18] hover:border-[#1a2040]'
              }`}
            >
              <div className="flex items-center space-x-2 mb-1">
                <span className="text-sm">{scenario.icon}</span>
                <span className={`text-xs font-mono font-bold ${isActive ? 'text-red-500' : 'text-[#d0dcea]'}`}>
                  {scenario.label}
                </span>
              </div>
              <span className="text-[10px] text-[#4a5568] font-ui leading-tight">
                {scenario.description}
              </span>
            </button>
          )
        })}
      </div>
    </div>
  )
}

export default FaultLab
