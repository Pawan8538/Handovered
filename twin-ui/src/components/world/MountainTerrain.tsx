import React, { useRef, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { useTwinStore } from '../../state/twinStore'

const SEGMENTS = 64
const SIZE = 200

// Helper to generate simple mathematical noise for the terrain
function generateHeight(x: number, y: number) {
  // Simple combination of sine waves to create rolling hills
  let h = Math.sin(x * 0.05) * Math.cos(y * 0.05) * 5
  h += Math.sin(x * 0.1) * Math.sin(y * 0.1) * 2
  h += Math.sin(x * 0.02) * 10
  // Flatten out the center valley where the engine might be
  const distFromCenter = Math.min(1, Math.abs(x) / 30)
  return h * distFromCenter
}

const TerrainTile: React.FC<{ offsetZ: number }> = ({ offsetZ }) => {
  const meshRef = useRef<THREE.Mesh>(null)
  
  // Generate the geometry once
  const geometry = useMemo(() => {
    const geo = new THREE.PlaneGeometry(SIZE, SIZE, SEGMENTS, SEGMENTS)
    geo.rotateX(-Math.PI / 2)
    
    const pos = geo.attributes.position
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i)
      const z = pos.getZ(i) + offsetZ // World Z
      const y = generateHeight(x, z)
      pos.setY(i, y)
    }
    
    geo.computeVertexNormals()
    return geo
  }, [offsetZ])

  // Move the terrain to simulate flight
  useFrame((state, delta) => {
    if (!meshRef.current) return
    const { uav } = useTwinStore.getState()
    
    // Speed based on airspeed
    const speed = (uav.airspeed_kt / 10) * delta
    meshRef.current.position.z += speed
    
    // Leapfrog logic
    if (meshRef.current.position.z > SIZE) {
      meshRef.current.position.z -= SIZE * 2
    }
  })

  return (
    <mesh ref={meshRef} geometry={geometry} receiveShadow position={[0, -5, offsetZ]}>
      <meshStandardMaterial 
        color="#0a101a" 
        roughness={0.8} 
        metalness={0.2} 
        wireframe={false}
      />
      {/* Add a subtle wireframe overlay for that digital twin look */}
      <meshStandardMaterial 
        color="#1a3040" 
        wireframe={true} 
        transparent 
        opacity={0.15}
        depthTest={true}
        polygonOffset
        polygonOffsetFactor={-1}
      />
    </mesh>
  )
}

const MountainTerrain: React.FC = () => {
  return (
    <group>
      {/* Two tiles for endless scrolling */}
      <TerrainTile offsetZ={0} />
      <TerrainTile offsetZ={-SIZE} />
      
      {/* Add some subtle fog to blend the horizon */}
      <fog attach="fog" args={['#030305', 20, SIZE * 0.8]} />
    </group>
  )
}

export default MountainTerrain
