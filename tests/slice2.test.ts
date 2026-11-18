import { describe, expect, it } from 'vitest'
import fc from 'fast-check'
import { boxFromCentre, circleOverlapsBox } from '../src/core/collision'
import { COMPOSITES, INTERACTABLES, REACTIONS, TASKS, WORLD } from '../src/core/content'
import { DOCUMENTS } from '../src/core/documents'
import { activeTaskIndex, applyFlag, resolveInteraction, type Flags } from '../src/core/flags'
import {
  BASE_RADIUS, BURST_RADIUS, FORGIVE_S, GAP_S, HOODED, burstEar, heardRadius, newEar, newHush,
  recoveryStep, tickClock, tickEar, tickQuiet, type Hush, type Noise,
} from '../src/core/hush'
import { LAMPLIGHTER, newWalker, newWalkerInput, newWalkerOutput, resetWalker, stepWalker } from '../src/core/walker'

/** Slice 2 (story.md B16 build order item 2): hush (N7), walker (N6, within the 9.7 limits), Stage 6. */

const DT = 1 / 60
const boxes = WORLD.village.props.filter((p) => p.solid).map((p) => boxFromCentre(p.x, p.z, p.w, p.d))
const bounds = WORLD.village.bounds

/** Run one Listener (an ear) for `seconds` with the hero inside or outside its radius. */
function run(h: Hush, ear: ReturnType<typeof newEar>, seconds: number, inside: boolean) {
  const results: number[] = []
  for (let t = 0; t < seconds - 1e-9; t += DT) {
    tickClock(h, DT)
    const r = tickEar(ear, h, inside, DT)
    tickQuiet(h, DT, inside)
    if (r) results.push(r)
  }
  return results
}

describe('hush radii (B14)', () => {
  it('louder states are heard further, hooding is always quieter, scale applies', () => {
    const order: Noise[] = ['still', 'creep', 'walk', 'sprint']
    for (let i = 1; i < order.length; i++) expect(BASE_RADIUS[order[i]]).toBeGreaterThan(BASE_RADIUS[order[i - 1]])
    for (const n of order) {
      expect(heardRadius(n, true, 1)).toBeCloseTo(BASE_RADIUS[n] * HOODED)
      expect(heardRadius(n, false, 0.7)).toBeCloseTo(BASE_RADIUS[n] * 0.7)
    }
  })
})

describe('strike timing (B14)', () => {
  it('a strike registers only after 0.5 s inside the radius', () => {
    const h = newHush()
    const ear = newEar()
    expect(run(h, ear, 0.45, true)).toEqual([])
    expect(run(h, ear, 0.1, true)).toEqual([1])
    expect(h.live).toBe(1)
  })

  it('leaving the radius resets the presence timer', () => {
    const h = newHush()
    const ear = newEar()
    run(h, ear, 0.4, true)
    run(h, ear, 0.1, false)
    expect(run(h, ear, 0.4, true)).toEqual([])
  })

  it('one Listener cannot strike again within its 2 s cooldown', () => {
    const h = newHush()
    const ear = newEar()
    // First strike at 0.5 s. Cooldown to 2.5 s, then a fresh 0.5 s inside: next strike at 3.0 s.
    expect(run(h, ear, 2.9, true)).toEqual([1])
    expect(run(h, ear, 0.2, true)).toEqual([1])
  })

  it('two Listeners never register strikes within 1 s of each other', () => {
    const h = newHush()
    const a = newEar()
    const b = newEar()
    const times: number[] = []
    for (let t = 0; t < 3; t += DT) {
      tickClock(h, DT)
      if (tickEar(a, h, true, DT)) times.push(h.t)
      if (tickEar(b, h, true, DT)) times.push(h.t)
    }
    for (let i = 1; i < times.length; i++) expect(times[i] - times[i - 1]).toBeGreaterThanOrEqual(GAP_S - 1e-9)
  })

  it('the third live strike is the soft fail and clears the strikes', () => {
    const h = newHush()
    const ear = newEar()
    const r = run(h, ear, 6, true)
    expect(r).toEqual([1, 1, 2])
    expect(h.live).toBe(0)
  })

  it('20 s of quiet forgives the oldest strike; quiet is paused while heard-range, reset by a strike', () => {
    const h = newHush()
    const ear = newEar()
    run(h, ear, 0.5 + DT, true)
    expect(h.live).toBe(1)
    run(h, ear, FORGIVE_S - 1, false)
    expect(h.live).toBe(1)
    // Inside the radius (but in cooldown or not long enough): the quiet timer does not run.
    const q = h.quiet
    tickClock(h, DT)
    tickQuiet(h, DT, true)
    expect(h.quiet).toBe(q)
    run(h, ear, 1.2, false)
    expect(h.live).toBe(0)
  })

  it('a one-off noise strikes at once inside its radius, and never outside it', () => {
    const h = newHush()
    expect(burstEar(newEar(), h, false)).toBe(0)
    expect(burstEar(newEar(), h, true)).toBe(1)
    expect(BURST_RADIUS).toBe(8)
  })

  it('the HUD recovery step goes 0..steps-1 and is 0 with no strikes', () => {
    const h = newHush()
    expect(recoveryStep(h, 5)).toBe(0)
    h.live = 1
    for (const [q, s] of [[0, 0], [4, 1], [8, 2], [19.9, 4]] as const) {
      h.quiet = q
      expect(recoveryStep(h, 5)).toBe(s)
    }
  })
})

