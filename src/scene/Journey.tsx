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
  pastDryLine,
  weatherAt,
  type Lamp,
  type Pt,
} from '../core/journey'
import { INTERACT_POS, type Prop } from '../core/content'
import { OVERLOOK_FOG, STILL_DRY_R, nearBridge, riverStill } from '../core/cues'
import { lampLevel, lampLit } from '../core/lamps'
import { cues, flickerUntil } from '../state/cues'
import { live } from '../state/live'
import { useGame } from '../state/store'
import { flickerFactor } from './fx'
import { tex } from './textures'
import { Shadow } from './Shadow'
import { JourneyProps } from './JourneyProps'
import { JourneyEvents } from './JourneyEvents'
import { Marker } from './Marker'
import { useSettings } from '../state/settings'
import { Batch, House, at, deadTree, noRay, rng, seg } from './Village'
import { CULL_MARGIN, addCull, cullByDepth, removeCull, useDepthCull } from './cull'

/**
 * Dark teal night mist, as in the reference images. The fog is a little
 * lighter than the trees, so the forest reads as layers of dark silhouettes.
 */
const SKY = '#24474a'

// ---------------------------------------------------------------- terrain

const CELL = 6
const PAD = 40

/**
 * The ground is cut into square chunks of CHUNK cells (144 m) so the renderer can skip the ones out of
 * view. As one mesh it drew about 115k triangles in every view; in headless Chrome (task 2.6) that was
 * over a third of the 300k budget. The chunks share one set of vertices (and so one set of smooth
 * normals), so the surface and its lighting do not change; only the index lists differ.
 */
const CHUNK = 24

interface TerrainChunk {
  geo: THREE.BufferGeometry
  /** Bounding sphere in world space, also used by the distance culler. */
  x: number
  y: number
  z: number
  r: number
}

function buildTerrain(): TerrainChunk[] {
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
  // Normals come from the whole grid, so they match across chunk edges.
  const whole = new THREE.BufferGeometry()
  const posAttr = new THREE.BufferAttribute(pos, 3)
  const uvAttr = new THREE.BufferAttribute(uv, 2)
  whole.setAttribute('position', posAttr)
  whole.setAttribute('uv', uvAttr)
  const all = new Uint32Array(nx * nz * 6)
  let n = 0
  for (let j = 0; j < nz; j++) {
    for (let i = 0; i < nx; i++) {
      const a = j * (nx + 1) + i
      const b = (j + 1) * (nx + 1) + i
      const c = a + 1
      const d = b + 1
      all[n++] = a
      all[n++] = b
      all[n++] = c
      all[n++] = d
      all[n++] = c
      all[n++] = b
    }
  }
  whole.setIndex(new THREE.BufferAttribute(all, 1))
  whole.computeVertexNormals()
  const normAttr = whole.getAttribute('normal')

  const chunks: TerrainChunk[] = []
  for (let cj = 0; cj < nz; cj += CHUNK) {
    for (let ci = 0; ci < nx; ci += CHUNK) {
      const i1 = Math.min(nx, ci + CHUNK)
      const j1 = Math.min(nz, cj + CHUNK)
      const idx = new Uint32Array((i1 - ci) * (j1 - cj) * 6)
      let m = 0
      for (let j = cj; j < j1; j++) {
        for (let i = ci; i < i1; i++) {
          const a = j * (nx + 1) + i
          const b = (j + 1) * (nx + 1) + i
          idx[m++] = a
          idx[m++] = b
          idx[m++] = a + 1
          idx[m++] = b + 1
          idx[m++] = a + 1
          idx[m++] = b
        }
      }
      let lo = Infinity
      let hi = -Infinity
      for (let j = cj; j <= j1; j++) {
        for (let i = ci; i <= i1; i++) {
          const y = pos[(j * (nx + 1) + i) * 3 + 1]
          if (y < lo) lo = y
          if (y > hi) hi = y
        }
      }
      const box = new THREE.Box3(new THREE.Vector3(x0 + ci * CELL, lo, z0 + cj * CELL), new THREE.Vector3(x0 + i1 * CELL, hi, z0 + j1 * CELL))
      const sphere = box.getBoundingSphere(new THREE.Sphere())
      const geo = new THREE.BufferGeometry()
      // The attributes are shared. The bounds are set by hand because three would measure all of them.
      geo.setAttribute('position', posAttr)
      geo.setAttribute('normal', normAttr)
      geo.setAttribute('uv', uvAttr)
      geo.setIndex(new THREE.BufferAttribute(idx, 1))
      geo.boundingBox = box
      geo.boundingSphere = sphere
      chunks.push({ geo, x: sphere.center.x, y: sphere.center.y, z: sphere.center.z, r: sphere.radius })
    }
  }
  return chunks
}

