import * as THREE from 'three'

/**
 * Procedural textures drawn on canvas once and cached. No image files, so there
 * is nothing to license. Each texture tiles (RepeatWrapping).
 */

export type TexName =
  | 'clapboard' | 'shingles' | 'mud' | 'boards' | 'floor' | 'wallpaper' | 'panel' | 'stone'
  | 'oldwood' | 'oldpaper' | 'oldletter' | 'oldcloth'

type Rnd = () => number
type Draw = (c: CanvasRenderingContext2D, w: number, h: number, r: Rnd) => void

function rng(seed: number): Rnd {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const rgb = (r: number, g: number, b: number, a = 1) =>
  `rgba(${Math.round(r)},${Math.round(g)},${Math.round(b)},${a})`

/** Wood grain lines inside a rectangle. */
function grain(c: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: Rnd, horizontal: boolean, n = 16) {
  for (let k = 0; k < n; k++) {
    c.strokeStyle = rgb(25, 15, 6, 0.08 + r() * 0.2)
    c.lineWidth = 0.5 + r() * 1.3
    c.beginPath()
    if (horizontal) {
      const yy = y + r() * h
      c.moveTo(x, yy)
      c.bezierCurveTo(x + w * 0.33, yy + (r() - 0.5) * 5, x + w * 0.66, yy + (r() - 0.5) * 5, x + w, yy + (r() - 0.5) * 3)
    } else {
      const xx = x + r() * w
      c.moveTo(xx, y)
      c.bezierCurveTo(xx + (r() - 0.5) * 5, y + h * 0.33, xx + (r() - 0.5) * 5, y + h * 0.66, xx + (r() - 0.5) * 3, y + h)
    }
    c.stroke()
  }
}

/** Soft blotch drawn at wrapped positions so the texture still tiles. */
function blot(c: CanvasRenderingContext2D, w: number, h: number, x: number, y: number, rad: number, color: string) {
  for (const ox of [-w, 0, w]) {
    for (const oy of [-h, 0, h]) {
      const cx = x + ox
      const cy = y + oy
      if (cx + rad < 0 || cx - rad > w || cy + rad < 0 || cy - rad > h) continue
      const g = c.createRadialGradient(cx, cy, 0, cx, cy, rad)
      g.addColorStop(0, color)
      g.addColorStop(1, 'rgba(0,0,0,0)')
      c.fillStyle = g
      c.fillRect(cx - rad, cy - rad, rad * 2, rad * 2)
    }
  }
}

function speckle(c: CanvasRenderingContext2D, w: number, h: number, r: Rnd, n: number, dark: number, light: number) {
  for (let i = 0; i < n; i++) {
    const v = r() < 0.5 ? dark : light
    c.fillStyle = rgb(v, v * 0.95, v * 0.88, 0.06 + r() * 0.12)
    c.fillRect(r() * w, r() * h, 1 + r() * 2, 1 + r() * 2)
  }
}

/** Weathered horizontal siding, grey-brown like old village houses. */
const clapboard: Draw = (c, w, h, r) => {
  const rows = 8
  const rh = h / rows
  for (let i = 0; i < rows; i++) {
    const v = 92 + r() * 34
    c.fillStyle = rgb(v + 10, v + 2, v - 10)
    c.fillRect(0, i * rh, w, rh)
    grain(c, 0, i * rh, w, rh, r, true, 10)
    c.fillStyle = 'rgba(255,255,255,0.10)'
    c.fillRect(0, i * rh, w, 2)
    c.fillStyle = 'rgba(0,0,0,0.6)'
    c.fillRect(0, i * rh + rh - 4, w, 4)
    const jx = Math.floor(r() * w)
    c.fillStyle = 'rgba(0,0,0,0.45)'
    c.fillRect(jx, i * rh, 2, rh)
  }
  for (let i = 0; i < 7; i++) blot(c, w, h, r() * w, r() * h, 20 + r() * 50, 'rgba(20,14,8,0.35)')
  for (let i = 0; i < 4; i++) blot(c, w, h, r() * w, h * (0.7 + r() * 0.3), 30 + r() * 30, 'rgba(40,60,30,0.25)')
  speckle(c, w, h, r, 900, 30, 200)
}

/** Overlapping roof shingles. */
const shingles: Draw = (c, w, h, r) => {
  c.fillStyle = '#2a2624'
  c.fillRect(0, 0, w, h)
  const rows = 10
  const rh = h / rows
  for (let i = 0; i < rows; i++) {
    let x = i % 2 ? -12 : 0
    while (x < w) {
      const sw = 20 + r() * 14
      const v = 52 + r() * 30
      c.fillStyle = rgb(v, v - 4, v - 8)
      c.fillRect(x + 1, i * rh, sw - 2, rh - 1)
      c.fillStyle = 'rgba(0,0,0,0.55)'
      c.fillRect(x + 1, i * rh + rh - 4, sw - 2, 3)
      if (r() < 0.12) {
        c.fillStyle = 'rgba(10,8,6,0.8)' // a missing shingle
        c.fillRect(x + 2, i * rh + 2, sw - 4, rh - 4)
      }
      x += sw
    }
  }
  for (let i = 0; i < 6; i++) blot(c, w, h, r() * w, r() * h, 30 + r() * 40, 'rgba(50,70,40,0.25)')
  speckle(c, w, h, r, 600, 20, 160)
}

/** Wet mud ground with stones and darker damp patches. */
const mud: Draw = (c, w, h, r) => {
  c.fillStyle = '#4e4234'
  c.fillRect(0, 0, w, h)
  for (let i = 0; i < 70; i++) {
    const colors = ['rgba(34,27,20,0.45)', 'rgba(96,84,66,0.35)', 'rgba(70,74,66,0.3)', 'rgba(60,48,34,0.4)']
    blot(c, w, h, r() * w, r() * h, 10 + r() * 60, colors[Math.floor(r() * colors.length)])
  }
  for (let i = 0; i < 160; i++) {
    const v = 90 + r() * 60
    c.fillStyle = rgb(v, v - 4, v - 10, 0.7)
    c.beginPath()
    c.ellipse(r() * w, r() * h, 1 + r() * 3, 1 + r() * 2, r() * 3, 0, Math.PI * 2)
    c.fill()
  }
  speckle(c, w, h, r, 2500, 20, 150)
}

/** Old loose boards for paths and fences. */
const boards: Draw = (c, w, h, r) => {
  const cols = 4
  const cw = w / cols
  for (let i = 0; i < cols; i++) {
    const v = 78 + r() * 30
    c.fillStyle = rgb(v + 6, v - 2, v - 14)
    c.fillRect(i * cw, 0, cw, h)
    grain(c, i * cw, 0, cw, h, r, false, 12)
    c.fillStyle = 'rgba(0,0,0,0.5)'
    c.fillRect(i * cw, 0, 2, h)
  }
  for (let i = 0; i < 6; i++) blot(c, w, h, r() * w, r() * h, 20 + r() * 30, 'rgba(15,10,5,0.35)')
  speckle(c, w, h, r, 500, 30, 180)
}

/** Interior floorboards with nails and staggered joints. */
const floor: Draw = (c, w, h, r) => {
  const rows = 6
  const rh = h / rows
  for (let i = 0; i < rows; i++) {
    let x = -r() * w * 0.5
    while (x < w) {
      const len = w * (0.45 + r() * 0.5)
      const v = 86 + r() * 34
      c.fillStyle = rgb(v + 14, v - 6, v - 26)
      c.fillRect(x, i * rh, len, rh)
      grain(c, x, i * rh, len, rh, r, true, 9)
      c.fillStyle = 'rgba(0,0,0,0.55)'
      c.fillRect(x, i * rh, 2, rh)
      c.fillStyle = 'rgba(20,14,8,0.8)'
      c.fillRect(x + 6, i * rh + 5, 2, 2)
      c.fillRect(x + 6, i * rh + rh - 7, 2, 2)
      x += len
    }
    c.fillStyle = 'rgba(0,0,0,0.6)'
    c.fillRect(0, i * rh + rh - 2, w, 2)
  }
  for (let i = 0; i < 8; i++) blot(c, w, h, r() * w, r() * h, 20 + r() * 50, 'rgba(15,8,4,0.3)')
  speckle(c, w, h, r, 700, 30, 170)
}

/** Faded damask wallpaper with water stains. */
const wallpaper: Draw = (c, w, h, r) => {
  const bg = c.createLinearGradient(0, 0, 0, h)
  bg.addColorStop(0, '#7a6644')
  bg.addColorStop(1, '#6a5838')
  c.fillStyle = bg
  c.fillRect(0, 0, w, h)
  const cell = w / 4
  c.strokeStyle = 'rgba(48,34,18,0.7)'
  c.fillStyle = 'rgba(48,34,18,0.45)'
  c.lineWidth = 2.5
  for (let j = 0; j <= 4; j++) {
    for (let i = -1; i <= 4; i++) {
      const cx = i * cell + (j % 2 ? cell / 2 : 0)
      const cy = j * cell
      const s = cell * 0.42
      // ogee diamond
      c.beginPath()
      c.moveTo(cx, cy - s)
      c.quadraticCurveTo(cx + s * 0.15, cy - s * 0.4, cx + s * 0.7, cy)
      c.quadraticCurveTo(cx + s * 0.15, cy + s * 0.4, cx, cy + s)
      c.quadraticCurveTo(cx - s * 0.15, cy + s * 0.4, cx - s * 0.7, cy)
      c.quadraticCurveTo(cx - s * 0.15, cy - s * 0.4, cx, cy - s)
      c.stroke()
      // centre flower
      for (let k = 0; k < 4; k++) {
        c.beginPath()
        c.ellipse(cx + Math.cos((k * Math.PI) / 2) * s * 0.18, cy + Math.sin((k * Math.PI) / 2) * s * 0.18, s * 0.12, s * 0.07, (k * Math.PI) / 2, 0, Math.PI * 2)
        c.fill()
      }
    }
  }
  // water stains running down
  for (let i = 0; i < 5; i++) {
    const x = r() * w
    const g = c.createLinearGradient(0, 0, 0, h)
    g.addColorStop(0, 'rgba(30,20,10,0.35)')
    g.addColorStop(1, 'rgba(30,20,10,0)')
    c.fillStyle = g
    c.fillRect(x, 0, 6 + r() * 18, h * (0.4 + r() * 0.6))
  }
  for (let i = 0; i < 10; i++) blot(c, w, h, r() * w, r() * h, 20 + r() * 50, 'rgba(25,16,8,0.3)')
  speckle(c, w, h, r, 900, 30, 190)
}

/** Dark vertical wainscot panels. */
const panel: Draw = (c, w, h, r) => {
  c.fillStyle = '#3e2a1a'
  c.fillRect(0, 0, w, h)
  const cols = 2
  const cw = w / cols
  for (let i = 0; i < cols; i++) {
    const x = i * cw
    c.fillStyle = 'rgba(0,0,0,0.45)'
    c.fillRect(x + 10, 14, cw - 20, h - 28)
    const v = 70 + r() * 20
    c.fillStyle = rgb(v, v * 0.68, v * 0.42)
    c.fillRect(x + 14, 18, cw - 28, h - 36)
    grain(c, x + 14, 18, cw - 28, h - 36, r, false, 10)
    c.fillStyle = 'rgba(255,220,180,0.08)'
    c.fillRect(x + 14, 18, cw - 28, 2)
  }
  speckle(c, w, h, r, 500, 20, 150)
}

/** Rough stone blocks (well). */
const stone: Draw = (c, w, h, r) => {
  c.fillStyle = '#3a3a36'
  c.fillRect(0, 0, w, h)
  const rows = 6
  const rh = h / rows
  for (let i = 0; i < rows; i++) {
    let x = i % 2 ? -20 : 0
    while (x < w) {
      const bw = 36 + r() * 30
      const v = 90 + r() * 40
      c.fillStyle = rgb(v, v, v - 6)
      c.fillRect(x + 2, i * rh + 2, bw - 4, rh - 4)
      x += bw
    }
  }
  for (let i = 0; i < 8; i++) blot(c, w, h, r() * w, r() * h, 20 + r() * 30, 'rgba(40,60,30,0.3)')
  speckle(c, w, h, r, 1200, 30, 200)
}

/** Twelve-year-old trunk wood: dark, dry, cracked along the grain, with a film of dust. */
const oldwood: Draw = (c, w, h, r) => {
  const planks = 4
  const pw = w / planks
  for (let i = 0; i < planks; i++) {
    // Darker and greyer than fresh wood: the colour has gone out of it.
    const v = 40 + r() * 18
    c.fillStyle = rgb(v + 12, v * 0.76, v * 0.55)
    c.fillRect(i * pw, 0, pw, h)
    grain(c, i * pw, 0, pw, h, r, false, 28)
    // dry cracks along the grain, two or three to a plank
    for (let k = 0; k < 2 + Math.floor(r() * 2); k++) {
      c.strokeStyle = 'rgba(6,3,1,0.8)'
      c.lineWidth = 1 + r() * 1.4
      c.beginPath()
      const cx = i * pw + pw * (0.12 + r() * 0.76)
      const cy = r() * h * 0.6
      c.moveTo(cx, cy)
      c.lineTo(cx + (r() - 0.5) * 7, cy + h * (0.15 + r() * 0.3))
      c.stroke()
    }
    c.fillStyle = 'rgba(0,0,0,0.65)'
    c.fillRect(i * pw, 0, 2, h)
  }
  // grime that has run down the wood over the years
  for (let i = 0; i < 16; i++) {
    const x = r() * w
    const len = h * (0.25 + r() * 0.55)
    const g = c.createLinearGradient(0, 0, 0, len)
    g.addColorStop(0, 'rgba(6,4,2,0.55)')
    g.addColorStop(1, 'rgba(6,4,2,0)')
    c.fillStyle = g
    c.fillRect(x, 0, 2 + r() * 8, len)
  }
  // worn pale scuffs along the grain, where hands and boots have been
  c.lineWidth = 1
  for (let i = 0; i < 34; i++) {
    c.strokeStyle = rgb(176, 156, 124, 0.1 + r() * 0.1)
    const x = r() * w
    const y = r() * h
    c.beginPath()
    c.moveTo(x, y)
    c.lineTo(x + (r() - 0.5) * 3, y + 6 + r() * 22)
    c.stroke()
  }
  for (let i = 0; i < 16; i++) blot(c, w, h, r() * w, r() * h, 20 + r() * 34, 'rgba(150,135,110,0.2)') // dust
  for (let i = 0; i < 7; i++) blot(c, w, h, r() * w, r() * h, 16 + r() * 28, 'rgba(8,5,2,0.4)') // damp
  speckle(c, w, h, r, 800, 14, 150)
}

/** The trunk's lining: faded cloth gone grey-brown, mildew, stains and a few moth holes. */
const oldcloth: Draw = (c, w, h, r) => {
  c.fillStyle = rgb(70, 60, 54)
  c.fillRect(0, 0, w, h)
  // the weave
  c.lineWidth = 1
  for (let y = 0; y < h; y += 3) {
    c.strokeStyle = `rgba(20,14,10,${0.07 + r() * 0.07})`
    c.beginPath()
    c.moveTo(0, y)
    c.lineTo(w, y)
    c.stroke()
  }
  for (let x = 0; x < w; x += 3) {
    c.strokeStyle = `rgba(150,136,118,${0.03 + r() * 0.05})`
    c.beginPath()
    c.moveTo(x, 0)
    c.lineTo(x, h)
    c.stroke()
  }
  for (let i = 0; i < 9; i++) blot(c, w, h, r() * w, r() * h, 20 + r() * 40, 'rgba(18,12,8,0.4)') // damp
  for (let i = 0; i < 7; i++) blot(c, w, h, r() * w, r() * h, 12 + r() * 28, 'rgba(120,128,108,0.2)') // mildew
  for (let i = 0; i < 5; i++) blot(c, w, h, r() * w, r() * h, 18 + r() * 26, 'rgba(110,84,50,0.22)') // old stain
  c.fillStyle = 'rgba(8,5,3,0.9)' // moth holes
  for (let i = 0; i < 12; i++) {
    c.beginPath()
    c.ellipse(r() * w, r() * h, 1 + r() * 3.5, 1 + r() * 2.5, r() * 3, 0, Math.PI * 2)
    c.fill()
  }
  speckle(c, w, h, r, 700, 14, 140)
}

/** Yellowed paper: brown at the edges, foxing spots, water stains. For a sheet shown once (repeat 1). */
const oldpaper: Draw = (c, w, h, r) => {
  c.fillStyle = rgb(190, 164, 112) // browner than before: twelve years of damp
  c.fillRect(0, 0, w, h)
  for (let i = 0; i < 12; i++) blot(c, w, h, r() * w, r() * h, 24 + r() * 50, 'rgba(120,80,30,0.26)')
  for (let i = 0; i < 5; i++) blot(c, w, h, r() * w, r() * h, 30 + r() * 30, 'rgba(90,60,25,0.34)')
  // tide-lines: the thin dark ring a water stain leaves where it dried
  c.lineWidth = 1.6
  for (let i = 0; i < 3; i++) {
    c.strokeStyle = 'rgba(86,52,20,0.3)'
    c.beginPath()
    c.ellipse(r() * w, r() * h, 22 + r() * 40, 16 + r() * 30, r() * 3, 0, Math.PI * 2)
    c.stroke()
  }
  const g = c.createRadialGradient(w / 2, h / 2, w * 0.2, w / 2, h / 2, w * 0.72)
  g.addColorStop(0, 'rgba(0,0,0,0)')
  g.addColorStop(1, 'rgba(62,34,10,0.7)')
  c.fillStyle = g
  c.fillRect(0, 0, w, h)
  c.fillStyle = 'rgba(80,45,15,0.55)'
  for (let i = 0; i < 70; i++) c.fillRect(r() * w, r() * h, 1 + r() * 2.6, 1 + r() * 2.6) // foxing
  c.strokeStyle = 'rgba(70,40,15,0.22)'
  c.lineWidth = 1
  c.beginPath() // a fold crease
  c.moveTo(0, h * 0.5)
  c.lineTo(w, h * 0.5 + 3)
  c.stroke()
  speckle(c, w, h, r, 600, 40, 170)
}

/** The letter lying in the trunk: old paper with faint faded lines of handwriting (strokes, not words). */
const oldletter: Draw = (c, w, h, r) => {
  oldpaper(c, w, h, r)
  c.strokeStyle = 'rgba(66,34,18,0.38)'
  c.lineWidth = 1.2
  for (let row = 0; row < 10; row++) {
    const y = h * (0.2 + row * 0.07)
    const end = w * (row === 9 ? 0.45 : 0.84)
    let x = w * 0.16
    c.beginPath()
    c.moveTo(x, y)
    while (x < end) {
      const seg = 3 + r() * 8
      c.lineTo(x + seg * 0.5, y - 1.5 - r() * 2.5)
      c.lineTo(x + seg, y + (r() - 0.5) * 1.5)
      x += seg + (r() < 0.15 ? 6 : 1.2) // a gap between words now and then
      if (r() < 0.15) c.moveTo(x, y)
    }
    c.stroke()
  }
}

const DRAW: Record<TexName, [size: number, draw: Draw, seed: number]> = {
  oldwood: [256, oldwood, 21],
  oldpaper: [256, oldpaper, 22],
  oldletter: [256, oldletter, 23],
  oldcloth: [256, oldcloth, 24],
  clapboard: [256, clapboard, 11],
  shingles: [256, shingles, 12],
  mud: [512, mud, 13],
  boards: [256, boards, 14],
  floor: [256, floor, 15],
  wallpaper: [256, wallpaper, 16],
  panel: [256, panel, 17],
  stone: [256, stone, 18],
}

const bases = new Map<TexName, THREE.CanvasTexture>()
const repeats = new Map<string, THREE.Texture>()

function base(name: TexName): THREE.CanvasTexture {
  let t = bases.get(name)
  if (!t) {
    const [size, draw, seed] = DRAW[name]
    const canvas = document.createElement('canvas')
    canvas.width = canvas.height = size
    draw(canvas.getContext('2d')!, size, size, rng(seed))
    t = new THREE.CanvasTexture(canvas)
    t.colorSpace = THREE.SRGBColorSpace
    t.wrapS = t.wrapT = THREE.RepeatWrapping
    t.anisotropy = 4
    bases.set(name, t)
  }
  return t
}

/** A cached texture with the given repeat. Clones share the same image on the GPU. */
export function tex(name: TexName, rx = 1, ry = 1): THREE.Texture {
  const key = `${name}|${rx}|${ry}`
  let t = repeats.get(key)
  if (!t) {
    t = base(name).clone()
    t.repeat.set(rx, ry)
    t.needsUpdate = true
    repeats.set(key, t)
  }
  return t
}
