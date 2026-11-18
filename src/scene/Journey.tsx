import { useEffect, useLayoutEffect, useMemo, useRef, type RefObject } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { audio } from '../audio/audio'
import {
  BOUNDS,
  BRIDGE,
  HOUSES,
  LAMPS,
  RIVER_HALF_WIDTH,
  RIVER_PTS,
  ROADS,
  baseHeight,
  generateRailings,
  generateTrees,
  generateUnderbrush,
  groundY,
  heightAt,
  newWeather,
  weatherAt,
  type Pt,
} from '../core/journey'
import type { Prop } from '../core/content'
import { live } from '../state/live'
import { useGame } from '../state/store'
import { tex } from './textures'
import { Shadow } from './Shadow'
import { JourneyProps } from './JourneyProps'
import { JourneyEvents } from './JourneyEvents'
import { Marker } from './Marker'
import { Batch, House, at, deadTree, noRay, rng, seg } from './Village'

/**
 * Dark teal night mist, as in the reference images. The fog is a little
 * lighter than the trees, so the forest reads as layers of dark silhouettes.
 */
const SKY = '#24474a'

// ---------------------------------------------------------------- terrain

const CELL = 6
const PAD = 40

function buildTerrain(): THREE.BufferGeometry {
  const x0 = BOUNDS.minX - PAD
  const z0 = BOUNDS.minZ - PAD
  const nx = Math.ceil((BOUNDS.maxX + PAD - x0) / CELL)
  const nz = Math.ceil((BOUNDS.maxZ + PAD - z0) / CELL)
  const pos = new Float32Array((nx + 1) * (nz + 1) * 3)
  const uv = new Float32Array((nx + 1) * (nz + 1) * 2)
  let k = 0
  for (let j = 0; j <= nz; j++) {
    for (let i = 0; i <= nx; i++) {
      const x = x0 + i * CELL
      const z = z0 + j * CELL
      pos[k * 3] = x
      pos[k * 3 + 1] = heightAt(x, z)
      pos[k * 3 + 2] = z
      uv[k * 2] = x / 10
      uv[k * 2 + 1] = z / 10
      k++
    }
  }
  const idx = new Uint32Array(nx * nz * 6)
  let n = 0
  for (let j = 0; j < nz; j++) {
    for (let i = 0; i < nx; i++) {
      const a = j * (nx + 1) + i
      const b = (j + 1) * (nx + 1) + i
      const c = a + 1
      const d = b + 1
      idx[n++] = a
      idx[n++] = b
      idx[n++] = c
      idx[n++] = d
      idx[n++] = c
      idx[n++] = b
    }
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3))
  g.setAttribute('uv', new THREE.BufferAttribute(uv, 2))
  g.setIndex(new THREE.BufferAttribute(idx, 1))
  g.computeVertexNormals()
  return g
}

/** Append a strip along a centre line. UVs follow world position so overlapping strips match. */
function addRibbon(
  pts: Pt[],
  half: number,
  yOf: (x: number, z: number) => number,
  pos: number[],
  uv: number[],
  idx: number[],
  uvScale: number,
) {
  const base = pos.length / 3
  for (let i = 0; i < pts.length; i++) {
    const a = pts[Math.max(0, i - 1)]
    const b = pts[Math.min(pts.length - 1, i + 1)]
    const len = Math.hypot(b.x - a.x, b.z - a.z) || 1
    const nx = -(b.z - a.z) / len
    const nz = (b.x - a.x) / len
    const p = pts[i]
    for (const s of [1, -1]) {
      const x = p.x + nx * half * s
      const z = p.z + nz * half * s
      pos.push(x, yOf(x, z), z)
      uv.push(x / uvScale, z / uvScale)
    }
  }
  for (let i = 0; i < pts.length - 1; i++) {
    const l = base + i * 2
    const r = l + 1
    idx.push(l, l + 2, r, r, l + 2, r + 2)
  }
}

function geometryFrom(pos: number[], uv: number[], idx: number[]) {
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2))
  g.setIndex(idx)
  g.computeVertexNormals()
  return g
}

