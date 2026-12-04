/**
 * The journey from the girl's house to the hidden village.
 * Pure TypeScript: the road network, terrain height, weather, houses and the
 * map maths. The scene and the live map both read this one source of truth.
 *
 * Story source: .kiro/specs/horror-village-adventure/story.md ("Journey").
 * Coordinates are metres. x grows east, z grows south, so the journey runs
 * north (negative z) and east (positive x).
 */

export interface Pt {
  x: number
  z: number
}

export type Area = 'home' | 'village1' | 'forest' | 'village2' | 'river' | 'hill' | 'final'

// ------------------------------------------------------------- road network

interface RoadDef {
  id: string
  /** True for the marked route. Wrong branches are dead ends. */
  correct: boolean
  halfWidth: number
  area: Area
  ctrl: ReadonlyArray<readonly [number, number]>
}

/**
 * Main route first, in travel order (each section starts where the last one
 * ends), then the wrong branches. A branch starts on a control point of the
 * main route, so the two always connect.
 */
const ROAD_DEFS: RoadDef[] = [
  { id: 'home_road', correct: true, halfWidth: 2.6, area: 'home', ctrl: [[0, 0], [0, -40], [5, -80], [16, -118], [26, -150]] },
  { id: 'village1_street', correct: true, halfWidth: 4.2, area: 'village1', ctrl: [[26, -150], [30, -190], [38, -225], [42, -258]] },
  { id: 'forest_road', correct: true, halfWidth: 2.0, area: 'forest', ctrl: [[42, -258], [62, -292], [96, -330], [92, -378], [128, -420], [164, -458], [190, -500]] },
  { id: 'village2_street', correct: true, halfWidth: 4.0, area: 'village2', ctrl: [[190, -500], [194, -540], [204, -580], [214, -620]] },
  { id: 'river_road', correct: true, halfWidth: 2.2, area: 'river', ctrl: [[214, -620], [250, -640], [300, -650], [320, -650]] },
  { id: 'bridge', correct: true, halfWidth: 1.6, area: 'river', ctrl: [[320, -650], [340, -650]] },
  { id: 'hill_path', correct: true, halfWidth: 2.0, area: 'hill', ctrl: [[340, -650], [372, -690], [402, -742], [388, -790], [418, -832], [468, -850], [478, -902], [520, -932], [560, -950], [598, -962]] },
  { id: 'final_street', correct: true, halfWidth: 3.8, area: 'final', ctrl: [[598, -962], [604, -1000], [608, -1040], [608, -1080], [608, -1152]] },

  { id: 'w_town_west', correct: false, halfWidth: 2.0, area: 'village1', ctrl: [[30, -190], [-6, -196], [-44, -204], [-80, -198]] },
  { id: 'w_town_east', correct: false, halfWidth: 2.0, area: 'village1', ctrl: [[38, -225], [76, -230], [112, -222], [140, -236]] },
  { id: 'w_forest_west', correct: false, halfWidth: 1.8, area: 'forest', ctrl: [[96, -330], [56, -348], [14, -376], [-24, -424]] },
  { id: 'w_forest_east', correct: false, halfWidth: 1.8, area: 'forest', ctrl: [[128, -420], [170, -404], [216, -396], [258, -372]] },
  { id: 'w_village2_west', correct: false, halfWidth: 2.0, area: 'village2', ctrl: [[194, -540], [150, -546], [112, -570], [84, -612]] },
  { id: 'w_river_south', correct: false, halfWidth: 1.8, area: 'river', ctrl: [[250, -640], [244, -688], [226, -738], [200, -770]] },
  { id: 'w_hill_east', correct: false, halfWidth: 1.8, area: 'hill', ctrl: [[388, -790], [436, -772], [486, -764], [530, -780]] },
  { id: 'w_hill_west', correct: false, halfWidth: 1.8, area: 'hill', ctrl: [[478, -902], [440, -930], [404, -966], [392, -1010]] },
]

export interface Road {
  id: string
  correct: boolean
  halfWidth: number
  area: Area
  /** Smoothed centre line. */
  pts: Pt[]
}

/** Catmull-Rom through the control points, sampled about every `step` metres. */
export function sampleCurve(ctrl: ReadonlyArray<readonly [number, number]>, step: number): Pt[] {
  const n = ctrl.length
  const out: Pt[] = [{ x: ctrl[0][0], z: ctrl[0][1] }]
  for (let i = 0; i < n - 1; i++) {
    const p0 = ctrl[Math.max(i - 1, 0)]
    const p1 = ctrl[i]
    const p2 = ctrl[i + 1]
    const p3 = ctrl[Math.min(i + 2, n - 1)]
    const k = Math.max(1, Math.ceil(Math.hypot(p2[0] - p1[0], p2[1] - p1[1]) / step))
    for (let j = 1; j <= k; j++) {
      if (j === k) {
        out.push({ x: p2[0], z: p2[1] }) // land exactly on the control point
        continue
      }
      const t = j / k
      const t2 = t * t
      const t3 = t2 * t
      const cr = (a: number, b: number, c: number, d: number) =>
        0.5 * (2 * b + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t2 + (-a + 3 * b - 3 * c + d) * t3)
      out.push({ x: cr(p0[0], p1[0], p2[0], p3[0]), z: cr(p0[1], p1[1], p2[1], p3[1]) })
    }
  }
  return out
}

