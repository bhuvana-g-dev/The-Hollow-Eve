import { describe, expect, it } from 'vitest'
import fc from 'fast-check'
import { boxFromCentre, circleOverlapsBox, move, segmentEnter, type Box } from '../src/core/collision'
import { candidatesFor, pickTarget, type Candidate } from '../src/core/targeting'
import {
  COMPOSITES,
  INTERACTABLES,
  INTERACT_POS,
  ITEMS,
  LETTER,
  REACTIONS,
  TASKS,
  UI_FLAGS,
  WORLD,
  ZONES,
  type SceneId,
} from '../src/core/content'
import { activeTaskIndex, applyFlag, resolveInteraction, type Flags } from '../src/core/flags'

const R = 0.35

describe('collision', () => {
  const bounds: Box = { minX: -3, maxX: 3, minZ: -3, maxZ: 3 }
  const box = boxFromCentre(0, 0, 1.2, 1.2)

  it('P7: a move never ends inside a box or outside the bounds', () => {
    fc.assert(
      fc.property(
        fc.double({ min: -2.9, max: 2.9, noNaN: true }),
        fc.double({ min: -2.9, max: 2.9, noNaN: true }),
        fc.double({ min: -4, max: 4, noNaN: true }),
        fc.double({ min: -4, max: 4, noNaN: true }),
        (sx, sz, dx, dz) => {
          // start from a legal position
          const start = move({ x: sx, z: sz }, 0, 0, R, [box], bounds)
          const end = move(start, dx, dz, R, [box], bounds)
          expect(circleOverlapsBox(end.x, end.z, R * 0.999, box)).toBe(false)
          expect(end.x).toBeGreaterThanOrEqual(bounds.minX + R - 1e-9)
          expect(end.x).toBeLessThanOrEqual(bounds.maxX - R + 1e-9)
          expect(end.z).toBeGreaterThanOrEqual(bounds.minZ + R - 1e-9)
          expect(end.z).toBeLessThanOrEqual(bounds.maxZ - R + 1e-9)
        },
      ),
    )
  })

  it('P7: real room and village layouts keep the player outside every prop', () => {
    for (const id of Object.keys(WORLD) as SceneId[]) {
      const w = WORLD[id]
      const boxes = w.props.filter((p) => p.solid).map((p) => boxFromCentre(p.x, p.z, p.w, p.d))
      fc.assert(
        fc.property(
          fc.array(
            fc.record({
              dx: fc.double({ min: -1, max: 1, noNaN: true }),
              dz: fc.double({ min: -1, max: 1, noNaN: true }),
            }),
            { minLength: 1, maxLength: 60 },
          ),
          (steps) => {
            let p = { x: w.spawn.x, z: w.spawn.z }
            for (const s of steps) {
              p = move(p, s.dx, s.dz, R, boxes, w.bounds)
              for (const b of boxes) {
                expect(circleOverlapsBox(p.x, p.z, R * 0.999, b)).toBe(false)
              }
            }
          },
        ),
      )
    }
  })

  it('spawn points are not inside a prop', () => {
    for (const id of Object.keys(WORLD) as SceneId[]) {
      const w = WORLD[id]
      for (const p of w.props.filter((q) => q.solid)) {
        const b = boxFromCentre(p.x, p.z, p.w, p.d)
        expect(circleOverlapsBox(w.spawn.x, w.spawn.z, R, b)).toBe(false)
      }
    }
  })

  it('a fast move does not tunnel through a thin box', () => {
    const thin = boxFromCentre(0, 0, 0.1, 4)
    const end = move({ x: -1, z: 0 }, 2, 0, R, [thin], { minX: -5, maxX: 5, minZ: -5, maxZ: 5 })
    expect(end.x).toBeLessThan(0)
  })
})

