import { describe, expect, it } from 'vitest'
import fc from 'fast-check'
import { boxFromCentre, move } from '../src/core/collision'
import {
  COMPOSITES, INTERACTABLES, REACTIONS, SAFE_POINTS, TASKS, WORLD, ZONES, blockingProps, isInterior, type Fx,
} from '../src/core/content'
import { CHORUS, CHORUS_HOMES, laneDistance, newChorus } from '../src/core/chorus'
import { ENDING_FLAGS, EPILOGUES, ORIEL_TALK, SMEAR, VOICES, endingOf, type EndingId } from '../src/core/dialogue'
import { activeTaskIndex, applyFlag, isAvailable, resolveInteraction, zoneReady, type Flags } from '../src/core/flags'
import { stepGallery } from '../src/core/gallery'
import { BURST_RADIUS, heardRadius, newHush, tickClock, tickQuiet, type Noise } from '../src/core/hush'
import { candidatesFor, pickTarget } from '../src/core/targeting'

/** Slice 5 (story.md B16 build order item 5): Stage 9, the well chamber. */

const DT = 1 / 60
const R = 0.3 // the hero's radius (Player.tsx)
const def = (id: string) => INTERACTABLES.find((i) => i.id === id)!
const hollow = WORLD.hollow
const boxesFor = (flags: Flags) => blockingProps(hollow, flags).map((p) => boxFromCentre(p.x, p.z, p.w, p.d))

/** Walk the lane from the door to the pit's edge at `speed`, making `noise`, at lane offset `x`. */
function cross(noise: Noise, hooded: boolean, x: number, speed: number) {
  const fs = newChorus()
  const h = newHush()
  const out = { strike: 0 as 0 | 1 | 2, inside: false }
  let strikes = 0
  let fails = 0
  for (let z = hollow.spawn.z; z > CHORUS.pitEdge + R; z -= speed * DT) {
    tickClock(h, DT)
    stepGallery(fs, h, x, z, heardRadius(noise, hooded, CHORUS.scale), false, BURST_RADIUS * CHORUS.scale, DT, out)
    tickQuiet(h, DT, out.inside)
    if (out.strike === 1) strikes++
    if (out.strike === 2) fails++
  }
  return { strikes, fails }
}

