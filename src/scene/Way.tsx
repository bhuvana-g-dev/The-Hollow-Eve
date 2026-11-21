import { useEffect, useMemo, useRef, useState } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { BELL_HUM, BELL_HUM_EVERY_S, INTERACT_POS, MEMORY_CALL, WORLD, type Prop } from '../core/content'
import { BURST_RADIUS, heardRadius, recoveryStep, tickClock, tickQuiet } from '../core/hush'
import { ECHO, GALLERY, GALLERY_JARS, echoCount, jarLit, returnHome, stepGallery, wallYaw } from '../core/gallery'
import { turnToward } from '../core/walker'
import { audio } from '../audio/audio'
import { gallery } from '../state/encounter'
import { live } from '../state/live'
import { isPaused, useGame } from '../state/store'
import { Marker } from './Marker'
import { Shadow } from './Shadow'
import { tex } from './textures'

/**
 * Stage 8: the Keeper's Way (story.md B12). One long scene walked north: the cellar, the
 * memory room, the Gallery of the Quiet Ones, the Bell Gallery, the black water and the
 * iron door. Rules live in core (hush, gallery); this component draws and feeds them.
 * Layout and look are the implementation's design (DRAFT).
 */

const noRay = () => {}
const B = WORLD.way.bounds
const H = 2.6
const LEN = B.maxZ - B.minZ
const CZ = (B.maxZ + B.minZ) / 2
const STEPS = 5

const ECHO_SOUND = ['echo1', 'echo2', 'echo3'] as const

const MEMORY = { minZ: -1, maxZ: 9 }
const GALLERY_Z = { minZ: -33, maxZ: -1 }

function Block({ p, open }: { p: Prop; open: boolean }) {
  if (open) return null
  const stone = p.id.startsWith('w_wall') || p.id.startsWith('g_kerb')
  return (
    <mesh position={[p.x, p.h / 2, p.z]} raycast={noRay}>
      <boxGeometry args={[p.w, p.h, p.d]} />
      <meshStandardMaterial
        map={stone ? tex('stone', p.w / 1.5, p.h / 1.5) : tex('boards', p.w, p.h)}
        color={p.color}
        roughness={1}
      />
    </mesh>
  )
}

/** The eight Quiet Ones, faces to the wall. Positions follow core/gallery every frame. */
function QuietOnes() {
  const refs = useRef<(THREE.Group | null)[]>([])
  // Smoothed yaw per figure (slice 10): after u_gallery they turn back to the wall together.
  const [initialYaws] = useState(() => Float32Array.from(gallery.figures.map(wallYaw)))
  const yaws = useRef<Float32Array>(initialYaws)
  useFrame((_, raw) => {
    if (isPaused()) return
    const { flags, reduceMotion } = useGame.getState()
    const dt = Math.min(raw, 0.05)
    const fs = gallery.figures
    const passed = !!flags.u_gallery
    // B12 u_gallery: "the Quiet Ones turn back to the wall together." They step back into their niches.
    if (passed) returnHome(fs, dt, reduceMotion ? 1e3 : 0.5)
    for (let i = 0; i < fs.length; i++) {
      const g = refs.current[i]
      if (!g) continue
      const f = fs[i]
      g.position.set(f.x, 0, f.z)
      const moved = f.x !== f.homeX || f.z !== f.homeZ
      // Facing the wall (away from the lane) until it has heard; then toward where it heard.
      const target = !passed && moved ? Math.atan2(-(f.x - f.homeX), -(f.z - f.homeZ)) + Math.PI : wallYaw(f)
      yaws.current[i] = passed && !reduceMotion ? turnToward(yaws.current[i], target, dt * 1.6) : target
      g.rotation.y = yaws.current[i]
    }
  })
  return (
    <>
      {gallery.figures.map((f, i) => (
        <group key={i} ref={(g) => (refs.current[i] = g)} position={[f.homeX, 0, f.homeZ]}>
          <mesh position={[0, 0.9, 0]} raycast={noRay}>
            <capsuleGeometry args={[0.22, 1.1, 4, 8]} />
            <meshStandardMaterial color="#5a5a5c" roughness={1} />
          </mesh>
          <mesh position={[0, 1.7, 0]} raycast={noRay}>
            <sphereGeometry args={[0.14, 10, 8]} />
            <meshStandardMaterial color="#7e7e80" roughness={1} />
          </mesh>
        </group>
      ))}
    </>
  )
}

