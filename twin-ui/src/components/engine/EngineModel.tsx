import React, { useRef, useEffect, useState, useCallback, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import { useLoader } from '@react-three/fiber'
import { FBXLoader } from 'three/examples/jsm/loaders/FBXLoader.js'
import * as THREE from 'three'
import { useTwinStore } from '../../state/twinStore'
import type { EngineMode, EngineTelemetry } from '../../state/twinStore'
import type { ThreeEvent } from '@react-three/fiber'
import { COMPONENT_MAP, FAULT_COMPONENT_MAP } from '../../data/engineComponentMap'

interface EngineModelProps {
  onLoad?: () => void
}

// BASE: Muted sage/slate green-gray — desaturated olive-gray, matte finish
const BASE_COLOR    = new THREE.Color(0x8F9C93)  // sage green-gray
const SELECT_COLOR  = new THREE.Color(0x66CCFF)  // light blue selection highlight
const HEAT_COLOR    = new THREE.Color(0xff4400)  // fault heat warm red-orange
const HEAT_EMISSIVE = new THREE.Color(0xff2200)  // emissive heat glow

// ── Main component ────────────────────────────────────────────────────────
const EngineModel: React.FC<EngineModelProps> = ({ onLoad }) => {
  const fbx = useLoader(FBXLoader, '/models/Rotax_915.FBX')
  const cloneRef = useRef<THREE.Group | null>(null)
  const [ready, setReady] = useState(false)
  const onLoadRef = useRef(onLoad)
  onLoadRef.current = onLoad

  const engineMode     = useTwinStore((s) => s.engineMode)
  const engineViewMode = useTwinStore((s) => s.engineViewMode)
  const selectedComp   = useTwinStore((s) => s.selectedComponent)
  const hoveredComp  = useTwinStore((s) => s.hoveredComponent)
  const setSelected  = useTwinStore((s) => s.setSelectedComponent)
  const setHovered   = useTwinStore((s) => s.setHoveredComponent)
  const fault        = useTwinStore((s) => s.fault)

  // ── Clone + material setup on first load ─────────────────────────────
  useEffect(() => {
    if (!fbx) return

    const clone = fbx.clone(true) as THREE.Group

    // ── Scale & center ──────────────────────────────────────────────────
    const box = new THREE.Box3().setFromObject(clone)
    const size = new THREE.Vector3()
    const center = new THREE.Vector3()
    box.getSize(size)
    box.getCenter(center)

    const maxDim = Math.max(size.x, size.y, size.z)
    if (maxDim > 0) {
      clone.scale.setScalar(7.0 / maxDim)
    }

    const box2 = new THREE.Box3().setFromObject(clone)
    box2.getCenter(center)
    clone.position.sub(center)

    // ── Per-mesh: clone material + assign base PBR properties ───────────
    clone.traverse((obj) => {
      const nameLower = obj.name.toLowerCase()

      // Hide ground / plane helpers
      if (nameLower.includes('plane') || nameLower.includes('ground')) {
        obj.visible = false
        return
      }

      if (!(obj instanceof THREE.Mesh)) return
      
      // Store original position and a deterministic push vector for exploded view
      if (!obj.userData.origPos) {
        obj.userData.origPos = obj.position.clone()
        // Compute outward vector relative to the engine center (which is roughly 0,0,0 after above centering)
        const worldPos = new THREE.Vector3()
        obj.getWorldPosition(worldPos)
        obj.userData.pushVec = worldPos.clone().normalize().multiplyScalar(40.0) // adjust distance as needed based on scale
      }

      // Clone the material per-mesh so no two meshes share an instance
      if (Array.isArray(obj.material)) {
        obj.material = obj.material.map((m: THREE.Material) => m.clone())
      } else if (obj.material) {
        obj.material = obj.material.clone()
      }

      const mats = Array.isArray(obj.material) ? obj.material : [obj.material]
      mats.forEach((mat: THREE.Material) => {
        if (!mat) return
        mat.side = THREE.FrontSide

        // Assign muted sage/slate green-gray base color
        if ('color' in mat) {
          const m = mat as THREE.MeshStandardMaterial
          m.color.copy(BASE_COLOR)
        }

        // PBR: non-metallic matte finish
        if ('metalness' in mat) {
          const m = mat as THREE.MeshStandardMaterial
          m.metalness = 0.15   // low metalness
          m.roughness = 0.65   // medium-high roughness
          m.envMapIntensity = 0.4  // subtle ambient
        }

        // Clear emissive entirely
        if ('emissive' in mat) {
            const m = mat as THREE.MeshStandardMaterial
            m.emissive.setHex(0x000000)
            m.emissiveIntensity = 0
        }

        mat.needsUpdate = true
      })
    })

    cloneRef.current = clone
    setReady(true)
    onLoadRef.current?.()
  }, [fbx])

  // ── Global Clipping Plane for Section View ────────────
  const clipPlane = useMemo(() => new THREE.Plane(new THREE.Vector3(1, 0, -0.2).normalize(), 0), [])

  // ── Per-frame rendering ──────────────────────────────────────────────
  useFrame((state) => {
    if (!cloneRef.current || !ready) return

    // Animate exploded view position
    cloneRef.current.traverse((obj) => {
      if (obj instanceof THREE.Mesh && obj.userData.origPos) {
        if (engineViewMode === 'exploded') {
          const targetPos = obj.userData.origPos.clone().add(obj.userData.pushVec)
          obj.position.lerp(targetPos, 0.05)
        } else {
          obj.position.lerp(obj.userData.origPos, 0.05)
        }
      }
    })

    // Determine which mesh names are currently fault-highlighted
    const faultActive = fault.active && fault.type !== 'none'
    const faultedMeshNames: Set<string> = new Set(
      faultActive ? (FAULT_COMPONENT_MAP[fault.type] ?? []) : []
    )

    // Pulsing heat intensity (0.15 to 0.45) based on fault severity
    const severityIntensity = fault.severity === 'severe' ? 0.45
      : fault.severity === 'moderate' ? 0.30
      : 0.18
    const heatPulse = faultActive
      ? severityIntensity * (0.7 + 0.3 * Math.sin(state.clock.elapsedTime * 3))
      : 0

    try {
      cloneRef.current.traverse((obj) => {
        if (!(obj instanceof THREE.Mesh) || !obj.material) return

        const name = obj.name
        const isSelected = name === selectedComp
        const isFaulted  = faultedMeshNames.has(name)

        const mats = Array.isArray(obj.material) ? obj.material : [obj.material]
        mats.forEach((mat: THREE.Material) => {
          if (!mat) return

          if ('color' in mat && 'emissive' in mat) {
            const m = mat as THREE.MeshStandardMaterial
            if (isSelected) {
              // Selection overrides everything
              m.color.copy(SELECT_COLOR)
              m.emissive.copy(SELECT_COLOR)
              m.emissiveIntensity = 0.4
            } else if (isFaulted) {
              // Fault heat: warm red-orange color + pulsing emissive glow
              m.color.copy(HEAT_COLOR)
              m.emissive.copy(HEAT_EMISSIVE)
              m.emissiveIntensity = heatPulse
            } else {
              // Normal: base pale blue-grey
              m.color.copy(BASE_COLOR)
              m.emissive.setHex(0x000000)
              m.emissiveIntensity = 0
            }
          }

          if (engineMode === 'diagnostic') {
            mat.transparent = true
            mat.opacity = 0.3
            mat.depthWrite = false
          } else {
            mat.transparent = false
            mat.opacity = 1
            mat.depthWrite = true
          }
          
          // Section view clipping
          mat.clippingPlanes = engineViewMode === 'section' ? [clipPlane] : []
          
          mat.needsUpdate = true
        })
      })
    } catch (_) {}
  })

  // ── Pointer events ───────────────────────────────────────────────────
  const handleClick = useCallback((e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation()
    const name = (e.object as THREE.Mesh)?.name ?? ''
    setSelected(selectedComp === name ? null : name || null)
  }, [selectedComp, setSelected])

  const handlePointerOver = useCallback((e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation()
    const name = (e.object as THREE.Mesh)?.name ?? ''
    if (name) {
      setHovered(name)
      document.body.style.cursor = 'pointer'
    }
  }, [setHovered])

  const handlePointerOut = useCallback(() => {
    setHovered(null)
    document.body.style.cursor = 'auto'
  }, [setHovered])

  if (!ready || !cloneRef.current) return null

  return (
    <primitive
      object={cloneRef.current}
      onClick={handleClick}
      onPointerOver={handlePointerOver}
      onPointerOut={handlePointerOut}
    />
  )
}

export default EngineModel
