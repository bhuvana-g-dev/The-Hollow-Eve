import { useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { isPaused, useGame } from '../state/store'
import { INTERACT_POS, LIT_HOUSES, WORLD, type Prop } from '../core/content'
import { LIT_WINDOWS, breathScale, handReach } from '../core/sitters'
import { audio } from '../audio/audio'
import { tex } from './textures'
import { GlowMat } from './Glow'
import { Marker } from './Marker'
import { Shadow } from './Shadow'
import { Lamplighter } from './Lamplighter'
import { Sitters } from './Sitters'

// Grey-teal dusk fog, like the reference. Bright enough to read shapes at distance.
const FOG = '#41504f'

export const noRay = () => {}

export function rng(seed: number) {
  let s = seed
  return () => (s = (s * 16807) % 2147483647) / 2147483647
}

// ------------------------------------------------------------ geometry helpers

const UP = new THREE.Vector3(0, 1, 0)

/** Matrix for a unit cylinder stretched from A to B with radius r. */
export function seg(ax: number, ay: number, az: number, bx: number, by: number, bz: number, r: number) {
  const d = new THREE.Vector3(bx - ax, by - ay, bz - az)
  const len = d.length()
  const q = new THREE.Quaternion().setFromUnitVectors(UP, d.normalize())
  return new THREE.Matrix4().compose(new THREE.Vector3((ax + bx) / 2, (ay + by) / 2, (az + bz) / 2), q, new THREE.Vector3(r, len, r))
}

export function at(x: number, y: number, z: number, sx: number, sy: number, sz: number, ry = 0, rx = 0, rz = 0) {
  return new THREE.Matrix4().compose(
    new THREE.Vector3(x, y, z),
    new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)),
    new THREE.Vector3(sx, sy, sz),
  )
}

/** Many copies of one mesh in a single draw call. */
export function Batch({ mats, children }: { mats: THREE.Matrix4[]; children: ReactNode }) {
  const ref = useRef<THREE.InstancedMesh>(null!)
  useLayoutEffect(() => {
    mats.forEach((m, i) => ref.current.setMatrixAt(i, m))
    ref.current.instanceMatrix.needsUpdate = true
  }, [mats])
  return (
    <instancedMesh ref={ref} args={[undefined, undefined, mats.length]} frustumCulled={false} raycast={noRay}>
      {children}
    </instancedMesh>
  )
}

/** Gable roof prism: ridge along x, slopes down to +z and -z. UVs in metres / 2. */
function gableGeometry(w: number, d: number, h: number) {
  const hw = w / 2
  const hd = d / 2
  const slope = Math.hypot(hd, h)
  const p: number[] = []
  const uv: number[] = []
  const quad = (a: number[], b: number[], c2: number[], e: number[], ua: number[]) => {
    p.push(...a, ...b, ...c2, ...a, ...c2, ...e)
    uv.push(ua[0], ua[1], ua[2], ua[1], ua[2], ua[3], ua[0], ua[1], ua[2], ua[3], ua[0], ua[3])
  }
  const U = w / 2
  const V = slope / 2
  quad([-hw, 0, hd], [hw, 0, hd], [hw, h, 0], [-hw, h, 0], [0, 0, U, V])
  quad([hw, 0, -hd], [-hw, 0, -hd], [-hw, h, 0], [hw, h, 0], [0, 0, U, V])
  p.push(-hw, 0, -hd, -hw, 0, hd, -hw, h, 0)
  p.push(hw, 0, hd, hw, 0, -hd, hw, h, 0)
  uv.push(0, 0, 1, 0, 0.5, 0.5, 0, 0, 1, 0, 0.5, 0.5)
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3))
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2))
  g.computeVertexNormals()
  return g
}

// ------------------------------------------------------------------- houses

function Window({ x, y, z, lit, ry = 0, broken = false }: { x: number; y: number; z: number; lit: boolean; ry?: number; broken?: boolean }) {
  return (
    <group position={[x, y, z]} rotation={[0, ry, 0]}>
      <mesh raycast={noRay}>
        <boxGeometry args={[1.0, 1.15, 0.08]} />
        <meshStandardMaterial color="#2a2018" roughness={1} />
      </mesh>
      <mesh position={[0, 0, 0.045]} raycast={noRay}>
        <planeGeometry args={[0.82, 0.97]} />
        {lit ? (
          <meshStandardMaterial color="#ffd18a" emissive="#ffae52" emissiveIntensity={2.4} toneMapped={false} />
        ) : (
          <meshStandardMaterial color="#0c1112" roughness={0.2} metalness={0.5} />
        )}
      </mesh>
      <mesh position={[0, 0, 0.06]} raycast={noRay}>
        <boxGeometry args={[0.05, 0.97, 0.02]} />
        <meshStandardMaterial color="#2a2018" />
      </mesh>
      <mesh position={[0, 0.05, 0.06]} raycast={noRay}>
        <boxGeometry args={[0.82, 0.05, 0.02]} />
        <meshStandardMaterial color="#2a2018" />
      </mesh>
      {broken &&
        [-0.2, 0.18].map((by, i) => (
          <mesh key={i} position={[0, by, 0.09]} rotation={[0, 0, i ? 0.25 : -0.18]} raycast={noRay}>
            <boxGeometry args={[1.2, 0.16, 0.04]} />
            <meshStandardMaterial map={tex('boards', 0.5, 0.2)} roughness={1} />
          </mesh>
        ))}
    </group>
  )
}

