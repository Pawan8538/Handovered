import React, { useRef, useState, useCallback } from 'react'
import { useTwinStore } from '../../state/twinStore'
import type { UavMode } from '../../state/twinStore'

// ── Joystick Gimbal ────────────────────────────────────────────────────────
const Gimbal: React.FC<{
  label: string
  valueX: number
  valueY: number
  labelX?: string
  labelY?: string
  springBack?: boolean
  onChange: (x: number, y: number) => void
}> = ({ label, valueX, valueY, labelX, labelY, springBack = true, onChange }) => {
  const containerRef = useRef<HTMLDivElement>(null)
  const [isDragging, setIsDragging] = useState(false)

  const handlePointerDown = (e: React.PointerEvent) => {
    setIsDragging(true)
    ;(e.target as HTMLElement).setPointerCapture(e.pointerId)
  }

  const handlePointerMove = useCallback((e: React.PointerEvent) => {
    if (!isDragging || !containerRef.current) return
    const rect = containerRef.current.getBoundingClientRect()
    const x = Math.max(-1, Math.min(1, ((e.clientX - rect.left) / rect.width) * 2 - 1))
    const y = Math.max(-1, Math.min(1, -(((e.clientY - rect.top) / rect.height) * 2 - 1)))
    onChange(x, y)
  }, [isDragging, onChange])

  const handlePointerUp = useCallback((e: React.PointerEvent) => {
    setIsDragging(false)
    ;(e.target as HTMLElement).releasePointerCapture(e.pointerId)
    if (springBack) onChange(0, 0)
  }, [springBack, onChange])

  const posX = (valueX + 1) * 50
  const posY = (-valueY + 1) * 50

  return (
    <div className="flex flex-col items-center gap-1">
      <span className="font-mono text-[8px] text-[#3a7090] uppercase tracking-widest">{label}</span>
      <div
        ref={containerRef}
        className="relative w-16 h-16 rounded-full cursor-crosshair select-none"
        style={{
          background: 'radial-gradient(circle at center, #0a1828 60%, #050810 100%)',
          border: '1.5px solid #1a3050',
          boxShadow: 'inset 0 2px 8px rgba(0,0,0,0.8)',
        }}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
      >
        {/* Crosshair */}
        <div className="absolute inset-0 pointer-events-none opacity-15 flex items-center justify-center">
          <div className="w-full h-px bg-cyan-400" />
          <div className="absolute h-full w-px bg-cyan-400" />
        </div>
        {/* Stick nub */}
        <div
          className="absolute w-5 h-5 rounded-full"
          style={{
            left: `${posX}%`,
            top: `${posY}%`,
            transform: 'translate(-50%, -50%)',
            background: 'radial-gradient(circle at 35% 35%, #80b0d0, #2060a0)',
            boxShadow: '0 2px 6px rgba(0,0,0,0.6), 0 0 8px rgba(0,150,255,0.3)',
            transition: isDragging ? 'none' : 'all 0.12s ease-out',
          }}
        />
      </div>
      {(labelX || labelY) && (
        <div className="flex gap-2 text-[7px] font-mono text-[#2a5070]">
          {labelY && <span>↕ {labelY}</span>}
          {labelX && <span>↔ {labelX}</span>}
        </div>
      )}
    </div>
  )
}

// ── Mode Button ────────────────────────────────────────────────────────────
const ModeBtn: React.FC<{
  label: string
  active?: boolean
  color?: string
  onClick: () => void
}> = ({ label, active, color = 'accent', onClick }) => {
  const colorMap: Record<string, string> = {
    accent: active ? '#00d4ff' : '#1a3050',
    green:  active ? '#00cc66' : '#1a3020',
    amber:  active ? '#ffaa00' : '#302010',
    red:    active ? '#ff4444' : '#301010',
  }
  const textMap: Record<string, string> = {
    accent: active ? '#00d4ff' : '#3a6080',
    green:  active ? '#00cc66' : '#2a6040',
    amber:  active ? '#ffaa00' : '#806030',
    red:    active ? '#ff6666' : '#804040',
  }
  return (
    <button
      onClick={onClick}
      className="px-3 py-1.5 rounded font-mono text-[9px] uppercase tracking-wider transition-all duration-150"
      style={{
        background: colorMap[color] + '22',
        border: `1px solid ${colorMap[color]}`,
        color: textMap[color],
        boxShadow: active ? `0 0 8px ${colorMap[color]}44` : 'none',
      }}
    >
      {label}
    </button>
  )
}

// ── Throttle Slider ────────────────────────────────────────────────────────
const ThrottleSlider: React.FC<{
  value: number
  onChange: (v: number) => void
}> = ({ value, onChange }) => {
  const pct = value
  const color = pct > 80 ? '#ff6644' : pct > 60 ? '#ffaa00' : '#00cc88'
  return (
    <div className="flex flex-col items-center gap-1">
      <span className="font-mono text-[8px] text-[#3a7090] uppercase tracking-widest">Throttle</span>
      <div className="relative h-24 w-6 flex items-end justify-center rounded"
        style={{ background: '#050810', border: '1px solid #1a3050' }}>
        <div
          className="w-full rounded-b transition-all duration-100"
          style={{
            height: `${pct}%`,
            background: `linear-gradient(to top, ${color}, ${color}88)`,
            boxShadow: `0 0 6px ${color}55`,
          }}
        />
        {/* Drag handle */}
        <input
          type="range"
          min={0}
          max={100}
          value={pct}
          onChange={e => onChange(Number(e.target.value))}
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
          style={{ writingMode: 'vertical-rl', direction: 'rtl' }}
        />
      </div>
      <span className="font-mono text-[9px] font-bold" style={{ color }}>{pct.toFixed(0)}%</span>
    </div>
  )
}