function Ground() {
  const terrain = useMemo(buildTerrain, [])
  const roads = useMemo(() => {
    const pos: number[] = []
    const uv: number[] = []
    const idx: number[] = []
    for (const r of ROADS) {
      if (r.id === 'bridge') continue
      addRibbon(r.pts, r.halfWidth + 0.5, (x, z) => heightAt(x, z) + 0.06, pos, uv, idx, 5)
    }
    return geometryFrom(pos, uv, idx)
  }, [])
  const river = useMemo(() => {
    const pos: number[] = []
    const uv: number[] = []
    const idx: number[] = []
    addRibbon(RIVER_PTS, RIVER_HALF_WIDTH, (x, z) => baseHeight(x, z) - 0.9, pos, uv, idx, 8)
    return geometryFrom(pos, uv, idx)
  }, [])

  return (
    <>
      <mesh geometry={terrain} raycast={noRay}>
        <meshStandardMaterial map={tex('mud', 1, 1)} color="#4c5a50" roughness={1} />
      </mesh>
      <mesh geometry={roads} raycast={noRay}>
        <meshStandardMaterial map={tex('mud', 1, 1)} color="#8a7a64" roughness={0.95} side={THREE.DoubleSide} />
      </mesh>
      <mesh geometry={river} raycast={noRay}>
        <meshStandardMaterial color="#04100f" roughness={0.06} metalness={0.85} side={THREE.DoubleSide} />
      </mesh>
    </>
  )
}

// ----------------------------------------------------------------- bridge

/** The old wooden bridge over the dark river. */
function Bridge() {
  const cx = (BRIDGE.x0 + BRIDGE.x1) / 2
  const len = BRIDGE.x1 - BRIDGE.x0
  const y = baseHeight(cx, BRIDGE.z)
  const posts = useMemo(() => {
    const out: number[] = []
    for (let x = -len / 2; x <= len / 2 + 0.01; x += 2) out.push(x)
    return out
  }, [len])
  const wood = tex('boards', 1, 1)
  return (
    <group position={[cx, y, BRIDGE.z]}>
      <mesh position={[0, -0.1, 0]} raycast={noRay}>
        <boxGeometry args={[len, 0.2, BRIDGE.halfWidth * 2 - 0.2]} />
        <meshStandardMaterial map={tex('boards', 10, 1.5)} color="#8a7a66" roughness={1} />
      </mesh>
      {[-1, 1].map((s) => (
        <group key={s}>
          <mesh position={[0, -0.4, s * 1.45]} raycast={noRay}>
            <boxGeometry args={[len, 0.3, 0.3]} />
            <meshStandardMaterial map={wood} color="#7a6a58" roughness={1} />
          </mesh>
          <mesh position={[0, 1.05, s * 1.8]} raycast={noRay}>
            <boxGeometry args={[len, 0.1, 0.12]} />
            <meshStandardMaterial map={wood} color="#8a7a66" roughness={1} />
          </mesh>
          <mesh position={[0, 0.55, s * 1.8]} raycast={noRay}>
            <boxGeometry args={[len, 0.08, 0.1]} />
            <meshStandardMaterial map={wood} color="#8a7a66" roughness={1} />
          </mesh>
          {posts.map((x) => (
            <mesh key={x} position={[x, 0.5, s * 1.8]} raycast={noRay}>
              <boxGeometry args={[0.14, 1.1, 0.14]} />
              <meshStandardMaterial map={wood} color="#7a6a58" roughness={1} />
            </mesh>
          ))}
          {/* X braces between posts, as on the bridge in the reference */}
          {posts.slice(1).map((x) =>
            [1, -1].map((d) => (
              <mesh key={`${x}${d}`} position={[x - 1, 0.55, s * 1.8]} rotation={[0, 0, d * 0.45]} raycast={noRay}>
                <boxGeometry args={[2.2, 0.07, 0.06]} />
                <meshStandardMaterial map={wood} color="#7a6a58" roughness={1} />
              </mesh>
            )),
          )}
          {[-6, 0, 6].map((x) => (
            <mesh key={x} position={[x, -1.7, s * 1.45]} raycast={noRay}>
              <boxGeometry args={[0.3, 3.0, 0.3]} />
              <meshStandardMaterial map={wood} color="#5a4c3e" roughness={1} />
            </mesh>
          ))}
        </group>
      ))}
    </group>
  )
}