export const ROADS: Road[] = ROAD_DEFS.map((d) => ({
  id: d.id,
  correct: d.correct,
  halfWidth: d.halfWidth,
  area: d.area,
  pts: sampleCurve(d.ctrl, 4),
}))

// Flattened segments for fast, allocation-free nearest-road queries.
const SEG_COUNT = ROADS.reduce((n, r) => n + r.pts.length - 1, 0)
const SEG_AX = new Float64Array(SEG_COUNT)
const SEG_AZ = new Float64Array(SEG_COUNT)
const SEG_BX = new Float64Array(SEG_COUNT)
const SEG_BZ = new Float64Array(SEG_COUNT)
const SEG_HW = new Float64Array(SEG_COUNT)
const SEG_ROAD = new Int16Array(SEG_COUNT)
/** Metres along its road at the start of each segment. */
const SEG_CUM = new Float64Array(SEG_COUNT)
{
  let s = 0
  ROADS.forEach((r, ri) => {
    let cum = 0
    for (let i = 0; i < r.pts.length - 1; i++, s++) {
      SEG_AX[s] = r.pts[i].x
      SEG_AZ[s] = r.pts[i].z
      SEG_BX[s] = r.pts[i + 1].x
      SEG_BZ[s] = r.pts[i + 1].z
      SEG_HW[s] = r.halfWidth
      SEG_ROAD[s] = ri
      SEG_CUM[s] = cum
      cum += Math.hypot(r.pts[i + 1].x - r.pts[i].x, r.pts[i + 1].z - r.pts[i].z)
    }
  })
}

export interface Nearest {
  /** Index into ROADS. */
  road: number
  /** Closest point on that road's centre line. */
  x: number
  z: number
  /** Distance from the query point to that centre line. */
  dist: number
  halfWidth: number
  /** dist - halfWidth. Zero or less means the point is on the road. */
  clear: number
  /** Metres along that road's centre line, from its first point to the closest point. */
  along: number
}

export const newNearest = (): Nearest => ({ road: 0, x: 0, z: 0, dist: 0, halfWidth: 0, clear: 0, along: 0 })

/**
 * The road whose edge is closest to (px, pz). Writes into `out` and returns it.
 * Allocation-free, so it is safe to call every frame.
 */
export function nearestRoad(px: number, pz: number, out: Nearest): Nearest {
  let best = Infinity
  for (let i = 0; i < SEG_COUNT; i++) {
    const ax = SEG_AX[i]
    const az = SEG_AZ[i]
    const abx = SEG_BX[i] - ax
    const abz = SEG_BZ[i] - az
    const len2 = abx * abx + abz * abz
    let t = len2 > 0 ? ((px - ax) * abx + (pz - az) * abz) / len2 : 0
    t = t < 0 ? 0 : t > 1 ? 1 : t
    const qx = ax + abx * t
    const qz = az + abz * t
    const dx = px - qx
    const dz = pz - qz
    const d = Math.sqrt(dx * dx + dz * dz)
    const c = d - SEG_HW[i]
    if (c < best) {
      best = c
      out.road = SEG_ROAD[i]
      out.x = qx
      out.z = qz
      out.dist = d
      out.halfWidth = SEG_HW[i]
      out.clear = c
      out.along = SEG_CUM[i] + t * Math.sqrt(len2)
    }
  }
  return out
}

const SCRATCH = newNearest()

/** Is any road other than `roadIndex` within `r` metres of (px, pz)? Used to keep railings out of junctions. */
export function otherRoadNear(px: number, pz: number, roadIndex: number, r: number): boolean {
  for (let i = 0; i < SEG_COUNT; i++) {
    if (SEG_ROAD[i] === roadIndex) continue
    const ax = SEG_AX[i]
    const az = SEG_AZ[i]
    const abx = SEG_BX[i] - ax
    const abz = SEG_BZ[i] - az
    const len2 = abx * abx + abz * abz
    let t = len2 > 0 ? ((px - ax) * abx + (pz - az) * abz) / len2 : 0
    t = t < 0 ? 0 : t > 1 ? 1 : t
    const dx = px - (ax + abx * t)
    const dz = pz - (az + abz * t)
    if (dx * dx + dz * dz < (r + SEG_HW[i]) * (r + SEG_HW[i])) return true
  }
  return false
}

/** How far a point is from the nearest road edge (negative when on a road). */
export function roadClearance(x: number, z: number): number {
  return nearestRoad(x, z, SCRATCH).clear
}

/**
 * Keep a point on the road network. Off-road is dense forest or water, so a
 * point outside every corridor is moved to the nearest corridor edge. That
 * also makes the player slide along the edge instead of stopping.
 * Returns true when the point had to move.
 */
export function constrainToRoads(x: number, z: number, out: Pt): boolean {
  const n = nearestRoad(x, z, SCRATCH)
  if (n.clear <= 0) {
    out.x = x
    out.z = z
    return false
  }
  const k = (n.halfWidth - 0.02) / n.dist
  out.x = n.x + (x - n.x) * k
  out.z = n.z + (z - n.z) * k
  return true
}

// ------------------------------------------------------------- the route

