/**
 * A house built as a handful of merged meshes instead of 25 to 30 separate ones (task 2.6).
 *
 * Every box, plane and prism of a house is moved to its place and merged with the others that share
 * a look. Texture repeats are baked into the UVs and colours into vertex colours, so one material
 * per texture serves every house. The result is 5 to 9 draw calls per house, and the picture is the
 * same as before: the same shapes, textures, repeats and colours, only drawn in fewer batches.
 *
 * Pure geometry, no React. The caller owns (and disposes) the returned geometries. The materials are
 * shared by every house and live for the whole session.
 */
import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { tex, type TexName } from './textures'

export type PartKey =
  | 'wall'
  | 'stone'
  | 'shingles'
  | 'boards'
  | 'plain'
  | 'black'
  | 'glassFront'
  | 'glassSide'
  | 'brokenFront'
  | 'brokenSide'

/** Gable roof prism: ridge along x, slopes down to +z and -z. UVs in metres / 2. */
export function gableGeometry(w: number, d: number, h: number) {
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

// ----------------------------------------------------------------- the builder

const WHITE = new THREE.Color(1, 1, 1)
const tmpColor = new THREE.Color()

/** Collects shapes by look, then merges each look into one geometry. */
export class Parts {
  private lists = new Map<PartKey, THREE.BufferGeometry[]>()

  /**
   * Add a shape. `m` places it; (`ru`, `rv`) is the texture repeat the shape had as a material
   * setting, now baked into its UVs; `color` is the tint the material had, now a vertex colour.
   */
  add(key: PartKey, g: THREE.BufferGeometry, m: THREE.Matrix4, color?: string, ru = 1, rv = 1) {
    const uv = g.getAttribute('uv') as THREE.BufferAttribute
    if (ru !== 1 || rv !== 1) {
      for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * ru, uv.getY(i) * rv)
    }
    const c = color ? tmpColor.set(color) : WHITE
    const n = g.getAttribute('position').count
    const col = new Float32Array(n * 3)
    for (let i = 0; i < n; i++) {
      col[i * 3] = c.r
      col[i * 3 + 1] = c.g
      col[i * 3 + 2] = c.b
    }
    g.setAttribute('color', new THREE.BufferAttribute(col, 3))
    g.applyMatrix4(m)
    // Merging needs all shapes indexed or none: plane and box are indexed, the gable is not.
    const flat = g.index ? g.toNonIndexed() : g
    if (flat !== g) g.dispose()
    let list = this.lists.get(key)
    if (!list) this.lists.set(key, (list = []))
    list.push(flat)
  }

  box(key: PartKey, w: number, h: number, d: number, m: THREE.Matrix4, color?: string, ru = 1, rv = 1) {
    this.add(key, new THREE.BoxGeometry(w, h, d), m, color, ru, rv)
  }

  plane(key: PartKey, w: number, h: number, m: THREE.Matrix4, color?: string) {
    this.add(key, new THREE.PlaneGeometry(w, h), m, color)
  }

  /** One merged geometry per look that has any shape. */
  merge(): Partial<Record<PartKey, THREE.BufferGeometry>> {
    const out: Partial<Record<PartKey, THREE.BufferGeometry>> = {}
    for (const [key, list] of this.lists) {
      out[key] = list.length === 1 ? list[0] : mergeGeometries(list)!
      if (list.length > 1) list.forEach((g) => g.dispose())
    }
    this.lists.clear()
    return out
  }
}

const _e = new THREE.Euler()
const _q = new THREE.Quaternion()
const _p = new THREE.Vector3()
const _s = new THREE.Vector3(1, 1, 1)

/** Matrix for a shape at (x, y, z) turned by Euler (rx, ry, rz) (the order three's `rotation` prop uses). */
export function place(x: number, y: number, z: number, rx = 0, ry = 0, rz = 0) {
  _e.set(rx, ry, rz)
  _q.setFromEuler(_e)
  _p.set(x, y, z)
  return new THREE.Matrix4().compose(_p, _q, _s)
}

// ------------------------------------------------------------------- materials