/** A wooden house with a porch. Its front faces the road. Fits inside its collision box. */
export function House({
  p,
  lit,
  ry: facing,
  light = true,
  door = '#7a6a58',
  noDoor = false,
  children,
}: {
  p: Prop
  lit: boolean
  ry?: number
  light?: boolean
  /** Front door colour. The Hallams' house has a green door (story.md B4). */
  door?: string
  /** Leave out the fixed door: a hinged one is passed in `children` (the green door, slice 10). */
  noDoor?: boolean
  /** Extra objects in the house's own frame (local +z is the street side; the front wall is at front). */
  children?: ReactNode
}) {
  const porch = 1.6
  const bodyD = p.d - porch
  const front = p.d / 2 - porch
  const roofH = 1.9
  const ry = facing ?? (p.x < 0 ? Math.PI / 2 : -Math.PI / 2)
  const roof = useMemo(() => gableGeometry(p.w + 0.6, bodyD + 0.8, roofH), [p.w, bodyD])
  const wall = tex('clapboard', p.w / 2.2, p.h / 1.6)
  const hw = p.w / 2
  const r = useMemo(() => rng(Math.round(p.x * 13 + p.z * 7 + 999)), [p.x, p.z])
  const brokenSide = r() < 0.6

  return (
    <group position={[p.x, 0, p.z]} rotation={[0, ry, 0]}>
      {/* stone footing and body */}
      <mesh position={[0, 0.15, -porch / 2]} raycast={noRay}>
        <boxGeometry args={[p.w + 0.1, 0.3, bodyD + 0.1]} />
        <meshStandardMaterial map={tex('stone', 3, 0.3)} roughness={1} />
      </mesh>
      <mesh position={[0, p.h / 2 + 0.3, -porch / 2]} raycast={noRay}>
        <boxGeometry args={[p.w, p.h, bodyD]} />
        <meshStandardMaterial map={wall} color={p.color} roughness={1} />
      </mesh>
      <mesh geometry={roof} position={[0, p.h + 0.3, -porch / 2]} raycast={noRay}>
        <meshStandardMaterial map={tex('shingles', 1, 1)} roughness={1} side={THREE.DoubleSide} />
      </mesh>
      {/* chimney */}
      <mesh position={[hw * 0.5, p.h + 1.6, -porch / 2 - 0.6]} raycast={noRay}>
        <boxGeometry args={[0.6, 1.6, 0.6]} />
        <meshStandardMaterial map={tex('stone', 0.6, 1)} roughness={1} />
      </mesh>

      {/* front: door and windows */}
      {!noDoor && (
        <mesh position={[0, 1.3, front + 0.03]} raycast={noRay}>
          <boxGeometry args={[1.0, 2.0, 0.08]} />
          <meshStandardMaterial map={tex('boards', 0.5, 1)} color={door} roughness={1} />
        </mesh>
      )}
      {children}
      <Window x={-hw * 0.55} y={1.75} z={front + 0.04} lit={lit} />
      <Window x={hw * 0.55} y={1.75} z={front + 0.04} lit={lit} broken={!lit && brokenSide} />
      <Window x={hw + 0.04} y={1.75} z={-porch / 2} ry={Math.PI / 2} lit={false} broken={!lit} />

      {/* porch: floor, posts, rail, awning */}
      <mesh position={[0, 0.18, front + porch / 2]} raycast={noRay}>
        <boxGeometry args={[p.w, 0.12, porch]} />
        <meshStandardMaterial map={tex('boards', 3, 1)} roughness={1} />
      </mesh>
      {[-hw + 0.15, -0.8, 0.8, hw - 0.15].map((x) => (
        <mesh key={x} position={[x, 1.35, p.d / 2 - 0.12]} raycast={noRay}>
          <boxGeometry args={[0.14, 2.3, 0.14]} />
          <meshStandardMaterial map={tex('boards', 0.2, 1)} roughness={1} />
        </mesh>
      ))}
      {[-1, 1].map((s) => (
        <group key={s}>
          <mesh position={[s * (hw * 0.5 + 0.4), 0.95, p.d / 2 - 0.12]} rotation={[0, 0, brokenSide && s > 0 ? 0.18 : 0]} raycast={noRay}>
            <boxGeometry args={[hw - 0.9, 0.08, 0.06]} />
            <meshStandardMaterial map={tex('boards', 1, 0.1)} roughness={1} />
          </mesh>
          {[0.3, 0.6, 0.9, 1.2, 1.5].map((dx) => (
            <mesh key={dx} position={[s * (0.8 + dx), 0.6, p.d / 2 - 0.12]} raycast={noRay}>
              <boxGeometry args={[0.05, 0.7, 0.05]} />
              <meshStandardMaterial color="#4a3e30" roughness={1} />
            </mesh>
          ))}
        </group>
      ))}
      <mesh position={[0, 2.55, front + porch / 2]} rotation={[0.18, 0, 0]} raycast={noRay}>
        <boxGeometry args={[p.w + 0.2, 0.08, porch + 0.3]} />
        <meshStandardMaterial map={tex('shingles', 2, 0.6)} roughness={1} />
      </mesh>
      {lit && light && (
        <pointLight position={[0, 1.9, p.d / 2 + 1.6]} color="#ffae5c" intensity={16} distance={14} decay={1.7} />
      )}
    </group>
  )
}