// ----------------------------------------------------------------- forest

/**
 * One spruce: seven drooping tiers of open cones, wide at the bottom and thin
 * at the top, merged into one geometry (about 100 triangles). Height 11 m at scale 1.
 */
function spruceGeometry(): THREE.BufferGeometry {
  const parts: THREE.BufferGeometry[] = []
  const tiers = 7
  for (let i = 0; i < tiers; i++) {
    const t = i / (tiers - 1)
    const radius = 2.5 * (1 - t) + 0.45
    const height = 2.6 - t * 0.9
    const g = new THREE.ConeGeometry(radius, height, 7, 1, true)
    g.rotateY(i * 0.9) // so the tiers do not line up
    g.translate(0, 2.4 + t * 7.4 + height / 2, 0)
    parts.push(g)
  }
  const merged = mergeGeometries(parts)!
  parts.forEach((p) => p.dispose())
  return merged
}

/** Trees are grouped in square tiles so the renderer can skip tiles that are off screen. */
const TILE = 80

function tiles(items: { x: number; z: number; m: THREE.Matrix4 }[]): THREE.Matrix4[][] {
  const map = new Map<string, THREE.Matrix4[]>()
  for (const it of items) {
    const key = `${Math.floor(it.x / TILE)},${Math.floor(it.z / TILE)}`
    let list = map.get(key)
    if (!list) map.set(key, (list = []))
    list.push(it.m)
  }
  return [...map.values()]
}

/** Like Batch, but culled by its real bounds, so a tile behind the camera costs nothing. */
function TileBatch({ mats, geometry, material }: { mats: THREE.Matrix4[]; geometry: THREE.BufferGeometry; material: THREE.Material }) {
  const ref = useRef<THREE.InstancedMesh>(null!)
  useLayoutEffect(() => {
    const mesh = ref.current
    mats.forEach((m, i) => mesh.setMatrixAt(i, m))
    mesh.instanceMatrix.needsUpdate = true
    mesh.computeBoundingSphere()
    mesh.computeBoundingBox()
  }, [mats])
  return <instancedMesh ref={ref} args={[geometry, material, mats.length]} raycast={noRay} />
}

function Forest() {
  const res = useMemo(() => {
    const trees = generateTrees()
    const r = rng(11)
    const trunks: { x: number; z: number; m: THREE.Matrix4 }[] = []
    const crowns: { x: number; z: number; m: THREE.Matrix4 }[] = []
    const bare: { x: number; z: number; m: THREE.Matrix4 }[] = []
    const tmp: THREE.Matrix4[] = []
    for (const t of trees) {
      const y = heightAt(t.x, t.z)
      const s = t.s
      if (t.dead) {
        tmp.length = 0
        deadTree(tmp, t.x, t.z, s * 0.9, r, y)
        for (const m of tmp) bare.push({ x: t.x, z: t.z, m })
        continue
      }
      const lean = (r() - 0.5) * 0.05
      trunks.push({ x: t.x, z: t.z, m: at(t.x, y + 2.2 * s, t.z, s, s, s, 0, lean, lean) })
      crowns.push({ x: t.x, z: t.z, m: at(t.x, y - 0.2, t.z, s * (0.85 + r() * 0.3), s, s * (0.85 + r() * 0.3), r() * 6, lean, lean) })
    }

    const bushes = generateUnderbrush().map((b) => ({
      x: b.x,
      z: b.z,
      m: at(b.x, heightAt(b.x, b.z) + 0.25 * b.s, b.z, b.s * 1.3, b.s * 0.7, b.s, r() * 6),
    }))

    return {
      trunks: tiles(trunks),
      crowns: tiles(crowns),
      bare: tiles(bare),
      bushes: tiles(bushes),
      geo: {
        trunk: new THREE.CylinderGeometry(0.16, 0.34, 4.4, 6),
        crown: spruceGeometry(),
        bare: new THREE.CylinderGeometry(0.6, 1, 1, 5),
        bush: new THREE.IcosahedronGeometry(0.9, 0),
      },
      mat: {
        trunk: new THREE.MeshStandardMaterial({ color: '#1e1814', roughness: 1 }),
        crown: new THREE.MeshStandardMaterial({ color: '#15302b', roughness: 1, side: THREE.DoubleSide, flatShading: true }),
        bare: new THREE.MeshStandardMaterial({ color: '#2a2520', roughness: 1 }),
        bush: new THREE.MeshStandardMaterial({ color: '#173a2c', roughness: 1, flatShading: true }),
      },
    }
  }, [])

  useEffect(
    () => () => {
      Object.values(res.geo).forEach((g) => g.dispose())
      Object.values(res.mat).forEach((m) => m.dispose())
    },
    [res],
  )

  return (
    <>
      {res.trunks.map((mats, i) => (
        <TileBatch key={`t${i}`} mats={mats} geometry={res.geo.trunk} material={res.mat.trunk} />
      ))}
      {res.crowns.map((mats, i) => (
        <TileBatch key={`c${i}`} mats={mats} geometry={res.geo.crown} material={res.mat.crown} />
      ))}
      {res.bare.map((mats, i) => (
        <TileBatch key={`b${i}`} mats={mats} geometry={res.geo.bare} material={res.mat.bare} />
      ))}
      {res.bushes.map((mats, i) => (
        <TileBatch key={`u${i}`} mats={mats} geometry={res.geo.bush} material={res.mat.bush} />
      ))}
    </>
  )
}

