import { useLayoutEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { GAP, INTERACT_POS, SOUND_PLANKS } from '../core/content'
import { DOCUMENTS } from '../core/documents'
import { BRIDGE, HOUSES, LAMPS, baseHeight, groundY, nearestRoad, newNearest, roadside } from '../core/journey'
import { useGame } from '../state/store'
import { DunmereDressing, ForestRoadDressing } from './JourneyDressing'
import { canvasTexture, signTexture } from './signs'
import { tex } from './textures'

/** Ray-casting is not needed for any of these; targeting works on positions (core/targeting). */
const noRay = () => {}

/** Ground point under an interactable (INTERACT_POS keeps the object's height in y). */
function base(id: string, h: number): [number, number, number] {
  const p = INTERACT_POS[id]
  return [p.x, p.y - h, p.z]
}

const WOOD = '#5a4632'
const DARK = '#2a2420'
const PAPER = '#d8c9a8'
const CHALK = '#e6e1d4'

// ---- journey slice 10 (story.md B10 Section 1): the prints and the chalk arrow at home.
/** The step lamp (home_lamp) and the front door of the house (its porch faces east). */
const STEP_JAR = LAMPS.find((l) => l.id === 'home_lamp')!
const HOME = HOUSES.find((h) => h.id === 'home_house')!
const HOME_DOOR = { x: HOME.x + HOME.faceX * (HOME.d / 2 - 1.5), z: HOME.z }
/** B10: the chalk arrow "drawn low on the gatepost beside the jar ≈ (-3.5, -5.5)". */
const CHALK_POST = { x: -3.5, z: -5.5 }

/** Small bare prints: from the jar to the door, then back to the jar a little to one side. Static. */
const HOME_PRINTS: { x: number; y: number; z: number; yaw: number; left: boolean }[] = (() => {
  const out: { x: number; y: number; z: number; yaw: number; left: boolean }[] = []
  const walk = (ax: number, az: number, bx: number, bz: number, side: number) => {
    const dx = bx - ax
    const dz = bz - az
    const len = Math.hypot(dx, dz)
    const ux = dx / len
    const uz = dz / len
    const n = Math.floor(len / 0.5)
    for (let k = 1; k < n; k++) {
      const foot = (k % 2 === 0 ? 0.08 : -0.08) + side
      const x = ax + ux * k * 0.5 - uz * foot
      const z = az + uz * k * 0.5 + ux * foot
      // On the porch the prints lie on its boards (House: porch floor top at 0.24 m).
      const onPorch = HOME.faceX > 0 ? x < HOME.x + HOME.d / 2 : x > HOME.x - HOME.d / 2
      // yaw turns the print's toes (the top of the picture) to the way she walked.
      out.push({ x, y: groundY(x, z) + (onPorch ? 0.25 : 0.02), z, yaw: Math.atan2(-ux, -uz), left: k % 2 !== 0 })
    }
  }
  walk(STEP_JAR.x, STEP_JAR.z, HOME_DOOR.x, HOME_DOOR.z, 0.12)
  walk(HOME_DOOR.x, HOME_DOOR.z, STEP_JAR.x, STEP_JAR.z, 0.12)
  return out
})()

/** One bare right foot, toes up, white on clear. The material tints it; a left foot is this, mirrored. */
function drawFoot(c: CanvasRenderingContext2D, w: number, h: number) {
  c.clearRect(0, 0, w, h)
  // Wet dark mud pressed around the print, so the pale water in it stands out from the ground.
  c.save()
  c.filter = 'blur(3px)'
  c.fillStyle = 'rgba(8, 5, 3, 0.8)'
  c.beginPath()
  c.ellipse(w * 0.5, h * 0.5, w * 0.46, h * 0.47, 0, 0, Math.PI * 2)
  c.fill()
  c.restore()
  c.fillStyle = '#e4edf8'
  // ball and arch, then the heel
  c.beginPath()
  c.ellipse(w * 0.54, h * 0.4, w * 0.3, h * 0.2, -0.08, 0, Math.PI * 2)
  c.fill()
  c.beginPath()
  c.ellipse(w * 0.46, h * 0.64, w * 0.15, h * 0.14, 0.05, 0, Math.PI * 2)
  c.fill()
  c.beginPath()
  c.ellipse(w * 0.45, h * 0.84, w * 0.2, h * 0.13, 0, 0, Math.PI * 2)
  c.fill()
  // five toes, the big one on the inside (left of the picture)
  const toes: [number, number, number][] = [
    [0.28, 0.12, 0.1],
    [0.43, 0.075, 0.07],
    [0.56, 0.07, 0.065],
    [0.69, 0.095, 0.06],
    [0.79, 0.135, 0.05],
  ]
  for (const [x, y, r] of toes) {
    c.beginPath()
    c.arc(w * x, h * y, w * r, 0, Math.PI * 2)
    c.fill()
  }
}

/** Foot size in metres: a small child's, drawn a little large so it reads from the road. */
const PRINT_W = 0.2
const PRINT_L = 0.4

/**
 * B10 Section 1: the wet bare prints, from the step lamp to the door and back. One instanced mesh,
 * so they cost one draw call. Wet earth holds the lamp's light, so they are lighter than the mud.
 */
function HomePrints() {
  const ref = useRef<THREE.InstancedMesh>(null)
  const mat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        map: canvasTexture('home_foot', 64, 128, drawFoot),
        color: '#ffffff',
        emissive: '#232d40',
        roughness: 0.1,
        metalness: 0.15,
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
        polygonOffset: true,
        polygonOffsetFactor: -2,
      }),
    [],
  )
  useLayoutEffect(() => {
    const m = ref.current
    if (!m) return
    const q = new THREE.Quaternion()
    const e = new THREE.Euler()
    const at = new THREE.Vector3()
    const size = new THREE.Vector3()
    const mx = new THREE.Matrix4()
    HOME_PRINTS.forEach((p, i) => {
      e.set(-Math.PI / 2, 0, p.yaw)
      q.setFromEuler(e)
      at.set(p.x, p.y, p.z)
      size.set(p.left ? -PRINT_W : PRINT_W, PRINT_L, 1)
      m.setMatrixAt(i, mx.compose(at, q, size))
    })
    m.instanceMatrix.needsUpdate = true
    m.computeBoundingSphere()
  }, [])
  return <instancedMesh ref={ref} args={[undefined, mat, HOME_PRINTS.length]} raycast={noRay}>
    <planeGeometry args={[1, 1]} />
  </instancedMesh>
}

