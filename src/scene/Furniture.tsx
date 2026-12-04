import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import type * as THREE from 'three'
import { useGame } from '../state/store'
import type { Prop } from '../core/content'
import { ModelSlot } from './ModelSlot'
import { tex } from './textures'

/**
 * Room furniture. Each piece is built facing +Z in its own space, then turned to
 * face into the room. Searching it opens it, so the player sees what is inside
 * instead of reading a sentence. A real model can replace each piece (ModelSlot).
 */

const noRay = () => {}

function rng(seed: number) {
  let s = seed
  return () => (s = (s * 16807) % 2147483647) / 2147483647
}

/** Ease a value toward a target each frame. */
const ease = (v: number, target: number, dt: number, speed = 4) => v + (target - v) * Math.min(1, dt * speed)

function Wood({ color = '#8a6a4a', rx = 1, ry = 1 }: { color?: string; rx?: number; ry?: number }) {
  return <meshStandardMaterial map={tex('boards', rx, ry)} color={color} roughness={0.85} />
}

/** Place a piece built facing +Z at a prop's spot, turned by `ry`. */
function Placed({ p, ry, children }: { p: Prop; ry: number; children: React.ReactNode }) {
  return (
    <group position={[p.x, 0, p.z]} rotation={[0, ry, 0]}>
      {children}
    </group>
  )
}

// ------------------------------------------------------------------ wardrobe

function WardrobeShape({ w, h, d }: { w: number; h: number; d: number }) {
  const left = useRef<THREE.Group>(null!)
  const right = useRef<THREE.Group>(null!)
  const coats = useMemo(() => ['#3a3436', '#5a4a3a', '#4a2a2e', '#2e3a44'], [])

  useFrame((_, dt) => {
    const open = useGame.getState().flags.searched_wardrobe ? 1.7 : 0
    left.current.rotation.y = ease(left.current.rotation.y, -open, dt)
    right.current.rotation.y = ease(right.current.rotation.y, open, dt)
  })

  const t = 0.04
  return (
    <group>
      {/* carcass: back, sides, top, bottom */}
      <mesh position={[0, h / 2, -d / 2 + t / 2]} raycast={noRay}>
        <boxGeometry args={[w, h, t]} />
        <Wood color="#5a3e2a" rx={w} ry={h} />
      </mesh>
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * (w / 2 - t / 2), h / 2, 0]} raycast={noRay}>
          <boxGeometry args={[t, h, d]} />
          <Wood color="#6b4a33" rx={d} ry={h} />
        </mesh>
      ))}
      <mesh position={[0, h - t / 2, 0]} raycast={noRay}>
        <boxGeometry args={[w + 0.08, t * 2, d + 0.06]} />
        <Wood color="#5a3e2a" />
      </mesh>
      <mesh position={[0, 0.06, 0]} raycast={noRay}>
        <boxGeometry args={[w, 0.12, d]} />
        <Wood color="#4a3222" />
      </mesh>
      {/* dark inside, rail and hanging clothes */}
      <mesh position={[0, h / 2, -d / 2 + t + 0.01]} raycast={noRay}>
        <planeGeometry args={[w - 2 * t, h - 0.2]} />
        <meshStandardMaterial color="#1a120c" />
      </mesh>
      <mesh position={[0, h - 0.28, 0]} rotation={[0, 0, Math.PI / 2]} raycast={noRay}>
        <cylinderGeometry args={[0.012, 0.012, w - 2 * t, 6]} />
        <meshStandardMaterial color="#8a8070" metalness={0.7} roughness={0.4} />
      </mesh>
      {coats.map((c, i) => {
        const x = -w / 2 + 0.25 + i * ((w - 0.5) / (coats.length - 1))
        const len = 0.9 + (i % 2) * 0.25
        return (
          <group key={i} position={[x, h - 0.3, 0]} rotation={[0, 0.1 * (i - 1.5), 0]}>
            <mesh position={[0, -0.03, 0]} rotation={[0, 0, Math.PI / 2]} raycast={noRay}>
              <cylinderGeometry args={[0.01, 0.01, 0.34, 5]} />
              <meshStandardMaterial color="#3a2e22" />
            </mesh>
            <mesh position={[0, -len / 2 - 0.05, 0]} raycast={noRay}>
              <boxGeometry args={[0.36, len, 0.06]} />
              <meshStandardMaterial color={c} roughness={1} />
            </mesh>
          </group>
        )
      })}
      {/* a hat box on the floor of the wardrobe */}
      <mesh position={[w / 4, 0.24, 0]} raycast={noRay}>
        <cylinderGeometry args={[0.16, 0.16, 0.22, 14]} />
        <meshStandardMaterial color="#8a6e5a" roughness={1} />
      </mesh>
      {/* two doors hinged on the outer edges */}
      {[
        { ref: left, side: -1 },
        { ref: right, side: 1 },
      ].map(({ ref, side }) => (
        <group key={side} ref={ref} position={[side * (w / 2), 0, d / 2]}>
          <mesh position={[-side * (w / 4), h / 2 + 0.03, 0]} raycast={noRay}>
            <boxGeometry args={[w / 2 - 0.01, h - 0.18, 0.035]} />
            <Wood color="#7a5434" rx={0.6} ry={h} />
          </mesh>
          {[0.32, -0.08].map((dy, i) => (
            <mesh key={i} position={[-side * (w / 4), h / 2 + dy * h, 0.022]} raycast={noRay}>
              <boxGeometry args={[w / 2 - 0.14, h * 0.32, 0.015]} />
              <Wood color="#6a4628" rx={0.4} ry={0.6} />
            </mesh>
          ))}
          <mesh position={[-side * (w / 2 - 0.07), h / 2, 0.035]} raycast={noRay}>
            <sphereGeometry args={[0.025, 8, 6]} />
            <meshStandardMaterial color="#b08a40" metalness={0.8} roughness={0.3} />
          </mesh>
        </group>
      ))}
    </group>
  )
}

