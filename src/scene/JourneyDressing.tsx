import { useLayoutEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { live } from '../state/live'
import { INTERACT_POS } from '../core/content'
import { HOUSES, groundY, nearestRoad, newNearest, routeAhead, type HouseSpec } from '../core/journey'
import { useGame } from '../state/store'
import { canvasTexture } from './signs'
import { tex } from './textures'

/**
 * Dressing for the forest road (story.md B10 Section 3) and Dunmere (Section 4): what B10 says
 * the hero sees there. Static: built once, changed only when a flag or a light changes.
 *
 * - Forest: the hood-lamp pointed down the correct branch, chalk arrows on the trunks near it,
 *   fresh small bare prints on the mud shoulder from the fork to the bend, a dropped slate
 *   pencil, and the hollow oak with Tam's slate and chalk stub in the hollow.
 * - Dunmere: the lit window of `v2_w_528` (a table set for two, steam on a cup, a blanket on a
 *   chair, the kettle still warm), the ledge at the road where the note and photograph lie, and
 *   the woman at the lit window of `v2_e_596`, her back to the glass, by a lamp.
 */

const noRay = () => {}
const CHALK = 'rgba(236,232,220,0.92)'
/** The road ribbon is drawn this far above groundY, out to half width + 0.5 (Journey.tsx). */
const ROAD_TOP = 0.06

/** Ground point under an interactable (INTERACT_POS keeps the object's height in y). */
function base(id: string, h: number): [number, number, number] {
  const p = INTERACT_POS[id]
  return [p.x, p.y - h, p.z]
}

/** Turn (about y) that points local +z at the nearest road. */
function faceRoad(x: number, z: number): number {
  const n = nearestRoad(x, z, newNearest())
  return Math.atan2(n.x - x, n.z - z)
}

/** A point `d` metres along the marked route from the route point nearest (x, z), and the way it runs there. */
function along(x: number, z: number, d: number) {
  const a = routeAhead(x, z, d, { x: 0, z: 0 })
  const b = routeAhead(x, z, d + 0.5, { x: 0, z: 0 })
  const len = Math.hypot(b.x - a.x, b.z - a.z) || 1
  return { x: a.x, z: a.z, tx: (b.x - a.x) / len, tz: (b.z - a.z) / len }
}

// ------------------------------------------------------------------ paintings

/** A chalk arrow pointing right, in a child's quick hand. Transparent background. */
function drawArrow(c: CanvasRenderingContext2D, w: number, h: number, r: () => number) {
  c.strokeStyle = CHALK
  c.lineCap = 'round'
  c.lineJoin = 'round'
  for (let pass = 0; pass < 3; pass++) {
    const j = () => (r() - 0.5) * 6
    c.lineWidth = 9 - pass * 2
    c.beginPath()
    c.moveTo(w * 0.08 + j(), h * 0.52 + j())
    c.lineTo(w * 0.86 + j(), h * 0.48 + j())
    c.moveTo(w * 0.66 + j(), h * 0.18 + j())
    c.lineTo(w * 0.9 + j(), h * 0.48 + j())
    c.lineTo(w * 0.64 + j(), h * 0.8 + j())
    c.stroke()
  }
  c.globalCompositeOperation = 'destination-out'
  for (let i = 0; i < (w * h) / 40; i++) {
    c.fillStyle = `rgba(0,0,0,${0.3 + r() * 0.6})`
    c.fillRect(r() * w, r() * h, 1 + r() * 2, 1)
  }
  c.globalCompositeOperation = 'source-over'
}

/** The hood-lamp's light on the ground: a soft wedge spreading from the canvas top. */
function drawPool(c: CanvasRenderingContext2D, w: number, h: number) {
  c.beginPath()
  c.moveTo(w * 0.42, 0)
  c.lineTo(w * 0.58, 0)
  c.lineTo(w, h)
  c.lineTo(0, h)
  c.closePath()
  c.clip()
  const g = c.createRadialGradient(w / 2, 0, 2, w / 2, 0, h)
  g.addColorStop(0, 'rgba(255,176,90,0.75)')
  g.addColorStop(0.45, 'rgba(255,150,60,0.25)')
  g.addColorStop(1, 'rgba(255,140,50,0)')
  c.fillStyle = g
  c.fillRect(0, 0, w, h)
}

/** A warm room seen through a window: lamplight on the back wall, the floor darker. */
function warmRoom(c: CanvasRenderingContext2D, w: number, h: number, lx: number, ly: number, dim = 1) {
  const g = c.createRadialGradient(lx, ly, 6, lx, ly, h * 0.9)
  g.addColorStop(0, '#fff0c8')
  g.addColorStop(0.35, '#f4b866')
  g.addColorStop(1, dim < 1 ? '#5a2c10' : '#7a4018')
  c.fillStyle = g
  c.fillRect(0, 0, w, h)
  c.fillStyle = 'rgba(60,28,8,0.35)'
  c.fillRect(0, h * 0.7, w, h * 0.3)
  c.fillStyle = 'rgba(60,28,8,0.5)'
  c.fillRect(0, h * 0.7, w, 2)
}

/** A small oil lamp: brass foot, glowing glass chimney. */
function oilLamp(c: CanvasRenderingContext2D, x: number, y: number, s: number) {
  const glow = c.createRadialGradient(x, y - s * 1.4, 1, x, y - s * 1.4, s * 3.2)
  glow.addColorStop(0, 'rgba(255,250,220,0.95)')
  glow.addColorStop(1, 'rgba(255,200,120,0)')
  c.fillStyle = glow
  c.fillRect(x - s * 3.2, y - s * 4.6, s * 6.4, s * 6.4)
  c.fillStyle = '#5a3a14'
  c.beginPath()
  c.ellipse(x, y - s * 0.3, s * 0.7, s * 0.35, 0, 0, Math.PI * 2)
  c.fill()
  c.fillRect(x - s * 0.18, y - s * 0.9, s * 0.36, s * 0.6)
  c.fillStyle = 'rgba(255,246,214,0.95)'
  c.beginPath()
  c.ellipse(x, y - s * 1.5, s * 0.42, s * 0.7, 0, 0, Math.PI * 2)
  c.fill()
}

/** A wisp of steam rising from (x, y). */
function steam(c: CanvasRenderingContext2D, x: number, y: number, hgt: number, r: () => number) {
  c.strokeStyle = 'rgba(255,252,244,0.6)'
  c.lineCap = 'round'
  for (let k = 0; k < 3; k++) {
    c.lineWidth = 3 - k * 0.6
    c.beginPath()
    const x0 = x + (k - 1) * 5
    c.moveTo(x0, y)
    for (let t = 1; t <= 6; t++) {
      c.lineTo(x0 + Math.sin(t * 1.3 + k + r()) * 6, y - (t / 6) * hgt)
    }
    c.stroke()
  }
}

/** B10: "a table set for two, steam on a cup". Wynne's nearer front window. */
function drawWynneTable(c: CanvasRenderingContext2D, w: number, h: number, r: () => number) {
  warmRoom(c, w, h, w * 0.5, h * 0.4)
  // a small framed picture on the back wall
  c.fillStyle = '#3a2412'
  c.fillRect(w * 0.62, h * 0.16, w * 0.18, h * 0.14)
  c.fillStyle = '#b08858'
  c.fillRect(w * 0.645, h * 0.18, w * 0.13, h * 0.1)
  // two chair backs, one each side of the table
  c.fillStyle = '#2e1a0c'
  for (const x of [w * 0.04, w * 0.84]) {
    c.fillRect(x, h * 0.4, w * 0.12, h * 0.06)
    c.fillRect(x + w * 0.01, h * 0.4, w * 0.025, h * 0.6)
    c.fillRect(x + w * 0.085, h * 0.4, w * 0.025, h * 0.6)
  }
  // the table and its cloth
  c.fillStyle = '#e8d8b8'
  c.beginPath()
  c.moveTo(w * 0.16, h * 0.6)
  c.lineTo(w * 0.84, h * 0.6)
  c.lineTo(w * 0.92, h * 0.74)
  c.lineTo(w * 0.08, h * 0.74)
  c.closePath()
  c.fill()
  c.fillStyle = 'rgba(120,60,30,0.25)'
  c.fillRect(w * 0.08, h * 0.72, w * 0.84, h * 0.04)
  c.fillStyle = '#3a2010'
  c.fillRect(w * 0.12, h * 0.76, w * 0.04, h * 0.24)
  c.fillRect(w * 0.84, h * 0.76, w * 0.04, h * 0.24)
  // the lamp in the middle of the table
  oilLamp(c, w * 0.5, h * 0.63, w * 0.07)
  // two places: a plate and a cup at each
  for (const [px, cx] of [[w * 0.28, w * 0.2], [w * 0.72, w * 0.8]]) {
    c.fillStyle = '#f6efe0'
    c.beginPath()
    c.ellipse(px, h * 0.67, w * 0.1, h * 0.022, 0, 0, Math.PI * 2)
    c.fill()
    c.strokeStyle = 'rgba(90,60,40,0.5)'
    c.lineWidth = 1.5
    c.stroke()
    c.fillStyle = '#efe4cc'
    c.fillRect(cx - w * 0.03, h * 0.6, w * 0.06, h * 0.05)
    c.strokeStyle = '#efe4cc'
    c.lineWidth = 2.5
    c.beginPath()
    c.arc(cx + w * 0.04, h * 0.625, w * 0.018, -Math.PI / 2, Math.PI / 2)
    c.stroke()
  }
  // steam on the second cup: poured, and not drunk
  steam(c, w * 0.8, h * 0.59, h * 0.18, r)
}

/** B10: "a blanket on a chair" and "a kettle still warm". Wynne's other front window. */
function drawWynneHearth(c: CanvasRenderingContext2D, w: number, h: number, r: () => number) {
  warmRoom(c, w, h, w * 0.3, h * 0.35)
  // the iron stove, its pipe, and the kettle on it
  c.fillStyle = '#1e1a16'
  c.fillRect(w * 0.52, h * 0.52, w * 0.4, h * 0.48)
  c.fillRect(w * 0.8, 0, w * 0.07, h * 0.52)
  c.fillStyle = 'rgba(255,120,40,0.75)' // the fire behind the stove door
  c.fillRect(w * 0.6, h * 0.66, w * 0.16, h * 0.1)
  c.fillStyle = '#2c2824'
  c.beginPath()
  c.ellipse(w * 0.68, h * 0.46, w * 0.12, h * 0.065, 0, 0, Math.PI * 2)
  c.fill()
  c.fillRect(w * 0.56, h * 0.46, w * 0.24, h * 0.06)
  c.strokeStyle = '#2c2824'
  c.lineWidth = 4
  c.beginPath()
  c.moveTo(w * 0.57, h * 0.47)
  c.lineTo(w * 0.47, h * 0.38) // the spout
  c.moveTo(w * 0.6, h * 0.4)
  c.quadraticCurveTo(w * 0.68, h * 0.3, w * 0.76, h * 0.4) // the handle
  c.stroke()
  c.fillStyle = 'rgba(255,220,170,0.35)'
  c.fillRect(w * 0.62, h * 0.42, w * 0.06, h * 0.015)
  steam(c, w * 0.46, h * 0.37, h * 0.2, r)
  // the chair, a blanket thrown over its back
  c.fillStyle = '#2e1a0c'
  c.fillRect(w * 0.08, h * 0.3, w * 0.035, h * 0.7)
  c.fillRect(w * 0.36, h * 0.3, w * 0.035, h * 0.7)
  c.fillRect(w * 0.08, h * 0.62, w * 0.315, h * 0.04)
  c.fillStyle = '#7a2a22'
  c.beginPath()
  c.moveTo(w * 0.05, h * 0.34)
  c.quadraticCurveTo(w * 0.24, h * 0.26, w * 0.43, h * 0.33)
  c.lineTo(w * 0.42, h * 0.7)
  c.quadraticCurveTo(w * 0.3, h * 0.74, w * 0.22, h * 0.68)
  c.quadraticCurveTo(w * 0.12, h * 0.75, w * 0.06, h * 0.7)
  c.closePath()
  c.fill()
  c.strokeStyle = 'rgba(30,10,8,0.45)' // the check
  c.lineWidth = 2
  for (let i = 1; i < 5; i++) {
    c.beginPath()
    c.moveTo(w * (0.05 + i * 0.075), h * 0.3)
    c.lineTo(w * (0.05 + i * 0.075), h * 0.72)
    c.moveTo(w * 0.05, h * (0.34 + i * 0.08))
    c.lineTo(w * 0.43, h * (0.34 + i * 0.08))
    c.stroke()
  }
}

/** B10: "a woman sits by a lamp, her back to the glass". She does not turn. */
function drawHummer(c: CanvasRenderingContext2D, w: number, h: number) {
  warmRoom(c, w, h, w * 0.74, h * 0.5, 0.8)
  // the lamp on a small table, to her right
  c.fillStyle = '#2a170a'
  c.fillRect(w * 0.64, h * 0.62, w * 0.22, h * 0.04)
  c.fillRect(w * 0.73, h * 0.66, w * 0.04, h * 0.34)
  oilLamp(c, w * 0.75, h * 0.62, w * 0.07)
  // her back: head with the hair pinned up, a shawl over the shoulders, the chair's top rail
  c.fillStyle = '#140c08'
  c.beginPath()
  c.ellipse(w * 0.4, h * 0.42, w * 0.1, h * 0.1, 0, 0, Math.PI * 2)
  c.fill()
  c.beginPath()
  c.arc(w * 0.41, h * 0.31, w * 0.05, 0, Math.PI * 2)
  c.fill()
  c.fillRect(w * 0.36, h * 0.48, w * 0.08, h * 0.06)
  c.beginPath()
  c.moveTo(w * 0.08, h)
  c.quadraticCurveTo(w * 0.1, h * 0.56, w * 0.4, h * 0.53)
  c.quadraticCurveTo(w * 0.7, h * 0.56, w * 0.7, h)
  c.closePath()
  c.fill()
  c.strokeStyle = 'rgba(255,190,120,0.35)' // lamplight on the edge of the shawl
  c.lineWidth = 2
  c.beginPath()
  c.moveTo(w * 0.42, h * 0.53)
  c.quadraticCurveTo(w * 0.68, h * 0.56, w * 0.69, h * 0.8)
  c.stroke()
  c.fillStyle = '#2a170a'
  c.fillRect(w * 0.06, h * 0.84, w * 0.68, h * 0.05)
}

// ------------------------------------------------------------------ forest road (Section 3)

// Wet, fresh prints: water standing in them catches the lantern (darker than the mud, with a shine).
const PRINT_MAT = new THREE.MeshStandardMaterial({ color: '#0e0b08', roughness: 0.05, metalness: 0.55 })
const PRINT_GEO = new THREE.CircleGeometry(1, 10)

/** The hood-lamp at the fork, its open side turned down the correct branch, and the light it throws there. */
function HoodLamp() {
  const taken = useGame((s) => !!s.flags.j3_lamp)
  const p = INTERACT_POS.j3_lamp
  const ry = useMemo(() => {
    const a = along(p.x, p.z, 0)
    const b = along(p.x, p.z, 6)
    return Math.atan2(b.x - a.x, b.z - a.z)
  }, [p.x, p.z])
  const pool = useMemo(() => canvasTexture('hoodlamp_pool', 128, 256, drawPool), [])
  if (taken) return null
  const at = base('j3_lamp', 0.25)
  return (
    <group position={[at[0], at[1] + ROAD_TOP, at[2]]} rotation={[0, ry, 0]} raycast={noRay}>
      <mesh position={[0, 0.02, 0]}>
        <cylinderGeometry args={[0.12, 0.13, 0.04, 12]} />
        <meshStandardMaterial color="#3a3530" metalness={0.5} roughness={0.6} />
      </mesh>
      <mesh position={[0, 0.15, 0]}>
        <cylinderGeometry args={[0.085, 0.085, 0.22, 12]} />
        <meshStandardMaterial color="#ffcf8a" emissive="#ffa040" emissiveIntensity={1.8} toneMapped={false} />
      </mesh>
      {/* the tin hood, closed over the back, open toward the road ahead */}
      <mesh position={[0, 0.16, 0]}>
        <cylinderGeometry args={[0.11, 0.11, 0.26, 14, 1, true, Math.PI * 0.65, Math.PI * 0.7]} />
        <meshStandardMaterial color="#4a443c" metalness={0.5} roughness={0.55} side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[0, 0.33, 0]}>
        <coneGeometry args={[0.14, 0.1, 12]} />
        <meshStandardMaterial color="#3a3530" metalness={0.5} />
      </mesh>
      <mesh position={[0, 0.43, 0]} rotation={[0, Math.PI / 2, 0]}>
        <torusGeometry args={[0.07, 0.008, 6, 14, Math.PI]} />
        <meshStandardMaterial color="#2a2622" metalness={0.6} />
      </mesh>
      <mesh position={[0, 0.04, 1.6]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[1.6, 3.2]} />
        <meshBasicMaterial map={pool} transparent depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
      </mesh>
    </group>
  )
}

