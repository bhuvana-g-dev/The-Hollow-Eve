/**
 * The Gallery of the Quiet Ones (story.md B12 8.3, B14). Pure TypeScript, allocation-free.
 *
 * Eight Quiet Ones stand in niches either side of a narrow corridor. Each is an ordinary
 * Listener under the B14 rule at scale x0.4. A figure that hears the hero APPROACHES by
 * one step of at most 0.6 m toward the heard spot, and never ends closer than 1.2 m to it.
 * They do not walk the corridor: they stand where they were taken.
 */
import { newEar, resetEar, tickEar, burstEar, type Ear, type Hush, type StrikeResult } from './hush'

export const GALLERY = {
  scale: 0.4,
  /** Stopping distance: always larger than the still radius (1.5 x 0.4 = 0.6 m). */
  stop: 1.2,
  /** The most a figure moves out of its niche when it hears. */
  step: 0.6,
  /** The hero's lane: the corridor floor is kerbed to |x| <= laneHalf (B14: 1.8 m from the niches). */
  laneHalf: 0.6,
  nicheX: 1.8,
}

/**
 * The lamp jars along the Gallery wall (B12 8.3): they die one by one as the hero passes,
 * so there is no retreat. Each jar's z, alternating walls. A jar goes out once the hero has
 * been `JAR_PASS` metres beyond it. Visual only: it changes nothing about hearing.
 */
export const GALLERY_JARS: readonly number[] = [-3, -7, -11, -15, -19, -23, -27, -31]
export const JAR_PASS = 1

/** `furthestZ` is the farthest north (lowest z) the hero has reached in the corridor this round. */
export function jarLit(jarZ: number, furthestZ: number): boolean {
  return furthestZ > jarZ - JAR_PASS
}

/**
 * The tunnel echo (B12 8.3): a scripted cue, not detection. Each time the hero starts walking
 * in the Keeper's Way their steps come back once, then twice, then three times.
 */
export const ECHO = { max: 3, gapS: 4 }

/** How many echoes the `n`th walk (counting from 0) gets. */
export function echoCount(n: number): 1 | 2 | 3 {
  return Math.min(ECHO.max, Math.max(0, Math.floor(n)) + 1) as 1 | 2 | 3
}

export interface Figure {
  homeX: number
  homeZ: number
  x: number
  z: number
  ear: Ear
}

/** Niche positions in the `way` scene: four each side, staggered. */
export const FIGURE_HOMES: ReadonlyArray<readonly [number, number]> = [
  [-1.8, -6], [1.8, -9], [-1.8, -12], [1.8, -15], [-1.8, -18], [1.8, -21], [-1.8, -24], [1.8, -27],
]

/** Figures standing at the given homes (the Gallery's niches, or the Chorus's ring in Stage 9). */
export function newFigures(homes: ReadonlyArray<readonly [number, number]>): Figure[] {
  return homes.map(([x, z]) => ({ homeX: x, homeZ: z, x, z, ear: newEar() }))
}

export function newGallery(): Figure[] {
  return newFigures(FIGURE_HOMES)
}

export function resetGallery(fs: Figure[]): void {
  for (const f of fs) {
    f.x = f.homeX
    f.z = f.homeZ
    resetEar(f.ear)
  }
}

/**
 * B12 (u_gallery): "the Quiet Ones turn back to the wall together." Each figure that stepped out
 * goes back into its niche at `speed` m/s. Returns true when every figure is home.
 */
export function returnHome(fs: Figure[], dt: number, speed: number): boolean {
  let home = true
  const step = speed * dt
  for (let i = 0; i < fs.length; i++) {
    const f = fs[i]
    const dx = f.homeX - f.x
    const dz = f.homeZ - f.z
    const d = Math.sqrt(dx * dx + dz * dz)
    if (d <= step || d < 1e-6) {
      f.x = f.homeX
      f.z = f.homeZ
    } else {
      f.x += (dx / d) * step
      f.z += (dz / d) * step
      home = false
    }
  }
  return home
}

/** The yaw at which a Gallery figure faces its wall (away from the lane). */
export function wallYaw(f: Figure): number {
  return f.homeX < 0 ? -Math.PI / 2 : Math.PI / 2
}

export interface GalleryOutput {
  strike: StrikeResult
  /** The hero is inside at least one figure's radius (pauses the quiet timer). */
  inside: boolean
}

/**
 * Advance every figure. `radius` is the hero's heard radius already scaled by GALLERY.scale.
 * `burst` is a one-off noise at the hero this frame (BURST_RADIUS x scale).
 */
export function stepGallery(
  fs: Figure[], h: Hush, heroX: number, heroZ: number, radius: number, burst: boolean, burstRadius: number,
  dt: number, out: GalleryOutput,
): void {
  out.strike = 0
  out.inside = false
  for (let i = 0; i < fs.length; i++) {
    const f = fs[i]
    const dx = heroX - f.x
    const dz = heroZ - f.z
    const d = Math.sqrt(dx * dx + dz * dz)
    const inside = d < radius
    if (inside) out.inside = true
    let s = tickEar(f.ear, h, inside, dt)
    if (s === 0 && burst) s = burstEar(f.ear, h, d < burstRadius)
    if (s === 0) continue
    // Approach: one step toward the heard spot, stopping short of it.
    const hx = heroX - f.homeX
    const hz = heroZ - f.homeZ
    const hd = Math.sqrt(hx * hx + hz * hz)
    const move = Math.min(GALLERY.step, Math.max(0, hd - GALLERY.stop))
    if (hd > 1e-6) {
      f.x = f.homeX + (hx / hd) * move
      f.z = f.homeZ + (hz / hd) * move
    }
    if (s > out.strike) out.strike = s
    if (s === 2) return
  }
}
