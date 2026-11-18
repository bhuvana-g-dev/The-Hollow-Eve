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

/** Sideways lean of a head toward the hero, along the facade (z), clamped. */
export function headLean(windowZ: number, heroZ: number): number {
  const d = (heroZ - windowZ) * 0.04
  return d > SITTERS.lean ? SITTERS.lean : d < -SITTERS.lean ? -SITTERS.lean : d
}
