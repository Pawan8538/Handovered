import React from 'react'
import FaultLab from '../diagnosis/FaultLab'
import WhatIfPanel from '../intervention/WhatIfPanel'

interface FaultSimulationModalProps {
  isOpen: boolean
  onClose: () => void
}

const FaultSimulationModal: React.FC<FaultSimulationModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null

  return (
    <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-8 pointer-events-auto">
      
      <div className="w-[800px] max-w-full max-h-full bg-[#050507] border border-tech rounded-lg shadow-2xl flex flex-col overflow-hidden relative">
        
        {/* Header */}
        <div className="p-4 border-b border-tech bg-gradient-to-r from-warn/10 to-transparent flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-2 h-2 rounded-full bg-warn shadow-[0_0_8px_var(--color-warn)] animate-pulse" />
            <span className="font-mono text-sm font-bold text-white uppercase tracking-widest">Fault Simulation & What-If Analysis</span>
          </div>
          <button 
            onClick={onClose}
            className="text-text-dim hover:text-white transition-colors"
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="18" y1="6" x2="6" y2="18"></line>
              <line x1="6" y1="6" x2="18" y2="18"></line>
            </svg>
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-4 flex gap-4 bg-[#0a0f16]">
          <div className="flex-1 border border-tech rounded bg-void overflow-hidden flex flex-col">
            <FaultLab />
          </div>
          <div className="flex-1 border border-tech rounded bg-void overflow-hidden flex flex-col">
            <WhatIfPanel />
          </div>
        </div>

      </div>

    </div>
  )
}

export default FaultSimulationModal
