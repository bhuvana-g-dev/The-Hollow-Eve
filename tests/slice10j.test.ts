import { describe, expect, it } from 'vitest'
import fc from 'fast-check'
import {
  CUE_SOUNDS, GATE_AT, INTERACTABLES, INTERACT_POS, J10, REACTIONS, UI_FLAGS, WORLD, ZONES, blockingProps, type Fx,
} from '../src/core/content'
import { boxFromCentre, move } from '../src/core/collision'
import { CHIME, SHRINES, dunmereEchoes, facing, nearBridge, riverStill, shrineNear } from '../src/core/cues'
import { FOREST, FOREST_BEND, FOREST_LAMPS, FOREST_LAMP_LEFT, newForest, newForestOut, startForest, stepForest, tapVolume } from '../src/core/forest'
import type { Noise } from '../src/core/hush'
import {
  DRY_LINE, HOUSES, LAMPS, LAMP_GROUPS, ROADS, constrainToRoads, distanceToGoal, newWeather, pastDryLine, rainAt, roadClearance, weatherAt,
} from '../src/core/journey'
import { LAMP_KEYS, lampLevel, lampLit, lampsOf } from '../src/core/lamps'
import { WATCHER_LIGHTS, WATCHER_SPOTS } from '../src/core/watcher'

/** Journey slice 10: the story reactions of the journey and Stages 1 to 5 (story.md B9 to B11). */

const def = (id: string) => INTERACTABLES.find((i) => i.id === id)!
const lamp = (id: string) => LAMPS.find((l) => l.id === id)!

/** Every Fx in a list, including those inside `after`. */
function flat(list: readonly Fx[]): Fx[] {
  return list.flatMap((fx) => (fx.kind === 'after' ? [fx, ...flat(fx.fx)] : [fx]))
}
/** When each Fx runs (ms after the flag), including those inside `after`. */
function timed(list: readonly Fx[], base = 0): { fx: Fx; at: number }[] {
  return list.flatMap((fx) => (fx.kind === 'after' ? timed(fx.fx, base + fx.afterMs) : [{ fx, at: base }]))
}

const MINE = [
  'task1_done', 'j_leave', 'j_village1', 'j_forest', 'j1_door', 'j1_prints', 'j1_map', 'j2_board', 'j2_matches', 'j2_chime',
  'j2_lane', 'j3_lamp', 'j3_trail', 'j3_knock', 'j4_enter', 'j4_hum', 'j4_seen', 'j5_gap', 'j5_planks', 'j5_bridge',
  'j6_view', 'j7_gate', 'j7_lamp', 'j7_through', 'searched_house',
]
const HOUSE_IDS = new Set(HOUSES.map((h) => h.id))
/** Named lights the journey scene knows besides lamps and houses. */
const NAMED = new Set(['river_boats', 'festival', 'j7_lamp', 'house_lamp', ...WATCHER_SPOTS.map((_, i) => `watcher_${i}`)])

