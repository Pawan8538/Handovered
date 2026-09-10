import React from 'react'
import { useTwinStore } from '../../state/twinStore'

const DiagnosisCard: React.FC = () => {
  const { fault, telemetry } = useTwinStore()

  if (!fault.active) return null

  // Format fault label
  const faultLabel = fault.type.replace(/_/g, ' ').toUpperCase()

  return (
    <div className="flex flex-col p-3 bg-[#0d0d18] border border-red-500/50 mt-4 relative overflow-hidden">
      <div className="absolute top-0 right-0 px-1 py-0.5 bg-red-900/30 text-red-500 text-[9px] font-mono border-b border-l border-red-900/50">
        AI DIAGNOSIS
      </div>
      
      <div className="mb-2 mt-2">
        <div className="text-red-500 font-bold text-xs font-mono mb-1 flex items-center space-x-1">
          <span>⚠ FAULT:</span>
          <span className="text-[#d0dcea]">{faultLabel}</span>
        </div>
        <div className="text-[10px] text-[#7a9ab0] font-mono flex justify-between">
          <span>Confidence:</span>
          <span>{telemetry.fault_confidence_pct.toFixed(0)}% [SIM]</span>
        </div>
        <div className="text-[10px] text-[#7a9ab0] font-mono flex justify-between">
          <span>Severity:</span>
          <span className="uppercase text-amber-500">{fault.severity}</span>
        </div>
      </div>

      <div className="h-px bg-[#1a2040] w-full my-2" />

      <div className="space-y-1">
        <div className="flex justify-between items-center text-[10px] font-mono">
          <span className="text-[#4a5568]">DEGRADATION:</span>
          <span className="text-red-400">-{telemetry.degradation_rate_pct_hr.toFixed(1)}%/hr</span>
        </div>
        <div className="flex justify-between items-center text-[10px] font-mono">
          <span className="text-[#4a5568]">RUL PROXY:</span>
          <span className="text-amber-400">
             {telemetry.rul_lower_hr < 100 ? `${telemetry.rul_lower_hr.toFixed(1)} - ${telemetry.rul_upper_hr.toFixed(1)} hr` : 'NOMINAL'} 
             <span className="text-[#4a5568] ml-1">[EST]</span>
          </span>
        </div>
        <div className="flex justify-between items-center text-[10px] font-mono">
          <span className="text-[#4a5568]">MISSION PROB:</span>
          <span className={telemetry.mission_completion_pct < 80 ? 'text-red-400' : 'text-emerald-400'}>
             {telemetry.mission_completion_pct.toFixed(0)}%
          </span>
        </div>
      </div>

      <div className="h-px bg-[#1a2040] w-full my-2" />
      
      <div className="text-[9px] text-[#7a9ab0] font-ui italic">
        Recommendation: {telemetry.recommendation}
      </div>
    </div>
  )
}

export default DiagnosisCard
