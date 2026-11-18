import { INTERACTABLES, INTERACT_POS, WORLD, type SceneId } from './content'

/** Something the player can act on: a box (furniture) or a point (small item). */
export interface Candidate {
  id: string
  x: number
  z: number
  hw: number
  hd: number
  /** Height for the marker shown above it. */
  y: number
}

export function candidatesFor(scene: SceneId): Candidate[] {
  const out: Candidate[] = []
  for (const def of INTERACTABLES) {
    if (def.scene !== scene || def.panel) continue
    const prop = WORLD[scene].props.find((p) => p.interact === def.id)
    if (prop) {
      out.push({ id: def.id, x: prop.x, z: prop.z, hw: prop.w / 2, hd: prop.d / 2, y: prop.h + 0.35 })
    } else {
      const p = INTERACT_POS[def.id]
      if (p) out.push({ id: def.id, x: p.x, z: p.z, hw: 0, hd: 0, y: p.y + 0.45 })
    }
  }
  return out
}

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v))

/**
 * The nearest available candidate within reach that is roughly in front of the
 * player. (fx, fz) is the unit facing direction. Pure and allocation-free.
 */
export function pickTarget(
  px: number,
  pz: number,
  fx: number,
  fz: number,
  cands: readonly Candidate[],
  available: (id: string) => boolean,
  reach = 1.4,
  minDot = -0.2,
): string | null {
  let best: string | null = null
  let bestD = Infinity
  for (const c of cands) {
    if (!available(c.id)) continue
    const dx = clamp(px, c.x - c.hw, c.x + c.hw) - px
    const dz = clamp(pz, c.z - c.hd, c.z + c.hd) - pz
    const d = Math.hypot(dx, dz)
    if (d > reach) continue
    if (d > 0.05 && (dx * fx + dz * fz) / d < minDot) continue
    if (d < bestD) {
      bestD = d
      best = c.id
    }
  }
  return best
}