/** B10: "chalk arrows on the trunks (visible near the hood-lamp)", pointing the way on. */
function ChalkTrunks() {
  const arrow = useMemo(() => canvasTexture('chalk_arrow', 256, 128, drawArrow), [])
  const trunks = useMemo(() => {
    const p = INTERACT_POS.j3_lamp
    return [
      { d: 6, side: -1 },
      { d: 12, side: 1 },
    ].map(({ d, side }) => {
      const a = along(p.x, p.z, d)
      const off = 3.1 // past the railing (half width 2.0 + 0.25) and the trail lamps (+0.9)
      const x = a.x - a.tz * side * off
      const z = a.z + a.tx * side * off
      // Face the marked road, not the wrong branch that leaves the fork here.
      const ry = Math.atan2(a.x - x, a.z - z)
      // The arrow points the way on: flip it if the trunk face's +x runs back up the road.
      const flip = Math.cos(ry) * a.tx - Math.sin(ry) * a.tz < 0 ? -1 : 1
      return { x, y: groundY(x, z), z, ry, flip }
    })
  }, [])
  return (
    <group raycast={noRay}>
      {trunks.map((t, i) => (
        <group key={i} position={[t.x, t.y, t.z]} rotation={[0, t.ry, 0]}>
          <mesh position={[0, 3.5, 0]}>
            <cylinderGeometry args={[0.42, 0.55, 7, 9]} />
            <meshStandardMaterial color="#1e1814" roughness={1} />
          </mesh>
          {/* a strip of the trunk's own curve, so the chalk lies on the bark */}
          <mesh position={[0, 1.15, 0]} scale={[t.flip, 1, 1]}>
            <cylinderGeometry args={[0.535, 0.535, 0.22, 10, 1, true, -0.42, 0.84]} />
            <meshBasicMaterial map={arrow} transparent depthWrite={false} side={THREE.DoubleSide} />
          </mesh>
        </group>
      ))}
    </group>
  )
}