function AbandonedHouse({ p }: { p: Prop }) {
  const doorOpen = useGame((s) => s.fx.doorOpen)
  const door = useRef<THREE.Group>(null!)
  const pos = INTERACT_POS.house_door
  const roof = useMemo(() => gableGeometry(p.w + 0.8, p.d + 0.8, 2.6), [p.w, p.d])
  const front = p.d / 2

  useFrame((_, dt) => {
    if (isPaused()) return
    const target = doorOpen ? 1.4 : 0
    door.current.rotation.y += (target - door.current.rotation.y) * Math.min(1, dt * 2.2)
  })

  return (
    <group position={[p.x, 0, p.z]}>
      <mesh position={[0, 0.15, 0]} raycast={noRay}>
        <boxGeometry args={[p.w + 0.1, 0.3, p.d + 0.1]} />
        <meshStandardMaterial map={tex('stone', 4, 0.3)} roughness={1} />
      </mesh>
      <mesh position={[0, p.h / 2 + 0.3, 0]} raycast={noRay}>
        <boxGeometry args={[p.w, p.h, p.d]} />
        <meshStandardMaterial map={tex('clapboard', p.w / 2.2, p.h / 1.6)} color={p.color} roughness={1} />
      </mesh>
      {/* sagging roof */}
      <mesh geometry={roof} position={[0, p.h + 0.3, 0]} rotation={[0, 0, 0.04]} raycast={noRay}>
        <meshStandardMaterial map={tex('shingles', 1, 1)} color="#9a9088" roughness={1} side={THREE.DoubleSide} />
      </mesh>
      {/* boarded windows, upper and lower */}
      {[-2.9, 2.9].map((x) =>
        [1.8, 3.4].map((y) => <Window key={`${x}-${y}`} x={x} y={y} z={front + 0.04} lit={false} broken />),
      )}
      {/* doorway darkness, frame and steps */}
      <mesh position={[0, 1.4, front + 0.01]} raycast={noRay}>
        <planeGeometry args={[1.4, 2.2]} />
        <meshBasicMaterial color="#000" />
      </mesh>
      <mesh position={[0, 2.6, front + 0.06]} raycast={noRay}>
        <boxGeometry args={[1.7, 0.14, 0.12]} />
        <meshStandardMaterial map={tex('boards', 0.5, 0.1)} roughness={1} />
      </mesh>
      {[-0.78, 0.78].map((x) => (
        <mesh key={x} position={[x, 1.45, front + 0.06]} raycast={noRay}>
          <boxGeometry args={[0.14, 2.3, 0.12]} />
          <meshStandardMaterial map={tex('boards', 0.2, 1)} roughness={1} />
        </mesh>
      ))}
      <mesh position={[0, 0.12, front + 0.35]} raycast={noRay}>
        <boxGeometry args={[2.2, 0.24, 0.7]} />
        <meshStandardMaterial map={tex('stone', 1.5, 0.3)} roughness={1} />
      </mesh>
      {/* door, hinged on its left edge */}
      <group ref={door} position={[-0.7, 0.3, pos.z - p.z + 0.04]}>
        <mesh position={[0.7, 1.1, 0]} raycast={noRay}>
          <boxGeometry args={[1.4, 2.2, 0.1]} />
          <meshStandardMaterial map={tex('boards', 0.8, 1)} color="#8a7a66" roughness={1} />
        </mesh>
        <mesh position={[1.22, 1.05, 0.08]} raycast={noRay}>
          <boxGeometry args={[0.1, 0.16, 0.05]} />
          <meshStandardMaterial color="#5a4a3a" metalness={0.6} roughness={0.4} />
        </mesh>
      </group>
      {/* boards leaning against the wall */}
      {[2.2, 2.45, 3.6].map((x, i) => (
        <mesh key={x} position={[x, 1.1, front + 0.35]} rotation={[-0.3, 0, (i - 1) * 0.12]} raycast={noRay}>
          <boxGeometry args={[0.2, 2.3, 0.05]} />
          <meshStandardMaterial map={tex('boards', 0.25, 1)} roughness={1} />
        </mesh>
      ))}
    </group>
  )
}

