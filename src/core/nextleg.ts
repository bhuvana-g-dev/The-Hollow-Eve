/**
 * "Next: <place> · <n> m" on the full map. Pure TypeScript.
 *
 * A journey step is completed at a zone (STEP_ZONES) that is often well past the place's pin:
 * the forest zone is about 165 m of road beyond the forest pin, the hill zone about 250 m.
 * Measuring only to the pin made the number sit at 0 m for that whole stretch. So the leg has
 * two parts: on the way to the pin, the metres to the pin; once she is past it, the metres
 * left to the zone that completes the step (`inside`).
 */
import { PLACES, STEP_ZONES, distanceToGoal } from './journey'

export interface NextLeg {
  /** Index into PLACES of the first place she has not got past yet, or -1 when she has them all. */
  index: number
  /** Route metres to the pin, or (once `inside`) to the zone that completes the step. */
  metres: number
  /** She is past the pin but the step is not complete yet. */
  inside: boolean
}

export const newNextLeg = (): NextLeg => ({ index: -1, metres: 0, inside: false })

/** Route metres still to walk from each place's pin, and from the zone that completes its step. */
const PIN_LEFT = PLACES.map((p) => distanceToGoal(p.x, p.z))
const ZONE_LEFT = PLACES.map((p) => {
  const z = STEP_ZONES.find((q) => q.flag === p.flag)
  return z ? distanceToGoal(z.x, z.z) : PIN_LEFT[PLACES.indexOf(p)]
})

/** Where she stands on the way: writes into `out` and returns it. Allocation-free. */
export function nextLeg(x: number, z: number, flags: Readonly<Record<string, true>>, out: NextLeg): NextLeg {
  let idx = -1
  for (let i = 0; i < PLACES.length; i++) {
    const f = PLACES[i].flag
    if (f !== null && !flags[f]) {
      idx = i
      break
    }
  }
  out.index = idx
  out.metres = 0
  out.inside = false
  if (idx < 0) return out
  const left = distanceToGoal(x, z)
  if (left > PIN_LEFT[idx]) {
    out.metres = left - PIN_LEFT[idx]
  } else {
    out.inside = true
    out.metres = Math.max(0, left - ZONE_LEFT[idx])
  }
  return out
}