/** Simulate the Lamplighter. Returns statistics the tests check. */
function simulate(opts: {
  seconds: number
  hero: (t: number) => { x: number; z: number; noise: Noise }
  bellAt?: number
  near?: boolean
  lampLit?: () => boolean
}) {
  const w = newWalker()
  const h = newHush()
  const inp = newWalkerInput()
  const out = newWalkerOutput()
  resetWalker(w, LAMPLIGHTER, !!opts.near)
  let lamp = true
  const stats = { strikes: 0, fails: 0, snuffed: false, atDecoy: -1, minHeroDist: Infinity, maxStep: 0, insideBox: false }
  let t = 0
  for (; t < opts.seconds; t += DT) {
    const hero = opts.hero(t)
    tickClock(h, DT)
    inp.dt = DT
    inp.heroX = hero.x
    inp.heroZ = hero.z
    inp.radius = heardRadius(hero.noise, false, w.pass === 0 ? 0.7 : 1)
    inp.burst = false
    inp.decoy = opts.bellAt !== undefined && Math.abs(t - opts.bellAt) < DT / 2
    inp.decoyX = 0
    inp.decoyZ = 1
    inp.lampLit = lamp
    const px = w.x
    const pz = w.z
    stepWalker(w, h, inp, LAMPLIGHTER, boxes, bounds, out)
    tickQuiet(h, DT, out.inside)
    stats.maxStep = Math.max(stats.maxStep, Math.hypot(w.x - px, w.z - pz))
    stats.minHeroDist = Math.min(stats.minHeroDist, Math.hypot(w.x - hero.x, w.z - hero.z))
    for (const b of boxes) if (circleOverlapsBox(w.x, w.z, LAMPLIGHTER.radius * 0.99, b)) stats.insideBox = true
    if (out.strike === 1) stats.strikes++
    if (out.strike === 2) {
      stats.fails++
      resetWalker(w, LAMPLIGHTER, !!opts.near)
    }
    if (out.snuffed) {
      stats.snuffed = true
      lamp = false
    }
    if (out.atDecoy && stats.atDecoy < 0) stats.atDecoy = t
  }
  return stats
}

