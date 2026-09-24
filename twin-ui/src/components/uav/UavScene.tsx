import React, { Suspense, useRef, useState } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Environment, PerspectiveCamera } from '@react-three/drei'
import * as THREE from 'three'
import UavModel3D from './UavModel3D'
import MountainTerrain from '../world/MountainTerrain'
import UavFlightStatus from './UavFlightStatus'
import UavControlPanel from './UavControlPanel'
import { useTwinStore } from '../../state/twinStore'

// ── Camera rig that switches between TPV and FPV ─────────────────────────
type CameraMode = 'tpv' | 'fpv'

const DroneCamera: React.FC<{ mode: CameraMode }> = ({ mode }) => {
  const { camera } = useThree()
  const tpvTarget = useRef(new THREE.Vector3())
  const fpvTarget = useRef(new THREE.Vector3())

  useFrame(() => {
    const store = useTwinStore.getState()
    const { flightControls } = store

    // Drone world position: matches the group in UavScene (y+1.2 offset from scene)
    const dronePos = new THREE.Vector3(0, 1.2, 0)

    if (mode === 'tpv') {
      // 3rd person: behind and above drone, looking toward it
      const pitch = flightControls.pitch_cmd * 0.25
      const yaw   = flightControls.yaw_cmd   * 0.15
      // Offset back in the direction opposite drone heading
      const behind = new THREE.Vector3(
        Math.sin(yaw) * -6,
        2.5,
        Math.cos(yaw) * 6
      )
      const desiredPos = dronePos.clone().add(behind)
      camera.position.lerp(desiredPos, 0.05)
      tpvTarget.current.lerp(dronePos, 0.08)
      camera.lookAt(tpvTarget.current)
    } else {
      // 1st person: from drone nose, looking forward
      const fpvPos = dronePos.clone().add(new THREE.Vector3(0, 0.3, 0.5))
      camera.position.lerp(fpvPos, 0.1)
      // Look down slightly as if flying forward
      const look = fpvPos.clone().add(new THREE.Vector3(0, -0.15, -10))
      fpvTarget.current.lerp(look, 0.1)
      camera.lookAt(fpvTarget.current)
    }
  })
  return null
}

const LoadingOverlay = () => (
  <div className="absolute inset-0 flex items-center justify-center bg-void z-10">
    <div className="animate-pulse text-accent font-mono text-[10px] tracking-widest">LOADING UAV ENVIRONMENT</div>
  </div>
)

const UavScene: React.FC = () => {
  const [camMode, setCamMode] = useState<CameraMode>('tpv')

  return (
    <div className="w-full h-full relative">

      {/* 3D Canvas */}
      <Suspense fallback={<LoadingOverlay />}>
        <Canvas
          shadows
          gl={{
            antialias: true,
            toneMapping: THREE.ACESFilmicToneMapping,
            toneMappingExposure: 1.05,
            outputColorSpace: THREE.SRGBColorSpace,
          }}
          style={{ position: 'absolute', inset: 0, zIndex: 1, background: '#050d18' }}
        >
          {/* Default camera — DroneCamera takes over each frame */}
          <PerspectiveCamera makeDefault fov={52} position={[0, 2.7, 6]} near={0.1} far={900} />

          {/* Lighting */}
          <ambientLight intensity={0.3} color="#101828" />
          <directionalLight 
            position={[8, 12, 6]} 
            intensity={1.6} 
            color="#d0e8ff" 
            castShadow 
            shadow-mapSize={[2048, 2048]}
            shadow-bias={-0.0005}
          >
            <orthographicCamera attach="shadow-camera" args={[-15, 15, 15, -15, 0.1, 50]} />
          </directionalLight>
          <directionalLight position={[-6, 4, -4]} intensity={0.4} color="#2060a0" />
          <pointLight position={[0, 3, 2]} intensity={0.5} color="#00aaff" />

          <Suspense fallback={null}>
            <Environment preset="night" />
          </Suspense>

          {/* Dynamic camera controller */}
          <DroneCamera mode={camMode} />

          {/* Drone slightly raised so it's visible above control panel */}
          <group position={[0, 1.2, 0]}>
            <UavModel3D />
          </group>

          <MountainTerrain />
        </Canvas>
      </Suspense>

      {/* ── UI Overlays ── */}
      <div className="absolute inset-0 z-10 pointer-events-none">

        {/* Top-Left: Flight Status */}
        <div className="absolute top-3 left-3">
          <UavFlightStatus />
        </div>

        {/* Top-Right: Camera mode toggle */}
        <div className="absolute top-3 right-3 pointer-events-auto flex gap-1 p-1 rounded-lg border border-border-tech bg-panel/90 backdrop-blur">
          <button
            onClick={() => setCamMode('tpv')}
            className={`px-3 py-1 font-mono text-[9px] uppercase tracking-wider rounded transition-all ${camMode === 'tpv' ? 'bg-accent/20 border border-accent text-accent shadow-[0_0_8px_rgba(0,200,240,0.3)]' : 'text-text-sec hover:text-white border border-transparent'}`}
          >
            3rd Person
          </button>
          <button
            onClick={() => setCamMode('fpv')}
            className={`px-3 py-1 font-mono text-[9px] uppercase tracking-wider rounded transition-all ${camMode === 'fpv' ? 'bg-accent/20 border border-accent text-accent shadow-[0_0_8px_rgba(0,200,240,0.3)]' : 'text-text-sec hover:text-white border border-transparent'}`}
          >
            1st Person
          </button>
        </div>

        {/* Bottom-Center: Remote Control Panel */}
        <div className="absolute bottom-3 left-1/2 -translate-x-1/2 pointer-events-auto">
          <UavControlPanel />
        </div>

      </div>
    </div>
  )
}

export default UavScene
