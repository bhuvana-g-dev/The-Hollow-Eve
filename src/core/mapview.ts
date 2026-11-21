/**
 * Camera maths for the full map (pan, zoom, fit, scale bar). Pure TypeScript.
 * World units are metres (x east, z south). `u` is metres per screen pixel, so a
 * smaller `u` is closer in. The mutating helpers write into the camera they are
 * given and allocate nothing, so they are safe in pointer and frame handlers.
 */
import { BOUNDS, FULL_MAP_VIEW, type MapView } from './journey'

export interface Camera {
  /** World point at the centre of the screen. */
  cx: number
  cz: number
  /** Metres per screen pixel. */
  u: number
}

/** Closest zoom: about 8 px per metre, so single houses are easy to see. */
export const MIN_U = 0.12

/** Furthest zoom, relative to the zoom that fits the whole journey. */
const MAX_OUT = 1.6

/** How far past the world edge the centre may be dragged, in metres. */
const EDGE = 60

/** The camera that shows `view` whole in a `w` x `h` pixel window. */
export function fitCamera(view: MapView, w: number, h: number, out: Camera): Camera {
  out.cx = view.x + view.w / 2
  out.cz = view.z + view.h / 2
  out.u = Math.max(view.w / Math.max(1, w), view.h / Math.max(1, h))
  return out
}

/** Furthest zoom for a `w` x `h` window. */
export function maxU(w: number, h: number): number {
  return Math.max(FULL_MAP_VIEW.w / Math.max(1, w), FULL_MAP_VIEW.h / Math.max(1, h)) * MAX_OUT
}

/** Keep the zoom within range and the centre over the world. */
export function clampCamera(c: Camera, w: number, h: number): Camera {
  c.u = Math.min(maxU(w, h), Math.max(MIN_U, c.u))
  c.cx = Math.min(BOUNDS.maxX + EDGE, Math.max(BOUNDS.minX - EDGE, c.cx))
  c.cz = Math.min(BOUNDS.maxZ + EDGE, Math.max(BOUNDS.minZ - EDGE, c.cz))
  return c
}

/**
 * Zoom by `factor` (below 1 is closer in) about the screen point (px, py), so the world
 * point under it stays put, as on a phone map. Then clamp.
 */
export function zoomAt(c: Camera, factor: number, px: number, py: number, w: number, h: number): Camera {
  const ox = px - w / 2
  const oy = py - h / 2
  const wx = c.cx + ox * c.u
  const wz = c.cz + oy * c.u
  c.u = Math.min(maxU(w, h), Math.max(MIN_U, c.u * factor))
  c.cx = wx - ox * c.u
  c.cz = wz - oy * c.u
  return clampCamera(c, w, h)
}

/** Move the map with the pointer: a drag of (dx, dy) pixels. */
export function panBy(c: Camera, dx: number, dy: number, w: number, h: number): Camera {
  c.cx -= dx * c.u
  c.cz -= dy * c.u
  return clampCamera(c, w, h)
}

/** The SVG viewBox for a camera and window, as "x z w h". */
export function viewBoxOf(c: Camera, w: number, h: number): string {
  const vw = w * c.u
  const vh = h * c.u
  return `${(c.cx - vw / 2).toFixed(2)} ${(c.cz - vh / 2).toFixed(2)} ${vw.toFixed(2)} ${vh.toFixed(2)}`
}

/**
 * Move `c` a step toward `to`. `k` is the fraction of the gap closed (0..1).
 * Zoom eases in log space so zooming feels even. Returns true once it has arrived.
 */
export function easeCamera(c: Camera, to: Camera, k: number): boolean {
  c.cx += (to.cx - c.cx) * k
  c.cz += (to.cz - c.cz) * k
  c.u = Math.exp(Math.log(c.u) + (Math.log(to.u) - Math.log(c.u)) * k)
  const done = Math.abs(to.cx - c.cx) < 0.05 * c.u && Math.abs(to.cz - c.cz) < 0.05 * c.u && Math.abs(to.u / c.u - 1) < 0.002
  if (done) {
    c.cx = to.cx
    c.cz = to.cz
    c.u = to.u
  }
  return done
}

/** A round scale-bar length (1, 2 or 5 times a power of ten metres) no wider than `maxPx`. */
export function scaleBar(u: number, maxPx: number): { metres: number; px: number } {
  const most = u * maxPx
  const p = Math.pow(10, Math.floor(Math.log10(most)))
  const metres = most >= 5 * p ? 5 * p : most >= 2 * p ? 2 * p : p
  return { metres, px: metres / u }
}