describe('flags', () => {
  it('setting a flag twice changes nothing the second time', () => {
    const a = applyFlag({}, 'x')
    const b = applyFlag(a.flags, 'x')
    expect(b.added).toEqual([])
    expect(b.flags).toBe(a.flags)
  })

  it('P12: flags are never removed, whatever order flags are set in', () => {
    const all = [...Object.values(COMPOSITES).flat(), ...UI_FLAGS, 'found_letter', 'found_map']
    fc.assert(
      fc.property(fc.array(fc.constantFrom(...all), { maxLength: 40 }), (seq) => {
        let flags: Flags = {}
        for (const f of seq) {
          const before = Object.keys(flags)
          flags = applyFlag(flags, f).flags
          for (const k of before) expect(flags[k]).toBe(true)
        }
      }),
    )
  })

  it('composite flags are set exactly when all parts are set, in any order', () => {
    for (const [composite, parts] of Object.entries(COMPOSITES)) {
      fc.assert(
        fc.property(fc.shuffledSubarray(parts, { minLength: 0 }), (subset) => {
          let flags: Flags = {}
          for (const p of subset) flags = applyFlag(flags, p).flags
          expect(!!flags[composite]).toBe(subset.length === parts.length)
        }),
      )
    }
  })

  it('a task, once complete, never becomes incomplete (P4)', () => {
    const allStepFlags = TASKS.flatMap((t) => t.steps.map((s) => s.flag))
    fc.assert(
      fc.property(fc.array(fc.constantFrom(...allStepFlags), { maxLength: 30 }), (seq) => {
        let flags: Flags = {}
        let maxIndex = 0
        for (const f of seq) {
          flags = applyFlag(flags, f).flags
          const i = activeTaskIndex(flags)
          expect(i).toBeGreaterThanOrEqual(maxIndex)
          maxIndex = i
        }
      }),
    )
  })
})

describe('interactions', () => {
  it('refuses when the required item is missing and changes nothing', () => {
    const door = INTERACTABLES.find((i) => i.id === 'house_door')!
    const r = resolveInteraction(door, {}, [])
    expect(r.ok).toBe(false)
    expect(r.setFlag).toBeUndefined()
    expect(r.text).toBeTruthy()
  })

  it('works with the key and consumes it', () => {
    const door = INTERACTABLES.find((i) => i.id === 'house_door')!
    const r = resolveInteraction(door, {}, ['key'])
    expect(r.ok).toBe(true)
    expect(r.consume).toBe('key')
    expect(r.setFlag).toBe('door_unlocked')
  })

  it('the letter can only be picked up after the trunk is opened, and only once', () => {
    const letter = INTERACTABLES.find((i) => i.id === 'letter_pick')!
    expect(resolveInteraction(letter, {}, []).ok).toBe(false)
    const r = resolveInteraction(letter, { trunk_open: true }, [])
    expect(r.ok).toBe(true)
    expect(r.give).toBe('letter')
    expect(r.opens).toBe('letter')
    expect(resolveInteraction(letter, { trunk_open: true, found_letter: true }, ['letter']).ok).toBe(false)
  })
})

