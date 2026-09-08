import React from 'react'
import { useTwinStore } from '../../state/twinStore'
import type { EngineMode } from '../../state/twinStore'

const MODES: { id: EngineMode; label: string; desc: string; color: string }[] = [
  { id: 'normal',     label: 'NORMAL',    desc: 'Realistic',        color: 'var(--color-text-sec)' },
  { id: 'health',     label: 'HEALTH',    desc: 'Component health', color: 'var(--color-ok)' },
  { id: 'diagnostic', label: 'DIAG',      desc: 'X-ray / labels',   color: 'var(--color-accent)' },
]

const EngineModeToggle: React.FC = () => {
  const { engineMode, setEngineMode } = useTwinStore()

  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      gap: 3,
      background: 'rgba(3,3,5,0.88)',
      border: '1px solid var(--color-border-tech)',
      padding: 4,
    }}>
      <div style={{
        fontFamily: 'var(--font-mono)', fontSize: 7, letterSpacing: '0.18em',
        color: 'var(--color-text-dim)', paddingBottom: 3, borderBottom: '1px solid var(--color-border-dim)',
        marginBottom: 2, textAlign: 'center',
      }}>
        VIEW MODE
      </div>
      {MODES.map((m) => {
        const active = engineMode === m.id
        return (
          <button
            key={m.id}
            onClick={() => setEngineMode(m.id)}
            style={{
              fontFamily: 'var(--font-mono)',
              fontSize: 8,
              letterSpacing: '0.14em',
              padding: '4px 10px',
              border: `1px solid ${active ? m.color : 'var(--color-border-dim)'}`,
              background: active ? 'rgba(0,0,0,0.6)' : 'transparent',
              color: active ? m.color : 'var(--color-text-dim)',
              cursor: 'pointer',
              textAlign: 'left',
              transition: 'all 0.12s ease',
              whiteSpace: 'nowrap',
            }}
            title={m.desc}
          >
            {active ? '▶ ' : '  '}{m.label}
          </button>
        )
      })}
    </div>
  )
}

export default EngineModeToggle