/** The lamp jars on the Gallery walls (B12 8.3). Each dies once the hero has passed it. */
function GalleryJars() {
  const lit = useRef<(THREE.Mesh | null)[]>([])
  const dead = useRef<(THREE.Mesh | null)[]>([])
  useFrame(() => {
    if (isPaused()) return
    // Only the corridor counts, and only after the memory room (the round the Quiet Ones listen in).
    if (live.z <= GALLERY_Z.maxZ && live.z >= GALLERY_Z.minZ && useGame.getState().flags.u_memory) {
      if (live.z < gallery.furthestZ) gallery.furthestZ = live.z
    }
    // B12 u_door: the last jars go out, only the hero's lamp remains (slice 10).
    const allOut = useGame.getState().fx.lightsOut.includes('way_jars')
    for (let i = 0; i < GALLERY_JARS.length; i++) {
      const on = !allOut && jarLit(GALLERY_JARS[i], gallery.furthestZ)
      const a = lit.current[i]
      const b = dead.current[i]
      if (a) a.visible = on
      if (b) b.visible = !on
    }
  })
  return (
    <>
      {GALLERY_JARS.map((z, i) => {
        const x = i % 2 === 0 ? -4.38 : 4.38
        return (
          <group key={z} position={[x, 1.45, z]}>
            <mesh ref={(m) => (lit.current[i] = m)} raycast={noRay}>
              <cylinderGeometry args={[0.07, 0.07, 0.18, 8]} />
              <meshStandardMaterial color="#ffd18a" emissive="#ffae52" emissiveIntensity={2} toneMapped={false} />
            </mesh>
            <mesh ref={(m) => (dead.current[i] = m)} visible={false} raycast={noRay}>
              <cylinderGeometry args={[0.07, 0.07, 0.18, 8]} />
              <meshStandardMaterial color="#2a2a26" roughness={0.4} />
            </mesh>
          </group>
        )
      })}
    </>
  )
}

function Bells() {
  const p = INTERACT_POS.u_sluice
  return (
    <group position={[p.x, 0, p.z + 0.6]}>
      {[-1.25, -0.75, -0.25, 0.25, 0.75, 1.25].map((x, i) => (
        <mesh key={x} position={[x, 2.0 - i * 0.05, 0]} raycast={noRay}>
          <cylinderGeometry args={[0.06, 0.12 + i * 0.012, 0.2 + i * 0.015, 10, 1, true]} />
          <meshStandardMaterial color="#6a5a40" metalness={0.7} roughness={0.45} />
        </mesh>
      ))}
    </group>
  )
}

// ------------------------------------------------------------ slice 10 (B12 Stage 8 details)

const BELL_HUM_AGAIN = [BELL_HUM[0]]
/** The memory room's replica of the hero's bedroom: dissolves into brick at u_memory (B12). */
const REPLICA_IDS = ['m_bed', 'm_desk', 'm_trunk']

/** A small seeded random, so the generated textures look the same every time. */
function seeded(seed: number) {
  let s = seed
  return () => (s = (s * 16807) % 2147483647) / 2147483647
}