function TerrainChunkMesh({ c, material }: { c: TerrainChunk; material: THREE.Material }) {
  const ref = useRef<THREE.Mesh>(null)
  useDepthCull(ref, c.x, c.y, c.z, c.r)
  // dispose={null}: the chunks share a material and their vertices; Ground disposes them once.
  return <mesh ref={ref} geometry={c.geo} material={material} raycast={noRay} dispose={null} />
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
  const terrainMat = useMemo(() => new THREE.MeshStandardMaterial({ map: tex('mud', 1, 1), color: '#4c5a50', roughness: 1 }), [])
  useEffect(
    () => () => {
      terrain.forEach((c) => c.geo.dispose())
      terrainMat.dispose()
    },
    [terrain, terrainMat],
  )
  const still = useGame((s) => riverStill(s.flags))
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
      {terrain.map((c, i) => (
        <TerrainChunkMesh key={i} c={c} material={terrainMat} />
      ))}
      <mesh geometry={roads} raycast={noRay}>
        <meshStandardMaterial map={tex('mud', 1, 1)} color="#8a7a64" roughness={0.95} side={THREE.DoubleSide} />
      </mesh>
      <mesh geometry={river} raycast={noRay}>
        {still ? (
          // B10 Section 5: perfectly still, holding a clear night sky that is not there (journey slice 10)
          <meshStandardMaterial color="#1e3a4a" emissive="#17303f" emissiveIntensity={0.7} roughness={0.02} metalness={0.25} side={THREE.DoubleSide} />
        ) : (
          <meshStandardMaterial color="#04100f" roughness={0.06} metalness={0.85} side={THREE.DoubleSide} />
        )}
      </mesh>
      {still && <RiverStars />}
    </>
  )
}

/** The clear sky's stars, mirrored on the still river around the bridge (B10 Section 5). Static. */
function RiverStars() {
  const positions = useMemo(() => {
    const r = rng(41)
    const cx = (BRIDGE.x0 + BRIDGE.x1) / 2
    const pts = RIVER_PTS.filter((p) => Math.hypot(p.x - cx, p.z - BRIDGE.z) < 90)
    const a = new Float32Array(160 * 3)
    for (let i = 0; i < 160; i++) {
      const p = pts[Math.floor(r() * pts.length)]
      const x = p.x + (r() - 0.5) * RIVER_HALF_WIDTH * 1.6
      const z = p.z + (r() - 0.5) * 6
      a.set([x, baseHeight(x, z) - 0.86, z], i * 3)
    }
    return a
  }, [])
  return (
    <points raycast={noRay}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial color="#dfe8ff" size={0.09} transparent opacity={0.85} depthWrite={false} />
    </points>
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

/**
 * Trees are grouped in square tiles so the renderer can skip tiles that are off screen. A tile is
 * drawn whole when any of it is in view, so a smaller tile wastes fewer triangles (task 2.2: at 80 m
 * the forest, bridge and hill views drew 415k to 478k triangles against a 300k budget).
 */
const TILE = 40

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
  // Hidden by the distance culler once the whole tile is deeper than the fog (see cull.ts).
  useEffect(() => {
    const mesh = ref.current
    const s = mesh.boundingSphere
    if (!s) return
    const e = addCull(mesh, s.center.x, s.center.y, s.center.z, s.radius)
    return () => removeCull(e)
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
        <CulledHouse key={h.id} p={p} y={y} ry={ry} lit={h.lit && !lightsOut.includes(h.id)} />
      ))}
    </>
  )
}

/** One house, hidden by the distance culler when it is deeper than the fog. */
function CulledHouse({ p, y, ry, lit }: { p: Prop; y: number; ry: number; lit: boolean }) {
  const ref = useRef<THREE.Group>(null)
  // The house stands within about half its diagonal of (x, z); 4 m more covers roof, chimney and porch.
  useDepthCull(ref, p.x, y + p.h / 2, p.z, Math.hypot(p.w, p.d) / 2 + 4 + p.h / 2)
  return (
    <group ref={ref} position={[0, y, 0]}>
      <House p={p} lit={lit} ry={ry} light={false} />
    </group>
  )
}

/**
 * Journey slice 10 (C1, C2): how bright each lamp is this frame, 0..1 (more while it flares).
 * Lit or not comes from the store (lightsOut, lightsOn, onWhen flags); flickers from cues.
 */
