import React, { useRef, useEffect, useState, useCallback } from 'react'
import { useFrame } from '@react-three/fiber'
import { useLoader } from '@react-three/fiber'
import { FBXLoader } from 'three/examples/jsm/loaders/FBXLoader.js'
import * as THREE from 'three'
import { useTwinStore } from '../../state/twinStore'
import type { EngineMode } from '../../state/twinStore'
import type { ThreeEvent } from '@react-three/fiber'
import { COMPONENT_MAP } from '../../data/engineComponentMap'

interface EngineModelProps {
  onLoad?: () => void
}

// ── Health → emissive values ─────────────────────────────────────────────
function getEmissive(healthPct: number, mode: EngineMode): { color: THREE.Color; intensity: number } {
  if (mode === 'normal') return { color: new THREE.Color(0x000000), intensity: 0 }

  if (healthPct >= 75) {
    return { color: new THREE.Color(0x004411), intensity: mode === 'health' ? 0.35 : 0.2 } // Green
  }
  if (healthPct >= 50) {
    return { color: new THREE.Color(0xff8800), intensity: mode === 'health' ? 0.8 : 0.4 } // Amber
  }
  return { color: new THREE.Color(0xff0000), intensity: mode === 'health' ? 1.0 : 0.5 } // Red
}

// ── Apply material property safely ───────────────────────────────────────
function applyMaterial(
  mat: THREE.Material,
  opts: {
    transparent: boolean
    opacity: number
    depthWrite: boolean
    emissive?: THREE.Color
    emissiveIntensity?: number
  }
) {
  mat.transparent = opts.transparent
  mat.opacity = opts.opacity
  mat.depthWrite = opts.depthWrite

  // Only set emissive if material supports it
  if (opts.emissive !== undefined) {
    const m = mat as THREE.MeshStandardMaterial
    if ('emissive' in m && m.emissive instanceof THREE.Color) {
      m.emissive.copy(opts.emissive)
      if (opts.emissiveIntensity !== undefined) {
        m.emissiveIntensity = opts.emissiveIntensity
      }
    }
  }

  mat.needsUpdate = true
}

