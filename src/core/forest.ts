/**
 * "The Answering Wood" (story.md B10 Section 3, journey slice 10). Pure TypeScript,
 * allocation-free per step.
 *
 * When the hero knocks on the hollow tree (`j3_knock`):
 * 1. The knock is returned from every side (the `knock` sound, R1). Tam's own knocks stop.
 * 2. Every forest sound cuts out. For eight seconds there is only the hero's breathing.
 * 3. Then steps in the leaves, one beat behind the hero's, stopping when the hero stops.
 *    This lasts a while (DRAFT length) and then ends.
 * 4. From the end of the silence, the trail lamps ahead flicker out one by one as the hero
 *    walks toward them, as if something were stepping through each (Tam, B3a).
 *
 * Scripted atmosphere only (B14 "Repeat is not hear"): nothing here listens to the hero,
 * registers a strike or can fail. The moving check only decides whether a late step plays.
 */
import type { Noise } from './hush'
import { LAMPS, distanceToGoal } from './journey'

export const FOREST = {
  /** The knock-back circles for about this long before the wood goes silent. */
  silenceAtS: 4.6,
  /** B10: "For eight seconds there is only the hero's own breathing." */
  silenceS: 8,
  /** How long the late steps follow the hero after the silence. DRAFT ("for a while"). */
  stepsS: 45,
  /** One beat late, at most this often while the hero moves (as the hill, BEAT.everyS). */
  everyS: 0.9,
  /** A trail lamp goes when it is this many metres ahead of the hero along the route. */
  lampAheadM: 30,
  /** At least this long between two lamps, so they go one by one. */
  lampGapS: 1.2,
  /** How long a lamp flickers before it goes out (ms). */
  lampFlickerMs: 1400,
  /** Before the knock, Tam's tapping (three knocks and a pause) is heard within this distance of the tree. */
  tapRange: 40,
  /** Seconds between two rounds of tapping. */
  tapEveryS: 3.4,
}

/** The bend where the small prints lead (the j3_trail zone, B10). */
export const FOREST_BEND = { x: 92, z: -378 }

/** The forest road's trail lamps beyond the bend, nearest first. */
export const FOREST_LAMPS: readonly string[] = (() => {
  const bend = distanceToGoal(FOREST_BEND.x, FOREST_BEND.z)
  return LAMPS.filter((l) => l.group === 'forest_trail')
    .map((l) => ({ id: l.id, left: distanceToGoal(l.x, l.z) }))
    .filter((l) => l.left < bend)
    .sort((a, b) => b.left - a.left)
    .map((l) => l.id)
})()

/** Metres still to walk from each of FOREST_LAMPS (same order). */
export const FOREST_LAMP_LEFT: readonly number[] = FOREST_LAMPS.map((id) => {
  const l = LAMPS.find((q) => q.id === id)!
  return distanceToGoal(l.x, l.z)
})

export type ForestPhase = 'idle' | 'knock' | 'silence' | 'steps' | 'after' | 'done'

export interface Forest {
  phase: ForestPhase
  /** Seconds since the knock. */
  t: number
  /** When the next late step may play (seconds since the knock). */
  nextStep: number
  /** Index into FOREST_LAMPS of the next lamp to go. */
  lamp: number
  /** When the next lamp may go (seconds since the knock). */
  nextLamp: number
}

export const newForest = (): Forest => ({ phase: 'idle', t: 0, nextStep: 0, lamp: 0, nextLamp: 0 })

export function resetForest(f: Forest): void {
  f.phase = 'idle'
  f.t = 0
  f.nextStep = 0
  f.lamp = 0
  f.nextLamp = 0
}

/** The knock: the timeline starts. Knocking again later changes nothing (the prompt is gone anyway). */
export function startForest(f: Forest): void {
  if (f.phase !== 'idle') return
  resetForest(f)
  f.phase = 'knock'
}

/** What happened this frame. Written into a reused object. */
export interface ForestOut {
  /** The silence starts this frame. */
  silence: boolean
  /** The forest sounds come back this frame. */
  resume: boolean
  /** A leaf step one beat behind the hero plays this frame. */
  step: boolean
  /** Index into FOREST_LAMPS of a lamp that starts to flicker out this frame, or -1. */
  lamp: number
}

export const newForestOut = (): ForestOut => ({ silence: false, resume: false, step: false, lamp: -1 })

/**
 * Advance the timeline. `left` is the hero's distanceToGoal (metres still to walk), which
 * decides which lamps are ahead.
 */
export function stepForest(f: Forest, dt: number, noise: Noise, left: number, out: ForestOut): ForestOut {
  out.silence = false
  out.resume = false
  out.step = false
  out.lamp = -1
  if (f.phase === 'idle' || f.phase === 'done') return out
  f.t += dt
  const quietEnd = FOREST.silenceAtS + FOREST.silenceS
  if (f.phase === 'knock' && f.t >= FOREST.silenceAtS) {
    f.phase = 'silence'
    out.silence = true
  }
  if (f.phase === 'silence' && f.t >= quietEnd) {
    f.phase = 'steps'
    f.nextStep = f.t
    f.nextLamp = f.t
    out.resume = true
  }
  if (f.phase === 'steps' && f.t >= quietEnd + FOREST.stepsS) f.phase = 'after'
  if (f.phase === 'steps' && noise !== 'still' && f.t >= f.nextStep) {
    out.step = true
    f.nextStep = f.t + FOREST.everyS
  }
  if ((f.phase === 'steps' || f.phase === 'after') && f.lamp < FOREST_LAMPS.length && f.t >= f.nextLamp) {
    if (left - FOREST_LAMP_LEFT[f.lamp] < FOREST.lampAheadM) {
      out.lamp = f.lamp
      f.lamp++
      f.nextLamp = f.t + FOREST.lampGapS
    }
  }
  if (f.phase === 'after' && f.lamp >= FOREST_LAMPS.length) f.phase = 'done'
  return out
}

/**
 * Before the knock: how loud Tam's tapping is where the hero stands (0..1), falling off with
 * distance from the hollow tree. Zero once the hero has knocked.
 */
export function tapVolume(heroX: number, heroZ: number, treeX: number, treeZ: number, knocked: boolean): number {
  if (knocked) return 0
  const d = Math.hypot(heroX - treeX, heroZ - treeZ)
  if (d >= FOREST.tapRange) return 0
  const k = 1 - d / FOREST.tapRange
  return k * k
}