describe('walker movement within the approved 9.7 limits', () => {
  it('walking speed only: never moves faster than its speed (no teleport), never enters a building', () => {
    const s = simulate({ seconds: 120, hero: () => ({ x: 14, z: -22, noise: 'still' }) })
    expect(s.maxStep).toBeLessThanOrEqual(LAMPLIGHTER.speed * DT + 0.02)
    expect(s.insideBox).toBe(false)
  })

  it('the stopping distance is larger than every Stage 6 still radius', () => {
    for (const scale of [0.7, 1]) expect(LAMPLIGHTER.stop).toBeGreaterThan(heardRadius('still', false, scale))
  })

  it('standing still is always a valid escape: a still hero anywhere on the street is never struck or touched', () => {
    fc.assert(
      fc.property(fc.double({ min: -2.5, max: 2.5, noNaN: true }), fc.double({ min: -22, max: 22, noNaN: true }), (x, z) => {
        // the well is solid; a hero cannot stand inside it
        if (Math.abs(x) < 1.2 && z > -0.3 && z < 2.3) return
        const s = simulate({ seconds: 90, hero: () => ({ x, z, noise: 'still' }) })
        expect(s.strikes + s.fails).toBe(0)
        expect(s.minHeroDist).toBeGreaterThan(LAMPLIGHTER.radius + 0.3)
      }),
      { numRuns: 25 },
    )
  })

  it('creeping past at the street edge while she patrols the far side is not heard', () => {
    // Hero creeps along x = 2.5 while she walks the west side of the street (path x <= -2 near the hero).
    const s = simulate({ seconds: 25, hero: (t) => ({ x: 6, z: 20 - t * 0.8, noise: 'creep' }) })
    expect(s.strikes + s.fails).toBe(0)
  })

  it('after hearing a walking hero she approaches the heard spot and stops short of it', () => {
    let heardAt: { x: number; z: number } | null = null
    const w = newWalker()
    const h = newHush()
    const inp = newWalkerInput()
    const out = newWalkerOutput()
    resetWalker(w, LAMPLIGHTER, false)
    for (let t = 0; t < 20; t += DT) {
      tickClock(h, DT)
      const walking = !heardAt
      const spot = heardAt as { x: number; z: number } | null
      const hx: number = spot ? spot.x : 1.5
      const hz: number = spot ? spot.z : 21
      Object.assign(inp, { dt: DT, heroX: hx, heroZ: hz, radius: heardRadius(walking ? 'walk' : 'still', false, 0.7), burst: false, decoy: false, lampLit: true })
      stepWalker(w, h, inp, LAMPLIGHTER, boxes, bounds, out)
      if (out.strike === 1 && !heardAt) heardAt = { x: hx, z: hz }
    }
    expect(heardAt).not.toBeNull()
    expect(Math.hypot(w.x - heardAt!.x, w.z - heardAt!.z)).toBeGreaterThanOrEqual(LAMPLIGHTER.stop - 0.05)
    expect(h.live).toBe(1) // stood still afterwards: never heard again
  })

  it('three strikes by a sprinting hero next to her path give exactly one soft fail per three strikes', () => {
    const s = simulate({ seconds: 12, hero: () => ({ x: 2, z: 22, noise: 'sprint' }) })
    expect(s.fails).toBeGreaterThanOrEqual(1)
    expect(s.strikes).toBe(s.fails * 2)
  })
})

describe('Stage 6, the lamps (B12)', () => {
  const far = () => ({ x: 14, z: -22, noise: 'still' as Noise })

  it('left alone she snuffs lamp A, then is drawn by the bell to the well', () => {
    const s = simulate({ seconds: 80, hero: far, bellAt: 40 })
    expect(s.snuffed).toBe(true)
    expect(s.atDecoy).toBeGreaterThan(40)
  })

  it('ringing the bell before she reaches A saves the lamp, and she stops at the well', () => {
    const s = simulate({ seconds: 60, hero: far, bellAt: 2 })
    expect(s.snuffed).toBe(false)
    expect(s.atDecoy).toBeGreaterThan(2)
    expect(s.strikes).toBe(0) // the decoy is never a strike
  })

  it('answering the telephone starts her nearer the schoolhouse, so she reaches A sooner', () => {
    const t = (near: boolean) => {
      for (let sec = 5; sec <= 40; sec += 1) if (simulate({ seconds: sec, hero: far, near }).snuffed) return sec
      return Infinity
    }
    expect(t(true)).toBeLessThan(t(false))
  })
})

