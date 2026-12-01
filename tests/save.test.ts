import { describe, expect, it } from 'vitest'
import fc from 'fast-check'
import { WORLD, type SceneId } from '../src/core/content'
import { noteError } from '../src/core/faults'
import {
  DEFAULT_SETTINGS, NIGHT_STEP, SAVE_VERSION, SETTING_RANGES, clampSetting, effectiveReduceFlicker, parseSave,
  parseSettings, resumePlan, saveStatus, type SaveData,
} from '../src/core/save'

/** Save and continue (src/core/save.ts). */

const base = (over: Partial<SaveData> = {}): SaveData => ({
  v: SAVE_VERSION,
  scene: 'room',
  flags: {},
  inventory: [],
  hero: 'girl',
  pos: null,
  lightsOut: [],
  doorOpen: false,
  lanternOut: false,
  sitters: 0,
  ...over,
})

const flags = (...names: string[]) => Object.fromEntries(names.map((n) => [n, true as const]))

describe('parseSave', () => {
  it('round-trips a valid save', () => {
    const s = base({
      scene: 'journey',
      flags: flags('traveled', 'j1_door'),
      inventory: ['letter', 'map', 'matches'],
      hero: 'boy',
      pos: { x: WORLD.journey.spawn.x, z: WORLD.journey.spawn.z, yaw: 1 },
      lightsOut: ['home_house'],
      lanternOut: true,
      sitters: 4,
    })
    expect(parseSave(JSON.stringify(s))).toEqual(s)
  })

  it('returns a new game for anything malformed, never throwing', () => {
    fc.assert(
      fc.property(fc.string(), (raw) => {
        const r = parseSave(raw)
        expect(r === null || r.v === SAVE_VERSION).toBe(true)
      }),
    )
    expect(parseSave(null)).toBeNull()
    expect(parseSave('')).toBeNull()
    expect(parseSave('{')).toBeNull()
    expect(parseSave(JSON.stringify({ ...base(), v: 99 }))).toBeNull()
    expect(parseSave(JSON.stringify({ ...base(), scene: 'moon' }))).toBeNull()
    expect(parseSave(JSON.stringify({ ...base(), flags: [] }))).toBeNull()
  })

  it('drops unknown items, non-true flags and positions outside the scene', () => {
    const raw = JSON.stringify({
      ...base({ scene: 'room' }),
      inventory: ['letter', 'sword', 'letter', 7],
      flags: { found_letter: true, bad: 1, 'no spaces': true },
      pos: { x: 999, z: 0, yaw: 0 },
      sitters: 40,
    })
    const s = parseSave(raw)!
    expect(s.inventory).toEqual(['letter'])
    expect(s.flags).toEqual({ found_letter: true })
    expect(s.pos).toBeNull()
    expect(s.sitters).toBe(6)
  })
})

describe('saveStatus (task 2.7, requirement 11.5)', () => {
  it('tells nothing, a good save, another version and damage apart', () => {
    expect(saveStatus(null)).toBe('none')
    expect(saveStatus(undefined)).toBe('none')
    expect(saveStatus(JSON.stringify(base()))).toBe('ok')
    expect(saveStatus(JSON.stringify({ ...base(), v: SAVE_VERSION + 1 }))).toBe('version')
    expect(saveStatus(JSON.stringify({ ...base(), v: 0 }))).toBe('version')
    for (const bad of ['', '{', 'null', '[]', '"x"', '42', '{}', JSON.stringify({ ...base(), scene: 'moon' }), JSON.stringify({ ...base(), flags: [] }), JSON.stringify({ ...base(), v: 'one' })]) {
      expect(saveStatus(bad)).toBe('corrupt')
    }
  })

  it('agrees with parseSave: ok exactly when a save loads, and never throws', () => {
    fc.assert(
      fc.property(fc.oneof(fc.string(), fc.jsonValue().map((v) => JSON.stringify(v))), (raw) => {
        const st = saveStatus(raw)
        expect(st === 'ok').toBe(parseSave(raw) !== null)
        expect(['ok', 'corrupt', 'version']).toContain(st)
      }),
    )
  })

  it('extreme numbers are clamped or dropped, not trusted', () => {
    const wild = JSON.stringify({ ...base(), sitters: 1e308, pos: { x: 1e308, z: -1e308, yaw: 1e308 }, flags: { __proto__x: true, constructor: true } })
    const s = parseSave(wild)!
    expect(s.sitters).toBe(6)
    expect(s.pos).toBeNull()
    expect(saveStatus(wild)).toBe('ok')
  })
})

