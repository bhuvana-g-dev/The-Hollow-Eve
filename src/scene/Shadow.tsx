import { useEffect, useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { useGame } from '../state/store'

const DISTANCE = 9
const LIFETIME_MS = 6000
const GRACE_MS = 500

/**
 * A dark figure that appears behind the player when the world reacts to a task.
 * It vanishes after a few seconds, or as soon as the player turns to look at it.
 */
export function Shadow() {
  const nonce = useGame((s) => s.fx.shadowNonce)
  const { camera } = useThree()
  const group = useRef<THREE.Group>(null!)
  const born = useRef(0)
  const fwd = useMemo(() => new THREE.Vector3(), [])
  const toIt = useMemo(() => new THREE.Vector3(), [])

  useEffect(() => {
    if (!nonce) return
    camera.getWorldDirection(fwd)
    fwd.y = 0
    fwd.normalize()
    group.current.position.set(
      camera.position.x - fwd.x * DISTANCE,
      0,
      camera.position.z - fwd.z * DISTANCE,
    )
    group.current.lookAt(camera.position.x, 0, camera.position.z)
    group.current.visible = true
    born.current = performance.now()
  }, [nonce, camera, fwd])

  useFrame(() => {
    const g = group.current
    if (!g.visible) return
    const age = performance.now() - born.current
    if (age > LIFETIME_MS) {
      g.visible = false
      return
    }
    if (age > GRACE_MS) {
      camera.getWorldDirection(fwd)
      toIt.set(g.position.x - camera.position.x, 0, g.position.z - camera.position.z).normalize()
      fwd.y = 0
      fwd.normalize()
      if (fwd.dot(toIt) > Math.cos((30 * Math.PI) / 180)) g.visible = false
    }
  })

  return (
    <group ref={group} visible={false} raycast={() => {}}>
      <mesh position={[0, 0.9, 0]} raycast={() => {}}>
        <capsuleGeometry args={[0.26, 1.1, 4, 8]} />
        <meshBasicMaterial color="#000" />
      </mesh>
      <mesh position={[0, 1.78, 0]} raycast={() => {}}>
        <sphereGeometry args={[0.17, 12, 10]} />
        <meshBasicMaterial color="#000" />
      </mesh>
    </group>
  )
}