const routeX: number[] = []
const routeZ: number[] = []
for (const r of ROADS) {
  if (!r.correct) continue
  r.pts.forEach((p, i) => {
    if (i === 0 && routeX.length > 0) return // shared junction point
    routeX.push(p.x)
    routeZ.push(p.z)
  })
}
const ROUTE_X = Float64Array.from(routeX)
const ROUTE_Z = Float64Array.from(routeZ)
const ROUTE_CUM = new Float64Array(ROUTE_X.length)
for (let i = 1; i < ROUTE_X.length; i++) {
  ROUTE_CUM[i] = ROUTE_CUM[i - 1] + Math.hypot(ROUTE_X[i] - ROUTE_X[i - 1], ROUTE_Z[i] - ROUTE_Z[i - 1])
}

/** Length of the marked route in metres. */
export const ROUTE_LENGTH = ROUTE_CUM[ROUTE_CUM.length - 1]

/** Route metres left from the route point nearest (x, z), plus the straight way to that point. */
function routeLeft(x: number, z: number): number {
  let best = Infinity
  let bi = 0
  for (let i = 0; i < ROUTE_X.length; i++) {
    const dx = x - ROUTE_X[i]
    const dz = z - ROUTE_Z[i]
    const d = dx * dx + dz * dz
    if (d < best) {
      best = d
      bi = i
    }
  }
  return ROUTE_LENGTH - ROUTE_CUM[bi] + Math.sqrt(best)
}

/** For each road: the route metres left from its first point (a wrong branch starts on the route). */
const ROAD_START_LEFT = ROADS.map((r) => routeLeft(r.pts[0].x, r.pts[0].z))

/**
 * Metres still to walk to the end. On the marked route that is the route left. On a wrong branch
 * the only way on is back along the branch to where it leaves the route (she cannot cut through
 * the forest), so the branch's own length back is added: the dead end is farther than its junction,
 * never nearer. Off every road, the straight way to the closest road is added too.
 */
export function distanceToGoal(x: number, z: number): number {
  const n = nearestRoad(x, z, SCRATCH)
  const road = ROADS[n.road]
  if (road.correct) return routeLeft(x, z)
  return ROAD_START_LEFT[n.road] + n.along + Math.max(0, n.clear)
}

/**
 * The point `ahead` metres further along the marked route from the route point nearest
 * (x, z). Writes into `out` and returns it. Allocation-free (the hill's Tall One, slice 6).
 */
export function routeAhead(x: number, z: number, ahead: number, out: Pt): Pt {
  let best = Infinity
  let bi = 0
  for (let i = 0; i < ROUTE_X.length; i++) {
    const dx = x - ROUTE_X[i]
    const dz = z - ROUTE_Z[i]
    const d = dx * dx + dz * dz
    if (d < best) {
      best = d
      bi = i
    }
  }
  const target = Math.min(ROUTE_LENGTH, ROUTE_CUM[bi] + ahead)
  let j = bi
  while (j < ROUTE_X.length - 1 && ROUTE_CUM[j + 1] < target) j++
  if (j >= ROUTE_X.length - 1) {
    out.x = ROUTE_X[ROUTE_X.length - 1]
    out.z = ROUTE_Z[ROUTE_Z.length - 1]
    return out
  }
  const seg = ROUTE_CUM[j + 1] - ROUTE_CUM[j]
  const t = seg > 0 ? (target - ROUTE_CUM[j]) / seg : 0
  out.x = ROUTE_X[j] + (ROUTE_X[j + 1] - ROUTE_X[j]) * t
  out.z = ROUTE_Z[j] + (ROUTE_Z[j + 1] - ROUTE_Z[j]) * t
  return out
}

/**
 * A point `off` metres past the edge of the road nearest (x, z), on the side (x, z) lies.
 * For things the hero can reach from a road that does not run north to south.
 */
export function offRoad(x: number, z: number, off: number): Pt {
  const n = nearestRoad(x, z, newNearest())
  const dx = x - n.x
  const dz = z - n.z
  const d = Math.hypot(dx, dz) || 1
  return { x: n.x + (dx / d) * (n.halfWidth + off), z: n.z + (dz / d) * (n.halfWidth + off) }
}

/** Is this point on the marked route (rather than a wrong branch)? */
export function onMarkedRoute(x: number, z: number): boolean {
  const n = nearestRoad(x, z, SCRATCH)
  return ROADS[n.road].correct
}

// ------------------------------------------------------------- places

export interface Place {
  id: string
  /** The owner's name for the stage. */
  name: string
  x: number
  z: number
  /** Step flag that is set once the player has got past this place. */
  flag: string | null
}

export const PLACES: Place[] = [
  { id: 'home', name: 'Her house', x: 0, z: 0, flag: null },
  { id: 'village1', name: 'First village', x: 34, z: -208, flag: 'j_village1' },
  { id: 'forest', name: 'Forest road', x: 92, z: -378, flag: 'j_forest' },
  { id: 'village2', name: 'Second village', x: 204, z: -580, flag: 'j_village2' },
  { id: 'river', name: 'River crossing', x: 330, z: -650, flag: 'j_river' },
  { id: 'hill', name: 'Hill path', x: 418, z: -832, flag: 'j_hill' },
  { id: 'final', name: 'Final destination', x: 608, z: -1140, flag: 'j_arrive' },
]

