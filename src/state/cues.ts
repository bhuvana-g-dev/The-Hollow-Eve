/**
 * Journey slice 10: per-frame state of the journey's scripted cues. Plain mutable objects on
 * purpose (read every frame by the scene, so never React state). The store writes them from
 * reactions; nothing here is saved: lasting changes live in flags and `fx.lightsOut`/`lightsOn`.
 */
import { newForest, resetForest } from '../core/forest'

export const cues = {
  /** Named lights flickering until a time (performance.now ms): lamp ids, lamp groups, houses, `watcher_<i>`. */
  flicker: new Map<string, number>(),
  /** Named lights flaring brighter until a time (the festival glow). */
  flare: new Map<string, number>(),
  /** When the red route last started to draw on the map (B10 Section 1). */
  routeDrawAt: -Infinity,
  /** The falling rain on the journey is thinned to `rainQuietTo` until this time (a `silence` with rain). */
  rainQuietUntil: 0,
  rainQuietTo: 1,
  /** "The Answering Wood" (src/core/forest.ts). */
  forest: newForest(),
  /** When the hooded lamp was taken: the lantern warms from here (B10 Section 3). */
  warmAt: -Infinity,
  /** The Tallow Green chime is sounding (it stops if the hero turns away). */
  chimeOn: false,
}

export function flickerLight(id: string, ms: number) {
  cues.flicker.set(id, performance.now() + ms)
}

export function flareLight(id: string, ms: number) {
  cues.flare.set(id, performance.now() + ms)
}

export function quietRain(ms: number, to: number) {
  cues.rainQuietUntil = performance.now() + ms
  cues.rainQuietTo = to
}

/** Until when a light flickers: its own id or its group's, whichever is later. 0 when it does not. */
export function flickerUntil(id: string, group?: string): number {
  const a = cues.flicker.get(id) ?? 0
  const b = group ? (cues.flicker.get(group) ?? 0) : 0
  return a > b ? a : b
}

/**
 * The lightsOut entry that means "this house's curtains are closed" (the `curtain` Fx). Kept in
 * lightsOut so it is saved; the save keeps only ids of letters, digits and underscores.
 */
export const curtainKey = (houseId: string) => `curtain_${houseId}`

export function resetCues() {
  cues.flicker.clear()
  cues.flare.clear()
  cues.routeDrawAt = -Infinity
  cues.rainQuietUntil = 0
  cues.rainQuietTo = 1
  resetForest(cues.forest)
  cues.warmAt = -Infinity
  cues.chimeOn = false
}