function lampBrightness(l: Lamp, now: number): number {
  const s = useGame.getState()
  const lit = lampLit(l, s.flags, s.fx.lightsOut, s.fx.lightsOn)
  const until = flickerUntil(l.id, l.group)
  return lampLevel(lit, now < until, flickerFactor(now, until, s.reduceFlicker))
}

const LAMP_ON = new THREE.Color(2.4, 1.7, 0.75)
const LAMP_OFF = new THREE.Color('#0c1112')
const GLOW_ON = new THREE.Color('#ffcf8a')
const GLOW_OFF = new THREE.Color(0, 0, 0)
const tmpColor = new THREE.Color()

/** Lamp heads and their glow cones, one instance per lamp, coloured by brightness every frame. */
function Lamps() {
  const heads = useRef<THREE.InstancedMesh>(null!)
  const glows = useRef<THREE.InstancedMesh>(null!)
  const m = useMemo(() => {
    const poles: THREE.Matrix4[] = []
    const head: THREE.Matrix4[] = []
    const glow: THREE.Matrix4[] = []
    for (const l of LAMPS) {
      const y = groundY(l.x, l.z)
      poles.push(at(l.x, y + 1.6, l.z, 0.16, 3.2, 0.16))
      head.push(at(l.x, y + 3.3, l.z, 0.24, 0.32, 0.24))
      glow.push(at(l.x, y + 1.6, l.z, 1, 1, 1))
    }
    return { poles, head, glow }
  }, [])
  const level = useMemo(() => new Float32Array(LAMPS.length).fill(-1), [])

  useLayoutEffect(() => {
    m.head.forEach((mat, i) => {
      heads.current.setMatrixAt(i, mat)
      heads.current.setColorAt(i, LAMP_OFF)
    })
    m.glow.forEach((mat, i) => {
      glows.current.setMatrixAt(i, mat)
      glows.current.setColorAt(i, GLOW_OFF)
    })
    heads.current.instanceMatrix.needsUpdate = true
    glows.current.instanceMatrix.needsUpdate = true
  }, [m])

  useFrame(() => {
    const now = performance.now()
    let changed = false
    for (let i = 0; i < LAMPS.length; i++) {
      const k = lampBrightness(LAMPS[i], now)
      if (k === level[i]) continue
      level[i] = k
      changed = true
      heads.current.setColorAt(i, tmpColor.copy(LAMP_OFF).lerp(LAMP_ON, Math.min(1, k)))
      glows.current.setColorAt(i, tmpColor.copy(GLOW_OFF).lerp(GLOW_ON, Math.min(1, k)))
    }
    if (changed) {
      if (heads.current.instanceColor) heads.current.instanceColor.needsUpdate = true
      if (glows.current.instanceColor) glows.current.instanceColor.needsUpdate = true
    }
  })

  return (
    <>
      {/* soft cone of light in the mist under each lit lamp (black, so invisible, when it is dark) */}
      <instancedMesh ref={glows} args={[undefined, undefined, LAMPS.length]} frustumCulled={false} raycast={noRay}>
        <coneGeometry args={[1.5, 3.2, 16, 1, true]} />
        <meshBasicMaterial color="#ffffff" transparent opacity={0.035} depthWrite={false} blending={THREE.AdditiveBlending} side={THREE.DoubleSide} />
      </instancedMesh>
      <Batch mats={m.poles}>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial map={tex('boards', 0.2, 1)} color="#6a5a48" roughness={1} />
      </Batch>
      <instancedMesh ref={heads} args={[undefined, undefined, LAMPS.length]} frustumCulled={false} raycast={noRay}>
        <boxGeometry args={[1, 1, 1]} />
        <meshBasicMaterial color="#ffffff" toneMapped={false} />
      </instancedMesh>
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
  /** Journey slice 10: the lamp whose light this is (it can go out, come on and flicker). */
  lamp: Lamp | null
  /** Journey slice 10: lit only once this flag is set (the gate lamp, j7_lamp). */
  flag?: string
  power: number
  color: number
}

/** This frame's brightness of a pooled light source, 0..1 (journey slice 10). */
function sourceLevel(s: Source, out: readonly string[], flags: Readonly<Record<string, true>>, now: number, reduce: boolean): number {
  if (s.lamp) return lampBrightness(s.lamp, now)
  if (s.flag && !flags[s.flag]) return 0
  if (s.house && out.includes(s.house)) return 0
  const id = s.house || s.flag || ''
  const until = flickerUntil(id)
  return now < until ? flickerFactor(now, until, reduce) : 1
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
      out.push({ x: h.x + h.faceX * 4.6, y: groundY(h.x, h.z) + 1.9, z: h.z, house: h.id, lamp: null, power: 16, color: 0xffae5c })
    }
    // Every lamp can light the road: some start dark and come on, others go out (journey slice 10).
    for (const l of LAMPS) {
      out.push({ x: l.x, y: groundY(l.x, l.z) + 3.1, z: l.z, house: '', lamp: l, power: 12, color: 0xffcf8a })
    }
    // The gate lamp, once lit with the matches (B10 Section 7).
    const g = INTERACT_POS.j7_lamp
    out.push({ x: g.x, y: g.y + 0.1, z: g.z, house: '', lamp: null, flag: 'j7_lamp', power: 12, color: 0xffcf8a })
    return out
  }, [])
  const picked = useMemo(() => new Int16Array(POOL), [])
  const levels = useMemo(() => new Float32Array(sources.length), [sources])

  useFrame(() => {
    const g = useGame.getState()
    const out = g.fx.lightsOut
    const now = performance.now()
    for (let i = 0; i < sources.length; i++) levels[i] = sourceLevel(sources[i], out, g.flags, now, g.reduceFlicker)
    for (let k = 0; k < POOL; k++) {
      let best = -1
      let bestD = POOL_RANGE * POOL_RANGE
      for (let i = 0; i < sources.length; i++) {
        let taken = false
        for (let q = 0; q < k; q++) if (picked[q] === i) taken = true
        if (taken) continue
        const s = sources[i]
        // A dark source is skipped, unless it is only dipping in a flicker (it keeps its light).
        if (levels[i] <= 0 && !(s.lamp && now < flickerUntil(s.lamp.id, s.lamp.group))) continue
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
        light.intensity = s.power * levels[best]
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

/** Low quality: the share of the fog distance that still draws (the last fifth is nearly fog colour). */
const LOW_DRAW = 0.8
const RAIN_COUNT = 2600
/** Low quality draws and moves half as many streaks. */
const RAIN_LOW = 0.5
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
    const n = Math.floor(RAIN_COUNT * live.rain * (useSettings.getState().quality === 'low' ? RAIN_LOW : 1))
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

  useFrame(({ camera }, dt) => {
    weatherAt(live.x, live.z, weather)
    const k = Math.min(1, dt * 1.5)
    // Journey slice 10: a `silence` thins the rain; the still river holds it off the bridge;
    // past the dry line before the gate it stops dead (B9, B10 Sections 3, 5, 7).
    const st = useGame.getState()
    const now = performance.now()
    let rain = weather.rain
    if (riverStill(st.flags) && nearBridge(live.x, live.z, STILL_DRY_R)) rain = 0
    const quietOn = now < cues.rainQuietUntil
    if (quietOn) rain *= cues.rainQuietTo
    if ((quietOn && cues.rainQuietTo === 0) || pastDryLine(live.x, live.z)) live.rain = rain
    else live.rain += (rain - live.rain) * k
    // The fog closes in for the signpost's pulse and the hill's bell (B10 Section 6: to 8 m).
    const pulse = now < st.fx.fogUntil ? 8 : Infinity
    // B10 Section 6: once the hero has looked down from the overlook, the fog parts there.
    const ov = INTERACT_POS.j6_view
    const parted = st.flags.j6_view && Math.hypot(live.x - ov.x, live.z - ov.z) < OVERLOOK_FOG.r
    const fogTarget = Math.min(parted ? OVERLOOK_FOG.far : weather.fogFar, live.fogCap, pulse)
    live.fogFar += (fogTarget - live.fogFar) * k
    const fog = scene.fog as THREE.Fog | null
    if (fog) fog.far = live.fogFar
    // Hide whole tiles, houses and ground chunks that the fog already covers (cull.ts). The low preset
    // also stops short of the fog's end, where objects are almost fog-coloured anyway.
    cullByDepth(camera, live.fogFar * (useSettings.getState().quality === 'low' ? LOW_DRAW : 1) + CULL_MARGIN)

    audioClock.current += dt
    if (audioClock.current > 0.25) {
      audioClock.current = 0
      audio.setRain(live.rain)
    }

    // Lightning from the thunder reaction: a short bright flash, one soft one with reduce-flicker (requirement 9.6).
    const { fx, reduceFlicker } = useGame.getState()
    const since = performance.now() - fx.thunderAt
    let flash = 0
    if (fx.thunderAt > 0 && since < 600) {
      flash = reduceFlicker ? (since < 300 ? 0.4 : 0) : since < 120 || (since > 220 && since < 360) ? 2.2 : 0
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

