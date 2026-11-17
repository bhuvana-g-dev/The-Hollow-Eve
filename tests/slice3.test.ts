import { describe, expect, it } from 'vitest'
import fc from 'fast-check'
import { boxFromCentre, circleOverlapsBox } from '../src/core/collision'
import {
  COMPOSITES, INTERACTABLES, INTERACT_POS, REACTIONS, STONE, TASKS, WORLD, checkStone, isInterior, type Fx, type SceneId,
} from '../src/core/content'
import { DOCUMENTS } from '../src/core/documents'
import { activeTaskIndex, applyFlag, resolveInteraction, type Flags } from '../src/core/flags'

/** Slice 3 (story.md B16 build order item 3): Stage 7, the interiors (N9) and the hearth stone (N12). */

const R = 0.35
const def = (id: string) => INTERACTABLES.find((i) => i.id === id)!
const enterFx = (id: string) => def(id).fx?.find((f): f is Extract<Fx, { kind: 'enterScene' }> => f.kind === 'enterScene')

describe('doors between the village and the houses', () => {
  const doors: [string, SceneId, string][] = [
    ['school_door', 'school', 'school_exit'],
    ['reeve_door', 'reeve', 'reeve_exit'],
    ['hallam_door', 'hallam', 'hallam_exit'],
    ['keeper_door', 'house', 'keeper_exit'],
  ]

  it('every village door leads into its house, and its exit leads back to the street', () => {
    for (const [door, scene, exit] of doors) {
      expect(enterFx(door)?.scene, door).toBe(scene)
      expect(def(exit).scene, exit).toBe(scene)
      expect(enterFx(exit)?.scene, exit).toBe('village')
      expect(enterFx(exit)?.spawn, exit).toBeDefined()
    }
  })

  it('stepping out of a house lands the hero on open ground inside the village, near that house door', () => {
    const boxes = WORLD.village.props.filter((p) => p.solid).map((p) => boxFromCentre(p.x, p.z, p.w, p.d))
    const b = WORLD.village.bounds
    for (const [door, , exit] of doors) {
      const s = enterFx(exit)!.spawn!
      for (const box of boxes) expect(circleOverlapsBox(s.x, s.z, R, box), exit).toBe(false)
      expect(s.x).toBeGreaterThan(b.minX + R)
      expect(s.x).toBeLessThan(b.maxX - R)
      const d = INTERACT_POS[door]
      expect(Math.hypot(s.x - d.x, s.z - d.z), exit).toBeLessThan(3)
    }
  })

  it('the houses only open after the night (n_survive)', () => {
    for (const [door] of doors) {
      expect(resolveInteraction(def(door), {}, []).ok, door).toBe(false)
      expect(resolveInteraction(def(door), { n_survive: true }, []).ok, door).toBe(true)
    }
  })

  it('a window and a door on the same porch are far enough apart to be targeted separately', () => {
    for (const [a, b] of [['n_win_a', 'school_door'], ['n_win_c', 'hallam_door']]) {
      const p = INTERACT_POS[a]
      const q = INTERACT_POS[b]
      expect(Math.hypot(p.x - q.x, p.z - q.z), `${a}/${b}`).toBeGreaterThan(1.2)
    }
  })

  it('every interior is listed as an interior and has a way out', () => {
    for (const scene of ['house', 'school', 'reeve', 'hallam'] as SceneId[]) {
      expect(isInterior(scene)).toBe(true)
      const exits = INTERACTABLES.filter((i) => i.scene === scene && enterFx(i.id)?.scene === 'village')
      // The Keeper's House also has the stage 6 exit (house_exit), which uses its own reaction.
      expect(exits.length + (scene === 'house' ? 1 : 0), scene).toBeGreaterThan(0)
    }
  })
})

