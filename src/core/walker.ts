/**
 * A Listener that walks (story.md B14, owner decision on requirement 9.7).
 * Pure TypeScript, allocation-free, so the scene can step it every frame.
 *
 * Limits, as approved: it walks at one slow speed, goes only toward the last place it
 * heard the hero (or a decoy), stops at its stopping distance, never overlaps the hero,
 * never teleports, never detects at random, and never attacks. Standing still and
 * creeping always work. Lamp-snuffing is a separate, scripted part of its patrol.
 */
import type { Box } from './collision'
import { burstEar, newEar, resetEar, tickEar, type Ear, type Hush, type StrikeResult } from './hush'

export interface Pt {
  x: number
  z: number
}

export interface WalkerConfig {
  /** Walking speed in m/s. Slower than the hero's walk, so the hero can always leave. */
  speed: number
  /** Never closer than this to the place it approaches, or to the hero. */
  stop: number
  /** Body radius for collision with the world. */
  radius: number
  /** Seconds it listens after approaching a heard spot, and after a decoy. */
  listen: number
  listenDecoy: number
  /** Seconds it waits when the hero blocks its way, before turning to the next waypoint. */
  blockedWait: number
  start: Pt
  /** Start used when the hero answered the telephone (B12: the round starts nearer the schoolhouse). */
  startNear: Pt
  /** The first waypoint walked from `startNear`. */
  nearFrom: number
  /** Patrol points. After the last it returns to `loopFrom`. */
  path: readonly Pt[]
  loopFrom: number
  /** Waypoint where it snuffs lamp A if the lamp is still lit. */
  snuffAt: number
  snuffSeconds: number
  /** Waypoint where it stands at the bolted green door and listens. */
  doorAt: number
  doorSeconds: number
}

/** The Lamplighter in the hidden village (B12 Stage 6). Coordinates are the village scene's. */
export const LAMPLIGHTER: WalkerConfig = {
  speed: 1.2,
  stop: 2.5,
  radius: 0.35,
  listen: 5,
  listenDecoy: 20,
  blockedWait: 10,
  start: { x: 0, z: 25 },
  startNear: { x: 0, z: 18.5 },
  nearFrom: 1,
  // B12: patrol paths keep at least 3 m from every hiding place (the cart, the dead trees and
  // the fences in WORLD.village). Checked against the props' footprints in tests/slice10n.
  path: [
    { x: 0.5, z: 24 }, // 0 the south end
    { x: -0.5, z: 14 }, // 1 up the street, east of the cart
    { x: -4.5, z: 11.5 }, // 2 house A, the schoolhouse: the lamp is snuffed here
    { x: -1.5, z: 9 }, // 3 back to the street, clear of the dead tree
    { x: -2, z: 4 }, // 4
    { x: -2, z: -4 }, // 5 past the well, never through it
    { x: 5, z: -16 }, // 6 house C, the green door: bolted, she stands and listens
    { x: -2, z: -4 }, // 7
    { x: -2, z: 4 }, // 8
    { x: -1.5, z: 9 }, // 9
  ],
  loopFrom: 2,
  snuffAt: 2,
  snuffSeconds: 2,
  doorAt: 6,
  doorSeconds: 6,
}

/** Every straight line she walks on her round: in from each start, along the path, and the loop back. */
export function patrolSegments(cfg: WalkerConfig): [Pt, Pt][] {
  const segs: [Pt, Pt][] = [
    [cfg.start, cfg.path[0]],
    [cfg.startNear, cfg.path[cfg.nearFrom]],
  ]
  for (let i = 0; i + 1 < cfg.path.length; i++) segs.push([cfg.path[i], cfg.path[i + 1]])
  segs.push([cfg.path[cfg.path.length - 1], cfg.path[cfg.loopFrom]])
  return segs
}

