import React, { useEffect } from 'react'
import DashboardLayout from './components/layout/DashboardLayout'
import {
  LeftPanelPlaceholder,
  BottomPanelPlaceholder,
} from './components/layout/Placeholders'
import RightPanel from './components/dashboard/RightPanel'
import EngineScene from './components/engine/EngineScene'
import { useTwinStore } from './state/twinStore'

const App: React.FC = () => {
  const { setSimRunning } = useTwinStore()

  useEffect(() => {
    setSimRunning(true)
    return () => setSimRunning(false)
  }, [setSimRunning])

  return (
    <DashboardLayout
      left={<LeftPanelPlaceholder />}
      center={<EngineScene />}
      right={<RightPanel />}
      bottom={<BottomPanelPlaceholder />}
    />
  )
}

export default App
