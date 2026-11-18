import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { INTERACT_POS } from '../core/content'
import { HOUSES, baseHeight, groundY, routeAhead } from '../core/journey'
import { BEAT, HILL, stepHill, stepsBehind, type HillPhase } from '../core/hill'
import { BOATS, boatS, riverAt } from '../core/river'
import { WATCHER_PRINTS, WATCHER_SPOTS, stepWatcher } from '../core/watcher'
import { audio } from '../audio/audio'
import { journeyEvents } from '../state/encounter'
import { live } from '../state/live'
import { useGame } from '../state/store'
import { Batch, at, noRay } from './Village'

/**
 * Scripted moments on the journey (story.md B10, slice 6). Rules live in core (watcher, hill);
 * this component feeds them and draws the two figures. Per-frame values stay in refs.
 */

const look = new THREE.Vector3()
const ahead = { x: 0, z: 0 }

/** Section 4: the small figure in the light of the street, facing the hero (N13 look-trigger). */
function DunmereWatcher() {
  const group = useRef<THREE.Group>(null!)
  useFrame(({ camera }, raw) => {
    const s = useGame.getState()
    const w = journeyEvents.watcher
    const g = group.current
    const spot = WATCHER_SPOTS[w.index]
    g.visible = !!spot
    if (!spot || s.phase !== 'playing' || s.modal !== 'none' || s.fade) return
    camera.getWorldDirection(look)
    look.y = 0
    const len = look.length() || 1
    const left = stepWatcher(w, live.x, live.z, look.x / len, look.z / len, Math.min(raw, 0.05))
    if (left === 0) s.setFlag('j4_seen') // its reaction flickers the light it stood in
    else if (left > 0) s.runEffects([{ kind: 'flicker', ms: 400 }]) // B10: each time, the light it stood in flickers
    const now = WATCHER_SPOTS[w.index]
    if (!now) {
      g.visible = false
      return
    }
    g.position.set(now.x, groundY(now.x, now.z), now.z)
    g.rotation.y = Math.atan2(live.x - now.x, live.z - now.z)
  })
  return (
    <group ref={group} raycast={noRay}>
      {/* child height, barefoot, dark against the light */}
      <mesh position={[0, 0.55, 0]}>
        <capsuleGeometry args={[0.14, 0.6, 4, 8]} />
        <meshStandardMaterial color="#16181a" roughness={1} />
      </mesh>
      <mesh position={[0, 1.08, 0]}>
        <sphereGeometry args={[0.11, 10, 8]} />
        <meshStandardMaterial color="#1c1e20" roughness={1} />
      </mesh>
      {/* the pool of window light it stands in */}
      <mesh position={[0, 0.03, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[1.8, 20]} />
        <meshBasicMaterial color="#ffb766" transparent opacity={0.12} depthWrite={false} />
      </mesh>
    </group>
  )
}

/** Section 6: the bell, the listening window and the Tall One up the path (B14, the hill). */
function HillBell() {
  const tall = useRef<THREE.Group>(null!)
  const nextStep = useRef(0)
  useFrame((state, raw) => {
    const s = useGame.getState()
    const h = journeyEvents.hill
    const g = tall.current
    if (s.flags.j6_hush || h.phase === 'done') {
      g.visible = false
      return
    }
    if (s.phase !== 'playing' || s.modal !== 'none' || s.fade) return
    // B10: behind the hero, steps one beat late, while the bell listens. A cue, not detection.
    const t = state.clock.elapsedTime
    if (stepsBehind(h, live.noise) && t >= nextStep.current) {
      nextStep.current = t + BEAT.everyS
      audio.play('lateStep') // the sound starts with the beat of silence (BEAT.lateMs)
    }
    const ev = stepHill(h, Math.min(raw, 0.05), live.x, live.z, live.noise)
    switch (ev) {
      case 'toll':
        audio.play('bell')
        s.setHushHold(true) // B14: the line appears at the toll and stays for the window
        live.fogCap = 8 // B10: the fog closes to 8 m
        break
      case 'heard':
        // B14: it approaches (stepHill moved it), the lantern gutters for 2 s, a fresh toll in 5 s.
        audio.play('swell')
        s.runEffects([{ kind: 'flicker', ms: HILL.gutterMs }])
        if (h.heard === 1) s.say('Stand still. Or hold C to creep.') // B14 hint after the first failure
        break
      case 'hushed':
        s.setHushHold(false)
        live.fogCap = Infinity
        s.setFlag('j6_hush')
        break
      case 'left':
        s.setHushHold(false)
        live.fogCap = Infinity
        break
    }
    const phase = h.phase as HillPhase // stepHill may have changed it since the check above
    const on = phase !== 'idle' && phase !== 'done'
    g.visible = on
    if (!on) return
    routeAhead(live.x, live.z, h.ahead, ahead)
    g.position.set(ahead.x, groundY(ahead.x, ahead.z), ahead.z)
    g.rotation.y = Math.atan2(live.x - ahead.x, live.z - ahead.z)
  })
  return (
    <group ref={tall} visible={false} raycast={noRay}>
      {/* the Tall One: an outline, not a body (B3) */}
      <mesh position={[0, 1.5, 0]}>
        <capsuleGeometry args={[0.3, 2.4, 4, 8]} />
        <meshBasicMaterial color="#050607" />
      </mesh>
      <mesh position={[0, 3.05, 0]}>
        <sphereGeometry args={[0.24, 10, 8]} />
        <meshBasicMaterial color="#050607" />
      </mesh>
    </group>
  )
}

/**
 * Section 6: from the hill the valley looks lit like a festival: hundreds of windows. The lights
 * die when the gate lamp is lit (Section 7). They ignore the fog so they show from the overlook.
 * Placement is the implementation's design (DRAFT).
 */
function FestivalGlow() {
  const lit = useGame((s) => !s.flags.j7_lamp)
  const mats = useMemo(() => {
    const out: THREE.Matrix4[] = []
    let seed = 11
    const r = () => {
      seed = (seed * 16807) % 2147483647
      return seed / 2147483647
    }
    for (let i = 0; i < 140; i++) {
      const a = r() * Math.PI * 2
      const d = 12 + r() * 40
      const x = 608 + Math.cos(a) * d * 1.2
      const z = -1125 + Math.sin(a) * d
      out.push(at(x, groundY(x, z) + 1.2 + r() * 2.5, z, 0.5, 0.6, 0.5))
    }
    return out
  }, [])
  if (!lit) return null
  return (
    <Batch mats={mats}>
      <boxGeometry args={[1, 1, 1]} />
      <meshBasicMaterial color="#ffc070" fog={false} toneMapped={false} />
    </Batch>
  )
}

/** B10 Section 4: "it is gone and wet small prints lead on". Shown as each spot is left. */
function WatcherPrints() {
  const refs = useRef<(THREE.Mesh | null)[]>([])
  const shown = useRef(-1)
  useFrame(() => {
    const left = journeyEvents.watcher.index - 1 // the last spot it has left
    if (left === shown.current) return
    shown.current = left
    for (let i = 0; i < WATCHER_PRINTS.length; i++) {
      const m = refs.current[i]
      if (m) m.visible = WATCHER_PRINTS[i].spot <= left
    }
  })
  return (
    <group raycast={noRay}>
      {WATCHER_PRINTS.map((p, i) => (
        <mesh
          key={i}
          ref={(m) => (refs.current[i] = m)}
          visible={false}
          position={[p.x, groundY(p.x, p.z) + 0.03, p.z]}
          rotation={[-Math.PI / 2, 0, p.yaw]}
        >
          <circleGeometry args={[0.06, 10]} />
          <meshStandardMaterial color="#0e0c0a" roughness={0.15} metalness={0.3} />
        </mesh>
      ))}
    </group>
  )
}

/**
 * B10 Section 5: downstream, paper lamp-boats drift UPSTREAM, past the bridge. They appear once
 * the hero has examined the gap; their lights go out when the bridge step is done (j_river).
 */
function DriftingBoats() {
  const show = useGame((s) => !!s.flags.j5_gap && !s.fx.lightsOut.includes('river_boats'))
  const refs = useRef<(THREE.Group | null)[]>([])
  const at = useMemo(() => ({ x: 0, z: 0 }), [])
  const clock = useRef(0)
  useFrame((_, raw) => {
    if (!show) return
    clock.current += Math.min(raw, 0.05)
    for (let i = 0; i < BOATS.names.length; i++) {
      const g = refs.current[i]
      if (!g) continue
      riverAt(boatS(i, clock.current), at)
      g.position.set(at.x, baseHeight(at.x, at.z) - 0.9 + 0.06, at.z) // the water surface (Journey.tsx river ribbon)
    }
  })
  if (!show) return null
  return (
    <group raycast={noRay}>
      {BOATS.names.map((n, i) => (
        <group key={n} ref={(g) => (refs.current[i] = g)}>
          <mesh rotation={[0, 0, Math.PI]}>
            <coneGeometry args={[0.16, 0.12, 4]} />
            <meshStandardMaterial color="#d8c9a8" roughness={1} />
          </mesh>
          <mesh position={[0, 0.1, 0]}>
            <sphereGeometry args={[0.04, 8, 6]} />
            <meshStandardMaterial color="#ffd18a" emissive="#ffae52" emissiveIntensity={2.2} toneMapped={false} />
          </mesh>
        </group>
      ))}
    </group>
  )
}

/** B10 Section 4: Wynne's curtain falls shut once her note is read (j4_note). */
function WynneCurtain() {
  const shut = useGame((s) => !!s.flags.j4_note)
  const h = useMemo(() => HOUSES.find((q) => q.id === 'v2_w_528')!, [])
  if (!shut) return null
  const y = groundY(h.x, h.z) + 1.75
  const x = h.x + h.faceX * 1.5 // just in front of the front windows (House: front at 1.44 m)
  return (
    <group raycast={noRay}>
      {[-1.65, 1.65].map((dz) => (
        <mesh key={dz} position={[x, y, h.z + dz]} rotation={[0, h.faceX * (Math.PI / 2), 0]}>
          <planeGeometry args={[0.86, 1.0]} />
          <meshStandardMaterial color="#3a1e1a" roughness={1} />
        </mesh>
      ))}
    </group>
  )
}

/** B10 Section 4: once the photograph is taken, a wet small print appears on the sill. */
function SillPrint() {
  const on = useGame((s) => !!s.flags.j4_photo)
  if (!on) return null
  const p = INTERACT_POS.j4_photo
  return (
    <mesh position={[p.x, p.y - 0.08, p.z + 0.1]} rotation={[-Math.PI / 2, 0, 0]} raycast={noRay}>
      <circleGeometry args={[0.05, 10]} />
      <meshStandardMaterial color="#0e0c0a" roughness={0.15} metalness={0.3} />
    </mesh>
  )
}

export function JourneyEvents() {
  return (
    <>
      <DunmereWatcher />
      <WatcherPrints />
      <WynneCurtain />
      <SillPrint />
      <DriftingBoats />
      <HillBell />
      <FestivalGlow />
    </>
  )
}