/** Old wooden railings along the forest road, the river road and the hill path. */
function Railings() {
  const res = useMemo(() => {
    const { posts, rails } = generateRailings()
    const postItems = posts.map((p) => {
      const y = heightAt(p.x, p.z)
      return { x: p.x, z: p.z, m: at(p.x, y + 0.55, p.z, 0.13, 1.1, 0.13) }
    })
    const railItems: { x: number; z: number; m: THREE.Matrix4 }[] = []
    for (const r of rails) {
      const ya = heightAt(r.ax, r.az)
      const yb = heightAt(r.bx, r.bz)
      for (const h of [1.0, 0.55]) {
        railItems.push({ x: r.ax, z: r.az, m: seg(r.ax, ya + h, r.az, r.bx, yb + h, r.bz, 0.07) })
      }
    }
    return {
      posts: tiles(postItems),
      rails: tiles(railItems),
      geo: new THREE.BoxGeometry(1, 1, 1),
      mat: new THREE.MeshStandardMaterial({ map: tex('boards', 0.3, 1), color: '#6e5e4c', roughness: 1 }),
    }
  }, [])
  useEffect(
    () => () => {
      res.geo.dispose()
      res.mat.dispose()
    },
    [res],
  )
  return (
    <>
      {res.posts.map((mats, i) => (
        <TileBatch key={`p${i}`} mats={mats} geometry={res.geo} material={res.mat} />
      ))}
      {res.rails.map((mats, i) => (
        <TileBatch key={`r${i}`} mats={mats} geometry={res.geo} material={res.mat} />
      ))}
    </>
  )
}

// ----------------------------------------------------------------- houses and lamps

const toProp = (h: (typeof HOUSES)[number]): Prop => ({
  id: h.id,
  x: h.x,
  z: h.z,
  w: h.w,
  d: h.d,
  h: h.h,
  color: h.color,
  solid: true,
})

function Houses() {
  const lightsOut = useGame((s) => s.fx.lightsOut)
  const items = useMemo(
    () =>
      HOUSES.map((h) => ({
        h,
        p: toProp(h),
        y: groundY(h.x, h.z),
        ry: h.faceX > 0 ? Math.PI / 2 : -Math.PI / 2,
      })),
    [],
  )
  return (
    <>
      {items.map(({ h, p, y, ry }) => (
        <group key={h.id} position={[0, y, 0]}>
          <House p={p} lit={h.lit && !lightsOut.includes(h.id)} ry={ry} light={false} />
        </group>
      ))}
    </>
  )
}

