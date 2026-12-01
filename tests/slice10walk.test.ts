import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import fc from 'fast-check'
import { COMPOSITES, J10, REACTIONS, TASKS, WORLD, INTERACTABLES, type Fx, type SceneId } from '../src/core/content'
import { EPILOGUES, endingOf, ENDING_FLAGS, type EndingId } from '../src/core/dialogue'
import { applyFlag, isAvailable, resolveInteraction, type Flags } from '../src/core/flags'
import { conditionalFx, curtainKey, settledLightsOut } from '../src/core/fxlogic'
import { DEFAULT_SETTINGS, SAVE_VERSION, SETTING_RANGES, parseSave, parseSettings, resumePlan, type SaveData, type Settings } from '../src/core/save'
import { clearSave, readSave, readSettings, writeSave, writeSettings } from '../src/state/save'

/**
 * Task 2.3, "walk slice 10": the rule-level checks that stand in for a human playthrough.
 * The three endings, saving and continuing, the settings record, and the lights a save must not lose.
 */

const ID = /^[a-z0-9_]{1,40}$/i
const flagsOf = (...names: string[]): Flags => {
  let f: Flags = {}
  for (const n of names) f = applyFlag(f, n).flags
  return f
}
const def = (id: string) => INTERACTABLES.find((i) => i.id === id)!

/** Every step and sub-step flag, in story order: a straight walk through the game. */
const storyOrder = (): string[] =>
  TASKS.flatMap((t) => t.steps.flatMap((s) => [...(s.subs ?? []).map((x) => x.flag), s.flag]))

/** Flags when the hero stands at the pit with every voice passed (everything before the choice). */
function atThePit(extra: string[] = []): Flags {
  let f: Flags = {}
  for (let i = 0; i < 9; i++) for (const p of COMPOSITES[`task${i + 1}_done`]) f = applyFlag(f, p).flags
  for (const e of ['f_enter', 'f_oriel', 'f_voices', ...extra]) f = applyFlag(f, e).flags
  return f
}

interface Run {
  flags: Flags
  /** `ending` effects that ran, and which ending the flags named at that moment. */
  endings: (EndingId | null)[]
  /** Everything that happens later, with its delay in ms from the choice. */
  timed: { at: number; fx: Fx }[]
  /** Everything that happens at once. */
  now: Fx[]
}

/** The pure part of the store's setFlag: set the flag, then run each new flag's reaction. */
function setFlagRun(start: Flags, flag: string): Run {
  const run: Run = { flags: start, endings: [], timed: [], now: [] }
  const exec = (list: readonly Fx[], base: number) => {
    for (const fx of list) {
      if (fx.kind === 'after') {
        exec(fx.fx, base + fx.afterMs)
        continue
      }
      if (fx.kind === 'ifFlag') {
        exec(conditionalFx(fx, run.flags), base)
        continue
      }
      const at = base + ('afterMs' in fx && typeof fx.afterMs === 'number' ? fx.afterMs : 0)
      if (fx.kind === 'setFlag' && at === 0) {
        set(fx.flag)
        continue
      }
      if (fx.kind === 'ending') run.endings.push(endingOf(run.flags))
      if (at === 0) run.now.push(fx)
      else run.timed.push({ at, fx })
    }
  }
  const set = (f: string) => {
    const res = applyFlag(run.flags, f)
    run.flags = res.flags
    for (const a of res.added) exec(REACTIONS[a] ?? [], 0)
  }
  set(flag)
  return run
}