export function Wardrobe({ p }: { p: Prop }) {
  // Against the north wall, front faces +Z (into the room).
  return (
    <Placed p={p} ry={0}>
      <ModelSlot slot="wardrobe" fit={{ w: p.w, h: p.h, d: p.d }}>
        <WardrobeShape w={p.w} h={p.h} d={p.d} />
      </ModelSlot>
    </Placed>
  )
}

// ---------------------------------------------------------------------- desk

function Paper({ x, z, ry, y = 0 }: { x: number; z: number; ry: number; y?: number }) {
  return (
    <mesh position={[x, y + 0.003, z]} rotation={[-Math.PI / 2, 0, ry]} raycast={noRay}>
      <planeGeometry args={[0.21, 0.29]} />
      <meshStandardMaterial color="#d8ccb0" roughness={1} />
    </mesh>
  )
}

function DeskShape({ w, h, d }: { w: number; h: number; d: number }) {
  const drawer = useRef<THREE.Group>(null!)
  useFrame((_, dt) => {
    const open = useGame.getState().flags.searched_desk ? 0.32 : 0
    drawer.current.position.z = ease(drawer.current.position.z, d / 2 - 0.02 + open, dt)
  })
  const top = 0.05
  const legH = h - top
  return (
    <group>
      {/* top and four turned legs */}
      <mesh position={[0, h - top / 2, 0]} raycast={noRay}>
        <boxGeometry args={[w, top, d]} />
        <Wood color="#7a5434" rx={w} ry={d} />
      </mesh>
      {[-1, 1].map((sx) =>
        [-1, 1].map((sz) => (
          <mesh key={`${sx}${sz}`} position={[sx * (w / 2 - 0.05), legH / 2, sz * (d / 2 - 0.05)]} raycast={noRay}>
            <cylinderGeometry args={[0.025, 0.035, legH, 8]} />
            <Wood color="#5a3e2a" />
          </mesh>
        )),
      )}
      {/* apron that holds the drawer */}
      <mesh position={[0, h - top - 0.07, -0.02]} raycast={noRay}>
        <boxGeometry args={[w - 0.08, 0.14, d - 0.1]} />
        <Wood color="#5a3e2a" />
      </mesh>
      <group ref={drawer} position={[0, h - top - 0.08, d / 2 - 0.02]}>
        <mesh position={[0, 0, 0.005]} raycast={noRay}>
          <boxGeometry args={[w * 0.6, 0.11, 0.02]} />
          <Wood color="#8a6040" />
        </mesh>
        <mesh position={[0, 0, 0.025]} raycast={noRay}>
          <sphereGeometry args={[0.018, 8, 6]} />
          <meshStandardMaterial color="#b08a40" metalness={0.8} roughness={0.3} />
        </mesh>
        {/* drawer box and what is inside */}
        <mesh position={[0, -0.04, -0.2]} raycast={noRay}>
          <boxGeometry args={[w * 0.58, 0.02, 0.38]} />
          <Wood color="#4a3222" />
        </mesh>
        <Paper x={-0.05} z={-0.2} ry={0.2} y={-0.03} />
        <Paper x={0.06} z={-0.22} ry={-0.3} y={-0.025} />
        <mesh position={[0.1, -0.015, -0.12]} rotation={[0, 0.6, Math.PI / 2]} raycast={noRay}>
          <cylinderGeometry args={[0.006, 0.006, 0.14, 6]} />
          <meshStandardMaterial color="#1a1410" />
        </mesh>
      </group>
      {/* on top: papers, a dried-out pen in an inkwell, books, the lamp */}
      <Paper x={-0.12} z={0.05} ry={0.15} y={h} />
      <Paper x={-0.08} z={0.02} ry={-0.2} y={h + 0.002} />
      <Paper x={0.1} z={0.12} ry={0.5} y={h + 0.001} />
      <mesh position={[0.18, h + 0.03, -0.12]} raycast={noRay}>
        <cylinderGeometry args={[0.035, 0.04, 0.06, 10]} />
        <meshStandardMaterial color="#1e2a30" roughness={0.2} metalness={0.3} />
      </mesh>
      <mesh position={[0.2, h + 0.09, -0.11]} rotation={[0.3, 0, -0.35]} raycast={noRay}>
        <cylinderGeometry args={[0.004, 0.004, 0.17, 5]} />
        <meshStandardMaterial color="#e8e0d0" />
      </mesh>
      {[0, 1, 2].map((i) => (
        <mesh key={i} position={[-0.18, h + 0.025 + i * 0.045, -0.2]} rotation={[0, 0.2 * i, 0]} raycast={noRay}>
          <boxGeometry args={[0.2, 0.04, 0.27]} />
          <meshStandardMaterial color={['#5a2a26', '#2e3e34', '#6a5a3a'][i]} roughness={0.9} />
        </mesh>
      ))}
      <group position={[0.05, h, -0.3]}>
        <mesh position={[0, 0.015, 0]} raycast={noRay}>
          <cylinderGeometry args={[0.07, 0.08, 0.03, 12]} />
          <meshStandardMaterial color="#6a5030" metalness={0.6} roughness={0.4} />
        </mesh>
        <mesh position={[0, 0.17, 0]} raycast={noRay}>
          <cylinderGeometry args={[0.01, 0.01, 0.3, 6]} />
          <meshStandardMaterial color="#6a5030" metalness={0.6} roughness={0.4} />
        </mesh>
        <mesh position={[0, 0.36, 0]} raycast={noRay}>
          <cylinderGeometry args={[0.07, 0.13, 0.15, 14, 1, true]} />
          <meshStandardMaterial color="#ffd9a0" emissive="#ffb066" emissiveIntensity={1.2} side={2} />
        </mesh>
      </group>
    </group>
  )
}