function Lamps() {
  const m = useMemo(() => {
    const poles: THREE.Matrix4[] = []
    const on: THREE.Matrix4[] = []
    const off: THREE.Matrix4[] = []
    const glow: THREE.Matrix4[] = []
    for (const l of LAMPS) {
      const y = groundY(l.x, l.z)
      poles.push(at(l.x, y + 1.6, l.z, 0.16, 3.2, 0.16))
      ;(l.on ? on : off).push(at(l.x, y + 3.3, l.z, 0.24, 0.32, 0.24))
      if (l.on) glow.push(at(l.x, y + 1.6, l.z, 1, 1, 1))
    }
    return { poles, on, off, glow }
  }, [])
  return (
    <>
      {/* soft cone of light in the mist under each lit lamp */}
      <Batch mats={m.glow}>
        <coneGeometry args={[1.5, 3.2, 16, 1, true]} />
        <meshBasicMaterial color="#ffcf8a" transparent opacity={0.035} depthWrite={false} blending={THREE.AdditiveBlending} side={THREE.DoubleSide} />
      </Batch>
      <Batch mats={m.poles}>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial map={tex('boards', 0.2, 1)} color="#6a5a48" roughness={1} />
      </Batch>
      <Batch mats={m.on}>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial color="#ffd48a" emissive="#ffaa44" emissiveIntensity={2.4} toneMapped={false} />
      </Batch>
      <Batch mats={m.off}>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial color="#0c1112" roughness={0.3} metalness={0.5} />
      </Batch>
    </>
  )
}

// ----------------------------------------------------------------- lights

const POOL = 3
const POOL_RANGE = 38

interface Source {
  x: number
  y: number
  z: number
  /** House whose light this is, so it can go out. */
  house: string
  power: number
  color: number
}

/**
 * Real lights are expensive and changing their number recompiles shaders, so
 * three lights are reused: each frame they move to the nearest glowing windows
 * or lamps. Everything else only glows.
 */
function LightPool() {
  const refs = useRef<(THREE.PointLight | null)[]>([])
  const sources = useMemo<Source[]>(() => {
    const out: Source[] = []
    for (const h of HOUSES) {
      if (!h.lit) continue
      out.push({ x: h.x + h.faceX * 4.6, y: groundY(h.x, h.z) + 1.9, z: h.z, house: h.id, power: 16, color: 0xffae5c })
    }
    for (const l of LAMPS) {
      if (l.on) out.push({ x: l.x, y: groundY(l.x, l.z) + 3.1, z: l.z, house: '', power: 12, color: 0xffcf8a })
    }
    return out
  }, [])
  const picked = useMemo(() => new Int16Array(POOL), [])

  useFrame(() => {
    const out = useGame.getState().fx.lightsOut
    for (let k = 0; k < POOL; k++) {
      let best = -1
      let bestD = POOL_RANGE * POOL_RANGE
      for (let i = 0; i < sources.length; i++) {
        let taken = false
        for (let q = 0; q < k; q++) if (picked[q] === i) taken = true
        if (taken) continue
        const s = sources[i]
        if (s.house && out.includes(s.house)) continue
        const dx = s.x - live.x
        const dz = s.z - live.z
        const d = dx * dx + dz * dz
        if (d < bestD) {
          bestD = d
          best = i
        }
      }
      picked[k] = best
      const light = refs.current[k]
      if (!light) continue
      if (best < 0) {
        light.intensity = 0
      } else {
        const s = sources[best]
        light.position.set(s.x, s.y, s.z)
        light.color.setHex(s.color)
        light.intensity = s.power
      }
    }
  })

  return (
    <>
      {Array.from({ length: POOL }, (_, i) => (
        <pointLight
          key={i}
          ref={(el) => {
            refs.current[i] = el
          }}
          intensity={0}
          distance={18}
          decay={1.6}
        />
      ))}
    </>
  )
}

// ----------------------------------------------------------------- weather

const RAIN_COUNT = 2600
const RAIN_AREA = 18
const RAIN_HEIGHT = 12
/** Drops are slanted streaks, like rain caught in a light. */
const STREAK = 0.55
const WIND = 0.16
const weather = newWeather()