// ── Main Control Panel ─────────────────────────────────────────────────────
const UavControlPanel: React.FC = () => {
  const { uav, uavMode, flightControls, setUavMode, setFlightControls, setUAV, setUAVPhasePreset } = useTwinStore()

  const handleThrottle = useCallback((v: number) => {
    setFlightControls({ throttle_cmd: v })
    // In manual mode, throttle directly affects UAV state
    if (uavMode === 'manual') {
      setUAV({ throttle_pct: v })
    }
  }, [uavMode, setFlightControls, setUAV])

  const handleLeftStick = useCallback((x: number, y: number) => {
    // Left stick: Y = throttle, X = yaw
    setFlightControls({ yaw_cmd: x, throttle_cmd: Math.max(0, Math.min(100, (y + 1) * 50)) })
    if (uavMode === 'manual') setUAV({ throttle_pct: Math.max(0, Math.min(100, (y + 1) * 50)) })
  }, [uavMode, setFlightControls, setUAV])

  const handleRightStick = useCallback((x: number, y: number) => {
    // Right stick: Y = pitch, X = roll
    setFlightControls({ pitch_cmd: y, roll_cmd: x })
    if (uavMode === 'manual') {
      // Pitch → altitude rate
      const altDelta = y * 200
      setUAV({ altitude_ft: Math.max(500, Math.min(35000, uav.altitude_ft + altDelta)) })
    }
  }, [uavMode, uav.altitude_ft, setFlightControls, setUAV])

  const handleRTL = () => {
    setUavMode('auto')
    setUAVPhasePreset('rtb')
  }

  const handleLand = () => {
    setUavMode('auto')
    setUAVPhasePreset('ground')
  }

  const isManual = uavMode === 'manual'

  return (
    <div
      className="flex gap-4 items-end p-3 rounded-xl"
      style={{
        background: 'rgba(4, 8, 20, 0.92)',
        border: '1px solid #1a3050',
        backdropFilter: 'blur(8px)',
        boxShadow: '0 -4px 20px rgba(0,100,200,0.15)',
      }}
    >
      {/* Throttle Slider */}
      <ThrottleSlider
        value={flightControls.throttle_cmd}
        onChange={handleThrottle}
      />

      {/* Left gimbal — Throttle/Yaw */}
      <Gimbal
        label="Throttle / Yaw"
        valueX={flightControls.yaw_cmd}
        valueY={(flightControls.throttle_cmd / 50) - 1}
        labelX="Yaw"
        labelY="Thr"
        springBack={false}
        onChange={handleLeftStick}
      />

      {/* Center: Mode + Actions */}
      <div className="flex flex-col gap-2 min-w-[160px]">
        {/* Status */}
        <div className="text-center">
          <div className="font-mono text-[8px] text-[#2a5070] uppercase tracking-widest mb-1">Mode</div>
          <div className="flex gap-1 justify-center">
            <ModeBtn
              label="Manual"
              active={isManual}
              color="amber"
              onClick={() => setUavMode('manual' as UavMode)}
            />
            <ModeBtn
              label="Auto"
              active={!isManual}
              color="accent"
              onClick={() => setUavMode('auto' as UavMode)}
            />
          </div>
        </div>

        {/* LCD readout */}
        <div
          className="rounded p-2 flex flex-col gap-1"
          style={{ background: '#020810', border: '1px solid #0a2040' }}
        >
          <div className="grid grid-cols-2 gap-x-3 gap-y-0.5">
            <span className="font-mono text-[8px] text-[#2a5070]">ALT</span>
            <span className="font-mono text-[8px] text-emerald-400 text-right">{uav.altitude_ft.toFixed(0)} ft</span>
            <span className="font-mono text-[8px] text-[#2a5070]">SPD</span>
            <span className="font-mono text-[8px] text-emerald-400 text-right">{uav.airspeed_kt.toFixed(0)} kt</span>
            <span className="font-mono text-[8px] text-[#2a5070]">THR CMD</span>
            <span className="font-mono text-[8px] text-amber-400 text-right">{flightControls.throttle_cmd.toFixed(0)}%</span>
            <span className="font-mono text-[8px] text-[#2a5070]">PHASE</span>
            <span className="font-mono text-[8px] text-accent text-right uppercase">{uav.phase}</span>
          </div>
        </div>

        {/* Phase presets */}
        <div className="grid grid-cols-3 gap-1">
          {(['climb', 'cruise', 'loiter'] as const).map(phase => (
            <ModeBtn key={phase} label={phase.toUpperCase().slice(0,4)} active={uav.phase === phase}
              color={phase === 'climb' ? 'green' : 'accent'}
              onClick={() => { setUavMode('auto'); setUAVPhasePreset(phase) }} />
          ))}
          <ModeBtn label="DESC" active={uav.phase === 'descend'} color="accent"
            onClick={() => { setUavMode('auto'); setUAVPhasePreset('descend') }} />
          <ModeBtn label="RTL" color="amber" active={uav.phase === 'rtb'} onClick={handleRTL} />
          <ModeBtn label="LAND" color="red" active={uav.phase === 'ground'} onClick={handleLand} />
        </div>
      </div>

      {/* Right gimbal — Pitch/Roll */}
      <Gimbal
        label="Pitch / Roll"
        valueX={flightControls.roll_cmd}
        valueY={flightControls.pitch_cmd}
        labelX="Roll"
        labelY="Pitch"
        springBack={true}
        onChange={handleRightStick}
      />
    </div>
  )
}

export default UavControlPanel
