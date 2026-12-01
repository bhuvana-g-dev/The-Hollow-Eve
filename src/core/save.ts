/**
 * Save and continue. Pure TypeScript: no storage, React, three or DOM here.
 * The store writes the snapshot to localStorage (src/state/save.ts); this module checks it
 * and works out where a loaded game should resume.
 *
 * Only story state is saved (flags, belongings, lights that went out, where the hero stood).
 * Per-frame encounter state (the Lamplighter, the Gallery, the Chorus, the hill's bell) is not:
 * a loaded game starts that round over, the same way a soft fail does (story.md B14).
 */
import { ITEMS, WORLD, type SceneId } from './content'
import { endingOf, type EndingId } from './dialogue'
import { HEARD_MAX } from './captions'
import { settledLightsOut } from './fxlogic'

export const SAVE_VERSION = 1
export const SAVE_KEY = 'hollow-eve-save'

export interface SavePos {
  x: number
  z: number
  yaw: number
}

export interface SaveData {
  v: typeof SAVE_VERSION
  scene: SceneId
  flags: Record<string, true>
  inventory: string[]
  hero: 'girl' | 'boy'
  pos: SavePos | null
  lightsOut: string[]
  doorOpen: boolean
  lanternOut: boolean
  sitters: number
  /** The diary's "Voices in the dark" log (slice 11). Optional: older saves have none. */
  heard?: string[]
}

/** Longest caption line a save may carry back into the diary. */
const HEARD_LINE_MAX = 400

/** Where the hero stands after leaving the Keeper's House at night (the street's safe point). */
export const NIGHT_STEP: SavePos = { x: 0, z: -21.5, yaw: Math.PI }

const SCENES = Object.keys(WORLD) as SceneId[]
const ID = /^[a-z0-9_]{1,40}$/i

const isNum = (n: unknown): n is number => typeof n === 'number' && Number.isFinite(n)

function inBounds(scene: SceneId, p: SavePos): boolean {
  const b = WORLD[scene].bounds
  return p.x >= b.minX && p.x <= b.maxX && p.z >= b.minZ && p.z <= b.maxZ
}

/** Read a saved game. Anything malformed, from another version, or unknown returns null (a new game). */
export function parseSave(raw: string | null | undefined): SaveData | null {
  if (!raw) return null
  let o: unknown
  try {
    o = JSON.parse(raw)
  } catch {
    return null
  }
  if (!o || typeof o !== 'object') return null
  const d = o as Record<string, unknown>
  if (d.v !== SAVE_VERSION) return null
  if (typeof d.scene !== 'string' || !SCENES.includes(d.scene as SceneId)) return null
  const scene = d.scene as SceneId
  if (!d.flags || typeof d.flags !== 'object' || Array.isArray(d.flags)) return null

  const flags: Record<string, true> = {}
  for (const [k, val] of Object.entries(d.flags as Record<string, unknown>)) {
    if (val === true && ID.test(k)) flags[k] = true
  }
  const inventory = Array.isArray(d.inventory)
    ? [...new Set(d.inventory.filter((i): i is string => typeof i === 'string' && i in ITEMS))]
    : []
  const lightsOut = Array.isArray(d.lightsOut)
    ? [...new Set(d.lightsOut.filter((i): i is string => typeof i === 'string' && ID.test(i)))]
    : []
  let pos: SavePos | null = null
  const p = d.pos as Record<string, unknown> | null | undefined
  if (p && isNum(p.x) && isNum(p.z) && isNum(p.yaw)) {
    const cand = { x: p.x, z: p.z, yaw: p.yaw }
    if (inBounds(scene, cand)) pos = cand
  }
  const sitters = isNum(d.sitters) ? Math.max(0, Math.min(6, Math.round(d.sitters))) : 0
  const heard = Array.isArray(d.heard)
    ? d.heard.filter((h): h is string => typeof h === 'string' && h.length > 0 && h.length <= HEARD_LINE_MAX).slice(-HEARD_MAX)
    : []

  return {
    v: SAVE_VERSION,
    scene,
    flags,
    inventory,
    hero: d.hero === 'boy' ? 'boy' : 'girl',
    pos,
    lightsOut,
    doorOpen: d.doorOpen === true,
    lanternOut: d.lanternOut === true,
    sitters,
    ...(heard.length ? { heard } : {}),
  }
}

