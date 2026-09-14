import React from 'react'
import Header from './Header'

interface DashboardLayoutProps {
  leftHalf: React.ReactNode
  rightHalf: React.ReactNode
  rightSidebar: React.ReactNode
  bottom: React.ReactNode
  children?: React.ReactNode
}

const DashboardLayout: React.FC<DashboardLayoutProps> = ({ leftHalf, rightHalf, rightSidebar, bottom, children }) => {
  return (
    <div className="w-screen h-screen bg-void flex flex-col p-1.5 gap-1.5 text-pri overflow-hidden select-none">
      
      {/* ── Top Row: Header ── */}
      <div className="flex-none h-11">
        <Header />
      </div>

      {/* ── Middle Row: 3 Columns ── */}
      <div className="flex-1 flex gap-1.5 min-h-0">
        
        {/* Left Col: UAV View (~40%) */}
        <section className="flex-[4] relative rounded-lg overflow-hidden border border-border-tech shadow-[0_0_15px_rgba(0,0,0,0.5)]">
          {leftHalf}
        </section>

        {/* Center Col: Engine View (~45%) */}
        <section className="flex-[4.5] relative rounded-lg overflow-hidden border border-border-tech shadow-[0_0_15px_rgba(0,0,0,0.5)]">
          {rightHalf}
        </section>

        {/* Right Col: Right Sidebar (~15%) */}
        <section className="flex-[1.5] relative flex flex-col gap-1.5 min-w-[240px]">
          {rightSidebar}
        </section>

      </div>

      {/* ── Bottom Row: Metric Cards & Bottom Panels ── */}
      <section className="flex-none flex flex-col gap-1.5 h-[190px]">
        {bottom}
      </section>

      {children}
    </div>
  )
}

export default DashboardLayout