// --------------------------------------------------------- outdoor dressing

/** A bare tree made of cylinders. y0 is the ground height at its foot. */
export function deadTree(out: THREE.Matrix4[], x: number, z: number, s: number, r: () => number, y0 = 0) {
  const h = (5 + r() * 3) * s
  const tx = x + (r() - 0.5) * 0.6
  const tz = z + (r() - 0.5) * 0.6
  out.push(seg(x, y0, z, tx, y0 + h, tz, 0.2 * s))
  const branch = (sx: number, sy: number, sz: number, dx: number, dy: number, dz: number, len: number, rad: number, depth: number) => {
    const ex = sx + dx * len
    const ey = sy + dy * len
    const ez = sz + dz * len
    out.push(seg(sx, sy, sz, ex, ey, ez, rad))
    if (depth === 0) return
    for (let i = 0; i < 2; i++) {
      const a = r() * Math.PI * 2
      const v = new THREE.Vector3(dx + Math.cos(a) * 0.8, dy + 0.25, dz + Math.sin(a) * 0.8).normalize()
      branch(ex, ey, ez, v.x, v.y, v.z, len * 0.62, rad * 0.55, depth - 1)
    }
  }
  const nb = 3 + Math.floor(r() * 3)
  for (let i = 0; i < nb; i++) {
    const t = 0.4 + r() * 0.5
    const a = r() * Math.PI * 2
    const v = new THREE.Vector3(Math.cos(a), 0.45 + r() * 0.7, Math.sin(a)).normalize()
    branch(x + (tx - x) * t, y0 + h * t, z + (tz - z) * t, v.x, v.y, v.z, (1.3 + r() * 1.5) * s, 0.09 * s, 2)
  }
}

function useDressing() {
  return useMemo(() => {
    const r = rng(42)
    const props = WORLD.village.props
    const solids = props.filter((p) => p.solid)
    const insideSolid = (x: number, z: number, m: number) =>
      solids.some((p) => Math.abs(x - p.x) < p.w / 2 + m && Math.abs(z - p.z) < p.d / 2 + m)

    // dead trees: the solid ones in the village plus a ring outside it
    const branches: THREE.Matrix4[] = []
    for (const p of props.filter((q) => q.id.startsWith('deadtree_'))) deadTree(branches, p.x, p.z, 1, r)
    for (let z = -40; z <= 34; z += 5.5) {
      for (const side of [-1, 1]) deadTree(branches, side * (17 + r() * 5), z + r() * 3, 0.9 + r() * 0.5, r)
    }
    for (let x = -14; x <= 14; x += 6) deadTree(branches, x + r() * 3, -36 - r() * 4, 1 + r() * 0.4, r)

    // far conifers, just silhouettes in the fog
    const pines: THREE.Matrix4[] = []
    for (let z = -60; z <= 40; z += 4) {
      for (const side of [-1, 1]) {
        const s = 1 + r() * 0.8
        pines.push(at(side * (27 + r() * 10), 3.5 * s, z + r() * 3, s, s, s))
      }
    }
    for (let x = -26; x <= 26; x += 4.5) {
      const s = 1.1 + r() * 0.8
      pines.push(at(x + r() * 2, 3.5 * s, -46 - r() * 8, s, s, s))
    }

    // loose planks laid across the muddy road
    const planks: THREE.Matrix4[] = []
    for (let z = 27; z > -23; z -= 0.55) {
      if (r() < 0.35) continue
      planks.push(at((r() - 0.5) * 1.6, 0.03, z, 0.24, 0.05, 1.3 + r() * 0.8, Math.PI / 2 + (r() - 0.5) * 0.5))
    }

    // dry grass tufts, away from the road and buildings
    const grass: THREE.Matrix4[] = []
    let tries = 0
    while (grass.length < 900 && tries++ < 6000) {
      const x = -15 + r() * 30
      const z = -23 + r() * 51
      if (Math.abs(x) < 2.6 || insideSolid(x, z, 0.3)) continue
      const s = 0.5 + r() * 0.9
      grass.push(at(x, 0.25 * s, z, s * (0.7 + r() * 0.6), s, s, r() * 3, (r() - 0.5) * 0.4, (r() - 0.5) * 0.4))
    }

    // puddles on the road
    const puddles: [number, number, number][] = []
    for (let i = 0; i < 14; i++) puddles.push([(r() - 0.5) * 3, 25 - i * 3.6 - r() * 2, 0.4 + r() * 0.7])

    // broken fences from fence_* props
    const rails: THREE.Matrix4[] = []
    const posts: THREE.Matrix4[] = []
    for (const p of props.filter((q) => q.id.startsWith('fence_'))) {
      const n = Math.round(p.w / 1.2)
      for (let i = 0; i <= n; i++) {
        const x = p.x - p.w / 2 + (i * p.w) / n
        posts.push(at(x, 0.55, p.z, 0.12, 1.1 + r() * 0.2, 0.12, 0, (r() - 0.5) * 0.15, (r() - 0.5) * 0.2))
      }
      for (const y of [0.45, 0.85]) {
        let x = p.x - p.w / 2
        while (x < p.x + p.w / 2 - 0.3) {
          const len = Math.min(1.2 + r(), p.x + p.w / 2 - x)
          if (r() > 0.18) rails.push(at(x + len / 2, y + (r() - 0.5) * 0.1, p.z, len, 0.09, 0.04, 0, 0, (r() - 0.5) * 0.25))
          x += len
        }
      }
    }

    // lamp posts: pole, arm and hanging lantern
    const lamps = props.filter((q) => q.id.startsWith('post_'))
    for (const p of lamps) {
      posts.push(at(p.x, 1.6, p.z, 0.18, 3.2, 0.18))
      const dir = p.x < 0 ? 1 : -1
      rails.push(at(p.x + dir * 0.4, 3.0, p.z, 0.9, 0.1, 0.1))
    }

    return { branches, pines, planks, grass, puddles, rails, posts, lamps }
  }, [])
}