/**
 * What is in storage under the save key (task 2.7, requirement 11.5):
 * `none` nothing there; `ok` a save the game can load; `version` a save written by another
 * version of the game; `corrupt` anything else (not JSON, wrong shape, an empty value).
 * The start screen says so when it is not `none` or `ok`, and the stored value is left
 * alone until the player starts a new game.
 */
export type SaveStatus = 'none' | 'ok' | 'corrupt' | 'version'

export function saveStatus(raw: string | null | undefined): SaveStatus {
  if (raw === null || raw === undefined) return 'none'
  if (parseSave(raw)) return 'ok'
  try {
    const o: unknown = JSON.parse(raw)
    if (o && typeof o === 'object' && !Array.isArray(o)) {
      const v = (o as Record<string, unknown>).v
      if (isNum(v) && v !== SAVE_VERSION) return 'version'
    }
  } catch {
    /* not JSON: corrupt */
  }
  return 'corrupt'
}

// --------------------------------------------------------------- settings

export type Quality = 'low' | 'high'

/** Player settings, kept between visits (requirement 12.3, 12.4). */
export interface Settings {
  muted: boolean
  /** null: follow the system's "reduce motion" setting. Head bob, drips, sway and animated turns. */
  reduceMotion: boolean | null
  /**
   * Requirement 9.6: light flicker becomes a slow, low-contrast change (no more than three
   * flashes a second). null: follow reduce-motion.
   */
  reduceFlicker: boolean | null
  hero: 'girl' | 'boy'
  /** Master volume, 0 to 1. */
  volume: number
  /**
   * Music volume, 0 to 1, on top of the master volume (task 3.2). Covers the rain, the drone and the
   * dripping bed. Older saves have none: they get the default (full), so the mix is unchanged.
   */
  musicVolume: number
  /** Effects volume, 0 to 1, on top of the master volume (task 3.2). Everything that is not music. */
  effectsVolume: number
  /** Mouse sensitivity multiplier. */
  sensitivity: number
  /** Vertical field of view of the game camera, in degrees. Older saves have none: they get the default. */
  fov: number
  invertY: boolean
  /** Show captions for speech and sound cues. */
  subtitles: boolean
  /** Size of all HUD text. */
  uiScale: number
  /** low: no anti-aliasing, pixel ratio 0.75, half the rain, and a draw distance 20% short of the fog's end. high: anti-aliasing and pixel ratio up to 1.5. */
  quality: Quality
}

export const SETTING_RANGES = {
  volume: { min: 0, max: 1 },
  musicVolume: { min: 0, max: 1 },
  effectsVolume: { min: 0, max: 1 },
  sensitivity: { min: 0.3, max: 2.5 },
  /**
   * Vertical field of view in degrees (task 3.1). 60 is the look the game shipped with and stays the
   * default and the narrowest choice, so nobody gets a view tighter than before. 100 is a wide view that
   * still avoids strong edge stretching. Chosen by judgement, not measured in a browser.
   */
  fov: { min: 60, max: 100 },
  uiScale: { min: 0.85, max: 1.4 },
} as const

export const DEFAULT_SETTINGS: Settings = {
  muted: false,
  reduceMotion: null,
  reduceFlicker: null,
  hero: 'girl',
  volume: 1,
  musicVolume: 1,
  effectsVolume: 1,
  sensitivity: 1,
  fov: 60,
  invertY: false,
  subtitles: true,
  uiScale: 1,
  quality: 'high',
}

const clampTo = (n: number, r: { min: number; max: number }) => Math.min(r.max, Math.max(r.min, n))

/**
 * Read settings. Missing or invalid fields take their defaults (older saves had only
 * muted, reduceMotion and hero); numbers are clamped to their ranges. Never throws.
 */
