import React, { useRef, useState, useEffect } from 'react'
import { useTwinStore } from '../../state/twinStore'

const Gimbal: React.FC<{
  valueX: number // -1 to 1
  valueY: number // -1 to 1
  onChange?: (x: number, y: number) => void
  label?: string
}> = ({ valueX, valueY, onChange, label }) => {
  const containerRef = useRef<HTMLDivElement>(null)
  const [isDragging, setIsDragging] = useState(false)

  const handlePointerDown = (e: React.PointerEvent) => {
    if (!onChange) return
    setIsDragging(true)
    ;(e.target as HTMLElement).setPointerCapture(e.pointerId)
  }

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!isDragging || !onChange || !containerRef.current) return
    const rect = containerRef.current.getBoundingClientRect()
    const x = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width))
    const y = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height))
    onChange(x * 2 - 1, -(y * 2 - 1)) // Map to -1 to 1, invert Y
  }

  const handlePointerUp = (e: React.PointerEvent) => {
    if (!onChange) return
    setIsDragging(false)
    ;(e.target as HTMLElement).releasePointerCapture(e.pointerId)
    // Optional: spring back to center
  }

  // Map -1..1 to 0..100% for CSS positioning
  const posX = (valueX + 1) * 50
  const posY = (-valueY + 1) * 50

  return (
    <div className="flex flex-col items-center gap-2">
      <div 
        ref={containerRef}
        className="relative w-20 h-20 bg-gradient-to-br from-[#050508] to-[#1a2040] rounded-full border-2 border-[#0a1018] shadow-[inset_0_4px_10px_rgba(0,0,0,0.8)]"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
      >
        {/* Crosshair marking */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-20">
          <div className="w-full h-[1px] bg-white" />
          <div className="absolute h-full w-[1px] bg-white" />
        </div>
        
        {/* Stick nub */}
        <div 
          className="absolute w-6 h-6 -ml-3 -mt-3 rounded-full bg-gradient-to-br from-gray-300 to-gray-600 shadow-[0_4px_8px_rgba(0,0,0,0.5)] border border-gray-400 cursor-pointer"
          style={{ left: `${posX}%`, top: `${posY}%`, transition: isDragging ? 'none' : 'all 0.1s ease-out' }}
        />
      </div>
      {label && <span className="font-mono text-[9px] text-[#7a9ab0]">{label}</span>}
    </div>
  )
}

const UavRemoteControl: React.FC = () => {
  const { uav, updateUavState } = useTwinStore()

  // Left stick Y = Throttle (0 to 100), map to -1 to 1
  const leftY = (uav.throttle_pct / 50) - 1
  // Right stick Y = Altitude (0 to 25000), map to -1 to 1 roughly
  const rightY = (uav.altitude_ft / 12500) - 1

  const handleThrottleChange = (x: number, y: number) => {
    // y is -1 to 1. Map to 0 to 100.
    const throttle = Math.max(0, Math.min(100, (y + 1) * 50))
    updateUavState({ throttle_pct: throttle })
  }

  const handleAltitudeChange = (x: number, y: number) => {
    // y is -1 to 1. Map to 0 to 25000.
    const alt = Math.max(0, Math.min(25000, (y + 1) * 12500))
    updateUavState({ altitude_ft: alt })
  }

  return (
    <div className="bg-[#11131a] border-t border-x border-[#2a3040] rounded-t-xl shadow-2xl p-4 flex gap-6 items-center w-[480px]">
      
      {/* Left Gimbal (Throttle/Yaw) */}
      <Gimbal valueX={0} valueY={leftY} onChange={handleThrottleChange} label="THROTTLE / YAW" />

      {/* Center LCD & Buttons */}
      <div className="flex-1 flex flex-col gap-3">
        <div className="flex justify-between items-center px-1">
          <span className="font-mono text-[10px] text-accent tracking-widest uppercase">UAV Remote Control</span>
          <span className="font-mono text-[9px] text-emerald-400">LINK: CONNECTED</span>
        </div>

        {/* LCD Screen */}
        <div className="bg-[#030914] border border-accent/30 rounded p-2 flex flex-col gap-1 shadow-[inset_0_0_10px_rgba(0,200,240,0.1)]">
          <div className="flex justify-between border-b border-accent/20 pb-1 mb-1">
            <span className="font-mono text-[10px] text-[#7a9ab0]">UAV</span>
            <span className="font-mono text-[10px] text-accent">ID: HERO-915</span>
          </div>
          <div className="grid grid-cols-2 gap-x-4 gap-y-1">
            <span className="font-mono text-[10px] text-[#7a9ab0]">ALT</span>
            <span className="font-mono text-[10px] text-emerald-300 text-right">{uav.altitude_ft.toFixed(0)} ft</span>
            <span className="font-mono text-[10px] text-[#7a9ab0]">SPD</span>
            <span className="font-mono text-[10px] text-emerald-300 text-right">{uav.airspeed_kt.toFixed(0)} kt</span>
            <span className="font-mono text-[10px] text-[#7a9ab0]">HDG</span>
            <span className="font-mono text-[10px] text-emerald-300 text-right">{uav.heading_deg.toFixed(0)}°</span>
            <span className="font-mono text-[10px] text-[#7a9ab0]">MODE</span>
            <span className="font-mono text-[10px] text-accent text-right uppercase">{uav.phase}</span>
          </div>
        </div>

        {/* Flight Mode Switches */}
        <div className="flex justify-between gap-2 mt-1">
          <button className="flex-1 bg-[#1a2030] hover:bg-[#2a3040] border border-[#2a3040] rounded py-1 font-mono text-[9px] text-[#7a9ab0] transition-colors">
            MANUAL
          </button>
          <button className="flex-1 bg-accent/20 border border-accent/50 rounded py-1 font-mono text-[9px] text-accent transition-colors">
            AUTO
          </button>
          <button className="flex-1 bg-[#1a2030] hover:bg-[#2a3040] border border-[#2a3040] rounded py-1 font-mono text-[9px] text-[#7a9ab0] transition-colors">
            RTL
          </button>
        </div>
      </div>

      {/* Right Gimbal (Pitch/Roll) */}
      <Gimbal valueX={0} valueY={rightY} onChange={handleAltitudeChange} label="PITCH / ROLL" />

    </div>
  )
}

export default UavRemoteControl
