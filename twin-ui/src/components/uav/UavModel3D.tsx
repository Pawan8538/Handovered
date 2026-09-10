import React, { useRef, useMemo, useEffect } from 'react'
import { useFrame, useLoader } from '@react-three/fiber'
import { FBXLoader } from 'three-stdlib'
import * as THREE from 'three'
import { useTwinStore } from '../../state/twinStore'

interface UavModel3DProps {
  onLoad?: () => void
}

const UavModel3D: React.FC<UavModel3DProps> = ({ onLoad }) => {
  const fbx = useLoader(FBXLoader, '/models/Heron_UAV.fbx')
  const groupRef = useRef<THREE.Group>(null)
  const propRef = useRef<THREE.Object3D | null>(null)

  const clone = useMemo(() => {
    const c = fbx.clone(true)

    // ── Log full FBX hierarchy for debugging ───────────────────────────
    console.group('[UAV] FBX Hierarchy')
    c.traverse((obj) => {
      const indent = '  '.repeat(obj.userData._depth ?? 0)
      console.log(`${indent}[${obj.type}] name="${obj.name}" uuid=${obj.uuid.slice(0,8)}`)
    })
    console.groupEnd()

    // ── Find propeller heuristically ───────────────────────────────────
    // Strategy: find meshes that:
    //  1. Match known name fragments (prop, rotor, blade, fan, spinner)
    //  2. Or are thin flat meshes far from the model centroid (geometric)
    let bestPropCandidate: THREE.Object3D | null = null
    const PROP_KEYWORDS = ['prop', 'rotor', 'blade', 'fan', 'spinner', 'propr', 'helice', 'airscrew']

    c.traverse((obj) => {
      const nameLower = obj.name.toLowerCase()
      if (PROP_KEYWORDS.some(k => nameLower.includes(k))) {
        bestPropCandidate = obj
        console.log(`[UAV] Propeller candidate found by name: "${obj.name}"`)
      }
    })

    // Fallback: if no name match, find the Object3D with the most children at the front of the model
    if (!bestPropCandidate) {
      let maxChildren = 0
      c.traverse((obj) => {
        if (obj === c) return
        if (obj.children.length > maxChildren && obj instanceof THREE.Group) {
          maxChildren = obj.children.length
          bestPropCandidate = obj
        }
      })
      if (bestPropCandidate) {
        console.warn('[UAV] No prop name found — using heuristic candidate:', (bestPropCandidate as THREE.Object3D).name)
      }
    }

    propRef.current = bestPropCandidate

    // ── Scale & center ─────────────────────────────────────────────────
    const box = new THREE.Box3().setFromObject(c)
    const size = new THREE.Vector3()
    box.getSize(size)
    const maxDim = Math.max(size.x, size.y, size.z)
    if (maxDim > 0) c.scale.setScalar(4.8 / maxDim)

    const box2 = new THREE.Box3().setFromObject(c)
    const center = new THREE.Vector3()
    box2.getCenter(center)
    c.position.sub(center)

    // ── Materials: clean monochromatic UAV look ────────────────────────
    c.traverse((obj) => {
      if (obj instanceof THREE.Mesh) {
        // ── Detect & hide paper-like flat plane objects ────────────────
        // A "paper" artifact is a very large, nearly flat mesh: its
        // bounding box XZ extent >> Y extent AND it sits near y=0
        const meshBox = new THREE.Box3().setFromObject(obj)
        const meshSize = new THREE.Vector3()
        meshBox.getSize(meshSize)
        const maxXZ = Math.max(meshSize.x, meshSize.z)
        if (maxXZ > 1.5 && meshSize.y < 0.05 * maxXZ) {
          // This is a suspiciously flat large mesh — paper/shadow plane
          obj.visible = false
          return
        }
        // Also hide anything named ground/plane/shadow/floor/base/helper
        const nameLower = obj.name.toLowerCase()
        if (['plane', 'ground', 'shadow', 'floor', 'base', 'helper', 'grid'].some(k => nameLower.includes(k))) {
          obj.visible = false
          return
        }

        const mats = Array.isArray(obj.material) ? obj.material : [obj.material]
        mats.forEach((mat: THREE.Material) => {
          if (!mat) return
          mat.side = THREE.FrontSide
          if ('color' in mat && 'metalness' in mat) {
            const m = mat as THREE.MeshStandardMaterial
            m.color.setHex(0xc8d8e0)
            m.metalness = 0.3
            m.roughness = 0.55
            m.envMapIntensity = 0.9
          }
        })
      }
    })

    return c
  }, [fbx])

  useEffect(() => {
    if (onLoad) onLoad()
  }, [onLoad, clone])

  // ── Per-frame animation ────────────────────────────────────────────────
  useFrame((_, delta) => {
    if (!groupRef.current) return
    const { uav, telemetry, flightControls } = useTwinStore.getState()

    // 1. UAV attitude from flight controls
    const targetPitch = flightControls.pitch_cmd * 0.25   // max ±14°
    const targetRoll  = flightControls.roll_cmd  * 0.35   // max ±20°
    const targetYaw   = flightControls.yaw_cmd   * 0.15   // max ±9°

    // Phase-based pitch override in auto mode
    const mode = useTwinStore.getState().uavMode
    let autoPitch = 0
    if (mode === 'auto') {
      if (uav.phase === 'climb')   autoPitch =  0.18
      if (uav.phase === 'descend') autoPitch = -0.12
      if (uav.phase === 'rtb')     autoPitch = -0.08
    }

    const finalPitch = mode === 'auto' ? autoPitch : targetPitch
    const finalRoll  = mode === 'auto' ? 0 : targetRoll
    const finalYaw   = mode === 'auto' ? 0 : targetYaw

    groupRef.current.rotation.x = THREE.MathUtils.lerp(groupRef.current.rotation.x, finalPitch, 0.08)
    groupRef.current.rotation.z = THREE.MathUtils.lerp(groupRef.current.rotation.z, finalRoll, 0.08)
    groupRef.current.rotation.y = THREE.MathUtils.lerp(groupRef.current.rotation.y, finalYaw, 0.08)

    // Slight vertical bob from vibration
    const vib = telemetry.vibration_rms
    groupRef.current.position.y = Math.sin(Date.now() * 0.002) * 0.02 * vib

    // 2. Propeller spin from RPM
    if (propRef.current) {
      const rotSpeed = (telemetry.rpm / 60) * 2 * Math.PI * delta
      propRef.current.rotation.x += rotSpeed  // try X first; adjust if model needs Y/Z
    }
  })

  return (
    <group ref={groupRef}>
      <primitive object={clone} />
    </group>
  )
}

// Preload
useLoader.preload(FBXLoader, '/models/Heron_UAV.fbx')

export default UavModel3D