export function parseSettings(raw: string | null | undefined): Settings {
  const out: Settings = { ...DEFAULT_SETTINGS }
  if (!raw) return out
  let o: unknown
  try {
    o = JSON.parse(raw)
  } catch {
    return out
  }
  if (!o || typeof o !== 'object' || Array.isArray(o)) return out
  const d = o as Record<string, unknown>
  if (typeof d.muted === 'boolean') out.muted = d.muted
  if (typeof d.reduceMotion === 'boolean') out.reduceMotion = d.reduceMotion
  if (typeof d.reduceFlicker === 'boolean') out.reduceFlicker = d.reduceFlicker
  if (d.hero === 'boy' || d.hero === 'girl') out.hero = d.hero
  if (isNum(d.volume)) out.volume = clampTo(d.volume, SETTING_RANGES.volume)
  if (isNum(d.musicVolume)) out.musicVolume = clampTo(d.musicVolume, SETTING_RANGES.musicVolume)
  if (isNum(d.effectsVolume)) out.effectsVolume = clampTo(d.effectsVolume, SETTING_RANGES.effectsVolume)
  if (isNum(d.sensitivity)) out.sensitivity = clampTo(d.sensitivity, SETTING_RANGES.sensitivity)
  if (isNum(d.fov)) out.fov = clampTo(d.fov, SETTING_RANGES.fov)
  if (typeof d.invertY === 'boolean') out.invertY = d.invertY
  if (typeof d.subtitles === 'boolean') out.subtitles = d.subtitles
  if (isNum(d.uiScale)) out.uiScale = clampTo(d.uiScale, SETTING_RANGES.uiScale)
  if (d.quality === 'low' || d.quality === 'high') out.quality = d.quality
  return out
}

/** The reduce-flicker value in force: its own switch if set, else the same as reduce-motion. */
export function effectiveReduceFlicker(setting: boolean | null, reduceMotion: boolean): boolean {
  return setting ?? reduceMotion
}

/** Clamp a setting the player changed to its allowed range. */
export function clampSetting(key: keyof typeof SETTING_RANGES, value: number): number {
  return isNum(value) ? clampTo(value, SETTING_RANGES[key]) : DEFAULT_SETTINGS[key]
}

/** What the store must do to resume a saved game. */
export interface ResumePlan {
  scene: SceneId
  /** Where the hero stands; null means the scene's own spawn. */
  spawn: SavePos | null
  /** Flags whose setting was still pending when the game was saved (set with their reactions). */
  finish: string[]
  /** The telephone was ringing (Stage 6): ring it again. */
  ringPhone: boolean
  /** The night was under way (Stage 6): the Lamplighter's round starts again from the street. */
  night: boolean
  /** An ending was reached (Stage 9): show its epilogue card. */
  ending: EndingId | null
  /**
   * The lights that are out: the saved ones, plus those a set flag's reaction puts out on a timer
   * the save does not keep (the street lamps and curtains of Tallow Green, the gate street).
   */
  lightsOut: string[]
}

/**
 * Work out where a saved game resumes. A save can be written in the moment between a step
 * finishing and its scene change (the journey's end, the opened door, the iron door), so the
 * scene follows the flags when they disagree.
 */
export function resumePlan(save: SaveData): ResumePlan {
  const f = save.flags
  let scene = save.scene
  let spawn = save.pos

  const move = (to: SceneId, at: SavePos | null) => {
    scene = to
    spawn = at
  }
  if (f.traveled && scene === 'room') move('journey', null)
  if (f.task4_done && scene === 'journey') move('village', null)
  if (f.task5_done && !f.n_out && scene === 'village') move('house', null)
  if (f.n_out && !f.n_survive && scene === 'house') move('village', NIGHT_STEP)
  if (f.task9_done && scene === 'way') move('hollow', null)

  const night = !!f.n_windows && !f.n_survive && scene === 'village'
  // A soft fail sends the hero to the street during the night, so a loaded night starts there too.
  if (night) spawn = NIGHT_STEP

  const finish: string[] = []
  if (f.n_answered && !f.n_phone) finish.push('n_phone')

  return {
    scene,
    spawn,
    finish,
    ringPhone: !!f.n_read && !f.n_phone && !f.n_answered,
    night,
    ending: endingOf(f),
    lightsOut: [...new Set([...save.lightsOut, ...settledLightsOut(f)])],
  }
}
