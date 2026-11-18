import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import type * as THREE from 'three'
import { INTERACT_POS, WORLD, type Prop } from '../core/content'
import { BURST_RADIUS, heardRadius, recoveryStep, tickClock, tickQuiet } from '../core/hush'
import { ECHO, GALLERY, GALLERY_JARS, echoCount, jarLit, stepGallery } from '../core/gallery'
import { audio } from '../audio/audio'
import { gallery } from '../state/encounter'
import { live } from '../state/live'
import { useGame } from '../state/store'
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
  useFrame(() => {
    const fs = gallery.figures
    for (let i = 0; i < fs.length; i++) {
      const g = refs.current[i]
      if (!g) continue
      const f = fs[i]
      g.position.set(f.x, 0, f.z)
      const moved = f.x !== f.homeX || f.z !== f.homeZ
      // Facing the wall (away from the lane) until it has heard; then toward where it heard.
      g.rotation.y = moved ? Math.atan2(-(f.x - f.homeX), -(f.z - f.homeZ)) + Math.PI : f.homeX < 0 ? -Math.PI / 2 : Math.PI / 2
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
    // Only the corridor counts, and only after the memory room (the round the Quiet Ones listen in).
    if (live.z <= GALLERY_Z.maxZ && live.z >= GALLERY_Z.minZ && useGame.getState().flags.u_memory) {
      if (live.z < gallery.furthestZ) gallery.furthestZ = live.z
    }
    for (let i = 0; i < GALLERY_JARS.length; i++) {
      const on = jarLit(GALLERY_JARS[i], gallery.furthestZ)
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

export function Way() {
  const flags = useGame((s) => s.flags)
  const props = WORLD.way.props
  const jars = useMemo(() => Array.from({ length: 14 }, (_, i) => i), [])
  const ringing = useRef(false)
  const wasWalking = useRef(false)

  useFrame((state, raw) => {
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
    }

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
      {/* fixed lights: the cellar jars, the bell gallery, the cold column over the black water */}
      <pointLight position={[3.8, 1.5, 15.5]} color="#ffb066" intensity={flags.u_cellar ? 7 : 4} distance={9} decay={1.6} />
      <pointLight position={[0, 2.2, -37]} color="#c8a878" intensity={2.5} distance={8} decay={1.6} />
      <pointLight position={[0, 2.5, -46]} color="#7c92c0" intensity={2.5} distance={10} decay={1.5} />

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
        p.id === 'm_wardrobe' ? (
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
      {jars.map((i) => {
        const lit = i === 3 || (i === 8 && !!flags.dorrit_saved)
        return (
          <mesh key={i} position={[4.1, 0.55 + Math.floor(i / 7) * 0.6, 14.7 + (i % 7) * 0.26]} raycast={noRay}>
            <cylinderGeometry args={[0.07, 0.07, 0.18, 8]} />
            {lit ? (
              <meshStandardMaterial color="#ffd18a" emissive="#ffae52" emissiveIntensity={2} toneMapped={false} />
            ) : (
              <meshStandardMaterial color="#2a2a26" roughness={0.4} />
            )}
          </mesh>
        )
      })}
      <mesh position={[-4.46, 1.4, 18.5]} rotation={[0, Math.PI / 2, 0]} raycast={noRay}>
        <planeGeometry args={[4, 1.6]} />
        <meshStandardMaterial color="#6a6660" roughness={1} />
      </mesh>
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

      {/* 8.2 the memory room: the telephone on the desk */}
      <mesh position={[3.4, 0.86, INTERACT_POS.u_phone.z]} raycast={noRay}>
        <boxGeometry args={[0.22, 0.12, 0.18]} />
        <meshStandardMaterial color="#0d0d0e" roughness={0.35} />
      </mesh>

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