function Cart({ p }: { p: Prop }) {
  return (
    <group position={[p.x, 0, p.z]} rotation={[0, 0.15, 0.05]}>
      <mesh position={[0, 0.75, 0]} raycast={noRay}>
        <boxGeometry args={[1.3, 0.12, 2.4]} />
        <meshStandardMaterial map={tex('boards', 1, 1)} roughness={1} />
      </mesh>
      {[-0.62, 0.62].map((x) => (
        <mesh key={x} position={[x, 1.0, 0]} raycast={noRay}>
          <boxGeometry args={[0.06, 0.45, 2.4]} />
          <meshStandardMaterial map={tex('boards', 1, 0.3)} roughness={1} />
        </mesh>
      ))}
      {[-0.72, 0.72].map((x) => (
        <group key={x} position={[x, 0.55, 0.5]} rotation={[0, Math.PI / 2, x > 0 ? 0.3 : 0]}>
          <mesh raycast={noRay}>
            <torusGeometry args={[0.5, 0.05, 6, 18]} />
            <meshStandardMaterial color="#3a2e22" roughness={1} />
          </mesh>
          {[0, 1, 2, 3].map((k) => (
            <mesh key={k} rotation={[0, 0, (k * Math.PI) / 4]} raycast={noRay}>
              <boxGeometry args={[0.04, 1.0, 0.04]} />
              <meshStandardMaterial color="#3a2e22" roughness={1} />
            </mesh>
          ))}
        </group>
      ))}
      {/* handles resting on the ground */}
      {[-0.4, 0.4].map((x) => (
        <mesh key={x} position={[x, 0.4, -1.75]} rotation={[0.45, 0, 0]} raycast={noRay}>
          <boxGeometry args={[0.07, 0.07, 1.4]} />
          <meshStandardMaterial color="#4a3a2a" roughness={1} />
        </mesh>
      ))}
    </group>
  )
}

function Well({ p }: { p: Prop }) {
  return (
    <group position={[p.x, 0, p.z]}>
      <mesh position={[0, p.h / 2, 0]} raycast={noRay}>
        <cylinderGeometry args={[0.85, 0.95, p.h, 16, 1, true]} />
        <meshStandardMaterial map={tex('stone', 3, 0.6)} roughness={1} side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[0, p.h - 0.05, 0]} rotation={[-Math.PI / 2, 0, 0]} raycast={noRay}>
        <circleGeometry args={[0.82, 16]} />
        <meshBasicMaterial color="#020303" />
      </mesh>
      {[-0.8, 0.8].map((x) => (
        <mesh key={x} position={[x, 1.5, 0]} raycast={noRay}>
          <boxGeometry args={[0.12, 1.4, 0.12]} />
          <meshStandardMaterial map={tex('boards', 0.2, 1)} roughness={1} />
        </mesh>
      ))}
      <mesh position={[0, 2.2, 0]} rotation={[0, 0, Math.PI / 2]} raycast={noRay}>
        <cylinderGeometry args={[0.06, 0.06, 1.8, 8]} />
        <meshStandardMaterial color="#3a2e22" roughness={1} />
      </mesh>
      <mesh position={[0, 2.55, 0]} rotation={[0, 0, 0]} raycast={noRay}>
        <coneGeometry args={[1.3, 0.7, 4]} />
        <meshStandardMaterial map={tex('shingles', 1, 0.5)} roughness={1} />
      </mesh>
    </group>
  )
}

