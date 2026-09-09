import React, { useEffect } from 'react'
import DashboardLayout from './components/layout/DashboardLayout'
import LeftPanel from './components/layout/LeftPanel'
import RightPanel from './components/dashboard/RightPanel'
import EngineScene from './components/engine/EngineScene'
import BottomPanel from './components/layout/BottomPanel'
import PerfMonitor from './components/common/PerfMonitor'
import { useTwinStore } from './state/twinStore'
import { useTelemetryLoop } from './simulation/useTelemetryLoop'
import { useDemoRunner } from './simulation/useDemoRunner'

const App: React.FC = () => {
  const { setSimRunning } = useTwinStore()
  useTelemetryLoop()
  useDemoRunner()

  useEffect(() => {
    setSimRunning(true)
    return () => setSimRunning(false)
  }, [setSimRunning])

  return (
    <DashboardLayout
      left={<LeftPanel />}
      center={<EngineScene />}
      right={<RightPanel />}
      bottom={<BottomPanel />}
    >
      <PerfMonitor />
    </DashboardLayout>
  )
}

export default App
