import React, { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { useTwinStore } from '../../state/twinStore'

const SEGMENTS = 140
const SIZE = 360

// Fractal-like mountain height using multiple sine/cosine octaves
function generateHeight(x: number, z: number): number {
  let h = 0
  h += Math.sin(x * 0.018 + 0.5) * Math.cos(z * 0.014) * 22
  h += Math.cos(x * 0.011) * Math.sin(z * 0.019 + 1.2) * 16
  h += Math.sin(x * 0.045) * Math.cos(z * 0.038) * 8
  h += Math.cos(x * 0.062 + 0.8) * Math.sin(z * 0.055) * 5
  h += Math.sin(x * 0.12) * Math.cos(z * 0.10) * 3
  h += Math.cos(x * 0.19 + 2.1) * Math.sin(z * 0.17) * 1.5
  if (h < 0) h *= 0.35
  return h
}

type RGB = [number, number, number]

function lerpColor(a: RGB, b: RGB, t: number): RGB {
  const c = Math.max(0, Math.min(1, t))
  return [a[0] + (b[0] - a[0]) * c, a[1] + (b[1] - a[1]) * c, a[2] + (b[2] - a[2]) * c]
}

function microNoise(x: number, z: number): number {
  return (
    Math.sin(x * 17.31 + z * 9.17) * 0.50 +
    Math.sin(x * 7.43 - z * 13.61) * 0.30 +
    Math.sin(x * 31.07 + z * 23.53) * 0.20
  ) * 0.5 + 0.5
}

function heightToColor(y: number, slope: number, x: number, z: number): RGB {
  // ── Fully Green Realistic Mountain Palette ───────────────────────────────
  const shadowVoid: RGB = [0.015, 0.040, 0.020]
  const deepForest: RGB = [0.035, 0.120, 0.045]
  const richForest: RGB = [0.060, 0.200, 0.070]
  const forestGreen: RGB = [0.100, 0.300, 0.110]
  const grassGreen: RGB = [0.160, 0.380, 0.150]
  const oliveGreen: RGB = [0.220, 0.380, 0.180]
  const dryMeadow: RGB = [0.280, 0.360, 0.220]
  const lightGreen: RGB = [0.250, 0.350, 0.180] // Used at peaks instead of snow/rock

  const n = microNoise(x, z)
  const n2 = microNoise(x * 3.1, z * 2.7) * 0.5 + 0.5
  
  // Increased noise variation for natural texture across the uniform green
  const nv = (n * 0.65 + n2 * 0.35 - 0.5) * 0.08 

  let color: RGB
  
  // Entire mountain is mapped to green vegetation tones based on height
  if (y < -5) { color = shadowVoid }
  else if (y < 0) { color = lerpColor(shadowVoid, deepForest, (y + 5) / 5) }
  else if (y < 4) { color = lerpColor(deepForest, richForest, y / 4) }
  else if (y < 8) { color = lerpColor(richForest, forestGreen, (y - 4) / 4) }
  else if (y < 12) { color = lerpColor(forestGreen, grassGreen, (y - 8) / 4) }
  else if (y < 16) { color = lerpColor(grassGreen, oliveGreen, (y - 12) / 4) }
  else if (y < 20) { color = lerpColor(oliveGreen, dryMeadow, (y - 16) / 4) }
  else if (y < 24) { color = lerpColor(dryMeadow, lightGreen, (y - 20) / 4) }
  else { color = lightGreen }

  // Subtle brightening on gentler slopes to simulate sun-facing/open areas
  const openAreaFactor = Math.max(0, 1.0 - slope * 1.5)
  const brightenedColor: RGB = [
    color[0] + openAreaFactor * 0.03,
    color[1] + openAreaFactor * 0.04,
    color[2] + openAreaFactor * 0.02
  ]

  return [
    Math.max(0, brightenedColor[0] + nv),
    Math.max(0, brightenedColor[1] + nv * 1.1),
    Math.max(0, brightenedColor[2] + nv * 0.8),
  ]
}

// ── Realistic Multi-Tiered Pine Tree Geometries ────────────────────────
const [coneGeo1, coneGeo2, coneGeo3, cylinderGeo] = [
  new THREE.ConeGeometry(1.2, 2.5, 5), // Bottom branches
  new THREE.ConeGeometry(0.9, 2.0, 5), // Middle branches
  new THREE.ConeGeometry(0.6, 1.5, 5), // Top branches
  new THREE.CylinderGeometry(0.15, 0.25, 1.2, 5) // Trunk
];

const TerrainTile: React.FC<{ offsetZ: number }> = ({ offsetZ }) => {
  const groupRef = useRef<THREE.Group>(null)
  const leaves1Ref = useRef<THREE.InstancedMesh>(null)
  const leaves2Ref = useRef<THREE.InstancedMesh>(null)
  const leaves3Ref = useRef<THREE.InstancedMesh>(null)
  const trunksRef = useRef<THREE.InstancedMesh>(null)

  const geometry = useMemo(() => {
    const geo = new THREE.PlaneGeometry(SIZE, SIZE, SEGMENTS, SEGMENTS)
    geo.rotateX(-Math.PI / 2)
    const pos = geo.attributes.position
    const colors: number[] = []
    const D = 1.8

    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i)
      const z = pos.getZ(i) + offsetZ
      const y = generateHeight(x, z)
      pos.setY(i, y)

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

  // Generate sparsely scattered, naturally clustered tree data
  const treeData = useMemo(() => {
    const trees = [];
    let attempts = 0;
    
    // Significantly reduced tree count for a scattered, natural look
    while (trees.length < 800 && attempts < 8000) {
      attempts++;
      const x = (Math.random() - 0.5) * SIZE;
      const localZ = (Math.random() - 0.5) * SIZE;
      const globalZ = localZ + offsetZ;
      const y = generateHeight(x, globalZ);

      const D = 1.0;
      const dydx = (generateHeight(x + D, globalZ) - generateHeight(x - D, globalZ)) / (2 * D);
      const dydz = (generateHeight(x, globalZ + D) - generateHeight(x, globalZ - D)) / (2 * D);
      const slope = Math.sqrt(dydx * dydx + dydz * dydz);

      // Trees prefer gentle slopes and mid-elevations
      if (slope > 0.45 || y < -2 || y > 14) continue;

      // Strict noise clustering to create large open areas and isolated groups
      if (microNoise(x * 1.5, globalZ * 1.5) < 0.55) continue;

      const scale = 0.6 + Math.random() * 0.9;
      
      // Explicit natural dark-green variations to guarantee visible forest colors
      const palettes = [
        "#0f3d1b", // Deep Pine
        "#124d22", // Forest Green
        "#155c29", // Rich Evergreen
        "#0c3316"  // Dark Wood
      ];
      const selectedHex = palettes[Math.floor(Math.random() * palettes.length)];
      const baseColor = new THREE.Color(selectedHex);
      
      // Generate slightly lighter variations for upper branches
      const color1 = baseColor.clone().lerp(new THREE.Color("#000000"), 0.1); // Darkest at bottom
      const color2 = baseColor.clone(); // Mid
      const color3 = baseColor.clone().lerp(new THREE.Color("#ffffff"), 0.05); // Lightest at top
      
      const trunkColor = new THREE.Color("#2d1f14").lerp(new THREE.Color("#1a110a"), Math.random());

      trees.push({ 
        x, y, z: localZ, 
        scale, 
        ry: Math.random() * Math.PI * 2,
        color1,
        color2,
        color3,
        trunkColor
      });
    }
    return trees;
  }, [offsetZ]);

  React.useLayoutEffect(() => {
    if (!leaves1Ref.current || !leaves2Ref.current || !leaves3Ref.current || !trunksRef.current) return;
    const dummy = new THREE.Object3D();

    treeData.forEach((tree, i) => {
      // 1. Trunk
      const trunkH = 1.2 * tree.scale;
      dummy.position.set(tree.x, tree.y + trunkH / 2 - 0.2, tree.z);
      dummy.rotation.set(0, tree.ry, 0);
      dummy.scale.set(tree.scale, tree.scale, tree.scale);
      dummy.updateMatrix();
      trunksRef.current!.setMatrixAt(i, dummy.matrix);
      trunksRef.current!.setColorAt(i, tree.trunkColor);

      // 2. Leaf Tier 1 (Bottom)
      const baseH = tree.y + trunkH - 0.2;
      const t1H = 2.5 * tree.scale;
      dummy.position.set(tree.x, baseH + t1H / 2, tree.z);
      dummy.scale.set(tree.scale, tree.scale * (1 + Math.random() * 0.2), tree.scale);
      dummy.updateMatrix();
      leaves1Ref.current!.setMatrixAt(i, dummy.matrix);
      leaves1Ref.current!.setColorAt(i, tree.color1);

      // 3. Leaf Tier 2 (Middle)
      const t2H = 2.0 * tree.scale;
      dummy.position.set(tree.x, baseH + t1H * 0.6 + t2H / 2, tree.z);
      dummy.updateMatrix();
      leaves2Ref.current!.setMatrixAt(i, dummy.matrix);
      leaves2Ref.current!.setColorAt(i, tree.color2);

      // 4. Leaf Tier 3 (Top)
      const t3H = 1.5 * tree.scale;
      dummy.position.set(tree.x, baseH + t1H * 0.6 + t2H * 0.6 + t3H / 2, tree.z);
      dummy.updateMatrix();
      leaves3Ref.current!.setMatrixAt(i, dummy.matrix);
      leaves3Ref.current!.setColorAt(i, tree.color3);
    });

    leaves1Ref.current.instanceMatrix.needsUpdate = true;
    leaves2Ref.current.instanceMatrix.needsUpdate = true;
    leaves3Ref.current.instanceMatrix.needsUpdate = true;
    trunksRef.current.instanceMatrix.needsUpdate = true;

    if (leaves1Ref.current.instanceColor) leaves1Ref.current.instanceColor.needsUpdate = true;
    if (leaves2Ref.current.instanceColor) leaves2Ref.current.instanceColor.needsUpdate = true;
    if (leaves3Ref.current.instanceColor) leaves3Ref.current.instanceColor.needsUpdate = true;
    if (trunksRef.current.instanceColor) trunksRef.current.instanceColor.needsUpdate = true;
  }, [treeData]);

  useFrame((_, delta) => {
    if (!groupRef.current) return
    const { uav } = useTwinStore.getState()
    const speed = (uav.airspeed_kt / 5) * delta
    groupRef.current.position.z += speed
    if (groupRef.current.position.z > SIZE / 2) {
      groupRef.current.position.z -= SIZE * 2
    }
    const targetY = -(uav.altitude_ft * 0.0004) - 15
    groupRef.current.position.y = THREE.MathUtils.lerp(groupRef.current.position.y, targetY, 0.02)
  })

  return (
    <group ref={groupRef} position={[0, -15, offsetZ]}>
      <mesh geometry={geometry} receiveShadow>
        <meshStandardMaterial
          vertexColors
          color="#ffffff" // Restored to white so vertex colors show properly
          roughness={0.88}
          metalness={0.02}
          flatShading={false}
        />
      </mesh>

      {/* Tiered Pine Tree Layers mapped with per-instance dynamic colors */}
      <instancedMesh ref={leaves1Ref} args={[coneGeo1, undefined, treeData.length]} receiveShadow castShadow>
        <meshStandardMaterial color="#ffffff" roughness={0.9} metalness={0.0} flatShading />
      </instancedMesh>
      <instancedMesh ref={leaves2Ref} args={[coneGeo2, undefined, treeData.length]} receiveShadow castShadow>
        <meshStandardMaterial color="#ffffff" roughness={0.9} metalness={0.0} flatShading />
      </instancedMesh>
      <instancedMesh ref={leaves3Ref} args={[coneGeo3, undefined, treeData.length]} receiveShadow castShadow>
        <meshStandardMaterial color="#ffffff" roughness={0.9} metalness={0.0} flatShading />
      </instancedMesh>
      <instancedMesh ref={trunksRef} args={[cylinderGeo, undefined, treeData.length]} receiveShadow castShadow>
        <meshStandardMaterial color="#ffffff" roughness={1.0} metalness={0.0} flatShading />
      </instancedMesh>
    </group>
  )
}

const MountainTerrain: React.FC = () => {
  return (
    <group>
      <TerrainTile offsetZ={0} />
      <TerrainTile offsetZ={-SIZE} />
      {/* Restored lighter atmospheric depth to match the lush terrain */}
      <fog attach="fog" args={['#08354bff', 55, SIZE * 0.68]} />
    </group>
  )
}

export default MountainTerrain
