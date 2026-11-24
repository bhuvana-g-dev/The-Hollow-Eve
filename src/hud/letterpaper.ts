import { mulberry32 } from './torn'

/**
 * An old letter drawn in code: a torn, irregular alpha edge with a pale fibrous rim, mottled
 * parchment, grain, fibres, water stains, folds, wrinkles, dirt at the edges, soft light from the
 * upper left and a dog-eared corner. No image asset. Seeded, so a given seed and size always
 * give the same sheet. Used by src/hud/Letter.tsx. Needs a canvas, so it lives outside src/core.
 */

// ------------------------------------------------------------------ noise

/** Smooth 1D value noise in 0..1 (lattice of 512 random values). */
function makeNoise1(rnd: () => number) {
  const lattice = Array.from({ length: 512 }, () => rnd())
  const at = (i: number) => lattice[((i % 512) + 512) % 512] ?? 0
  return (x: number) => {
    const i = Math.floor(x)
    const f = x - i
    const t = f * f * (3 - 2 * f)
    const a = at(i)
    return a + (at(i + 1) - a) * t
  }
}

/** Four octaves of 1D noise, about 0.15..0.85. `feature` is the size of the biggest feature in px. */
function makeFbm1(rnd: () => number, feature: number) {
  const n = makeNoise1(rnd)
  return (x: number) =>
    (n(x / feature) + 0.55 * n(x / (feature * 0.34) + 100) + 0.3 * n(x / (feature * 0.12) + 200) + 0.16 * n(x / (feature * 0.045) + 300)) / 2.01
}

function hash2(ix: number, iy: number, s: number) {
  let h = Math.imul(ix, 374761393) ^ Math.imul(iy, 668265263) ^ Math.imul(s + 1, 2147483629)
  h = Math.imul(h ^ (h >>> 13), 1274126177)
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296
}

function vnoise2(x: number, y: number, s: number) {
  const ix = Math.floor(x)
  const iy = Math.floor(y)
  const fx = x - ix
  const fy = y - iy
  const u = fx * fx * (3 - 2 * fx)
  const v = fy * fy * (3 - 2 * fy)
  const a = hash2(ix, iy, s)
  const b = hash2(ix + 1, iy, s)
  const c = hash2(ix, iy + 1, s)
  const d = hash2(ix + 1, iy + 1, s)
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v
}

function fbm2(x: number, y: number, s: number) {
  return (vnoise2(x, y, s) + 0.5 * vnoise2(x * 2.1, y * 2.1, s + 11) + 0.25 * vnoise2(x * 4.3, y * 4.3, s + 23) + 0.12 * vnoise2(x * 8.7, y * 8.7, s + 37)) / 1.87
}

// ------------------------------------------------------------------ pieces

interface Pt {
  x: number
  y: number
}

const STEP = 2.5

/**
 * How far the paper edge sits inside its straight line, per sample along one edge (px, may dip a
 * little negative where the paper pokes out). Fractal wobble plus a few rounded bites, and an
 * optional chewed corner at either end.
 */
function depthAlong(len: number, amp: number, bites: number, rnd: () => number, chew0: number, chew1: number) {
  const n = Math.max(2, Math.round(len / STEP))
  const fbm = makeFbm1(rnd, 70)
  const list = Array.from({ length: bites }, () => ({ c: rnd() * len, w: 6 + rnd() * 26, d: amp * (0.5 + rnd() * 0.9) }))
  const out = new Array<number>(n + 1)
  for (let i = 0; i <= n; i++) {
    const x = (len * i) / n
    let v = amp * (fbm(x) - 0.3) * 1.2
    for (const b of list) v += b.d * Math.exp(-Math.pow(Math.abs((x - b.c) / b.w), 1.6))
    if (chew0 > 0) v += chew0 * Math.exp(-Math.pow(x / 24, 2))
    if (chew1 > 0) v += chew1 * Math.exp(-Math.pow((len - x) / 24, 2))
    out[i] = v
  }
  return out
}

/** The pale fibrous strip of a torn edge: how much further in the darker paper starts. */
function rimAlong(len: number, rnd: () => number) {
  const n = Math.max(2, Math.round(len / STEP))
  const fbm = makeFbm1(rnd, 24)
  return Array.from({ length: n + 1 }, (_, i) => 0.8 + 6.5 * Math.pow(fbm((len * i) / n), 2.2) * 1.6)
}

function trace(ctx: CanvasRenderingContext2D, pts: Pt[]) {
  ctx.beginPath()
  pts.forEach((p, i) => (i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)))
  ctx.closePath()
}

