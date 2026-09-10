import React, { useMemo, useRef } from 'react'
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
  
  // Clone to prevent disposal issues, just like the engine
  const clone = useMemo(() => {
    const c = fbx.clone(true)
    
    // Fix materials and find propeller
    c.traverse((obj) => {
      if (obj instanceof THREE.Mesh) {
        // Ensure materials are two-sided or front-sided properly
        const mats = Array.isArray(obj.material) ? obj.material : [obj.material]
        mats.forEach((mat: THREE.Material) => {
          if (mat) {
            mat.side = THREE.FrontSide
            // Apply a slight metallic/aerospace look if it's standard material
            if ('color' in mat && 'metalness' in mat) {
              const m = mat as THREE.MeshStandardMaterial
              m.metalness = 0.5
              m.roughness = 0.6
              m.envMapIntensity = 1.0
            }
          }
        })
      }
    })
    
    // Scale it down appropriately so it looks right next to the engine or terrain
    // We'll adjust scale later based on actual dimensions
    c.scale.set(0.01, 0.01, 0.01)
    
    return c
  }, [fbx])

  // Call onLoad after initial render
  useMemo(() => {
    if (onLoad) onLoad()
  }, [onLoad, clone])

  // Animation and positioning loop
  useFrame(() => {
    if (!groupRef.current) return
    const state = useTwinStore.getState()
    const { uav, telemetry } = state

    // 1. Position mapping
    // We don't do real physics, just a deterministic offset for visual flair
    // Altitude -> Y position
    // We map 0-30000 ft to some reasonable Y offset in the scene
    const targetY = uav.altitude_ft * 0.0005 
    
    // Pitch based on whether we are climbing or descending (rate of change of altitude)
    // Since we don't have a history of altitude strictly for the visual frame, 
    // we can use flight phase to fake it or just set a static pitch based on phase.
    let targetPitch = 0
    if (uav.phase === 'climb') targetPitch = 0.15
    if (uav.phase === 'descend') targetPitch = -0.15

    // Roll based on some fake turning or just keep level
    const targetRoll = 0 // Keeping it level for now

    // Smoothly interpolate position and rotation
    groupRef.current.position.y = THREE.MathUtils.lerp(groupRef.current.position.y, targetY, 0.05)
    groupRef.current.rotation.x = THREE.MathUtils.lerp(groupRef.current.rotation.x, targetPitch, 0.05)
    groupRef.current.rotation.z = THREE.MathUtils.lerp(groupRef.current.rotation.z, targetRoll, 0.05)

    // 2. Propeller Animation
    // We traverse to find the propeller and rotate it based on RPM
    clone.traverse((obj) => {
      // Assuming the propeller mesh has "prop" or "rotor" in its name
      const name = obj.name.toLowerCase()
      if (name.includes('prop') || name.includes('rotor') || name.includes('blade')) {
        // Rotate around Z axis (or whatever axis the prop is aligned to)
        // Adjust axis based on actual FBX orientation
        const rpm = telemetry.rpm
        // Convert RPM to radians per frame (very fast)
        const rotSpeed = (rpm / 60) * Math.PI * 2 * 0.016 // roughly 60fps
        obj.rotation.z += rotSpeed
      }
    })
  })

  return (
    <group ref={groupRef}>
      <primitive object={clone} />
    </group>
  )
}

// Preload the model
useLoader.preload(FBXLoader, '/models/Heron_UAV.fbx')

export default UavModel3D
