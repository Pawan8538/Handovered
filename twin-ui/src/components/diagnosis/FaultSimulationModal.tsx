import React from 'react'
import ReactDOM from 'react-dom'
import FaultLab from '../diagnosis/FaultLab'
import WhatIfPanel from '../intervention/WhatIfPanel'

interface FaultSimulationModalProps {
  isOpen: boolean
  onClose: () => void
}

const FaultSimulationModal: React.FC<FaultSimulationModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null

  return ReactDOM.createPortal(
    <div
      className="fixed inset-0 z-[9999] bg-black/30 backdrop-blur-[2px] flex justify-end items-start pt-14 pr-4"
      style={{ pointerEvents: 'auto' }}
    >
      <div
        className="w-[35vw] h-[40vh] min-w-[450px] min-h-[300px] bg-[#050507] border border-[#1a2535] rounded-lg shadow-2xl flex flex-col overflow-hidden relative"
      >
        {/* Header */}
        <div className="flex-none p-4 border-b border-[#1a2535] bg-gradient-to-r from-[#302010] to-transparent flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-2 h-2 rounded-full bg-warn shadow-[0_0_8px_var(--color-warn)] animate-pulse" />
            <span className="font-mono text-sm font-bold text-white uppercase tracking-widest">Fault Simulation &amp; What-If Analysis</span>
          </div>
          <button
            onClick={onClose}
            className="text-[#6a8090] hover:text-white transition-colors p-1"
            aria-label="Close"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="18" y1="6" x2="6" y2="18"></line>
              <line x1="6" y1="6" x2="18" y2="18"></line>
            </svg>
          </button>
        </div>

        {/* Content: side-by-side FaultLab + WhatIfPanel */}
        <div className="flex-1 flex overflow-hidden">
          <div className="flex-[1] border-r border-[#1a2535] overflow-y-auto">
            <FaultLab />
          </div>
          <div className="flex-[2] overflow-y-auto">
            <WhatIfPanel />
          </div>
        </div>
      </div>
    </div>,
    document.body
  )
}

export default FaultSimulationModal
