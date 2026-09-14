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

// ── Colour helpers ──────────────────────────────────────────────────────────
type RGB = [number, number, number]

function lerpColor(a: RGB, b: RGB, t: number): RGB {
  const c = Math.max(0, Math.min(1, t))
  return [a[0] + (b[0] - a[0]) * c, a[1] + (b[1] - a[1]) * c, a[2] + (b[2] - a[2]) * c]
}

// Cheap per-vertex noise (no imports) to break up flat banding
function microNoise(x: number, z: number): number {
  return (
    Math.sin(x * 17.31 + z *  9.17) * 0.50 +
    Math.sin(x *  7.43 - z * 13.61) * 0.30 +
    Math.sin(x * 31.07 + z * 23.53) * 0.20
  ) * 0.5 + 0.5   // 0..1
}

/**
 * Photorealistic terrain colour.
 * @param y     Vertex elevation
 * @param slope Magnitude of height gradient (steep → rock, gentle → vegetation)
 * @param x,z   World-space position for micro-variation noise
 */
function heightToColor(y: number, slope: number, x: number, z: number): RGB {
  // ── Palette (linear sRGB) ──────────────────────────────────────────────
  const shadowVoid:   RGB = [0.010, 0.030, 0.010]  // near-black valley shadow
  const deepForest:   RGB = [0.025, 0.070, 0.020]  // dense dark forest
  const richForest:   RGB = [0.045, 0.130, 0.032]  // rich conifer
  const forestGreen:  RGB = [0.065, 0.175, 0.048]  // mid-slope forest
  const grassGreen:   RGB = [0.105, 0.240, 0.065]  // lush grass
  const oliveGreen:   RGB = [0.145, 0.210, 0.082]  // olive meadow
  const dryMeadow:    RGB = [0.185, 0.195, 0.092]  // dry upland grass
  const greyGreen:    RGB = [0.135, 0.148, 0.108]  // sub-alpine scrub
  const darkRock:     RGB = [0.160, 0.148, 0.130]  // shadowed rock
  const midRock:      RGB = [0.255, 0.235, 0.210]  // exposed grey rock
  const paleRock:     RGB = [0.320, 0.300, 0.272]  // light limestone
  const earthBrown:   RGB = [0.195, 0.152, 0.108]  // earthy brown soil
  const snowWhite:    RGB = [0.875, 0.900, 0.925]  // snow cap

  // ── Micro-variation noise ──────────────────────────────────────────────
  const n  = microNoise(x, z)         // 0..1 coarse
  const n2 = microNoise(x * 3.1, z * 2.7) * 0.5 + 0.5  // finer detail
  const nv = (n * 0.65 + n2 * 0.35 - 0.5) * 0.038  // small signed offset

  // ── Slope influence (0 = flat/gentle, 1 = near-vertical) ──────────────
  // Steep faces show rock/earth; gentle areas show vegetation
  const slopeRock = Math.min(1, Math.max(0, (slope - 0.40) / 0.45))

  // ── Elevation-based vegetation colour (smoothly lerped) ───────────────
  let vegColor: RGB
  if      (y < -5)  { vegColor = shadowVoid }
  else if (y <  0)  { vegColor = lerpColor(shadowVoid, deepForest,  (y + 5)  / 5) }
  else if (y <  4)  { vegColor = lerpColor(deepForest,  richForest, y        / 4) }
  else if (y <  8)  { vegColor = lerpColor(richForest,  forestGreen,(y - 4)  / 4) }
  else if (y < 12)  { vegColor = lerpColor(forestGreen, grassGreen, (y - 8)  / 4) }
  else if (y < 16)  { vegColor = lerpColor(grassGreen,  oliveGreen, (y - 12) / 4) }
  else if (y < 20)  { vegColor = lerpColor(oliveGreen,  dryMeadow,  (y - 16) / 4) }
  else if (y < 23)  { vegColor = lerpColor(dryMeadow,   greyGreen,  (y - 20) / 3) }
  else              { vegColor = greyGreen }

  // ── Elevation-based rock colour ────────────────────────────────────────
  let rockColor: RGB
  if      (y <  6)  { rockColor = earthBrown }
  else if (y < 14)  { rockColor = lerpColor(earthBrown, darkRock,  (y -  6) / 8) }
  else if (y < 22)  { rockColor = lerpColor(darkRock,   midRock,   (y - 14) / 8) }
  else              { rockColor = lerpColor(midRock,    paleRock,  Math.min(1,(y - 22) / 6)) }

  // ── Blend veg + rock by slope ──────────────────────────────────────────
  let color = lerpColor(vegColor, rockColor, slopeRock)

  // ── Snow: only on gentle high peaks ───────────────────────────────────
  if (y > 24) {
    const snowAmt = Math.min(1, (y - 24) / 5) * (1 - slopeRock * 0.8)
    color = lerpColor(color, snowWhite, snowAmt)
  }

  // ── Apply micro-variation noise to avoid uniformity ───────────────────
  return [
    Math.max(0, color[0] + nv),
    Math.max(0, color[1] + nv * 1.1),
    Math.max(0, color[2] + nv * 0.8),
  ]
}

const TerrainTile: React.FC<{ offsetZ: number }> = ({ offsetZ }) => {
  const meshRef = useRef<THREE.Mesh>(null)

  const geometry = useMemo(() => {
    const geo = new THREE.PlaneGeometry(SIZE, SIZE, SEGMENTS, SEGMENTS)
    geo.rotateX(-Math.PI / 2)
    const pos = geo.attributes.position
    const colors: number[] = []
    const D = 1.8  // finite-difference step for slope

    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i)
      const z = pos.getZ(i) + offsetZ
      const y = generateHeight(x, z)
      pos.setY(i, y)

      // Approximate surface slope magnitude via central finite differences
      const dydx = (generateHeight(x + D, z) - generateHeight(x - D, z)) / (2 * D)
      const dydz = (generateHeight(x, z + D) - generateHeight(x, z - D)) / (2 * D)
      const slope = Math.sqrt(dydx * dydx + dydz * dydz)

      const [r, g, b] = heightToColor(y, slope, x, z)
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
        vertexColors
        color="#ffffff"
        roughness={0.88}
        metalness={0.02}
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
      <fog attach="fog" args={['#7a9eaa', 55, SIZE * 0.68]} />
      
      {/* 
        Note: Removed local directional/ambient lights here to prevent 
        overexposing the terrain. The UavScene already provides intense 
        directional lights which correctly shade the terrain mesh. 
      */}
    </group>
  )
}

export default MountainTerrain