export function Desk({ p }: { p: Prop }) {
  // Against the east wall, front faces -X. Turned, so local width is the prop's depth.
  return (
    <Placed p={p} ry={-Math.PI / 2}>
      <ModelSlot slot="desk" fit={{ w: p.d, h: p.h, d: p.w }}>
        <DeskShape w={p.d} h={p.h} d={p.w} />
      </ModelSlot>
    </Placed>
  )
}

// --------------------------------------------------------------------- trunk

const TRUNK_OPEN = 1.15 // lid angle (radians) when searched

/**
 * The old trunk (Grandmother's "petti"), left twelve years ago: dark, dry, cracked wood, a
 * round lid, tarnished iron bands, a rusted lock, a faded lining. It stands against the south
 * wall and its front faces -Z. The lid is hinged at the back and lifts when the trunk is
 * searched (snaps open under reduce-motion). The things inside are drawn by Room.tsx.
 */
export function Trunk({ p }: { p: Prop }) {
  const lid = useRef<THREE.Group>(null!)
  const { w, h, d } = p
  const hingeZ = p.z + d / 2
  // Old iron: dull, dark and pitted, with a brown rust bloom. Never shiny, so no lamp makes it look new.
  const iron = { color: '#2e2622', metalness: 0.3, roughness: 0.97 }
  const rust = { color: '#55301f', metalness: 0.15, roughness: 1 }
  const wood = '#7c6c5e' // the wood texture is multiplied by this: darker, greyer, dusty

  useFrame((_, dt) => {
    const s = useGame.getState()
    const target = s.flags.trunk_open ? TRUNK_OPEN : 0
    lid.current.rotation.x = s.reduceMotion ? target : ease(lid.current.rotation.x, target, dt, 5)
  })

  return (
    <>
      {/* body */}
      <mesh position={[p.x, h / 2, p.z]}>
        <boxGeometry args={[w, h, d]} />
        <meshStandardMaterial map={tex('oldwood', 2, 1)} color={wood} roughness={1} />
      </mesh>
      {/* cloth lining gone grey with mildew and moth holes, seen when the lid is up */}
      <mesh position={[p.x, h + 0.002, p.z]} rotation={[-Math.PI / 2, 0, 0]} raycast={noRay}>
        <planeGeometry args={[w - 0.1, d - 0.1]} />
        <meshStandardMaterial map={tex('oldcloth', 1.5, 1)} color="#9a8c84" roughness={1} />
      </mesh>
      {/* two iron bands round the body, a rusted lock plate and its keyhole */}
      {[-0.3, 0.3].map((dx) => (
        <mesh key={dx} position={[p.x + dx, h / 2, p.z]} raycast={noRay}>
          <boxGeometry args={[0.07, h + 0.01, d + 0.014]} />
          <meshStandardMaterial {...iron} />
        </mesh>
      ))}
      <mesh position={[p.x, h * 0.78, p.z - d / 2 - 0.01]} raycast={noRay}>
        <boxGeometry args={[0.12, 0.13, 0.025]} />
        <meshStandardMaterial {...rust} />
      </mesh>
      <mesh position={[p.x, h * 0.78, p.z - d / 2 - 0.025]} raycast={noRay}>
        <boxGeometry args={[0.014, 0.04, 0.01]} />
        <meshStandardMaterial color="#0a0604" roughness={1} />
      </mesh>

      {/* lid: a flat slab under a low round top, hinged at the back */}
      <group ref={lid} position={[p.x, h, hingeZ]}>
        <mesh position={[0, 0.025, -d / 2]}>
          <boxGeometry args={[w + 0.03, 0.05, d + 0.03]} />
          <meshStandardMaterial map={tex('oldwood', 2, 1)} color={wood} roughness={1} />
        </mesh>
        <mesh position={[0, 0.05, -d / 2]} rotation={[0, 0, Math.PI / 2]} scale={[0.4, 1, 1]} raycast={noRay}>
          <cylinderGeometry args={[d / 2 + 0.015, d / 2 + 0.015, w + 0.03, 14, 1, false, 0, Math.PI]} />
          <meshStandardMaterial map={tex('oldwood', 2, 1)} color={wood} roughness={1} />
        </mesh>
        {[-0.3, 0.3].map((dx) => (
          <mesh key={dx} position={[dx, 0.05, -d / 2]} rotation={[0, 0, Math.PI / 2]} scale={[0.4, 1, 1]} raycast={noRay}>
            <cylinderGeometry args={[d / 2 + 0.025, d / 2 + 0.025, 0.07, 14, 1, false, 0, Math.PI]} />
            <meshStandardMaterial {...iron} />
          </mesh>
        ))}
        {/* the hasp hanging over the lock */}
        <mesh position={[0, -0.04, -d - 0.02]} raycast={noRay}>
          <boxGeometry args={[0.08, 0.16, 0.02]} />
          <meshStandardMaterial {...rust} />
        </mesh>
      </group>
    </>
  )
}

