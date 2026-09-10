import React from 'react'
import Header from './Header'

interface DashboardLayoutProps {
  left: React.ReactNode
  center: React.ReactNode
  right: React.ReactNode
  bottom: React.ReactNode
  children?: React.ReactNode
}

const DashboardLayout: React.FC<DashboardLayoutProps> = ({ left, center, right, bottom, children }) => {
  return (
    <div className="dashboard-grid">
      {/* Header */}
      <Header />

      {/* Left panel — UAV + Controls */}
      <aside
        className="area-left panel-bracket"
        style={{
          background: 'var(--color-panel)',
          borderRight: '1px solid var(--color-border-tech)',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
        }}
      >
        {left}
      </aside>

      {/* Center — Engine viewport */}
      <main
        className="area-center"
        style={{ background: 'var(--color-void)', position: 'relative' }}
      >
        {center}
      </main>

      {/* Right panel — Health + Diagnosis */}
      <aside
        className="area-right panel-bracket"
        style={{
          background: 'var(--color-panel)',
          borderLeft: '1px solid var(--color-border-tech)',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
        }}
      >
        {right}
      </aside>

      <section
        className="area-bottom"
        style={{
          background: 'var(--color-panel)',
          borderTop: '1px solid var(--color-border-tech)',
          display: 'flex',
          overflow: 'hidden',
        }}
      >
        {bottom}
      </section>

      {children}
    </div>
  )
}

export default DashboardLayout
