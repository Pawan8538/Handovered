import React, { useRef, useEffect, Suspense } from 'react'
import { Canvas } from '@react-three/fiber'
import { OrbitControls, Environment, PerspectiveCamera } from '@react-three/drei'
import * as THREE from 'three'
import { useTwinStore } from '../../state/twinStore'
import EngineModel from './EngineModel'
import EngineHotspots from './EngineHotspots'
import EngineHealthOverlay from './EngineHealthOverlay'

const LoadingScreen: React.FC = () => (
  <div className="absolute inset-0 flex flex-col items-center justify-center bg-void z-10 gap-4">
    <div className="relative w-12 h-12">
      <svg width="48" height="48" viewBox="0 0 48 48" className="animate-spin">
        <circle cx="24" cy="24" r="20" fill="none" stroke="var(--color-border-tech)" strokeWidth="1.5" />
        <circle cx="24" cy="24" r="20" fill="none" stroke="var(--color-accent)" strokeWidth="1.5" strokeDasharray="40 88" strokeLinecap="round" />
      </svg>
    </div>
    <div className="text-center">
      <div className="font-mono text-[10px] tracking-widest text-accent mb-1">LOADING ENGINE MODEL</div>
      <div className="font-mono text-[8px] tracking-widest text-text-dim">Rotax 915 iS · Reference Asset</div>
    </div>
  </div>
)

class SceneErrorBoundary extends React.Component<{ children: React.ReactNode }, { error: string | null }> {
  constructor(props: { children: React.ReactNode }) {
    super(props)
    this.state = { error: null }
  }
  static getDerivedStateFromError(e: Error) { return { error: e.message } }
  render() {
    if (this.state.error) {
      return (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-void gap-2">
          <span className="font-mono text-[10px] text-crit tracking-widest">3D SCENE ERROR</span>
          <span className="font-mono text-[9px] text-text-dim max-w-[300px] text-center">{this.state.error}</span>
        </div>
      )
    }
    return this.props.children
  }
}

const EngineScene: React.FC = () => {
  const setPerfLoadMs = useTwinStore((s) => s.setPerfLoadMs)
  const selectedComp = useTwinStore((s) => s.selectedComponent)
  const setSelected = useTwinStore((s) => s.setSelectedComponent)
  const loadStartRef = useRef(Date.now())

  useEffect(() => { loadStartRef.current = Date.now() }, [])
  const handleLoad = () => { setPerfLoadMs(Date.now() - loadStartRef.current) }

  return (
    <div className="w-full h-full relative bg-[#010103]">
      <SceneErrorBoundary>
        <Suspense fallback={<LoadingScreen />}>
          
          {/* Main Engine Canvas */}
          <Canvas
            gl={{
              antialias: true,
              toneMapping: THREE.ACESFilmicToneMapping,
              toneMappingExposure: 1.1,
              outputColorSpace: THREE.SRGBColorSpace,
            }}
            shadows
            style={{ position: 'absolute', inset: 0, zIndex: 1 }}
            onPointerMissed={() => setSelected(null)}
          >
            <PerspectiveCamera makeDefault fov={38} position={[0, 1.2, 4.5]} near={0.01} far={200} />

            {/* Clean Studio Lighting rig */}
            <directionalLight position={[3, 6, 4]} intensity={1.6} color="#d0e8ff" castShadow shadow-mapSize={[1024, 1024]} />
            <directionalLight position={[-4, 2, -2]} intensity={0.5} color="#2060a0" />
            <pointLight position={[2, -1, -3]} intensity={0.8} color="#004488" />
            <ambientLight intensity={0.25} color="#101830" />
            <hemisphereLight args={['#0a1828', '#050508', 0.3]} />

            <Suspense fallback={null}>
              <Environment preset="night" />
            </Suspense>

            <group position={[0, 0, 0]}>
              <EngineModel onLoad={handleLoad} />
              <EngineHotspots />
            </group>

            <OrbitControls
              enablePan
              enableZoom
              enableRotate
              minDistance={0.8}
              maxDistance={14}
              minPolarAngle={0.1}
              maxPolarAngle={Math.PI - 0.1}
              target={[0, 0, 0]}
              makeDefault
            />
          </Canvas>

        </Suspense>
      </SceneErrorBoundary>

      {/* UI Overlays */}
      <div className="absolute inset-0 z-10 pointer-events-none p-4 flex flex-col justify-between items-end">
        
        {/* Top-Right: Camera / Inspection Modes (Placeholder) */}
        <div className="flex gap-1 pointer-events-auto bg-[#090910]/80 border border-tech rounded p-1 backdrop-blur-sm">
          <button className="px-3 py-1 font-mono text-[9px] text-accent bg-accent/20 border border-accent/50 rounded uppercase tracking-wider">External</button>
          <button className="px-3 py-1 font-mono text-[9px] text-[#7a9ab0] hover:text-white uppercase tracking-wider">Exploded</button>
          <button className="px-3 py-1 font-mono text-[9px] text-[#7a9ab0] hover:text-white uppercase tracking-wider">Section</button>
        </div>

        {/* Right Edge: Health Overlay */}
        <div className="pointer-events-auto">
          <EngineHealthOverlay />
        </div>
        
      </div>

      {/* Selected Part UI overlay (Bottom Center) */}
      {selectedComp && (
        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-20 bg-black/70 border border-accent px-4 py-2 flex items-center gap-2 backdrop-blur shadow-[0_0_10px_rgba(102,204,255,0.3)]">
          <div className="w-1.5 h-1.5 rounded-full bg-accent shadow-[0_0_6px_var(--color-accent)]" />
          <span className="font-mono text-[12px] tracking-widest text-white">
            <span className="text-[#8899aa]">Selected Part:</span>{' '}
            <span className="font-bold text-accent">
              {selectedComp.split('_').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ')}
            </span>
          </span>
        </div>
      )}

    </div>
  )
}

export default EngineScene
