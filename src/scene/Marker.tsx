import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import type * as THREE from 'three'
import { useGame } from '../state/store'
import { candidatesFor } from '../core/targeting'

/** A small glowing red gem that floats over whatever the hero can interact with. */
export function Marker() {
  const scene = useGame((s) => s.scene)
  const cands = useMemo(() => candidatesFor(scene), [scene])
  const ref = useRef<THREE.Mesh>(null!)

  useFrame(({ clock }) => {
    const { target, reduceMotion } = useGame.getState()
    let c = null
    for (const k of cands) if (k.id === target) c = k
    const m = ref.current
    if (!c) {
      m.visible = false
      return
    }
    const t = clock.elapsedTime
    m.visible = true
    m.position.set(c.x, c.y + (reduceMotion ? 0 : Math.sin(t * 3) * 0.06), c.z)
    m.rotation.y = reduceMotion ? 0 : t * 2
  })

  return (
    <mesh ref={ref} visible={false}>
      <octahedronGeometry args={[0.09, 0]} />
      <meshBasicMaterial color="#ff4a4a" toneMapped={false} fog={false} />
    </mesh>
  )
}