describe('the hearth stone (N12)', () => {
  it('only the order in the register turns it', () => {
    const perms: string[][] = []
    const names = [...STONE.names]
    const permute = (rest: string[], acc: string[]) => {
      if (rest.length === 0) perms.push(acc)
      rest.forEach((n, i) => permute([...rest.slice(0, i), ...rest.slice(i + 1)], [...acc, n]))
    }
    permute(names, [])
    expect(perms).toHaveLength(6)
    expect(perms.filter((p) => checkStone(p))).toEqual([['Pell', 'Varley', 'Hallam']])
  })

  it('wrong lengths and repeated names never turn it', () => {
    fc.assert(
      fc.property(fc.array(fc.constantFrom(...STONE.names), { maxLength: 5 }), (order) => {
        const right = order.length === 3 && order[0] === 'Pell' && order[1] === 'Varley' && order[2] === 'Hallam'
        expect(checkStone(order)).toBe(right)
      }),
    )
  })

  it("the answer is the order written in Dorrit's register (the clue matches the lock)", () => {
    const lines = DOCUMENTS.register.lines
    // Numbered lines like "  1. D. Pell     (school)": a first-name initial, then the surname.
    const at = (n: string) => lines.findIndex((l) => new RegExp(`\\d\\. [A-Z]\\. ${n}\\b`).test(l))
    const idx = STONE.answer.map(at)
    expect(idx.every((i) => i >= 0)).toBe(true)
    expect([...idx].sort((a, b) => a - b)).toEqual(idx)
  })

  it('the torn page says the stone turns for three names, in the order Oriel claimed them', () => {
    expect(DOCUMENTS.torn_page.lines.some((l) => l.includes('in the order I cl'))).toBe(true)
  })
})

describe('Stage 7 content and progression', () => {
  it('task8 follows task7, and every step and clue has a world reaction', () => {
    expect(TASKS[7].id).toBe('task8')
    for (const f of ['s_slate', 's_register', 's_desk', 'r_ledger', 'r_box', 'r_portrait', 'c_box', 'c_drawing', 'c_ines', 'i_school', 'i_reeve', 'i_hallam', 'i_stone']) {
      expect(REACTIONS[f]?.length, f).toBeGreaterThan(0)
    }
  })

  it('every Stage 7 clue sits in the right house', () => {
    const where: Record<string, SceneId> = {
      school_slate: 'school', school_register: 'school', school_desk: 'school',
      reeve_ledger: 'reeve', reeve_box: 'reeve', reeve_portrait: 'reeve',
      hallam_box: 'hallam', hallam_drawing: 'hallam', hallam_ines: 'hallam',
      house_stone: 'house',
    }
    for (const [id, scene] of Object.entries(where)) expect(def(id).scene, id).toBe(scene)
  })

  it('P6 (Stage 7): from the end of the night to the end card, in any order of the three houses', () => {
    const houses = [
      ['school_slate', 'school_register', 'school_desk'],
      ['reeve_ledger', 'reeve_box', 'reeve_portrait'],
      ['hallam_box', 'hallam_drawing', 'hallam_ines'],
    ]
    fc.assert(
      fc.property(fc.shuffledSubarray(houses, { minLength: 3, maxLength: 3 }), (order) => {
        let flags: Flags = {}
        for (let i = 0; i < 7; i++) for (const p of COMPOSITES[`task${i + 1}_done`]) flags = applyFlag(flags, p).flags
        expect(activeTaskIndex(flags)).toBe(7)
        for (const house of order) {
          for (const id of house) {
            const r = resolveInteraction(def(id), flags, [])
            expect(r.ok, id).toBe(true)
            if (r.setFlag) flags = applyFlag(flags, r.setFlag).flags
          }
        }
        expect(resolveInteraction(def('house_stone'), flags, []).opens).toBe('combo')
        expect(checkStone(['Pell', 'Varley', 'Hallam'])).toBe(true)
        flags = applyFlag(flags, 'i_stone').flags // tryStone sets it when the order is right
        expect(flags.task8_done).toBe(true)
        expect(activeTaskIndex(flags)).toBe(8) // Stage 8 (task9) follows since slice 4
        expect(resolveInteraction(def('house_stone'), flags, []).ok).toBe(false)
      }),
      { numRuns: 6 },
    )
  })

  it('the hearth opens onto the stair down to the Keeper\u2019s Way', () => {
    expect(REACTIONS.task8_done.some((fx) => fx.kind === 'end')).toBe(false)
    expect(enterFx('house_stair')?.scene).toBe('way')
    expect(resolveInteraction(def('house_stair'), {}, []).ok).toBe(false)
    expect(resolveInteraction(def('house_stair'), { i_stone: true }, []).ok).toBe(true)
  })
})
