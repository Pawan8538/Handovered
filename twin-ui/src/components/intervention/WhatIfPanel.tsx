import React, { useEffect } from 'react'
import { useTwinStore } from '../../state/twinStore'
import type { CandidateAction } from '../../state/twinStore'
import { generateCandidates } from '../../simulation/recommendationEngine'

const WhatIfPanel: React.FC = () => {
  const { fault, uav, telemetry, candidates, updateCandidates, acceptAction, intervention } = useTwinStore()

  useEffect(() => {
    if (fault.active) {
      const newCandidates = generateCandidates(fault.type, uav, telemetry, 0)
      updateCandidates(newCandidates)
    } else {
      updateCandidates([])
    }
    // We intentionally only run this when fault changes (not every telemetry tick)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fault.active, fault.type])

  if (!fault.active) {
    return (
      <div className="flex-[2] p-4 bg-[#090910]">
         <div className="flex items-center space-x-2 mb-4">
            <span className="w-2 h-2 rounded-full bg-[#4a5568]" />
            <span className="text-sm font-mono text-[#7a9ab0] uppercase tracking-wider">What-If / Intervention</span>
         </div>
         <div className="flex items-center justify-center h-full pb-10">
            <span className="text-[10px] text-[#4a5568] font-mono text-center">
              Phase 6 — What-If Panel<br/>Inject a fault to activate
            </span>
         </div>
      </div>
    )
  }

  return (
    <div className="flex-[2] p-4 bg-[#090910] border-l border-[#1a2040] flex flex-col relative overflow-hidden">
      <div className="absolute top-0 right-0 px-1 py-0.5 bg-red-900/30 text-red-500 text-[9px] font-mono border-b border-l border-red-900/50">
        [SIMULATED VALUES — DEMO MODEL]
      </div>
      
      <div className="flex items-center justify-between mb-4">
         <div className="flex items-center space-x-2">
            <span className="w-2 h-2 rounded-full bg-accent animate-pulse" style={{ backgroundColor: 'var(--color-accent)' }} />
            <span className="text-sm font-mono text-[#7a9ab0] uppercase tracking-wider">What-If Health-Preservation Simulation</span>
         </div>
      </div>

      {intervention.accepted && (
         <div className="mb-4 p-2 bg-emerald-900/20 border border-emerald-500/50 text-emerald-400 text-xs font-mono text-center">
            → INTERVENTION APPLIED
         </div>
      )}

      <div className="flex-1 grid grid-cols-3 gap-2 mt-2">
        {candidates.map((action: CandidateAction) => (
          <div 
            key={action.id} 
            className={`border flex flex-col p-2 transition-all ${action.recommended ? 'border-accent bg-accent/10' : 'border-[#141428] bg-[#0d0d18]'} ${intervention.accepted_action_id === action.id ? 'ring-2 ring-emerald-500' : ''}`}
            style={action.recommended ? { borderColor: 'var(--color-accent)' } : {}}
          >
            <div className="flex justify-between items-start mb-2">
              <span className={`text-xs font-mono font-bold ${action.recommended ? 'text-accent' : 'text-[#d0dcea]'}`} style={action.recommended ? { color: 'var(--color-accent)' } : {}}>
                {action.label} {action.recommended && '★'}
              </span>
            </div>
            
            <div className="space-y-1 mt-auto">
              <div className="flex justify-between text-[9px] font-mono">
                <span className="text-[#4a5568]">Max CHT:</span>
                <span className={action.predicted_cht_max > 200 ? 'text-red-400' : 'text-emerald-400'}>
                  {action.predicted_cht_max.toFixed(0)}°C
                </span>
              </div>
              <div className="flex justify-between text-[9px] font-mono">
                <span className="text-[#4a5568]">Health:</span>
                <span className={action.health_delta > 0 ? 'text-emerald-400' : 'text-[#d0dcea]'}>
                  {action.predicted_health_pct.toFixed(0)}%
                </span>
              </div>
              <div className="flex justify-between text-[9px] font-mono">
                <span className="text-[#4a5568]">Degradation:</span>
                <span className={action.degradation_delta_pct < 0 ? 'text-emerald-400' : 'text-[#d0dcea]'}>
                  {action.predicted_degradation_rate.toFixed(1)}%/hr
                </span>
              </div>
              <div className="flex justify-between text-[9px] font-mono">
                <span className="text-[#4a5568]">Mission:</span>
                <span className={action.predicted_mission_pct > 80 ? 'text-emerald-400' : 'text-red-400'}>
                  {action.predicted_mission_pct.toFixed(0)}%
                </span>
              </div>
            </div>

            <button 
              disabled={intervention.accepted}
              onClick={() => acceptAction(action.id)}
              className={`mt-3 w-full py-1 text-[10px] font-mono uppercase tracking-wider transition-colors ${
                intervention.accepted 
                ? 'bg-[#1a2040] text-[#4a5568] cursor-not-allowed'
                : action.recommended 
                  ? 'bg-accent/20 text-accent hover:bg-accent hover:text-[#050507] border border-accent' 
                  : 'bg-[#1a2040] text-[#7a9ab0] hover:bg-[#2a3050]'
              }`}
              style={action.recommended && !intervention.accepted ? { borderColor: 'var(--color-accent)', color: 'var(--color-accent)' } : {}}
            >
              {intervention.accepted_action_id === action.id ? 'ACCEPTED' : 'ACCEPT'}
            </button>
          </div>
        ))}
      </div>
    </div>
  )
}

export default WhatIfPanel