/** A mottled layer: low-res 2D noise, dark where it is low and light where it is high, drawn up smooth. */
function cloudLayer(ctx: CanvasRenderingContext2D, w: number, h: number, div: number, feature: number, dark: number, light: number, seed: number) {
  const cw = Math.max(8, Math.ceil(w / div))
  const ch = Math.max(8, Math.ceil(h / div))
  const off = document.createElement('canvas')
  off.width = cw
  off.height = ch
  const o = off.getContext('2d')
  if (!o) return
  const img = o.createImageData(cw, ch)
  const d = img.data
  for (let y = 0; y < ch; y++) {
    for (let x = 0; x < cw; x++) {
      const n = fbm2((x * div) / feature, (y * div) / feature, seed)
      const c = Math.max(-1, Math.min(1, (n - 0.5) * 2.6))
      const i = (y * cw + x) * 4
      if (c < 0) {
        d[i] = 112
        d[i + 1] = 72
        d[i + 2] = 28
        d[i + 3] = -c * dark * 255
      } else {
        d[i] = 240
        d[i + 1] = 226
        d[i + 2] = 184
        d[i + 3] = c * light * 255
      }
    }
  }
  o.putImageData(img, 0, 0)
  ctx.imageSmoothingEnabled = true
  ctx.imageSmoothingQuality = 'high'
  ctx.drawImage(off, 0, 0, w, h)
}

let grainTile: HTMLCanvasElement | null = null
/** A 256 px tile of fine paper grain: dark and light specks. */
function grain() {
  if (grainTile) return grainTile
  const c = document.createElement('canvas')
  c.width = 256
  c.height = 256
  const g = c.getContext('2d')
  if (!g) return c
  const img = g.createImageData(256, 256)
  const r = mulberry32(77)
  for (let i = 0; i < 256 * 256; i++) {
    const v = r()
    const dark = r() < 0.55
    img.data[i * 4] = dark ? 50 : 255
    img.data[i * 4 + 1] = dark ? 30 : 245
    img.data[i * 4 + 2] = dark ? 12 : 220
    img.data[i * 4 + 3] = (dark ? 44 : 34) * v * v
  }
  g.putImageData(img, 0, 0)
  grainTile = c
  return c
}

/** A soft crease: a dark line with a light lip beside it, broken up along its length. */
function crease(ctx: CanvasRenderingContext2D, x: number, y: number, len: number, angle: number, thick: number, n: (v: number) => number) {
  ctx.save()
  ctx.translate(x, y)
  ctx.rotate(angle)
  const g = ctx.createLinearGradient(0, -thick / 2, 0, thick / 2)
  g.addColorStop(0, 'rgba(50,28,8,0)')
  g.addColorStop(0.3, 'rgba(60,34,10,0.08)')
  g.addColorStop(0.46, 'rgba(40,22,6,0.34)')
  g.addColorStop(0.52, 'rgba(255,244,214,0.26)')
  g.addColorStop(0.7, 'rgba(255,244,214,0.07)')
  g.addColorStop(1, 'rgba(255,244,214,0)')
  ctx.fillStyle = g
  for (let s = 0; s < len; s += 5) {
    ctx.globalAlpha = 0.4 + 0.6 * n(s / 38)
    ctx.fillRect(s, -thick / 2, 5.6, thick)
  }
  ctx.restore()
}

// ------------------------------------------------------------------ the letter

/**
 * Paint a sheet into `canvas`, whose CSS size is w by h. The paper sits `edge` px inside the
 * canvas on every side; the margin holds the torn edge, fibres and the room for the drop shadow
 * (which the page adds with CSS). Returns false where there is no 2D canvas.
 */