describe('C1: journey lamps have ids and groups and can change', () => {
  it('every lamp belongs to a known group, and ids are unique', () => {
    for (const l of LAMPS) expect(LAMP_GROUPS as readonly string[], l.id).toContain(l.group)
    expect(new Set(LAMPS.map((l) => l.id)).size).toBe(LAMPS.length)
    for (const g of LAMP_GROUPS) expect(lampsOf(g).length, g).toBeGreaterThan(0)
  })

  it('a lamp goes out by its id or its group, and out wins over on', () => {
    const l = lamp('village1_street_lamp_186')
    expect(lampLit(l, {}, [], [])).toBe(true)
    expect(lampLit(l, {}, [l.id], [])).toBe(false)
    expect(lampLit(l, {}, ['v1_street'], [])).toBe(false)
    expect(lampLit(l, {}, ['v1_street'], [l.id])).toBe(false)
    expect(lampLit(lamp('village1_street_lamp_160'), {}, ['village1_street_lamp_186'], [])).toBe(true)
  })

  it('the bridge lamps are dark until the planks are laid, then lit (by lightOn and for good by the flag)', () => {
    for (const id of ['bridge_lamp_w', 'bridge_lamp_e']) {
      const l = lamp(id)
      expect(lampLit(l, {}, [], [])).toBe(false)
      expect(lampLit(l, {}, [], ['bridge'])).toBe(true)
      expect(lampLit(l, { j5_bridge: true }, [], [])).toBe(true) // after a reload
    }
    expect(REACTIONS.j5_bridge.some((f) => f.kind === 'lightOn' && f.id === 'bridge')).toBe(true)
  })

  it('a dark lamp that flickers sputters into light; a lit one dips', () => {
    expect(lampLevel(true, false, 0.08)).toBe(1)
    expect(lampLevel(false, false, 0.08)).toBe(0)
    expect(lampLevel(true, true, 0.08)).toBeCloseTo(0.08)
    expect(lampLevel(false, true, 0.08)).toBeGreaterThan(0.5)
    expect(lampLevel(false, true, 1)).toBe(0)
  })

  it('the street lamp no longer stands on top of the gate lamp', () => {
    const g = INTERACT_POS.j7_lamp
    for (const l of lampsOf('final_street')) expect(Math.hypot(l.x - g.x, l.z - g.z), l.id).toBeGreaterThan(5)
  })
})

describe('reactions name real things', () => {
  it('every journey reaction this slice owns exists and is a world reaction', () => {
    for (const f of MINE) expect(REACTIONS[f]?.length, f).toBeGreaterThan(0)
  })

  it('every light a reaction names is a lamp, a lamp group, a journey house or a named light', () => {
    for (const f of MINE) {
      for (const fx of flat(REACTIONS[f])) {
        if (fx.kind === 'lightOn' || (fx.kind === 'flicker' && fx.id)) {
          const id = fx.kind === 'lightOn' ? fx.id : fx.id!
          expect(LAMP_KEYS.has(id) || HOUSE_IDS.has(id) || NAMED.has(id), `${f}: ${id}`).toBe(true)
        }
        if (fx.kind === 'lightOut') expect(LAMP_KEYS.has(fx.id) || HOUSE_IDS.has(fx.id) || NAMED.has(fx.id), `${f}: ${fx.id}`).toBe(true)
        if (fx.kind === 'curtain') expect(HOUSE_IDS.has(fx.id), `${f}: ${fx.id}`).toBe(true)
        if (fx.kind === 'cue') expect(CUE_SOUNDS, `${f}: ${fx.name}`).toContain(fx.name)
        if (fx.kind === 'flare') expect(NAMED.has(fx.id)).toBe(true)
      }
    }
  })

  it('every cue played by any reaction or interactable is a generated sound', () => {
    const all = [...Object.values(REACTIONS), ...INTERACTABLES.map((i) => i.fx ?? [])]
    for (const list of all) for (const fx of flat(list)) if (fx.kind === 'cue') expect(CUE_SOUNDS).toContain(fx.name)
  })

  it('the new zone flags are produced, and the gate zone waits for the gate lamp', () => {
    expect(UI_FLAGS).toContain('j4_enter')
    expect(UI_FLAGS).toContain('j7_through')
    const gate = ZONES.find((z) => z.flag === 'j7_through')!
    expect(gate.requires).toEqual(['j7_lamp'])
    expect(gate.z).toBeLessThan(GATE_AT.z - 5) // well past the gate when it shuts
    const dun = ZONES.find((z) => z.flag === 'j4_enter')!
    expect(dunmereEchoes(dun.x, dun.z, {})).toBeGreaterThan(0) // inside Dunmere's street
  })
})