let tallyTex: THREE.CanvasTexture | null = null
/** B12 8.1: "a wall of 4,380 chalk tallies". 876 groups of five, drawn once on a canvas. */
function tallyTexture(): THREE.CanvasTexture {
  if (tallyTex) return tallyTex
  const c = document.createElement('canvas')
  c.width = 1024
  c.height = 420
  const g = c.getContext('2d')!
  g.fillStyle = '#4c4842'
  g.fillRect(0, 0, c.width, c.height)
  const r = seeded(4380)
  g.strokeStyle = 'rgba(226, 222, 210, 0.78)'
  g.lineWidth = 1.4
  g.lineCap = 'round'
  let groups = 0
  for (let y = 8; y + 20 < c.height && groups < 876; y += 25) {
    for (let x = 6; x + 15 < c.width && groups < 876; x += 18) {
      for (let k = 0; k < 4; k++) {
        const sx = x + k * 3.6 + (r() - 0.5) * 1.2
        g.beginPath()
        g.moveTo(sx, y + r() * 2)
        g.lineTo(sx + (r() - 0.5) * 1.6, y + 20 - r() * 2)
        g.stroke()
      }
      g.beginPath()
      g.moveTo(x - 2, y + 15 + r() * 2)
      g.lineTo(x + 15, y + 4 + r() * 2)
      g.stroke()
      groups++
    }
  }
  tallyTex = new THREE.CanvasTexture(c)
  tallyTex.colorSpace = THREE.SRGBColorSpace
  return tallyTex
}

let rainTex: THREE.CanvasTexture | null = null
/** Rain running down the memory room's window glass (B12 8.2). Tiles vertically. */
function rainTexture(): THREE.CanvasTexture {
  if (rainTex) return rainTex
  const c = document.createElement('canvas')
  c.width = 128
  c.height = 256
  const g = c.getContext('2d')!
  g.fillStyle = '#141c28'
  g.fillRect(0, 0, c.width, c.height)
  const r = seeded(77)
  g.strokeStyle = 'rgba(170, 190, 220, 0.4)'
  g.lineWidth = 1
  for (let i = 0; i < 70; i++) {
    const x = r() * c.width
    const y = r() * c.height
    const len = 6 + r() * 18
    g.beginPath()
    g.moveTo(x, y)
    g.lineTo(x + (r() - 0.5) * 2, y + len)
    g.stroke()
  }
  rainTex = new THREE.CanvasTexture(c)
  rainTex.colorSpace = THREE.SRGBColorSpace
  rainTex.wrapS = rainTex.wrapT = THREE.RepeatWrapping
  return rainTex
}

/**
 * The fixed lights of the Way. The cellar jars flare when the cellar is searched (B12 u_cellar),
 * every jar goes dark while a wrong tune's flicker lasts (B12 8.4: "all jars go out for 6 s"), and
 * at the last door the jars go out and only the hero's lamp remains (B12 u_door).
 */
function useJarLevel(): { current: number } {
  const level = useRef(1)
  const cellar = useGame((s) => !!s.flags.u_cellar)
  const flareAt = useRef(0)
  const seen = useRef(cellar)
  useEffect(() => {
    if (cellar && !seen.current) flareAt.current = performance.now()
    seen.current = cellar
  }, [cellar])
  useFrame(() => {
    if (isPaused()) return
    const { fx } = useGame.getState()
    const now = performance.now()
    if (fx.lightsOut.includes('way_jars')) {
      level.current = 0
      return
    }
    const dark = now < fx.flickerUntil ? 0.05 : 1
    const flare = flareAt.current > 0 ? 1 + 1.8 * Math.exp(-(now - flareAt.current) / 900) : 1
    level.current = dark * flare
  })
  return level
}