describe('the three endings from the pit (requirements 9, 11.2)', () => {
  const kinds: EndingId[] = ['truth', 'lie', 'leave']

  for (const ending of kinds) {
    for (const saved of [false, true]) {
      if (saved && ending === 'truth') continue // Dorrit's jar only matters to the ending that snuffs it
      it(`${ending}${saved ? ' (Dorrit saved)' : ''}: one choice, a world reaction, then the epilogue card for that ending`, () => {
        const start = atThePit(saved ? ['dorrit_saved'] : [])
        const choice = resolveInteraction(def(`end_${ending}`), start, ['ckey'])
        expect(choice.ok, 'the choice is offered').toBe(true)
        const run = setFlagRun(start, choice.setFlag!)

        // The choice completes task 10, and the card names the ending that was chosen.
        expect(run.flags.f_choice && run.flags.task10_done).toBe(true)
        expect(run.endings).toEqual([ending])
        expect(endingOf(run.flags)).toBe(ending)

        // Every task completion has a world reaction (project rule), and this one is not only text.
        expect(REACTIONS.task10_done.length).toBeGreaterThan(0)
        const world = [...run.now, ...run.timed.map((t) => t.fx)].filter((f) => f.kind !== 'say' && f.kind !== 'setFlag' && f.kind !== 'ending')
        expect(world.length, 'sound, light or scene change').toBeGreaterThan(0)

        // Nothing the ending does is still waiting when the card comes up.
        const last = Math.max(0, ...run.timed.map((t) => t.at))
        expect(EPILOGUES[ending].afterMs).toBeGreaterThan(last)

        // Only one ending can ever be chosen: the other two, and the pit, are gone.
        for (const id of ['end_truth', 'end_lie', 'end_leave', 'f_pit']) expect(isAvailable(def(id), run.flags), id).toBe(false)
        const flagged = kinds.filter((k) => run.flags[ENDING_FLAGS[k]])
        expect(flagged).toEqual([ending])
      })
    }
  }

  it('the truth is offered only after the shoe and the lid; the other two are always offered at the pit', () => {
    const bare = atThePit()
    delete (bare as Record<string, true>).u_truth
    expect(resolveInteraction(def('end_truth'), bare, []).ok).toBe(false)
    expect(resolveInteraction(def('end_lie'), bare, []).ok).toBe(true)
    expect(resolveInteraction(def('end_leave'), bare, []).ok).toBe(true)
  })

  it('every ending reaction and the cards have words, and the three cards differ', () => {
    for (const k of kinds) {
      expect(REACTIONS[ENDING_FLAGS[k]].length).toBeGreaterThan(0)
      expect(EPILOGUES[k].title.length).toBeGreaterThan(0)
      expect(EPILOGUES[k].lines.every((l) => l.length > 0)).toBe(true)
    }
    expect(new Set(kinds.map((k) => EPILOGUES[k].title)).size).toBe(3)
  })
})

describe('saving and continuing (requirement 11)', () => {
  const base = (over: Partial<SaveData>): SaveData => ({
    v: SAVE_VERSION, scene: 'hollow', flags: {}, inventory: [], hero: 'girl', pos: null, lightsOut: [], doorOpen: false,
    lanternOut: false, sitters: 0, ...over,
  })
  const through = (s: SaveData) => parseSave(JSON.stringify(s))!

  for (const ending of ['truth', 'lie', 'leave'] as EndingId[]) {
    it(`a game saved while the ${ending} ending plays resumes on that ending's card, and never on the pit`, () => {
      const run = setFlagRun(atThePit(), ENDING_FLAGS[ending])
      const save = through(base({ flags: run.flags as SaveData['flags'], pos: { x: 0, z: -4, yaw: 0 } }))
      const plan = resumePlan(save)
      expect(plan.ending).toBe(ending)
      expect(plan.scene).toBe('hollow')
      expect(save.flags[ENDING_FLAGS[ending]]).toBe(true)
    })
  }

  it('a game saved at the pit, before the choice, resumes in the chamber with the choice still open', () => {
    const f = atThePit()
    const plan = resumePlan(through(base({ flags: f as SaveData['flags'], pos: { x: 0, z: -4, yaw: 0 } })))
    expect(plan.ending).toBeNull()
    expect(plan.scene).toBe('hollow')
    expect(isAvailable(def('f_pit'), f)).toBe(true)
  })

  it('every point of a straight playthrough saves, loads and resumes in a real scene inside its bounds', () => {
    const scenes = Object.keys(WORLD) as SceneId[]
    let f: Flags = {}
    for (const flag of storyOrder()) {
      f = applyFlag(f, flag).flags
      for (const scene of scenes) {
        const save = parseSave(JSON.stringify(base({ scene, flags: f as SaveData['flags'] })))
        expect(save, `${flag} in ${scene}`).not.toBeNull()
        const plan = resumePlan(save!)
        expect(scenes).toContain(plan.scene)
        if (plan.spawn) {
          const b = WORLD[plan.scene].bounds
          expect(plan.spawn.x).toBeGreaterThanOrEqual(b.minX)
          expect(plan.spawn.x).toBeLessThanOrEqual(b.maxX)
          expect(plan.spawn.z).toBeGreaterThanOrEqual(b.minZ)
          expect(plan.spawn.z).toBeLessThanOrEqual(b.maxZ)
        }
      }
    }
  })
})