describe('Section 1: leaving home (B10)', () => {
  it('the door flickers the house lamp (not the lantern), drops the latch and tolls a far bell', () => {
    const fx = flat(REACTIONS.j1_door)
    expect(fx.some((f) => f.kind === 'flicker' && f.id === 'home_lamp')).toBe(true)
    expect(fx.some((f) => f.kind === 'flicker' && !f.id)).toBe(false)
    expect(fx.some((f) => f.kind === 'cue' && f.name === 'latch')).toBe(true)
    expect(fx.some((f) => f.kind === 'bell')).toBe(true)
    expect(fx.some((f) => f.kind === 'lightOut' && f.id === 'home_house')).toBe(true)
  })

  it('the prints caption is B10 word for word; the map draws the route', () => {
    expect(def('j1_prints').text).toBe(
      'Small. Bare. They start at the lamp I lit, go to the door, come back to the lamp, and stop. The rain has not touched them.',
    )
    expect(REACTIONS.j1_map.some((f) => f.kind === 'drawRoute')).toBe(true)
  })

  it('task1_done stops the rain for two seconds; j_leave eases it for two', () => {
    expect(REACTIONS.task1_done.some((f) => f.kind === 'silence' && f.ms === 2000 && !f.to)).toBe(true)
    const ease = REACTIONS.j_leave.find((f) => f.kind === 'silence')
    expect(ease && ease.kind === 'silence' && ease.ms === 2000 && (ease.to ?? 0) > 0).toBe(true)
  })
})

describe('Section 2: Tallow Green (B10)', () => {
  it('the board puts the lamps ahead out one by one, then the curtains close', () => {
    expect(J10.v1LampsAhead.length).toBeGreaterThan(1)
    expect(J10.v1Curtains.length).toBeGreaterThan(0)
    const t = timed(REACTIONS.j2_board)
    const outs = t.filter((e) => e.fx.kind === 'lightOut').map((e) => e.at)
    const curtains = t.filter((e) => e.fx.kind === 'curtain').map((e) => e.at)
    expect(new Set(outs).size).toBe(outs.length) // one by one
    expect(Math.min(...curtains)).toBeGreaterThan(Math.max(...outs)) // then the curtains
    for (const id of J10.v1LampsAhead) expect(lamp(id).z).toBeLessThan(INTERACT_POS.j2_board.z) // ahead: north of the board
  })

  it('leaving the village darkens the rest of its lit windows', () => {
    const lit = HOUSES.filter((h) => h.id.startsWith('v1_') && h.lit).map((h) => h.id).sort()
    expect([...J10.v1Curtains, ...J10.v1Behind].sort()).toEqual(lit)
    expect(REACTIONS.j_village1.filter((f) => f.kind === 'lightOut').map((f) => (f as { id: string }).id).sort()).toEqual([...J10.v1Behind].sort())
  })

  it('the chime stops when the hero looks away', () => {
    expect(REACTIONS.j2_chime.some((f) => f.kind === 'chime')).toBe(true)
    const p = INTERACT_POS.j2_chime
    expect(facing(p.x + 3, p.z, -1, 0, p.x, p.z, CHIME.cos)).toBe(true)
    expect(facing(p.x + 3, p.z, 1, 0, p.x, p.z, CHIME.cos)).toBe(false)
    expect(facing(p.x + 3, p.z, 0, -1, p.x, p.z, CHIME.cos)).toBe(false) // turned 90 degrees away
  })

  it('every short way ends at a shrine just off the road, reachable from its dead end', () => {
    const wrong = ROADS.filter((r) => !r.correct)
    expect(SHRINES.length).toBe(wrong.length)
    for (const s of SHRINES) {
      const r = ROADS.find((q) => q.id === s.road)!
      const end = r.pts[r.pts.length - 1]
      expect(roadClearance(s.x, s.z), s.road).toBeGreaterThan(0)
      expect(Math.hypot(s.x - end.x, s.z - end.z), s.road).toBeLessThan(r.halfWidth + 1)
      expect(shrineNear(end.x, end.z, 7)).toBeGreaterThanOrEqual(0)
    }
    // The Tallow Green one is where the j2_shrine prompt stands.
    const t = SHRINES.find((s) => s.road === 'w_town_west')!
    expect(Math.hypot(t.x - INTERACT_POS.j2_shrine.x, t.z - INTERACT_POS.j2_shrine.z)).toBeLessThan(1)
  })
})

