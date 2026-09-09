import React, { useRef, useEffect, useState, useCallback } from 'react'
import { useFrame } from '@react-three/fiber'
import { useLoader } from '@react-three/fiber'
import { FBXLoader } from 'three/examples/jsm/loaders/FBXLoader.js'
import * as THREE from 'three'
import { useTwinStore } from '../../state/twinStore'
import type { EngineMode, EngineTelemetry } from '../../state/twinStore'
import type { ThreeEvent } from '@react-three/fiber'
import { COMPONENT_MAP } from '../../data/engineComponentMap'

interface EngineModelProps {
  onLoad?: () => void
}

// ─────────────────────────────────────────────────────────────────────────────
// COLOR CONFIGURATION
// ─────────────────────────────────────────────────────────────────────────────
const BASE_COLOR = new THREE.Color(0xA8BDBF); // Monochromatic pale blue-grey
const SELECT_COLOR = new THREE.Color(0x66CCFF); // Light blue highlight

// ── Main component ────────────────────────────────────────────────────────
const EngineModel: React.FC<EngineModelProps> = ({ onLoad }) => {
  const fbx = useLoader(FBXLoader, '/models/Rotax_915.FBX')
  const cloneRef = useRef<THREE.Group | null>(null)
  const [ready, setReady] = useState(false)
  const onLoadRef = useRef(onLoad)
  onLoadRef.current = onLoad

  const engineMode   = useTwinStore((s) => s.engineMode)
  const selectedComp = useTwinStore((s) => s.selectedComponent)
  const hoveredComp  = useTwinStore((s) => s.hoveredComponent)
  const setSelected  = useTwinStore((s) => s.setSelectedComponent)
  const setHovered   = useTwinStore((s) => s.setHoveredComponent)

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
      clone.scale.setScalar(4.0 / maxDim)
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

        // Assign base pale blue-grey color
        if ('color' in mat) {
          const m = mat as THREE.MeshStandardMaterial
          m.color.copy(BASE_COLOR)
        }

        // PBR properties for matte finish
        if ('metalness' in mat) {
          const m = mat as THREE.MeshStandardMaterial
          m.metalness = 0.15 // low metalness
          m.roughness = 0.65 // medium-high roughness
          m.envMapIntensity = 0.8 // subtle ambient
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

  // ── Per-frame rendering ──────────────────────────────────────────────
  useFrame(() => {
    if (!cloneRef.current || !ready) return

    try {
      cloneRef.current.traverse((obj) => {
        if (!(obj instanceof THREE.Mesh) || !obj.material) return

        const name = obj.name
        const isSelected = name === selectedComp

        const mats = Array.isArray(obj.material) ? obj.material : [obj.material]
        mats.forEach((mat: THREE.Material) => {
          if (!mat) return

          if ('color' in mat && 'emissive' in mat) {
            const m = mat as THREE.MeshStandardMaterial
            if (isSelected) {
               m.color.copy(SELECT_COLOR)
               m.emissive.copy(SELECT_COLOR)
               m.emissiveIntensity = 0.4
            } else {
               m.color.copy(BASE_COLOR)
               m.emissive.setHex(0x000000)
               m.emissiveIntensity = 0
            }
          }

          // Handle diagnostic transparency if needed.
          if (engineMode === 'diagnostic') {
              mat.transparent = true
              mat.opacity = 0.3
              mat.depthWrite = false
          } else {
              mat.transparent = false
              mat.opacity = 1
              mat.depthWrite = true
          }
          mat.needsUpdate = true
        })
      })
    } catch (_) {
    }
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