/** One material per look, shared by every house. Vertex colours carry the tints. */
const base = { roughness: 1, vertexColors: true } as const
let shared: Record<PartKey, THREE.Material> | null = null

function textured(name: TexName, extra: THREE.MeshStandardMaterialParameters = {}) {
  return new THREE.MeshStandardMaterial({ ...base, map: tex(name, 1, 1), ...extra })
}

export function houseMaterials(): Record<PartKey, THREE.Material> {
  if (shared) return shared
  const dark = new THREE.MeshStandardMaterial({ vertexColors: true, color: '#0c1112', roughness: 0.2, metalness: 0.5 })
  const broken = textured('boards')
  shared = {
    wall: textured('clapboard'),
    stone: textured('stone'),
    shingles: textured('shingles', { side: THREE.DoubleSide }),
    boards: textured('boards'),
    plain: new THREE.MeshStandardMaterial({ ...base }),
    black: new THREE.MeshBasicMaterial({ vertexColors: true, color: '#000000' }),
    glassFront: dark, // replaced by the lit glass while the window burns (see litGlass)
    glassSide: dark,
    brokenFront: broken,
    brokenSide: broken,
  }
  return shared
}

let lit: THREE.Material | null = null
/** The glass of a lit window: warm, ignores tone mapping. */
export function litGlass(): THREE.Material {
  return (lit ??= new THREE.MeshStandardMaterial({
    vertexColors: true,
    color: '#ffd18a',
    emissive: '#ffae52',
    emissiveIntensity: 2.4,
    toneMapped: false,
  }))
}

// ------------------------------------------------------------------- windows

const FRAME = '#2a2018'

/**
 * A window in the house's frame: a frame box, glass, two mullions, and optionally two boards nailed
 * across it. `glass` and `boards` say which merged meshes they join, so a lit window can swap its glass.
 */
export function addWindow(
  parts: Parts,
  x: number,
  y: number,
  z: number,
  ry: number,
  glass: 'glassFront' | 'glassSide',
  boards?: 'brokenFront' | 'brokenSide',
) {
  const at = (lx: number, ly: number, lz: number, rz = 0) => place(x, y, z, 0, ry, 0).multiply(place(lx, ly, lz, 0, 0, rz))
  parts.box('plain', 1.0, 1.15, 0.08, at(0, 0, 0), FRAME)
  parts.plane(glass, 0.82, 0.97, at(0, 0, 0.045))
  parts.box('plain', 0.05, 0.97, 0.02, at(0, 0, 0.06), FRAME)
  parts.box('plain', 0.82, 0.05, 0.02, at(0, 0.05, 0.06), FRAME)
  if (boards) {
    ;[-0.2, 0.18].forEach((by, i) => {
      parts.box(boards, 1.2, 0.16, 0.04, at(0, by, 0.09, i ? 0.25 : -0.18), undefined, 0.5, 0.2)
    })
  }
}

// --------------------------------------------------------------------- houses

export interface HouseShape {
  w: number
  d: number
  h: number
  color: string
}

export interface HouseGeometry {
  geo: Partial<Record<PartKey, THREE.BufferGeometry>>
  /** Whether the right-hand porch rail sags and the right window is boarded when dark. */
  brokenSide: boolean
}

/**
 * The static parts of a village house in its own frame (front at +z). The window glass and the
 * boards over dark windows are kept apart, since they change when its light goes out:
 * `glassFront` is lit or dark, `brokenFront` shows only when dark, `brokenSide` likewise.
 */
