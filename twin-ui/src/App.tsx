import React, { useEffect } from 'react'
import DashboardLayout from './components/layout/DashboardLayout'
import UavScene from './components/uav/UavScene'
import EngineScene from './components/engine/EngineScene'
import EngineRightSidebar from './components/layout/EngineRightSidebar'
import BottomPanel from './components/layout/BottomPanel'
import { useTwinStore } from './state/twinStore'
import { useTelemetryLoop } from './simulation/useTelemetryLoop'
import { useDemoRunner } from './simulation/useDemoRunner'
import { useFaultBeep } from './simulation/useFaultBeep'

const App: React.FC = () => {
  const { setSimRunning } = useTwinStore()
  useTelemetryLoop()
  useDemoRunner()
  useFaultBeep()

  useEffect(() => {
    setSimRunning(true)
    return () => setSimRunning(false)
  }, [setSimRunning])

  return (
    <DashboardLayout
      leftHalf={<UavScene />}
      rightHalf={<EngineScene />}
      rightSidebar={<EngineRightSidebar />}
      bottom={<BottomPanel />}
    />
  )
}

export default App
