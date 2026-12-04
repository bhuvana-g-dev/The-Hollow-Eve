/**
 * Dread on the Lamp Road: now and then a swarm of bats crosses the sky, and, once Wynne's note
 * has been read, the Tall One is sometimes glimpsed behind her. Pure TypeScript: no react, three
 * or DOM. Nothing here is a strike, a hazard or a story event. It is atmosphere only, and it
 * never happens with reduce-motion on.
 *
 * The Tall One behind her follows Wynne's note ("a tall one behind", story.md B10 Section 4) and
 * the existing `Shadow` rules: it appears behind her and is gone after 6 s or when she turns.
 */

/** How many bats in a swarm (the scene draws them as one instanced mesh). */
export const BAT_COUNT = 24

/** Seconds a swarm takes to cross, counting the last bat's stagger. */
export const SWARM_S = 8.5

/** Seconds of quiet at the start of the journey before the first swarm may come. */
export const FIRST_AFTER_S = 40

/** Seconds between swarms: a long, uneven gap, so they stay a surprise. */
export const SWARM_GAP_S = { min: 55, max: 120 } as const
/** Seconds between glimpses of the Tall One behind her. */
export const GLIMPSE_GAP_S = { min: 70, max: 140 } as const

/** A gap in seconds drawn from `range` with `rand` (0..1). */
export function gapIn(range: { min: number; max: number }, rand: () => number): number {
  return range.min + (range.max - range.min) * rand()
}

/** One swarm: where its path starts and which way it flies. Reused, never reallocated. */
export interface Swarm {
  /** Where the swarm's centre starts, in metres (the ground level is added by the scene). */
  x: number
  z: number
  /** Unit direction of travel on the ground. */
  dirX: number
  dirZ: number
  /** Unit direction across the path: the way she faces, so the bats weave toward her and away. */
  sideX: number
  sideZ: number
  /** Metres a second. */
  speed: number
  /** Varies each swarm: which bat does what. */
  seed: number
}

export const newSwarm = (): Swarm => ({ x: 0, z: 0, dirX: 0, dirZ: 0, sideX: 0, sideZ: 0, speed: 12, seed: 1 })

/**
 * Plan a swarm that crosses the sky in front of the hero, from her left to her right or the other
 * way, so it is seen. `yaw` is the camera yaw (the same convention as the player: the camera looks
 * along -(sin yaw, cos yaw)). Writes into `out`.
 */
export function planSwarm(camX: number, camZ: number, yaw: number, rand: () => number, out: Swarm): Swarm {
  const fx = -Math.sin(yaw)
  const fz = -Math.cos(yaw)
  // her right, looking along (fx, fz)
  const rx = -fz
  const rz = fx
  const dir = rand() < 0.5 ? 1 : -1
  const ahead = 16 + rand() * 12
  const half = 46
  out.dirX = rx * dir
  out.dirZ = rz * dir
  out.sideX = fx
  out.sideZ = fz
  out.x = camX + fx * ahead - out.dirX * half
  out.z = camZ + fz * ahead - out.dirZ * half
  out.speed = 11 + rand() * 4
  out.seed = 1 + Math.floor(rand() * 100000)
  return out
}

/** Where one bat is, and how its wings and body are set. Reused, never reallocated. */
export interface BatPose {
  x: number
  /** Metres above the ground under the hero. */
  y: number
  z: number
  /** The way it flies (radians about y, for a mesh that faces +z). */
  heading: number
  /** -1..1: wings up and down. */
  flap: number
  /** False before the bat enters and after it has gone. */
  active: boolean
}

export const newBatPose = (): BatPose => ({ x: 0, y: 0, z: 0, heading: 0, flap: 0, active: false })

/** A cheap, stable number in 0..1 for (index, salt, seed): the same bat always flies the same way. */
export function hash01(i: number, salt: number, seed: number): number {
  let h = Math.imul(i + 1, 374761393) ^ Math.imul(salt + 7, 668265263) ^ Math.imul(seed + 13, 2147483629)
  h = Math.imul(h ^ (h >>> 13), 1274126177)
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296
}

/**
 * Bat `i` at `t` seconds into swarm `s`. Each bat enters a little after the last, flies its own
 * line across the path, rises and drops, and veers. Writes into `out`.
 */
export function batAt(i: number, t: number, s: Swarm, out: BatPose): BatPose {
  const delay = hash01(i, 0, s.seed) * 2.2
  const u = t - delay
  const life = (SWARM_S - 2.2) // every bat flies for the same time once it has entered
  if (u < 0 || u > life) {
    out.active = false
    out.flap = 0
    return out
  }
  out.active = true
  const speed = s.speed * (0.85 + hash01(i, 1, s.seed) * 0.3)
  const lane = (hash01(i, 2, s.seed) - 0.5) * 18 // across the path, either side
  const baseY = 3 + hash01(i, 3, s.seed) * 8
  const ph = hash01(i, 4, s.seed) * 6.2832
  const along = speed * u
  const veer = Math.sin(u * 1.7 + ph) * 3.2
  out.x = s.x + s.dirX * along + s.sideX * (lane + veer)
  out.z = s.z + s.dirZ * along + s.sideZ * (lane + veer)
  out.y = baseY + Math.sin(u * 2.3 + ph * 1.7) * 1.4
  // facing along its flight, swinging with the veer
  out.heading = Math.atan2(s.dirX, s.dirZ) + Math.cos(u * 1.7 + ph) * 0.35
  out.flap = Math.sin(u * (19 + hash01(i, 5, s.seed) * 7) + ph)
  return out
}

/** What the director needs to know to decide whether atmosphere may start now. */
export interface AtmosphereContext {
  scene: string
  playing: boolean
  paused: boolean
  reduceMotion: boolean
  /** A panel is open, a staged moment or the walk out of the house is running, or the screen is fading. */
  busy: boolean
  /** Seconds since she began the journey scene. */
  sinceStartS: number
}

/** Bats may fly: on the road, in play, never with reduce-motion, and not after the first quiet spell. */
export function batsAllowed(c: AtmosphereContext): boolean {
  return c.scene === 'journey' && c.playing && !c.paused && !c.reduceMotion && !c.busy && c.sinceStartS >= FIRST_AFTER_S
}

/** Flags that bound the Tall One's glimpses: after Wynne's note, before the gate is passed. */
export function glimpseFlagsOk(flags: Readonly<Record<string, true>>): boolean {
  return !!flags.j4_note && !flags.j7_through
}

/** The Tall One may be glimpsed behind her: the same limits as the bats, and only between the flags above. */
export function glimpseAllowed(c: AtmosphereContext, flags: Readonly<Record<string, true>>): boolean {
  return batsAllowed(c) && glimpseFlagsOk(flags)
}

/** The caption when the swarm passes. DRAFT wording (owner request); listed in story.md. */
export const BATS_CAPTION = 'Wings, a great many, overhead.' // DRAFT
