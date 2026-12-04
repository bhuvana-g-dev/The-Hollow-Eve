import { useEffect, useLayoutEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { GATE_AT, INTERACT_POS, type Fx } from '../core/content'
import { CHIME, ECHO, SHRINES, SHRINE_VOICE, dunmereEchoes, facing } from '../core/cues'
import { FOREST, FOREST_LAMPS, newForestOut, stepForest, tapVolume } from '../core/forest'
import { CLAIMED_HOUSES, HOUSES, VILLAGE2_LIT, baseHeight, distanceToGoal, groundY, routeAhead, type HouseSpec } from '../core/journey'
import { BEAT, HILL, stepHill, stepsBehind, type HillPhase } from '../core/hill'
import { BOATS, boatS, riverAt } from '../core/river'
import { WATCHER_LIGHTS, WATCHER_PRINTS, WATCHER_SPOTS, stepWatcher } from '../core/watcher'
import { audio } from '../audio/audio'
import { cues, curtainKey, flickerUntil } from '../state/cues'
import { journeyEvents } from '../state/encounter'
import { live } from '../state/live'
import { useGame } from '../state/store'
import { flickerFactor } from './fx'
import { tex } from './textures'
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
    // B10: each time, the lit window or lamp it stood in flickers (journey slice 10: that light, not the lantern)
    if (left >= 0) s.runEffects(WATCHER_LIGHTS[left].slice(left === 0 ? 1 : 0).map((id): Fx => ({ kind: 'flicker', ms: 500, id })))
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
    </group>
  )
}

/**
 * The pools of window light the watcher stands in (one per spot). Journey slice 10: they stay
 * where they are, and each flickers when the figure leaves through it (`watcher_<i>`).
 */
