import * as THREE from 'three'

/**
 * Lettering for the journey's boards (notice board, gate board, signpost, shelter carvings),
 * drawn once on a canvas and cached. The words come from DOCUMENTS (story.md B15); only the
 * look is decided here. Static: nothing is redrawn per frame.
 */

export type SignStyle = 'notice' | 'painted' | 'chalk' | 'carved'

interface SignSpec {
  key: string
  lines: readonly string[]
  /** Canvas size in pixels; keep the aspect of the plane it is drawn on. */
  w: number
  h: number
  style: SignStyle
}

const cache = new Map<string, THREE.CanvasTexture>()

function rng(seed: number) {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const seedOf = (s: string) => [...s].reduce((h, c) => Math.imul(h ^ c.charCodeAt(0), 16777619), 2166136261)

/** Largest font size (px) at which every line fits the width and all lines fit the height. */
function fitFont(c: CanvasRenderingContext2D, lines: readonly string[], family: string, w: number, h: number, lead: number) {
  let size = Math.floor(h / Math.max(1, lines.length) / lead)
  for (; size > 8; size--) {
    c.font = `${size}px ${family}`
    if (lines.every((l) => c.measureText(l).width <= w)) break
  }
  return size
}

function drawNotice(c: CanvasRenderingContext2D, s: SignSpec, r: () => number) {
  const { w, h } = s
  // Damp, yellowed paper with a darker rim and rain streaks.
  c.fillStyle = '#d6c6a0'
  c.fillRect(0, 0, w, h)
  const g = c.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.2, w / 2, h / 2, Math.max(w, h) * 0.7)
  g.addColorStop(0, 'rgba(0,0,0,0)')
  g.addColorStop(1, 'rgba(70,50,20,0.55)')
  c.fillStyle = g
  c.fillRect(0, 0, w, h)
  for (let i = 0; i < 14; i++) {
    const x = r() * w
    const sg = c.createLinearGradient(0, 0, 0, h)
    sg.addColorStop(0, 'rgba(60,45,20,0.25)')
    sg.addColorStop(1, 'rgba(60,45,20,0)')
    c.fillStyle = sg
    c.fillRect(x, r() * h * 0.3, 2 + r() * 6, h * (0.3 + r() * 0.6))
  }
  // Printed text: the first line is the heading.
  const pad = w * 0.07
  const body = s.lines.slice(1)
  c.fillStyle = '#1c140c'
  c.textAlign = 'center'
  c.textBaseline = 'top'
  const head = fitFont(c, [s.lines[0]], 'Georgia, "Times New Roman", serif', w - pad * 2, h * 0.16, 1)
  c.font = `bold ${head}px Georgia, "Times New Roman", serif`
  c.fillText(s.lines[0], w / 2, pad * 0.8)
  const top = pad * 0.8 + head * 1.35
  c.fillRect(pad * 1.5, top - head * 0.2, w - pad * 3, 3)
  const size = fitFont(c, body, 'Georgia, "Times New Roman", serif', w - pad * 2, h - top - pad * 0.6, 1.3)
  c.font = `${size}px Georgia, "Times New Roman", serif`
  body.forEach((l, i) => c.fillText(l, w / 2, top + i * size * 1.3))
  // Four rusty tacks.
  for (const [x, y] of [[pad * 0.5, pad * 0.5], [w - pad * 0.5, pad * 0.5], [pad * 0.5, h - pad * 0.5], [w - pad * 0.5, h - pad * 0.5]]) {
    c.fillStyle = '#4a2e18'
    c.beginPath()
    c.arc(x, y, Math.max(3, w * 0.012), 0, Math.PI * 2)
    c.fill()
  }
}

/** Letters painted on weathered boards (the gate board, the signpost's arm). */
function drawPainted(c: CanvasRenderingContext2D, s: SignSpec, r: () => number) {
  const { w, h } = s
  c.fillStyle = '#6e5c44'
  c.fillRect(0, 0, w, h)
  const planks = Math.max(1, Math.round(h / (w * 0.22)))
  for (let i = 0; i < planks; i++) {
    const v = 90 + r() * 25
    c.fillStyle = `rgb(${v + 6},${v - 6},${v - 26})`
    c.fillRect(0, (i * h) / planks + 2, w, h / planks - 4)
    for (let k = 0; k < 10; k++) {
      c.strokeStyle = `rgba(30,18,8,${0.1 + r() * 0.2})`
      c.lineWidth = 1 + r()
      const y = (i + r()) * (h / planks)
      c.beginPath()
      c.moveTo(0, y)
      c.bezierCurveTo(w * 0.3, y + (r() - 0.5) * 6, w * 0.7, y + (r() - 0.5) * 6, w, y)
      c.stroke()
    }
  }
  const pad = w * 0.06
  c.textAlign = 'center'
  c.textBaseline = 'middle'
  const fam = 'Georgia, "Times New Roman", serif'
  // Each line as large as its row allows, so short headings read from the road.
  const row = (h - pad * 2) / s.lines.length
  s.lines.forEach((l, i) => {
    if (!l) return
    const size = Math.min(fitFont(c, [l], fam, w - pad * 2, row, 1.15), Math.floor(row / 1.15))
    c.font = `${i === 0 ? 'bold ' : ''}${size}px ${fam}`
    c.fillStyle = 'rgba(232,224,204,0.85)' // old white paint, flaking
    c.fillText(l, w / 2, pad + (i + 0.5) * row)
  })
  // Flaked paint.
  for (let i = 0; i < 260; i++) {
    c.fillStyle = `rgba(80,62,40,${0.4 + r() * 0.5})`
    c.fillRect(r() * w, r() * h, 1 + r() * 4, 1 + r() * 3)
  }
}

