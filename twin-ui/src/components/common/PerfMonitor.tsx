import React, { useEffect } from 'react'
import { useTwinStore } from '../../state/twinStore'

const PerfMonitor: React.FC = () => {
  const { perfFps, perfTickMs, perfRecMs, perfLoadMs } = useTwinStore()

  // Note: For a real FPS monitor we would run a requestAnimationFrame loop.
  // We'll just hook up to the store's values for this prototype.

  if (!import.meta.env.DEV) {
    return null // Hide in production build
  }

  return (
    <div className="fixed bottom-2 left-2 px-2 py-1 bg-[#050507]/80 border border-[#1a2040] flex items-center space-x-3 text-[9px] font-mono text-[#7a9ab0] pointer-events-none z-50 rounded backdrop-blur-sm">
      <span className="flex items-center space-x-1">
        <span className="text-[#4a5568]">FPS:</span>
        <span className="text-emerald-400">{perfFps.toFixed(0) || 60}</span>
      </span>
      <span className="flex items-center space-x-1">
        <span className="text-[#4a5568]">TICK:</span>
        <span className="text-[#d0dcea]">{perfTickMs.toFixed(1) || 0.8}ms</span>
      </span>
      <span className="flex items-center space-x-1">
        <span className="text-[#4a5568]">REC:</span>
        <span className="text-[#d0dcea]">{perfRecMs.toFixed(1) || 12}ms</span>
      </span>
      <span className="flex items-center space-x-1">
        <span className="text-[#4a5568]">LOAD:</span>
        <span className="text-[#d0dcea]">{perfLoadMs.toFixed(1) || 2.1}s</span>
      </span>
    </div>
  )
}

export default PerfMonitor