describe('Section 3: The Answering Wood (B10, src/core/forest.ts)', () => {
  const DT = 1 / 60
  const run = (f: ReturnType<typeof newForest>, seconds: number, noise: Noise, left: number) => {
    const out = newForestOut()
    const ev = { silence: [] as number[], resume: [] as number[], steps: [] as number[], lamps: [] as { i: number; t: number }[] }
    for (let k = 0; k < Math.round(seconds / DT); k++) {
      stepForest(f, DT, noise, left, out)
      if (out.silence) ev.silence.push(f.t)
      if (out.resume) ev.resume.push(f.t)
      if (out.step) ev.steps.push(f.t)
      if (out.lamp >= 0) ev.lamps.push({ i: out.lamp, t: f.t })
    }
    return ev
  }

  it('nothing happens before the knock', () => {
    const f = newForest()
    const ev = run(f, 30, 'walk', 0)
    expect(ev.silence.length + ev.resume.length + ev.steps.length + ev.lamps.length).toBe(0)
  })

  it('knock, then eight seconds of silence, then the forest comes back', () => {
    const f = newForest()
    startForest(f)
    const ev = run(f, 20, 'still', 1e9)
    expect(ev.silence).toHaveLength(1)
    expect(ev.silence[0]).toBeCloseTo(FOREST.silenceAtS, 1)
    expect(ev.resume).toHaveLength(1)
    expect(ev.resume[0] - ev.silence[0]).toBeCloseTo(FOREST.silenceS, 1)
    expect(ev.steps).toHaveLength(0) // standing still: no steps
  })

  it('steps one beat behind follow only while the hero moves, then stop for good', () => {
    const f = newForest()
    startForest(f)
    run(f, FOREST.silenceAtS + FOREST.silenceS + 0.1, 'still', 1e9)
    const walking = run(f, 10, 'walk', 1e9)
    expect(walking.steps.length).toBeGreaterThan(5)
    for (let i = 1; i < walking.steps.length; i++) expect(walking.steps[i] - walking.steps[i - 1]).toBeGreaterThanOrEqual(FOREST.everyS - 1e-9)
    expect(run(f, 5, 'still', 1e9).steps).toHaveLength(0) // stops when the hero stops
    run(f, FOREST.stepsS, 'still', 1e9)
    expect(run(f, 10, 'sprint', 1e9).steps).toHaveLength(0) // "for a while", then no more
  })

  it('the trail lamps ahead go one by one as the hero walks toward them', () => {
    expect(FOREST_LAMPS.length).toBeGreaterThan(1)
    const bend = distanceToGoal(FOREST_BEND.x, FOREST_BEND.z)
    for (const left of FOREST_LAMP_LEFT) expect(left).toBeLessThan(bend)
    for (const id of FOREST_LAMPS) expect(lamp(id).group).toBe('forest_trail')
    const f = newForest()
    startForest(f)
    const out = newForestOut()
    const seen: { i: number; t: number }[] = []
    let left = bend
    // walk the road at 2 m/s from the bend
    for (let k = 0; k < 60 * 400; k++) {
      if (f.t > FOREST.silenceAtS + FOREST.silenceS) left -= 2 * DT
      stepForest(f, DT, 'walk', left, out)
      if (out.lamp >= 0) {
        seen.push({ i: out.lamp, t: f.t })
        // it is ahead of the hero (or just reached), never far behind
        expect(left - FOREST_LAMP_LEFT[out.lamp]).toBeLessThan(FOREST.lampAheadM)
      }
    }
    expect(seen.map((s) => s.i)).toEqual(FOREST_LAMPS.map((_, i) => i))
    for (let i = 1; i < seen.length; i++) expect(seen[i].t - seen[i - 1].t).toBeGreaterThanOrEqual(FOREST.lampGapS - 1e-9)
    expect(seen[0].t).toBeGreaterThanOrEqual(FOREST.silenceAtS + FOREST.silenceS - 1e-9) // after the silence
    expect(f.phase).toBe('done')
  })

  it('knocking again changes nothing; it is atmosphere only (no strikes, no failure)', () => {
    const f = newForest()
    startForest(f)
    run(f, 3, 'walk', 1e9)
    const t = f.t
    startForest(f)
    expect(f.t).toBe(t)
    expect(Object.keys(newForestOut()).sort()).toEqual(['lamp', 'resume', 'silence', 'step'])
    expect(REACTIONS.j3_knock.some((fx) => fx.kind === 'softFail' || fx.kind === 'spawnWalker')).toBe(false)
  })

  it("Tam's tapping is heard near the tree before the knock, louder when nearer, never after", () => {
    const tree = INTERACT_POS.j3_tree
    expect(tapVolume(tree.x + 2, tree.z, tree.x, tree.z, false)).toBeGreaterThan(tapVolume(tree.x + 20, tree.z, tree.x, tree.z, false))
    expect(tapVolume(tree.x + FOREST.tapRange + 1, tree.z, tree.x, tree.z, false)).toBe(0)
    expect(tapVolume(tree.x, tree.z, tree.x, tree.z, true)).toBe(0)
  })

  it('the hooded lamp warms the light instead of flickering it; the knock starts the wood', () => {
    expect(REACTIONS.j3_lamp.map((f) => f.kind)).toEqual(['lanternWarm'])
    expect(REACTIONS.j3_knock.map((f) => f.kind)).toEqual(['knock', 'forest'])
  })

  it('the rain falls hardest in the forest', () => {
    const forest = rainAt(INTERACT_POS.j3_lamp.x, INTERACT_POS.j3_lamp.z)
    expect(forest).toBeGreaterThan(0.95)
    expect(rainAt(92, -378)).toBeGreaterThan(0.95)
    expect(forest).toBeGreaterThan(rainAt(330, -650))
    expect(forest).toBeGreaterThan(rainAt(0, -20))
  })
})

