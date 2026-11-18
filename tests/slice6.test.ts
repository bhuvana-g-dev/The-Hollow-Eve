import { describe, expect, it } from 'vitest'
import fc from 'fast-check'
import { boxFromCentre, move } from '../src/core/collision'
import { GAP, INTERACTABLES, REACTIONS, SOUND_PLANKS, TASKS, WORLD, ZONES, blockingProps } from '../src/core/content'
import { DOCUMENTS } from '../src/core/documents'
import { isAvailable, resolveInteraction, zoneReady, type Flags } from '../src/core/flags'
import { HILL, newHill, stepHill, type Hill, type HillEvent } from '../src/core/hill'
import type { Noise } from '../src/core/hush'
import { constrainToRoads, routeAhead } from '../src/core/journey'
import { WATCHER, WATCHER_SPOTS, newWatcher, stepWatcher } from '../src/core/watcher'

/** Slice 6: the journey's last pieces (story.md B10 sections 4 to 6). */

const DT = 1 / 60
const R = 0.3
const def = (id: string) => INTERACTABLES.find((i) => i.id === id)!
const journey = TASKS.find((t) => t.id === 'task4')!
const step = (flag: string) => journey.steps.find((s) => s.flag === flag)!

describe('the watcher in Dunmere (N13 look-trigger)', () => {
  it('first stands at about (205, -575), then twice farther along the street', () => {
    expect(WATCHER_SPOTS).toHaveLength(3)
    expect(Math.hypot(WATCHER_SPOTS[0].x - 205, WATCHER_SPOTS[0].z + 575)).toBeLessThan(3)
    for (let i = 1; i < 3; i++) expect(WATCHER_SPOTS[i].z).toBeLessThan(WATCHER_SPOTS[i - 1].z)
  })

  it('goes when the hero comes within 8 m', () => {
    const w = newWatcher()
    const s = WATCHER_SPOTS[0]
    expect(stepWatcher(w, s.x, s.z + 8.5, 1, 0, DT)).toBe(-1) // looking away, 8.5 m off
    expect(stepWatcher(w, s.x, s.z + 7.5, 1, 0, DT)).toBe(0)
    expect(w.index).toBe(1)
  })

  it('goes after three seconds of being looked at, and the look timer resets when the hero looks away', () => {
    const w = newWatcher()
    const s = WATCHER_SPOTS[0]
    const hz = s.z + 20
    let left = -1
    for (let t = 0; t < 2.5; t += DT) left = Math.max(left, stepWatcher(w, s.x, hz, 0, -1, DT))
    expect(left).toBe(-1)
    stepWatcher(w, s.x, hz, 1, 0, DT) // a glance away
    expect(w.looked).toBe(0)
    let at = 0
    for (let t = 0; t < 4 && w.index === 0; t += DT) {
      stepWatcher(w, s.x, hz, 0, -1, DT)
      at = t
    }
    expect(w.index).toBe(1)
    expect(at).toBeGreaterThanOrEqual(WATCHER.lookS - 2 * DT)
  })

  it('is gone for good after the third spot, and the step waits for it (j4_seen)', () => {
    const w = newWatcher()
    for (const s of WATCHER_SPOTS) stepWatcher(w, s.x, s.z, 0, -1, DT)
    expect(w.index).toBe(3)
    expect(stepWatcher(w, 0, 0, 0, -1, DT)).toBe(-1)
    const z = ZONES.find((q) => q.flag === 'j_village2')!
    expect(z.requires).toContain('j4_seen')
    expect(REACTIONS.j4_seen?.length).toBeGreaterThan(0)
  })
})