/** The ash line spans the final street at z -1020 (j7_ash marks it on the road's east half). */
const ASH = (() => {
  const p = roadside('final_street', -1020, 1, -3.8)
  return { x: p.x, y: groundY(p.x, p.z) + 0.075, z: p.z } // above the road ribbon (groundY + 0.06, Journey.tsx)
})()

/**
 * The ash line as a ragged, grainy band of grey ash, thinning at the ends and scuffed
 * away in the middle where the footprints cross it (B10 Section 7).
 */
function drawAsh(c: CanvasRenderingContext2D, w: number, h: number, r: () => number) {
  c.clearRect(0, 0, w, h)
  const mid = h / 2
  const gap = w * 0.055 // half-width of the scuffed break
  for (let i = 0; i < 9000; i++) {
    const x = w * (0.015 + r() * 0.97)
    const d = Math.abs(x - w / 2)
    // fewer grains toward the ends and almost none in the break
    const keep = Math.min(1, (w / 2 - d) / (w * 0.06)) * (d < gap ? 0.08 + (d / gap) * 0.5 : 1)
    if (r() > keep) continue
    const spread = h * (0.16 + r() * 0.2)
    const y = mid + (r() + r() + r() - 1.5) * spread
    const g = 118 + Math.floor(r() * 40)
    c.fillStyle = `rgba(${g},${g - 4},${g - 10},${0.35 + r() * 0.5})`
    const s = 1 + r() * 3
    c.fillRect(x, y, s, s)
  }
  // smears where the prints dragged ash across the break
  for (let i = 0; i < 260; i++) {
    const x = w / 2 + (r() - 0.5) * gap * 2.4
    const y = mid + (r() - 0.5) * h * 0.9
    c.fillStyle = `rgba(130,126,118,${0.12 + r() * 0.2})`
    c.fillRect(x, y, 1 + r() * 2, 1 + r() * 2)
  }
}

// ---- dressing pass: the journey's boards, the toll hut, the shelter, the old man (story.md B10, B15)

/** Turn (about y) that points an object's local +z at the nearest road, so its face can be read from it. */
function faceRoad(id: string): number {
  const p = INTERACT_POS[id]
  const n = nearestRoad(p.x, p.z, newNearest())
  return Math.atan2(n.x - p.x, n.z - p.z)
}

/** Greedy wrap into lines of at most `max` characters (narrow boards). Words are never split. */
function wrap(lines: readonly string[], max: number): string[] {
  const out: string[] = []
  for (const l of lines) {
    let cur = ''
    for (const w of l.split(' ')) {
      if (cur && cur.length + 1 + w.length > max) {
        out.push(cur)
        cur = w
      } else cur = cur ? `${cur} ${w}` : w
    }
    if (cur) out.push(cur)
  }
  return out
}

/** Lines of a document that are words on the object, not notes about it (B15 puts those in brackets). */
const written = (id: string) => DOCUMENTS[id].lines.filter((l) => !l.startsWith('('))

/** B15: the signpost's arm, and Tam's chalk below it. */
const POST_ARM = DOCUMENTS.signpost.lines[0] // HOLLOWDENE 2 MI
const POST_CHALK = wrap(DOCUMENTS.signpost.lines.filter((l) => l === l.toUpperCase() && l !== POST_ARM && !l.startsWith('(')), 9)
/** B10: the last three names in the shelter are not crossed out: O. HALLAM, I. HALLAM and a small T. */
const SHELTER_NAMES = [...DOCUMENTS.shelter.lines.filter((l) => /^[OI]\. HALLAM$/.test(l)), 'T.']

const LIT_JAR = <meshStandardMaterial color="#ffcf8a" emissive="#ff9a40" emissiveIntensity={1.5} toneMapped={false} />