/** B10: fresh bare prints on the mud shoulder from the fork to the bend (j3_trail), and a dropped slate pencil. */
function ForestPrints() {
  const ref = useRef<THREE.InstancedMesh>(null)
  const { mats, pencil } = useMemo(() => {
    const p = INTERACT_POS.j3_lamp
    const bend = { x: 92, z: -378 } // the j3_trail zone (B10)
    const out: THREE.Matrix4[] = []
    const q = new THREE.Quaternion()
    const e = new THREE.Euler()
    const s = new THREE.Vector3(0.042, 0.075, 1)
    let d = 1.5
    for (let k = 0; k < 400 && d < 52; k++, d += 0.45) {
      const a = along(p.x, p.z, d)
      if (Math.hypot(a.x - bend.x, a.z - bend.z) < 2) break
      const lat = 1.1 + (k % 2 === 0 ? 0.065 : -0.065) // on the east shoulder, left and right foot
      const x = a.x - a.tz * lat
      const z = a.z + a.tx * lat
      e.set(-Math.PI / 2, 0, Math.atan2(-a.tx, -a.tz))
      q.setFromEuler(e)
      out.push(new THREE.Matrix4().compose(new THREE.Vector3(x, groundY(x, z) + ROAD_TOP + 0.01, z), q, s))
    }
    const a = along(p.x, p.z, 19)
    const px = a.x - a.tz * 1.7
    const pz = a.z + a.tx * 1.7
    return { mats: out, pencil: { x: px, y: groundY(px, pz) + ROAD_TOP + 0.011, z: pz, ry: Math.atan2(a.tx, a.tz) + 0.9 } }
  }, [])
  useLayoutEffect(() => {
    const m = ref.current
    if (!m) return
    mats.forEach((mat, i) => m.setMatrixAt(i, mat))
    m.instanceMatrix.needsUpdate = true
    m.computeBoundingSphere()
  }, [mats])
  return (
    <group raycast={noRay}>
      <instancedMesh ref={ref} args={[PRINT_GEO, PRINT_MAT, mats.length]} raycast={noRay} />
      <mesh position={[pencil.x, pencil.y, pencil.z]} rotation={[0, pencil.ry, Math.PI / 2]}>
        <cylinderGeometry args={[0.011, 0.011, 0.15, 6]} />
        <meshStandardMaterial color="#7d8288" roughness={0.6} />
      </mesh>
    </group>
  )
}

