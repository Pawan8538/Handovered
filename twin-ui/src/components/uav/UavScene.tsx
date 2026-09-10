import React, { Suspense } from 'react'
import { Canvas } from '@react-three/fiber'
import { OrbitControls, Environment, PerspectiveCamera } from '@react-three/drei'
import * as THREE from 'three'
import { useTwinStore } from '../../state/twinStore'
import UavModel3D from './UavModel3D'
import MountainTerrain from '../world/MountainTerrain'
import UavFlightStatus from './UavFlightStatus'
import UavRemoteControl from './UavRemoteControl'

const LoadingOverlay = () => (
  <div className="absolute inset-0 flex items-center justify-center bg-void z-10">
    <div className="animate-pulse text-accent font-mono text-[10px] tracking-widest">LOADING UAV ENVIRONMENT</div>
  </div>
)

const UavScene: React.FC = () => {
  const { uav } = useTwinStore()

  return (
    <div className="w-full h-full relative">
      
      {/* 3D Canvas */}
      <Suspense fallback={<LoadingOverlay />}>
        <Canvas
          gl={{
            antialias: true,
            toneMapping: THREE.ACESFilmicToneMapping,
            toneMappingExposure: 1.1,
            outputColorSpace: THREE.SRGBColorSpace,
          }}
          style={{ position: 'absolute', inset: 0, zIndex: 1, background: '#030305' }}
        >
          <PerspectiveCamera 
            makeDefault 
            fov={45} 
            position={[-6, uav.altitude_ft * 0.0005 + 2, -5]} 
            near={0.1} 
            far={1000} 
          />
          <ambientLight intensity={0.4} color="#101830" />
          <directionalLight position={[10, 10, 10]} intensity={1.5} color="#d0e8ff" />
          
          <Suspense fallback={null}>
            <Environment preset="night" />
          </Suspense>

          <group position={[-10, 0, -15]}>
            <UavModel3D />
          </group>
          <MountainTerrain />

          <OrbitControls 
            enablePan={false}
            enableZoom={true}
            enableRotate={true}
            target={[-10, uav.altitude_ft * 0.0005, -15]} 
            makeDefault 
          />
        </Canvas>
      </Suspense>

      {/* Overlays */}
      <div className="absolute inset-0 z-10 pointer-events-none p-4 flex flex-col justify-between">
        
        {/* Top section: Title & Flight Status Sidebar */}
        <div className="flex justify-between items-start">
          <UavFlightStatus />
          
          <div className="flex gap-2 pointer-events-auto">
            {/* Camera Controls */}
            <div className="flex gap-1 bg-[#090910]/80 border border-tech rounded p-1 backdrop-blur-sm">
              <button className="px-3 py-1 font-mono text-[9px] text-accent bg-accent/20 border border-accent/50 rounded uppercase tracking-wider">External</button>
              <button className="px-3 py-1 font-mono text-[9px] text-[#7a9ab0] hover:text-white uppercase tracking-wider">Top</button>
              <button className="px-3 py-1 font-mono text-[9px] text-[#7a9ab0] hover:text-white uppercase tracking-wider">Front</button>
              <button className="px-3 py-1 font-mono text-[9px] text-[#7a9ab0] hover:text-white uppercase tracking-wider">Right</button>
            </div>
          </div>
        </div>

        {/* Bottom section: Remote Control */}
        <div className="flex justify-center pointer-events-auto">
          <UavRemoteControl />
        </div>

      </div>

    </div>
  )
}

export default UavScene
