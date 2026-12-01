/**
 * Browser storage for the saved game and the settings. The rules for what a save holds
 * and where it resumes are pure and tested (src/core/save.ts).
 */
import { SAVE_KEY, parseSave, parseSettings, saveStatus, type SaveData, type SaveStatus, type Settings } from '../core/save'

export type { Settings }

const SETTINGS_KEY = 'hollow-eve-settings'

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

/** Is there a save, and can this version load it? Never throws. */
export function readSaveStatus(): SaveStatus {
  try {
    return saveStatus(storage()?.getItem(SAVE_KEY))
  } catch {
    return 'none'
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

/** Settings with defaults for anything missing or invalid (src/core/save.ts parseSettings). */
export function readSettings(): Settings {
  try {
    return parseSettings(storage()?.getItem(SETTINGS_KEY))
  } catch {
    return parseSettings(null)
  }
}

/** Change some settings. The others keep their stored values. */
export function writeSettings(patch: Partial<Settings>) {
  try {
    storage()?.setItem(SETTINGS_KEY, JSON.stringify({ ...readSettings(), ...patch }))
  } catch {
    /* settings are not kept, the game still works */
  }
}
