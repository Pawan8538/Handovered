import React from 'react'

// Placeholder panels — will be replaced in subsequent phases

export const LeftPanelPlaceholder: React.FC = () => (
  <div style={{ padding: 8, display: 'flex', flexDirection: 'column', gap: 6, height: '100%' }}>
    <div className="section-header">
      <span className="status-dot off" />
      <span className="section-title">UAV 2D View</span>
    </div>
    <div style={{
      flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center',
      border: '1px dashed var(--color-border-dim)', borderRadius: 2,
      flexDirection: 'column', gap: 6,
    }}>
      <svg width="60" height="40" viewBox="0 0 60 40" fill="none">
        {/* Simple fixed-wing UAV silhouette */}
        <path d="M30 20 L10 25 L30 22 L50 25 Z" fill="var(--color-accent-dim)" stroke="var(--color-accent)" strokeWidth="0.8"/>
        <path d="M30 20 L26 10 L30 21 L34 10 Z" fill="var(--color-accent-dim)" stroke="var(--color-accent)" strokeWidth="0.8"/>
        <path d="M28 22 L22 30 L30 23 L38 30 L32 22" fill="var(--color-accent-dim)" stroke="var(--color-accent)" strokeWidth="0.6"/>
        <circle cx="30" cy="20" r="1.5" fill="var(--color-accent)" />
      </svg>
      <span className="label-tech" style={{ fontSize: 8 }}>Phase 7 — UAV Controls</span>
    </div>
  </div>
)

export const RightPanelPlaceholder: React.FC = () => (
  <div style={{ padding: 8, display: 'flex', flexDirection: 'column', gap: 6, height: '100%' }}>
    <div className="section-header">
      <span className="status-dot live" />
      <span className="section-title">Engine Health</span>
    </div>
    {['Cooling', 'Lubrication', 'Turbo/Boost', 'Controls', 'Sensors'].map((sys) => (
      <div key={sys} style={{ padding: '6px 8px', background: 'var(--color-surface)', border: '1px solid var(--color-border-dim)' }}>
        <div className="flex justify-between" style={{ marginBottom: 4 }}>
          <span className="label-tech">{sys}</span>
          <span className="value-sm health-ok">96%</span>
        </div>
        <div className="health-bar">
          <div className="health-bar-fill" style={{ width: '96%', background: 'var(--color-ok)' }} />
        </div>
      </div>
    ))}
    <div style={{ marginTop: 'auto', padding: '6px 8px', background: 'var(--color-crit-dim)', border: '1px solid var(--color-border-dim)' }}>
      <span className="label-tech" style={{ fontSize: 8, color: 'var(--color-text-dim)' }}>Phase 2–6 — Health & Diagnosis</span>
    </div>
  </div>
)

export const BottomPanelPlaceholder: React.FC = () => (
  <div style={{ display: 'flex', width: '100%', height: '100%' }}>
    {/* Telemetry charts slot */}
    <div style={{ flex: 2, borderRight: '1px solid var(--color-border-tech)', padding: 8 }}>
      <div className="section-header" style={{ marginBottom: 6 }}>
        <span className="status-dot live" />
        <span className="section-title">Telemetry Trends</span>
        <span className="sim-badge" style={{ marginLeft: 'auto' }}>SIM</span>
      </div>
      <div style={{ display: 'flex', gap: 8, height: 'calc(100% - 32px)', alignItems: 'center', justifyContent: 'center' }}>
        <span className="label-tech" style={{ fontSize: 8 }}>Phase 3 — Charts load here</span>
      </div>
    </div>

    {/* Fault lab slot */}
    <div style={{ flex: 1, borderRight: '1px solid var(--color-border-tech)', padding: 8 }}>
      <div className="section-header" style={{ marginBottom: 6 }}>
        <span className="status-dot off" />
        <span className="section-title">Fault Lab</span>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 4, padding: '4px 0' }}>
        {['Cooling', 'Injector', 'Oil Press.', 'Turbo', 'Sensor'].map((f) => (
          <button key={f} className="btn" style={{ textAlign: 'left', fontSize: 9 }}>
            ⚠ {f}
          </button>
        ))}
      </div>
    </div>

    {/* What-If slot */}
    <div style={{ flex: 2, padding: 8 }}>
      <div className="section-header" style={{ marginBottom: 6 }}>
        <span className="status-dot off" />
        <span className="section-title">What-If / Intervention</span>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: 'calc(100% - 32px)' }}>
        <span className="label-tech" style={{ fontSize: 8, textAlign: 'center' }}>
          Phase 6 — What-If panel<br/>Inject a fault to activate
        </span>
      </div>
    </div>
  </div>
)

export const CenterPanelPlaceholder: React.FC = () => (
  <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: 12 }}>
    <div style={{
      border: '1px solid var(--color-border-tech)',
      padding: '8px 20px',
      fontFamily: 'var(--font-mono)',
      fontSize: 10,
      letterSpacing: '0.18em',
      color: 'var(--color-accent)',
    }}>
      LOADING ENGINE MODEL…
    </div>
    <span className="label-tech" style={{ fontSize: 8 }}>Phase 1 — Rotax 915 FBX viewer</span>
  </div>
)