describe('lights that a save must not lose (journey slice 10, Stages 6 to 9)', () => {
  it('the street lamps and curtains of Tallow Green that j2_board puts out later are out on resume', () => {
    const f = flagsOf('j2_board')
    const out = settledLightsOut(f)
    for (const id of J10.v1LampsAhead) expect(out, id).toContain(id)
    for (const id of J10.v1Curtains) {
      expect(out).toContain(id)
      expect(out).toContain(curtainKey(id))
    }
    expect(J10.v1LampsAhead.length).toBeGreaterThan(0)
    expect(J10.v1Curtains.length).toBeGreaterThan(0)
  })

  it('a save made one second after the board (nothing out yet) still comes back with everything out', () => {
    const save: SaveData = {
      v: SAVE_VERSION, scene: 'journey', flags: flagsOf('traveled', 'j2_board') as SaveData['flags'], inventory: [], hero: 'girl',
      pos: null, lightsOut: [], doorOpen: false, lanternOut: false, sitters: 0,
    }
    const plan = resumePlan(parseSave(JSON.stringify(save))!)
    for (const id of J10.v1LampsAhead) expect(plan.lightsOut).toContain(id)
  })

  it('the gate lamp lights the street out behind it, and the night puts out the three street posts', () => {
    expect(settledLightsOut(flagsOf('j7_lamp'))).toContain('final_street')
    expect(settledLightsOut(flagsOf('n_windows'))).toEqual(expect.arrayContaining(['post_1', 'post_2', 'post_3']))
  })

  it('saved ids are kept, nothing is listed twice, and a new game puts nothing out', () => {
    expect(settledLightsOut({})).toEqual([])
    const f = flagsOf('j2_board')
    const save: SaveData = {
      v: SAVE_VERSION, scene: 'journey', flags: f as SaveData['flags'], inventory: [], hero: 'girl', pos: null,
      lightsOut: [J10.v1LampsAhead[0], 'home_house'], doorOpen: false, lanternOut: false, sitters: 0,
    }
    const out = resumePlan(save).lightsOut
    expect(out).toContain('home_house')
    expect(new Set(out).size).toBe(out.length)
  })

  it('an ending leaves its scene to the card: its lights are not restored', () => {
    expect(settledLightsOut(flagsOf('ending_leave'))).not.toContain('oriel_lamp')
  })

  it('every id a reaction can put out survives the save format (letters, digits, underscore, 40 at most)', () => {
    const all = settledLightsOut(
      Object.fromEntries(Object.keys(REACTIONS).filter((k) => !k.startsWith('ending_')).map((k) => [k, true as const])),
    )
    expect(all.length).toBeGreaterThan(10)
    for (const id of all) expect(ID.test(id), id).toBe(true)
  })
})

