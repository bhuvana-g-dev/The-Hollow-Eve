import { Suspense, useEffect, useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { useGLTF } from '@react-three/drei'
import * as THREE from 'three'
import { GHOST_URL } from './GhostModel'
import { Fallback, fitObject, type Fit } from './ModelSlot'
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
      <Fallback fallback={<StandIn />}>
        <Suspense fallback={<StandIn />}>
          <TallOneModel />
        </Suspense>
      </Fallback>
    </group>
  )
}

/** The Tall One's height: taller than the hero (1.7 m). */
const TALL: Fit = { w: 1.7, h: 2.6, d: 1.7 }

/** Built in code: shown while the model loads, or if it fails to load. The old black figure. */
function StandIn() {
  return (
    <>
      <mesh position={[0, 0.9, 0]} raycast={() => {}}>
        <capsuleGeometry args={[0.26, 1.1, 4, 8]} />
        <meshBasicMaterial color="#000" />
      </mesh>
      <mesh position={[0, 1.78, 0]} raycast={() => {}}>
        <sphereGeometry args={[0.17, 12, 10]} />
        <meshBasicMaterial color="#000" />
      </mesh>
    </>
  )
}

/**
 * The hooded woman from the title card (the same model, ASSETS.md). Darkened, with a faint cold
 * self-light so the figure can be read in a black room or a foggy road: it is a shape, not a person.
 * The model faces +z, and the group is turned to face the camera when it appears.
 */
function TallOneModel() {
  const { scene } = useGLTF(GHOST_URL)
  const obj = useMemo(() => {
    const o = scene.clone(true)
    o.traverse((m) => {
      const mesh = m as THREE.Mesh
      if (!mesh.isMesh) return
      mesh.raycast = () => {}
      const mat = (mesh.material as THREE.MeshStandardMaterial).clone()
      mat.color.multiplyScalar(0.4)
      mat.emissive = new THREE.Color('#8aa0d8')
      mat.emissiveMap = mat.map ?? null
      mat.emissiveIntensity = 0.22
      mesh.material = mat
    })
    const wrap = new THREE.Group()
    wrap.add(o)
    fitObject(o, TALL)
    return wrap
  }, [scene])
  return <primitive object={obj} />
}
