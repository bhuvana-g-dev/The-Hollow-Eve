/** Seeded random in [0,1). The same seed always gives the same torn edge. */
export function mulberry32(seed: number): () => number {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/**
 * CSS `clip-path` polygon for a ripped sheet of paper: jagged top and bottom,
 * slightly uneven sides. Height-independent: vertical offsets are px from each edge.
 */
export function tornPolygon(seed: number, cols = 20): string {
  const rnd = mulberry32(seed)
  const pts: string[] = []
  for (let i = 0; i <= cols; i++) {
    const x = (i / cols) * 100
    const y = 2 + (i % 2 ? rnd() * 14 : rnd() * 4)
    pts.push(`${x.toFixed(1)}% ${y.toFixed(0)}px`)
  }
  for (let i = 1; i <= 4; i++) pts.push(`${(100 - rnd() * 3).toFixed(1)}% ${i * 20}%`)
  for (let i = cols; i >= 0; i--) {
    const x = (i / cols) * 100
    const y = 2 + (i % 2 ? rnd() * 18 : rnd() * 5)
    pts.push(`${x.toFixed(1)}% calc(100% - ${y.toFixed(0)}px)`)
  }
  for (let i = 4; i >= 1; i--) pts.push(`${(rnd() * 3).toFixed(1)}% ${i * 20}%`)
  return `polygon(${pts.join(',')})`
}

/**
 * CSS `clip-path` polygon for an old sheet with a fine deckled edge: every side wobbles by only
 * a few pixels, like the antique letter on the content-warning screen (src/hud/letterpaper.ts).
 * Height-independent, stable for a given seed.
 */
export function deckledPolygon(seed: number, cols = 36, rows = 10): string {
  const rnd = mulberry32(seed)
  const j = (max: number) => (rnd() * max).toFixed(1)
  const pts: string[] = []
  for (let i = 0; i <= cols; i++) pts.push(`${((i / cols) * 100).toFixed(1)}% ${j(3.2)}px`)
  for (let i = 1; i < rows; i++) pts.push(`calc(100% - ${j(2.6)}px) ${((i / rows) * 100).toFixed(1)}%`)
  for (let i = cols; i >= 0; i--) pts.push(`${((i / cols) * 100).toFixed(1)}% calc(100% - ${j(3.2)}px)`)
  for (let i = rows - 1; i >= 1; i--) pts.push(`${j(2.6)}px ${((i / rows) * 100).toFixed(1)}%`)
  return `polygon(${pts.join(',')})`
}

/** Positions for blood drips under a title. Stable for a given seed. */
export function dripSpecs(seed: number, count = 4): { left: number; height: number; delay: number }[] {
  const rnd = mulberry32(seed)
  return Array.from({ length: count }, (_, i) => ({
    left: 8 + ((i + rnd() * 0.7) / count) * 80,
    height: 5 + rnd() * 11,
    delay: rnd() * 2.2,
  }))
}