function WatcherLights() {
  const mats = useRef<(THREE.MeshBasicMaterial | null)[]>([])
  useFrame(() => {
    const now = performance.now()
    const reduce = useGame.getState().reduceFlicker
    for (let i = 0; i < WATCHER_SPOTS.length; i++) {
      const m = mats.current[i]
      if (!m) continue
      const until = flickerUntil(`watcher_${i}`)
      m.opacity = 0.12 * (now < until ? flickerFactor(now, until, reduce) : 1)
    }
  })
  return (
    <group raycast={noRay}>
      {WATCHER_SPOTS.map((p, i) => (
        // above the road ribbon (groundY + 0.06, Journey.tsx), which these pools lie on
        <mesh key={i} position={[p.x, groundY(p.x, p.z) + 0.075, p.z]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[1.8, 20]} />
          <meshBasicMaterial ref={(m) => (mats.current[i] = m)} color="#ffb766" transparent opacity={0.12} depthWrite={false} />
        </mesh>
      ))}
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
 * Every window of Hollowdene's houses glows like a festival, seen from the hill. Placement is the
 * implementation's design (DRAFT): two front windows per house, on the street side. The three claimed
 * houses keep one lit window.
 */
const VILLAGE_FRONTS = HOUSES.filter((h) => (h.id.startsWith('fin_') || h.id.startsWith('hd_')) && !h.lit)
const FEST_MATS: THREE.Matrix4[] = []
const CLAIMED_MATS: THREE.Matrix4[] = []
for (const h of VILLAGE_FRONTS) {
  for (const dz of [-1.5, 1.5]) {
    // 1 m wide: from the overlook, 200 m away, a 0.5 m light was under a pixel and the valley could not be seen.
    const m = at(h.x + h.faceX * 1.65, groundY(h.x, h.z) + 1.7, h.z + dz, 0.5, 1.1, 1.0)
    if (dz > 0 && (CLAIMED_HOUSES as readonly string[]).includes(h.id)) CLAIMED_MATS.push(m)
    else FEST_MATS.push(m)
  }
}
const FESTIVAL = FEST_MATS.length
const FEST_COLOR = new THREE.Color('#ffc070')
const HIDDEN = new THREE.Matrix4().makeScale(0, 0, 0)
/** How long the festival takes to die, house by house, once the gate lamp is lit (ms, DRAFT). */
const FEST_DIE_MS = 5500
function FestivalGlow() {
  const lampLit = useGame((s) => !!s.flags.j7_lamp)
  const mesh = useRef<THREE.InstancedMesh>(null!)
  const mat = useRef<THREE.MeshBasicMaterial>(null!)
  const claimedMat = useRef<THREE.MeshBasicMaterial>(null!)
  // Lit at mount: the lights die in front of the hero. Already lit (a resumed game): they are gone.
  const wasDark = useRef(!useGame.getState().flags.j7_lamp)
  const dieAt = useRef<number | null>(null)
  const res = useMemo(() => {
    let seed = 11
    const r = () => {
      seed = (seed * 16807) % 2147483647
      return seed / 2147483647
    }
    // Journey slice 10 (B10 Section 7): "house by house". Each light has its own moment to die.
    const order = new Float32Array(FESTIVAL)
    for (let i = 0; i < FESTIVAL; i++) order[i] = r() * FEST_DIE_MS
    return { mats: FEST_MATS, order, claimed: CLAIMED_MATS, dead: new Uint8Array(FESTIVAL) }
  }, [])

  useLayoutEffect(() => {
    const m = mesh.current
    const gone = !wasDark.current
    res.mats.forEach((mx, i) => {
      m.setMatrixAt(i, gone ? HIDDEN : mx)
      res.dead[i] = gone ? 1 : 0
    })
    m.instanceMatrix.needsUpdate = true
  }, [res])

  useEffect(() => {
    if (lampLit && wasDark.current && dieAt.current === null) dieAt.current = performance.now()
  }, [lampLit])

  useFrame(() => {
    const now = performance.now()
    const reduce = useGame.getState().reduceFlicker
    // B10 Section 6: the valley glows (flares), then flickers (j6_view).
    const flare = now < (cues.flare.get('festival') ?? 0)
    const until = flickerUntil('festival')
    const k = flare ? 1.9 : now < until ? flickerFactor(now, until, reduce) : 1
    mat.current.color.copy(FEST_COLOR).multiplyScalar(k)
    claimedMat.current.color.copy(FEST_COLOR).multiplyScalar(flare ? 1.9 : 1)
    const start = dieAt.current
    if (start === null) return
    let changed = false
    let alive = 0
    for (let i = 0; i < FESTIVAL; i++) {
      if (res.dead[i]) continue
      if (now - start < res.order[i]) {
        alive++
        continue
      }
      res.dead[i] = 1
      mesh.current.setMatrixAt(i, HIDDEN)
      changed = true
    }
    if (changed) mesh.current.instanceMatrix.needsUpdate = true
    if (alive === 0) dieAt.current = null // all gone: nothing more to do each frame
  })

  return (
    <>
      <instancedMesh ref={mesh} args={[undefined, undefined, FESTIVAL]} frustumCulled={false} raycast={noRay}>
        <boxGeometry args={[1, 1, 1]} />
        <meshBasicMaterial ref={mat} color="#ffc070" fog={false} toneMapped={false} />
      </instancedMesh>
      <Batch mats={res.claimed}>
        <boxGeometry args={[1, 1, 1]} />
        <meshBasicMaterial ref={claimedMat} color="#ffc070" fog={false} toneMapped={false} />
      </Batch>
    </>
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
          position={[p.x, groundY(p.x, p.z) + 0.08, p.z]} // above the road ribbon (groundY + 0.06)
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

// ------------------------------------------------------------------ journey slice 10

/** Front of a journey house in its own frame (House in Village.tsx: porch 1.6 m deep). */
const frontOf = (h: HouseSpec) => h.d / 2 - 1.6
const houseRy = (h: HouseSpec) => (h.faceX > 0 ? Math.PI / 2 : -Math.PI / 2)

/**
 * C2: a named house's front windows flicker (`flicker` with the house id): a dark pane over each
 * window whose opacity follows the flicker. Only houses a reaction names.
 */
const FLICKER_HOUSES = HOUSES.filter((h) => h.id === 'home_house' || VILLAGE2_LIT.includes(h.id))

function WindowFlicker() {
  const groups = useRef<(THREE.Group | null)[]>([])
  const mats = useMemo(
    () => FLICKER_HOUSES.map(() => new THREE.MeshBasicMaterial({ color: '#050505', transparent: true, opacity: 0, depthWrite: false })),
    [],
  )
  useEffect(() => () => mats.forEach((m) => m.dispose()), [mats])
  useFrame(() => {
    const now = performance.now()
    const s = useGame.getState()
    for (let i = 0; i < FLICKER_HOUSES.length; i++) {
      const h = FLICKER_HOUSES[i]
      const g = groups.current[i]
      const m = mats[i]
      if (!g) continue
      const until = flickerUntil(h.id)
      const on = now < until && !s.fx.lightsOut.includes(h.id)
      g.visible = on
      if (on) m.opacity = 1 - flickerFactor(now, until, s.reduceFlicker)
    }
  })
  return (
    <group raycast={noRay}>
      {FLICKER_HOUSES.map((h, i) => {
        const hw = h.w / 2
        return (
          <group
            key={h.id}
            ref={(g) => (groups.current[i] = g)}
            visible={false}
            position={[h.x, groundY(h.x, h.z), h.z]}
            rotation={[0, houseRy(h), 0]}
          >
            {[-1, 1].map((sx) => (
              <mesh key={sx} position={[sx * hw * 0.55, 1.75, frontOf(h) + 0.1]} material={mats[i]}>
                <planeGeometry args={[0.86, 1.0]} />
              </mesh>
            ))}
          </group>
        )
      })}
    </group>
  )
}

/** B10 Section 2: "curtains close one by one" (the `curtain` Fx). Drawn like Wynne's curtain. */
function Curtains() {
  const out = useGame((s) => s.fx.lightsOut)
  const shut = useMemo(() => HOUSES.filter((h) => out.includes(curtainKey(h.id))), [out])
  return (
    <group raycast={noRay}>
      {shut.map((h) => (
        <group key={h.id} position={[h.x, groundY(h.x, h.z), h.z]} rotation={[0, houseRy(h), 0]}>
          {[-1, 1].map((sx) => (
            <mesh key={sx} position={[sx * (h.w / 2) * 0.55, 1.75, frontOf(h) + 0.1]}>
              <planeGeometry args={[0.86, 1.0]} />
              <meshStandardMaterial color="#4a2a22" roughness={1} />
            </mesh>
          ))}
        </group>
      ))}
    </group>
  )
}

/** B10 Section 2: the chime "stops mid-note when the hero turns away". */
function ChimeWatch() {
  const startedAt = useRef(-1)
  useFrame(({ camera }) => {
    if (!cues.chimeOn) {
      startedAt.current = -1
      return
    }
    const now = performance.now()
    if (startedAt.current < 0) startedAt.current = now
    const p = INTERACT_POS.j2_chime
    camera.getWorldDirection(look)
    look.y = 0
    const len = look.length() || 1
    const away = !facing(live.x, live.z, look.x / len, look.z / len, p.x, p.z, CHIME.cos)
    const far = Math.hypot(live.x - p.x, live.z - p.z) > CHIME.range
    if (away || far) {
      audio.stopCue('chime')
      cues.chimeOn = false
    } else if (now - startedAt.current > 5600) {
      cues.chimeOn = false // it has played its six notes
    }
  })
  return null
}

/**
 * B10: each dead end of a "short way" holds a roadside shrine with one lamp jar, and a faint
 * voice calls a name (not the hero's) when the hero comes near. The Tallow Green one is the
 * `j2_shrine` prop in JourneyProps. No caption, nothing to do: the hero can walk away.
 */
function Shrines() {
  const armed = useMemo(() => SHRINES.map(() => true), [])
  useFrame(() => {
    const s = useGame.getState()
    if (s.phase !== 'playing' || s.fade) return
    for (let i = 0; i < SHRINES.length; i++) {
      const d = Math.hypot(live.x - SHRINES[i].x, live.z - SHRINES[i].z)
      if (armed[i] && d < SHRINE_VOICE.near) {
        armed[i] = false
        audio.cue('shrineVoice', undefined, { x: SHRINES[i].x, y: 0.8, z: SHRINES[i].z }) // from the shrine
      } else if (!armed[i] && d > SHRINE_VOICE.rearm) {
        armed[i] = true
      }
    }
  })
  return (
    <group raycast={noRay}>
      {SHRINES.filter((s) => s.road !== 'w_town_west').map((s) => (
        <group key={s.road} position={[s.x, groundY(s.x, s.z), s.z]} rotation={[0, s.yaw, 0]}>
          <mesh position={[0, 0.3, 0]}>
            <boxGeometry args={[0.6, 0.6, 0.6]} />
            <meshStandardMaterial color="#5a5852" roughness={1} />
          </mesh>
          <mesh position={[0, 0.66, 0]}>
            <boxGeometry args={[0.7, 0.08, 0.7]} />
            <meshStandardMaterial color="#4a4842" roughness={1} />
          </mesh>
          <mesh position={[0, 0.8, 0]}>
            <cylinderGeometry args={[0.09, 0.09, 0.2, 10]} />
            <meshStandardMaterial color="#ffcf8a" emissive="#ff9a40" emissiveIntensity={1.4} toneMapped={false} />
          </mesh>
        </group>
      ))}
    </group>
  )
}

const forestOut = newForestOut()

/**
 * B10 Section 3. Before the knock: Tam's tapping (three knocks and a pause) from the hollow oak,
 * louder as the hero nears the bend. After it: "The Answering Wood" (src/core/forest.ts).
 */
function AnsweringWood() {
  const nextTap = useRef(0)
  useFrame((state, raw) => {
    const s = useGame.getState()
    if (s.phase !== 'playing' || s.fade) return
    const t = state.clock.elapsedTime
    if (!s.flags.j3_knock) {
      const tree = INTERACT_POS.j3_tree
      const v = tapVolume(live.x, live.z, tree.x, tree.z, false)
      if (v > 0 && t >= nextTap.current) {
        nextTap.current = t + FOREST.tapEveryS
        audio.cue('tap', v, tree) // from the hollow oak
      }
      return
    }
    const f = cues.forest
    if (f.phase === 'idle' || f.phase === 'done' || s.modal !== 'none') return
    stepForest(f, Math.min(raw, 0.05), live.noise, distanceToGoal(live.x, live.z), forestOut)
    if (forestOut.silence) {
      // "Every forest sound cuts out. For eight seconds there is only the hero's own breathing."
      s.runEffects([{ kind: 'silence', ms: FOREST.silenceS * 1000, rain: true }])
      audio.cue('breath')
    }
    if (forestOut.step) audio.play('lateStep') // one beat behind; it stops when the hero stops
    if (forestOut.lamp >= 0) {
      const id = FOREST_LAMPS[forestOut.lamp]
      s.runEffects([
        { kind: 'flicker', ms: FOREST.lampFlickerMs, id },
        { kind: 'after', afterMs: FOREST.lampFlickerMs, fx: [{ kind: 'lightOut', id }] },
      ])
    }
  })
  return null
}

/** B10 Section 4: in Dunmere the hero's steps echo, one beat late, then two. A cue, not detection. */
function DunmereEcho() {
  const next = useRef(0)
  useFrame((state) => {
    const s = useGame.getState()
    if (s.phase !== 'playing' || s.modal !== 'none' || s.fade || live.noise === 'still') return
    const t = state.clock.elapsedTime
    if (t < next.current) return
    const n = dunmereEchoes(live.x, live.z, s.flags)
    if (n === 0) return
    next.current = t + ECHO.everyS
    if (n === 1) audio.play('lateStep')
    else audio.cue('lateStep2')
  })
  return null
}

/** B10 Section 4: "Doors ajar" on Dunmere's dark houses: a dark gap and the door swung out. */
const DUNMERE_DARK = HOUSES.filter((h) => h.id.startsWith('v2_') && !h.lit)

function DunmereDoors() {
  return (
    <group raycast={noRay}>
      {DUNMERE_DARK.map((h) => {
        const f = frontOf(h)
        return (
          <group key={h.id} position={[h.x, groundY(h.x, h.z), h.z]} rotation={[0, houseRy(h), 0]}>
            <mesh position={[0, 1.3, f + 0.09]}>
              <planeGeometry args={[1.0, 2.0]} />
              <meshBasicMaterial color="#030303" />
            </mesh>
            <group position={[-0.5, 1.3, f + 0.1]} rotation={[0, -0.75, 0]}>
              <mesh position={[0.5, 0, 0]}>
                <boxGeometry args={[1.0, 2.0, 0.06]} />
                <meshStandardMaterial map={tex('boards', 0.5, 1)} color="#6a5c4c" roughness={1} />
              </mesh>
            </group>
          </group>
        )
      })}
    </group>
  )
}

/** B10 Section 7: "A lamp jar on every lintel" of the final street. Only the gatehouse's burns. */
const FINAL_HOUSES = HOUSES.filter((h) => h.id.startsWith('fin_'))

function LintelJars() {
  return (
    <group raycast={noRay}>
      {FINAL_HOUSES.map((h) => (
        <group key={h.id} position={[h.x, groundY(h.x, h.z), h.z]} rotation={[0, houseRy(h), 0]}>
          <mesh position={[0, 2.42, frontOf(h) + 0.12]}>
            <cylinderGeometry args={[0.07, 0.07, 0.16, 10]} />
            {h.lit ? (
              <meshStandardMaterial color="#ffcf8a" emissive="#ff9a40" emissiveIntensity={1.6} toneMapped={false} />
            ) : (
              <meshStandardMaterial color="#1a2022" roughness={0.2} metalness={0.4} transparent opacity={0.85} />
            )}
          </mesh>
        </group>
      ))}
    </group>
  )
}

/**
 * B10 Section 7: the gate of Hollowdene stands open; once the hero is through with the gate lamp
 * lit (j7_through), it swings shut behind them "without a hand on it". Solid from then on
 * (WORLD.journey prop j7_gate_shut).
 */
function HollowGate() {
  const left = useRef<THREE.Group>(null!)
  const right = useRef<THREE.Group>(null!)
  const open = useMemo(() => (useGame.getState().flags.j7_through ? 0 : Math.PI / 2), [])
  const ang = useRef(open)
  useFrame((_, raw) => {
    const s = useGame.getState()
    const target = s.flags.j7_through ? 0 : Math.PI / 2
    if (ang.current === target) return
    const step = Math.min(raw, 0.05) * 1.1
    ang.current = target < ang.current ? Math.max(target, ang.current - step) : Math.min(target, ang.current + step)
    left.current.rotation.y = ang.current
    right.current.rotation.y = -ang.current
  })
  const y = groundY(GATE_AT.x, GATE_AT.z)
  const half = 3.95
  return (
    <group position={[GATE_AT.x, y, GATE_AT.z]} raycast={noRay}>
      {[-1, 1].map((sx) => (
        <mesh key={sx} position={[sx * (half + 0.1), 1.1, 0]}>
          <boxGeometry args={[0.22, 2.2, 0.22]} />
          <meshStandardMaterial color="#2a2420" roughness={1} />
        </mesh>
      ))}
      <group ref={left} position={[-half, 0, 0]} rotation={[0, open, 0]}>
        <GateLeaf dir={1} />
      </group>
      <group ref={right} position={[half, 0, 0]} rotation={[0, -open, 0]}>
        <GateLeaf dir={-1} />
      </group>
    </group>
  )
}

function GateLeaf({ dir }: { dir: 1 | -1 }) {
  return (
    <group>
      {[0.35, 1.55].map((y) => (
        <mesh key={y} position={[dir * 1.95, y, 0]}>
          <boxGeometry args={[3.9, 0.1, 0.06]} />
          <meshStandardMaterial color="#3a3028" roughness={1} />
        </mesh>
      ))}
      {[0.3, 1.2, 2.1, 3.0, 3.8].map((x) => (
        <mesh key={x} position={[dir * x, 0.95, 0]}>
          <boxGeometry args={[0.07, 1.7, 0.07]} />
          <meshStandardMaterial color="#3a3028" roughness={1} />
        </mesh>
      ))}
    </group>
  )
}

export function JourneyEvents() {
  return (
    <>
      <WindowFlicker />
      <Curtains />
      <ChimeWatch />
      <Shrines />
      <AnsweringWood />
      <DunmereEcho />
      <DunmereDoors />
      <LintelJars />
      <HollowGate />
      <WatcherLights />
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
