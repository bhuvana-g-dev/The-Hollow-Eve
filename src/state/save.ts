/**
 * Browser storage for the saved game and the settings. The rules for what a save holds
 * and where it resumes are pure and tested (src/core/save.ts).
 */
import { SAVE_KEY, parseSave, type SaveData } from '../core/save'

const SETTINGS_KEY = 'hollow-eve-settings'

export interface Settings {
  muted: boolean
  /** null: follow the system's "reduce motion" setting. */
  reduceMotion: boolean | null
  hero: 'girl' | 'boy'
}

function storage(): Storage | null {
  try {
    return typeof localStorage === 'undefined' ? null : localStorage
  } catch {
    return null // storage blocked (private mode, sandboxed frame)
  }
}

export function readSave(): SaveData | null {
  try {
    return parseSave(storage()?.getItem(SAVE_KEY))
  } catch {
    return null
  }
}

export function writeSave(data: SaveData) {
  try {
    storage()?.setItem(SAVE_KEY, JSON.stringify(data))
  } catch {
    /* full or blocked: the game goes on unsaved */
  }
}

export function clearSave() {
  try {
    storage()?.removeItem(SAVE_KEY)
  } catch {
    /* nothing to clear */
  }
}

export function readSettings(): Settings {
  const out: Settings = { muted: false, reduceMotion: null, hero: 'girl' }
  try {
    const raw = storage()?.getItem(SETTINGS_KEY)
    if (!raw) return out
    const o = JSON.parse(raw) as Record<string, unknown>
    if (typeof o.muted === 'boolean') out.muted = o.muted
    if (typeof o.reduceMotion === 'boolean') out.reduceMotion = o.reduceMotion
    if (o.hero === 'boy' || o.hero === 'girl') out.hero = o.hero
  } catch {
    /* defaults */
  }
  return out
}

export function writeSettings(s: Settings) {
  try {
    storage()?.setItem(SETTINGS_KEY, JSON.stringify(s))
  } catch {
    /* settings are not kept, the game still works */
  }
}
