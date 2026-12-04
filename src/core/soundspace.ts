/**
 * Where each sound comes from, and how each place sounds. Pure TypeScript (no Howler, no DOM).
 *
 * A sound is heard from one of these places (`PLACEMENT`):
 * - 'head': inside the hero's head. Music stings, her own breath and matches, far sounds
 *   whose place the story does not give (a far bell, a far bark, a child counting far off).
 * - 'source': from the thing she just used (the interactable whose action played it).
 * - 'lamp': from the street lamp a reaction just put out.
 * - 'behind': a little way behind her back (the steps one beat late).
 * - { anchor }: always from one interactable's place (the wind chime, the sluice, the pit).
 *
 * A placed sound in another scene than hers, or very far away, falls back to 'head', so a
 * sound is never lost: at worst it plays as it did before it had a place.
 */
import { INTERACTABLES, INTERACT_POS, WORLD, type CueSound, type SceneId, type StageSound } from './content'
import { LAMPS } from './journey'

export type StageName = Exclude<StageSound, 'wellWake'>
export type FxName =
  | 'bell'
  | 'knock'
  | 'phone'
  | 'voice'
  | 'snuff'
  | 'swell'
  | 'match'
  | 'tune'
  | 'tam'
  | 'ring'
  | 'thud'
  | 'echo1'
  | 'echo2'
  | 'echo3'
  | 'underKnock'
  | 'lateStep'

/** Every generated sound (src/audio/synth.ts builds each one). */
export type SoundName = 'rain' | 'drone' | 'sting' | 'wellHum' | 'drips' | FxName | CueSound | StageName

export interface SoundSource {
  scene: SceneId
  x: number
  y: number
  z: number
}

export type Placement = 'head' | 'source' | 'lamp' | 'behind' | { anchor: string }

export const PLACEMENT: Record<SoundName, Placement> = {
  // the beds of each place, and the score
  rain: 'head',
  drone: 'head',
  drips: 'head', // all around the tunnel
  sting: 'head',
  swell: 'head',
  // her own body and hands
  breath: 'head',
  match: 'head',
  echo1: 'head', // her own steps coming back off the tunnel walls
  echo2: 'head',
  echo3: 'head',
  hiss: 'head', // the dead line, in the receiver at her ear
  // the story gives no place for these
  bell: 'head', // "a far bell"
  bark: 'head', // "one far bark"
  count: 'head', // "a child counting, far off"
  voice: 'head', // borrowed voices, all around
  scrape: 'head',
  shift: 'head',
  humFalse: 'head',
  bats: 'head', // overhead, all across the sky
  // made by the thing she touched
  knock: 'source', // she knocks on the hollow oak
  latch: 'source',
  creak: 'source',
  pageScrape: 'source',
  ring: 'source', // the plank she knocks
  thud: 'source',
  underKnock: 'source', // the answer from under that plank
  tune: 'source',
  falseHum: 'source',
  humTrue: 'source', // behind the window she looks through
  slam: 'source',
  bolt: 'source',
  scratch: 'source',
  grind: 'source',
  tap: 'source', // the callers pass the trunk or the oak
  shrineVoice: 'source', // the caller passes the shrine
  snuff: 'lamp',
  lateStep: 'behind',
  lateStep2: 'behind',
  chime: { anchor: 'j2_chime' },
  water: { anchor: 'u_sluice' },
  tam: { anchor: 'f_pit' }, // the boy at the pit's edge
  phone: 'source', // the caller passes the telephone of the scene
  wellHum: 'source', // the caller passes the well
}

/** How a placed sound fades with distance: full up to `ref` metres, then `ref / d`-ish. */
export interface Falloff {
  ref: number
  rolloff: number
}

export const FALLOFF_DEFAULT: Falloff = { ref: 2, rolloff: 1 }

export const FALLOFF: Partial<Record<SoundName, Falloff>> = {
  tap: { ref: 2, rolloff: 0 }, // the forest already sets its loudness by distance (tapVolume)
  shrineVoice: { ref: 2, rolloff: 0.5 }, // faint at any distance (B10)
  chime: { ref: 3, rolloff: 0.7 },
  wellHum: { ref: 5, rolloff: 0.6 }, // fills the square
  water: { ref: 6, rolloff: 0.5 }, // a broad roar
  phone: { ref: 2.5, rolloff: 1 },
}

/** Placed one-shot sounds further than this from her play in her head instead. */
export const MAX_SOURCE_DISTANCE = 45

/**
 * Loops that are placed once, when they start, and then run for as long as the hero stays in the
 * scene. They are never moved to her head for being far away: she may start the loop far off and
 * walk up to it, and the distance gain already makes a far one faint.
 */
export const SUSTAINED: ReadonlySet<SoundName> = new Set<SoundName>(['wellHum', 'phone'])

/**
 * The gain Web Audio's 'inverse' distance model gives a source `d` metres from the listener:
 * `ref / (ref + rolloff * (d - ref))`, and 1 inside `ref`. The PannerNodes do this themselves; the
 * game calls it only for a sound that has no rolloff of its own (the trunk's knock, `Room.tsx`).
 * The tests and the browser probe in `.smoke/` check the real node against it.
 */
