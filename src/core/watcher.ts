/**
 * The watcher in Dunmere (story.md B10 Section 4, B16 N13 look-trigger). Pure TypeScript,
 * allocation-free.
 *
 * A small figure stands in the light of the street, facing the hero. When the hero comes
 * within 8 m, or looks at it for three seconds, it is gone. Twice more it stands farther on.
 * The first time it goes, the hero has noticed it (`j4_seen`).
 */
import { HOUSES, roadside } from './journey'

export const WATCHER = {
  near: 8,
  lookS: 3,
  /** Looking counts within this distance and this cone (cos of about 15 degrees). */
  lookRange: 35,
  lookCos: 0.965,
}

/** Where it stands: (205, -575) as B10, then twice farther along the street. Positions after the first are DRAFT. */
export const WATCHER_SPOTS: ReadonlyArray<{ x: number; z: number }> = [
  roadside('village2_street', -575, 1, -3.0),
  roadside('village2_street', -592, 1, -2.2),
  roadside('village2_street', -606, -1, -2.6),
]

/**
 * B10: when it goes, "wet small prints lead on". Each spot leaves a short trail of prints toward
 * where it stands next (the last one leads a few metres on up the street). `spot` is the spot
 * whose leaving reveals the print. Allocated once.
 */
export const WATCHER_PRINTS: ReadonlyArray<{ x: number; z: number; spot: number; yaw: number }> = (() => {
  const out: { x: number; z: number; spot: number; yaw: number }[] = []
  const COUNT = 6
  const STEP = 0.55
  WATCHER_SPOTS.forEach((s, i) => {
    const next = WATCHER_SPOTS[i + 1] ?? { x: s.x, z: s.z - 10 }
    const dx = next.x - s.x
    const dz = next.z - s.z
    const len = Math.hypot(dx, dz) || 1
    const ux = dx / len
    const uz = dz / len
    for (let k = 0; k < COUNT; k++) {
      const side = k % 2 === 0 ? 0.09 : -0.09 // left foot, right foot
      out.push({ x: s.x + ux * STEP * (k + 1) - uz * side, z: s.z + uz * STEP * (k + 1) + ux * side, spot: i, yaw: Math.atan2(ux, uz) })
    }
  })
  return out
})()

/**
 * Journey slice 10 (B10: "each time, as it leaves, the lit window or lamp it stood in flickers").
 * For each spot, the lights that flicker when it leaves: the pool of window light it stands in
 * (`watcher_<i>`), and any lit house whose front is within 12 m.
 */
export const WATCHER_LIGHTS: ReadonlyArray<readonly string[]> = WATCHER_SPOTS.map((s, i) => [
  `watcher_${i}`,
  ...HOUSES.filter((h) => h.lit && h.id.startsWith('v2_') && Math.hypot(h.x + h.faceX * 3 - s.x, h.z - s.z) < 12).map((h) => h.id),
])

export interface Watcher {
  /** Which spot it stands at now. WATCHER_SPOTS.length: gone for good. */
  index: number
  looked: number
}

export const newWatcher = (): Watcher => ({ index: 0, looked: 0 })

/**
 * Advance the watcher. (lookX, lookZ) is the unit direction the camera faces on the ground.
 * Returns the index of the spot it just left, or -1.
 */
export function stepWatcher(w: Watcher, heroX: number, heroZ: number, lookX: number, lookZ: number, dt: number): number {
  if (w.index >= WATCHER_SPOTS.length) return -1
  const s = WATCHER_SPOTS[w.index]
  const dx = s.x - heroX
  const dz = s.z - heroZ
  const d = Math.hypot(dx, dz)
  const looking = d < WATCHER.lookRange && d > 1e-6 && (dx * lookX + dz * lookZ) / d >= WATCHER.lookCos
  w.looked = looking ? w.looked + dt : 0
  if (d < WATCHER.near || w.looked >= WATCHER.lookS) {
    const left = w.index
    w.index++
    w.looked = 0
    return left
  }
  return -1
}