/** Shortest distance from the segment a-b to an axis-aligned box (0 if they touch). */
export function segmentBoxDistance(a: Pt, b: Pt, box: Box): number {
  const ptBox = (x: number, z: number) => {
    const dx = x < box.minX ? box.minX - x : x > box.maxX ? x - box.maxX : 0
    const dz = z < box.minZ ? box.minZ - z : z > box.maxZ ? z - box.maxZ : 0
    return Math.hypot(dx, dz)
  }
  const ptSeg = (x: number, z: number) => {
    const vx = b.x - a.x
    const vz = b.z - a.z
    const l2 = vx * vx + vz * vz
    const t = l2 > 0 ? Math.max(0, Math.min(1, ((x - a.x) * vx + (z - a.z) * vz) / l2)) : 0
    return Math.hypot(a.x + vx * t - x, a.z + vz * t - z)
  }
  // Does the segment cross the box? (Liang-Barsky clip.)
  let t0 = 0
  let t1 = 1
  const dx = b.x - a.x
  const dz = b.z - a.z
  const clip = (p: number, q: number) => {
    if (p === 0) return q >= 0
    const r = q / p
    if (p < 0) {
      if (r > t1) return false
      if (r > t0) t0 = r
    } else {
      if (r < t0) return false
      if (r < t1) t1 = r
    }
    return true
  }
  if (clip(-dx, a.x - box.minX) && clip(dx, box.maxX - a.x) && clip(-dz, a.z - box.minZ) && clip(dz, box.maxZ - a.z)) return 0
  // Otherwise the closest pair involves an end of the segment or a corner of the box.
  return Math.min(
    ptBox(a.x, a.z),
    ptBox(b.x, b.z),
    ptSeg(box.minX, box.minZ),
    ptSeg(box.minX, box.maxZ),
    ptSeg(box.maxX, box.minZ),
    ptSeg(box.maxX, box.maxZ),
  )
}

/**
 * Stage 7 (B12): "The Lamplighter stands at the well turned toward whichever house the hero is in."
 * Index of the door the hero is at (nearest within `within` metres), or -1 when the hero is not at one.
 */
export function houseAt(heroX: number, heroZ: number, doors: readonly Pt[], within: number): number {
  let best = -1
  let bd = within * within
  for (let i = 0; i < doors.length; i++) {
    const dx = doors[i].x - heroX
    const dz = doors[i].z - heroZ
    const d = dx * dx + dz * dz
    if (d < bd) {
      bd = d
      best = i
    }
  }
  return best
}

/** Turn `cur` toward `target` (radians) by at most `maxStep`, the short way round. */
export function turnToward(cur: number, target: number, maxStep: number): number {
  let d = (target - cur) % (Math.PI * 2)
  if (d > Math.PI) d -= Math.PI * 2
  if (d < -Math.PI) d += Math.PI * 2
  if (Math.abs(d) <= maxStep) return target
  return cur + Math.sign(d) * maxStep
}

/** Where she stands in Stage 7 when the night's round is not running (a resumed game): by the well. */
export const WELL_STAND: Pt = { x: 0, z: 3.5 }

export type Mode = 'patrol' | 'snuff' | 'door' | 'approach' | 'listen' | 'blocked' | 'done'

export interface Walker {
  x: number
  z: number
  heading: number
  mode: Mode
  wp: number
  tx: number
  tz: number
  timer: number
  /** Approaching a decoy (the well bell), not the hero. */
  decoy: boolean
  /** 0 until it first leaves the green door. The first pass is quieter (scale x0.7). */
  pass: number
  ear: Ear
}

export const newWalker = (): Walker => ({
  x: 0,
  z: 0,
  heading: 0,
  mode: 'patrol',
  wp: 0,
  tx: 0,
  tz: 0,
  timer: 0,
  decoy: false,
  pass: 0,
  ear: newEar(),
})

export function resetWalker(w: Walker, cfg: WalkerConfig, near: boolean): void {
  const s = near ? cfg.startNear : cfg.start
  w.x = s.x
  w.z = s.z
  w.heading = Math.PI // facing north, up the street
  w.mode = 'patrol'
  w.wp = near ? cfg.nearFrom : 0
  w.timer = 0
  w.decoy = false
  w.pass = 0
  resetEar(w.ear)
}

