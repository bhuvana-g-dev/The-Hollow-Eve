/**
 * Leaving home (Task 3, "Follow the route"). Pure TypeScript: no react, three or DOM.
 *
 * The hero walks to her bedroom door by herself, opens it, steps out and fades away. The
 * journey then begins on her doorstep and she walks a few metres up the street before the
 * player takes over. These functions give her pose at a time `t` (seconds), so the scene only
 * has to apply it. Nothing here is story: it is staging of the owner's "she leaves the house".
 */
import { SPAWN } from './journey'

/** Walking speed of the cutscene, the same as the player's walk (2 m/s). */
export const LEAVE_WALK = 2.0

/** The bedroom door in the south wall (src/scene/Room.tsx). */
export const ROOM_DOOR = { x: -1.7, z: 2.45 }
/** Where she stops to open it: just inside the room, in front of the door. */
export const STOOP = { x: ROOM_DOOR.x, z: 1.75 }
/** How far outside the wall she walks before the picture is gone. */
export const OUTSIDE_Z = 3.4

/** Seconds she faces the door before reaching for it. */
export const PAUSE_BEFORE = 0.35
/** Seconds the door takes to swing open. */
export const DOOR_S = 1.1
/** Seconds she waits for the door to finish before she steps through. */
export const PAUSE_AFTER = 0.15

/** The street part: she waits a moment, then walks this far up the road. */
export const STREET_WAIT = 0.6
export const STREET_LEN = 7

/** The pose written by `roomLeave` and `streetWalk`. One object is reused every frame. */
export interface Pose {
  x: number
  z: number
  /** The way she faces: 0 is north (negative z), the same as the player. */
  heading: number
  /** 0 shut .. 1 wide open. */
  door: number
  /** 0 arm down .. 1 reaching for the door handle. */
  reach: number
  walking: boolean
  /** True from the moment she is through the door: the screen should fade now. */
  fade: boolean
  /** True when the sequence is over. */
  done: boolean
}

export const newPose = (): Pose => ({ x: 0, z: 0, heading: 0, door: 0, reach: 0, walking: false, fade: false, done: false })

const clamp01 = (n: number) => Math.min(1, Math.max(0, n))
const smooth = (n: number) => n * n * (3 - 2 * n)
/** The heading that faces from (ax, az) to (bx, bz). */
const facing = (ax: number, az: number, bx: number, bz: number) => Math.atan2(-(bx - ax), -(bz - az))

/** Seconds from the start until she is at the stoop, for a hero who starts at (fx, fz). */
export function walkToDoorS(fx: number, fz: number): number {
  return Math.max(0.5, Math.hypot(STOOP.x - fx, STOOP.z - fz) / LEAVE_WALK)
}

/** Seconds the walk from the stoop to outside the wall takes. */
export const WALK_OUT_S = (OUTSIDE_Z - STOOP.z) / LEAVE_WALK

/** Total length of the room part, in seconds. */
export function roomLeaveS(fx: number, fz: number): number {
  return walkToDoorS(fx, fz) + PAUSE_BEFORE + DOOR_S + PAUSE_AFTER + WALK_OUT_S
}

/**
 * The hero at time `t` of the bedroom part, who began at (fx, fz). She walks to the stoop,
 * turns to the door, reaches out, the door swings open outward, and she walks through.
 * Writes into `out`.
 */
export function roomLeave(t: number, fx: number, fz: number, out: Pose): Pose {
  const south = Math.PI // faces +z
  const d1 = walkToDoorS(fx, fz)
  const tDoor = d1 + PAUSE_BEFORE
  const tOut = tDoor + DOOR_S + PAUSE_AFTER

  out.walking = false
  out.reach = 0
  out.fade = false
  out.done = false

  if (t < d1) {
    const k = clamp01(t / d1)
    out.x = fx + (STOOP.x - fx) * k
    out.z = fz + (STOOP.z - fz) * k
    out.heading = facing(fx, fz, STOOP.x, STOOP.z)
    out.door = 0
    out.walking = true
    return out
  }
  out.x = STOOP.x
  out.z = STOOP.z
  if (t < tOut) {
    // At the door: turn to it, reach, open.
    out.heading = south
    const open = clamp01((t - tDoor) / DOOR_S)
    out.door = smooth(open)
    out.reach = t < tDoor ? clamp01((t - d1) / PAUSE_BEFORE) : 1 - clamp01((t - tDoor - DOOR_S * 0.5) / (DOOR_S * 0.5))
    return out
  }
  // Through the door and out.
  const k = clamp01((t - tOut) / WALK_OUT_S)
  out.x = STOOP.x
  out.z = STOOP.z + (OUTSIDE_Z - STOOP.z) * k
  out.heading = south
  out.door = 1
  out.walking = k < 1
  out.fade = out.z > ROOM_DOOR.z + 0.2
  out.done = k >= 1
  return out
}

/**
 * The hero at time `t` of the street part: she stands on her doorstep a moment, then walks
 * north up the road. Writes into `out`.
 */
export function streetWalk(t: number, out: Pose): Pose {
  const k = clamp01((t - STREET_WAIT) / (STREET_LEN / LEAVE_WALK))
  out.x = SPAWN.x
  out.z = SPAWN.z - STREET_LEN * k
  out.heading = 0
  out.door = 0
  out.reach = 0
  out.walking = k > 0 && k < 1
  out.fade = false
  out.done = k >= 1
  return out
}