function Key() {
  const flags = useGame((s) => s.flags)
  const k = INTERACT_POS.key_spot
  return (
    <>
      <mesh position={[k.x, 0.25, k.z]} raycast={noRay}>
        <cylinderGeometry args={[0.32, 0.38, 0.5, 10]} />
        <meshStandardMaterial map={tex('boards', 0.5, 0.4)} color="#8a7a66" roughness={1} />
      </mesh>
      {!flags.has_key && (
        <group position={[k.x, k.y + 0.04, k.z]} rotation={[0, 0.6, 0]}>
          <mesh rotation={[Math.PI / 2, 0, 0]} raycast={noRay}>
            <torusGeometry args={[0.07, 0.02, 8, 16]} />
            <GlowMat color="#c8a060" glow="#ffbb55" strength={1.6} />
          </mesh>
          <mesh position={[0.17, 0, 0]} raycast={noRay}>
            <boxGeometry args={[0.2, 0.025, 0.03]} />
            <GlowMat color="#c8a060" glow="#ffbb55" strength={1.6} />
          </mesh>
          <mesh position={[0.24, 0, 0.035]} raycast={noRay}>
            <boxGeometry args={[0.03, 0.025, 0.05]} />
            <GlowMat color="#c8a060" glow="#ffbb55" strength={1.6} />
          </mesh>
        </group>
      )}
    </>
  )
}

/** The bell on the well (stage 6). Ringing it draws the Lamplighter to the well. */
function WellBell() {
  const p = INTERACT_POS.well_bell
  return (
    <group position={[p.x, 0, p.z - 0.85]}>
      <mesh position={[0, 1.55, 0]} raycast={noRay}>
        <boxGeometry args={[0.06, 0.4, 0.06]} />
        <meshStandardMaterial color="#3a2e22" roughness={1} />
      </mesh>
      <mesh position={[0, 1.3, 0]} raycast={noRay}>
        <cylinderGeometry args={[0.08, 0.16, 0.22, 12, 1, true]} />
        <meshStandardMaterial color="#6a5a40" metalness={0.7} roughness={0.45} side={THREE.DoubleSide} />
      </mesh>
    </group>
  )
}

/**
 * The green door of house C (story.md B12). Bolted through the night; after it (task7_done) it
 * swings open onto the porch and the light of Ines's lamp spills out. In the house's own frame.
 */
function GreenDoor({ front, color }: { front: number; color: string }) {
  const opened = useGame((s) => s.fx.doorsOpen.includes('lit_house_c'))
  // A resumed game after the night finds the door already open, with no swing.
  const [wasOpen] = useState(() => !!useGame.getState().flags.task7_done)
  const open = opened || wasOpen
  const hinge = useRef<THREE.Group>(null!)
  const spill = useRef<THREE.MeshBasicMaterial>(null!)
  const light = useRef<THREE.PointLight>(null!)
  const k = useRef(wasOpen ? 1 : 0)
  useFrame((_, dt) => {
    if (isPaused()) return
    const target = open ? 1 : 0
    // With reduce-motion the door is simply open, with no swing.
    k.current = useGame.getState().reduceMotion ? target : k.current + (target - k.current) * Math.min(1, dt * 1.1)
    hinge.current.rotation.y = -1.35 * k.current
    spill.current.opacity = k.current
    light.current.intensity = 10 * k.current
  })
  return (
    <group>
      {/* the doorway behind the door: warm lamplight */}
      <mesh position={[0, 1.3, front + 0.01]} raycast={noRay}>
        <planeGeometry args={[0.96, 1.96]} />
        <meshBasicMaterial ref={spill} color="#ffc27a" transparent opacity={0} toneMapped={false} />
      </mesh>
      {/* the door, hinged on its left edge, opening out onto the porch */}
      <group ref={hinge} position={[-0.5, 1.3, front + 0.07]}>
        <mesh position={[0.5, 0, 0]} raycast={noRay}>
          <boxGeometry args={[1.0, 2.0, 0.08]} />
          <meshStandardMaterial map={tex('boards', 0.5, 1)} color={color} roughness={1} />
        </mesh>
        <mesh position={[0.85, 0.05, 0.05]} raycast={noRay}>
          <boxGeometry args={[0.22, 0.05, 0.04]} />
          <meshStandardMaterial color="#3a3a36" metalness={0.6} roughness={0.5} />
        </mesh>
      </group>
      {/* always present (intensity 0 while shut) so the number of lights never changes */}
      <pointLight ref={light} position={[0, 1.4, front + 1.0]} color="#ffae5c" intensity={0} distance={7} decay={1.7} />
    </group>
  )
}