export interface StepZone extends Pt {
  flag: string
  r: number
}

/** Where each journey step is completed. All of them sit on the marked route. */
export const STEP_ZONES: StepZone[] = [
  { flag: 'j_leave', x: 0, z: -30, r: 7 },
  { flag: 'j_village1', x: 41, z: -252, r: 8 },
  { flag: 'j_forest', x: 190, z: -500, r: 8 },
  { flag: 'j_village2', x: 214, z: -616, r: 8 },
  { flag: 'j_river', x: 341, z: -650, r: 4 },
  { flag: 'j_hill', x: 598, z: -962, r: 9 },
  { flag: 'j_arrive', x: 608, z: -1140, r: 8 },
]

/**
 * A soft gate across the marked route at the end of a leg. It is solid until `until` is set, so the hero
 * cannot walk on past what the leg still needs from her (its mandatory sub-objectives) and end up at "0 m to
 * go" with the step undone and the missing thing far behind her. No fail and no damage: she is just held,
 * and the game says what is missing (`missingSubText(step, flags)`). Invisible. DRAFT: placement only.
 */
export interface LegGate extends Pt {
  id: string
  /** The journey step whose mandatory sub-objectives are named when the hero stands at the gate. */
  step: string
  /** The gate opens when this flag is set. */
  until: string
  /** Side of the square blocker in metres: wider than the road, so it cannot be walked around. */
  size: number
}
/** Legs that end in a gate. The bridge (j_river) is already shut by its missing planks. j_arrive ends at the Keeper's House. */
const GATED_STEPS = ['j_leave', 'j_village1', 'j_forest', 'j_village2', 'j_hill']
export const LEG_GATES: LegGate[] = [
  ...STEP_ZONES.filter((z) => GATED_STEPS.includes(z.flag)).map((z): LegGate => {
    const size = 2 * (ROADS[nearestRoad(z.x, z.z, newNearest()).road].halfWidth + 1.2)
    // Just past the step's zone, so the hero standing at the gate is still inside the zone (which says what is missing).
    const p = routeAhead(z.x, z.z, size / 2 + 0.4, { x: 0, z: 0 })
    return { id: `gate_${z.flag}`, step: z.flag, until: z.flag, x: p.x, z: p.z, size }
  }),
  // Hollowdene: held at the gate until the gate board is read and the gate lamp is lit (B10 Section 7).
  { id: 'gate_hollowdene', step: 'j_arrive', until: 'j7_lamp', ...roadside('final_street', -1010, 1, -3.8), size: 10 },
]
export const SPAWN = { x: 0, z: 0, yaw: 0 }
export const BOUNDS = { minX: -260, maxX: 860, minZ: -1240, maxZ: 120 }

// ------------------------------------------------------------- weather

interface Zone {
  x: number
  z: number
  r: number
  fade: number
}
interface RainZone extends Zone {
  level: number
}
interface FogZone extends Zone {
  far: number
}

/** Rain falls in some places and not in others. Edges fade out smoothly. */
export const RAIN_ZONES: RainZone[] = [
  { x: 0, z: -20, r: 55, fade: 70, level: 0.65 }, // home: the rainy night
  // Journey slice 10 (B10 Section 3): the rain falls hardest in the forest, from the fork on.
  { x: 96, z: -345, r: 40, fade: 45, level: 1 }, // the fork and the bend
  { x: 140, z: -420, r: 70, fade: 80, level: 1 }, // deep forest
  { x: 330, z: -650, r: 80, fade: 60, level: 0.92 }, // river crossing (a little less than the forest)
  // B10 Section 7: it rains up to the gate and stops dead at DRY_LINE; Hollowdene is dry (B11).
  { x: 600, z: -975, r: 22, fade: 30, level: 0.5 },
]

/**
 * B10 Section 7: "Rain stops dead at an invisible line a few metres before the gate: the ground
 * beyond is dry." North of this line on the final street there is no rain at all. Kept out of
 * `rainAt` (which fades smoothly everywhere) and applied by `weatherAt`.
 */
export const DRY_LINE = { z: -993, minX: 540 }

export function pastDryLine(x: number, z: number): boolean {
  return z < DRY_LINE.z && x > DRY_LINE.minX
}

export const FOG_BASE = 55
export const FOG_ZONES: FogZone[] = [
  { x: 0, z: -20, r: 40, fade: 60, far: 38 },
  { x: 130, z: -390, r: 60, fade: 120, far: 30 }, // closes in gradually along the forest road
  { x: 470, z: -880, r: 110, fade: 90, far: 20 }, // hill path
  { x: 610, z: -1075, r: 50, fade: 90, far: 26 }, // the hollow: wide fade, so the fog never changes fast along the street
]

export interface Weather {
  rain: number
  fogFar: number
}

export const newWeather = (): Weather => ({ rain: 0, fogFar: FOG_BASE })

export const smoothstep = (a: number, b: number, v: number) => {
  const t = Math.min(1, Math.max(0, (v - a) / (b - a)))
  return t * t * (3 - 2 * t)
}

export function rainAt(x: number, z: number): number {
  let level = 0
  for (const zone of RAIN_ZONES) {
    const d = Math.hypot(x - zone.x, z - zone.z)
    level = Math.max(level, zone.level * (1 - smoothstep(zone.r, zone.r + zone.fade, d)))
  }
  return level
}