describe('Section 4: Dunmere (B10)', () => {
  it('the echoes come one beat late, then two, and stop once the hero has left', () => {
    expect(dunmereEchoes(194, -520, {})).toBe(1)
    expect(dunmereEchoes(206, -590, {})).toBe(2)
    expect(dunmereEchoes(41, -252, {})).toBe(0)
    expect(dunmereEchoes(206, -590, { j_village2: true })).toBe(0)
  })

  it('the watcher flickers the light it stood in, not the lantern', () => {
    expect(REACTIONS.j4_seen).toEqual([{ kind: 'flicker', ms: 500, id: 'watcher_0' }])
    WATCHER_LIGHTS.forEach((l, i) => expect(l[0]).toBe(`watcher_${i}`))
    expect(WATCHER_LIGHTS[1]).toContain('v2_e_596') // the second spot stands in that lit window's light
  })

  it('the hum is the false tune; entering tolls a far bell and one bark is cut off', () => {
    expect(REACTIONS.j4_hum).toEqual([{ kind: 'cue', name: 'falseHum' }])
    const fx = flat(REACTIONS.j4_enter)
    expect(fx.some((f) => f.kind === 'bell')).toBe(true)
    expect(fx.some((f) => f.kind === 'cue' && f.name === 'bark')).toBe(true)
  })
})

describe('Section 5: Aske Bridge (B10)', () => {
  it('a plank creaks at the gap; the bridge lamp flickers at the planks', () => {
    expect(REACTIONS.j5_gap.some((f) => f.kind === 'cue' && f.name === 'creak')).toBe(true)
    expect(REACTIONS.j5_planks).toEqual([{ kind: 'flicker', ms: 900, id: 'bridge' }])
  })

  it('the river is still from laying the planks until the hero steps off the bridge', () => {
    expect(riverStill({})).toBe(false)
    expect(riverStill({ j5_bridge: true })).toBe(true)
    expect(riverStill({ j5_bridge: true, j_river: true })).toBe(false)
    expect(nearBridge(330, -650, 5)).toBe(true)
    expect(nearBridge(250, -640, 30)).toBe(false)
  })
})

