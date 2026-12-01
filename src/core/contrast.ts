/**
 * WCAG contrast arithmetic (task 2.8, requirement 12.5). Pure: used by tests/comfort.test.ts to
 * hold the paper palette to 4.5:1 for text and 3:1 for large text and for focus rings.
 * The colours the tests check are copies of the ones in src/styles (paper.css, hud.css), so a change there should be made in tests/comfort.test.ts too.
 */

export type Rgb = readonly [number, number, number]

/** `#rgb` or `#rrggbb` to 0..255 channels. */
export function hex(h: string): Rgb {
  const s = h.replace('#', '')
  const f = s.length === 3 ? s.replace(/./g, (c) => c + c) : s
  const n = parseInt(f, 16)
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255]
}

const lin = (c: number) => {
  const v = c / 255
  return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4
}

/** Relative luminance, 0 (black) to 1 (white). */
export function luminance([r, g, b]: Rgb): number {
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b)
}

/** Contrast ratio, 1 to 21. Order does not matter. */
export function contrastRatio(a: Rgb, b: Rgb): number {
  const la = luminance(a)
  const lb = luminance(b)
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05)
}

/** `fg` at `alpha` laid over `bg`. */
export function over(fg: Rgb, alpha: number, bg: Rgb): Rgb {
  const mix = (i: 0 | 1 | 2) => Math.round(fg[i] * alpha + bg[i] * (1 - alpha))
  return [mix(0), mix(1), mix(2)]
}

/** The ratio a text of this size needs: 3 for large text (24 px, or 18.66 px bold), otherwise 4.5. */
export function requiredRatio(px: number, bold = false): number {
  return px >= 24 || (px >= 18.66 && bold) ? 3 : 4.5
}