describe('targeting', () => {
  const cands: Candidate[] = [
    { id: 'near', x: 0, z: -1, hw: 0, hd: 0, y: 1 },
    { id: 'far', x: 0, z: -1.3, hw: 0, hd: 0, y: 1 },
    { id: 'behind', x: 0, z: 0.5, hw: 0, hd: 0, y: 1 },
    { id: 'box', x: 3, z: 0, hw: 1, hd: 1, y: 1 },
  ]
  const all = () => true

  it('picks the nearest available thing in front, ignores things behind', () => {
    expect(pickTarget(0, 0, 0, -1, cands, all)).toBe('near')
    expect(pickTarget(0, 0, 0, -1, cands, (id) => id !== 'near')).toBe('far')
    expect(pickTarget(0, 0, 0, 1, cands, (id) => id === 'behind')).toBe('behind')
    expect(pickTarget(0, 0, 0, -1, cands, (id) => id === 'behind')).toBeNull()
  })

  it('measures furniture by its edge, not its centre', () => {
    expect(pickTarget(1.5, 0, 1, 0, cands, (id) => id === 'box')).toBe('box')
    expect(pickTarget(0, 0, 1, 0, cands, (id) => id === 'box')).toBeNull()
  })

  it('never returns something out of reach or unavailable', () => {
    fc.assert(
      fc.property(
        fc.double({ min: -5, max: 5, noNaN: true }),
        fc.double({ min: -5, max: 5, noNaN: true }),
        fc.double({ min: 0, max: 2 * Math.PI, noNaN: true }),
        (x, z, a) => {
          const id = pickTarget(x, z, Math.cos(a), Math.sin(a), cands, (c) => c !== 'far')
          if (id === null) return
          expect(id).not.toBe('far')
          const c = cands.find((k) => k.id === id)!
          const dx = Math.max(c.x - c.hw, Math.min(x, c.x + c.hw)) - x
          const dz = Math.max(c.z - c.hd, Math.min(z, c.z + c.hd)) - z
          expect(Math.hypot(dx, dz)).toBeLessThanOrEqual(1.4 + 1e-9)
        },
      ),
    )
  })

  it('every interactable has a place in the world', () => {
    for (const scene of Object.keys(WORLD) as SceneId[]) {
      const ids = candidatesFor(scene).map((c) => c.id)
      // Choices made on a panel (the pit, Stage 9) are not in the world.
      for (const def of INTERACTABLES.filter((i) => i.scene === scene && !i.panel)) expect(ids, def.id).toContain(def.id)
    }
  })
})

describe('camera collision', () => {
  const box: Box = { minX: -1, maxX: 1, minZ: -1, maxZ: 1 }

  it('finds where a segment enters a box', () => {
    expect(segmentEnter(-3, 0, 3, 0, box)).toBeCloseTo(2 / 6)
    expect(segmentEnter(-3, 2, 3, 2, box)).toBe(1)
    expect(segmentEnter(-3, 0, -2, 0, box)).toBe(1)
  })

  it('the pulled-in point is never inside the box', () => {
    fc.assert(
      fc.property(
        fc.double({ min: -4, max: 4, noNaN: true }),
        fc.double({ min: -4, max: 4, noNaN: true }),
        fc.double({ min: -4, max: 4, noNaN: true }),
        fc.double({ min: -4, max: 4, noNaN: true }),
        (ax, az, bx, bz) => {
          if (ax > -1 && ax < 1 && az > -1 && az < 1) return // start must be outside
          const t = Math.max(0, segmentEnter(ax, az, bx, bz, box) - 1e-6)
          const px = ax + (bx - ax) * t
          const pz = az + (bz - az) * t
          expect(px > -1 + 1e-9 && px < 1 - 1e-9 && pz > -1 + 1e-9 && pz < 1 - 1e-9).toBe(false)
        },
      ),
    )
  })
})