function WayLights() {
  const cellar = useRef<THREE.PointLight>(null!)
  const bells = useRef<THREE.PointLight>(null!)
  const column = useRef<THREE.PointLight>(null!)
  const level = useJarLevel()
  useFrame(() => {
    const k = level.current
    const out = useGame.getState().fx.lightsOut.includes('way_jars')
    cellar.current.intensity = 4 * k
    bells.current.intensity = out ? 0 : 2.5
    column.current.intensity = out ? 0 : 2.5
  })
  return (
    <>
      <pointLight ref={cellar} position={[3.8, 1.5, 15.5]} color="#ffb066" intensity={4} distance={9} decay={1.6} />
      <pointLight ref={bells} position={[0, 2.2, -37]} color="#c8a878" intensity={2.5} distance={8} decay={1.6} />
      <pointLight ref={column} position={[0, 2.5, -46]} color="#7c92c0" intensity={2.5} distance={10} decay={1.5} />
    </>
  )
}

/** B12 8.1: a shelf of lamp jars with names: two lit (Ines's, and Dorrit's if she was saved), the rest dead. */
function CellarJars({ saved }: { saved: boolean }) {
  const level = useJarLevel()
  const litMat = useMemo(
    () => new THREE.MeshStandardMaterial({ color: '#ffd18a', emissive: '#ffae52', emissiveIntensity: 2, toneMapped: false }),
    [],
  )
  const deadMat = useMemo(() => new THREE.MeshStandardMaterial({ color: '#2a2a26', roughness: 0.4 }), [])
  useEffect(() => () => {
    litMat.dispose()
    deadMat.dispose()
  }, [litMat, deadMat])
  useFrame(() => {
    litMat.emissiveIntensity = 2 * level.current
  })
  return (
    <>
      {Array.from({ length: 14 }, (_, i) => {
        const lit = i === 3 || (i === 8 && saved)
        return (
          <mesh key={i} position={[4.1, 0.55 + Math.floor(i / 7) * 0.6, 14.7 + (i % 7) * 0.26]} material={lit ? litMat : deadMat} raycast={noRay}>
            <cylinderGeometry args={[0.07, 0.07, 0.18, 8]} />
          </mesh>
        )
      })}
    </>
  )
}

/** B12 8.1: a table with a warm meal, and a pile of the Keeper's Daybooks. Nobody is here. */
function CellarDressing() {
  const t = WORLD.way.props.find((p) => p.id === 'w_table')!
  const top = t.h
  return (
    <>
      {/* the meal: a plate with bread, a bowl, a cup */}
      <mesh position={[t.x, top + 0.01, t.z + 0.22]} raycast={noRay}>
        <cylinderGeometry args={[0.13, 0.11, 0.02, 16]} />
        <meshStandardMaterial color="#d8d0c0" roughness={0.6} />
      </mesh>
      <mesh position={[t.x + 0.02, top + 0.05, t.z + 0.22]} rotation={[0, 0.4, 0]} raycast={noRay}>
        <boxGeometry args={[0.12, 0.06, 0.07]} />
        <meshStandardMaterial color="#a8763e" roughness={1} />
      </mesh>
      <mesh position={[t.x + 0.25, top + 0.04, t.z - 0.22]} raycast={noRay}>
        <cylinderGeometry args={[0.08, 0.05, 0.07, 14]} />
        <meshStandardMaterial color="#8a5a3a" roughness={0.7} />
      </mesh>
      <mesh position={[t.x + 0.25, top + 0.072, t.z - 0.22]} rotation={[-Math.PI / 2, 0, 0]} raycast={noRay}>
        <circleGeometry args={[0.07, 14]} />
        <meshStandardMaterial color="#9a5a28" emissive="#3a1a08" roughness={0.4} />
      </mesh>
      <mesh position={[t.x - 0.1, top + 0.04, t.z - 0.25]} raycast={noRay}>
        <cylinderGeometry args={[0.035, 0.03, 0.08, 10]} />
        <meshStandardMaterial color="#c8c0b0" roughness={0.6} />
      </mesh>
      {/* the pile of Daybooks on the floor beside the table */}
      {[0, 1, 2, 3, 4, 5, 6].map((i) => (
        <mesh key={i} position={[t.x - 1.05 + (i % 2) * 0.03, 0.04 + i * 0.075, t.z + 0.9]} rotation={[0, (i * 0.37) % 0.5 - 0.25, 0]} raycast={noRay}>
          <boxGeometry args={[0.3, 0.07, 0.22]} />
          <meshStandardMaterial color={i % 3 === 0 ? '#3a2a20' : i % 3 === 1 ? '#2e2420' : '#46301e'} roughness={1} />
        </mesh>
      ))}
    </>
  )
}