/** Per-frame input. */
export interface WalkerInput {
  dt: number
  heroX: number
  heroZ: number
  /** The hero's current heard radius (hush.heardRadius, already scaled for this walker). */
  radius: number
  /** A one-off noise at the hero this frame (an interaction). */
  burst: boolean
  /** A decoy noise this frame, heard at (decoyX, decoyZ). */
  decoy: boolean
  decoyX: number
  decoyZ: number
  /** Lamp A is still lit (so it will be snuffed when she reaches it). */
  lampLit: boolean
}

/** Per-frame output, written into a reused object. */
export interface WalkerOutput {
  strike: StrikeResult
  /** She has just snuffed lamp A. */
  snuffed: boolean
  /** She has just arrived at the decoy and stopped there (Stage 6 is survived). */
  atDecoy: boolean
  /** The hero is inside her radius this frame (for the quiet timer). */
  inside: boolean
}

export const newWalkerInput = (): WalkerInput => ({
  dt: 0, heroX: 0, heroZ: 0, radius: 0, burst: false, decoy: false, decoyX: 0, decoyZ: 0, lampLit: true,
})
export const newWalkerOutput = (): WalkerOutput => ({ strike: 0, snuffed: false, atDecoy: false, inside: false })

const BURST = 8

function nearestWaypoint(w: Walker, cfg: WalkerConfig): number {
  let best = cfg.loopFrom
  let bd = Infinity
  for (let i = cfg.loopFrom; i < cfg.path.length; i++) {
    const p = cfg.path[i]
    const d = (p.x - w.x) * (p.x - w.x) + (p.z - w.z) * (p.z - w.z)
    if (d < bd) {
      bd = d
      best = i
    }
  }
  return best
}

function pushOutOf(w: Walker, r: number, b: Box): void {
  const cx = w.x < b.minX ? b.minX : w.x > b.maxX ? b.maxX : w.x
  const cz = w.z < b.minZ ? b.minZ : w.z > b.maxZ ? b.maxZ : w.z
  const dx = w.x - cx
  const dz = w.z - cz
  const d2 = dx * dx + dz * dz
  if (d2 >= r * r) return
  if (d2 > 1e-12) {
    const d = Math.sqrt(d2)
    const k = (r + 1e-4 - d) / d
    w.x += dx * k
    w.z += dz * k
    return
  }
  // Centre inside the box: leave through the nearest face.
  const l = w.x - b.minX
  const rr = b.maxX - w.x
  const n = w.z - b.minZ
  const f = b.maxZ - w.z
  const m = Math.min(l, rr, n, f)
  if (m === l) w.x = b.minX - r
  else if (m === rr) w.x = b.maxX + r
  else if (m === n) w.z = b.minZ - r
  else w.z = b.maxZ + r
}

/**
 * Walk toward (tx, tz) until `within` metres from it. Never ends closer than `cfg.stop`
 * to the hero. Returns true when it has arrived. Returns false and does not move when
 * the hero is in the way.
 */
function walkTo(
  w: Walker, tx: number, tz: number, within: number, inp: WalkerInput, cfg: WalkerConfig,
  boxes: readonly Box[], bounds: Box,
): 'arrived' | 'moving' | 'blocked' {
  const dx = tx - w.x
  const dz = tz - w.z
  const d = Math.sqrt(dx * dx + dz * dz)
  // Tolerance: a step ends exactly `within` away, and rounding must not leave her a hair short forever.
  if (d <= within + 1e-3) return 'arrived'
  const step = Math.min(cfg.speed * inp.dt, d - within)
  const nx = w.x + (dx / d) * step
  const nz = w.z + (dz / d) * step
  // Do not step closer to the hero than the stopping distance.
  const hx = nx - inp.heroX
  const hz = nz - inp.heroZ
  const before = (w.x - inp.heroX) * (w.x - inp.heroX) + (w.z - inp.heroZ) * (w.z - inp.heroZ)
  if (hx * hx + hz * hz < cfg.stop * cfg.stop && hx * hx + hz * hz < before) return 'blocked'
  w.x = nx
  w.z = nz
  for (let pass = 0; pass < 2; pass++) for (let i = 0; i < boxes.length; i++) pushOutOf(w, cfg.radius, boxes[i])
  const r = cfg.radius
  w.x = Math.min(bounds.maxX - r, Math.max(bounds.minX + r, w.x))
  w.z = Math.min(bounds.maxZ - r, Math.max(bounds.minZ + r, w.z))
  w.heading = Math.atan2(dx, dz)
  return 'moving'
}

