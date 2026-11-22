/**
 * Player settings that are not story state: volume, mouse, captions, text size, quality.
 * Sound on/off, motion, light flicker and the hero stay in the game store (src/state/store.ts),
 * which persists them through the same settings record.
 *
 * Per-frame code reads these with `useSettings.getState()`, never through React state.
 */
import { create } from 'zustand'
import { clampSetting, type Quality } from '../core/save'
import { audio } from '../audio/audio'
import { readSettings, writeSettings } from './save'

interface SettingsState {
  volume: number
  sensitivity: number
  invertY: boolean
  subtitles: boolean
  uiScale: number
  quality: Quality
  setVolume: (v: number) => void
  setSensitivity: (v: number) => void
  setInvertY: (v: boolean) => void
  setSubtitles: (v: boolean) => void
  setUiScale: (v: number) => void
  setQuality: (q: Quality) => void
}

function applyUiScale(scale: number) {
  if (typeof document === 'undefined') return
  document.documentElement.style.setProperty('--ui-scale', String(scale))
}

const initial = readSettings()
applyUiScale(initial.uiScale)
audio.setMasterVolume(initial.volume)

export const useSettings = create<SettingsState>((set) => ({
  volume: initial.volume,
  sensitivity: initial.sensitivity,
  invertY: initial.invertY,
  subtitles: initial.subtitles,
  uiScale: initial.uiScale,
  quality: initial.quality,

  setVolume: (v) => {
    const volume = clampSetting('volume', v)
    audio.setMasterVolume(volume)
    set({ volume })
    writeSettings({ volume })
  },
  setSensitivity: (v) => {
    const sensitivity = clampSetting('sensitivity', v)
    set({ sensitivity })
    writeSettings({ sensitivity })
  },
  setInvertY: (invertY) => {
    set({ invertY })
    writeSettings({ invertY })
  },
  setSubtitles: (subtitles) => {
    set({ subtitles })
    writeSettings({ subtitles })
  },
  setUiScale: (v) => {
    const uiScale = clampSetting('uiScale', v)
    applyUiScale(uiScale)
    set({ uiScale })
    writeSettings({ uiScale })
  },
  setQuality: (quality) => {
    set({ quality })
    writeSettings({ quality })
  },
}))