/**
 * B12 8.2: a replica of the hero's bedroom, built from what Oriel said aloud: rain on the glass,
 * the same desk lamp, the trunk, the bed. At u_memory it dissolves into brick (instant with
 * reduce-motion). The furniture stays solid either way (collision is WORLD.way's).
 */
function MemoryRoom() {
  const gone = useGame((s) => !!s.flags.u_memory)
  const k = useRef(gone ? 0 : 1)
  const props = WORLD.way.props.filter((p) => REPLICA_IDS.includes(p.id))
  const reps = useRef<(THREE.MeshStandardMaterial | null)[]>([])
  const bricks = useRef<(THREE.MeshStandardMaterial | null)[]>([])
  const glass = useRef<THREE.MeshBasicMaterial>(null!)
  const shade = useRef<THREE.MeshStandardMaterial>(null!)
  const lamp = useRef<THREE.PointLight>(null!)
  const desk = props.find((p) => p.id === 'm_desk')!
  useFrame((_, raw) => {
    if (isPaused()) return
    const { reduceMotion } = useGame.getState()
    const target = gone ? 0 : 1
    const d = target - k.current
    k.current = reduceMotion ? target : k.current + Math.sign(d) * Math.min(Math.abs(d), Math.min(raw, 0.05) * 0.5)
    const v = k.current
    for (let i = 0; i < props.length; i++) {
      const a = reps.current[i]
      const b = bricks.current[i]
      if (a) {
        a.opacity = v
        a.depthWrite = v > 0.5
        a.visible = v > 0.001
      }
      if (b) {
        b.opacity = 1 - v
        b.depthWrite = v <= 0.5
        b.visible = v < 0.999
      }
    }
    glass.current.opacity = v
    shade.current.emissiveIntensity = 1.6 * v
    lamp.current.intensity = 3 * v
    // The rain runs down the glass (still with reduce-motion).
    if (!reduceMotion && v > 0) rainTexture().offset.y += Math.min(raw, 0.05) * 0.12
  })
  return (
    <>
      {props.map((p, i) => (
        <group key={p.id} position={[p.x, p.h / 2, p.z]}>
          <mesh raycast={noRay}>
            <boxGeometry args={[p.w, p.h, p.d]} />
            <meshStandardMaterial ref={(m) => (reps.current[i] = m)} map={tex('boards', p.w, p.h)} color={p.color} roughness={1} transparent opacity={gone ? 0 : 1} />
          </mesh>
          <mesh scale={1.004} raycast={noRay}>
            <boxGeometry args={[p.w, p.h, p.d]} />
            <meshStandardMaterial ref={(m) => (bricks.current[i] = m)} map={tex('stone', p.w / 1.2, p.h / 1.2)} color="#3a3430" roughness={1} transparent opacity={gone ? 1 : 0} />
          </mesh>
        </group>
      ))}
      {/* the window on the east wall, rain on the glass */}
      <mesh position={[4.47, 1.55, 6.6]} rotation={[0, -Math.PI / 2, 0]} raycast={noRay}>
        <planeGeometry args={[1.0, 1.1]} />
        <meshBasicMaterial ref={glass} map={rainTexture()} transparent opacity={gone ? 0 : 1} />
      </mesh>
      {/* the same desk lamp */}
      <group position={[desk.x, desk.h, desk.z + 0.5]}>
        <mesh position={[0, 0.15, 0]} raycast={noRay}>
          <cylinderGeometry args={[0.015, 0.05, 0.3, 8]} />
          <meshStandardMaterial color="#2a2622" roughness={0.6} />
        </mesh>
        <mesh position={[0, 0.34, 0]} raycast={noRay}>
          <coneGeometry args={[0.12, 0.14, 12, 1, true]} />
          <meshStandardMaterial ref={shade} color="#d8c8a0" emissive="#ffb066" emissiveIntensity={gone ? 0 : 1.6} side={THREE.DoubleSide} />
        </mesh>
        {/* always present so the number of lights never changes */}
        <pointLight ref={lamp} position={[0, 0.3, 0]} color="#ffb066" intensity={gone ? 0 : 3} distance={5} decay={1.6} />
      </group>
    </>
  )
}

