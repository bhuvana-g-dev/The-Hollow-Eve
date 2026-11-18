/**
 * The paper lamp-boats on the river at Aske Bridge (story.md B10 Section 5). Pure TypeScript,
 * allocation-free per frame.
 *
 * Oriel floats three names down the underflow each night; the Answer turns them round, so they
 * drift UPSTREAM. They come from downstream (further along RIVER_PTS), pass under the bridge and
 * go on upstream, then start again downstream. Only lit while the hero is at the river.
 */
import { BRIDGE, RIVER_PTS, type Pt } from './journey'

const CUM: number[] = [0]
for (let i = 1; i < RIVER_PTS.length; i++) {
  CUM.push(CUM[i - 1] + Math.hypot(RIVER_PTS[i].x - RIVER_PTS[i - 1].x, RIVER_PTS[i].z - RIVER_PTS[i - 1].z))
}
export const RIVER_LENGTH = CUM[CUM.length - 1]

/** Distance along the river nearest a point. */
export function riverS(x: number, z: number): number {
  let best = Infinity
  let s = 0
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
    if (d < best) {
      best = d
      s = CUM[i] + Math.sqrt(len2) * t
    }
  }
  return s
}

/** The point at distance `s` along the river. Writes into `out`. */
export function riverAt(s: number, out: Pt): Pt {
  const c = Math.min(RIVER_LENGTH, Math.max(0, s))
  let i = 0
  while (i < CUM.length - 2 && CUM[i + 1] < c) i++
  const seg = CUM[i + 1] - CUM[i]
  const t = seg > 0 ? (c - CUM[i]) / seg : 0
  out.x = RIVER_PTS[i].x + (RIVER_PTS[i + 1].x - RIVER_PTS[i].x) * t
  out.z = RIVER_PTS[i].z + (RIVER_PTS[i + 1].z - RIVER_PTS[i].z) * t
  return out
}

const BRIDGE_S = riverS((BRIDGE.x0 + BRIDGE.x1) / 2, BRIDGE.z)

export const BOATS = {
  /** The three named boats (B10). The blank fourth is the one on the bank (`j5_boat`). */
  names: ['D. PELL', 'S. VARLEY', 'I. HALLAM'] as const,
  /** Metres per second, upstream (toward the start of RIVER_PTS). */
  speed: 0.35,
  /** Each run starts this far downstream of the bridge and ends this far upstream of it. */
  from: 45,
  to: 25,
  /** Spacing between the boats along the river, in metres. */
  gap: 14,
  bridgeS: BRIDGE_S,
}

/** Distance along the river of boat `i` after `t` seconds. Upstream is decreasing `s`. */
export function boatS(i: number, t: number): number {
  const run = BOATS.from + BOATS.to
  const travelled = (t * BOATS.speed + i * BOATS.gap) % run
  return BRIDGE_S + BOATS.from - travelled
}
