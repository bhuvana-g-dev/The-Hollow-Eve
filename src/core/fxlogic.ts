/**
 * Small pure helpers for world reactions (slice 10). No React, three or DOM.
 */
import { REACTIONS, type Fx } from './content'

/**
 * The lightsOut entry that means "this house's curtains are closed" (the `curtain` Fx). Kept in
 * lightsOut so it is saved; the save keeps only ids of letters, digits and underscores.
 */
export const curtainKey = (houseId: string) => `curtain_${houseId}`

type IfFlag = Extract<Fx, { kind: 'ifFlag' }>

/** The effects an `ifFlag` runs right now: its own list if the flag is set, otherwise none. */
export function conditionalFx(fx: IfFlag, flags: Readonly<Record<string, true | undefined>>): Fx[] {
  return flags[fx.flag] ? fx.fx : []
}

/**
 * Every light that a set flag's reaction has put out for good, whether or not its delayed part had
 * run yet. A reaction such as `j2_board` puts its street lamps and curtains out one by one over
 * several seconds, on timers that a save does not keep. A game saved or quit in that window would
 * otherwise come back with the rest of them still lit, and nothing would ever put them out.
 * Endings are left out: their card is shown on resume, not the scene.
 */
export function settledLightsOut(flags: Readonly<Record<string, true | undefined>>): string[] {
  const out = new Set<string>()
  const walk = (list: readonly Fx[]) => {
    for (const fx of list) {
      if (fx.kind === 'lightOut' || fx.kind === 'lampOut') out.add(fx.id)
      else if (fx.kind === 'curtain') {
        out.add(fx.id)
        out.add(curtainKey(fx.id))
      } else if (fx.kind === 'after') walk(fx.fx)
      else if (fx.kind === 'ifFlag') walk(conditionalFx(fx, flags))
    }
  }
  for (const f of Object.keys(flags)) if (flags[f] && !f.startsWith('ending_')) walk(REACTIONS[f] ?? [])
  return [...out]
}

/** Every effect in a list, including those nested in `after` and `ifFlag` (for checks and tests). */
export function flattenFx(list: readonly Fx[], out: Fx[] = []): Fx[] {
  for (const fx of list) {
    out.push(fx)
    if (fx.kind === 'after' || fx.kind === 'ifFlag') flattenFx(fx.fx, out)
  }
  return out
}
