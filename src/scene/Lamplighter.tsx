import { Suspense, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { useGLTF } from '@react-three/drei'
import * as THREE from 'three'
import { WORLD } from '../core/content'
import { boxFromCentre } from '../core/collision'
import { heardRadius, recoveryStep, tickClock, tickQuiet } from '../core/hush'
import { LAMPLIGHTER, stepWalker } from '../core/walker'
import { encounter } from '../state/encounter'
import { live } from '../state/live'
import { useGame } from '../state/store'
import { GHOST_URL } from './GhostModel'
import { fitObject } from './ModelSlot'

const noRay = () => {}
const FIT = { w: 1.0, h: 2.15, d: 1.0 }
/** Recovery is shown in this many steps (B14). With reduce-motion, two. */
const STEPS = 5

/** Marta Varley in her mourning cowl (story.md B4a). The hooded-woman model, unlit and grey. */
function Model() {
  const { scene } = useGLTF(GHOST_URL)
  const obj = useMemo(() => {
    const o = scene.clone(true)
    o.traverse((m) => {
      const mesh = m as THREE.Mesh
      if (!mesh.isMesh) return
      mesh.raycast = noRay
      const mat = (mesh.material as THREE.MeshStandardMaterial).clone()
      mat.color = new THREE.Color('#8a8a8a') // grey and cold as old wax
      mesh.material = mat
    })
    const wrap = new THREE.Group()
    wrap.add(o)
    fitObject(o, FIT)
    return wrap
  }, [scene])
  return <primitive object={obj} />
}

/** Built-in stand-in while the model loads (or if it fails). */
function Stand() {
  return (
    <group>
      <mesh position={[0, 0.95, 0]} raycast={noRay}>
        <capsuleGeometry args={[0.3, 1.2, 4, 10]} />
        <meshStandardMaterial color="#2a2a2c" roughness={1} />
      </mesh>
      <mesh position={[0, 1.9, 0]} raycast={noRay}>
        <coneGeometry args={[0.28, 0.5, 10]} />
        <meshStandardMaterial color="#1e1e20" roughness={1} />
      </mesh>
    </group>
  )
}

/**
 * Stage 6: the Lamplighter walks the street (story.md B12). The rules are pure TypeScript
 * (core/walker, core/hush). This component only feeds them the hero's position and noise,
 * draws her, and passes rare events to the store.
 */
export function Lamplighter() {
  const group = useRef<THREE.Group>(null!)
  const boxes = useMemo(
    () => WORLD.village.props.filter((p) => p.solid).map((p) => boxFromCentre(p.x, p.z, p.w, p.d)),
    [],
  )

  useFrame((_, raw) => {
    const g = group.current
    if (!encounter.active) {
      g.visible = false
      return
    }
    const w = encounter.walker
    g.visible = true
    g.position.set(w.x, 0, w.z)
    g.rotation.y = w.heading

    const s = useGame.getState()
    // Paused while reading, fading or not playing: the encounter waits for the player.
    if (s.phase !== 'playing' || s.modal !== 'none' || s.fade) return
    const dt = Math.min(raw, 0.05)
    const h = encounter.hush
    const inp = encounter.input
    const out = encounter.output

    tickClock(h, dt)
    inp.dt = dt
    inp.heroX = live.x
    inp.heroZ = live.z
    inp.radius = heardRadius(live.noise, live.hooded, w.pass === 0 ? 0.7 : 1)
    inp.burst = encounter.burst
    inp.decoy = encounter.decoy
    inp.decoyX = encounter.decoyX
    inp.decoyZ = encounter.decoyZ
    inp.lampLit = !s.flags.n_lamp_a_out
    encounter.burst = false
    encounter.decoy = false

    stepWalker(w, h, inp, LAMPLIGHTER, boxes, WORLD.village.bounds, out)
    tickQuiet(h, dt, out.inside)

    if (out.strike === 2) {
      s.softFail()
      return
    }
    if (out.strike === 1) s.onStrike(h.live)
    if (out.snuffed) s.setFlag('n_lamp_a_out')
    if (out.atDecoy) {
      if (!s.flags.n_lamp_a_out) s.setFlag('dorrit_saved')
      s.setFlag('n_survive')
    }

    // The HUD changes only when the strike count or the recovery step changes.
    const steps = s.reduceMotion ? 2 : STEPS
    const step = recoveryStep(h, steps)
    if (s.hush.live !== h.live || s.hush.step !== step) s.setHushHud({ live: h.live, step })
  })

  return (
    <group ref={group} visible={false}>
      <Suspense fallback={<Stand />}>
        <Model />
      </Suspense>
      {/* the long brass snuffer */}
      <mesh position={[0.32, 1.2, 0.25]} rotation={[0.5, 0, 0.1]} raycast={noRay}>
        <cylinderGeometry args={[0.015, 0.015, 1.6, 6]} />
        <meshStandardMaterial color="#8a6a30" metalness={0.7} roughness={0.4} />
      </mesh>
    </group>
  )
}