describe('Section 6 and 7: the valley and the gate (B10)', () => {
  it('the valley flares, then flickers', () => {
    const t = timed(REACTIONS.j6_view)
    const flare = t.find((e) => e.fx.kind === 'flare')!
    const flick = t.find((e) => e.fx.kind === 'flicker')!
    expect(flick.at).toBeGreaterThan(flare.at)
  })

  it('it rains up to a line a few metres before the gate, and is dry beyond', () => {
    const gate = INTERACT_POS.j7_gate
    expect(DRY_LINE.z).toBeGreaterThan(gate.z) // before the gate (south of it)
    expect(DRY_LINE.z - gate.z).toBeLessThan(8) // a few metres
    const w = newWeather()
    expect(weatherAt(604, DRY_LINE.z + 2, w).rain).toBeGreaterThan(0.2)
    expect(weatherAt(604, DRY_LINE.z - 0.5, w).rain).toBe(0)
    expect(weatherAt(608, -1040, w).rain).toBe(0)
    expect(pastDryLine(330, -1000)).toBe(false) // only the final street
  })

  it('the rain still fades smoothly everywhere else (rainAt has no hard edge)', () => {
    fc.assert(
      fc.property(fc.double({ min: -260, max: 860, noNaN: true }), fc.double({ min: -1240, max: 120, noNaN: true }), (x, z) => {
        expect(Math.abs(rainAt(x + 0.5, z) - rainAt(x, z))).toBeLessThan(0.05)
      }),
    )
  })

  it('the gate closes behind the hero only once the gate lamp is lit and they are through', () => {
    const shut = WORLD.journey.props.find((p) => p.id === 'j7_gate_shut')!
    expect(shut.after).toBe('j7_through')
    const walkBack = (flags: Record<string, true>) => {
      const boxes = blockingProps(WORLD.journey, flags).map((p) => boxFromCentre(p.x, p.z, p.w, p.d))
      let p = { x: GATE_AT.x, z: GATE_AT.z - 6 }
      const fix = { x: 0, z: 0 }
      for (let i = 0; i < 400; i++) {
        p = move(p, 0, 0.05, 0.3, boxes, WORLD.journey.bounds)
        if (constrainToRoads(p.x, p.z, fix)) p = { x: fix.x, z: fix.z }
      }
      return p.z
    }
    expect(walkBack({ j7_lamp: true })).toBeGreaterThan(GATE_AT.z + 2) // open: the hero can go back to the lamp
    expect(walkBack({ j7_lamp: true, j7_through: true })).toBeLessThan(GATE_AT.z) // shut behind them
    expect(blockingProps(WORLD.journey, {}).some((p) => p.id === 'j7_gate_shut')).toBe(false)
  })

  it('lighting the gate lamp tolls the bell and the street lamp dies with the festival', () => {
    const fx = flat(REACTIONS.j7_lamp)
    expect(fx.some((f) => f.kind === 'bell')).toBe(true)
    expect(fx.some((f) => f.kind === 'lightOut' && f.id === 'final_street')).toBe(true)
    expect(flat(REACTIONS.j7_through).some((f) => f.kind === 'cue' && f.name === 'creak')).toBe(true)
  })
})

describe('Stages 4 and 5 (B9, B11)', () => {
  it('the key pickup shows its B11 description', () => {
    expect(def('key_spot').text).toBe("A rusty key on a string. The tag reads: KEEPER'S HOUSE. The string is wet.")
  })

  it('searching the house: the lamp dies, the page scrapes, a single far bell', () => {
    const t = timed(REACTIONS.searched_house)
    const scrape = t.find((e) => e.fx.kind === 'cue' && e.fx.name === 'pageScrape')!
    const bell = t.find((e) => e.fx.kind === 'bell')!
    expect(t.some((e) => e.fx.kind === 'lightOut' && e.fx.id === 'house_lamp' && e.at === 0)).toBe(true)
    expect(scrape.at).toBeGreaterThan(0)
    expect(bell.at).toBeGreaterThan(scrape.at)
  })
})