export function fogFarAt(x: number, z: number): number {
  let far = FOG_BASE
  for (const zone of FOG_ZONES) {
    const d = Math.hypot(x - zone.x, z - zone.z)
    const w = 1 - smoothstep(zone.r, zone.r + zone.fade, d)
    far = Math.min(far, FOG_BASE + (zone.far - FOG_BASE) * w)
  }
  return far
}

export function weatherAt(x: number, z: number, out: Weather): Weather {
  out.rain = pastDryLine(x, z) ? 0 : rainAt(x, z)
  out.fogFar = fogFarAt(x, z)
  return out
}

// ------------------------------------------------------------- terrain

interface Bump {
  x: number
  z: number
  a: number
  s: number
}

/** One broad rise toward the hidden village, rolling hills in the forest, and a ring of hills around the village. */
const BUMPS: Bump[] = [
  { x: 620, z: -980, a: 34, s: 150 },
  // DRAFT: the ring of hills stands back from the village floor (plateau below), so the street can run on into it.
  { x: 750, z: -1090, a: 36, s: 30 },
  { x: 610, z: -1240, a: 40, s: 30 },
  { x: 466, z: -1090, a: 34, s: 28 },
  { x: 130, z: -330, a: 7, s: 40 },
  { x: 205, z: -440, a: 6, s: 35 },
  { x: -40, z: -300, a: 8, s: 50 },
  { x: 60, z: -470, a: 7, s: 45 },
]

/** The flat floor of the hollow where Hollowdene stands (the gate at z -1004 to the Keeper's House at z -1163). */
const PLATEAU = { x: 606, z: -1075, r0: 85, r1: 115, y: 34 }

/** The river, drawn through the bridge at (330, -650). */
export const RIVER_PTS: Pt[] = sampleCurve(
  [[338, -430], [326, -520], [334, -600], [330, -650], [332, -700], [322, -780], [330, -860], [340, -960]],
  6,
)
export const RIVER_HALF_WIDTH = 6.5
const RIVER_DEPTH = 1.6

export const BRIDGE = { x0: 320, x1: 340, z: -650, halfWidth: 2.0 }

/** Ground height before the river is cut into it. */
export function baseHeight(x: number, z: number): number {
  let h = 0
  for (const b of BUMPS) {
    const dx = x - b.x
    const dz = z - b.z
    h += b.a * Math.exp(-(dx * dx + dz * dz) / (2 * b.s * b.s))
  }
  const d = Math.hypot(x - PLATEAU.x, z - PLATEAU.z)
  const w = 1 - smoothstep(PLATEAU.r0, PLATEAU.r1, d)
  return h * (1 - w) + PLATEAU.y * w
}

function riverDistance(x: number, z: number): number {
  let best = Infinity
  for (let i = 0; i < RIVER_PTS.length - 1; i++) {
    const a = RIVER_PTS[i]
    const b = RIVER_PTS[i + 1]
    const abx = b.x - a.x
    const abz = b.z - a.z
    const len2 = abx * abx + abz * abz
    let t = len2 > 0 ? ((x - a.x) * abx + (z - a.z) * abz) / len2 : 0
    t = t < 0 ? 0 : t > 1 ? 1 : t
    const dx = x - (a.x + abx * t)
    const dz = z - (a.z + abz * t)
    const d = dx * dx + dz * dz
    if (d < best) best = d
  }
  return Math.sqrt(best)
}

/** Terrain height, with the river bed cut in. */
export function heightAt(x: number, z: number): number {
  const base = baseHeight(x, z)
  if (x < 280 || x > 390 || z > -400 || z < -990) return base // far from the river
  return base - RIVER_DEPTH * (1 - smoothstep(4, 9, riverDistance(x, z)))
}

export function onBridge(x: number, z: number): boolean {
  return x >= BRIDGE.x0 && x <= BRIDGE.x1 && Math.abs(z - BRIDGE.z) <= BRIDGE.halfWidth
}

/** Height the player stands on: the deck over the bridge, the terrain elsewhere. */
export function groundY(x: number, z: number): number {
  return onBridge(x, z) ? baseHeight(x, z) : heightAt(x, z)
}

// ------------------------------------------------------------- houses

export interface HouseSpec {
  id: string
  x: number
  z: number
  /** +1: the front faces east. -1: it faces west. */
  faceX: 1 | -1
  lit: boolean
  w: number
  d: number
  h: number
  color: string
}

const HOUSE_SIZE = 6
const HOUSE_RADIUS = 4.25 // circle around a 6 x 6 box

/** x of a street's centre line at a given z (streets run north to south). */
function streetX(roadId: string, z: number): number {
  const r = ROADS.find((q) => q.id === roadId)!
  for (let i = 0; i < r.pts.length - 1; i++) {
    const a = r.pts[i]
    const b = r.pts[i + 1]
    if ((a.z >= z && z >= b.z) || (b.z >= z && z >= a.z)) {
      const t = a.z === b.z ? 0 : (z - a.z) / (b.z - a.z)
      return a.x + (b.x - a.x) * t
    }
  }
  return r.pts[0].x
}

