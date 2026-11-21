/**
 * Where the full map draws its hand-inked trees and hills. Pure TypeScript.
 *
 * Nothing here is invented scenery: tree marks are a thinned-out copy of the trees the
 * scene plants (`generateTrees`), and hill marks sit where the scene's terrain
 * (`baseHeight`) actually slopes. So the inked map still matches the world.
 */
import {
  BOUNDS,
  HOUSES,
  RIVER_HALF_WIDTH,
  RIVER_PTS,
  ROADS,
  baseHeight,
  mulberry32,
  nearestRoad,
  newNearest,
  roadClearance,
  woodlandHalfWidth,
  type Tree,
} from './journey'

export interface TreeMark {
  x: number
  z: number
  /** Crown radius in metres. */
  r: number
  dead: boolean
  /** Only drawn when zoomed in. The others form a sparser layer that reads from far out. */
  fine: boolean
}

export interface HillMark {
  x: number
  z: number
  /** Half the base width in metres. */
  r: number
  /** Steep slopes are drawn as peaks, gentle ones as rounded hills. */
  peak: boolean
  /** Only drawn when zoomed in (every other grid row and column is the sparse layer). */
  fine: boolean
}

/**
 * One mark per `cell` x `cell` metre square that holds trees: the first tree in it.
 * Keeps the woods readable (a few hundred marks instead of thousands of trees).
 */
export function treeMarks(trees: readonly Tree[], cell = 8, coarse = 24): TreeMark[] {
  const key = (x: number, z: number, c: number) => Math.floor((x + 4000) / c) * 100000 + Math.floor((z + 4000) / c)
  const seen = new Set<number>()
  const seenCoarse = new Set<number>()
  const out: TreeMark[] = []
  for (const t of trees) {
    const k = key(t.x, t.z, cell)
    if (seen.has(k)) continue
    seen.add(k)
    const kc = key(t.x, t.z, coarse)
    const fine = seenCoarse.has(kc)
    seenCoarse.add(kc)
    out.push({ x: t.x, z: t.z, r: 2.4 + t.s * 0.9, dead: t.dead, fine })
  }
  return out
}

export interface WildMark {
  x: number
  z: number
  /** Crown radius in metres. */
  r: number
}

/** Wild woods keep this far from houses, and this far past the river's banks. */
export const WILD_HOUSE_CLEAR = 14
export const WILD_RIVER_CLEAR = 5

/**
 * The deep woods beyond the roadside trees. Off the roads the world is dense forest (that is
 * what keeps her on them, see `constrainToRoads`), so the map fills that land with distant
 * trees. It leaves clear the roads and their own tree bands, the villages, the river and
 * the steep peaks. A jittered grid, so it is the same every time.
 */
export function wildWoods(seed = 23, step = 11): WildMark[] {
  const rand = mulberry32(seed)
  const n = newNearest()
  const out: WildMark[] = []
  for (let gz = BOUNDS.minZ; gz <= BOUNDS.maxZ; gz += step) {
    for (let gx = BOUNDS.minX; gx <= BOUNDS.maxX; gx += step) {
      const x = gx + (rand() - 0.5) * step * 0.9
      const z = gz + (rand() - 0.5) * step * 0.9
      const r = 3.2 + rand() * 1.8
      nearestRoad(x, z, n)
      const road = ROADS[n.road]
      const band = Math.max(woodlandHalfWidth(road), road.halfWidth + 6)
      if (n.dist < band + r) continue
      if (slopeAt(x, z) >= PEAK_SLOPE) continue
      if (riverDist(x, z) < RIVER_HALF_WIDTH + WILD_RIVER_CLEAR + r) continue
      if (HOUSES.some((h) => Math.hypot(h.x - x, h.z - z) < WILD_HOUSE_CLEAR + r)) continue
      out.push({ x, z, r })
    }
  }
  return out
}

/** Marks within `r` metres of (x, z): what a small map centred there can show. */
export function marksNear<T extends { x: number; z: number }>(marks: readonly T[], x: number, z: number, r: number): T[] {
  const r2 = r * r
  return marks.filter((m) => (m.x - x) * (m.x - x) + (m.z - z) * (m.z - z) <= r2)
}

/**
 * The centre the small map culls its marks around: her position snapped to a `cell` metre grid,
 * so the set of marks only changes after she has walked a fair way, not every frame.
 */
export function cullCentre(x: number, z: number, cell: number): { x: number; z: number } {
  return { x: Math.round(x / cell) * cell, z: Math.round(z / cell) * cell }
}

/** Steepness of the terrain at a point (rise per metre). */
export function slopeAt(x: number, z: number): number {
  const e = 2
  const gx = (baseHeight(x + e, z) - baseHeight(x - e, z)) / (2 * e)
  const gz = (baseHeight(x, z + e) - baseHeight(x, z - e)) / (2 * e)
  return Math.hypot(gx, gz)
}

/** Slope from which a hillside gets a mark, and from which it is a peak. */
export const HILL_SLOPE = 0.07
export const PEAK_SLOPE = 0.32
/** Hill marks keep at least this far from road edges, houses and the river. */
export const HILL_CLEAR = 9

function riverDist(x: number, z: number): number {
  let best = Infinity
  for (const p of RIVER_PTS) best = Math.min(best, Math.hypot(p.x - x, p.z - z))
  return best
}

/** Hill marks on a jittered grid over the world, only on real slopes and clear of everything walkable. */
export function hillMarks(seed = 11, step = 15): HillMark[] {
  const rand = mulberry32(seed)
  const out: HillMark[] = []
  for (let gz = BOUNDS.minZ, row = 0; gz <= BOUNDS.maxZ; gz += step, row++) {
    for (let gx = BOUNDS.minX, col = 0; gx <= BOUNDS.maxX; gx += step, col++) {
      const x = gx + (rand() - 0.5) * step * 0.8
      const z = gz + (rand() - 0.5) * step * 0.8
      const s = slopeAt(x, z)
      if (s < HILL_SLOPE) continue
      const r = Math.min(9, 4 + s * 12)
      if (roadClearance(x, z) < HILL_CLEAR + r) continue
      if (riverDist(x, z) < HILL_CLEAR + r + 6) continue
      if (HOUSES.some((h) => Math.hypot(h.x - x, h.z - z) < HILL_CLEAR + r)) continue
      out.push({ x, z, r, peak: s >= PEAK_SLOPE, fine: row % 2 === 1 || col % 2 === 1 })
    }
  }
  // Draw from the back (north) to the front, so nearer marks overlap farther ones.
  return out.sort((a, b) => a.z - b.z)
}
