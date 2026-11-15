export interface Box {
  minX: number
  maxX: number
  minZ: number
  maxZ: number
}

export interface Vec2 {
  x: number
  z: number
}

const EPS = 1e-4

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v))

export function circleOverlapsBox(x: number, z: number, r: number, b: Box): boolean {
  const dx = x - clamp(x, b.minX, b.maxX)
  const dz = z - clamp(z, b.minZ, b.maxZ)
  return dx * dx + dz * dz < r * r
}

/** Push a circle out of a box along the contact normal. */
export function pushOut(p: Vec2, r: number, b: Box): Vec2 {
  const cx = clamp(p.x, b.minX, b.maxX)
  const cz = clamp(p.z, b.minZ, b.maxZ)
  const dx = p.x - cx
  const dz = p.z - cz
  const d2 = dx * dx + dz * dz
  if (d2 >= r * r) return p
  if (d2 > 0) {
    const d = Math.sqrt(d2)
    const k = (r + EPS - d) / d
    return { x: p.x + dx * k, z: p.z + dz * k }
  }
  // Centre is inside the box: leave through the nearest face.
  const left = p.x - b.minX
  const right = b.maxX - p.x
  const near = p.z - b.minZ
  const far = b.maxZ - p.z
  const m = Math.min(left, right, near, far)
  if (m === left) return { x: b.minX - r - EPS, z: p.z }
  if (m === right) return { x: b.maxX + r + EPS, z: p.z }
  if (m === near) return { x: p.x, z: b.minZ - r - EPS }
  return { x: p.x, z: b.maxZ + r + EPS }
}

/**
 * Move a circle by (dx, dz). The move is split into small steps so a fast move
 * cannot skip over a thin box. Contact with a box slides along it.
 */
export function move(
  start: Vec2,
  dx: number,
  dz: number,
  r: number,
  boxes: readonly Box[],
  bounds: Box,
): Vec2 {
  const maxStep = r * 0.5
  const steps = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dz)) / maxStep))
  let p: Vec2 = { x: start.x, z: start.z }
  for (let i = 0; i < steps; i++) {
    p = { x: p.x + dx / steps, z: p.z + dz / steps }
    // Two passes resolve corners where two boxes meet.
    for (let pass = 0; pass < 2; pass++) {
      for (const b of boxes) p = pushOut(p, r, b)
    }
    p = {
      x: clamp(p.x, bounds.minX + r, bounds.maxX - r),
      z: clamp(p.z, bounds.minZ + r, bounds.maxZ - r),
    }
  }
  return p
}

/**
 * Where the segment A->B first enters the box, as a fraction t in [0, 1].
 * Returns 1 when the segment never enters it. Used to keep the camera out of walls.
 */
export function segmentEnter(ax: number, az: number, bx: number, bz: number, b: Box): number {
  let t0 = 0
  let t1 = 1
  const axes: [number, number, number, number][] = [
    [ax, bx - ax, b.minX, b.maxX],
    [az, bz - az, b.minZ, b.maxZ],
  ]
  for (const [a, d, lo, hi] of axes) {
    if (Math.abs(d) < 1e-9) {
      if (a < lo || a > hi) return 1
      continue
    }
    let ta = (lo - a) / d
    let tb = (hi - a) / d
    if (ta > tb) [ta, tb] = [tb, ta]
    t0 = Math.max(t0, ta)
    t1 = Math.min(t1, tb)
    if (t0 > t1) return 1
  }
  return t0
}

export function expand(b: Box, m: number): Box {
  return { minX: b.minX - m, maxX: b.maxX + m, minZ: b.minZ - m, maxZ: b.maxZ + m }
}

export function boxFromCentre(x: number, z: number, w: number, d: number): Box {
  return { minX: x - w / 2, maxX: x + w / 2, minZ: z - d / 2, maxZ: z + d / 2 }
}
