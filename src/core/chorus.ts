/**
 * The Chorus (story.md B12 Stage 9, B14). Pure TypeScript.
 *
 * Forty Quiet Ones stand round the pit, facing inward. Each one is an ordinary Listener with
 * the Gallery's tuning (B14 table 7: scale x0.4, a step of at most 0.6 m, stopping 1.2 m from
 * the heard spot), so the same `stepGallery` runs them. The Chorus has no radius, movement or
 * strike of its own: its voices are voice only.
 *
 * Geometry (the `hollow` scene, WORLD.hollow): the pit is centred on (0, 0). A stone lane runs
 * from the chamber door (z = doorZ) north to the pit's south edge (z = pitEdge), along x = 0,
 * kerbed to |x| <= laneHalf by the black oil either side. The two rings leave a gap round the
 * lane so that every figure is at least `laneGap` from the lane's centre line (B14: 1.8 m).
 */
import { GALLERY, newFigures, type Figure } from './gallery'

export const CHORUS = {
  scale: GALLERY.scale,
  stop: GALLERY.stop,
  step: GALLERY.step,
  laneHalf: 0.6,
  /** B14: the lane is at least this far from every figure. */
  laneGap: 1.8,
  doorZ: 10,
  /** The pit is a 2.4 m square; the lane meets its south edge. */
  pitHalf: 1.2,
  pitEdge: 1.2,
  /** Inner and outer ring: radius, figures, and the first angle (degrees from the lane, either side). */
  rings: [
    { r: 3.5, count: 20, fromDeg: 33 },
    { r: 5, count: 20, fromDeg: 24 },
  ],
}

function ring(r: number, count: number, fromDeg: number): [number, number][] {
  const out: [number, number][] = []
  const span = 360 - 2 * fromDeg
  for (let i = 0; i < count; i++) {
    const a = ((fromDeg + (span * i) / (count - 1)) * Math.PI) / 180
    // Angle 0 points south, toward the door (+z).
    out.push([Math.round(r * Math.sin(a) * 1000) / 1000, Math.round(r * Math.cos(a) * 1000) / 1000])
  }
  return out
}

/** Where each of the forty stands. */
export const CHORUS_HOMES: ReadonlyArray<readonly [number, number]> = CHORUS.rings.flatMap((g) => ring(g.r, g.count, g.fromDeg))

export function newChorus(): Figure[] {
  return newFigures(CHORUS_HOMES)
}

/** Distance from a point to the lane's centre line (x = 0, from the pit edge to the door). */
export function laneDistance(x: number, z: number): number {
  const cz = Math.min(CHORUS.doorZ, Math.max(CHORUS.pitEdge, z))
  return Math.hypot(x, z - cz)
}
