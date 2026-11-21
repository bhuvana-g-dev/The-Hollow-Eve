import { useEffect, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { WORLD } from '../core/content'
import { CHORUS, MARTA, stepToward } from '../core/chorus'
import { MartaFigure } from './Lamplighter'
import { VOICES } from '../core/dialogue'
import { stepGallery } from '../core/gallery'
import { BURST_RADIUS, heardRadius, recoveryStep, tickClock, tickQuiet } from '../core/hush'
import { audio } from '../audio/audio'
import { chorus } from '../state/encounter'
import { live } from '../state/live'
import { isPaused, useGame } from '../state/store'
import { Marker } from './Marker'
import { Shadow } from './Shadow'
import { tex } from './textures'

/**
 * Stage 9: the well chamber, The Hollow (story.md B12). A brick bell-shaped cistern with a
 * column of rain falling from the open lid onto the pit. Oriel sits at the pit's rim. The
 * Chorus, forty Quiet Ones, stands in the black oil round it, facing inward. A stone lane runs
 * from the door to the pit. Rules live in core (hush, chorus); this component draws and feeds them.
 * Layout and look are the implementation's design (DRAFT).
 */

const noRay = () => {}
const B = WORLD.hollow.bounds
const STEPS = 5
const WALL_R = 10
const WALL_H = 6
/** The borrowed voices start once the hero is this far along the lane (z below it). */
const VOICE_Z = 7.5
const VOICE_EVERY_S = 4.5
const ORIEL = { x: 1.6, z: 1.0 }

/** Forty Quiet Ones. Positions follow core/chorus every frame; facing the pit until one hears. */
function Chorus() {
  const refs = useRef<(THREE.Group | null)[]>([])
  const lying = useGame((s) => s.fx.lightsOut.includes('chorus'))
  useFrame(() => {
    if (isPaused()) return
    const fs = chorus.figures
    for (let i = 0; i < fs.length; i++) {
      const g = refs.current[i]
      if (!g) continue
      const f = fs[i]
      g.position.x = f.x
      g.position.z = f.z
      const moved = f.x !== f.homeX || f.z !== f.homeZ
      // Facing inward (toward the pit at 0, 0); a figure that heard faces the way it stepped.
      g.rotation.y = moved ? Math.atan2(f.x - f.homeX, f.z - f.homeZ) : Math.atan2(-f.homeX, -f.homeZ)
    }
  })
  return (
    <>
      {chorus.figures.map((f, i) => (
        <group key={i} ref={(g) => (refs.current[i] = g)} position={[f.homeX, 0, f.homeZ]}>
          {/* Ending A: the Quiet Ones lie down (B13). */}
          <group rotation={[lying ? -Math.PI / 2 : 0, 0, 0]} position={[0, lying ? 0.22 : 0, 0]}>
            <mesh position={[0, 0.9, 0]} raycast={noRay}>
              <capsuleGeometry args={[0.22, 1.1, 4, 8]} />
              <meshStandardMaterial color="#56565a" roughness={1} />
            </mesh>
            <mesh position={[0, 1.7, 0]} raycast={noRay}>
              <sphereGeometry args={[0.14, 10, 8]} />
              <meshStandardMaterial color="#7a7a7e" roughness={1} />
            </mesh>
          </group>
        </group>
      ))}
    </>
  )
}

function Jar({ x, z, lit, bright = false }: { x: number; z: number; lit: boolean; bright?: boolean }) {
  return (
    <mesh position={[x, 0.1, z]} raycast={noRay}>
      <cylinderGeometry args={[0.07, 0.07, 0.18, 8]} />
      {lit ? (
        // Bright: released (ending A, Ines wakes) or held by the hero's voice (ending B). Slice 10.
        <meshStandardMaterial color="#ffd18a" emissive="#ffae52" emissiveIntensity={bright ? 4.5 : 2} toneMapped={false} />
      ) : (
        <meshStandardMaterial color="#2a2a26" roughness={0.4} />
      )}
    </mesh>
  )
}

/** Oriel in her chair at the pit's rim, the lantern at her feet nearly out, and the claimed jars. */
function Oriel() {
  const flags = useGame((s) => s.flags)
  const out = useGame((s) => s.fx.lightsOut)
  const lamp = !out.includes('oriel_lamp')
  const ines = !out.includes('jar_ines')
  const dorrit = !!flags.dorrit_saved && !out.includes('jar_dorrit')
  const marks = useGame((s) => s.fx.marks)
  const bright = marks.includes('wake') || marks.includes('keep')
  return (
    <group position={[ORIEL.x, 0, ORIEL.z]} rotation={[0, -Math.PI / 2, 0]}>
      {/* the chair */}
      <mesh position={[0, 0.45, 0]} raycast={noRay}>
        <boxGeometry args={[0.55, 0.08, 0.55]} />
        <meshStandardMaterial map={tex('boards', 0.6, 0.6)} color="#4a3826" roughness={1} />
      </mesh>
      <mesh position={[0, 0.85, 0.25]} raycast={noRay}>
        <boxGeometry args={[0.55, 0.8, 0.06]} />
        <meshStandardMaterial map={tex('boards', 0.6, 0.8)} color="#4a3826" roughness={1} />
      </mesh>
      {/* Oriel, seated */}
      <mesh position={[0, 0.85, 0.05]} raycast={noRay}>
        <capsuleGeometry args={[0.2, 0.55, 4, 8]} />
        <meshStandardMaterial color="#3a3436" roughness={1} />
      </mesh>
      <mesh position={[0, 1.38, 0.02]} raycast={noRay}>
        <sphereGeometry args={[0.13, 10, 8]} />
        <meshStandardMaterial color="#b8a898" roughness={1} />
      </mesh>
      {/* the lantern at her feet; it flares when she has spoken (f_oriel) */}
      <mesh position={[0, 0.12, -0.45]} raycast={noRay}>
        <boxGeometry args={[0.14, 0.22, 0.14]} />
        <meshStandardMaterial color="#2a2420" emissive="#ff9a3a" emissiveIntensity={lamp ? 1.2 : 0} toneMapped={false} />
      </mesh>
      {lamp && <pointLight position={[0, 0.4, -0.45]} color="#ffa04a" intensity={flags.f_oriel ? 3 : 1.4} distance={5} decay={1.6} />}
      <Jar x={-0.25} z={-0.55} lit={ines} bright={bright} />
      {flags.dorrit_saved && <Jar x={0.25} z={-0.55} lit={dorrit} bright={bright} />}
      {/* always present so the number of lights never changes: the jars' glow when they flare */}
      <pointLight position={[0, 0.35, -0.55]} color="#ffb066" intensity={bright && (ines || dorrit) ? 3 : 0} distance={4} decay={1.6} />
    </group>
  )
}

/**
 * Marta, the Lamplighter, beyond the pit (B13 endings, slice 10). Not a Listener here: no
 * encounter is configured for her in the chamber (B14). Ending B: she walks, at walking pace, to
 * the front of the ring. Ending A: she sets down the snuffer and lies down.
 */
function Marta() {
  const group = useRef<THREE.Group>(null!)
  const lying = useGame((s) => s.fx.marks.includes('marta_rest'))
  const pos = useRef({ x: MARTA.home.x, z: MARTA.home.z })
  useFrame((_, raw) => {
    if (isPaused()) return
    const { fx } = useGame.getState()
    if (fx.marks.includes('marta_front')) stepToward(pos.current, MARTA.front.x, MARTA.front.z, MARTA.speed * Math.min(raw, 0.05))
    group.current.position.x = pos.current.x
    group.current.position.z = pos.current.z
  })
  // Facing the pit (south, +z).
  return (
    <group ref={group} position={[MARTA.home.x, 0, MARTA.home.z]}>
      <MartaFigure lying={lying} />
    </group>
  )
}

/** Ending A (B13): the lid closes of itself, the rain stops, dawn. */
function useDawn() {
  const dawn = useGame((s) => s.fx.marks.includes('dawn'))
  useEffect(() => {
    if (dawn) audio.rainStop()
  }, [dawn])
  return dawn
}

export function Hollow() {
  const flags = useGame((s) => s.flags)
  const dawn = useDawn()
  const voiceAt = useRef(0)
  const voiceIdx = useRef(0)

  useFrame((state, raw) => {
    if (isPaused()) return
    const s = useGame.getState()
    if (s.phase !== 'playing') return
    const f = s.flags
    // The crossing: after Oriel has spoken, until the hero reaches the pit's edge (B12, B14).
    if (s.modal !== 'none' || s.fade || !f.f_oriel || f.f_voices) return
    const dt = Math.min(raw, 0.05)

    // The Chorus calls in borrowed voices once the hero is on the lane. Voice only: it changes nothing about hearing.
    const t = state.clock.elapsedTime
    if (live.z < VOICE_Z && t >= voiceAt.current) {
      voiceAt.current = t + VOICE_EVERY_S
      s.say(VOICES[voiceIdx.current % VOICES.length].line)
      voiceIdx.current++
      audio.play('voice')
    }

    // Each of the forty is its own Listener at the Gallery's scale (B14 table 7).
    const h = chorus.hush
    tickClock(h, dt)
    const radius = heardRadius(live.noise, live.hooded, CHORUS.scale)
    stepGallery(chorus.figures, h, live.x, live.z, radius, chorus.burst, BURST_RADIUS * CHORUS.scale, dt, chorus.output)
    chorus.burst = false
    tickQuiet(h, dt, chorus.output.inside)
    if (chorus.output.strike === 2) {
      s.softFail('chamber')
      return
    }
    if (chorus.output.strike === 1) s.onStrike(h.live)
    const steps = s.reduceMotion ? 2 : STEPS
    const step = recoveryStep(h, steps)
    if (s.hush.live !== h.live || s.hush.step !== step) s.setHushHud({ live: h.live, step })
  })

  return (
    <>
      <color attach="background" args={['#030405']} />
      <fog attach="fog" args={['#030405', 4, 26]} />
      <hemisphereLight args={['#5a6478', '#1a1612', 0.3]} />
      <ambientLight intensity={0.07} />
      {/* the cold light of the open lid, far overhead, on the pit */}
      <pointLight position={[0, 7, 0]} color={dawn ? '#d8b49a' : '#7c92c0'} intensity={dawn ? 2.5 : 4} distance={16} decay={1.4} />

      {/* the oil-dark floor */}
      <mesh position={[0, 0.005, 0]} rotation={[-Math.PI / 2, 0, 0]} raycast={noRay}>
        <circleGeometry args={[WALL_R, 48]} />
        <meshStandardMaterial color="#05070a" roughness={0.05} metalness={0.8} />
      </mesh>
      {/* the brick wall, and the bell-shaped roof narrowing to the open lid */}
      <mesh position={[0, WALL_H / 2, 0]} raycast={noRay}>
        <cylinderGeometry args={[WALL_R, WALL_R, WALL_H, 48, 1, true]} />
        <meshStandardMaterial map={tex('stone', 20, 3)} color="#4a4038" roughness={1} side={THREE.BackSide} />
      </mesh>
      <mesh position={[0, WALL_H + 3, 0]} raycast={noRay}>
        <cylinderGeometry args={[1.4, WALL_R, 6, 48, 1, true]} />
        <meshStandardMaterial map={tex('stone', 20, 3)} color="#2e2824" roughness={1} side={THREE.BackSide} />
      </mesh>
      {/* the iron door, shut behind the hero */}
      <mesh position={[0, 1.1, B.maxZ - 0.05]} raycast={noRay}>
        <boxGeometry args={[1.6, 2.2, 0.1]} />
        <meshStandardMaterial color="#2c2e30" metalness={0.6} roughness={0.6} />
      </mesh>

      {/* the stone lane from the door to the pit */}
      <mesh position={[0, 0.03, (CHORUS.doorZ + CHORUS.pitEdge) / 2]} raycast={noRay}>
        <boxGeometry args={[CHORUS.laneHalf * 2, 0.06, CHORUS.doorZ - CHORUS.pitEdge]} />
        <meshStandardMaterial map={tex('stone', 1, 6)} color="#6a6660" roughness={1} />
      </mesh>
      {/* the pit: a stone rim round the dark */}
      <mesh position={[0, 0.25, 0]} raycast={noRay}>
        <cylinderGeometry args={[CHORUS.pitHalf + 0.05, CHORUS.pitHalf + 0.1, 0.5, 32, 1, true]} />
        <meshStandardMaterial map={tex('stone', 4, 0.5)} color="#5a5650" roughness={1} side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]} raycast={noRay}>
        <circleGeometry args={[CHORUS.pitHalf, 32]} />
        <meshBasicMaterial color="#000000" />
      </mesh>
      {/* the column of rain falling through the lid into the pit */}
      {!dawn && (
        <mesh position={[0, 6, 0]} raycast={noRay}>
          <cylinderGeometry args={[0.9, 0.9, 12, 24, 1, true]} />
          <meshBasicMaterial color="#8aa0c8" transparent opacity={0.1} depthWrite={false} side={THREE.DoubleSide} />
        </mesh>
      )}

      {/* the chain across the lane while Oriel speaks */}
      {!flags.f_oriel && (
        <mesh position={[0, 0.8, 8.0]} raycast={noRay}>
          <boxGeometry args={[1.2, 0.05, 0.05]} />
          <meshStandardMaterial color="#3a3c3e" metalness={0.8} roughness={0.4} />
        </mesh>
      )}

      <Oriel />
      <Chorus />
      <Marta />
      <Shadow />
      <Marker />
    </>
  )
}