/** Section 2: the Tallow Green notice board (j2_board): two posts, a little roof, the printed notice. */
function NoticeBoard() {
  const notice = useMemo(() => signTexture('board', written('board'), 512, 400, 'notice'), [])
  const boards = tex('boards', 1, 0.7)
  return (
    <group position={base('j2_board', 1.2)} rotation={[0, faceRoad('j2_board'), 0]}>
      {[-0.82, 0.82].map((x) => (
        <mesh key={x} position={[x, 1.05, -0.04]}>
          <boxGeometry args={[0.12, 2.1, 0.12]} />
          <meshStandardMaterial map={boards} color={WOOD} roughness={1} />
        </mesh>
      ))}
      {/* the backing board and its frame */}
      <mesh position={[0, 1.45, -0.04]}>
        <boxGeometry args={[1.56, 1.1, 0.06]} />
        <meshStandardMaterial map={boards} color="#6a5642" roughness={1} />
      </mesh>
      {[0.57, -0.57].map((y) => (
        <mesh key={y} position={[0, 1.45 + y, 0]}>
          <boxGeometry args={[1.64, 0.06, 0.05]} />
          <meshStandardMaterial color={DARK} roughness={1} />
        </mesh>
      ))}
      {/* a small pitched roof keeps the rain off the notice */}
      {[1, -1].map((s) => (
        <mesh key={s} position={[0, 2.12, s * 0.12 - 0.04]} rotation={[s * 0.55, 0, 0]}>
          <boxGeometry args={[1.84, 0.04, 0.34]} />
          <meshStandardMaterial map={tex('shingles', 2, 0.4)} color="#4a4440" roughness={1} />
        </mesh>
      ))}
      {/* the notice itself (B15), and older scraps torn down to the tacks */}
      <mesh position={[0.02, 1.47, -0.005]}>
        <planeGeometry args={[0.92, 0.72]} />
        <meshStandardMaterial map={notice} roughness={1} />
      </mesh>
      {[[-0.6, 1.72, 0.2], [0.62, 1.2, -0.15], [-0.58, 1.12, 0.1]].map(([x, y, r]) => (
        <mesh key={x + y} position={[x, y, -0.008]} rotation={[0, 0, r]}>
          <planeGeometry args={[0.18, 0.14]} />
          <meshStandardMaterial color="#b8a882" roughness={1} />
        </mesh>
      ))}
    </group>
  )
}

/** Section 2: the old man at the gate of the last house (j2_man): stooped, coat, cap, a stick. */
function OldMan() {
  const coat = '#2e2a26'
  return (
    <group position={base('j2_man', 1.0)} rotation={[0, faceRoad('j2_man'), 0]}>
      {/* the low garden gate beside him, on its two posts */}
      {[-0.75, -1.85].map((x) => (
        <mesh key={x} position={[x, 0.55, -0.2]}>
          <boxGeometry args={[0.1, 1.1, 0.1]} />
          <meshStandardMaterial color={WOOD} roughness={1} />
        </mesh>
      ))}
      <group position={[-1.3, 0, -0.2]}>
        {[0.3, 0.75].map((y) => (
          <mesh key={y} position={[0, y, 0]}>
            <boxGeometry args={[1.0, 0.07, 0.04]} />
            <meshStandardMaterial color="#5e4a36" roughness={1} />
          </mesh>
        ))}
        {[-0.4, -0.13, 0.13, 0.4].map((x) => (
          <mesh key={x} position={[x, 0.5, 0.02]}>
            <boxGeometry args={[0.06, 0.8, 0.03]} />
            <meshStandardMaterial color="#5e4a36" roughness={1} />
          </mesh>
        ))}
      </group>
      {/* legs and boots */}
      {[-0.09, 0.09].map((x) => (
        <mesh key={x} position={[x, 0.3, 0]}>
          <cylinderGeometry args={[0.065, 0.07, 0.6, 8]} />
          <meshStandardMaterial color="#26221e" roughness={1} />
        </mesh>
      ))}
      {/* a long coat, stooped forward */}
      <group position={[0, 0.55, 0]} rotation={[0.16, 0, 0]}>
        <mesh position={[0, 0.42, 0]}>
          <cylinderGeometry args={[0.2, 0.27, 0.95, 10]} />
          <meshStandardMaterial color={coat} roughness={1} />
        </mesh>
        <mesh position={[0, 0.9, 0.02]} scale={[1.25, 0.6, 1]}>
          <sphereGeometry args={[0.2, 10, 8]} />
          <meshStandardMaterial color={coat} roughness={1} />
        </mesh>
        {/* arms: the right one on the stick */}
        <mesh position={[-0.24, 0.55, 0.06]} rotation={[0.25, 0, 0.12]}>
          <capsuleGeometry args={[0.06, 0.5, 4, 8]} />
          <meshStandardMaterial color={coat} roughness={1} />
        </mesh>
        <mesh position={[0.24, 0.58, 0.16]} rotation={[0.7, 0, -0.1]}>
          <capsuleGeometry args={[0.06, 0.46, 4, 8]} />
          <meshStandardMaterial color={coat} roughness={1} />
        </mesh>
        <mesh position={[0.26, 0.34, 0.33]}>
          <sphereGeometry args={[0.055, 8, 6]} />
          <meshStandardMaterial color="#8a7464" roughness={1} />
        </mesh>
        {/* head, sunk forward, under a flat cap */}
        <mesh position={[0, 1.08, 0.12]}>
          <sphereGeometry args={[0.13, 12, 10]} />
          <meshStandardMaterial color="#8a7464" roughness={1} />
        </mesh>
        <mesh position={[0, 1.18, 0.14]} rotation={[0.15, 0, 0]}>
          <cylinderGeometry args={[0.15, 0.15, 0.06, 12]} />
          <meshStandardMaterial color="#3a342c" roughness={1} />
        </mesh>
        <mesh position={[0, 1.15, 0.3]} rotation={[0.25, 0, 0]}>
          <boxGeometry args={[0.2, 0.02, 0.1]} />
          <meshStandardMaterial color="#3a342c" roughness={1} />
        </mesh>
      </group>
      {/* the walking stick */}
      <mesh position={[0.3, 0.44, 0.42]} rotation={[0.1, 0, 0]}>
        <cylinderGeometry args={[0.018, 0.018, 0.9, 6]} />
        <meshStandardMaterial color="#3a2a1c" roughness={1} />
      </mesh>
    </group>
  )
}