describe('noteError (task 2.7, requirement 3.3)', () => {
  it('one stray error is not a crash, a burst is, and old errors are forgotten', () => {
    let h: number[] = []
    let r = noteError(h, 0)
    expect(r.crashed).toBe(false)
    r = noteError(r.history, 100)
    expect(r.crashed).toBe(false)
    r = noteError(r.history, 200)
    expect(r.crashed).toBe(true)
    // Three errors spread over a minute never add up.
    h = []
    for (const t of [0, 30000, 60000]) {
      r = noteError(h, t)
      h = r.history
      expect(r.crashed).toBe(false)
    }
    expect(h).toEqual([60000])
  })
})

describe('resumePlan', () => {
  it('keeps the saved scene and position when they agree with the flags', () => {
    const pos = { x: 1, z: 1, yaw: 0 }
    const p = resumePlan(base({ scene: 'room', flags: flags('searched_desk'), pos }))
    expect(p).toMatchObject({ scene: 'room', spawn: pos, night: false, ringPhone: false, ending: null, finish: [] })
  })

  it('follows a scene change that was still on its way when the game was saved', () => {
    const cases: [SceneId, string[], SceneId][] = [
      ['room', ['traveled'], 'journey'],
      ['journey', ['task4_done'], 'village'],
      ['village', ['task5_done'], 'house'],
      ['way', ['task9_done'], 'hollow'],
    ]
    for (const [from, f, to] of cases) {
      const p = resumePlan(base({ scene: from, flags: flags(...f), pos: { x: 0, z: 0, yaw: 0 } }))
      expect(p.scene).toBe(to)
      expect(p.spawn).toBeNull()
    }
    // Leaving the house at night lands on the street in front of its door.
    const out = resumePlan(base({ scene: 'house', flags: flags('task5_done', 'n_out') }))
    expect(out.scene).toBe('village')
    expect(out.spawn).toEqual(NIGHT_STEP)
  })

  it('restarts the night from the street, and rings the telephone again', () => {
    const night = resumePlan(base({ scene: 'village', flags: flags('n_out', 'n_windows'), pos: { x: 5, z: 5, yaw: 0 } }))
    expect(night.night).toBe(true)
    expect(night.spawn).toEqual(NIGHT_STEP)
    expect(resumePlan(base({ scene: 'village', flags: flags('n_windows', 'n_survive') })).night).toBe(false)

    expect(resumePlan(base({ scene: 'house', flags: flags('n_read') })).ringPhone).toBe(true)
    expect(resumePlan(base({ scene: 'house', flags: flags('n_read', 'n_phone') })).ringPhone).toBe(false)
    // Answered, but saved before the step closed: the step is finished on load.
    const answered = resumePlan(base({ scene: 'house', flags: flags('n_read', 'n_answered') }))
    expect(answered.ringPhone).toBe(false)
    expect(answered.finish).toEqual(['n_phone'])
  })

  it('shows the epilogue when an ending was reached', () => {
    expect(resumePlan(base({ scene: 'hollow', flags: flags('ending_lie') })).ending).toBe('lie')
  })
})