describe('the Chorus: forty individual Listeners (B14 table 7)', () => {
  it('there are forty, each with the Gallery tuning, and the stop is larger than the still radius', () => {
    expect(CHORUS_HOMES).toHaveLength(40)
    expect(CHORUS.scale).toBe(0.4)
    expect(CHORUS.step).toBe(0.6)
    expect(CHORUS.stop).toBe(1.2)
    expect(CHORUS.stop).toBeGreaterThan(heardRadius('still', false, CHORUS.scale))
  })

  it('every figure stands at least 1.8 m from the lane (owner decision 5: verified, not only authored)', () => {
    for (const [x, z] of CHORUS_HOMES) expect(laneDistance(x, z), `${x},${z}`).toBeGreaterThanOrEqual(CHORUS.laneGap)
  })

  it('the oil keeps the hero on the lane: wherever they go, every figure stays out of creeping range', () => {
    const boxes = boxesFor({ f_enter: true, f_oriel: true })
    const creep = heardRadius('creep', false, CHORUS.scale)
    const hooded = heardRadius('walk', true, CHORUS.scale)
    fc.assert(
      fc.property(fc.array(fc.tuple(fc.double({ min: -1, max: 1, noNaN: true }), fc.double({ min: -1, max: 1, noNaN: true })), { maxLength: 80 }), (moves) => {
        let p = { x: hollow.spawn.x, z: hollow.spawn.z }
        for (const [dx, dz] of moves) {
          p = move(p, dx * 0.6, dz * 0.6, R, boxes, hollow.bounds)
          expect(Math.abs(p.x)).toBeLessThanOrEqual(CHORUS.laneHalf - R + 1e-6)
          expect(p.z).toBeGreaterThanOrEqual(CHORUS.pitEdge + R - 1e-6)
          for (const [x, z] of CHORUS_HOMES) {
            const d = Math.hypot(x - p.x, z - p.z)
            expect(d).toBeGreaterThanOrEqual(1.5)
            expect(d).toBeGreaterThan(creep)
            expect(d).toBeGreaterThan(hooded)
          }
        }
      }),
      { numRuns: 60 },
    )
  })

  it('creeping (C) or walking with the lamp hooded (Q) crosses unheard, anywhere on the lane', () => {
    fc.assert(
      fc.property(fc.double({ min: -0.3, max: 0.3, noNaN: true }), (x) => {
        expect(cross('creep', false, x, 0.8).strikes).toBe(0)
        expect(cross('walk', true, x, 2.0).strikes).toBe(0)
      }),
      { numRuns: 20 },
    )
  })

  it('walking with the lamp open or sprinting is heard by the figures in range', () => {
    const walk = cross('walk', false, 0, 2.0)
    expect(walk.strikes + walk.fails).toBeGreaterThan(0)
    const sprint = cross('sprint', false, 0, 3.6)
    expect(sprint.strikes + sprint.fails).toBeGreaterThan(0)
  })

  it('a noise heard by several figures at once is one strike, not several', () => {
    const fs = newChorus()
    const h = newHush()
    const out = { strike: 0 as 0 | 1 | 2, inside: false }
    let strikes = 0
    // Sprinting on the spot at the ring: many figures are in range at once, for 0.9 s.
    for (let t = 0; t < 0.9; t += DT) {
      tickClock(h, DT)
      stepGallery(fs, h, 0, 3, heardRadius('sprint', false, CHORUS.scale), false, 0, DT, out)
      if (out.strike) strikes++
    }
    expect(strikes).toBe(1)
  })

  it('a figure that hears steps at most 0.6 m out of the ring and stops 1.2 m short of the heard spot', () => {
    fc.assert(
      fc.property(fc.double({ min: -0.3, max: 0.3, noNaN: true }), fc.double({ min: 1.5, max: 6, noNaN: true }), (hx, hz) => {
        const fs = newChorus()
        const h = newHush()
        const out = { strike: 0 as 0 | 1 | 2, inside: false }
        for (let t = 0; t < 1.2; t += DT) {
          tickClock(h, DT)
          stepGallery(fs, h, hx, hz, heardRadius('sprint', false, CHORUS.scale), false, 0, DT, out)
        }
        for (const f of fs) {
          expect(Math.hypot(f.x - f.homeX, f.z - f.homeZ)).toBeLessThanOrEqual(CHORUS.step + 1e-9)
          if (f.x !== f.homeX || f.z !== f.homeZ) expect(Math.hypot(f.x - hx, f.z - hz)).toBeGreaterThanOrEqual(CHORUS.stop - 1e-9)
        }
      }),
      { numRuns: 30 },
    )
  })
})