/** Rain that falls only where the weather says it rains. The number of streaks follows the local intensity. */
function JourneyRain() {
  const ref = useRef<THREE.LineSegments>(null!)
  const mat = useRef<THREE.LineBasicMaterial>(null!)
  const positions = useMemo(() => {
    const r = rng(5)
    const a = new Float32Array(RAIN_COUNT * 6)
    for (let i = 0; i < RAIN_COUNT; i++) {
      const x = (r() - 0.5) * RAIN_AREA * 2
      const y = r() * RAIN_HEIGHT
      const z = (r() - 0.5) * RAIN_AREA * 2
      a.set([x, y, z, x - WIND, y - STREAK, z], i * 6)
    }
    return a
  }, [])

  useFrame(({ camera }, dt) => {
    const n = Math.floor(RAIN_COUNT * live.rain)
    const lines = ref.current
    lines.visible = n > 0
    if (n === 0) return
    const geo = lines.geometry
    geo.setDrawRange(0, n * 2)
    const p = geo.attributes.position.array as Float32Array
    const step = Math.min(dt, 0.05)
    const fall = 22 * step
    const drift = 22 * step * (WIND / STREAK)
    for (let i = 0; i < n; i++) {
      const o = i * 6
      let y = p[o + 1] - fall
      let x = p[o] + drift
      if (y < 0) {
        y += RAIN_HEIGHT
        x -= drift * (RAIN_HEIGHT / fall)
        if (x < -RAIN_AREA) x += RAIN_AREA * 2
        if (x > RAIN_AREA) x -= RAIN_AREA * 2
      }
      p[o] = x
      p[o + 1] = y
      p[o + 3] = x - WIND
      p[o + 4] = y - STREAK
    }
    geo.attributes.position.needsUpdate = true
    lines.position.set(camera.position.x, groundY(live.x, live.z), camera.position.z)
    mat.current.opacity = 0.18 + 0.32 * live.rain
  })

  return (
    <lineSegments ref={ref} frustumCulled={false} raycast={noRay}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <lineBasicMaterial ref={mat} color="#b4cdd2" transparent opacity={0.4} depthWrite={false} />
    </lineSegments>
  )
}

/** Reads the weather where the hero stands: fog distance, rain loudness and lightning. */
function Weather({ hemi }: { hemi: RefObject<THREE.HemisphereLight> }) {
  const scene = useThree((s) => s.scene)
  const audioClock = useRef(0)

  useFrame((_, dt) => {
    weatherAt(live.x, live.z, weather)
    const k = Math.min(1, dt * 1.5)
    live.rain += (weather.rain - live.rain) * k
    // The fog closes in for the signpost's pulse and the hill's bell (B10 Section 6: to 8 m).
    const pulse = performance.now() < useGame.getState().fx.fogUntil ? 8 : Infinity
    const fogTarget = Math.min(weather.fogFar, live.fogCap, pulse)
    live.fogFar += (fogTarget - live.fogFar) * k
    const fog = scene.fog as THREE.Fog | null
    if (fog) fog.far = live.fogFar

    audioClock.current += dt
    if (audioClock.current > 0.25) {
      audioClock.current = 0
      audio.setRain(live.rain)
    }

    // Lightning from the thunder reaction: a short bright flash, softer with reduce-motion.
    const { fx, reduceMotion } = useGame.getState()
    const since = performance.now() - fx.thunderAt
    let flash = 0
    if (fx.thunderAt > 0 && since < 600) {
      flash = reduceMotion ? (since < 300 ? 0.4 : 0) : since < 120 || (since > 220 && since < 360) ? 2.2 : 0
    }
    if (hemi.current) hemi.current.intensity = HEMI + flash
  })
  return null
}

// ----------------------------------------------------------------- scene

const HEMI = 1.7

export function Journey() {
  const hemi = useRef<THREE.HemisphereLight>(null!)
  return (
    <>
      <color attach="background" args={[SKY]} />
      <fog attach="fog" args={[SKY, 3, 55]} />
      {/* Night: cold teal light from the misty sky. The hero's lantern, windows and lamps add warm light. */}
      <hemisphereLight ref={hemi} args={['#6f9ea4', '#141c16', HEMI]} />
      <ambientLight intensity={0.1} />
      <directionalLight position={[-30, 50, -20]} color="#8fb4c0" intensity={0.45} />

      <Ground />
      <Bridge />
      <Forest />
      <Railings />
      <Houses />
      <Lamps />
      <LightPool />
      <JourneyRain />
      <Weather hemi={hemi} />
      <Shadow />
      <JourneyProps />
      <JourneyEvents />
      <Marker />
    </>
  )
}

