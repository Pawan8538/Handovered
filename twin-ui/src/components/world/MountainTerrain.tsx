import React, { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { useTwinStore } from '../../state/twinStore'

const SEGMENTS = 140
const SIZE = 360

// Fractal-like mountain height using multiple sine/cosine octaves
function generateHeight(x: number, z: number): number {
  let h = 0
  // Low-frequency large ridges
  h += Math.sin(x * 0.018 + 0.5) * Math.cos(z * 0.014) * 22
  h += Math.cos(x * 0.011) * Math.sin(z * 0.019 + 1.2) * 16
  // Mid-frequency hills
  h += Math.sin(x * 0.045) * Math.cos(z * 0.038) * 8
  h += Math.cos(x * 0.062 + 0.8) * Math.sin(z * 0.055) * 5
  // High-frequency rocky detail
  h += Math.sin(x * 0.12) * Math.cos(z * 0.10) * 3
  h += Math.cos(x * 0.19 + 2.1) * Math.sin(z * 0.17) * 1.5
  // Valleys: flatten negative areas a bit
  if (h < 0) h *= 0.35
  return h
}

// Get realistic lush green mountain terrain vertex colors
function heightToColor(y: number): [number, number, number] {
  // Raw linear RGB values for lush green mountains at varying elevations
  if (y < -3) {
    return [0.05, 0.08, 0.03] // Deep valley shadow
  } else if (y < 2) {
    return [0.08, 0.15, 0.05] // Low valley floor
  } else if (y < 7) {
    return [0.12, 0.22, 0.08] // Lower slopes — vibrant green
  } else if (y < 12) {
    return [0.16, 0.28, 0.10] // Mid slopes — bright lush green
  } else if (y < 18) {
    return [0.12, 0.24, 0.08] // Upper slopes — slightly darker green
  } else if (y < 24) {
    return [0.09, 0.18, 0.06] // Sub-alpine green
  } else {
    return [0.12, 0.15, 0.10] // Peaks — rocky green
  }
}

const TerrainTile: React.FC<{ offsetZ: number }> = ({ offsetZ }) => {
  const meshRef = useRef<THREE.Mesh>(null)

  const geometry = useMemo(() => {
    const geo = new THREE.PlaneGeometry(SIZE, SIZE, SEGMENTS, SEGMENTS)
    geo.rotateX(-Math.PI / 2)
    const pos = geo.attributes.position
    const colors: number[] = []

    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i)
      const z = pos.getZ(i) + offsetZ
      const y = generateHeight(x, z)
      pos.setY(i, y)
      const [r, g, b] = heightToColor(y)
      colors.push(r, g, b)
    }

    geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3))
    geo.computeVertexNormals()
    return geo
  }, [offsetZ])

  useFrame((_, delta) => {
    if (!meshRef.current) return
    const { uav } = useTwinStore.getState()
    // Terrain scrolls at airspeed rate
    const speed = (uav.airspeed_kt / 5) * delta
    meshRef.current.position.z += speed
    // Leapfrog wrap
    if (meshRef.current.position.z > SIZE / 2) {
      meshRef.current.position.z -= SIZE * 2
    }
    // Drop terrain lower at higher altitude
    const targetY = -(uav.altitude_ft * 0.0004) - 15
    meshRef.current.position.y = THREE.MathUtils.lerp(meshRef.current.position.y, targetY, 0.02)
  })

  return (
    <mesh ref={meshRef} geometry={geometry} receiveShadow position={[0, -15, offsetZ]}>
      <meshStandardMaterial
        vertexColors={true}
        color="#ffffff"
        roughness={0.95}
        metalness={0.0}
        flatShading={false}
      />
    </mesh>
  )
}

const MountainTerrain: React.FC = () => {
  return (
    <group>
      <TerrainTile offsetZ={0} />
      <TerrainTile offsetZ={-SIZE} />

      {/* Atmospheric depth */}
      <fog attach="fog" args={['#050d18', 40, SIZE * 0.65]} />
      
      {/* 
        Note: Removed local directional/ambient lights here to prevent 
        overexposing the terrain. The UavScene already provides intense 
        directional lights which correctly shade the terrain mesh. 
      */}
    </group>
  )
}

export default MountainTerrain