describe('the well chamber (scene `hollow`)', () => {
  it('is an interior, and the chain holds the hero at the door until Oriel has spoken', () => {
    expect(isInterior('hollow')).toBe(true)
    const walk = (flags: Flags) => {
      let p = { x: 0, z: hollow.spawn.z }
      for (let i = 0; i < 200; i++) p = move(p, 0, -0.05, R, boxesFor(flags), hollow.bounds)
      return p.z
    }
    expect(walk({ f_enter: true })).toBeGreaterThan(8)
    expect(walk({ f_enter: true, f_oriel: true })).toBeLessThan(CHORUS.pitEdge + R + 0.05)
  })

  it('the door zone fires at once; the pit zone only after Oriel has spoken', () => {
    const enter = ZONES.find((z) => z.flag === 'f_enter')!
    expect(enter.scene).toBe('hollow')
    expect(Math.hypot(hollow.spawn.x - enter.x, hollow.spawn.z - enter.z)).toBeLessThan(enter.r)
    const pit = ZONES.find((z) => z.flag === 'f_voices')!
    expect(zoneReady(pit, { f_enter: true })).toBe(false)
    expect(zoneReady(pit, { f_enter: true, f_oriel: true })).toBe(true)
    // Reachable: the end of the lane is inside the zone.
    expect(Math.hypot(0 - pit.x, CHORUS.pitEdge + R - pit.z)).toBeLessThan(pit.r)
  })

  it('a soft fail returns the hero to the chamber door, on the lane', () => {
    const p = SAFE_POINTS.chamber
    expect(p).toMatchObject({ scene: 'hollow', x: hollow.spawn.x, z: hollow.spawn.z })
    expect(Math.abs(p.x)).toBeLessThanOrEqual(CHORUS.laneHalf - R)
  })

  it('the prompts are where the hero can reach them, one at a time', () => {
    const cands = candidatesFor('hollow')
    const at = (x: number, z: number, flags: Flags) =>
      pickTarget(x, z, 0, -1, cands, (id) => isAvailable(def(id), flags))
    // At the door: the chain offers Oriel's words again.
    expect(at(0, hollow.spawn.z, { f_enter: true })).toBe('f_listen')
    // Crossing: the borrowed voices can be answered from the lane.
    const crossing: Flags = { f_enter: true, f_oriel: true }
    const seen = new Set<string>()
    for (let z = 7; z > 2.3; z -= 0.1) {
      const id = at(0, z, crossing)
      if (id) seen.add(id)
    }
    expect([...seen].sort()).toEqual(VOICES.map((_, i) => `f_answer_${i + 1}`).sort())
    // At the pit's edge: only the boy.
    expect(at(0, CHORUS.pitEdge + R, { ...crossing, f_voices: true })).toBe('f_pit')
    // The three things said to Tam are chosen on a panel, never targeted in the world.
    for (const id of ['end_truth', 'end_lie', 'end_leave']) expect(cands.some((c) => c.id === id)).toBe(false)
  })
})

describe('Answer and Tell (B3, B14)', () => {
  it('every Chorus prompt says "Answer", and pressing it is a soft fail to the door, never a strike or a flag', () => {
    const answers = INTERACTABLES.filter((i) => i.id.startsWith('f_answer_'))
    expect(answers).toHaveLength(VOICES.length)
    for (const a of answers) {
      expect(a.label).toBe('Answer')
      expect(a.setFlag).toBeUndefined()
      expect(a.fx?.some((f) => f.kind === 'softFail' && f.at === 'chamber')).toBe(true)
      // Only while crossing.
      expect(isAvailable(a, { f_oriel: true })).toBe(true)
      expect(isAvailable(a, {})).toBe(false)
      expect(isAvailable(a, { f_oriel: true, f_voices: true })).toBe(false)
    }
  })

  it('the three things said to Tam use "Tell" and "Turn away", never "Answer"', () => {
    for (const id of ['end_truth', 'end_lie', 'end_leave']) {
      expect(def(id).label).not.toMatch(/answer/i)
      expect(def(id).panel).toBe(true)
    }
    expect(def('end_truth').label).toMatch(/^Tell/)
    expect(def('end_lie').label).toMatch(/^Tell/)
    expect(def('end_leave').label).toBe('Turn away.')
  })

  it('the truth needs the shoe and the lid (u_truth); the other two are always available', () => {
    const at: Flags = { f_voices: true }
    expect(resolveInteraction(def('end_truth'), at, []).ok).toBe(false)
    expect(resolveInteraction(def('end_truth'), { ...at, u_lid: true, u_shoe: true, u_truth: true }, []).ok).toBe(true)
    expect(resolveInteraction(def('end_lie'), at, []).ok).toBe(true)
    expect(resolveInteraction(def('end_leave'), at, []).ok).toBe(true)
  })

  it('only Oriel says "little lamp"; every borrowed voice that names the hero uses the smear', () => {
    const oriel = [...ORIEL_TALK.opening, ...ORIEL_TALK.closing, ...ORIEL_TALK.topics.flatMap((t) => t.answer)].join(' ')
    expect(oriel.toLowerCase()).toContain('little lamp')
    expect(oriel).not.toContain(SMEAR)
    for (const v of VOICES) expect(v.line.toLowerCase(), v.who).not.toContain('little lamp')
    expect(VOICES.filter((v) => v.line.includes(SMEAR)).map((v) => v.who)).toEqual(['Mother', 'Gran', 'Greta', 'Dorrit'])
  })

  it('Oriel answers the four questions of B15 and asks the hero to take the chair', () => {
    expect(ORIEL_TALK.topics.map((t) => t.ask)).toEqual(['Why did you lie?', 'Where is my mother?', 'Who is the boy?', 'The boy brought the letter.'])
    expect(ORIEL_TALK.closing.join(' ')).toContain('Tell him you are here.')
    expect(ORIEL_TALK.replies.map((r) => r.say)).toEqual(['No.', 'Is that all?', '...'])
  })
})