function startApproach(w: Walker, x: number, z: number, decoy: boolean): void {
  w.mode = 'approach'
  w.tx = x
  w.tz = z
  w.decoy = decoy
}

/** Advance the walker by one frame. Writes the results into `out`. */
export function stepWalker(
  w: Walker, h: Hush, inp: WalkerInput, cfg: WalkerConfig,
  boxes: readonly Box[], bounds: Box, out: WalkerOutput,
): void {
  out.strike = 0
  out.snuffed = false
  out.atDecoy = false
  out.inside = false
  if (w.mode === 'done') return

  // ---- hearing (B14). Only the hero's own noise can strike. The decoy never does.
  const hx = inp.heroX - w.x
  const hz = inp.heroZ - w.z
  const heroD = Math.sqrt(hx * hx + hz * hz)
  out.inside = heroD < inp.radius
  let s = tickEar(w.ear, h, out.inside, inp.dt)
  if (s === 0 && inp.burst) s = burstEar(w.ear, h, heroD < BURST)
  out.strike = s
  if (s === 1) startApproach(w, inp.heroX, inp.heroZ, false)
  if (s === 2) return // the controller restarts the encounter
  if (inp.decoy) startApproach(w, inp.decoyX, inp.decoyZ, true)

  // ---- movement
  switch (w.mode) {
    case 'patrol': {
      const p = cfg.path[w.wp]
      const r = walkTo(w, p.x, p.z, 0.3, inp, cfg, boxes, bounds)
      if (r === 'blocked') {
        w.mode = 'blocked'
        w.timer = cfg.blockedWait
      } else if (r === 'arrived') {
        if (w.wp === cfg.snuffAt && inp.lampLit) {
          w.mode = 'snuff'
          w.timer = cfg.snuffSeconds
        } else if (w.wp === cfg.doorAt) {
          w.mode = 'door'
          w.timer = cfg.doorSeconds
        } else {
          w.wp = w.wp + 1 < cfg.path.length ? w.wp + 1 : cfg.loopFrom
        }
      }
      break
    }
    case 'snuff':
      w.timer -= inp.dt
      if (w.timer <= 0) {
        if (inp.lampLit) out.snuffed = true
        w.mode = 'patrol'
        w.wp = w.wp + 1 < cfg.path.length ? w.wp + 1 : cfg.loopFrom
      }
      break
    case 'door':
      w.timer -= inp.dt
      if (w.timer <= 0) {
        w.pass = 1
        w.mode = 'patrol'
        w.wp = w.wp + 1 < cfg.path.length ? w.wp + 1 : cfg.loopFrom
      }
      break
    case 'approach': {
      const r = walkTo(w, w.tx, w.tz, cfg.stop, inp, cfg, boxes, bounds)
      if (r === 'arrived' || r === 'blocked') {
        if (w.decoy) {
          out.atDecoy = true
          w.mode = 'done'
          w.heading = Math.atan2(w.tx - w.x, w.tz - w.z)
        } else {
          w.mode = 'listen'
          w.timer = cfg.listen
        }
      }
      break
    }
    case 'listen':
      w.timer -= inp.dt
      if (w.timer <= 0) {
        w.mode = 'patrol'
        w.wp = nearestWaypoint(w, cfg)
      }
      break
    case 'blocked':
      w.timer -= inp.dt
      if (w.timer <= 0) {
        w.mode = 'patrol'
        w.wp = w.wp + 1 < cfg.path.length ? w.wp + 1 : cfg.loopFrom
      }
      break
  }
}