/** Section 2: the wind chime outside the chandler's (j2_chime): a bracket, a disc and its rods. */
function WindChime() {
  return (
    <group position={base('j2_chime', 1.6)} rotation={[0, faceRoad('j2_chime'), 0]}>
      <mesh position={[0, 1.05, 0]}>
        <boxGeometry args={[0.1, 2.1, 0.1]} />
        <meshStandardMaterial color={DARK} roughness={1} />
      </mesh>
      <mesh position={[0, 2.0, 0.22]}>
        <boxGeometry args={[0.06, 0.06, 0.5]} />
        <meshStandardMaterial color={DARK} roughness={1} />
      </mesh>
      <mesh position={[0, 1.9, 0.42]}>
        <cylinderGeometry args={[0.12, 0.12, 0.03, 12]} />
        <meshStandardMaterial color="#5a4632" roughness={1} />
      </mesh>
      {[0, 1, 2, 3, 4, 5].map((i) => {
        // Six rods for six notes (B14), shortest to longest.
        const a = (i / 6) * Math.PI * 2
        const len = 0.28 + i * 0.05
        return (
          <mesh key={i} position={[Math.cos(a) * 0.09, 1.88 - len / 2, 0.42 + Math.sin(a) * 0.09]}>
            <cylinderGeometry args={[0.011, 0.011, len, 6]} />
            <meshStandardMaterial color="#9a9488" metalness={0.6} roughness={0.4} />
          </mesh>
        )
      })}
      <mesh position={[0, 1.62, 0.42]}>
        <cylinderGeometry args={[0.04, 0.04, 0.015, 10]} />
        <meshStandardMaterial color="#5a4632" roughness={1} />
      </mesh>
    </group>
  )
}

/** Section 2: "Every sill has a lamp jar." Lit by dusk on the Eve, so they burn even behind drawn curtains. */
const V1_HOUSES = HOUSES.filter((h) => h.id.startsWith('v1_'))
function SillJars() {
  return (
    <group>
      {V1_HOUSES.map((h) => (
        <group key={h.id} position={[h.x, groundY(h.x, h.z), h.z]} rotation={[0, h.faceX > 0 ? Math.PI / 2 : -Math.PI / 2, 0]}>
          {[-1, 1].map((sx) => (
            <group key={sx} position={[sx * (h.w / 2) * 0.55, 0, h.d / 2 - 1.6 + 0.16]}>
              <mesh position={[0, 1.14, 0]}>
                <boxGeometry args={[1.05, 0.05, 0.2]} />
                <meshStandardMaterial color="#3a2e24" roughness={1} />
              </mesh>
              <mesh position={[0.28, 1.24, 0]}>
                <cylinderGeometry args={[0.06, 0.06, 0.15, 10]} />
                {LIT_JAR}
              </mesh>
            </group>
          ))}
        </group>
      ))}
    </group>
  )
}

/**
 * Section 5: the toll hut on the south side of the river road (B10). It holds the six planks and
 * the ledger, and its lantern is lit on the Eve by the old toll-keeper's custom (B10, B3a).
 * Open on the road side so the planks can be reached. Built around the interactables' positions.
 */