/** The longest delay in a reaction list, following nested 'after' effects. */
function lastAt(list: Fx[], base = 0): number {
  let m = base
  for (const fx of list) {
    if (fx.kind === 'after') m = Math.max(m, lastAt(fx.fx, base + fx.afterMs))
    else if ('afterMs' in fx && typeof fx.afterMs === 'number') m = Math.max(m, base + fx.afterMs)
  }
  return m
}

describe('Stage 9 progression and the three endings (N11, N14)', () => {
  it('task10 follows task9, and every step and ending has a world reaction', () => {
    expect(TASKS[9].id).toBe('task10')
    expect(TASKS[9].title).toBe('The Hollow')
    for (const f of [...TASKS[9].steps.map((s) => s.flag), 'ending_truth', 'ending_lie', 'ending_leave', 'task10_done']) {
      expect(REACTIONS[f]?.length, f).toBeGreaterThan(0)
    }
    expect(REACTIONS.task10_done.some((fx) => fx.kind === 'ending')).toBe(true)
  })

  it('the hero meets Oriel on arrival: entering opens her dialogue', () => {
    expect(REACTIONS.f_enter.some((fx) => fx.kind === 'talk')).toBe(true)
    expect(def('f_listen').opens).toBe('talk')
  })

  for (const ending of ['truth', 'lie', 'leave'] as EndingId[]) {
    it(`P6 (Stage 9): from the chamber door to epilogue ${ending}`, () => {
      let flags: Flags = {}
      for (let i = 0; i < 9; i++) for (const p of COMPOSITES[`task${i + 1}_done`]) flags = applyFlag(flags, p).flags
      expect(activeTaskIndex(flags)).toBe(9)
      const set = (f: string) => (flags = applyFlag(flags, f).flags)
      set('f_enter') // the door zone
      expect(isAvailable(def('f_listen'), flags)).toBe(true)
      set('f_oriel') // the dialogue ends (store.finishTalk)
      set('f_voices') // the pit's edge
      expect(resolveInteraction(def('f_pit'), flags, []).opens).toBe('choice')
      const r = resolveInteraction(def(`end_${ending}`), flags, [])
      expect(r.ok).toBe(true)
      expect(r.setFlag).toBe(ENDING_FLAGS[ending])
      set(r.setFlag!)
      // The ending's own reaction says the last thing and then sets f_choice.
      expect(REACTIONS[r.setFlag!].some((fx) => fx.kind === 'setFlag' && fx.flag === 'f_choice')).toBe(true)
      set('f_choice')
      expect(flags.task10_done).toBe(true)
      expect(activeTaskIndex(flags)).toBe(TASKS.length)
      expect(endingOf(flags)).toBe(ending)
      // Nothing else can be said once one choice is made.
      for (const id of ['end_truth', 'end_lie', 'end_leave', 'f_pit']) expect(isAvailable(def(id), flags)).toBe(false)
      // The epilogue card waits for the ending's captions.
      expect(EPILOGUES[ending].afterMs).toBeGreaterThan(lastAt(REACTIONS[r.setFlag!]))
      expect(EPILOGUES[ending].lines.length).toBeGreaterThan(0)
    })
  }
})
