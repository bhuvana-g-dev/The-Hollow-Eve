/**
 * The hush rule (story.md B14). Pure TypeScript: no React, three or DOM.
 *
 * Vocabulary: a Listener HEARS a noise the hero makes, then APPROACHES the place it
 * heard it. The hero HUSHES (stands still, creeps, hoods the lamp) to avoid being heard.
 * Every function here mutates the objects it is given and allocates nothing, so the
 * scene can call them every frame.
 */

export type Noise = 'still' | 'creep' | 'walk' | 'sprint'

/** Base hearing radius in metres for each hero state (B14). */
export const BASE_RADIUS: Readonly<Record<Noise, number>> = { still: 1.5, creep: 3, walk: 5, sprint: 12 }
/** One-off noise at the hero: a door, a pickup, any interaction. */
export const BURST_RADIUS = 8
/** Lantern factor: open (the default) x1, hooded x0.6. */
export const HOODED = 0.6

/** Seconds inside a Listener's radius before it hears the hero. */
export const PRESENCE_S = 0.5
/** After registering a strike a Listener cannot register another for this long. */
export const COOLDOWN_S = 2
/** No two strikes are ever registered closer together than this, whichever Listener hears. */
export const GAP_S = 1
/** Seconds of quiet that forgive the oldest live strike. */
export const FORGIVE_S = 20
/** The third live strike is the soft fail. */
export const MAX_STRIKES = 3

export function heardRadius(noise: Noise, hooded: boolean, scale: number): number {
  return BASE_RADIUS[noise] * (hooded ? HOODED : 1) * scale
}

/** The hero's strike count and the timers that go with it. One per encounter. */
export interface Hush {
  /** Encounter clock in seconds. */
  t: number
  /** Live strikes, 0..2 (the third is a soft fail and clears them). */
  live: number
  /** Seconds the hero has been outside every Listener's radius since the last strike or forgiveness. */
  quiet: number
  lastStrike: number
}

export const newHush = (): Hush => ({ t: 0, live: 0, quiet: 0, lastStrike: -Infinity })

export function resetHush(h: Hush): void {
  h.t = 0
  h.live = 0
  h.quiet = 0
  h.lastStrike = -Infinity
}

/** One Listener's hearing state. */
export interface Ear {
  presence: number
  cooldownUntil: number
}

export const newEar = (): Ear => ({ presence: 0, cooldownUntil: -Infinity })

export function resetEar(e: Ear): void {
  e.presence = 0
  e.cooldownUntil = -Infinity
}

/** 0: nothing. 1: a strike was registered. 2: it was the third strike, a soft fail. */
export type StrikeResult = 0 | 1 | 2

function register(h: Hush, ear: Ear): 1 | 2 {
  ear.presence = 0
  ear.cooldownUntil = h.t + COOLDOWN_S
  h.lastStrike = h.t
  h.quiet = 0
  h.live++
  if (h.live >= MAX_STRIKES) {
    h.live = 0
    return 2
  }
  return 1
}

/**
 * Advance one Listener. `inside` means the hero is strictly closer than the Listener's
 * current radius. Call after `tickClock` for the same frame.
 */
export function tickEar(ear: Ear, h: Hush, inside: boolean, dt: number): StrikeResult {
  if (!inside || h.t < ear.cooldownUntil) {
    ear.presence = 0
    return 0
  }
  ear.presence += dt
  if (ear.presence < PRESENCE_S) return 0
  if (h.t - h.lastStrike < GAP_S) return 0 // waits: two strikes are never closer than 1 s
  return register(h, ear)
}

/** A one-off noise at the hero. Heard at once if the hero is inside BURST_RADIUS of the Listener. */
export function burstEar(ear: Ear, h: Hush, inside: boolean): StrikeResult {
  if (!inside || h.t < ear.cooldownUntil || h.t - h.lastStrike < GAP_S) return 0
  return register(h, ear)
}

/** Advance the encounter clock. Call once per frame, before the ears. */
export function tickClock(h: Hush, dt: number): void {
  h.t += dt
}

/**
 * The 20-second recovery. The quiet timer only runs while the hero is outside every
 * Listener's radius. Each time it reaches 20 s the oldest live strike is forgiven.
 * Call once per frame, after the ears.
 */
export function tickQuiet(h: Hush, dt: number, insideAny: boolean): void {
  if (h.live === 0) {
    h.quiet = 0
    return
  }
  if (insideAny) return
  h.quiet += dt
  if (h.quiet >= FORGIVE_S) {
    h.live--
    h.quiet = 0
  }
}

/** For the HUD: how far the oldest tick has faded, in `steps` equal steps (0 = fresh). */
export function recoveryStep(h: Hush, steps: number): number {
  if (h.live === 0) return 0
  return Math.min(steps - 1, Math.floor((h.quiet / FORGIVE_S) * steps))
}