describe('settings persist (requirement 12.4)', () => {
  const store = new Map<string, string>()
  const real = (globalThis as { localStorage?: Storage }).localStorage

  beforeEach(() => {
    store.clear()
    ;(globalThis as { localStorage?: unknown }).localStorage = {
      getItem: (k: string) => store.get(k) ?? null,
      setItem: (k: string, v: string) => void store.set(k, String(v)),
      removeItem: (k: string) => void store.delete(k),
    }
  })
  afterEach(() => {
    ;(globalThis as { localStorage?: unknown }).localStorage = real
  })

  it('each change is kept beside the earlier ones, through the same storage the game uses', () => {
    expect(readSettings()).toEqual(DEFAULT_SETTINGS)
    writeSettings({ volume: 0.3 })
    writeSettings({ invertY: true })
    writeSettings({ subtitles: false, quality: 'low' })
    writeSettings({ reduceMotion: true, reduceFlicker: false, uiScale: 1.25, sensitivity: 2 })
    expect(readSettings()).toEqual({
      ...DEFAULT_SETTINGS, volume: 0.3, invertY: true, subtitles: false, quality: 'low', reduceMotion: true, reduceFlicker: false,
      uiScale: 1.25, sensitivity: 2,
    })
  })

  it('any valid settings come back exactly as written', () => {
    fc.assert(
      fc.property(
        fc.record({
          muted: fc.boolean(),
          reduceMotion: fc.constantFrom(true, false, null),
          reduceFlicker: fc.constantFrom(true, false, null),
          hero: fc.constantFrom('girl' as const, 'boy' as const),
          volume: fc.double({ min: SETTING_RANGES.volume.min, max: SETTING_RANGES.volume.max, noNaN: true }),
          musicVolume: fc.double({ min: SETTING_RANGES.musicVolume.min, max: SETTING_RANGES.musicVolume.max, noNaN: true }),
          effectsVolume: fc.double({ min: SETTING_RANGES.effectsVolume.min, max: SETTING_RANGES.effectsVolume.max, noNaN: true }),
          sensitivity: fc.double({ min: SETTING_RANGES.sensitivity.min, max: SETTING_RANGES.sensitivity.max, noNaN: true }),
          fov: fc.double({ min: SETTING_RANGES.fov.min, max: SETTING_RANGES.fov.max, noNaN: true }),
          invertY: fc.boolean(),
          subtitles: fc.boolean(),
          uiScale: fc.double({ min: SETTING_RANGES.uiScale.min, max: SETTING_RANGES.uiScale.max, noNaN: true }),
          quality: fc.constantFrom('low' as const, 'high' as const),
        }),
        (s: Settings) => {
          store.clear()
          writeSettings(s)
          expect(readSettings()).toEqual(s)
        },
      ),
    )
  })

  it('a broken settings record gives the defaults, and a broken save gives a new game', () => {
    store.set('hollow-eve-settings', '{{{')
    expect(readSettings()).toEqual(DEFAULT_SETTINGS)
    expect(parseSettings(store.get('hollow-eve-settings'))).toEqual(DEFAULT_SETTINGS)
    store.set('hollow-eve-save', 'nonsense')
    expect(readSave()).toBeNull()
  })

  it('a save written, read back and cleared behaves as Continue and New game expect', () => {
    const save: SaveData = {
      v: SAVE_VERSION, scene: 'village', flags: flagsOf('n_out', 'n_windows') as SaveData['flags'], inventory: ['matches'], hero: 'boy',
      pos: { x: 0, z: -21.5, yaw: Math.PI }, lightsOut: ['post_1'], doorOpen: false, lanternOut: true, sitters: 2,
    }
    expect(readSave()).toBeNull()
    writeSave(save)
    expect(readSave()).toEqual(save)
    // The settings record is a different key: clearing a save keeps the settings.
    writeSettings({ volume: 0.5 })
    clearSave()
    expect(readSave()).toBeNull()
    expect(readSettings().volume).toBe(0.5)
  })
})