export function buildHouse(p: HouseShape, door: string, noDoor: boolean, brokenSide: boolean): HouseGeometry {
  const parts = new Parts()
  const porch = 1.6
  const bodyD = p.d - porch
  const front = p.d / 2 - porch
  const roofH = 1.9
  const hw = p.w / 2

  // stone footing and body
  parts.box('stone', p.w + 0.1, 0.3, bodyD + 0.1, place(0, 0.15, -porch / 2), undefined, 3, 0.3)
  parts.box('wall', p.w, p.h, bodyD, place(0, p.h / 2 + 0.3, -porch / 2), p.color, p.w / 2.2, p.h / 1.6)
  parts.add('shingles', gableGeometry(p.w + 0.6, bodyD + 0.8, roofH), place(0, p.h + 0.3, -porch / 2))
  parts.box('stone', 0.6, 1.6, 0.6, place(hw * 0.5, p.h + 1.6, -porch / 2 - 0.6), undefined, 0.6, 1)

  // front: door and windows
  if (!noDoor) parts.box('boards', 1.0, 2.0, 0.08, place(0, 1.3, front + 0.03), door, 0.5, 1)
  addWindow(parts, -hw * 0.55, 1.75, front + 0.04, 0, 'glassFront')
  addWindow(parts, hw * 0.55, 1.75, front + 0.04, 0, 'glassFront', 'brokenFront')
  addWindow(parts, hw + 0.04, 1.75, -porch / 2, Math.PI / 2, 'glassSide', 'brokenSide')

  // porch: floor, posts, rail, balusters, awning
  parts.box('boards', p.w, 0.12, porch, place(0, 0.18, front + porch / 2), undefined, 3, 1)
  for (const x of [-hw + 0.15, -0.8, 0.8, hw - 0.15]) {
    parts.box('boards', 0.14, 2.3, 0.14, place(x, 1.35, p.d / 2 - 0.12), undefined, 0.2, 1)
  }
  for (const s of [-1, 1]) {
    parts.box('boards', hw - 0.9, 0.08, 0.06, place(s * (hw * 0.5 + 0.4), 0.95, p.d / 2 - 0.12, 0, 0, brokenSide && s > 0 ? 0.18 : 0), undefined, 1, 0.1)
    for (const dx of [0.3, 0.6, 0.9, 1.2, 1.5]) {
      parts.box('plain', 0.05, 0.7, 0.05, place(s * (0.8 + dx), 0.6, p.d / 2 - 0.12), '#4a3e30')
    }
  }
  parts.box('shingles', p.w + 0.2, 0.08, porch + 0.3, place(0, 2.55, front + porch / 2, 0.18, 0, 0), undefined, 2, 0.6)

  return { geo: parts.merge(), brokenSide }
}

/** The static parts of the abandoned house (front at +z; its door stays a separate, swinging mesh). */
export function buildAbandoned(p: HouseShape, front: number): Partial<Record<PartKey, THREE.BufferGeometry>> {
  const parts = new Parts()
  parts.box('stone', p.w + 0.1, 0.3, p.d + 0.1, place(0, 0.15, 0), undefined, 4, 0.3)
  parts.box('wall', p.w, p.h, p.d, place(0, p.h / 2 + 0.3, 0), p.color, p.w / 2.2, p.h / 1.6)
  // sagging roof
  parts.add('shingles', gableGeometry(p.w + 0.8, p.d + 0.8, 2.6), place(0, p.h + 0.3, 0, 0, 0, 0.04), '#9a9088')
  // boarded windows, upper and lower
  for (const x of [-2.9, 2.9]) for (const y of [1.8, 3.4]) addWindow(parts, x, y, front + 0.04, 0, 'glassFront', 'brokenFront')
  // doorway darkness, frame and steps
  parts.plane('black', 1.4, 2.2, place(0, 1.4, front + 0.01))
  parts.box('boards', 1.7, 0.14, 0.12, place(0, 2.6, front + 0.06), undefined, 0.5, 0.1)
  for (const x of [-0.78, 0.78]) parts.box('boards', 0.14, 2.3, 0.12, place(x, 1.45, front + 0.06), undefined, 0.2, 1)
  parts.box('stone', 2.2, 0.24, 0.7, place(0, 0.12, front + 0.35), undefined, 1.5, 0.3)
  // boards leaning against the wall
  ;[2.2, 2.45, 3.6].forEach((x, i) => {
    parts.box('boards', 0.2, 2.3, 0.05, place(x, 1.1, front + 0.35, -0.3, 0, (i - 1) * 0.12), undefined, 0.25, 1)
  })
  return parts.merge()
}