function TollHut() {
  const h = useMemo(() => {
    const ids = ['j5_plank_1', 'j5_plank_2', 'j5_plank_3', 'j5_plank_4', 'j5_plank_5', 'j5_plank_6', 'j5_ledger']
    const ps = ids.map((id) => INTERACT_POS[id])
    const x0 = Math.min(...ps.map((p) => p.x)) - 0.8
    const x1 = Math.max(...ps.map((p) => p.x)) + 0.7
    const front = Math.max(...ps.map((p) => p.z)) + 0.3
    const back = Math.min(...ps.map((p) => p.z)) - 2.2
    const cx = (x0 + x1) / 2
    const cz = (front + back) / 2
    return { cx, cz, w: x1 - x0, d: front - back, y: groundY(cx, cz) }
  }, [])
  const walls = tex('boards', 4, 1)
  const H = 2.4
  return (
    <group position={[h.cx, h.y, h.cz]}>
      {/* back and end walls, sunk a little into the bank */}
      <mesh position={[0, H / 2 - 0.3, -h.d / 2]}>
        <boxGeometry args={[h.w, H + 0.6, 0.12]} />
        <meshStandardMaterial map={walls} color="#6a5a48" roughness={1} />
      </mesh>
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * (h.w / 2), H / 2 - 0.3, 0]}>
          <boxGeometry args={[0.12, H + 0.6, h.d]} />
          <meshStandardMaterial map={tex('boards', 1.5, 1)} color="#6a5a48" roughness={1} />
        </mesh>
      ))}
      {/* front posts and lintel; the road side stands open */}
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * (h.w / 2 - 0.06), H / 2, h.d / 2 - 0.06]}>
          <boxGeometry args={[0.16, H, 0.16]} />
          <meshStandardMaterial color={WOOD} roughness={1} />
        </mesh>
      ))}
      <mesh position={[0, H + 0.1, h.d / 2 - 0.06]}>
        <boxGeometry args={[h.w + 0.1, 0.2, 0.16]} />
        <meshStandardMaterial color={WOOD} roughness={1} />
      </mesh>
      {/* a single-pitch roof, falling to the back */}
      <mesh position={[0, H + 0.12, 0]} rotation={[-0.12, 0, 0]}>
        <boxGeometry args={[h.w + 0.5, 0.08, h.d + 0.6]} />
        <meshStandardMaterial map={tex('shingles', 4, 1)} color="#4a4440" roughness={1} />
      </mesh>
      {/* the hut's lantern on a bracket at the ledger end, lit for the Eve */}
      <group position={[h.w / 2 - 0.5, H - 0.1, h.d / 2 + 0.05]}>
        <mesh position={[0, 0.06, -0.1]}>
          <boxGeometry args={[0.04, 0.04, 0.3]} />
          <meshStandardMaterial color={DARK} />
        </mesh>
        <mesh position={[0, -0.12, 0]}>
          <boxGeometry args={[0.16, 0.22, 0.16]} />
          {LIT_JAR}
        </mesh>
        <mesh position={[0, 0.02, 0]}>
          <coneGeometry args={[0.13, 0.08, 4]} />
          <meshStandardMaterial color={DARK} metalness={0.4} />
        </mesh>
      </group>
    </group>
  )
}

/** A rope as one thin cylinder from a to b (in the bridge's frame). */
function RopeSeg({ a, b }: { a: [number, number, number]; b: [number, number, number] }) {
  const t = useMemo(() => {
    const va = new THREE.Vector3(...a)
    const vb = new THREE.Vector3(...b)
    const dir = vb.clone().sub(va)
    const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize())
    return { mid: va.add(vb).multiplyScalar(0.5), q, len: dir.length() }
  }, [a, b])
  return (
    <mesh position={t.mid} quaternion={t.q}>
      <cylinderGeometry args={[0.022, 0.022, t.len, 6]} />
      <meshStandardMaterial color="#7a6a4e" roughness={1} />
    </mesh>
  )
}

/** Section 5: "A rope barrier hangs half-cut" at the bridge's west end (B10). */
const ROPE_N: [number, number, number][] = [[0, 1.0, 1.8], [0.05, 0.55, 1.25], [0.12, 0.03, 0.55], [0.35, 0.03, 0.1]]
const ROPE_S: [number, number, number][] = [[0, 1.0, -1.8], [0.02, 0.62, -1.62]]
function BridgeRope() {
  const x = BRIDGE.x0 + 0.9
  return (
    <group position={[x, baseHeight((BRIDGE.x0 + BRIDGE.x1) / 2, BRIDGE.z), BRIDGE.z]}>
      {[ROPE_N, ROPE_S].map((pts) => pts.slice(1).map((p, i) => <RopeSeg key={`${pts[0][2]}_${i}`} a={pts[i]} b={p} />))}
    </group>
  )
}

/** Section 6: the old signpost (j6_post): one painted arm, a sawn-off stub, Tam's chalk below. */
function Signpost() {
  const arm = useMemo(() => signTexture('signpost_arm', [POST_ARM], 512, 112, 'painted'), [])
  const chalk = useMemo(() => signTexture('signpost_chalk', POST_CHALK, 160, 512, 'chalk'), [])
  return (
    <group position={base('j6_post', 1.4)} rotation={[0, faceRoad('j6_post'), 0]}>
      <mesh position={[0, 1.2, 0]}>
        <boxGeometry args={[0.24, 2.4, 0.2]} />
        <meshStandardMaterial map={tex('boards', 0.3, 1)} color="#5a4632" roughness={1} />
      </mesh>
      {/* the arm, lettered on both faces */}
      <group position={[0.6, 2.02, 0]}>
        <mesh>
          <boxGeometry args={[1.0, 0.22, 0.05]} />
          <meshStandardMaterial color="#6e5c44" roughness={1} />
        </mesh>
        {[1, -1].map((s) => (
          <mesh key={s} position={[0, 0, s * 0.027]} rotation={[0, s > 0 ? 0 : Math.PI, 0]}>
            <planeGeometry args={[0.98, 0.21]} />
            <meshStandardMaterial map={arm} roughness={1} />
          </mesh>
        ))}
      </group>
      {/* the second arm, sawn off recently: a stub with a pale cut face */}
      <mesh position={[-0.2, 1.78, 0]}>
        <boxGeometry args={[0.18, 0.2, 0.05]} />
        <meshStandardMaterial color="#6e5c44" roughness={1} />
      </mesh>
      <mesh position={[-0.291, 1.78, 0]} rotation={[0, -Math.PI / 2, 0]}>
        <planeGeometry args={[0.05, 0.2]} />
        <meshStandardMaterial color="#c8b08a" roughness={1} />
      </mesh>
      {/* WALK WHEN THE BELL IS STILL. HUSH WHEN IT RINGS. in white chalk, low on the post */}
      <mesh position={[0, 0.95, 0.101]}>
        <planeGeometry args={[0.23, 0.74]} />
        <meshBasicMaterial map={chalk} transparent depthWrite={false} toneMapped={false} />
      </mesh>
    </group>
  )
}