/**
 * A point just off the edge of a road, for things the hero can reach and touch.
 * `side` -1 is west of the centre line, +1 east. `off` is metres past the edge.
 * Only for roads that run north to south (z changes along the whole road).
 */
export function roadside(roadId: string, z: number, side: -1 | 1, off: number): Pt {
  const road = ROADS.find((r) => r.id === roadId)!
  return { x: streetX(roadId, z) + side * (road.halfWidth + off), z }
}

const COLORS = ['#6a5f56', '#57514c', '#524c47']

function street(
  prefix: string,
  roadId: string,
  zs: number[],
  isLit: (id: string, i: number) => boolean,
): HouseSpec[] {
  const road = ROADS.find((r) => r.id === roadId)!
  const out: HouseSpec[] = []
  zs.forEach((z, i) => {
    for (const side of [-1, 1] as const) {
      const x = streetX(roadId, z) + side * (road.halfWidth + 7.2)
      const id = `${prefix}_${side < 0 ? 'w' : 'e'}_${Math.abs(z)}`
      // Leave out a house that would sit on a side lane.
      if (roadClearance(x, z) < HOUSE_RADIUS) continue
      out.push({
        id,
        x,
        z,
        faceX: side < 0 ? 1 : -1,
        lit: isLit(id, i),
        w: HOUSE_SIZE,
        d: HOUSE_SIZE,
        h: 3.2,
        color: COLORS[(i + (side < 0 ? 0 : 1)) % COLORS.length],
      })
    }
  })
  return out
}

/** Which houses have a light on: a normal village, a nearly empty one, a quiet one. */
export const VILLAGE2_LIT = ['v2_w_528', 'v2_e_596']

/** DRAFT (layout only): the second row of Hollowdene's houses, 25 m either side of the street, facing it. */
const VILLAGE_ROW: HouseSpec[] = [-1030, -1048, -1066, -1084, -1102, -1120, -1138].flatMap((z, i) =>
  ([-1, 1] as const).map((side): HouseSpec => ({
    id: `hd_${side < 0 ? 'w' : 'e'}_${Math.abs(z)}`,
    x: 608 + side * 25,
    z,
    faceX: side < 0 ? 1 : -1,
    lit: false,
    w: HOUSE_SIZE,
    d: HOUSE_SIZE,
    h: 3.2,
    color: COLORS[(i + (side < 0 ? 0 : 1)) % COLORS.length],
  })),
)
/** The Keeper's House closes the street (story.md: it stands at the north end of Hollowdene). Faces south, to the street. DRAFT placement. */
export const KEEPERS_HOUSE = { x: 608, z: -1164, w: 9, d: 8, h: 4, color: '#463e38' }
/** The three claimed windows that stay lit when the festival dies (B10 Section 7). DRAFT: which houses. */
export const CLAIMED_HOUSES = ['hd_w_1120', 'hd_e_1084', 'fin_w_1132'] as const
export const HOUSES: HouseSpec[] = [
  {
    id: 'home_house',
    x: -10,
    z: -8,
    faceX: 1,
    lit: true,
    w: 7,
    d: 7,
    h: 3.4,
    color: '#6a5f56',
  },
  ...street('v1', 'village1_street', [-166, -178, -204, -216, -244], (_id, i) => i % 4 !== 3),
  ...street('v2', 'village2_street', [-512, -528, -556, -570, -596, -610], (id) => VILLAGE2_LIT.includes(id)),
  ...street('fin', 'final_street', [-992, -1008, -1034, -1050, -1074, -1096, -1114, -1132], (id) => id === 'fin_e_1034'),
  // DRAFT (layout only, no story): a second row of dark houses either side of the street, so the hollow reads as a village.
  ...VILLAGE_ROW,
]

// ------------------------------------------------------------- lamps

export interface Lamp {
  id: string
  x: number
  z: number
  /** Lit when the journey starts. */
  on: boolean
  /**
   * Journey slice 10 (C1): a set of lamps that a reaction can put out, light or flicker
   * together (`lightOut`, `lightOn`, `flicker` with this id). See LAMP_GROUPS.
   */
  group: string
  /** Lit for good once this flag is set (so a lamp lit by a reaction stays lit after a reload). */
  onWhen?: string
}

/** Lamp groups (journey slice 10). */
export const LAMP_GROUPS = ['home', 'v1_street', 'v2_street', 'bridge', 'final_street', 'forest_trail', 'hill_trail'] as const

function lamps(roadId: string, zs: number[], on: (z: number) => boolean, group: string): Lamp[] {
  const road = ROADS.find((r) => r.id === roadId)!
  return zs.map((z, i) => ({
    id: `${roadId}_lamp_${Math.abs(z)}`,
    x: streetX(roadId, z) + (i % 2 === 0 ? -1 : 1) * (road.halfWidth + 0.9),
    z,
    on: on(z),
    group,
  }))
}