describe('Stage 6 content and progression', () => {
  const night = TASKS.find((t) => t.id === 'task7')!

  it('task6_done no longer ends the game; only the last built task does, exactly once', () => {
    expect(REACTIONS.task6_done.some((fx) => fx.kind === 'end')).toBe(false)
    expect(REACTIONS.task7_done.some((fx) => fx.kind === 'end')).toBe(false) // Stage 7 follows since slice 3
    // Since slice 5 the game ends with Stage 9's epilogue ('ending'); before that, with the 'end' card.
    const ends = (fx: { kind: string }) => fx.kind === 'end' || fx.kind === 'ending'
    const last = `${TASKS[TASKS.length - 1].id}_done`
    const enders = Object.entries(REACTIONS).filter(([, list]) => list.some(ends))
    expect(enders.map(([k]) => k)).toEqual([last])
    expect(REACTIONS[last].filter(ends)).toHaveLength(1)
  })

  it('the first six tasks are unchanged and task7 follows them', () => {
    expect(TASKS.map((t) => t.id).slice(0, 7)).toEqual(['task1', 'task2', 'task3', 'task4', 'task5', 'task6', 'task7'])
    expect(COMPOSITES.task6_done).toEqual(['entered_house', 'searched_house', 'found_clue'])
    expect(COMPOSITES.task7_done).toEqual(night.steps.map((s) => s.flag))
  })

  it('the torn page is a document that marks n_read, and says when it was written', () => {
    const page = DOCUMENTS.torn_page
    expect(page.readFlag).toBe('n_read')
    expect(page.lines).toContain('Three are left. I have spoken them for twenty-four years.')
    expect(page.lines[page.lines.length - 1]).toBe('Written eight days before the Eve.')
    expect(INTERACTABLES.find((i) => i.id === 'clue_pick')!.doc).toBe('torn_page')
  })

  it('the telephone prompt says "Answer", and answering is a different consequence from a strike', () => {
    const phone = INTERACTABLES.find((i) => i.id === 'h_phone')!
    expect(phone.label.startsWith('Answer')).toBe(true)
    const kinds = REACTIONS.n_answered.map((fx) => fx.kind)
    expect(kinds).toContain('lanternOut')
    expect(kinds).not.toContain('end')
  })

  it('the well bell can be rung again and again until the stage is survived (no soft-lock after a soft fail)', () => {
    const bell = INTERACTABLES.find((i) => i.id === 'well_bell')!
    expect(bell.setFlag).toBeUndefined()
    expect(bell.fx?.some((fx) => fx.kind === 'decoy')).toBe(true)
    const flags: Flags = { n_windows: true }
    expect(resolveInteraction(bell, flags, []).ok).toBe(true)
    expect(resolveInteraction(bell, flags, []).ok).toBe(true)
    expect(resolveInteraction(bell, { ...flags, n_survive: true }, []).ok).toBe(false)
  })

  it('P6 (Stage 6): playable to the end card, both by letting the phone ring out and by answering it', () => {
    for (const answered of [false, true]) {
      let flags: Flags = {}
      for (let i = 0; i < 6; i++) for (const p of COMPOSITES[`task${i + 1}_done`]) flags = applyFlag(flags, p).flags
      expect(activeTaskIndex(flags)).toBe(6)
      const use = (id: string) => {
        const r = resolveInteraction(INTERACTABLES.find((x) => x.id === id)!, flags, ['matches'])
        expect(r.ok, id).toBe(true)
        if (r.setFlag) flags = applyFlag(flags, r.setFlag).flags
      }
      flags = applyFlag(flags, 'n_read').flags // closing the torn page
      if (answered) use('h_phone')
      flags = applyFlag(flags, 'n_phone').flags // the timer, or the answer's delayed setFlag
      use('house_exit')
      use('n_win_a')
      use('n_win_c')
      expect(flags.n_windows).toBe(true)
      use('well_bell')
      flags = applyFlag(flags, 'n_survive').flags // she reaches the well
      expect(flags.task7_done, String(answered)).toBe(true)
      expect(activeTaskIndex(flags)).toBe(7) // Stage 7 (task8) is next
    }
  })
})
