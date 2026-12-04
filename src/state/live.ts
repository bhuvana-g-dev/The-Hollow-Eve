/**
 * Per-frame values shared between the 3D scene and the DOM map.
 * Plain mutable object on purpose: it changes every frame, so it must never
 * live in React state. The scene writes it, the map reads it from a
 * requestAnimationFrame loop.
 */
export const live = {
  x: 0,
  z: 0,
  /** Direction the hero faces. 0 faces north (negative z). */
  heading: 0,
  /** Direction the camera looks, the same convention: what the hero's ears face (audio). */
  yaw: 0,
  /** Current rain, 0..1, smoothed. */
  rain: 0,
  /** Current fog distance in metres. */
  fogFar: 55,
  /** Walked path as x, z pairs, for the map trail. */
  trail: [] as number[],
  /** Bumps whenever a point is added to the trail. */
  trailVersion: 0,
  /** How loud the hero is this frame (story.md B14). */
  noise: 'still' as 'still' | 'creep' | 'walk' | 'sprint',
  /** The lamp is hooded (Q held, with the hooded lamp). */
  hooded: false,
  /** 0..1 progress of striking a match to relight the lantern (R held). */
  relight: 0,
  /** The fog cannot be thinner than this while a scripted moment holds it close (the hill's bell). */
  fogCap: Infinity,
  /** How far her bedroom door has swung open, 0..1, while she walks herself out (src/core/departure.ts). */
  door: 0,
  /** 0..1: the slate is out of the hollow oak and in her hands (src/core/gestures.ts). Hides the one in the tree. */
  gHold: 0,
}

// Dev-only handle for automated smoke checks (the hero's position). Not present in production builds.
if (import.meta.env.DEV && typeof window !== 'undefined') (window as unknown as { __live: typeof live }).__live = live

const TRAIL_STEP = 5

/** Add a point to the trail once the hero has moved far enough from the last one. */
export function trackTrail(x: number, z: number) {
  const t = live.trail
  const n = t.length
  if (n >= 2 && Math.hypot(x - t[n - 2], z - t[n - 1]) < TRAIL_STEP) return
  t.push(x, z)
  live.trailVersion++
}

export function resetLive(x = 0, z = 0) {
  live.x = x
  live.z = z
  live.heading = 0
  live.yaw = 0
  live.rain = 0
  live.fogFar = 55
  live.fogCap = Infinity
  live.door = 0
  live.gHold = 0
  live.trail = []
  live.trailVersion++
}