/**
 * The two claimed people behind the lit windows (B12 Stage 6): a person in a chair facing a
 * small lamp, breathing, a hand moving slowly toward the lamp every few seconds. Flat dark
 * silhouettes against the warm glass (owner decisions on slice 9). Still under reduce-motion.
 * Shown while that house's lamp burns. Per-frame changes go through refs only.
 */
interface LitSlot {
  group: THREE.Group | null
  body: THREE.Group | null
  hand: THREE.Mesh | null
}
const SIL = '#1c120a'
const HAND_REST = 0.0
const HAND_NEAR = 0.15

function LitSitters() {
  const slots = useRef<LitSlot[]>(LIT_WINDOWS.map(() => ({ group: null, body: null, hand: null })))
  useFrame(({ clock }) => {
    if (isPaused()) return
    const { fx, reduceMotion } = useGame.getState()
    const t = clock.elapsedTime
    for (let i = 0; i < LIT_WINDOWS.length; i++) {
      const s = slots.current[i]
      if (!s.group) continue
      const on = !fx.lightsOut.includes(LIT_WINDOWS[i].house)
      s.group.visible = on
      if (!on) continue
      if (s.body) s.body.scale.y = breathScale(t + i * 1.7, reduceMotion)
      if (s.hand) s.hand.position.x = HAND_REST + (HAND_NEAR - HAND_REST) * handReach(t + i * 2.3, reduceMotion)
    }
  })
  return (
    <>
      {LIT_WINDOWS.map((w, i) => {
        const s = slots.current[i]
        return (
          <group key={w.house} ref={(g) => (s.group = g)} position={[w.x, w.y, w.z]} rotation={[0, w.face * (Math.PI / 2), 0]}>
            {/* a halo that ignores the fog, so the lit window can be seen from across the square */}
            <mesh position={[0, -0.2, 0.03]} raycast={noRay} renderOrder={2}>
              <circleGeometry args={[1.5, 20]} />
              <meshBasicMaterial color="#ff9a45" transparent opacity={0.16} fog={false} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
            </mesh>
            <mesh position={[0, -0.2, 0.031]} raycast={noRay} renderOrder={2}>
              <circleGeometry args={[0.8, 20]} />
              <meshBasicMaterial color="#ffc26e" transparent opacity={0.3} fog={false} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
            </mesh>
            {/* the chair's back */}
            <mesh position={[-0.3, -0.2, 0.02]} raycast={noRay}>
              <planeGeometry args={[0.06, 0.56]} />
              <meshBasicMaterial color={SIL} />
            </mesh>
            {/* seated body and head, in profile, facing the lamp; breathing from the seat */}
            <group ref={(g) => (s.body = g)} position={[0, -0.48, 0]}>
              <mesh position={[-0.13, 0.2, 0.021]} scale={[0.75, 1.15, 0.1]} raycast={noRay}>
                <sphereGeometry args={[0.2, 12, 8]} />
                <meshBasicMaterial color={SIL} />
              </mesh>
              <mesh position={[-0.07, 0.5, 0.021]} scale={[0.95, 1.1, 0.1]} raycast={noRay}>
                <sphereGeometry args={[0.095, 12, 8]} />
                <meshBasicMaterial color={SIL} />
              </mesh>
            </group>
            {/* the hand, reaching toward the lamp every few seconds */}
            <mesh ref={(m) => (s.hand = m)} position={[HAND_REST, -0.24, 0.022]} scale={[1.6, 0.7, 0.1]} raycast={noRay}>
              <sphereGeometry args={[0.04, 8, 6]} />
              <meshBasicMaterial color={SIL} />
            </mesh>
            {/* the small lamp: a dark base and a bright flame against the glow */}
            <mesh position={[0.26, -0.4, 0.021]} raycast={noRay}>
              <planeGeometry args={[0.1, 0.14]} />
              <meshBasicMaterial color={SIL} />
            </mesh>
            <mesh position={[0.26, -0.27, 0.022]} scale={[1, 1.4, 1]} raycast={noRay}>
              <circleGeometry args={[0.04, 12]} />
              <meshBasicMaterial color="#fff2c8" toneMapped={false} />
            </mesh>
          </group>
        )
      })}
    </>
  )
}

/** Stage 6 and 7 sound in the square: the well's hum, and the village growing quieter (B12). */
function VillageSound() {
  const night = useGame((s) => !!s.flags.n_out)
  const awake = useGame((s) => !!s.flags.n_survive)
  const houses = useGame((s) => (s.flags.i_school ? 1 : 0) + (s.flags.i_reeve ? 1 : 0) + (s.flags.i_hallam ? 1 : 0))
  useEffect(() => {
    audio.wellHum(night, awake)
    return () => audio.wellHum(false)
  }, [night, awake])
  useEffect(() => {
    audio.villageQuiet(houses)
  }, [houses])
  return null
}