// ── Main component ────────────────────────────────────────────────────────
const EngineModel: React.FC<EngineModelProps> = ({ onLoad }) => {
  // Use useLoader directly — more stable than useFBX across strict-mode-like reloads
  const fbx = useLoader(FBXLoader, '/models/Rotax_915.FBX')
  const cloneRef = useRef<THREE.Group | null>(null)
  const [ready, setReady] = useState(false)
  const onLoadRef = useRef(onLoad)
  onLoadRef.current = onLoad

  const engineMode    = useTwinStore((s) => s.engineMode)
  const selectedComp  = useTwinStore((s) => s.selectedComponent)
  const hoveredComp   = useTwinStore((s) => s.hoveredComponent)
  const setSelected   = useTwinStore((s) => s.setSelectedComponent)
  const setHovered    = useTwinStore((s) => s.setHoveredComponent)
  const telemetry     = useTwinStore((s) => s.telemetry)

  // ── Clone + center on first load ────────────────────────────────────
  useEffect(() => {
    if (!fbx) return

    // Clone so the cached loader object is not mutated directly
    const clone = fbx.clone(true) as THREE.Group

    // Center and scale
    const box = new THREE.Box3().setFromObject(clone)
    const size = new THREE.Vector3()
    const center = new THREE.Vector3()
    box.getSize(size)
    box.getCenter(center)

    const maxDim = Math.max(size.x, size.y, size.z)
    if (maxDim > 0) {
      const scale = 2.5 / maxDim
      clone.scale.setScalar(scale)
    }

    // Re-center after scale
    const box2 = new THREE.Box3().setFromObject(clone)
    box2.getCenter(center)
    clone.position.sub(center)

    // Fix materials for dark scene
    clone.traverse((obj) => {
      const nameLower = obj.name.toLowerCase()
      // Hide ground plane if it exists
      if (nameLower.includes('plane') || nameLower.includes('ground')) {
        obj.visible = false
      }

      if (!(obj instanceof THREE.Mesh)) return

      const compKey = Object.keys(COMPONENT_MAP).find(k => k.toLowerCase() === nameLower)
      const compDef = compKey ? COMPONENT_MAP[compKey] : undefined
      
      let isRubber = nameLower.includes('hose') || nameLower.includes('pipe') || nameLower.includes('wire')

      const mats = Array.isArray(obj.material) ? obj.material : [obj.material]
      mats.forEach((mat: THREE.Material) => {
        if (!mat) return
        mat.side = THREE.FrontSide
        
        // Make the base color
        if ('color' in mat) {
          const m = mat as THREE.MeshStandardMaterial
          if (isRubber) {
            m.color.setHex(0x1a1a1c) // Dark rubber
          } else if (compDef) {
             switch(compDef.system) {
               case 'engine': m.color.setHex(0x2a2a2e); break; // Dark gunmetal
               case 'cooling': m.color.setHex(0x00aaff); break; // Cyan/blue
               case 'lubrication': m.color.setHex(0xffaa00); break; // Amber/gold
               case 'turbo': m.color.setHex(0xcc5500); break; // Orange-copper
               case 'controls': m.color.setHex(0x0033cc); break; // Deep blue
               case 'sensors': m.color.setHex(0x8800ff); break; // Purple
               case 'transmission': m.color.setHex(0x888c8d); break; // Titanium/silver-grey
               default: m.color.setHex(0x505459); break;
             }
          } else {
             // default realistic base
             m.color.setHex(0x888c8d); // Titanium/silver-grey for unmapped metals
          }
        }

        // Boost metalness/roughness for PBR look
        if ('metalness' in mat) {
          const m = mat as THREE.MeshStandardMaterial
          if (isRubber) {
             m.metalness = 0.1
             m.roughness = 0.8
          } else {
             m.metalness = 0.8
             m.roughness = 0.3
          }
          m.envMapIntensity = 1.2
        }
      })
    })

    // Log hierarchy
    console.group('%c🔧 Rotax 915 FBX Hierarchy', 'color:#00c8f0;font-weight:bold')
    clone.traverse((obj) => {
      const depth = getDepth(obj)
      const indent = '  '.repeat(depth)
      const tag = obj instanceof THREE.Mesh  ? '📦 MESH '
                : obj instanceof THREE.Group ? '📁 GROUP'
                : '🔷 OBJ  '
      if (obj.name) {
        console.log(`${indent}${tag} "${obj.name}"`)
      }
    })
    console.groupEnd()

    cloneRef.current = clone
    setReady(true)
    onLoadRef.current?.()
  }, [fbx])

  // ── Per-frame material update ─────────────────────────────────────────
  useFrame(() => {
    if (!cloneRef.current || !ready) return

    try {
      cloneRef.current.traverse((obj) => {
        if (!(obj instanceof THREE.Mesh) || !obj.material) return

        const name = obj.name
        const compKey = Object.keys(COMPONENT_MAP).find(k => k.toLowerCase() === name.toLowerCase())
        const compDef = compKey ? COMPONENT_MAP[compKey] : undefined

        // Determine subsystem health
        let healthPct = telemetry.overall_health_pct
        if (compDef) {
          switch (compDef.system) {
            case 'cooling':     healthPct = telemetry.cooling_health_pct; break
            case 'lubrication': healthPct = telemetry.lubrication_health_pct; break
            case 'turbo':       healthPct = telemetry.turbo_health_pct; break
            case 'controls':    healthPct = telemetry.controls_health_pct; break
            case 'sensors':     healthPct = telemetry.sensors_health_pct; break
          }
        }

        const isSelected = name === selectedComp
        const isHovered  = name === hoveredComp
        const { color: emColor, intensity: emIntensity } = getEmissive(healthPct, engineMode)

        const mats = Array.isArray(obj.material) ? obj.material : [obj.material]
        mats.forEach((mat: THREE.Material) => {
          if (!mat) return

          if (isSelected) {
            applyMaterial(mat, {
              transparent: false, opacity: 1, depthWrite: true,
              emissive: new THREE.Color(0x00ffff), emissiveIntensity: 0.8,
            })
          } else if (isHovered) {
            applyMaterial(mat, {
              transparent: false, opacity: 1, depthWrite: true,
              emissive: new THREE.Color(0x00aaff), emissiveIntensity: 0.5,
            })
          } else if (engineMode === 'diagnostic') {
            applyMaterial(mat, {
              transparent: true,
              opacity: compDef ? 0.55 : 0.22,
              depthWrite: false,
              emissive: emColor, emissiveIntensity: emIntensity,
            })
          } else {
            applyMaterial(mat, {
              transparent: false, opacity: 1, depthWrite: true,
              emissive: emColor, emissiveIntensity: emIntensity,
            })
          }
        })
      })
    } catch (_) {
      // Silently ignore transient traversal errors during hot-reload
    }
  })

  // ── Pointer events ─────────────────────────────────────────────────────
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

// ── Helper ────────────────────────────────────────────────────────────────
function getDepth(obj: THREE.Object3D): number {
  let depth = 0
  let cur = obj.parent
  while (cur) { depth++; cur = cur.parent }
  return Math.max(0, depth - 1)
}

export default EngineModel