/** Section 6: the pilgrims' shelter (j6_rest): roofed bench, carved names, a dead brazier. */
function Shelter() {
  const carved = useMemo(() => signTexture('shelter_names', SHELTER_NAMES, 512, 184, 'carved'), [])
  const wood = tex('boards', 1, 0.4)
  return (
    <group position={base('j6_rest', 0.6)} rotation={[0, faceRoad('j6_rest'), 0]}>
      <mesh position={[0, 0.45, 0]}>
        <boxGeometry args={[1.4, 0.1, 0.45]} />
        <meshStandardMaterial map={wood} color={WOOD} roughness={1} />
      </mesh>
      {[-0.6, 0.6].map((x) => (
        <mesh key={x} position={[x, 0.2, 0]}>
          <boxGeometry args={[0.08, 0.4, 0.4]} />
          <meshStandardMaterial color={DARK} roughness={1} />
        </mesh>
      ))}
      {/* the backrest, cut all over with names */}
      <mesh position={[0, 0.82, -0.2]}>
        <boxGeometry args={[1.4, 0.5, 0.05]} />
        <meshStandardMaterial map={wood} color="#7a6650" roughness={1} />
      </mesh>
      <mesh position={[0, 0.82, -0.174]}>
        <planeGeometry args={[1.38, 0.48]} />
        <meshStandardMaterial map={carved} transparent depthWrite={false} roughness={1} />
      </mesh>
      <mesh position={[0, 2.1, 0]}>
        <boxGeometry args={[1.9, 0.08, 1.2]} />
        <meshStandardMaterial map={tex('shingles', 2, 1)} color={DARK} roughness={1} />
      </mesh>
      {[-0.85, 0.85].map((x) =>
        [-0.4, 0.45].map((z) => (
          <mesh key={`${x}${z}`} position={[x, 1.05, z]}>
            <boxGeometry args={[0.1, 2.1, 0.1]} />
            <meshStandardMaterial color={WOOD} roughness={1} />
          </mesh>
        )),
      )}
      {/* the dead brazier: an iron bowl of cold ash on three legs */}
      <group position={[1.35, 0, 0.35]}>
        {[0, 1, 2].map((i) => {
          const a = (i / 3) * Math.PI * 2
          return (
            <mesh key={i} position={[Math.cos(a) * 0.16, 0.25, Math.sin(a) * 0.16]} rotation={[Math.sin(a) * 0.2, 0, -Math.cos(a) * 0.2]}>
              <cylinderGeometry args={[0.015, 0.015, 0.5, 5]} />
              <meshStandardMaterial color="#1c1c1c" metalness={0.5} roughness={0.7} />
            </mesh>
          )
        })}
        <mesh position={[0, 0.56, 0]}>
          <cylinderGeometry args={[0.26, 0.14, 0.16, 12, 1, true]} />
          <meshStandardMaterial color="#222020" metalness={0.5} roughness={0.7} side={THREE.DoubleSide} />
        </mesh>
        <mesh position={[0, 0.58, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.2, 12]} />
          <meshStandardMaterial color="#4a4642" roughness={1} />
        </mesh>
      </group>
    </group>
  )
}

/** Section 7: the gate board (j7_gate), with its hook for a traveller's light (B10). */
/** Flat field stones stacked at the overlook (B21 slice 6 layout), each turned and tipped a little. */
const CAIRN_STONES: readonly [number, number, number, number][] = [
  // [radius, height, sideways shift, turn]
  [0.52, 0.22, 0, 0],
  [0.44, 0.2, 0.04, 0.9],
  [0.36, 0.18, -0.03, 2.1],
  [0.3, 0.16, 0.05, 0.4],
  [0.22, 0.14, -0.02, 1.6],
  [0.14, 0.16, 0.01, 2.8],
]

