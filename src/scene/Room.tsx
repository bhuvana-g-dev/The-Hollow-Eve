import { useEffect, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import type * as THREE from 'three'
import { audio } from '../audio/audio'
import { useGame } from '../state/store'
import { INTERACT_POS, WORLD } from '../core/content'
import { distanceGain, soundSourceFor } from '../core/soundspace'
import { live } from '../state/live'
import { thunderLevel } from '../core/fxlogic'
import { flickerFactor } from './fx'
import { GlowMat } from './Glow'
import { Marker } from './Marker'
import { canvasTexture } from './signs'
import { tex } from './textures'
import { Desk, Shelf, Trunk, Wardrobe } from './Furniture'

const W = 6
const D = 5
const H = 2.8

const WAIN = 0.95 // wainscot height

const noRay = () => {}

/**
 * How far the bedroom door swings (radians) when she leaves. Past 75 degrees the free edge
 * clears the doorway, so she does not walk through the leaf.
 */
const DOOR_OPEN = 1.75

/**
 * What lies beyond the open door: the rainy night, a little lighter near the ground where
 * wet earth catches the sky. Drawn once. It is the picture on the doorway plane, not a
 * lit scene, so it adds no light.
 */
function nightDoorway() {
  return canvasTexture('room_doorway_night', 128, 256, (c, w, h, r) => {
    const g = c.createLinearGradient(0, 0, 0, h)
    g.addColorStop(0, '#0c1224')
    g.addColorStop(0.7, '#1a2640')
    g.addColorStop(1, '#2c3a52')
    c.fillStyle = g
    c.fillRect(0, 0, w, h)
    c.strokeStyle = 'rgba(150, 172, 214, 0.28)'
    c.lineWidth = 1
    for (let i = 0; i < 34; i++) {
      const x = r() * w
      const y = r() * h * 0.9
      c.beginPath()
      c.moveTo(x, y)
      c.lineTo(x - 4, y + 16 + r() * 12)
      c.stroke()
    }
  })
}

/** The knocks come from inside the trunk (B9 Stage 1). */
const TRUNK = soundSourceFor('trunk')
const KNOCK_FLOOR = 0.35 // the knock must stay audible from the far corner (about 5.7 m away)

/** One wall: wallpaper above, dark wood panelling below, chair rail and skirting. */
function Wall({ pos, rot, len }: { pos: [number, number, number]; rot: number; len: number }) {
  return (
    <group position={pos} rotation={[0, rot, 0]}>
      <mesh position={[0, H / 2, 0]}>
        <planeGeometry args={[len, H]} />
        <meshStandardMaterial map={tex('wallpaper', len / 1.3, H / 1.3)} roughness={1} />
      </mesh>
      <mesh position={[0, WAIN / 2, 0.02]}>
        <planeGeometry args={[len, WAIN]} />
        <meshStandardMaterial map={tex('panel', len / 1.0, 1)} roughness={0.85} />
      </mesh>
      <mesh position={[0, WAIN, 0.04]}>
        <boxGeometry args={[len, 0.07, 0.06]} />
        <meshStandardMaterial color="#3a2414" roughness={0.7} />
      </mesh>
      <mesh position={[0, 0.07, 0.04]}>
        <boxGeometry args={[len, 0.14, 0.05]} />
        <meshStandardMaterial color="#2e1c10" roughness={0.8} />
      </mesh>
      <mesh position={[0, H - 0.06, 0.04]}>
        <boxGeometry args={[len, 0.12, 0.06]} />
        <meshStandardMaterial color="#3a2414" roughness={0.8} />
      </mesh>
    </group>
  )
}

/** A picture frame hung on a wall (or leaning on the floor). */
function Frame({ pos, ry, w, h, tilt = 0, shade = '#2c2620' }: { pos: [number, number, number]; ry: number; w: number; h: number; tilt?: number; shade?: string }) {
  return (
    <group position={pos} rotation={[tilt, ry, (tilt ? 0 : 0.02)]}>
      <mesh>
        <boxGeometry args={[w, h, 0.05]} />
        <meshStandardMaterial color="#6a4e24" metalness={0.4} roughness={0.5} />
      </mesh>
      <mesh position={[0, 0, 0.03]}>
        <planeGeometry args={[w - 0.12, h - 0.12]} />
        <meshStandardMaterial color={shade} roughness={0.9} />
      </mesh>
    </group>
  )
}

export function Room() {
  const flags = useGame((s) => s.flags)
  const lamp = useRef<THREE.PointLight>(null!)
  const bulb = useRef<THREE.PointLight>(null!)
  const win = useRef<THREE.PointLight>(null!)
  const doorHinge = useRef<THREE.Group>(null!)
  const props = WORLD.room.props
  const mapPos = INTERACT_POS.old_map
  const letterPos = INTERACT_POS.letter_pick
  const open = !!flags.trunk_open

  // B9 Stage 1 (journey slice 10): from the trunk, three soft knocks and a pause. That is why the
  // hero starts searching. Soon after the room opens, then now and then, until the trunk is opened.
  useEffect(() => {
    live.door = 0 // a fresh room: the bedroom door is shut
    const knock = () => {
      const s = useGame.getState()
      if (s.phase !== 'playing' || s.scene !== 'room' || s.modal !== 'none' || s.flags.trunk_open) return
      // From inside the trunk. The 'tap' sound has no distance rolloff of its own (the forest sets its
      // loudness by distance), so the room does it here: fainter across the room, never below a third.
      const d = TRUNK ? Math.hypot(TRUNK.x - live.x, TRUNK.z - live.z) : 0
      audio.cue('tap', Math.max(KNOCK_FLOOR, distanceGain(d)), TRUNK ?? undefined)
    }
    const first = setTimeout(knock, 3000)
    const again = setInterval(knock, 22000)
    return () => {
      clearTimeout(first)
      clearInterval(again)
    }
  }, [])

  useFrame(({ clock }) => {
    doorHinge.current.rotation.y = DOOR_OPEN * live.door
    const { fx, reduceFlicker } = useGame.getState()
    const k = flickerFactor(performance.now(), fx.flickerUntil, reduceFlicker)
    lamp.current.intensity = 10 * k
    bulb.current.intensity = 9 * k
    // A soft, rare flash outside the window, and a strong one as a task reaction (reduce-flicker: soft, requirement 9.6).
    const t = clock.elapsedTime % 14
    const since = performance.now() - fx.thunderAt
    const bolt = thunderLevel(since, reduceFlicker)
    win.current.intensity = bolt === 2 ? 30 : bolt === 1 ? 3 : !reduceFlicker && t > 13.5 && t < 13.65 ? 8 : 2
  })

  return (
    <>
      <color attach="background" args={['#0b0d14']} />
      <hemisphereLight args={['#c4cde6', '#5a4532', 1.4]} />
      <ambientLight intensity={0.35} />
      {/* ceiling bulb */}
      <pointLight ref={bulb} position={[0, 2.45, 0.2]} color="#ffd9a8" intensity={9} distance={12} decay={1.4} />
      <mesh position={[0, 2.6, 0.2]}>
        <sphereGeometry args={[0.08, 12, 10]} />
        <meshBasicMaterial color="#ffe2b0" toneMapped={false} />
      </mesh>
      <pointLight ref={lamp} position={[2.4, 1.15, 0.2]} color="#ffb066" intensity={10} distance={7} decay={1.6} />
      <pointLight ref={win} position={[-0.4, 1.6, -2.0]} color="#8ea8e0" intensity={2} distance={8} decay={1.5} />

      {/* floor, ceiling with beams, four walls */}
      <mesh position={[0, 0, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[W, D]} />
        <meshStandardMaterial map={tex('floor', 2.5, 2.2)} roughness={0.8} />
      </mesh>
      <mesh position={[0, H, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <planeGeometry args={[W, D]} />
        <meshStandardMaterial map={tex('boards', 4, 2)} color="#6a5a4a" roughness={1} />
      </mesh>
      {[-1.6, 0, 1.6].map((z) => (
        <mesh key={z} position={[0, H - 0.1, z]}>
          <boxGeometry args={[W, 0.2, 0.18]} />
          <meshStandardMaterial map={tex('boards', 4, 0.2)} color="#5a4636" roughness={1} />
        </mesh>
      ))}
      <Wall pos={[0, 0, -D / 2]} rot={0} len={W} />
      <Wall pos={[0, 0, D / 2]} rot={Math.PI} len={W} />
      <Wall pos={[-W / 2, 0, 0]} rot={Math.PI / 2} len={D} />
      <Wall pos={[W / 2, 0, 0]} rot={-Math.PI / 2} len={D} />

      {/* frames on the walls, one leaning on the floor */}
      <Frame pos={[-2.1, 1.75, -D / 2 + 0.04]} ry={0} w={0.55} h={0.7} shade="#3a2e26" />
      <Frame pos={[1.0, 1.85, -D / 2 + 0.04]} ry={0} w={0.4} h={0.5} />
      <Frame pos={[W / 2 - 0.04, 1.7, -1.2]} ry={-Math.PI / 2} w={0.7} h={0.55} shade="#30342c" />
      <Frame pos={[W / 2 - 0.04, 1.75, 1.6]} ry={-Math.PI / 2} w={0.45} h={0.6} />
      <Frame pos={[-W / 2 + 0.04, 1.8, 0.2]} ry={Math.PI / 2} w={0.5} h={0.65} shade="#2e2a34" />
      <Frame pos={[1.6, 1.7, D / 2 - 0.04]} ry={Math.PI} w={0.6} h={0.8} />
      <Frame pos={[2.8, 0.4, 2.15]} ry={-Math.PI / 2 - 0.3} w={0.6} h={0.75} tilt={-0.2} shade="#3a3028" />

      {/* a couple of loose broken boards on the floor */}
      <mesh position={[1.4, 0.03, 1.4]} rotation={[0, 0.5, 0]}>
        <boxGeometry args={[0.16, 0.04, 1.1]} />
        <meshStandardMaterial map={tex('boards', 0.2, 1)} roughness={1} />
      </mesh>
      <mesh position={[1.6, 0.05, 1.2]} rotation={[0, -0.3, 0.1]}>
        <boxGeometry args={[0.14, 0.04, 0.8]} />
        <meshStandardMaterial map={tex('boards', 0.2, 1)} roughness={1} />
      </mesh>

      {/* window on the north wall */}
      <mesh position={[-0.4, 1.55, -D / 2 + 0.01]}>
        <planeGeometry args={[1.3, 1.1]} />
        <meshBasicMaterial color="#2a3c5c" />
      </mesh>
      {[
        [-0.4, 1.55, 1.38, 0.05],
        [-0.4, 1.55, 0.05, 1.18],
      ].map(([x, y, w, h], i) => (
        <mesh key={i} position={[x, y, -D / 2 + 0.03]}>
          <boxGeometry args={[w, h, 0.04]} />
          <meshStandardMaterial color="#2a1d14" />
        </mesh>
      ))}

      {/* panelled door on the south wall (closed, decor) */}
      {/* The dark doorway behind the door: when it swings open she walks out into the night, not into wallpaper. */}
      <mesh position={[-1.7, 1.08, D / 2 - 0.012]} rotation={[0, Math.PI, 0]} raycast={noRay}>
        <planeGeometry args={[0.98, 2.14]} />
        <meshBasicMaterial map={nightDoorway()} />
      </mesh>
      {/* a plain wooden frame, so the opened door reads as a doorway and not a hole in the wall */}
      {[
        [-1.7 - 0.56, 1.1, 0.1, 2.2],
        [-1.7 + 0.56, 1.1, 0.1, 2.2],
        [-1.7, 2.2, 1.22, 0.1],
      ].map(([x, y, w, h], i) => (
        <mesh key={i} position={[x, y, D / 2 - 0.045]} raycast={noRay}>
          <boxGeometry args={[w, h, 0.09]} />
          <meshStandardMaterial color="#2e1c10" roughness={0.85} />
        </mesh>
      ))}
      {/* It swings open outward on a hinge at its far edge when she leaves (live.door, Player.tsx). */}
      <group position={[-1.7, 0, D / 2 - 0.05]} rotation={[0, Math.PI, 0]}>
       <group ref={doorHinge} position={[-0.5, 0, 0]}>
        <group position={[0.5, 0, 0]}>
        <mesh position={[0, 1.08, 0]}>
          <boxGeometry args={[1.0, 2.16, 0.06]} />
          <meshStandardMaterial map={tex('boards', 0.6, 1)} color="#c8b090" roughness={0.9} />
        </mesh>
        {[[-0.22, 1.6], [0.22, 1.6], [-0.22, 0.6], [0.22, 0.6]].map(([x, y], i) => (
          <mesh key={i} position={[x, y, 0.04]}>
            <boxGeometry args={[0.34, i < 2 ? 0.75 : 0.65, 0.03]} />
            <meshStandardMaterial map={tex('boards', 0.3, 0.6)} color="#a89070" roughness={0.9} />
          </mesh>
        ))}
        <mesh position={[0.38, 1.0, 0.07]}>
          <sphereGeometry args={[0.04, 10, 8]} />
          <meshStandardMaterial color="#b08a40" metalness={0.8} roughness={0.3} />
        </mesh>
        </group>
       </group>
      </group>

      {/* rug */}
      <mesh position={[0, 0.012, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[2.6, 1.8]} />
        <meshStandardMaterial color="#7a2e2e" roughness={1} />
      </mesh>
      <mesh position={[0, 0.011, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[2.8, 2.0]} />
        <meshStandardMaterial color="#c8a060" roughness={1} />
      </mesh>

      {/* furniture: searchable pieces open up to show what is inside */}
      {props.map((p) => {
        if (p.id === 'wardrobe') return <Wardrobe key={p.id} p={p} />
        if (p.id === 'desk') return <Desk key={p.id} p={p} />
        if (p.id === 'shelf') return <Shelf key={p.id} p={p} />
        if (p.id === 'trunk') return <Trunk key={p.id} p={p} />
        return (
          <mesh key={p.id} position={[p.x, p.h / 2, p.z]}>
            <boxGeometry args={[p.w, p.h, p.d]} />
            <meshStandardMaterial map={tex('boards', p.w, p.h)} color={p.color} roughness={0.85} />
          </mesh>
        )
      })}

      {/* bed details */}
      <mesh position={[-2.0, 0.62, -2.05]}>
        <boxGeometry args={[0.8, 0.14, 0.4]} />
        <meshStandardMaterial color="#d8d0c4" roughness={1} />
      </mesh>
      <mesh position={[-2.0, 0.57, -0.95]}>
        <boxGeometry args={[1.62, 0.06, 1.3]} />
        <meshStandardMaterial color="#7a3a42" roughness={1} />
      </mesh>

      {/* In the old trunk, once it is open: faded belongings, the letter (left) and the map (right). */}
      {open && (
        <>
          {/* a folded cloth gone grey, and a small tarnished box, thick with dust */}
          <mesh position={[0.4, 0.585, 2.3]} rotation={[0, 0.1, 0]} raycast={noRay}>
            <boxGeometry args={[0.34, 0.07, 0.12]} />
            <meshStandardMaterial map={tex('oldcloth', 1, 1)} color="#7a7068" roughness={1} />
          </mesh>
          <mesh position={[0.4, 0.58, 1.93]} rotation={[0, -0.2, 0]} raycast={noRay}>
            <boxGeometry args={[0.13, 0.06, 0.1]} />
            <meshStandardMaterial color="#2e2622" metalness={0.2} roughness={1} />
          </mesh>
          {/* the letter: one yellowed, stained sheet, folded once. A soft glow only, so it can be found but never looks new. */}
          {!flags.found_letter && (
            <mesh position={[letterPos.x, letterPos.y, letterPos.z]} rotation={[0, -0.15, 0]}>
              <boxGeometry args={[0.26, 0.012, 0.18]} />
              <GlowMat color="#a8946a" glow="#6a4a20" strength={0.4} map={tex('oldletter', 1, 1)} />
            </mesh>
          )}
          {/* the map: a brittle roll tied with a faded cord, lying along the trunk */}
          {!flags.found_map && (
            <group position={[mapPos.x, mapPos.y + 0.017, mapPos.z]} rotation={[0, 0.12, 0]}>
              <mesh rotation={[Math.PI / 2, 0, 0]}>
                <cylinderGeometry args={[0.05, 0.05, 0.4, 14]} />
                <GlowMat color="#9a845c" glow="#6a4a20" strength={0.4} map={tex('oldpaper', 1, 1)} />
              </mesh>
              <mesh position={[0, 0, 0.1]} rotation={[Math.PI / 2, 0, 0]} raycast={noRay}>
                <cylinderGeometry args={[0.054, 0.054, 0.025, 14]} />
                <meshStandardMaterial color="#3e2218" roughness={1} />
              </mesh>
              <mesh position={[0, 0, -0.1]} rotation={[Math.PI / 2, 0, 0]} raycast={noRay}>
                <cylinderGeometry args={[0.054, 0.054, 0.025, 14]} />
                <meshStandardMaterial color="#3e2218" roughness={1} />
              </mesh>
            </group>
          )}
        </>
      )}

      <Marker />
    </>
  )
}
