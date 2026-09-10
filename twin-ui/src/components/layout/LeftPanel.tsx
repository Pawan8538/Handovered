import React from 'react'
import Uav2DView from '../uav/Uav2DView'
import UavControls from '../uav/UavControls'

const LeftPanel: React.FC = () => {
  return (
    <div className="w-full h-full flex flex-col p-2 bg-[#050507]">
      <div className="section-header mb-4">
        <span className="status-dot live" />
        <span className="section-title">UAV Context</span>
      </div>
      
      <Uav2DView />
      <UavControls />
    </div>
  )
}

export default LeftPanel
