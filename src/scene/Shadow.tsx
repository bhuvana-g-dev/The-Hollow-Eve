import { useEffect, useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { useGame } from '../state/store'
import { groundY } from '../core/journey'
import { WORLD, blockingProps, isInterior } from '../core/content'
import { boxFromCentre } from '../core/collision'
import { shadowGone, shadowSpot } from '../core/shadow'

/**
 * A dark figure that appears behind the player when the world reacts to a task.
 * It vanishes after a few seconds, or as soon as the player turns to look at it.
 * The rules (distance, lifetime, look cone, indoor placement) are in src/core/shadow.ts.
 */
export function Shadow() {
  const nonce = useGame((s) => s.fx.shadowNonce)
  const { camera } = useThree()
  const group = useRef<THREE.Group>(null!)
  const born = useRef(0)
  const fwd = useMemo(() => new THREE.Vector3(), [])
  const spot = useMemo(() => ({ x: 0, z: 0 }), [])

  useEffect(() => {
    if (!nonce) return
    camera.getWorldDirection(fwd)
    fwd.y = 0
    fwd.normalize()
    const { scene, flags } = useGame.getState()
    // Indoors the figure stays inside the walls and out of the furniture, on the line behind her.
    const indoors = isInterior(scene)
    const world = WORLD[scene]
    shadowSpot(
      camera.position.x,
      camera.position.z,
      fwd.x,
      fwd.z,
      indoors ? world.bounds : null,
      indoors ? blockingProps(world, flags).map((p) => boxFromCentre(p.x, p.z, p.w, p.d)) : [],
      spot,
    )
    // On the journey the ground is not flat.
    const sy = scene === 'journey' ? groundY(spot.x, spot.z) : 0
    group.current.position.set(spot.x, sy, spot.z)
    group.current.lookAt(camera.position.x, sy, camera.position.z)
    group.current.visible = true
    born.current = performance.now()
  }, [nonce, camera, fwd, spot])

  useFrame(() => {
    const g = group.current
    if (!g.visible) return
    camera.getWorldDirection(fwd)
    fwd.y = 0
    fwd.normalize()
    if (shadowGone(performance.now() - born.current, camera.position.x, camera.position.z, fwd.x, fwd.z, g.position.x, g.position.z)) {
      g.visible = false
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