export const LAMPS: Lamp[] = [
  { id: 'home_lamp', x: -4.6, z: -4, on: true, group: 'home' },
  ...lamps('village1_street', [-160, -186, -214, -240], () => true, 'v1_street'),
  // Dead lamps in the nearly empty village.
  ...lamps('village2_street', [-520, -548, -590], () => false, 'v2_street'),
  // B10 Section 5: the bridge lamps are dark until the planks are laid ("the bridge lamps come on").
  { id: 'bridge_lamp_w', x: 319, z: -647.4, on: false, group: 'bridge', onWhen: 'j5_bridge' },
  { id: 'bridge_lamp_e', x: 339, z: -654, on: false, group: 'bridge', onWhen: 'j5_bridge' },
  // The street lamp stands past the gate (z -1012), clear of the gate lamp j7_lamp at z -1001
  // (it used to stand at -1000, about 1 m from it). It dies with the festival lights (j7_lamp).
  // Past the gate the street lamps stand dark, one by one down to the Keeper's House (DRAFT: placement only).
  ...lamps('final_street', [-1012, -1040, -1070, -1100, -1130, -1148], (z) => z === -1012, 'final_street'),
]

/** Old lamp posts at long intervals on the forest road and hill path, so there is light to walk toward. */
function trailLamps(roadId: string, every: number, first: number, group: string) {
  const ri = ROADS.findIndex((r) => r.id === roadId)
  const road = ROADS[ri]
  let n = 0
  let walked = 0
  let next = first
  for (let i = 0; i < road.pts.length - 1; i++) {
    const a = road.pts[i]
    const b = road.pts[i + 1]
    const len = Math.hypot(b.x - a.x, b.z - a.z)
    if (len === 0) continue
    for (; next < walked + len; next += every) {
      const t = (next - walked) / len
      const px = a.x + (b.x - a.x) * t
      const pz = a.z + (b.z - a.z) * t
      if (otherRoadNear(px, pz, ri, 6)) continue
      const side = n % 2 === 0 ? 1 : -1
      const dx = (b.x - a.x) / len
      const dz = (b.z - a.z) / len
      const off = road.halfWidth + 0.9
      LAMPS.push({ id: `${roadId}_lamp_${n++}`, x: px - dz * side * off, z: pz + dx * side * off, on: true, group })
    }
    walked += len
  }
}
trailLamps('forest_road', 70, 30, 'forest_trail')
trailLamps('hill_path', 85, 40, 'hill_trail')

// ------------------------------------------------------------- trees

export interface Tree {
  x: number
  z: number
  s: number
  dead: boolean
}

interface TreeCfg {
  step: number
  rows: number
  scale: [number, number]
  dead: number
}

/** Dense, tall trees on the forest road; a few around the villages. */
const TREE_CFG: Record<Area, TreeCfg> = {
  home: { step: 5, rows: 2, scale: [0.9, 1.3], dead: 0.1 },
  village1: { step: 9, rows: 1, scale: [0.8, 1.1], dead: 0.3 },
  forest: { step: 2.4, rows: 8, scale: [1.6, 2.7], dead: 0.08 },
  village2: { step: 8, rows: 1, scale: [0.8, 1.1], dead: 0.5 },
  river: { step: 4, rows: 4, scale: [1, 1.6], dead: 0.2 },
  hill: { step: 2.8, rows: 6, scale: [1.3, 2.2], dead: 0.12 },
  final: { step: 6, rows: 2, scale: [1, 1.4], dead: 0.3 },
}

/**
 * Half the width of the band of trees `generateTrees` plants along a road of this area
 * (the outermost row's offset plus its jitter), or 0 where there are too few rows to read
 * as woodland. The full map draws this band so its forests match the scene.
 */
export function woodlandHalfWidth(road: Pick<Road, 'area' | 'halfWidth'>): number {
  const cfg = TREE_CFG[road.area]
  if (cfg.rows < 2) return 0
  return road.halfWidth + 1.8 + (cfg.rows - 1) * 3.4 + 2.6
}

