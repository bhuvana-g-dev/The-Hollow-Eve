/**
 * The seated Quiet Ones in the dark windows of Hollowdene (story.md B12 Stages 6 and 7, R5,
 * B14 "Who is a Listener"). Pure TypeScript.
 *
 * They sit behind glass where no encounter is configured: they follow the hero with their
 * heads and never register a strike. Stage 7 adds two per house searched (2, 4, 6). After the
 * night (`n_survive`) every dark window briefly lights to show one, then goes dark. Silas sits
 * in his own window once his lamp has gone out (B4a, B13).
 */
import { WORLD } from './content'

export interface SitterWindow {
  house: string
  /** Centre of the window glass, on the street side. */
  x: number
  y: number
  z: number
  /** +1: the glass faces east (+x). -1: west. */
  face: 1 | -1
}

/** The village House draws its front windows 1.65 m either side of the front centre, 1.525 m out. */
const SIDE = 1.65
const OUT = 1.525
const SILL = 1.75

function windowsOf(id: string): SitterWindow[] {
  const p = WORLD.village.props.find((q) => q.id === id)!
  const face: 1 | -1 = p.x < 0 ? 1 : -1 // every village house faces the street (Village.tsx House)
  return [-1, 1].map((k) => ({ house: id, x: p.x + face * OUT, y: SILL, z: p.z + k * SIDE, face }))
}

/** The six dark windows, in the order they fill (two per house). The order is a DRAFT choice. */
export const SITTER_WINDOWS: readonly SitterWindow[] = ['dark_house_a', 'dark_house_b', 'dark_house_c'].flatMap(windowsOf)

/** Silas, in the window of his own house (`lit_house_b`) once its light has gone out. */
export const SILAS_WINDOW: SitterWindow = windowsOf('lit_house_b')[0]

export const SITTERS = {
  /** Added per house searched in Stage 7 (B12: "sitters 2, 4, 6"). */
  perHouse: 2,
  max: 6,
  /** How far a head leans toward the hero, at most, in metres. */
  lean: 0.12,
}

/**
 * Which of the six windows show a sitter.
 * - `count`: Stage 7's permanent sitters (two per house searched).
 * - `night`: Stage 6's silhouettes so far, appearing one by one. Shown only while `nightOver` is false.
 * - `flashing`: the flash after the night shows every window.
 */
export function sitterShown(i: number, count: number, flashing: boolean, night = 0, nightOver = true): boolean {
  if (flashing) return true
  if (i < Math.min(SITTERS.max, count)) return true
  return !nightOver && i < Math.min(SITTERS.max, night)
}

/**
 * Stage 6 (B12, n_answered): the Answer learned the hero's voice "and its Quiet Ones turn toward
 * the house". The seated heads lean toward the Keeper's House instead of after the hero, for
 * the rest of the night (they lean, never turn: owner decision on slice 9). Returns the z the
 * heads lean toward.
 */
export const KEEPER_Z = WORLD.village.props.find((q) => q.id === 'abandoned')!.z
export function leanTargetZ(heroZ: number, answered: boolean, nightOver: boolean): number {
  return answered && !nightOver ? KEEPER_Z : heroZ
}

/**
 * The two claimed people behind the lit windows (B12 Stage 6, "The windows"): D. Pell in house A
 * and I. Hallam in house C, each in a chair facing a small lamp, breathing. They sit in the front
 * window beside the "Look in the window" prompt. Flat silhouettes against the warm glass (owner
 * decision 2 on slice 9). Shown only while that house's lamp burns (decision 4: a lost Dorrit is
 * not shown in a window).
 */
export const LIT_WINDOWS: readonly SitterWindow[] = [windowsOf('lit_house_a')[1], windowsOf('lit_house_c')[1]]

/** "A hand moves slowly toward the lamp, every few seconds" (B12). Period and reach time, in seconds. DRAFT. */
export const HAND = { period: 6, reach: 2.4, hold: 0.8 }

/** How far the hand has moved toward the lamp at time `t` (0 rest .. 1 nearest). Still under reduce-motion. */
export function handReach(t: number, reduce: boolean): number {
  if (reduce) return 0
  const p = ((t % HAND.period) + HAND.period) % HAND.period
  const up = HAND.reach
  if (p < up) return 0.5 - 0.5 * Math.cos((Math.PI * p) / up)
  if (p < up + HAND.hold) return 1
  const down = p - up - HAND.hold
  if (down < up) return 0.5 + 0.5 * Math.cos((Math.PI * down) / up)
  return 0
}

/** Slow breathing: a small vertical scale. Exactly 1 under reduce-motion. */
export function breathScale(t: number, reduce: boolean): number {
  return reduce ? 1 : 1 + 0.02 * Math.sin(t * 1.3)
}

/** Sideways lean of a head toward the hero, along the facade (z), clamped. */
export function headLean(windowZ: number, heroZ: number): number {
  const d = (heroZ - windowZ) * 0.04
  return d > SITTERS.lean ? SITTERS.lean : d < -SITTERS.lean ? -SITTERS.lean : d
}