function Cairn() {
  const { x, y, z, stones } = useMemo(() => {
    const p = INTERACT_POS.j6_view
    let h = 0
    const stones = CAIRN_STONES.map(([r, t, dx, rot], i) => {
      const s = { r, t, dx, rot, y: h + t / 2, tip: (i % 2 ? 1 : -1) * 0.06 }
      h += t * 0.86 // each stone settles into the one below
      return s
    })
    return { x: p.x, y: groundY(p.x, p.z), z: p.z, stones }
  }, [])
  const stone = tex('stone')
  return (
    <group position={[x, y, z]}>
      {stones.map((s, i) => (
        <mesh key={i} position={[s.dx, s.y, -s.dx]} rotation={[s.tip, s.rot, -s.tip]} scale={[1, s.t / s.r, 0.85]}>
          <dodecahedronGeometry args={[s.r, 0]} />
          <meshStandardMaterial map={stone} color={i % 2 ? '#6a675f' : '#5a5852'} roughness={1} flatShading />
        </mesh>
      ))}
    </group>
  )
}

function GateBoard() {
  const board = useMemo(() => signTexture('gate_board', written('gate_board'), 512, 320, 'painted'), [])
  return (
    <group position={base('j7_gate', 1.3)} rotation={[0, faceRoad('j7_gate'), 0]}>
      <mesh position={[0, 1.0, -0.06]}>
        <boxGeometry args={[0.16, 2.0, 0.16]} />
        <meshStandardMaterial color={WOOD} roughness={1} />
      </mesh>
      <mesh position={[0, 1.45, 0.03]}>
        <boxGeometry args={[1.0, 0.62, 0.05]} />
        <meshStandardMaterial color="#6e5c44" roughness={1} />
      </mesh>
      <mesh position={[0, 1.45, 0.056]}>
        <planeGeometry args={[0.98, 0.6]} />
        <meshStandardMaterial map={board} roughness={1} />
      </mesh>
      {/* the hook, empty */}
      <mesh position={[0, 1.02, 0.05]}>
        <boxGeometry args={[0.03, 0.03, 0.14]} />
        <meshStandardMaterial color="#2a2a2a" metalness={0.6} roughness={0.5} />
      </mesh>
      <mesh position={[0, 0.96, 0.12]} rotation={[0, Math.PI / 2, 0]}>
        <torusGeometry args={[0.05, 0.012, 6, 12, Math.PI * 1.3]} />
        <meshStandardMaterial color="#2a2a2a" metalness={0.6} roughness={0.5} />
      </mesh>
    </group>
  )
}

/**
 * Simple built-in shapes for the journey's interactables (story.md B10, slice 1).
 * Pickups disappear once taken. No per-frame work: everything changes only when flags change.
 */
