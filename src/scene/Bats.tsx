import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { audio } from '../audio/audio'
import { groundY } from '../core/journey'
import {
  BATS_CAPTION, BAT_COUNT, GLIMPSE_GAP_S, SWARM_GAP_S, SWARM_S, batAt, batsAllowed, gapIn, glimpseAllowed, newBatPose,
  newSwarm, planSwarm, type AtmosphereContext,
} from '../core/atmosphere'
import { live } from '../state/live'
import { useGame } from '../state/store'

/**
 * Dread on the Lamp Road (src/core/atmosphere.ts). A swarm of bats crosses the sky now and then,
 * drawn as one instanced mesh (one draw call), with a generated sound and a caption. After Wynne's
 * note the Tall One is also glimpsed behind her now and then, through the existing `Shadow`.
 * Never with reduce-motion on, never in a panel or a staged moment, and nothing here can hurt her.
 */

const noRay = () => {}

/** Reused every frame: no allocation in the frame loop. */
const dummy = new THREE.Object3D()
const pose = newBatPose()

/**
 * One bat, facing +z: a small body and two wings that sweep out and up. The wings flap by scaling
 * the bat's height from 1 to -1, which swings the wing tips up and down (the shape is flat in
 * the middle of the stroke, like a real bat seen edge-on).
 */
function batGeometry(): THREE.BufferGeometry {
  const v = new Float32Array([
    // left wing
    0, 0, 0.08, -0.46, 0.16, -0.06, -0.14, 0.02, -0.16,
    -0.14, 0.02, -0.16, -0.46, 0.16, -0.06, -0.3, 0.06, -0.2,
    // right wing
    0, 0, 0.08, 0.14, 0.02, -0.16, 0.46, 0.16, -0.06,
    0.14, 0.02, -0.16, 0.3, 0.06, -0.2, 0.46, 0.16, -0.06,
    // body and head
    0, 0.02, 0.16, -0.045, 0, -0.14, 0.045, 0, -0.14,
  ])
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.BufferAttribute(v, 3))
  return g
}

/** Bats look bigger on screen than real ones; the scale makes a wingspan of about a metre. */
const SCALE = 1.1

export function Atmosphere() {
  const mesh = useRef<THREE.InstancedMesh>(null!)
  const geo = useMemo(batGeometry, [])
  const swarm = useRef(newSwarm())
  const st = useRef({
    since: 0,
    /** Seconds into the swarm that is flying, or -1 when none is. */
    t: -1,
    /** Seconds of allowed time until the next swarm. */
    nextIn: 8 + Math.random() * 20,
    /** The same for a glimpse of the Tall One. */
    glimpseIn: gapIn(GLIMPSE_GAP_S, Math.random) * 0.5,
    gy: 0,
  })
  const ctx = useRef<AtmosphereContext>({ scene: 'journey', playing: true, paused: false, reduceMotion: false, busy: false, sinceStartS: 0 })

  useFrame((_, delta) => {
    const g = useGame.getState()
    const s = st.current
    const c = ctx.current
    const dt = Math.min(delta, 0.1)
    s.since += dt
    c.scene = g.scene
    c.playing = g.phase === 'playing'
    c.paused = g.paused
    c.reduceMotion = g.reduceMotion
    c.busy = g.modal !== 'none' || !!g.acting || !!g.leaving || g.fade
    c.sinceStartS = s.since

    if (s.t >= 0) {
      s.t += dt
      if (s.t >= SWARM_S) {
        s.t = -1
        mesh.current.visible = false
        s.nextIn = gapIn(SWARM_GAP_S, Math.random)
        return
      }
      const m = mesh.current
      for (let i = 0; i < BAT_COUNT; i++) {
        batAt(i, s.t, swarm.current, pose)
        dummy.position.set(pose.x, pose.y + s.gy, pose.z)
        dummy.rotation.set(0, pose.heading, 0)
        // inactive bats are scaled to nothing; flying bats flap through scale.y
        dummy.scale.set(SCALE, pose.active ? SCALE * pose.flap : 0, SCALE)
        dummy.updateMatrix()
        m.setMatrixAt(i, dummy.matrix)
      }
      m.instanceMatrix.needsUpdate = true
      return
    }

    if (batsAllowed(c)) {
      s.nextIn -= dt
      if (s.nextIn <= 0) {
        planSwarm(live.x, live.z, live.yaw, Math.random, swarm.current)
        s.gy = groundY(live.x, live.z)
        s.t = 0
        mesh.current.visible = true
        audio.cue('bats')
        g.say(BATS_CAPTION)
      }
    }
    // The Tall One, behind her, after Wynne's note: the same figure and rules as every `shadow` reaction.
    if (glimpseAllowed(c, g.flags)) {
      s.glimpseIn -= dt
      if (s.glimpseIn <= 0) {
        s.glimpseIn = gapIn(GLIMPSE_GAP_S, Math.random)
        useGame.setState((x) => ({ fx: { ...x.fx, shadowNonce: x.fx.shadowNonce + 1 } }))
      }
    }
  })

  return (
    <instancedMesh ref={mesh} args={[undefined, undefined, BAT_COUNT]} frustumCulled={false} visible={false} raycast={noRay}>
      <primitive object={geo} attach="geometry" />
      {/* Black against the dim sky, fog or not: a swarm must read as a silhouette at any distance. */}
      <meshBasicMaterial color="#030405" side={THREE.DoubleSide} fog={false} />
    </instancedMesh>
  )
}