export function Way() {
  const flags = useGame((s) => s.flags)
  const props = WORLD.way.props
  const ringing = useRef(false) // also: the memory-room call has been made for this visit (slice 10)
  const wasWalking = useRef(false)
  // Slice 10: the hum behind the sluice door (B12 8.4), and the dripping (B12 Stage 8 sound).
  const inBells = useRef(false)
  const humAt = useRef(0)
  useEffect(() => {
    audio.drips(true)
    return () => audio.drips(false)
  }, [])

  useFrame((state, raw) => {
    if (isPaused()) return
    const s = useGame.getState()
    if (s.phase !== 'playing') return
    const f = s.flags

    // The tunnel echo (B12 8.3): a scripted cue, not detection. Each time the hero starts to
    // walk, the steps come back once, then twice, then three times. It never registers a strike.
    const walking = live.noise === 'walk' || live.noise === 'sprint'
    if (walking && !wasWalking.current && s.modal === 'none' && !s.fade) {
      const t = state.clock.elapsedTime
      if (t - gallery.echoAt >= ECHO.gapS) {
        gallery.echoAt = t
        audio.play(ECHO_SOUND[echoCount(gallery.walks) - 1])
        gallery.walks++
      }
    }
    wasWalking.current = walking

    // 8.2 The telephone rings while the hero is in the memory room, until it is left (B12).
    const inMemory = live.z < MEMORY.maxZ && live.z > MEMORY.minZ && !!f.u_cellar && !f.u_memory && !s.fade
    if (inMemory !== ringing.current) {
      ringing.current = inMemory
      audio.phone(inMemory)
      // B12 8.2: mother's voice (false) calls from the corridor each time the hero comes in.
      // Being called costs nothing (B14); only answering the telephone does.
      if (inMemory) s.runEffects(MEMORY_CALL)
    }

    // 8.4 From behind the sluice door a woman's voice hums the tune, wrong (B12). Voice only.
    const bells = live.z < GALLERY_Z.minZ && live.z > -40 && !!f.u_gallery && !f.u_bells && !s.fade
    const clock = state.clock.elapsedTime
    if (bells && !inBells.current) {
      s.runEffects(BELL_HUM)
      humAt.current = clock
    } else if (bells && s.modal === 'none' && clock - humAt.current >= BELL_HUM_EVERY_S) {
      s.runEffects(BELL_HUM_AGAIN)
      humAt.current = clock
    }
    inBells.current = bells

    // 8.3 The Gallery: the B14 rule at scale x0.4, while the hero is in the corridor.
    if (s.modal !== 'none' || s.fade || !f.u_memory || f.u_gallery) return
    if (live.z > GALLERY_Z.maxZ || live.z < GALLERY_Z.minZ) return
    const dt = Math.min(raw, 0.05)
    const h = gallery.hush
    tickClock(h, dt)
    const radius = heardRadius(live.noise, live.hooded, GALLERY.scale)
    stepGallery(gallery.figures, h, live.x, live.z, radius, gallery.burst, BURST_RADIUS * GALLERY.scale, dt, gallery.output)
    gallery.burst = false
    tickQuiet(h, dt, gallery.output.inside)
    if (gallery.output.strike === 2) {
      s.softFail('gallery')
      return
    }
    if (gallery.output.strike === 1) s.onStrike(h.live)
    const steps = s.reduceMotion ? 2 : STEPS
    const step = recoveryStep(h, steps)
    if (s.hush.live !== h.live || s.hush.step !== step) s.setHushHud({ live: h.live, step })
  })

  return (
    <>
      <color attach="background" args={['#030405']} />
      <fog attach="fog" args={['#030405', 3, 22]} />
      <hemisphereLight args={['#5a6478', '#1a1612', 0.35]} />
      <ambientLight intensity={0.08} />
      {/* fixed lights: the cellar jars, the bell gallery, the cold column over the black water (slice 10: WayLights) */}
      <WayLights />

      {/* floor, ceiling and the two long side walls */}
      <mesh position={[0, 0, CZ]} rotation={[-Math.PI / 2, 0, 0]} raycast={noRay}>
        <planeGeometry args={[B.maxX - B.minX, LEN]} />
        <meshStandardMaterial map={tex('stone', 4, LEN / 2)} color="#5a5650" roughness={1} />
      </mesh>
      <mesh position={[0, H, CZ]} rotation={[Math.PI / 2, 0, 0]} raycast={noRay}>
        <planeGeometry args={[B.maxX - B.minX, LEN]} />
        <meshStandardMaterial map={tex('stone', 4, LEN / 2)} color="#2a2826" roughness={1} />
      </mesh>
      {[B.minX, B.maxX].map((x) => (
        <mesh key={x} position={[x, H / 2, CZ]} rotation={[0, x < 0 ? Math.PI / 2 : -Math.PI / 2, 0]} raycast={noRay}>
          <planeGeometry args={[LEN, H]} />
          <meshStandardMaterial map={tex('stone', LEN / 2, 1.5)} color="#4a4640" roughness={1} />
        </mesh>
      ))}
      {/* the stair down from the hearth, behind the spawn */}
      {[0, 1, 2, 3].map((i) => (
        <mesh key={i} position={[0, 0.2 + i * 0.4, 23.2 + i * 0.2]} raycast={noRay}>
          <boxGeometry args={[1.4, 0.4, 0.4]} />
          <meshStandardMaterial map={tex('stone', 1, 0.3)} roughness={1} />
        </mesh>
      ))}

      {props.map((p) =>
        REPLICA_IDS.includes(p.id) ? null : p.id === 'm_wardrobe' ? (
          // The wardrobe swings aside once the hero goes through it.
          <mesh key={p.id} position={[p.x + (flags.u_memory ? 1.5 : 0), p.h / 2, p.z + (flags.u_memory ? 0.4 : 0)]} rotation={[0, flags.u_memory ? 0.9 : 0, 0]} raycast={noRay}>
            <boxGeometry args={[p.w, p.h, p.d]} />
            <meshStandardMaterial map={tex('boards', p.w, p.h)} color={p.color} roughness={1} />
          </mesh>
        ) : (
          <Block key={p.id} p={p} open={!!p.until && !!flags[p.until]} />
        ),
      )}

      {/* 8.1 the cellar: the jar shelf, the tally wall, the daybooks and the key */}
      <CellarJars saved={!!flags.dorrit_saved} />
      {/* the wall of 4,380 chalk tallies (B12), a generated texture */}
      <mesh position={[-4.46, 1.4, 18.5]} rotation={[0, Math.PI / 2, 0]} raycast={noRay}>
        <planeGeometry args={[4, 1.6]} />
        <meshStandardMaterial map={tallyTexture()} roughness={1} />
      </mesh>
      <CellarDressing />
      <mesh position={[INTERACT_POS.u_daybook.x, 0.84, INTERACT_POS.u_daybook.z]} raycast={noRay}>
        <boxGeometry args={[0.3, 0.08, 0.22]} />
        <meshStandardMaterial color="#3a2a20" roughness={1} />
      </mesh>
      {!flags.u_ckey && (
        <mesh position={[INTERACT_POS.u_ckey.x, 0.83, INTERACT_POS.u_ckey.z]} rotation={[0, 0.5, 0]} raycast={noRay}>
          <boxGeometry args={[0.24, 0.03, 0.05]} />
          <meshStandardMaterial color="#5a5a5c" metalness={0.8} roughness={0.4} />
        </mesh>
      )}

      {/* 8.2 the memory room: the replica (bed, desk, trunk, rain on the glass, the desk lamp) */}
      <MemoryRoom />
      {/* the telephone on the desk (gone with the replica) */}
      {!flags.u_memory && (
        <mesh position={[3.4, 0.86, INTERACT_POS.u_phone.z]} raycast={noRay}>
          <boxGeometry args={[0.22, 0.12, 0.18]} />
          <meshStandardMaterial color="#0d0d0e" roughness={0.35} />
        </mesh>
      )}

      {/* 8.2 the second picture: the green-door photograph, the faces clear now */}
      <group position={[INTERACT_POS.u_photo.x - 0.04, INTERACT_POS.u_photo.y, INTERACT_POS.u_photo.z]} rotation={[0, Math.PI / 2, 0]}>
        <mesh raycast={noRay}>
          <boxGeometry args={[0.5, 0.4, 0.03]} />
          <meshStandardMaterial color="#3a2a1e" roughness={0.9} />
        </mesh>
        <mesh position={[0, 0, 0.02]} raycast={noRay}>
          <planeGeometry args={[0.4, 0.3]} />
          <meshStandardMaterial color="#8a8070" roughness={1} />
        </mesh>
      </group>

      {/* 8.3 the Gallery */}
      <QuietOnes />
      <GalleryJars />

      {/* 8.4 the Bell Gallery */}
      <Bells />

      {/* 8.5 the black water: oil-dark, with stepping slabs; the words on the shaft wall; the shoe */}
      <mesh position={[0, 0.02, -46]} rotation={[-Math.PI / 2, 0, 0]} raycast={noRay}>
        <planeGeometry args={[8.8, 11.6]} />
        <meshStandardMaterial color="#05070a" roughness={0.05} metalness={0.8} />
      </mesh>
      {/* B12 8.5: the roof is a dark shaft; far overhead, a grey disc of light */}
      <mesh position={[0, H - 0.015, -46]} rotation={[Math.PI / 2, 0, 0]} raycast={noRay}>
        <circleGeometry args={[1.3, 32]} />
        <meshBasicMaterial color="#000000" />
      </mesh>
      <mesh position={[0, H - 0.02, -46]} rotation={[Math.PI / 2, 0, 0]} raycast={noRay}>
        <circleGeometry args={[0.32, 24]} />
        <meshBasicMaterial color="#8c9196" toneMapped={false} />
      </mesh>
      {[-42, -44, -46, -48, -50].map((z, i) => (
        <mesh key={z} position={[(i % 2 ? 0.5 : -0.5), 0.05, z]} raycast={noRay}>
          <boxGeometry args={[1.2, 0.08, 1.2]} />
          <meshStandardMaterial map={tex('stone', 0.6, 0.6)} roughness={1} />
        </mesh>
      ))}
      <mesh position={[4.46, 1.6, -46]} rotation={[0, -Math.PI / 2, 0]} raycast={noRay}>
        <planeGeometry args={[1.6, 0.9]} />
        <meshStandardMaterial color="#5a5248" roughness={1} />
      </mesh>
      {!flags.u_shoe && (
        <mesh position={[INTERACT_POS.u_shoe.x, 0.1, INTERACT_POS.u_shoe.z]} raycast={noRay}>
          <boxGeometry args={[0.12, 0.08, 0.22]} />
          <meshStandardMaterial color="#3a2618" roughness={0.8} />
        </mesh>
      )}

      <Shadow />
      <Marker />
    </>
  )
}
