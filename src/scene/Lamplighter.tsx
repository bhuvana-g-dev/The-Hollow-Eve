import { Suspense, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { useGLTF } from '@react-three/drei'
import * as THREE from 'three'
import { INTERACT_POS, WORLD } from '../core/content'
import { boxFromCentre } from '../core/collision'
import { heardRadius, recoveryStep, tickClock, tickQuiet } from '../core/hush'
import { LAMPLIGHTER, WELL_STAND, houseAt, stepWalker, turnToward } from '../core/walker'
import { encounter } from '../state/encounter'
import { live } from '../state/live'
import { isPaused, useGame } from '../state/store'
import { GHOST_URL } from './GhostModel'
import { Fallback } from './ModelSlot'
import { fitObject } from './ModelSlot'

const noRay = () => {}
const FIT = { w: 1.0, h: 2.15, d: 1.0 }
/** Stage 7: the four doors the hero can be in (B12): A, B, C and the Keeper's House. */
const HOUSE_DOORS = ['school_door', 'reeve_door', 'hallam_door', 'keeper_door'].map((id) => ({ x: INTERACT_POS[id].x, z: INTERACT_POS[id].z }))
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
 * Marta for the well chamber (B13 endings, slice 10): the same hooded model and brass snuffer.
 * The parent group places her. `lying`: she has set down the snuffer beside her and lain down.
 */
export function MartaFigure({ lying = false }: { lying?: boolean }) {
  return (
    <group>
      {/* B13 ending A: she lies down (on her back, feet toward where she stood) */}
      <group rotation={[lying ? -Math.PI / 2 : 0, 0, 0]} position={[0, lying ? 0.25 : 0, lying ? 1.0 : 0]}>
        <Fallback fallback={<Stand />}>
          <Suspense fallback={<Stand />}>
            <Model />
          </Suspense>
        </Fallback>
      </group>
      {lying ? (
        <mesh position={[0.55, 0.03, 0]} rotation={[Math.PI / 2, 0, 0.2]} raycast={noRay}>
          <cylinderGeometry args={[0.015, 0.015, 1.6, 6]} />
          <meshStandardMaterial color="#8a6a30" metalness={0.7} roughness={0.4} />
        </mesh>
      ) : (
        <mesh position={[0.32, 1.2, 0.25]} rotation={[0.5, 0, 0.1]} raycast={noRay}>
          <cylinderGeometry args={[0.015, 0.015, 1.6, 6]} />
          <meshStandardMaterial color="#8a6a30" metalness={0.7} roughness={0.4} />
        </mesh>
      )}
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

  // Stage 7: her yaw toward the house the hero is in, smoothed (slice 10).
  const yaw = useRef(0)
  const faced = useRef(false)
  const faceIdx = useRef(2) // the green door: the hero is drawn to house C first (B12 task7_done)

  useFrame((_, raw) => {
    if (isPaused()) return
    const g = group.current
    const s = useGame.getState()
    // B12 Stage 7: after the night she stands at the well. A resumed game has no round running,
    // so she is placed by the well.
    const after = !!s.flags.n_survive
    if (!encounter.active && !after) {
      g.visible = false
      return
    }
    const w = encounter.walker
    g.visible = true
    if (encounter.active) g.position.set(w.x, 0, w.z)
    else g.position.set(WELL_STAND.x, 0, WELL_STAND.z)
    if (after) {
      // "turned toward whichever house the hero is in" (B12): the door the hero is at, or was last at.
      const i = houseAt(live.x, live.z, HOUSE_DOORS, 4)
      if (i >= 0) faceIdx.current = i
      const d = HOUSE_DOORS[faceIdx.current]
      const target = Math.atan2(d.x - g.position.x, d.z - g.position.z)
      // Coming out of a house, she is already turned toward it (she turned while the hero was inside).
      // At the moment the night ends she turns from the well slowly.
      if (!faced.current) yaw.current = i >= 0 || !encounter.active ? target : w.heading
      else if (s.reduceMotion) yaw.current = target
      else yaw.current = turnToward(yaw.current, target, Math.min(raw, 0.05) * 0.9)
      faced.current = true
      g.rotation.y = yaw.current
    } else {
      g.rotation.y = w.heading
    }

    // Paused while reading, fading or not playing: the encounter waits for the player.
    if (!encounter.active || s.phase !== 'playing' || s.modal !== 'none' || s.fade) return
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
      <Fallback fallback={<Stand />}>
        <Suspense fallback={<Stand />}>
          <Model />
        </Suspense>
      </Fallback>
      {/* the long brass snuffer */}
      <mesh position={[0.32, 1.2, 0.25]} rotation={[0.5, 0, 0.1]} raycast={noRay}>
        <cylinderGeometry args={[0.015, 0.015, 1.6, 6]} />
        <meshStandardMaterial color="#8a6a30" metalness={0.7} roughness={0.4} />
      </mesh>
    </group>
  )
}
