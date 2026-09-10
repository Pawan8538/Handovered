import React, { useRef, useEffect, Suspense } from 'react'
import { Canvas } from '@react-three/fiber'
import { OrbitControls, Environment, PerspectiveCamera } from '@react-three/drei'
import * as THREE from 'three'
import { useTwinStore } from '../../state/twinStore'
import EngineModel from './EngineModel'
import EngineModeToggle from './EngineModeToggle'
import EngineHotspots from './EngineHotspots'

// ── Loading overlay ───────────────────────────────────────────────────────
const LoadingScreen: React.FC = () => (
  <div style={{
    position: 'absolute', inset: 0,
    display: 'flex', flexDirection: 'column',
    alignItems: 'center', justifyContent: 'center',
    background: 'var(--color-void)', zIndex: 10,
    gap: 16,
  }}>
    <div style={{ position: 'relative', width: 48, height: 48 }}>
      <svg width="48" height="48" viewBox="0 0 48 48" style={{ animation: 'spin 1.2s linear infinite' }}>
        <circle cx="24" cy="24" r="20" fill="none" stroke="var(--color-border-tech)" strokeWidth="1.5" />
        <circle cx="24" cy="24" r="20" fill="none"
          stroke="var(--color-accent)" strokeWidth="1.5"
          strokeDasharray="40 88" strokeLinecap="round" />
      </svg>
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
    <div style={{ textAlign: 'center' }}>
      <div style={{
        fontFamily: 'var(--font-mono)', fontSize: 10,
        letterSpacing: '0.22em', color: 'var(--color-accent)',
        marginBottom: 6,
      }}>
        LOADING ENGINE MODEL
      </div>
      <div style={{
        fontFamily: 'var(--font-mono)', fontSize: 8,
        letterSpacing: '0.14em', color: 'var(--color-text-dim)',
      }}>
        Rotax 915 iS · Reference Asset
      </div>
    </div>
  </div>
)

// ── Error boundary ────────────────────────────────────────────────────────
class SceneErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { error: string | null }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props)
    this.state = { error: null }
  }
  static getDerivedStateFromError(e: Error) {
    return { error: e.message }
  }
  render() {
    if (this.state.error) {
      return (
        <div style={{
          position: 'absolute', inset: 0, display: 'flex',
          alignItems: 'center', justifyContent: 'center',
          flexDirection: 'column', gap: 8,
          background: 'var(--color-void)',
        }}>
          <span style={{ fontFamily: 'var(--font-mono)', fontSize: 10, color: 'var(--color-crit)', letterSpacing: '0.14em' }}>
            3D SCENE ERROR
          </span>
          <span style={{ fontFamily: 'var(--font-mono)', fontSize: 9, color: 'var(--color-text-dim)', maxWidth: 300, textAlign: 'center' }}>
            {this.state.error}
          </span>
        </div>
      )
    }
    return this.props.children
  }
}

// ── Viewport hints overlay ────────────────────────────────────────────────
const ViewportHints: React.FC = () => {
  const { selectedComponent, engineMode } = useTwinStore()
  return (
    <div style={{
      position: 'absolute', bottom: 8, left: '50%', transform: 'translateX(-50%)',
      display: 'flex', gap: 16, pointerEvents: 'none', zIndex: 5,
    }}>
      {selectedComponent && (
        <span style={{
          fontFamily: 'var(--font-mono)', fontSize: 9,
          letterSpacing: '0.12em', color: 'var(--color-accent)',
          background: 'rgba(3,3,5,0.85)', padding: '3px 10px',
          border: '1px solid var(--color-border-tech)',
        }}>
          SELECTED: {selectedComponent.toUpperCase()}
        </span>
      )}
      <span style={{
        fontFamily: 'var(--font-mono)', fontSize: 8,
        letterSpacing: '0.1em', color: 'var(--color-text-dim)',
        background: 'rgba(3,3,5,0.7)', padding: '3px 8px',
      }}>
        DRAG ROTATE · SCROLL ZOOM · RIGHT-DRAG PAN
      </span>
      <span style={{
        fontFamily: 'var(--font-mono)', fontSize: 8,
        letterSpacing: '0.1em',
        color: engineMode === 'normal' ? 'var(--color-text-dim)'
          : engineMode === 'health' ? 'var(--color-ok)'
            : 'var(--color-accent)',
        background: 'rgba(3,3,5,0.7)', padding: '3px 8px',
        border: `1px solid ${engineMode === 'normal' ? 'var(--color-border-dim)'
            : engineMode === 'health' ? 'var(--color-ok-dim)'
              : 'var(--color-accent-dim)'}`,
      }}>
        MODE: {engineMode.toUpperCase()}
      </span>
    </div>
  )
}