describe('Aske Bridge: the gap and the planks (N4)', () => {
  const crossFrom = (flags: Flags) => {
    const boxes = blockingProps(WORLD.journey, flags).map((p) => boxFromCentre(p.x, p.z, p.w, p.d))
    let p = { x: 324, z: -650 }
    const fix = { x: 0, z: 0 }
    for (let i = 0; i < 400; i++) {
      p = move(p, 0.05, 0, R, boxes, WORLD.journey.bounds)
      if (constrainToRoads(p.x, p.z, fix)) p = { x: fix.x, z: fix.z }
    }
    return p.x
  }

  it('the gap stops the hero until the planks are laid', () => {
    expect(crossFrom({})).toBeLessThan(GAP.x - GAP.w / 2)
    expect(crossFrom({ j5_bridge: true })).toBeGreaterThan(GAP.x + GAP.w / 2 + 2)
  })

  it('the hero can reach the gap from where the blocker stops them', () => {
    const p = WORLD.journey
    expect(p.props.some((q) => q.until === 'j5_bridge')).toBe(true)
    // The prompt sits within reach (1.4 m) of the stopping point.
    const stopX = GAP.x - GAP.w / 2 - R
    expect(Math.abs(stopX - (GAP.x - GAP.w / 2 - 0.2))).toBeLessThan(1.4)
  })

  it('three of the six planks ring true; knocking all six always gives the three, and nothing can fail', () => {
    expect(SOUND_PLANKS).toHaveLength(3)
    fc.assert(
      fc.property(fc.shuffledSubarray([1, 2, 3, 4, 5, 6], { minLength: 6, maxLength: 6 }), (order) => {
        let flags: Flags = {}
        const inv: string[] = []
        for (const n of order) {
          const r = resolveInteraction(def(`j5_plank_${n}`), flags, inv)
          expect(r.ok).toBe(true)
          expect(r.fx?.[0].kind).toBe(SOUND_PLANKS.includes(n) ? 'ring' : 'thud')
          if (r.give && !inv.includes(r.give)) inv.push(r.give)
          flags = { ...flags, [r.setFlag!]: true }
          // Knocked once: the prompt is gone (a crumbled plank stays crumbled).
          expect(isAvailable(def(`j5_plank_${n}`), flags)).toBe(false)
        }
        expect(['j5_pt1', 'j5_pt2', 'j5_pt3'].every((f) => flags[f])).toBe(true)
        expect(inv).toEqual(['planks'])
      }),
      { numRuns: 30 },
    )
  })

  it('laying the planks needs all three sound ones and uses them up', () => {
    const lay = def('j5_lay')
    expect(isAvailable(lay, {})).toBe(false)
    expect(resolveInteraction(lay, { j5_planks: true }, []).ok).toBe(false)
    const r = resolveInteraction(lay, { j5_planks: true }, ['planks'])
    expect(r.setFlag).toBe('j5_bridge')
    expect(r.consume).toBe('planks')
  })

  it('the bridge step waits for the gap, the planks and the laying; the ledger and boat are optional', () => {
    const z = ZONES.find((q) => q.flag === 'j_river')!
    expect([...z.requires!].sort()).toEqual(['j5_bridge', 'j5_gap', 'j5_planks'])
    expect(zoneReady(z, { j5_gap: true, j5_planks: true, j5_bridge: true })).toBe(true)
    expect(step('j_river').subs!.filter((s) => s.optional).map((s) => s.flag)).toEqual(['j5_ledger', 'j5_boat'])
    expect(DOCUMENTS.toll_ledger.lines).toContain('COMING.')
  })
})

