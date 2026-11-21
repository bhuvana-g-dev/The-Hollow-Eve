import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import type * as THREE from 'three'
import { SILAS_WINDOW, SITTER_WINDOWS, headLean, leanTargetZ, sitterShown, type SitterWindow } from '../core/sitters'
import { live } from '../state/live'
import { isPaused, useGame } from '../state/store'

/**
 * The seated Quiet Ones in the dark windows (story.md B12, R5). A dark silhouette against a faint
 * cold glow on the glass. Each head leans after the hero. They never hear anything: no encounter
 * is configured for them (B14). Everything changes per frame through refs, without re-rendering.
 */

const noRay = () => {}

interface Slot {
  group: THREE.Group | null
  head: THREE.Mesh | null
  glow: THREE.MeshBasicMaterial | null
}

function Sitter({ w, slot }: { w: SitterWindow; slot: Slot }) {
  return (
    <group ref={(g) => (slot.group = g)} position={[w.x, w.y, w.z]} rotation={[0, w.face * (Math.PI / 2), 0]} visible={false}>
      {/* the faint light in the room behind the glass */}
      <mesh position={[0, 0, 0.01]} raycast={noRay}>
        <planeGeometry args={[0.8, 0.95]} />
        <meshBasicMaterial ref={(m) => (slot.glow = m)} color="#2c3846" toneMapped={false} />
      </mesh>
      {/* shoulders and head, seated, facing out */}
      <mesh position={[0, -0.36, 0.02]} scale={[1, 0.55, 0.15]} raycast={noRay}>
        <sphereGeometry args={[0.3, 12, 8]} />
        <meshBasicMaterial color="#050506" />
      </mesh>
      <mesh ref={(m) => (slot.head = m)} position={[0, -0.02, 0.02]} scale={[1, 1.15, 0.15]} raycast={noRay}>
        <sphereGeometry args={[0.12, 12, 8]} />
        <meshBasicMaterial color="#050506" />
      </mesh>
    </group>
  )
}

export function Sitters() {
  const slots = useRef<Slot[]>(SITTER_WINDOWS.map(() => ({ group: null, head: null, glow: null })))
  const silas = useRef<Slot>({ group: null, head: null, glow: null })

  useFrame(() => {
    if (isPaused()) return
    const { fx, flags } = useGame.getState()
    const flashing = performance.now() < fx.windowFlashUntil
    const nightOver = !!flags.n_survive
    // B12 n_answered: the Answer learned the hero's voice, and its Quiet Ones lean toward the house.
    const towardZ = leanTargetZ(live.z, !!flags.n_answered, nightOver)
    for (let i = 0; i < SITTER_WINDOWS.length; i++) {
      const s = slots.current[i]
      const w = SITTER_WINDOWS[i]
      if (!s.group) continue
      s.group.visible = sitterShown(i, fx.sitters, flashing, fx.nightSitters, nightOver)
      if (!s.group.visible) continue
      if (s.glow) s.glow.color.setHex(flashing ? 0x9fb0c8 : 0x2c3846) // the flash lights the room behind
      // Along the facade, local +x is world -z for a window facing east, +z facing west.
      if (s.head) s.head.position.x = -w.face * headLean(w.z, towardZ)
    }
    const sg = silas.current
    if (sg.group) {
      sg.group.visible = fx.lightsOut.includes('lit_house_b')
      if (sg.group.visible && sg.head) sg.head.position.x = -SILAS_WINDOW.face * headLean(SILAS_WINDOW.z, towardZ)
    }
  })

  return (
    <>
      {SITTER_WINDOWS.map((w, i) => (
        <Sitter key={`${w.house}-${w.z}`} w={w} slot={slots.current[i]} />
      ))}
      <Sitter w={SILAS_WINDOW} slot={silas.current} />
    </>
  )
}
