/**
 * Journey slice 10 (C1): which journey lamp posts are lit. Pure TypeScript, allocation-free.
 *
 * A lamp can be named by its own id or by its group (LAMP_GROUPS in journey.ts), so one
 * reaction can put out, light or flicker a whole street. `out` is the store's `fx.lightsOut`
 * and `on` its `fx.lightsOn`. A key that is out wins over a key that is on.
 */
import { LAMPS, type Lamp } from './journey'

export type LampFlags = Readonly<Record<string, true>>

/** Whether a lamp burns right now. */
export function lampLit(l: Lamp, flags: LampFlags, out: readonly string[], on: readonly string[]): boolean {
  if (out.includes(l.id) || out.includes(l.group)) return false
  return l.on || on.includes(l.id) || on.includes(l.group) || (l.onWhen !== undefined && !!flags[l.onWhen])
}

/** Lamps of a group, in the order they stand along the road (LAMPS order). */
export function lampsOf(group: string): Lamp[] {
  return LAMPS.filter((l) => l.group === group)
}

/** Every id a lamp reaction may name: lamp ids and group ids. */
export const LAMP_KEYS: ReadonlySet<string> = new Set([...LAMPS.map((l) => l.id), ...LAMPS.map((l) => l.group)])

/**
 * Brightness of a light (0..1) given whether it is lit and its flicker factor `f` (1 = steady,
 * from scene/fx flickerFactor). A dark lamp that flickers sputters into light instead.
 */
export function lampLevel(lit: boolean, flickering: boolean, f: number): number {
  if (!flickering) return lit ? 1 : 0
  return lit ? f : (1 - f) * 0.8
}
