import React from 'react'
import Header from './Header'

interface DashboardLayoutProps {
  leftHalf: React.ReactNode
  rightHalf: React.ReactNode
  bottom: React.ReactNode
  children?: React.ReactNode
}

const DashboardLayout: React.FC<DashboardLayoutProps> = ({ leftHalf, rightHalf, bottom, children }) => {
  return (
    <div className="dashboard-grid">
      {/* Header */}
      <Header />

      {/* Left 50% — UAV View */}
      <section
        className="area-uav bg-void relative flex flex-col"
      >
        {leftHalf}
      </section>

      {/* Right 50% — Engine View */}
      <section
        className="area-engine bg-void relative flex flex-col"
      >
        {rightHalf}
      </section>

      {/* Bottom Dashboard */}
      <section
        className="area-bottom bg-panel flex flex-col"
      >
        {bottom}
      </section>

      {children}
    </div>
  )
}

export default DashboardLayout