// ── Main Scene ────────────────────────────────────────────────────────────
const EngineScene: React.FC = () => {
  const setPerfLoadMs = useTwinStore((s) => s.setPerfLoadMs)
  const selectedComp = useTwinStore((s) => s.selectedComponent)
  const setSelected = useTwinStore((s) => s.setSelectedComponent)
  const loadStartRef = useRef(Date.now())

  useEffect(() => {
    loadStartRef.current = Date.now()
  }, [])

  const handleLoad = () => {
    setPerfLoadMs(Date.now() - loadStartRef.current)
  }

  return (
    <div style={{ width: '100%', height: '100%', position: 'relative' }}>
      <SceneErrorBoundary>
        <Suspense fallback={<LoadingScreen />}>
          <Canvas
            className="engine-canvas"
            gl={{
              antialias: true,
              toneMapping: THREE.ACESFilmicToneMapping,
              toneMappingExposure: 1.1,
              outputColorSpace: THREE.SRGBColorSpace,
            }}
            shadows
            style={{ background: '#030305' }}
            onPointerMissed={() => setSelected(null)}
          >
            {/* Camera */}
            <PerspectiveCamera makeDefault fov={38} position={[0, 1.2, 4.5]} near={0.01} far={200} />

            {/* Lighting rig — aerospace/industrial */}
            {/* Key light — slight warm top-front */}
            <directionalLight
              position={[3, 6, 4]}
              intensity={1.6}
              color="#d0e8ff"
              castShadow
              shadow-mapSize={[1024, 1024]}
            />
            {/* Fill — cool blue from left */}
            <directionalLight position={[-4, 2, -2]} intensity={0.5} color="#2060a0" />
            {/* Rim — accent glow from back-right */}
            <pointLight position={[2, -1, -3]} intensity={0.8} color="#004488" />
            {/* Ambient — very dim so engine reads against dark bg */}
            <ambientLight intensity={0.25} color="#101830" />
            {/* Ground bounce — subtle warm under */}
            <hemisphereLight args={['#0a1828', '#050508', 0.3]} />

            {/* Environment for PBR reflections — own Suspense so it never re-triggers the outer one */}
            <Suspense fallback={null}>
              <Environment preset="night" />
            </Suspense>

            {/* The Rotax 915 model */}
            <EngineModel onLoad={handleLoad} />
            <EngineHotspots />

            {/* Controls */}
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

      {/* Mode toggle overlay — top-right of viewport */}
      <div style={{ position: 'absolute', top: 8, right: 8, zIndex: 10 }}>
        <EngineModeToggle />
      </div>

      {/* Selected Part UI overlay */}
      {selectedComp && (
        <div style={{
          position: 'absolute',
          bottom: 40,
          left: '50%',
          transform: 'translateX(-50%)',
          zIndex: 10,
          background: 'rgba(0, 0, 0, 0.7)',
          border: '1px solid #66CCFF',
          padding: '8px 16px',
          boxShadow: '0 0 10px rgba(102, 204, 255, 0.3)',
          display: 'flex',
          alignItems: 'center',
          gap: 8,
          backdropFilter: 'blur(4px)',
        }}>
          <div style={{ width: 6, height: 6, borderRadius: '50%', background: '#66CCFF', boxShadow: '0 0 6px #66CCFF' }} />
          <span style={{
            fontFamily: 'var(--font-mono)',
            fontSize: 12,
            letterSpacing: '0.1em',
            color: '#ffffff',
          }}>
            <span style={{ color: '#8899aa' }}>Selected Part:</span>{' '}
            <span style={{ fontWeight: 700, color: '#66CCFF' }}>
              {selectedComp.split('_').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ')}
            </span>
          </span>
        </div>
      )}

      {/* Bottom hints */}
      <ViewportHints />
    </div>
  )
}

export default EngineScene