export function mulberry32(seed: number) {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export const TREE_MIN_CLEARANCE = 1.4
const MAX_TREES = 16000

/**
 * True when (x, z) is within `margin` metres of the garden path from the step lamp to her front door
 * (B10 Section 1: the small prints run along it). No tree or bush grows here, so the prints can be seen.
 */
export function onHomePath(x: number, z: number, margin: number): boolean {
  const lamp = LAMPS.find((l) => l.id === 'home_lamp')
  const home = HOUSES.find((h) => h.id === 'home_house')
  if (!lamp || !home) return false
  const door = { x: home.x + home.faceX * (home.d / 2 - 1.5), z: home.z }
  const dx = door.x - lamp.x
  const dz = door.z - lamp.z
  const len2 = dx * dx + dz * dz
  const t = len2 === 0 ? 0 : Math.max(0, Math.min(1, ((x - lamp.x) * dx + (z - lamp.z) * dz) / len2))
  return Math.hypot(x - (lamp.x + dx * t), z - (lamp.z + dz * t)) < margin
}

/** Trees along every road, never on a road and never inside a house. */
export function generateTrees(seed = 7): Tree[] {
  const rand = mulberry32(seed)
  const out: Tree[] = []
  const n = newNearest()
  for (const road of ROADS) {
    const cfg = TREE_CFG[road.area]
    let walked = 0 // metres of this road already passed
    let next = 0 // where the next row of trees goes
    for (let i = 0; i < road.pts.length - 1; i++) {
      const a = road.pts[i]
      const b = road.pts[i + 1]
      const len = Math.hypot(b.x - a.x, b.z - a.z)
      if (len === 0) continue
      const dx = (b.x - a.x) / len
      const dz = (b.z - a.z) / len
      for (; next < walked + len; next += cfg.step) {
        const d = next - walked
        const px = a.x + dx * d
        const pz = a.z + dz * d
        for (const side of [-1, 1]) {
          for (let row = 0; row < cfg.rows; row++) {
            const off = road.halfWidth + 1.8 + row * 3.4 + rand() * 2.6
            const along = (rand() - 0.5) * cfg.step
            const x = px - dz * side * off + dx * along
            const z = pz + dx * side * off + dz * along
            const s = cfg.scale[0] + rand() * (cfg.scale[1] - cfg.scale[0])
            const dead = rand() < cfg.dead
            if (out.length >= MAX_TREES) continue
            if (nearestRoad(x, z, n).clear < TREE_MIN_CLEARANCE) continue
            if (HOUSES.some((h) => Math.abs(x - h.x) < h.w / 2 + 1.2 && Math.abs(z - h.z) < h.d / 2 + 1.2)) continue
            if (onHomePath(x, z, 3.5)) continue
            out.push({ x, z, s, dead })
          }
        }
      }
      walked += len
    }
  }
  return out
}

/** Walk along a road every `step` metres and call `at` with the point and the unit direction. */
function walkRoad(road: Road, step: number, at: (px: number, pz: number, dx: number, dz: number, along: number) => void) {
  let walked = 0
  let next = 0
  for (let i = 0; i < road.pts.length - 1; i++) {
    const a = road.pts[i]
    const b = road.pts[i + 1]
    const len = Math.hypot(b.x - a.x, b.z - a.z)
    if (len === 0) continue
    const dx = (b.x - a.x) / len
    const dz = (b.z - a.z) / len
    for (; next < walked + len; next += step) {
      const d = next - walked
      at(a.x + dx * d, a.z + dz * d, dx, dz, next)
    }
    walked += len
  }
}

export interface Bush {
  x: number
  z: number
  s: number
}

/** Low bushes and ferns lining the path edges, so the path reads as a real trail through the forest. */
export function generateUnderbrush(seed = 21): Bush[] {
  const rand = mulberry32(seed)
  const out: Bush[] = []
  const n = newNearest()
  for (const road of ROADS) {
    if (road.id === 'bridge') continue
    const wild = road.area === 'forest' || road.area === 'hill' || road.area === 'river'
    walkRoad(road, wild ? 1.3 : 3.5, (px, pz, dx, dz) => {
      for (const side of [-1, 1]) {
        if (rand() > (wild ? 0.85 : 0.4)) continue
        const off = road.halfWidth + 0.5 + rand() * (wild ? 3.5 : 1.5)
        const x = px - dz * side * off
        const z = pz + dx * side * off
        if (nearestRoad(x, z, n).clear < 0.35) continue
        if (HOUSES.some((h) => Math.abs(x - h.x) < h.w / 2 + 0.8 && Math.abs(z - h.z) < h.d / 2 + 0.8)) continue
        if (onHomePath(x, z, 2.5)) continue
        out.push({ x, z, s: 0.5 + rand() * 0.9 })
      }
    })
  }
  return out
}

export interface Rail {
  ax: number
  az: number
  bx: number
  bz: number
}

/** Roads that have old wooden railings on both sides, like the forest boardwalk in the reference. */
const RAILED = ['forest_road', 'hill_path', 'river_road']

/**
 * Railing posts and the rails between them. Railings run in sections with gaps,
 * and stop near junctions so every side road stays open.
 */
export function generateRailings(): { posts: Pt[]; rails: Rail[] } {
  const posts: Pt[] = []
  const rails: Rail[] = []
  ROADS.forEach((road, ri) => {
    if (!RAILED.includes(road.id)) return
    const off = road.halfWidth + 0.25
    const prev: (Pt | null)[] = [null, null]
    walkRoad(road, 2.4, (px, pz, dx, dz, along) => {
      // 34 m of railing, then a 14 m gap.
      const on = along % 48 < 34 && !otherRoadNear(px, pz, ri, 5)
      ;[-1, 1].forEach((side, k) => {
        if (!on) {
          prev[k] = null
          return
        }
        const p = { x: px - dz * side * off, z: pz + dx * side * off }
        posts.push(p)
        const q = prev[k]
        if (q) rails.push({ ax: q.x, az: q.z, bx: p.x, bz: p.z })
        prev[k] = p
      })
    })
  })
  return { posts, rails }
}

// ------------------------------------------------------------- map

export interface MapView {
  x: number
  z: number
  w: number
  h: number
}

/** The whole journey, with a margin. */
export const FULL_MAP_VIEW: MapView = { x: -170, z: -1190, w: 930, h: 1260 }

/** The window the small live map shows, centred on the player. */
export function followView(x: number, z: number, w: number, h: number): MapView {
  return { x: x - w / 2, z: z - h / 2, w, h }
}

/** SVG path data for a road's centre line. */
export function roadPath(r: Road): string {
  let d = ''
  for (let i = 0; i < r.pts.length; i++) {
    d += `${i === 0 ? 'M' : 'L'}${r.pts[i].x.toFixed(1)} ${r.pts[i].z.toFixed(1)}`
  }
  return d
}