export function paintLetter(canvas: HTMLCanvasElement, w: number, h: number, dpr: number, seed: number, edge: number): boolean {
  const ctx = canvas.getContext('2d')
  if (!ctx || w < 40 || h < 40) return false
  // Keep the bitmap to a sane size on very large or very dense screens.
  const scale = Math.min(dpr, Math.sqrt(7_000_000 / (w * h)))
  canvas.width = Math.round(w * scale)
  canvas.height = Math.round(h * scale)
  ctx.setTransform(scale, 0, 0, scale, 0, 0)
  ctx.clearRect(0, 0, w, h)

  const rnd = mulberry32(seed * 9973 + 17)
  const x0 = edge
  const y0 = edge
  const x1 = w - edge
  const y1 = h - edge
  const pw = x1 - x0
  const ph = y1 - y0
  const fold = Math.min(56, Math.max(34, Math.min(pw, ph) * 0.09))

  // -- the outline: four torn edges, the dog-eared corner cut off bottom right, the top left chewed
  const lenR = ph - fold
  const lenB = pw - fold
  const dT = depthAlong(pw, 13, Math.round(pw / 150), rnd, 12, 0)
  const dR = depthAlong(lenR, 6, Math.round(lenR / 260), rnd, 0, 0)
  const dB = depthAlong(lenB, 13, Math.round(lenB / 150), rnd, 0, 0)
  const dL = depthAlong(ph, 6, Math.round(ph / 260), rnd, 0, 12)
  const rT = rimAlong(pw, rnd)
  const rR = rimAlong(lenR, rnd)
  const rB = rimAlong(lenB, rnd)
  const rL = rimAlong(ph, rnd)
  // The cut crisp at the fold: the depth eases to nothing where it meets the folded corner.
  const ease = (i: number, n: number, atEnd: boolean) => Math.min(1, (atEnd ? n - i : i) / 12)

  const outline = (rim: boolean): Pt[] => {
    const pts: Pt[] = []
    const add = (d: number[], r: number[], i: number) => d[i]! + (rim ? r[i]! : 0)
    const nT = dT.length - 1
    for (let i = 0; i <= nT; i++) pts.push({ x: x0 + (pw * i) / nT, y: y0 + add(dT, rT, i) })
    const nR = dR.length - 1
    for (let i = 0; i <= nR; i++) pts.push({ x: x1 - add(dR, rR, i) * ease(i, nR, true), y: y0 + (lenR * i) / nR })
    const nB = dB.length - 1
    for (let i = 0; i <= nB; i++) pts.push({ x: x1 - fold - (lenB * i) / nB, y: y1 - add(dB, rB, i) * ease(i, nB, false) })
    const nL = dL.length - 1
    // The left edge climbs no higher than where the top edge starts, so the corner has no spike.
    const topStart = y0 + add(dT, rT, 0)
    for (let i = 0; i <= nL; i++) pts.push({ x: x0 + add(dL, rL, i), y: Math.max(topStart, y1 - (ph * i) / nL) })
    return pts
  }
  const outer = outline(false)
  const inner = outline(true)

  // -- the pale torn rim (the fibrous core of the paper shows along a tear)
  trace(ctx, outer)
  const rimFill = ctx.createLinearGradient(0, 0, w, h)
  rimFill.addColorStop(0, '#eadcb6')
  rimFill.addColorStop(1, '#d2bf92')
  ctx.fillStyle = rimFill
  ctx.fill()

  // -- the sheet itself
  ctx.save()
  trace(ctx, inner)
  ctx.clip()
  const base = ctx.createLinearGradient(0, 0, w, h)
  base.addColorStop(0, '#d9c595')
  base.addColorStop(0.5, '#cdb787')
  base.addColorStop(1, '#bfa573')
  ctx.fillStyle = base
  ctx.fillRect(0, 0, w, h)

  // discolouration: big slow patches, then finer mottling
  cloudLayer(ctx, w, h, 6, 190, 0.34, 0.26, seed)
  cloudLayer(ctx, w, h, 3, 52, 0.16, 0.12, seed + 5)

  // fine grain, in device pixels so it stays sharp
  ctx.save()
  ctx.setTransform(1, 0, 0, 1, 0, 0)
  const pattern = ctx.createPattern(grain(), 'repeat')
  if (pattern) {
    ctx.fillStyle = pattern
    ctx.fillRect(0, 0, canvas.width, canvas.height)
  }
  ctx.restore()

  // paper fibres: many short ones, a few long and curved
  ctx.lineCap = 'round'
  const fibres = Math.round((pw * ph) / 900)
  for (let i = 0; i < fibres; i++) {
    const x = x0 + rnd() * pw
    const y = y0 + rnd() * ph
    const len = 3 + rnd() * 8
    const a = rnd() * Math.PI
    ctx.strokeStyle = rnd() < 0.5 ? 'rgba(90,58,24,0.15)' : 'rgba(255,246,220,0.22)'
    ctx.lineWidth = 0.4 + rnd() * 0.6
    ctx.beginPath()
    ctx.moveTo(x, y)
    ctx.lineTo(x + Math.cos(a) * len, y + Math.sin(a) * len)
    ctx.stroke()
  }
  for (let i = 0; i < Math.round(fibres / 40); i++) {
    const x = x0 + rnd() * pw
    const y = y0 + rnd() * ph
    const a = rnd() * Math.PI * 2
    const len = 26 + rnd() * 40
    ctx.strokeStyle = rnd() < 0.5 ? 'rgba(80,50,20,0.09)' : 'rgba(255,246,220,0.14)'
    ctx.lineWidth = 0.6
    ctx.beginPath()
    ctx.moveTo(x, y)
    ctx.quadraticCurveTo(x + Math.cos(a + 0.8) * len * 0.5, y + Math.sin(a + 0.8) * len * 0.5, x + Math.cos(a) * len, y + Math.sin(a) * len)
    ctx.stroke()
  }

  // faded water stains: a pale wash, a darker tide-mark ring and a second ghost ring
  const stains = [
    { x: 0.2, y: 0.78, r: 0.16 },
    { x: 0.82, y: 0.2, r: 0.12 },
    { x: 0.62, y: 0.58, r: 0.08 },
    { x: 0.07, y: 0.3, r: 0.1 },
    { x: 0.93, y: 0.82, r: 0.07 },
  ]
  for (const s of stains) {
    const cx = x0 + s.x * pw
    const cy = y0 + s.y * ph
    const R = s.r * Math.min(pw, ph) * (0.9 + rnd() * 0.3)
    const p1 = rnd() * 6
    const p2 = rnd() * 6
    const p3 = rnd() * 6
    const blob = (k: number) => {
      ctx.beginPath()
      for (let j = 0; j <= 48; j++) {
        const t = (j / 48) * Math.PI * 2
        const r = R * k * (1 + 0.18 * Math.sin(3 * t + p1) + 0.12 * Math.sin(5 * t + p2) + 0.08 * Math.sin(8 * t + p3))
        const px = cx + Math.cos(t) * r
        const py = cy + Math.sin(t) * r * 0.86
        if (j === 0) ctx.moveTo(px, py)
        else ctx.lineTo(px, py)
      }
      ctx.closePath()
    }
    blob(1)
    ctx.fillStyle = 'rgba(150,100,40,0.055)'
    ctx.fill()
    ctx.lineJoin = 'round'
    for (const [lw, a] of [[9, 0.022], [4, 0.035], [1.6, 0.07]] as const) {
      blob(1)
      ctx.lineWidth = lw
      ctx.strokeStyle = `rgba(112,70,24,${a})`
      ctx.stroke()
    }
    blob(0.72)
    ctx.lineWidth = 1.2
    ctx.strokeStyle = 'rgba(112,70,24,0.035)'
    ctx.stroke()
  }

  // folds: a letter folded in thirds, then once down the middle
  const nCrease = makeNoise1(rnd)
  const fy1 = y0 + ph * 0.335 + (rnd() - 0.5) * 8
  const fy2 = y0 + ph * 0.668 + (rnd() - 0.5) * 8
  const fx = x0 + pw * 0.5 + (rnd() - 0.5) * 10
  crease(ctx, x0 - 4, fy1, pw + 8, (rnd() - 0.5) * 0.006, 17, nCrease)
  crease(ctx, x0 - 4, fy2, pw + 8, (rnd() - 0.5) * 0.006, 17, nCrease)
  crease(ctx, fx, y0 - 4, ph + 8, Math.PI / 2 + (rnd() - 0.5) * 0.006, 15, nCrease)

  // wrinkles: faint, short, curved
  for (let i = 0; i < 12; i++) {
    const x = x0 + rnd() * pw
    const y = y0 + rnd() * ph
    const a = rnd() * Math.PI
    const len = 60 + rnd() * 150
    const bend = (rnd() - 0.5) * len * 0.4
    const ex = x + Math.cos(a) * len
    const ey = y + Math.sin(a) * len
    const mx = (x + ex) / 2 - Math.sin(a) * bend
    const my = (y + ey) / 2 + Math.cos(a) * bend
    ctx.lineWidth = 1
    ctx.strokeStyle = 'rgba(70,40,14,0.06)'
    ctx.beginPath()
    ctx.moveTo(x, y)
    ctx.quadraticCurveTo(mx, my, ex, ey)
    ctx.stroke()
    ctx.strokeStyle = 'rgba(255,244,214,0.09)'
    ctx.beginPath()
    ctx.moveTo(x + 1, y + 1)
    ctx.quadraticCurveTo(mx + 1, my + 1, ex + 1, ey + 1)
    ctx.stroke()
  }

  // edges: a soft brown darkening, then dirt and smudges along the tear
  ctx.lineJoin = 'round'
  for (const lw of [74, 54, 38, 24, 12, 5]) {
    trace(ctx, inner)
    ctx.lineWidth = lw
    ctx.strokeStyle = 'rgba(72,40,12,0.05)'
    ctx.stroke()
  }
  const smudges = Math.round((pw + ph) / 55)
  for (let i = 0; i < smudges; i++) {
    const p = inner[Math.floor(rnd() * inner.length)]!
    const r = 16 + rnd() * 48
    const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, r)
    g.addColorStop(0, `rgba(78,46,16,${0.1 + rnd() * 0.13})`)
    g.addColorStop(1, 'rgba(78,46,16,0)')
    ctx.fillStyle = g
    ctx.fillRect(p.x - r, p.y - r, r * 2, r * 2)
  }

  // soft light from the upper left: bright there, falling into shadow at the lower right
  const sun = ctx.createLinearGradient(0, 0, w, h)
  sun.addColorStop(0, 'rgba(255,238,196,0.17)')
  sun.addColorStop(0.55, 'rgba(255,238,196,0)')
  sun.addColorStop(1, 'rgba(18,8,0,0.30)')
  ctx.fillStyle = sun
  ctx.fillRect(0, 0, w, h)
  const hot = ctx.createRadialGradient(w * 0.34, h * 0.24, 0, w * 0.34, h * 0.24, Math.max(w, h) * 0.6)
  hot.addColorStop(0, 'rgba(255,240,205,0.13)')
  hot.addColorStop(1, 'rgba(255,240,205,0)')
  ctx.fillStyle = hot
  ctx.fillRect(0, 0, w, h)
  ctx.restore()

  // -- the line where the dark sheet meets its pale rim
  trace(ctx, inner)
  ctx.lineWidth = 1
  ctx.strokeStyle = 'rgba(96,62,26,0.28)'
  ctx.stroke()

  // loose fibres standing out from the tear
  const cx = w / 2
  const cy = h / 2
  ctx.lineCap = 'round'
  for (let i = 0; i < outer.length; i += 9 + Math.floor(rnd() * 12)) {
    const p = outer[i]!
    const dx = p.x - cx
    const dy = p.y - cy
    const d = Math.hypot(dx, dy) || 1
    const a = Math.atan2(dy, dx) + (rnd() - 0.5) * 2
    const len = 1 + rnd() * 2.6
    ctx.strokeStyle = `rgba(226,210,166,${0.18 + rnd() * 0.22})`
    ctx.lineWidth = 0.4 + rnd() * 0.4
    ctx.beginPath()
    ctx.moveTo(p.x - (dx / d) * 0.5, p.y - (dy / d) * 0.5)
    ctx.lineTo(p.x + Math.cos(a) * len, p.y + Math.sin(a) * len)
    ctx.stroke()
  }

  // -- the dog-eared corner: the tip folded over onto the sheet, lit from the upper left
  const P1 = { x: x1 - fold, y: y1 }
  const P2 = { x: x1, y: y1 - fold }
  const R = { x: x1 - fold + 2, y: y1 - fold + 1 }
  ctx.save()
  ctx.shadowColor = 'rgba(30,14,0,0.45)'
  ctx.shadowBlur = 8
  ctx.shadowOffsetX = -1
  ctx.shadowOffsetY = -1
  ctx.beginPath()
  ctx.moveTo(P1.x, P1.y)
  ctx.lineTo(P2.x, P2.y)
  ctx.lineTo(R.x, R.y)
  ctx.closePath()
  const flap = ctx.createLinearGradient(R.x, R.y, (P1.x + P2.x) / 2, (P1.y + P2.y) / 2)
  flap.addColorStop(0, '#e6d6a8')
  flap.addColorStop(1, '#b89e6b')
  ctx.fillStyle = flap
  ctx.fill()
  ctx.restore()
  ctx.beginPath()
  ctx.moveTo(P1.x, P1.y)
  ctx.lineTo(P2.x, P2.y)
  ctx.lineTo(R.x, R.y)
  ctx.closePath()
  ctx.lineWidth = 0.8
  ctx.strokeStyle = 'rgba(96,62,26,0.4)'
  ctx.stroke()
  ctx.beginPath()
  ctx.moveTo(P1.x, P1.y)
  ctx.lineTo(P2.x, P2.y)
  ctx.lineWidth = 1.4
  ctx.strokeStyle = 'rgba(60,34,10,0.35)'
  ctx.stroke()

  return true
}
