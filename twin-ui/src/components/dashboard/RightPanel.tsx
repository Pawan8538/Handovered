import React from 'react'
import { useTwinStore } from '../../state/twinStore'
import { COMPONENT_MAP } from '../../data/engineComponentMap'
import type { EngineSystem } from '../../data/engineComponentMap'
import DiagnosisCard from '../diagnosis/DiagnosisCard'

const RightPanel: React.FC = () => {
  const { selectedComponent, telemetry, engineMode } = useTwinStore()

  // Find component definition
  const compKey = selectedComponent 
    ? Object.keys(COMPONENT_MAP).find(k => k.toLowerCase() === selectedComponent.toLowerCase())
    : undefined
  const compDef = compKey ? COMPONENT_MAP[compKey] : null

  // Map system to health percentage
  const getSystemHealth = (sys: EngineSystem) => {
    switch (sys) {
      case 'cooling':     return telemetry.cooling_health_pct
      case 'lubrication': return telemetry.lubrication_health_pct
      case 'turbo':       return telemetry.turbo_health_pct
      case 'controls':    return telemetry.controls_health_pct
      case 'sensors':     return telemetry.sensors_health_pct
      case 'engine':
      case 'transmission':
      default:            return telemetry.overall_health_pct
    }
  }

  // Determine color class based on health
  const getHealthColorClass = (pct: number) => {
    if (pct >= 75) return 'var(--color-ok)'
    if (pct >= 50) return '#ffaa00' // Amber
    return 'var(--color-crit)'
  }

  // Component Detail View
  if (compDef && selectedComponent) {
    const health = getSystemHealth(compDef.system)
    const color = getHealthColorClass(health)

    return (
      <div style={{ padding: 8, display: 'flex', flexDirection: 'column', gap: 12, height: '100%' }}>
        <div className="section-header">
          <span className="status-dot live" />
          <span className="section-title">Component Data</span>
        </div>

        <div style={{ padding: '8px 10px', background: 'var(--color-surface)', border: `1px solid ${color}` }}>
          <div style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--color-text)', marginBottom: 2 }}>
            {compDef.label.toUpperCase()}
          </div>
          <div style={{ fontFamily: 'var(--font-mono)', fontSize: 8, color: 'var(--color-accent)' }}>
            SYS: {compDef.system.toUpperCase()} | ID: {selectedComponent}
          </div>
        </div>

        <div style={{ padding: '8px 10px', background: 'var(--color-surface)', border: '1px solid var(--color-border-dim)' }}>
          <div className="flex justify-between" style={{ marginBottom: 4 }}>
            <span className="label-tech">HEALTH STATUS</span>
            <span className="value-sm" style={{ color }}>{health.toFixed(1)}%</span>
          </div>
          <div className="health-bar">
            <div className="health-bar-fill" style={{ width: `${health}%`, background: color }} />
          </div>
        </div>

        <div style={{ padding: '8px 10px', background: 'var(--color-surface)', border: '1px solid var(--color-border-dim)' }}>
          <div className="label-tech" style={{ marginBottom: 4 }}>DESCRIPTION</div>
          <div style={{ fontSize: 10, color: 'var(--color-text-dim)', lineHeight: 1.4 }}>
            {compDef.description}
          </div>
        </div>

        {compDef.faultSystems.length > 0 && (
          <div style={{ padding: '8px 10px', background: 'rgba(255, 60, 60, 0.1)', border: '1px solid var(--color-crit-dim)' }}>
            <div className="label-tech" style={{ color: 'var(--color-crit)' }}>VULNERABILITIES</div>
            <ul style={{ margin: '4px 0 0 12px', padding: 0, fontSize: 9, color: 'var(--color-text-dim)' }}>
              {compDef.faultSystems.map(f => (
                <li key={f}>{f.toUpperCase().replace('_', ' ')}</li>
              ))}
            </ul>
          </div>
        )}

        <div style={{ marginTop: 'auto', textAlign: 'center' }}>
          <span className="label-tech" style={{ fontSize: 8, color: 'var(--color-text-dim)' }}>
            Click background to clear selection
          </span>
        </div>
      </div>
    )
  }

  // Overview View
  const systems: { label: string; sys: EngineSystem }[] = [
    { label: 'Cooling', sys: 'cooling' },
    { label: 'Lubrication', sys: 'lubrication' },
    { label: 'Turbo/Boost', sys: 'turbo' },
    { label: 'Controls', sys: 'controls' },
    { label: 'Sensors', sys: 'sensors' },
  ]

  return (
    <div style={{ padding: 8, display: 'flex', flexDirection: 'column', gap: 6, height: '100%' }}>
      <div className="section-header">
        <span className="status-dot live" />
        <span className="section-title">Engine Health</span>
      </div>
      
      {systems.map(({ label, sys }) => {
        const health = getSystemHealth(sys)
        const color = getHealthColorClass(health)
        return (
          <div key={sys} style={{ padding: '6px 8px', background: 'var(--color-surface)', border: '1px solid var(--color-border-dim)' }}>
            <div className="flex justify-between" style={{ marginBottom: 4 }}>
              <span className="label-tech">{label.toUpperCase()}</span>
              <span className="value-sm" style={{ color }}>{health.toFixed(1)}%</span>
            </div>
            <div className="health-bar">
              <div className="health-bar-fill" style={{ width: `${health}%`, background: color }} />
            </div>
          </div>
        )
      })}
      
      <div style={{ marginTop: 'auto', padding: '6px 8px', background: 'var(--color-surface)', border: '1px dashed var(--color-border-dim)' }}>
        <span className="label-tech" style={{ fontSize: 8, color: 'var(--color-text-dim)', textAlign: 'center', display: 'block' }}>
          Click an engine component to view details
        </span>
      </div>

      <DiagnosisCard />
    </div>
  )
}

export default RightPanel