export function JourneyProps() {
  const flags = useGame((s) => s.flags)
  const ashTex = useMemo(() => canvasTexture('ash_line', 1024, 96, drawAsh), [])
  return (
    <group raycast={noRay}>
      {/* Section 1: the garden gate swings shut, and small bare prints by the step lamp */}
      <group position={base('j1_door', 0.6)}>
        <mesh position={[0, 0.55, -0.7]}>
          <boxGeometry args={[0.12, 1.1, 0.12]} />
          <meshStandardMaterial color={WOOD} />
        </mesh>
        <mesh position={[0, 0.55, 0.7]}>
          <boxGeometry args={[0.12, 1.1, 0.12]} />
          <meshStandardMaterial color={WOOD} />
        </mesh>
        <group position={[0, 0, -0.65]} rotation={[0, flags.j1_door ? 0 : -1.1, 0]}>
          <mesh position={[0, 0.5, 0.65]}>
            <boxGeometry args={[0.06, 0.8, 1.25]} />
            <meshStandardMaterial color="#6a5440" />
          </mesh>
        </group>
      </group>
      {/* B10 Section 1 (journey slice 10): wet bare prints from the step lamp to the door and back,
          ending at the lamp, and a chalk arrow low on the gatepost beside it, pointing up the road */}
      <HomePrints />
      <group position={[CHALK_POST.x, 0, CHALK_POST.z]}>
        <mesh position={[0, 0.5, 0]}>
          <boxGeometry args={[0.12, 1.0, 0.12]} />
          <meshStandardMaterial color={WOOD} />
        </mesh>
        {/* on the post's road side; local +x points north, up the road */}
        <group position={[0.065, 0.32, 0]} rotation={[0, Math.PI / 2, 0]}>
          <mesh>
            <planeGeometry args={[0.2, 0.022]} />
            <meshBasicMaterial color={CHALK} />
          </mesh>
          {[1, -1].map((s) => (
            <mesh key={s} position={[0.07, s * 0.025, 0]} rotation={[0, 0, s * 0.75]}>
              <planeGeometry args={[0.08, 0.02]} />
              <meshBasicMaterial color={CHALK} />
            </mesh>
          ))}
        </group>
      </group>

      {/* Section 2: notice board, matches on the chandler's step, wind chime, old man, shrine */}
      <NoticeBoard />
      <SillJars />
      {/* the chandler's step: two worn stone steps, the box of matches on the top one */}
      <group position={base('j2_matches', 0.35)} rotation={[0, faceRoad('j2_matches'), 0]}>
        <mesh position={[0, 0.15, -0.1]}>
          <boxGeometry args={[0.9, 0.3, 0.7]} />
          <meshStandardMaterial color="#5f5852" roughness={1} />
        </mesh>
        <mesh position={[0, 0.07, 0.35]}>
          <boxGeometry args={[0.9, 0.14, 0.4]} />
          <meshStandardMaterial color="#56504a" roughness={1} />
        </mesh>
        {!flags.j2_matches && (
          <group position={[0.1, 0.325, 0]} rotation={[0, 0.4, 0]}>
            <mesh>
              <boxGeometry args={[0.12, 0.045, 0.075]} />
              <meshStandardMaterial color="#9a3a20" roughness={1} />
            </mesh>
            <mesh position={[0, 0, 0.038]}>
              <planeGeometry args={[0.1, 0.03]} />
              <meshStandardMaterial color="#3a2418" roughness={1} />
            </mesh>
          </group>
        )}
      </group>
      <WindChime />
      <OldMan />
      <group position={base('j2_shrine', 0.5)}>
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

      {/* Section 3: the hood-lamp at the fork, chalk arrows, the small prints, the hollow oak (JourneyDressing) */}
      <ForestRoadDressing />

      {/* Section 4: Wynne's window and the ledge with the note and photograph, the woman at the other window */}
      <DunmereDressing />

      {/* Section 5: the gap in the deck (then the three laid planks), the toll hut's planks, ledger and the boat */}
      <group position={[GAP.x, baseHeight(GAP.x, -650), -650]}>
        {flags.j5_bridge ? (
          [-0.8, 0, 0.8].map((x) => (
            <mesh key={x} position={[x, 0.03, 0]}>
              <boxGeometry args={[0.7, 0.06, 3.0]} />
              <meshStandardMaterial color="#8a7a66" roughness={1} />
            </mesh>
          ))
        ) : (
          <mesh position={[0, 0.01, 0]}>
            <boxGeometry args={[GAP.w, 0.04, 3.0]} />
            <meshBasicMaterial color="#020304" />
          </mesh>
        )}
      </group>
      <BridgeRope />
      <TollHut />
      {[1, 2, 3, 4, 5, 6].map((n) => {
        const sound = SOUND_PLANKS.indexOf(n)
        const gone = sound >= 0 ? flags[`j5_pt${sound + 1}`] : flags[`j5_rot${n}`]
        const id = `j5_plank_${n}`
        if (gone) {
          // A crumbled plank stays crumbled (B10): a low heap of splinters.
          return sound >= 0 ? null : (
            <mesh key={id} position={base(id, 0.45)}>
              <boxGeometry args={[0.5, 0.08, 0.4]} />
              <meshStandardMaterial color="#3a2e22" roughness={1} />
            </mesh>
          )
        }
        return (
          <mesh key={id} position={base(id, 0)} rotation={[0.25, 0, 0]}>
            <boxGeometry args={[0.28, 1.0, 0.06]} />
            <meshStandardMaterial color={WOOD} roughness={1} />
          </mesh>
        )
      })}
      <group position={base('j5_ledger', 0.9)}>
        <mesh position={[0, 0.4, 0]}>
          <boxGeometry args={[0.5, 0.8, 0.5]} />
          <meshStandardMaterial color={DARK} />
        </mesh>
        <mesh position={[0, 0.83, 0]}>
          <boxGeometry args={[0.36, 0.05, 0.26]} />
          <meshStandardMaterial color={PAPER} />
        </mesh>
      </group>
      {!flags.j5_boat && (
        <mesh position={base('j5_boat', 0)}>
          <coneGeometry args={[0.12, 0.12, 4]} />
          <meshStandardMaterial color={PAPER} />
        </mesh>
      )}

      {/* Section 6: the signpost (one arm sawn off), the pilgrims' shelter, a cairn at the overlook */}
      <Signpost />
      <Shelter />
      <Cairn />

      {/* Section 7: the gate board, the gate lamp (lit with the matches) and the ash line */}
      <GateBoard />
      <group position={base('j7_lamp', 2.4)}>
        <mesh position={[0, 1.2, 0]}>
          <boxGeometry args={[0.14, 2.4, 0.14]} />
          <meshStandardMaterial color={DARK} />
        </mesh>
        <mesh position={[0, 2.5, 0]}>
          <boxGeometry args={[0.26, 0.32, 0.26]} />
          {flags.j7_lamp ? (
            <meshStandardMaterial color="#ffd48a" emissive="#ffaa44" emissiveIntensity={2.4} toneMapped={false} />
          ) : (
            <meshStandardMaterial color="#0c1112" roughness={0.3} metalness={0.5} />
          )}
        </mesh>
      </group>
      {/* B10 Section 7: the ash line across the road, broken in the middle by footprints */}
      <mesh position={[ASH.x, ASH.y, ASH.z]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[8.4, 0.7]} />
        <meshStandardMaterial map={ashTex} transparent depthWrite={false} roughness={1} polygonOffset polygonOffsetFactor={-2} />
      </mesh>
      {[[-0.12, 0.3], [0.1, 0.05], [-0.1, -0.2], [0.12, -0.45]].map(([dx, dz], i) => (
        <mesh key={i} position={[ASH.x + dx, ASH.y + 0.005, ASH.z + dz]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.07, 10]} />
          <meshStandardMaterial color="#2a2622" roughness={1} />
        </mesh>
      ))}
    </group>
  )
}