describe('settings (requirement 12.3, 12.4)', () => {
  it('an old settings record keeps its values and gets defaults for the new ones', () => {
    const s = parseSettings(JSON.stringify({ muted: true, reduceMotion: false, hero: 'boy' }))
    expect(s).toEqual({ ...DEFAULT_SETTINGS, muted: true, reduceMotion: false, hero: 'boy' })
    expect(s.subtitles).toBe(true)
  })

  it('reduce-flicker is its own setting (requirement 9.6), and follows reduce-motion until it is set', () => {
    expect(parseSettings(null).reduceFlicker).toBeNull()
    expect(parseSettings(JSON.stringify({ reduceFlicker: true })).reduceFlicker).toBe(true)
    expect(parseSettings(JSON.stringify({ reduceFlicker: 'yes' })).reduceFlicker).toBeNull()
    expect(effectiveReduceFlicker(null, true)).toBe(true)
    expect(effectiveReduceFlicker(null, false)).toBe(false)
    expect(effectiveReduceFlicker(false, true)).toBe(false)
    expect(effectiveReduceFlicker(true, false)).toBe(true)
  })

  it('round-trips valid settings', () => {
    const s = { ...DEFAULT_SETTINGS, volume: 0.4, sensitivity: 1.7, fov: 85, invertY: true, subtitles: false, uiScale: 1.2, quality: 'low' as const }
    expect(parseSettings(JSON.stringify(s))).toEqual(s)
  })

  it('never throws, and every value stays in range whatever is stored', () => {
    fc.assert(
      fc.property(fc.oneof(fc.string(), fc.json(), fc.jsonValue().map((v) => JSON.stringify(v))), (raw) => {
        const s = parseSettings(raw)
        for (const k of ['volume', 'musicVolume', 'effectsVolume', 'sensitivity', 'fov', 'uiScale'] as const) {
          expect(s[k]).toBeGreaterThanOrEqual(SETTING_RANGES[k].min)
          expect(s[k]).toBeLessThanOrEqual(SETTING_RANGES[k].max)
        }
        expect(['low', 'high']).toContain(s.quality)
        expect(typeof s.subtitles).toBe('boolean')
      }),
    )
    expect(parseSettings(JSON.stringify({ volume: 7, sensitivity: -2, uiScale: 'big', quality: 'ultra' }))).toMatchObject({
      volume: 1,
      sensitivity: SETTING_RANGES.sensitivity.min,
      uiScale: DEFAULT_SETTINGS.uiScale,
      quality: DEFAULT_SETTINGS.quality,
    })
  })

  it('clampSetting keeps a changed value in range, and NaN falls back to the default', () => {
    expect(clampSetting('uiScale', 3)).toBe(SETTING_RANGES.uiScale.max)
    expect(clampSetting('volume', Number.NaN)).toBe(DEFAULT_SETTINGS.volume)
  })

  // Task 3.1, requirements 12.3 and 12.4: field of view.
  it('field of view defaults to the shipped 60 degrees, also for older saves that have none', () => {
    expect(DEFAULT_SETTINGS.fov).toBe(60)
    expect(parseSettings(null).fov).toBe(60)
    expect(parseSettings(JSON.stringify({ muted: true, reduceMotion: false, hero: 'boy' })).fov).toBe(60)
    expect(SETTING_RANGES.fov).toEqual({ min: 60, max: 100 })
  })

  it('field of view is clamped when read and when changed, and bad values fall back to the default', () => {
    expect(parseSettings(JSON.stringify({ fov: 200 })).fov).toBe(SETTING_RANGES.fov.max)
    expect(parseSettings(JSON.stringify({ fov: 10 })).fov).toBe(SETTING_RANGES.fov.min)
    expect(parseSettings(JSON.stringify({ fov: 85 })).fov).toBe(85)
    expect(parseSettings(JSON.stringify({ fov: '90' })).fov).toBe(DEFAULT_SETTINGS.fov)
    expect(parseSettings(JSON.stringify({ fov: null })).fov).toBe(DEFAULT_SETTINGS.fov)
    expect(clampSetting('fov', 500)).toBe(SETTING_RANGES.fov.max)
    expect(clampSetting('fov', -5)).toBe(SETTING_RANGES.fov.min)
    expect(clampSetting('fov', Number.NaN)).toBe(DEFAULT_SETTINGS.fov)
    expect(clampSetting('fov', Number.POSITIVE_INFINITY)).toBe(DEFAULT_SETTINGS.fov)
    expect(clampSetting('fov', 75)).toBe(75)
  })

  // Task 3.2, requirements 10.5 and 12.3: music and effects volume.
  it.each(['musicVolume', 'effectsVolume'] as const)('%s defaults to full, also for older saves that have none', (k) => {
    expect(DEFAULT_SETTINGS[k]).toBe(1)
    expect(parseSettings(null)[k]).toBe(1)
    expect(parseSettings(JSON.stringify({ muted: true, volume: 0.4, hero: 'boy' }))[k]).toBe(1)
    expect(SETTING_RANGES[k]).toEqual({ min: 0, max: 1 })
  })

  it.each(['musicVolume', 'effectsVolume'] as const)('%s is clamped when read and when changed, and bad values fall back to full', (k) => {
    expect(parseSettings(JSON.stringify({ [k]: 7 }))[k]).toBe(1)
    expect(parseSettings(JSON.stringify({ [k]: -3 }))[k]).toBe(0)
    expect(parseSettings(JSON.stringify({ [k]: 0.35 }))[k]).toBe(0.35)
    expect(parseSettings(JSON.stringify({ [k]: '0.2' }))[k]).toBe(1)
    expect(parseSettings(JSON.stringify({ [k]: null }))[k]).toBe(1)
    expect(clampSetting(k, 4)).toBe(1)
    expect(clampSetting(k, -1)).toBe(0)
    expect(clampSetting(k, Number.NaN)).toBe(1)
    expect(clampSetting(k, Number.NEGATIVE_INFINITY)).toBe(1)
    expect(clampSetting(k, 0.6)).toBe(0.6)
  })

  it('the music and effects volumes are independent of each other and of the master volume', () => {
    const s = parseSettings(JSON.stringify({ volume: 0.5, musicVolume: 0.2 }))
    expect(s.volume).toBe(0.5)
    expect(s.musicVolume).toBe(0.2)
    expect(s.effectsVolume).toBe(1)
  })
})
