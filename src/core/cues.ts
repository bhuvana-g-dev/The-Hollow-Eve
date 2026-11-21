/**
 * Journey slice 10: small scripted cues on the road (story.md B10). Pure TypeScript.
 * None of these is detection (B14 "Repeat is not hear"): they only decide where a sound or a
 * picture plays. Nothing here can strike or fail the hero.
 */
import { BRIDGE, ROADS, nearestRoad, newNearest, type Pt } from './journey'

// ------------------------------------------------------------------ shrines

export interface Shrine extends Pt {
  /** The wrong branch (a "short way") whose dead end it stands at. */
  road: string
  /** Facing back up the lane (radians, three.js y rotation). */
  yaw: number
}

/**
 * B10: "every green side road is 'the short way', and each dead end holds a roadside shrine with
 * one lamp jar and a faint voice calling the false name". One shrine just past the end of every
 * wrong branch. The Tallow Green one (w_town_west) is the `j2_shrine` interactable.
 */
export const SHRINES: readonly Shrine[] = ROADS.filter((r) => !r.correct).map((r) => {
  const a = r.pts[r.pts.length - 2]
  const b = r.pts[r.pts.length - 1]
  const len = Math.hypot(b.x - a.x, b.z - a.z) || 1
  const ux = (b.x - a.x) / len
  const uz = (b.z - a.z) / len
  const off = r.halfWidth + 0.8
  return { road: r.id, x: b.x + ux * off, z: b.z + uz * off, yaw: Math.atan2(-ux, -uz) }
})

/** The faint voice plays when the hero comes this close to a shrine, once per visit. */
export const SHRINE_VOICE = { near: 7, rearm: 18 }

/** Index of the shrine within `r` metres of (x, z), or -1. */
export function shrineNear(x: number, z: number, r: number): number {
  for (let i = 0; i < SHRINES.length; i++) {
    const s = SHRINES[i]
    const dx = x - s.x
    const dz = z - s.z
    if (dx * dx + dz * dz < r * r) return i
  }
  return -1
}

// ------------------------------------------------------------------ looking

/**
 * Is the direction (lookX, lookZ) (a unit vector on the ground) within the cone `cos` of the
 * target, seen from (fromX, fromZ)? The same test as the watcher's look-trigger.
 */
export function facing(fromX: number, fromZ: number, lookX: number, lookZ: number, tx: number, tz: number, cos: number): boolean {
  const dx = tx - fromX
  const dz = tz - fromZ
  const d = Math.hypot(dx, dz)
  if (d < 1e-6) return true
  return (dx * lookX + dz * lookZ) / d >= cos
}

/** B10 Section 2: the chime stops mid-note when the hero turns away (or walks off). */
export const CHIME = { cos: 0.35, range: 9 }

// ------------------------------------------------------------------ Dunmere

const near = newNearest()
const V2 = ROADS.findIndex((r) => r.id === 'village2_street')

/**
 * B10 Section 4, the escalation: "The hero's footsteps echo, one beat late, then two echoes."
 * In Dunmere's street before `j_village2`: one late echo in the first half, two in the second.
 * 0 elsewhere. A scripted cue, not detection.
 */
export function dunmereEchoes(x: number, z: number, flags: Readonly<Record<string, true>>): 0 | 1 | 2 {
  if (flags.j_village2) return 0
  if (z > -505 || z < -622) return 0
  if (nearestRoad(x, z, near).road !== V2) return 0
  return z > -556 ? 1 : 2
}

/** One late echo, or two, at most this often while the hero walks (seconds). */
export const ECHO = { everyS: 0.9 }

// ------------------------------------------------------------------ the river

/**
 * B10 Section 5: "From the middle of the bridge the river goes perfectly still and reflects a
 * clear sky though it is raining." From laying the planks until the hero steps off the bridge.
 */
export function riverStill(flags: Readonly<Record<string, true>>): boolean {
  return !!flags.j5_bridge && !flags.j_river
}

/** While the river is still, no rain falls within this distance of the bridge's middle. */
export const STILL_DRY_R = 30

export function nearBridge(x: number, z: number, r: number): boolean {
  return Math.hypot(x - (BRIDGE.x0 + BRIDGE.x1) / 2, z - BRIDGE.z) < r
}

// ------------------------------------------------------------------ the overlook

/** B10 Section 6: "The fog parts" at the overlook once the hero has looked down (j6_view). */
export const OVERLOOK_FOG = { r: 30, far: 160 }