export function distanceGain(d: number, f: Falloff = FALLOFF_DEFAULT): number {
  const dd = Math.max(d, f.ref)
  return f.ref / (f.ref + f.rolloff * (dd - f.ref))
}

/**
 * Where a point lies relative to a listener at (x, z) who faces `yaw` (the camera, `forwardOf`):
 * `pan` is -1 straight to her left and 1 straight to her right, `front` is 1 straight ahead and -1
 * straight behind, both 0 when the source is on top of her.
 */
export function bearing(l: { x: number; z: number; yaw: number }, sx: number, sz: number): { dist: number; pan: number; front: number } {
  const dx = sx - l.x
  const dz = sz - l.z
  const dist = Math.hypot(dx, dz)
  if (dist < 1e-9) return { dist: 0, pan: 0, front: 0 }
  const fx = -Math.sin(l.yaw)
  const fz = -Math.cos(l.yaw)
  // right = forward x up, with up = (0, 1, 0): (-fz, 0, fx)
  return { dist, pan: (dx * -fz + dz * fx) / dist, front: (dx * fx + dz * fz) / dist }
}

/** Ear height of the listener, and how far behind her the late steps fall. */
export const EAR_Y = 1.6
export const BEHIND_M = 2.5

const interactScene = new Map(INTERACTABLES.map((d) => [d.id, d.scene]))

/** Where an interactable is: its prop's centre, or its INTERACT_POS point. */
export function soundSourceFor(id: string): SoundSource | null {
  const scene = interactScene.get(id)
  if (!scene) return null
  const prop = WORLD[scene].props.find((p) => p.interact === id)
  if (prop) return { scene, x: prop.x, y: prop.h / 2, z: prop.z }
  const p = INTERACT_POS[id]
  return p ? { scene, x: p.x, y: p.y, z: p.z } : null
}

/** Where a journey street lamp burns, or null for any other light. */
export function lampSource(id: string): SoundSource | null {
  const l = LAMPS.find((q) => q.id === id)
  return l ? { scene: 'journey', x: l.x, y: 2.6, z: l.z } : null
}

/** The well in the square (stage 6 and 7): its hum comes from here. */
const wellProp = WORLD.village.props.find((p) => p.id === 'well')
export const WELL: SoundSource = { scene: 'village', x: wellProp?.x ?? 0, y: 0.6, z: wellProp?.z ?? 1 }

/** The telephone that rings in a scene, if one does. */
export function phoneSource(scene: SceneId): SoundSource | null {
  for (const id of ['h_phone', 'u_phone']) {
    const s = soundSourceFor(id)
    if (s && s.scene === scene) return s
  }
  return null
}

/** The direction the camera looks, flat on the ground (x, z). Yaw 0 looks north (-z). */
export function forwardOf(yaw: number, out: { x: number; z: number }) {
  out.x = -Math.sin(yaw)
  out.z = -Math.cos(yaw)
  return out
}

export interface Listener {
  scene: SceneId
  x: number
  z: number
  /** The way the hero faces (live.heading). */
  heading: number
}

/**
 * The point a sound plays from, written into `out`, or false for 'head'.
 * `ctx` is the source the caller knows: the thing used, the lamp put out, or a given point.
 */
export function placeSound(name: SoundName, listener: Listener, ctx: SoundSource | null, out: { x: number; y: number; z: number }): boolean {
  const p = PLACEMENT[name]
  let src: SoundSource | null = null
  if (p === 'head') return false
  if (p === 'behind') {
    // Her back is opposite the way she faces.
    out.x = listener.x + Math.sin(listener.heading) * BEHIND_M
    out.y = 0.3
    out.z = listener.z + Math.cos(listener.heading) * BEHIND_M
    return true
  }
  if (typeof p === 'object') src = soundSourceFor(p.anchor)
  else src = ctx
  if (!src || src.scene !== listener.scene) return false
  if (!SUSTAINED.has(name) && Math.hypot(src.x - listener.x, src.z - listener.z) > MAX_SOURCE_DISTANCE) return false
  out.x = src.x
  out.y = src.y
  out.z = src.z
  return true
}

/** How a place sounds: reverb length in seconds and how much of it is heard (0..1). */
export interface Acoustics {
  decay: number
  wet: number
}

/**
 * Small rooms ring briefly, stone tunnels and the well chamber ring long, the open
 * forest hardly at all. The implementation's design (the story does not describe it).
 */
export const ACOUSTICS: Record<SceneId, Acoustics> = {
  room: { decay: 0.5, wet: 0.1 },
  house: { decay: 0.8, wet: 0.14 },
  school: { decay: 0.9, wet: 0.14 },
  reeve: { decay: 0.8, wet: 0.14 },
  hallam: { decay: 0.8, wet: 0.14 },
  village: { decay: 1.1, wet: 0.1 },
  journey: { decay: 1.4, wet: 0.07 },
  way: { decay: 2.4, wet: 0.26 },
  hollow: { decay: 3.2, wet: 0.3 },
}
