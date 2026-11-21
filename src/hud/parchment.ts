import { BOUNDS, mulberry32 } from '../core/journey'

/** World rectangle the parchment covers, in metres (wider than the world so panning never shows an edge). */
export const PARCHMENT_RECT = { x: -1400, z: -1600, w: 3400, h: 2200 }

/** Canvas pixels per metre. Low on purpose: stains are soft; the fine grain is a CSS overlay. */
const PX_PER_M = 0.6

let cached: string | null = null

/**
 * An old parchment sheet, drawn once in code (no image asset): warm base, tea stains,
 * paper fibres, and edges that darken and scorch past the world's bounds.
 * Returns a data URL, or null where there is no canvas (tests).
 */
export function parchmentUrl(): string | null {
  if (cached) return cached
  if (typeof document === 'undefined') return null
  const W = Math.round(PARCHMENT_RECT.w * PX_PER_M)
  const H = Math.round(PARCHMENT_RECT.h * PX_PER_M)
  const canvas = document.createElement('canvas')
  canvas.width = W
  canvas.height = H
  const g = canvas.getContext('2d')
  if (!g) return null
  const rand = mulberry32(1666)
  const px = (x: number) => (x - PARCHMENT_RECT.x) * PX_PER_M
  const pz = (z: number) => (z - PARCHMENT_RECT.z) * PX_PER_M

  // Base: warm paper, a little lighter in the middle of the journey.
  g.fillStyle = '#dcc290'
  g.fillRect(0, 0, W, H)
  const cx = px((BOUNDS.minX + BOUNDS.maxX) / 2)
  const cz = pz((BOUNDS.minZ + BOUNDS.maxZ) / 2)
  const light = g.createRadialGradient(cx, cz, 0, cx, cz, Math.max(W, H) * 0.45)
  light.addColorStop(0, 'rgba(246, 230, 190, 0.85)')
  light.addColorStop(0.55, 'rgba(236, 214, 165, 0.45)')
  light.addColorStop(1, 'rgba(236, 214, 165, 0)')
  g.fillStyle = light
  g.fillRect(0, 0, W, H)

  // Blotchy mottling, then tea stains with darker rims.
  for (let i = 0; i < 420; i++) {
    const x = rand() * W
    const y = rand() * H
    const r = 8 + rand() * 60
    const a = 0.03 + rand() * 0.06
    const dark = rand() < 0.6
    const grad = g.createRadialGradient(x, y, 0, x, y, r)
    grad.addColorStop(0, dark ? `rgba(120, 78, 30, ${a})` : `rgba(255, 244, 214, ${a * 1.4})`)
    grad.addColorStop(1, 'rgba(120, 78, 30, 0)')
    g.fillStyle = grad
    g.fillRect(x - r, y - r, r * 2, r * 2)
  }
  for (let i = 0; i < 26; i++) {
    const x = rand() * W
    const y = rand() * H
    const r = 14 + rand() * 46
    g.fillStyle = `rgba(140, 90, 35, ${0.04 + rand() * 0.05})`
    g.beginPath()
    g.ellipse(x, y, r, r * (0.7 + rand() * 0.5), rand() * Math.PI, 0, Math.PI * 2)
    g.fill()
    g.strokeStyle = `rgba(110, 66, 22, ${0.1 + rand() * 0.12})`
    g.lineWidth = 0.8 + rand() * 1.4
    g.stroke()
  }

  // Paper fibres.
  g.lineCap = 'round'
  for (let i = 0; i < 2600; i++) {
    const x = rand() * W
    const y = rand() * H
    const len = 2 + rand() * 7
    const ang = rand() * Math.PI
    g.strokeStyle = rand() < 0.5 ? 'rgba(90, 60, 25, 0.12)' : 'rgba(255, 246, 220, 0.18)'
    g.lineWidth = 0.4 + rand() * 0.6
    g.beginPath()
    g.moveTo(x, y)
    g.lineTo(x + Math.cos(ang) * len, y + Math.sin(ang) * len)
    g.stroke()
  }

  // Scorched, darkening edges past the world's bounds (the edge of the known map).
  const bx0 = px(BOUNDS.minX - 40)
  const bx1 = px(BOUNDS.maxX + 40)
  const bz0 = pz(BOUNDS.minZ - 40)
  const bz1 = pz(BOUNDS.maxZ + 40)
  const fade = 220 * PX_PER_M
  const edge = (x0: number, y0: number, x1: number, y1: number) => {
    const lg = g.createLinearGradient(x0, y0, x1, y1)
    lg.addColorStop(0, 'rgba(70, 38, 12, 0)')
    lg.addColorStop(0.6, 'rgba(70, 38, 12, 0.38)')
    lg.addColorStop(1, 'rgba(40, 18, 4, 0.72)')
    return lg
  }
  g.fillStyle = edge(bx0, 0, bx0 - fade, 0)
  g.fillRect(0, 0, bx0, H)
  g.fillStyle = edge(bx1, 0, bx1 + fade, 0)
  g.fillRect(bx1, 0, W - bx1, H)
  g.fillStyle = edge(0, bz0, 0, bz0 - fade)
  g.fillRect(0, 0, W, bz0)
  g.fillStyle = edge(0, bz1, 0, bz1 + fade)
  g.fillRect(0, bz1, W, H - bz1)

  cached = canvas.toDataURL('image/jpeg', 0.86)
  return cached
}
