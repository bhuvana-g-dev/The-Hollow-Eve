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
  /** Rain, drone and dripping beds, on top of the master volume (task 3.2). */
  musicVolume: number
  /** Every other sound, on top of the master volume (task 3.2). */
  effectsVolume: number
  sensitivity: number
  /** Camera field of view in degrees (task 3.1), applied by GameCanvas. */
  fov: number
  invertY: boolean
  subtitles: boolean
  uiScale: number
  quality: Quality
  setVolume: (v: number) => void
  setMusicVolume: (v: number) => void
  setEffectsVolume: (v: number) => void
  setSensitivity: (v: number) => void
  setFov: (v: number) => void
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
audio.setMusicVolume(initial.musicVolume)
audio.setEffectsVolume(initial.effectsVolume)

export const useSettings = create<SettingsState>((set) => ({
  volume: initial.volume,
  musicVolume: initial.musicVolume,
  effectsVolume: initial.effectsVolume,
  sensitivity: initial.sensitivity,
  fov: initial.fov,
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
  setMusicVolume: (v) => {
    const musicVolume = clampSetting('musicVolume', v)
    audio.setMusicVolume(musicVolume)
    set({ musicVolume })
    writeSettings({ musicVolume })
  },
  setEffectsVolume: (v) => {
    const effectsVolume = clampSetting('effectsVolume', v)
    audio.setEffectsVolume(effectsVolume)
    set({ effectsVolume })
    writeSettings({ effectsVolume })
  },
  setSensitivity: (v) => {
    const sensitivity = clampSetting('sensitivity', v)
    set({ sensitivity })
    writeSettings({ sensitivity })
  },
  setFov: (v) => {
    const fov = clampSetting('fov', v)
    set({ fov })
    writeSettings({ fov })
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