/** White chalk on dark wood, in a child's hand (the signpost, Tam). Transparent background. */
function drawChalk(c: CanvasRenderingContext2D, s: SignSpec, r: () => number) {
  const { w, h } = s
  const pad = w * 0.06
  const fam = '"Reenie Beanie", "Comic Sans MS", cursive'
  c.textAlign = 'center'
  c.textBaseline = 'middle'
  const size = fitFont(c, s.lines, fam, w - pad * 2, h - pad * 2, 1.05)
  c.font = `${size}px ${fam}`
  const total = s.lines.length * size * 1.05
  s.lines.forEach((l, i) => {
    const y = h / 2 - total / 2 + (i + 0.5) * size * 1.05
    c.fillStyle = 'rgba(236,232,220,0.9)'
    c.fillText(l, w / 2 + (r() - 0.5) * 4, y)
  })
  // Chalk grain: rub holes in the letters.
  c.globalCompositeOperation = 'destination-out'
  for (let i = 0; i < (w * h) / 60; i++) {
    c.fillStyle = `rgba(0,0,0,${0.3 + r() * 0.6})`
    c.fillRect(r() * w, r() * h, 1 + r() * 2, 1)
  }
  c.globalCompositeOperation = 'source-over'
}

/**
 * Names cut into old wood (the pilgrims' shelter). Hundreds of scratched marks, the oldest struck
 * through; then the given lines, cut fresh and legible. Transparent background.
 */
function drawCarved(c: CanvasRenderingContext2D, s: SignSpec, r: () => number) {
  const { w, h } = s
  const fam = 'Georgia, "Times New Roman", serif'
  c.textBaseline = 'middle'
  // Illegible old names: rows of short scratches, most struck through.
  const rows = 9
  for (let row = 0; row < rows; row++) {
    let x = 6 + r() * 10
    const y = ((row + 0.5) * h) / rows
    while (x < w - 20) {
      const len = 22 + r() * 46
      c.strokeStyle = `rgba(20,12,6,${0.35 + r() * 0.35})`
      c.lineWidth = 1.2
      c.beginPath()
      for (let k = 0; k < len; k += 4 + r() * 3) {
        c.moveTo(x + k, y + (r() - 0.5) * 8)
        c.lineTo(x + k + 2 + r() * 2, y + (r() - 0.5) * 8)
      }
      c.stroke()
      if (r() < 0.75) {
        c.lineWidth = 1.6
        c.beginPath()
        c.moveTo(x - 2, y + (r() - 0.5) * 3)
        c.lineTo(x + len + 2, y + (r() - 0.5) * 3)
        c.stroke()
      }
      x += len + 8 + r() * 14
    }
  }
  // The last names, not crossed out: cut pale into the wood.
  const size = Math.floor(h / 7)
  c.font = `bold ${size}px ${fam}`
  c.textAlign = 'left'
  s.lines.forEach((l, i) => {
    const x = w * (0.08 + i * 0.3)
    const y = h * (0.78 + (i % 2) * 0.08)
    c.fillStyle = 'rgba(214,190,150,0.95)'
    c.fillText(l, x, y)
    c.fillStyle = 'rgba(30,18,8,0.6)'
    c.fillText(l, x + 1.5, y + 1.5)
  })
}

const DRAW: Record<SignStyle, (c: CanvasRenderingContext2D, s: SignSpec, r: () => number) => void> = {
  notice: drawNotice,
  painted: drawPainted,
  chalk: drawChalk,
  carved: drawCarved,
}

function paint(canvas: HTMLCanvasElement, s: SignSpec) {
  const c = canvas.getContext('2d')!
  c.clearRect(0, 0, s.w, s.h)
  DRAW[s.style](c, s, rng(seedOf(s.key)))
}

/**
 * A cached texture painted once by `draw` (window interiors, chalk marks). `draw` gets a
 * seeded random function so the picture is the same on every load.
 */
export function canvasTexture(
  key: string,
  w: number,
  h: number,
  draw: (c: CanvasRenderingContext2D, w: number, h: number, r: () => number) => void,
): THREE.CanvasTexture {
  let t = cache.get(key)
  if (t) return t
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  draw(canvas.getContext('2d')!, w, h, rng(seedOf(key)))
  t = new THREE.CanvasTexture(canvas)
  t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = 4
  cache.set(key, t)
  return t
}

/** A cached texture with the given lines drawn in the given style. */
export function signTexture(key: string, lines: readonly string[], w: number, h: number, style: SignStyle): THREE.CanvasTexture {
  let t = cache.get(key)
  if (t) return t
  const spec: SignSpec = { key, lines, w, h, style }
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  paint(canvas, spec)
  t = new THREE.CanvasTexture(canvas)
  t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = 4
  cache.set(key, t)
  // The chalk hand is a web font; if it was not ready yet, draw again once it is.
  const fonts = (document as Document & { fonts?: FontFaceSet }).fonts
  if (fonts && style === 'chalk' && !fonts.check('40px "Reenie Beanie"')) {
    const tex = t
    fonts.load('40px "Reenie Beanie"').then(() => {
      paint(canvas, spec)
      tex.needsUpdate = true
    }, () => {})
  }
  return t
}
