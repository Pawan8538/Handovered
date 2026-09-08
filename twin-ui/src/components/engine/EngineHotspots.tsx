import React from 'react'
import { Html } from '@react-three/drei'
import { useTwinStore } from '../../state/twinStore'
import { HOTSPOTS } from '../../data/engineComponentMap'

const EngineHotspots: React.FC = () => {
  const { engineMode, telemetry, uav } = useTwinStore()

  if (engineMode === 'normal') return null // Hide in normal mode

  return (
    <>
      {HOTSPOTS.map((spot) => {
        // CHT is just an example, but we'll show it based on mode
        const isDiag = engineMode === 'diagnostic'
        // Mock a CHT value from telemetry for now
        const mockCht = Math.round(150 + (uav.throttle_pct * 0.5))

        return (
          <Html key={spot.id} position={spot.position} center zIndexRange={[100, 0]}>
            <div style={{
              background: 'rgba(5, 10, 15, 0.85)',
              border: `1px solid var(--color-${isDiag ? 'accent' : 'ok'})`,
              padding: '2px 6px',
              fontFamily: 'var(--font-mono)',
              fontSize: '8px',
              color: `var(--color-${isDiag ? 'accent' : 'ok'})`,
              whiteSpace: 'nowrap',
              pointerEvents: 'none',
              transform: 'translate3d(0,0,0)',
              boxShadow: '0 0 10px rgba(0,0,0,0.5)',
            }}>
              {spot.label} {isDiag && `· ${mockCht}°C`}
            </div>
          </Html>
        )
      })}
    </>
  )
}

export default EngineHotspots
