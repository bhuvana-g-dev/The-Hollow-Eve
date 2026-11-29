/**
 * The Shadow figure's rules (story.md B3 "The Tall One", B9 Stage 5): it appears 9 m behind the
 * player, and is gone after 6 s or as soon as the player looks at it (30° cone).
 * Pure: no react, three or DOM. The scene (src/scene/Shadow.tsx) only draws it.
 */
import { segmentEnter, expand, type Box, type Vec2 } from './collision'

export const SHADOW = {
  /** How far behind the camera it appears, in metres. */
  distance: 9,
  /** It vanishes this long after it appears. */
  lifetimeMs: 6000,
  /** For this long after it appears it cannot be "looked at" away (the turn that made it appear). */
  graceMs: 500,
  /** Half-angle of the look cone, in degrees. */
  coneDeg: 30,
  /** Indoors it keeps this far from a wall. */
  wallMargin: 0.6,
  /** Indoors it keeps this far from a solid prop. */
  propMargin: 0.5,
  /** Indoors it is never closer than this to the camera when the room allows it. */
  minDistance: 3,
} as const

const COS_CONE = Math.cos((SHADOW.coneDeg * Math.PI) / 180)

/**
 * Whether the figure is gone. `fwdX`/`fwdZ` is the camera's flattened, unit look direction.
 * A figure on top of the camera counts as looked at.
 */
export function shadowGone(
  ageMs: number,
  camX: number,
  camZ: number,
  fwdX: number,
  fwdZ: number,
  sx: number,
  sz: number,
): boolean {
  if (ageMs > SHADOW.lifetimeMs) return true
  if (ageMs <= SHADOW.graceMs) return false
  const dx = sx - camX
  const dz = sz - camZ
  const d = Math.hypot(dx, dz)
  if (d < 1e-6) return true
  return (fwdX * dx + fwdZ * dz) / d > COS_CONE
}

/** Angles tried around "straight behind", in order. The first that leaves enough room wins. */
const FAN = [0, 35, -35, 70, -70, 105, -105, 140, -140]
const FAN_COS = FAN.map((a) => Math.cos((a * Math.PI) / 180))
const FAN_SIN = FAN.map((a) => Math.sin((a * Math.PI) / 180))

/** Distance along (ox,oz)+t*(dx,dz), 0..max, before the point leaves `inner` or enters a blocker. */
function clearRun(ox: number, oz: number, dx: number, dz: number, max: number, inner: Box, blockers: readonly Box[]): number {
  let t = max
  // Leave the inner box: the ray starts inside it (or the run is 0).
  if (ox < inner.minX || ox > inner.maxX || oz < inner.minZ || oz > inner.maxZ) return 0
  if (dx > 1e-9) t = Math.min(t, (inner.maxX - ox) / dx)
  else if (dx < -1e-9) t = Math.min(t, (inner.minX - ox) / dx)
  if (dz > 1e-9) t = Math.min(t, (inner.maxZ - oz) / dz)
  else if (dz < -1e-9) t = Math.min(t, (inner.minZ - oz) / dz)
  t = Math.max(0, t)
  for (const b of blockers) {
    const f = segmentEnter(ox, oz, ox + dx * t, oz + dz * t, b)
    if (f < 1) t *= f
  }
  return t
}

/**
 * Where the figure stands. `fwdX`/`fwdZ` is the camera's flattened unit look direction, so
 * "behind" is the opposite way. Outdoors (`room` null) it is exactly `distance` metres behind.
 * Indoors the 9 m is cut short where a wall or a solid prop would be, so it stays on the line
 * behind the player instead of being pushed to the front of the room or into the furniture.
 * If the room has no space behind (the camera is against a wall), it tries angles around it.
 */
export function shadowSpot(
  camX: number,
  camZ: number,
  fwdX: number,
  fwdZ: number,
  room: Box | null,
  solids: readonly Box[],
  out: Vec2,
): Vec2 {
  const len = Math.hypot(fwdX, fwdZ)
  const bx = len > 1e-9 ? -fwdX / len : 0
  const bz = len > 1e-9 ? -fwdZ / len : 1
  if (!room) {
    out.x = camX + bx * SHADOW.distance
    out.z = camZ + bz * SHADOW.distance
    return out
  }
  const inner: Box = {
    minX: room.minX + SHADOW.wallMargin,
    maxX: room.maxX - SHADOW.wallMargin,
    minZ: room.minZ + SHADOW.wallMargin,
    maxZ: room.maxZ - SHADOW.wallMargin,
  }
  const grown = solids.map((b) => expand(b, SHADOW.propMargin))
  // The camera itself may sit inside the margin: start from the nearest point inside it.
  const ox = Math.min(inner.maxX, Math.max(inner.minX, camX))
  const oz = Math.min(inner.maxZ, Math.max(inner.minZ, camZ))
  // Do not start the run inside a grown prop box either.
  const free = grown.filter((b) => !(ox > b.minX && ox < b.maxX && oz > b.minZ && oz < b.maxZ))
  let bestT = -1
  let bestI = 0
  for (let i = 0; i < FAN.length; i++) {
    const dx = bx * FAN_COS[i] - bz * FAN_SIN[i]
    const dz = bx * FAN_SIN[i] + bz * FAN_COS[i]
    const t = clearRun(ox, oz, dx, dz, SHADOW.distance, inner, free)
    if (t > bestT + 1e-9) {
      bestT = t
      bestI = i
    }
    if (t >= SHADOW.minDistance || t >= SHADOW.distance - 1e-9) {
      bestT = t
      bestI = i
      break
    }
  }
  out.x = ox + (bx * FAN_COS[bestI] - bz * FAN_SIN[bestI]) * bestT
  out.z = oz + (bx * FAN_SIN[bestI] + bz * FAN_COS[bestI]) * bestT
  return out
}