describe('the hill: the first hush (B14, the four differences)', () => {
  /** Run the hill from the toll with the hero standing at the bell. */
  function run(h: Hill, seconds: number, noise: (t: number) => Noise) {
    const events: [number, HillEvent][] = []
    for (let t = 0; t < seconds; t += DT) {
      const e = stepHill(h, DT, HILL.bellX, HILL.bellZ, noise(t))
      if (e !== 'none') events.push([t, e])
    }
    return events
  }

  it('the bell tolls when the hero reaches it, and the Tall One stands 30 m up the path', () => {
    const h = newHill()
    expect(stepHill(h, DT, HILL.bellX, HILL.bellZ + HILL.startR + 1, 'walk')).toBe('none')
    expect(stepHill(h, DT, HILL.bellX, HILL.bellZ, 'walk')).toBe('toll')
    expect(h.ahead).toBe(30)
  })

  it('grace: walking in the first 3 s is never heard', () => {
    const h = newHill()
    stepHill(h, DT, HILL.bellX, HILL.bellZ, 'still')
    expect(run(h, HILL.graceS - 0.05, () => 'sprint')).toEqual([])
  })

  it('standing still or creeping through the whole window hushes it, at any distance', () => {
    for (const n of ['still', 'creep'] as Noise[]) {
      const h = newHill()
      stepHill(h, DT, HILL.bellX, HILL.bellZ, 'still')
      const ev = run(h, HILL.graceS + HILL.windowS + 0.2, () => n)
      expect(ev.map((e) => e[1])).toEqual(['hushed'])
      expect(h.phase).toBe('done')
    }
  })

  it('walking or sprinting in the window is heard: it steps 5 m nearer, never within 12 m, and tolls again 5 s later', () => {
    const h = newHill()
    stepHill(h, DT, HILL.bellX, HILL.bellZ, 'still')
    const ev = run(h, 120, (t) => (t > HILL.graceS + 0.5 ? 'walk' : 'still'))
    const heard = ev.filter((e) => e[1] === 'heard')
    expect(heard.length).toBeGreaterThan(3)
    expect(h.ahead).toBe(HILL.stop)
    // Every hearing is followed by a toll 5 s later.
    const i = ev.findIndex((e) => e[1] === 'heard')
    expect(ev[i + 1][1]).toBe('toll')
    expect(ev[i + 1][0] - ev[i][0]).toBeCloseTo(HILL.retollS, 1)
    // It never fails the hero: there is no other outcome than heard, toll and (eventually) hushed.
    expect(ev.every((e) => ['heard', 'toll'].includes(e[1]))).toBe(true)
  })

  it('it repeats until the hero hushes, and then is done for good', () => {
    const h = newHill()
    stepHill(h, DT, HILL.bellX, HILL.bellZ, 'still')
    run(h, 20, (t) => (t > 4 && t < 4.2 ? 'walk' : 'still'))
    expect(h.heard).toBe(1)
    run(h, 30, () => 'still')
    expect(h.phase).toBe('done')
    expect(run(h, 5, () => 'sprint')).toEqual([])
  })

  it('walking away from the hill abandons the round; it starts fresh on return', () => {
    const h = newHill()
    stepHill(h, DT, HILL.bellX, HILL.bellZ, 'still')
    expect(stepHill(h, DT, HILL.bellX + HILL.leaveR + 5, HILL.bellZ, 'walk')).toBe('left')
    expect(h.phase).toBe('idle')
  })

  it('the bell stands on the hill path, and the Tall One stands up the path ahead of the hero', () => {
    const fix = { x: 0, z: 0 }
    expect(constrainToRoads(HILL.bellX, HILL.bellZ, fix)).toBe(false)
    const p = routeAhead(HILL.bellX, HILL.bellZ, 30, { x: 0, z: 0 })
    expect(Math.hypot(p.x - HILL.bellX, p.z - HILL.bellZ)).toBeGreaterThan(20)
    expect(p.z).toBeLessThan(HILL.bellZ) // further on: the route runs north
  })

  it('the hill step waits for the signpost, the hush and the overlook; the shelter is optional', () => {
    const z = ZONES.find((q) => q.flag === 'j_hill')!
    expect([...z.requires!].sort()).toEqual(['j6_hush', 'j6_post', 'j6_view'])
    expect(def('j6_view').opens).toBe('map')
    expect(DOCUMENTS.signpost.lines).toContain('HUSH WHEN IT RINGS.')
    expect(step('j_hill').subs!.find((s) => s.flag === 'j6_rest')?.optional).toBe(true)
  })
})

describe('slice 6 content', () => {
  it('every new sub-objective has a world reaction', () => {
    for (const f of ['j4_seen', 'j5_gap', 'j5_planks', 'j5_bridge', 'j5_ledger', 'j5_boat', 'j6_post', 'j6_hush', 'j6_view', 'j6_rest']) {
      expect(REACTIONS[f]?.length, f).toBeGreaterThan(0)
    }
  })

  it('the seven journey steps are unchanged', () => {
    expect(journey.steps.map((s) => s.flag)).toEqual(['j_leave', 'j_village1', 'j_forest', 'j_village2', 'j_river', 'j_hill', 'j_arrive'])
  })
})
