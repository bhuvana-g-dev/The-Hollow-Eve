/**
 * Small pure helpers for world reactions (slice 10). No React, three or DOM.
 */
import type { Fx } from './content'

type IfFlag = Extract<Fx, { kind: 'ifFlag' }>

/** The effects an `ifFlag` runs right now: its own list if the flag is set, otherwise none. */
export function conditionalFx(fx: IfFlag, flags: Readonly<Record<string, true | undefined>>): Fx[] {
  return flags[fx.flag] ? fx.fx : []
}

/** Every effect in a list, including those nested in `after` and `ifFlag` (for checks and tests). */
export function flattenFx(list: readonly Fx[], out: Fx[] = []): Fx[] {
  for (const fx of list) {
    out.push(fx)
    if (fx.kind === 'after' || fx.kind === 'ifFlag') flattenFx(fx.fx, out)
  }
  return out
}