// --------------------------------------------------------------------- shelf

function ShelfShape({ w, h, d }: { w: number; h: number; d: number }) {
  const falling = useRef<THREE.Group>(null!)
  const shelves = 4
  const t = 0.03
  const gap = (h - 0.1) / shelves

  const books = useMemo(() => {
    const r = rng(7)
    const colors = ['#5a2a26', '#2e3e34', '#6a5a3a', '#3a2e48', '#7a4a2a', '#2a2a2a', '#5e5a50']
    const out: { x: number; y: number; bw: number; bh: number; bd: number; c: string; lean: number }[] = []
    for (let s = 0; s < shelves; s++) {
      if (s === 1) continue // the photographs shelf
      let x = -w / 2 + t + 0.02
      const end = w / 2 - t - (s === 2 ? 0.35 : 0.02)
      while (x < end - 0.03) {
        const bw = 0.025 + r() * 0.035
        const bh = gap * (0.55 + r() * 0.35)
        const lean = r() < 0.08 ? 0.25 : 0
        out.push({ x: x + bw / 2, y: 0.1 + s * gap + t / 2, bw, bh, bd: d * (0.6 + r() * 0.25), c: colors[Math.floor(r() * colors.length)], lean })
        x += bw + (r() < 0.1 ? 0.04 : 0.003)
      }
    }
    return out
  }, [w, d, gap])

  useFrame((_, dt) => {
    // Searching knocks one photograph flat on its face.
    const down = useGame.getState().flags.searched_shelf ? -Math.PI / 2 + 0.05 : 0
    falling.current.rotation.x = ease(falling.current.rotation.x, down, dt, 6)
  })

  const photoY = 0.1 + gap + t / 2
  return (
    <group>
      {/* back, sides, shelves */}
      <mesh position={[0, h / 2, -d / 2 + 0.01]} raycast={noRay}>
        <boxGeometry args={[w, h, 0.02]} />
        <Wood color="#4a3222" rx={w} ry={h} />
      </mesh>
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * (w / 2 - t / 2), h / 2, 0]} raycast={noRay}>
          <boxGeometry args={[t, h, d]} />
          <Wood color="#5e4430" rx={0.3} ry={h} />
        </mesh>
      ))}
      {Array.from({ length: shelves + 1 }, (_, s) => (
        <mesh key={s} position={[0, 0.1 + s * gap, 0]} raycast={noRay}>
          <boxGeometry args={[w - 2 * t, t, d]} />
          <Wood color="#6a4a33" rx={w} ry={0.3} />
        </mesh>
      ))}
      {books.map((b, i) => (
        <mesh key={i} position={[b.x, b.y + b.bh / 2, -d / 2 + b.bd / 2 + 0.02]} rotation={[0, 0, b.lean]} raycast={noRay}>
          <boxGeometry args={[b.bw, b.bh, b.bd]} />
          <meshStandardMaterial color={b.c} roughness={0.9} />
        </mesh>
      ))}
      {/* faded photographs in frames */}
      {[
        { x: -w / 4, pw: 0.16, ph: 0.2, ry: 0.15 },
        { x: w / 4, pw: 0.2, ph: 0.15, ry: -0.2 },
      ].map((f, i) => {
        const frame = (
          <group position={[0, f.ph / 2, 0]}>
            <mesh raycast={noRay}>
              <boxGeometry args={[f.pw, f.ph, 0.015]} />
              <meshStandardMaterial color="#6a4e24" metalness={0.4} roughness={0.5} />
            </mesh>
            <mesh position={[0, 0, 0.009]} raycast={noRay}>
              <planeGeometry args={[f.pw - 0.03, f.ph - 0.03]} />
              <meshStandardMaterial color={i ? '#8a8070' : '#7a7064'} roughness={1} />
            </mesh>
          </group>
        )
        return i === 0 ? (
          <group key={i} ref={falling} position={[f.x, photoY, 0]} rotation={[0, f.ry, 0]}>
            {frame}
          </group>
        ) : (
          <group key={i} position={[f.x, photoY, -0.03]} rotation={[-0.12, f.ry, 0]}>
            {frame}
          </group>
        )
      })}
      {/* a candle stub and a small box */}
      <mesh position={[w / 2 - 0.2, 0.1 + 2 * gap + t / 2 + 0.05, 0]} raycast={noRay}>
        <cylinderGeometry args={[0.022, 0.025, 0.1, 10]} />
        <meshStandardMaterial color="#e8e0c8" roughness={0.8} />
      </mesh>
      <mesh position={[w / 2 - 0.12, 0.1 + 2 * gap + t / 2 + 0.03, 0.02]} raycast={noRay}>
        <boxGeometry args={[0.08, 0.06, 0.08]} />
        <meshStandardMaterial color="#5a3a3a" roughness={0.9} />
      </mesh>
    </group>
  )
}

export function Shelf({ p }: { p: Prop }) {
  // Against the west wall, front faces +X.
  return (
    <Placed p={p} ry={Math.PI / 2}>
      <ModelSlot slot="bookshelf" fit={{ w: p.d, h: p.h, d: p.w }}>
        <ShelfShape w={p.d} h={p.h} d={p.w} />
      </ModelSlot>
    </Placed>
  )
}
