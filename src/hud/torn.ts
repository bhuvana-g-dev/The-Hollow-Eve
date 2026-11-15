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

/** Positions for blood drips under a title. Stable for a given seed. */
export function dripSpecs(seed: number, count = 4): { left: number; height: number; delay: number }[] {
  const rnd = mulberry32(seed)
  return Array.from({ length: count }, (_, i) => ({
    left: 8 + ((i + rnd() * 0.7) / count) * 80,
    height: 5 + rnd() * 11,
    delay: rnd() * 2.2,
  }))
}