/** The hollow oak where the knocking comes from (j3_tree), its hollow toward the road, Tam's slate inside (j3_hollow). */
function HollowOak() {
  const searched = useGame((s) => !!s.flags.j3_slate)
  // The slate leaves the hollow the moment she draws it out (the staged moment), before the flag is set.
  const slate = useRef<THREE.Group>(null)
  useFrame(() => {
    if (slate.current) slate.current.visible = live.gHold < 0.05
  })
  const p = INTERACT_POS.j3_tree
  const ry = useMemo(() => faceRoad(p.x, p.z), [p.x, p.z])
  const R = 1.0 // trunk radius at the hollow (the trunk tapers from 1.05 at the ground)
  const back = -(R + 0.15) // the trunk stands just behind the prompt
  return (
    <group position={base('j3_tree', 1.0)} rotation={[0, ry, 0]} raycast={noRay}>
      <group position={[0, 0, back]}>
        <mesh position={[0, 2.6, 0]}>
          <cylinderGeometry args={[0.7, 1.05, 5.2, 11]} />
          <meshStandardMaterial color="#2c241c" roughness={1} />
        </mesh>
        {/* root flares */}
        {[0.3, 1.5, 2.6, 3.7, 5.0].map((a, i) => (
          <mesh key={i} position={[Math.sin(a) * 0.95, 0.22, Math.cos(a) * 0.95]} rotation={[0, a, 0]}>
            <boxGeometry args={[0.35, 0.5, 0.9]} />
            <meshStandardMaterial color="#2a2219" roughness={1} />
          </mesh>
        ))}
        {/* two heavy limbs, and a dead one */}
        {[
          { y: 4.4, a: 0.9, tilt: 0.95, len: 3.2, r: 0.28 },
          { y: 4.8, a: 3.6, tilt: 0.8, len: 2.8, r: 0.24 },
          { y: 3.6, a: 2.2, tilt: 1.25, len: 1.8, r: 0.14 },
        ].map((l, i) => (
          <group key={i} position={[0, l.y, 0]} rotation={[0, l.a, 0]}>
            <mesh position={[0, Math.cos(l.tilt) * l.len * 0.5, Math.sin(l.tilt) * l.len * 0.5]} rotation={[l.tilt, 0, 0]}>
              <cylinderGeometry args={[l.r * 0.6, l.r, l.len, 7]} />
              <meshStandardMaterial color="#2c241c" roughness={1} />
            </mesh>
          </group>
        ))}
        {/* the hollow: a dark split in the bark on the road side, ringed by a lip of bark */}
        <mesh position={[0, 1.05, 0]} scale={[1, 1.6, 1]}>
          <cylinderGeometry args={[R + 0.02, R + 0.02, 0.42, 12, 1, true, -0.24, 0.48]} />
          <meshBasicMaterial color="#030202" side={THREE.DoubleSide} />
        </mesh>
        <mesh position={[0, 1.05, R + 0.03]} scale={[1, 1.6, 0.4]}>
          <torusGeometry args={[0.23, 0.05, 6, 14]} />
          <meshStandardMaterial color="#3a3026" roughness={1} />
        </mesh>
        {!searched && (
          <group ref={slate} position={[0.02, 0.86, R + 0.06]} rotation={[0.25, 0.2, 0.08]}>
            {/* Tam's slate, its wooden frame just showing in the hollow, and the chalk stub on it */}
            <mesh>
              <boxGeometry args={[0.26, 0.2, 0.02]} />
              <meshStandardMaterial color="#6a4e30" roughness={1} />
            </mesh>
            <mesh position={[0, 0, 0.011]}>
              <planeGeometry args={[0.22, 0.16]} />
              <meshStandardMaterial color="#2a2e32" roughness={0.9} />
            </mesh>
            <mesh position={[0.06, -0.09, 0.03]} rotation={[0, 0, 0.3]}>
              <boxGeometry args={[0.035, 0.012, 0.012]} />
              <meshBasicMaterial color="#e6e1d4" />
            </mesh>
          </group>
        )}
      </group>
    </group>
  )
}

