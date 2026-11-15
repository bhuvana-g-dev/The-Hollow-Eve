/** Flicker factor for a light: 1 normally, rapid dips while a flicker fx is active. */
export function flickerFactor(now: number, until: number, reduce: boolean): number {
  if (now >= until) return 1
  if (reduce) return 0.55 + 0.25 * Math.sin(now / 250) // slow, low-contrast
  return Math.sin(now * 0.07) * Math.sin(now * 0.013) > 0.1 ? 1 : 0.08
}

/** Slow 0..1 pulse used to make pickups glow. */
export function pulse(t: number, reduce: boolean): number {
  return reduce ? 0.6 : 0.5 + 0.5 * Math.sin(t * 3)
}