describe('content integrity', () => {
  const produced = new Set<string>([
    ...INTERACTABLES.flatMap((i) => (i.setFlag ? [i.setFlag] : [])),
    ...Object.keys(COMPOSITES),
    ...UI_FLAGS,
  ])

  it('every task step can be completed by something', () => {
    for (const t of TASKS) for (const s of t.steps) expect(produced.has(s.flag), s.flag).toBe(true)
  })

  it('every composite part can be produced', () => {
    for (const parts of Object.values(COMPOSITES)) {
      for (const p of parts) expect(produced.has(p), p).toBe(true)
    }
  })

  it('every task has text and unique step flags', () => {
    const seen = new Set<string>()
    for (const t of TASKS) {
      expect(t.title && t.brief && t.hint).toBeTruthy()
      for (const s of t.steps) {
        expect(s.text).toBeTruthy()
        expect(seen.has(s.flag)).toBe(false)
        seen.add(s.flag)
      }
    }
  })

  it('items and interactable references resolve', () => {
    const ids = new Set(INTERACTABLES.map((i) => i.id))
    expect(ids.size).toBe(INTERACTABLES.length)
    for (const i of INTERACTABLES) {
      if (i.give) expect(ITEMS[i.give]).toBeDefined()
      if (i.consume) expect(ITEMS[i.consume]).toBeDefined()
      if (i.requires) expect(ITEMS[i.requires.item]).toBeDefined()
    }
  })

  it('every task completion has a world reaction', () => {
    TASKS.forEach((t, i) => {
      const done = `task${i + 1}_done`
      expect(COMPOSITES[done], done).toEqual(t.steps.map((s) => s.flag))
      expect(REACTIONS[done]?.length, done).toBeGreaterThan(0)
    })
  })

  it('reactions only reference known flags', () => {
    for (const f of Object.keys(REACTIONS)) expect(produced.has(f), f).toBe(true)
  })

  it('zone flags are inside the world bounds', () => {
    for (const z of ZONES) {
      const b = WORLD[z.scene].bounds
      expect(z.x).toBeGreaterThanOrEqual(b.minX)
      expect(z.x).toBeLessThanOrEqual(b.maxX)
      expect(z.z).toBeGreaterThanOrEqual(b.minZ)
      expect(z.z).toBeLessThanOrEqual(b.maxZ)
    }
  })

  it('the letter is one page, word for word, and the map waits in the trunk beside it', () => {
    expect(LETTER.lines.filter(Boolean)).toEqual([
      'It has been twelve years. I am sorry to write to you like this.',
      'Please come to our village. There is something you need to know about your grandmother.',
      'I know you may have many questions. You will find the answers here.',
      'When you come, follow the lights along the road. They will show you the way.',
      'Please come before it gets too late.',
      'I will be waiting.',
    ])
    expect(Object.keys(LETTER)).toEqual(['lines']) // no back side
    const map = INTERACTABLES.find((i) => i.id === 'old_map')!
    expect(resolveInteraction(map, {}, []).ok).toBe(false) // shut trunk
    expect(resolveInteraction(map, { trunk_open: true }, []).ok).toBe(false) // the letter comes first
    expect(resolveInteraction(map, { trunk_open: true, found_letter: true }, []).ok).toBe(true)
    const trunk = WORLD.room.props.find((p) => p.id === 'trunk')!
    for (const id of ['letter_pick', 'old_map']) {
      const at = INTERACT_POS[id]
      expect(Math.abs(at.x - trunk.x), id).toBeLessThan(trunk.w / 2)
      expect(Math.abs(at.z - trunk.z), id).toBeLessThan(trunk.d / 2)
    }
    expect(TASKS[1].steps.map((s) => s.flag)).toEqual(['found_map', 'located_village'])
  })

  it('the whole story slice is completable in order (P6)', () => {
    let flags: Flags = {}
    const inventory: string[] = []
    const order = [
      'wardrobe', 'desk', 'shelf', 'trunk', 'letter_pick', 'old_map',
    ]
    const run = (id: string) => {
      const def = INTERACTABLES.find((i) => i.id === id)!
      const r = resolveInteraction(def, flags, inventory)
      expect(r.ok, id).toBe(true)
      if (r.give) inventory.push(r.give)
      if (r.consume) inventory.splice(inventory.indexOf(r.consume), 1)
      if (r.setFlag) flags = applyFlag(flags, r.setFlag).flags
    }
    order.forEach(run)
    for (const f of ['read_letter', 'located_village', 'examined_map', 'found_mark', 'traveled']) {
      flags = applyFlag(flags, f).flags
    }
    for (const z of ZONES) flags = applyFlag(flags, z.flag).flags
    run('key_spot')
    run('house_door')
    // Stage 5: the house. The clue only appears after the three searches.
    expect(resolveInteraction(INTERACTABLES.find((i) => i.id === 'clue_pick')!, flags, inventory).ok).toBe(false)
    for (const id of ['house_cabinet', 'house_table', 'house_hearth']) run(id)
    expect(flags.searched_house).toBe(true)
    run('clue_pick')
    // Stage 6 (task7) follows the house since slice 2.
    expect(activeTaskIndex(flags)).toBe(TASKS.findIndex((t) => t.id === 'task7'))
  })
})