export function ForestRoadDressing() {
  return (
    <>
      <HoodLamp />
      <ChalkTrunks />
      <ForestPrints />
      <HollowOak />
    </>
  )
}

// ------------------------------------------------------------------ Dunmere (Section 4)

const WYNNE = HOUSES.find((h) => h.id === 'v2_w_528')!
const HUMMER = HOUSES.find((h) => h.id === 'v2_e_596')!

/** A painting over one front window's glass, in the house's own frame (House in Village.tsx). */
function WindowPicture({ h, side, map }: { h: HouseSpec; side: -1 | 1; map: THREE.Texture }) {
  const front = h.d / 2 - 1.6
  return (
    // the glass is at front + 0.085 and its bars stand in front of it; this lies on the glass
    <mesh position={[side * (h.w / 2) * 0.55, 1.75, front + 0.087]} raycast={noRay}>
      <planeGeometry args={[0.82, 0.97]} />
      <meshBasicMaterial map={map} toneMapped={false} polygonOffset polygonOffsetFactor={-1} polygonOffsetUnits={-4} />
    </mesh>
  )
}

/** Both lit houses' rooms as seen from the street. Gone with the house's light (lightsOut). */
function DunmereWindows() {
  const out = useGame((s) => s.fx.lightsOut)
  const pics = useMemo(
    () => ({
      table: canvasTexture('win_wynne_table', 256, 304, drawWynneTable),
      hearth: canvasTexture('win_wynne_hearth', 256, 304, drawWynneHearth),
      hummer: canvasTexture('win_hummer', 256, 304, (c, w, h) => drawHummer(c, w, h)),
    }),
    [],
  )
  const frame = (h: HouseSpec) => ({
    position: [h.x, groundY(h.x, h.z), h.z] as [number, number, number],
    rotation: [0, h.faceX > 0 ? Math.PI / 2 : -Math.PI / 2, 0] as [number, number, number],
  })
  return (
    <>
      {!out.includes(WYNNE.id) && (
        <group {...frame(WYNNE)}>
          <WindowPicture h={WYNNE} side={1} map={pics.table} />
          <WindowPicture h={WYNNE} side={-1} map={pics.hearth} />
        </group>
      )}
      {!out.includes(HUMMER.id) && (
        <group {...frame(HUMMER)}>
          <WindowPicture h={HUMMER} side={-1} map={pics.hummer} />
        </group>
      )}
    </>
  )
}

