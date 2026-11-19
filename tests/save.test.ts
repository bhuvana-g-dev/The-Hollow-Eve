import { describe, expect, it } from 'vitest'
import fc from 'fast-check'
import { WORLD, type SceneId } from '../src/core/content'
import { NIGHT_STEP, SAVE_VERSION, parseSave, resumePlan, type SaveData } from '../src/core/save'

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