export function Village() {
  const lightsOut = useGame((s) => s.fx.lightsOut)
  // Stage 6: the village at midnight, after the hero leaves the house (story.md B12).
  const night = useGame((s) => !!s.flags.n_out)
  const props = WORLD.village.props
  const d = useDressing()
  const mud = tex('mud', 22, 22)
  const road = tex('mud', 2.5, 28)

  return (
    <>
      <color attach="background" args={[night ? '#1c2524' : FOG]} />
      <fog attach="fog" args={[night ? '#1c2524' : FOG, 4, night ? 34 : 50]} />
      {/* Changing intensities only: the number of lights stays the same, so no shader recompiles. */}
      <hemisphereLight args={['#a9bcb8', '#3a3024', night ? 0.55 : 1.5]} />
      <ambientLight intensity={night ? 0.08 : 0.25} />
      <directionalLight position={[-12, 20, -18]} color="#b8cad0" intensity={night ? 0.25 : 1.0} />

      {/* ground and the muddy road */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -6]} raycast={noRay}>
        <planeGeometry args={[130, 130]} />
        <meshStandardMaterial map={mud} color="#8a8478" roughness={1} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 2.5]} raycast={noRay}>
        <planeGeometry args={[5, 56]} />
        <meshStandardMaterial map={road} color="#6a5e50" roughness={0.9} />
      </mesh>
      {d.puddles.map(([x, z, s], i) => (
        <mesh key={i} rotation={[-Math.PI / 2, 0, 0]} position={[x, 0.02, z]} scale={[s * 1.6, s, 1]} raycast={noRay}>
          <circleGeometry args={[1, 18]} />
          <meshStandardMaterial color="#2a3436" roughness={0.08} metalness={0.7} />
        </mesh>
      ))}
      <Batch mats={d.planks}>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial map={tex('boards', 0.3, 1)} roughness={1} />
      </Batch>

      {props.map((p) => {
        if (p.id === 'abandoned') return <AbandonedHouse key={p.id} p={p} />
        if (p.id === 'well') return <Well key={p.id} p={p} />
        if (p.id === 'cart') return <Cart key={p.id} p={p} />
        if (p.id.startsWith('house') || p.id.startsWith('lit_') || p.id.startsWith('dark_')) {
          return (
            <House
              key={p.id}
              p={p}
              lit={LIT_HOUSES.includes(p.id) && !lightsOut.includes(p.id)}
              door={p.id === 'lit_house_c' ? '#2f5a3a' : undefined}
              noDoor={p.id === 'lit_house_c'}
            >
              {/* House draws its front wall at p.d / 2 - 1.6 (the porch depth). */}
              {p.id === 'lit_house_c' && <GreenDoor front={p.d / 2 - 1.6} color="#2f5a3a" />}
            </House>
          )
        }
        return null // trees, fences and posts are batched below
      })}

      <Batch mats={d.branches}>
        <cylinderGeometry args={[0.6, 1, 1, 6]} />
        <meshStandardMaterial color="#3a332c" roughness={1} />
      </Batch>
      <Batch mats={d.pines}>
        <coneGeometry args={[1.8, 7, 7]} />
        <meshStandardMaterial color="#1e2a28" roughness={1} />
      </Batch>
      <Batch mats={d.grass}>
        <coneGeometry args={[0.03, 0.6, 3]} />
        <meshStandardMaterial color="#9a7c48" roughness={1} />
      </Batch>
      <Batch mats={d.posts}>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial map={tex('boards', 0.2, 1)} color="#9a8a74" roughness={1} />
      </Batch>
      <Batch mats={d.rails}>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial map={tex('boards', 1, 0.15)} color="#9a8a74" roughness={1} />
      </Batch>
      {d.lamps.map((p) => {
        const dir = p.x < 0 ? 1 : -1
        return (
          <group key={p.id} position={[p.x + dir * 0.8, 2.6, p.z]}>
            <mesh position={[0, 0.25, 0]} raycast={noRay}>
              <cylinderGeometry args={[0.01, 0.01, 0.4, 4]} />
              <meshStandardMaterial color="#222" />
            </mesh>
            <mesh raycast={noRay}>
              <boxGeometry args={[0.2, 0.28, 0.2]} />
              {lightsOut.includes(p.id) ? (
                <meshStandardMaterial color="#0c1112" roughness={0.3} metalness={0.5} />
              ) : (
                <meshStandardMaterial color="#ffd48a" emissive="#ffaa44" emissiveIntensity={2.2} toneMapped={false} />
              )}
            </mesh>
          </group>
        )
      })}

      <WellBell />
      <Sitters />
      <LitSitters />
      <VillageSound />
      <Lamplighter />
      <Key />
      {/* No rain: Hollowdene is "dark and dry" (story.md B11, B12; journey slice 10). */}
      <Shadow />
      <Marker />
    </>
  )
}