/**
 * The note and the photograph (j4_window, j4_photo). The hero keeps to the road, so they lie at
 * the road edge in front of Wynne's house, on the flat timber cap of her low garden wall, the
 * note propped against a stone. The wet print (JourneyEvents SillPrint) lands on the same cap.
 */
function WynneSill() {
  const photoTaken = useGame((s) => !!s.flags.j4_photo)
  const note = INTERACT_POS.j4_window
  const photo = INTERACT_POS.j4_photo
  const g = useMemo(() => {
    const x = Math.min(note.x, photo.x) - 0.12
    const z = (note.z + photo.z) / 2
    const y = groundY(x, z)
    // The cap's top is where SillPrint puts the wet print (0.08 under the photograph's prompt).
    return { x, z, y, top: photo.y - 0.085 - 0.05 - y }
  }, [note.x, note.z, photo.x, photo.z, photo.y])
  const len = Math.abs(note.z - photo.z) + 1.6
  const cap = g.y + g.top + 0.05
  const stone = tex('stone', len / 1.2, g.top / 1.2)
  return (
    <group raycast={noRay}>
      <group position={[g.x, g.y, g.z]}>
        <mesh position={[0, g.top / 2, 0]}>
          <boxGeometry args={[0.42, g.top, len]} />
          <meshStandardMaterial map={stone} color="#8a847c" roughness={1} />
        </mesh>
        <mesh position={[0.02, g.top + 0.025, 0]}>
          <boxGeometry args={[0.5, 0.05, len + 0.1]} />
          <meshStandardMaterial color="#4a3a2a" roughness={1} />
        </mesh>
      </group>
      {/* the note, propped against a stone */}
      <mesh position={[note.x - 0.2, cap + 0.07, note.z]}>
        <dodecahedronGeometry args={[0.09, 0]} />
        <meshStandardMaterial color="#5f5852" roughness={1} />
      </mesh>
      <mesh position={[note.x - 0.1, cap + 0.107, note.z]} rotation={[0, 0, 0.25]}>
        <boxGeometry args={[0.012, 0.22, 0.3]} />
        <meshStandardMaterial color="#d8c9a8" roughness={1} />
      </mesh>
      {/* the photograph, lying face up */}
      {!photoTaken && (
        <mesh position={[photo.x - 0.02, cap + 0.004, photo.z]} rotation={[0, 0.15, 0]}>
          <boxGeometry args={[0.14, 0.006, 0.18]} />
          <meshStandardMaterial color="#3a3028" roughness={0.7} />
        </mesh>
      )}
    </group>
  )
}

export function DunmereDressing() {
  return (
    <>
      <DunmereWindows />
      <WynneSill />
    </>
  )
}
