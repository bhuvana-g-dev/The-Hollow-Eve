import { describe, expect, it } from 'vitest'
import fc from 'fast-check'
import {
  COMPOSITES,
  INTERACTABLES,
  INTERACT_POS,
  ITEMS,
  REACTIONS,
  TASKS,
  UI_FLAGS,
  WORLD,
  ZONES,
  requiredSubs,
} from '../src/core/content'
import { DOCUMENTS } from '../src/core/documents'
import { activeTaskIndex, applyFlag, missingSubText, resolveInteraction, zoneReady, type Flags } from '../src/core/flags'
import { roadClearance } from '../src/core/journey'
import { candidatesFor } from '../src/core/targeting'

/** Journey slice 1 (story.md B16 build order item 1): documents, journey interactables, sub-objectives. */

const journeyTask = TASKS.find((t) => t.id === 'task4')!
const allSubs = journeyTask.steps.flatMap((s) => s.subs ?? [])
const produced = new Set<string>([
  ...INTERACTABLES.flatMap((i) => (i.setFlag ? [i.setFlag] : [])),
  ...Object.keys(COMPOSITES),
  ...UI_FLAGS,
])

describe('documents (N1)', () => {
  it('every document referenced by an interactable or item exists and has text', () => {
    const refs = [
      ...INTERACTABLES.flatMap((i) => (i.doc ? [i.doc] : [])),
      ...Object.values(ITEMS).flatMap((i) => (i.doc ? [i.doc] : [])),
    ]
    expect(refs.length).toBeGreaterThan(0)
    for (const id of refs) {
      const d = DOCUMENTS[id]
      expect(d, id).toBeDefined()
      expect(d.title).toBeTruthy()
      expect(d.lines.some((l) => l.trim().length > 0), id).toBe(true)
    }
  })

  it('document ids match their keys', () => {
    for (const [k, d] of Object.entries(DOCUMENTS)) expect(d.id).toBe(k)
  })

  it('reading a document through an interaction returns the document', () => {
    const board = INTERACTABLES.find((i) => i.id === 'j2_board')!
    const r = resolveInteraction(board, {}, [])
    expect(r.ok).toBe(true)
    expect(r.doc).toBe('board')
    expect(r.setFlag).toBe('j2_board')
  })
})

describe('journey interactables (N2)', () => {
  const journey = INTERACTABLES.filter((i) => i.scene === 'journey')

  it('every journey interactable has a position, inside the world', () => {
    const ids = candidatesFor('journey').map((c) => c.id)
    const b = WORLD.journey.bounds
    for (const def of journey) {
      expect(ids, def.id).toContain(def.id)
      const p = INTERACT_POS[def.id]
      expect(p.x).toBeGreaterThan(b.minX)
      expect(p.x).toBeLessThan(b.maxX)
      expect(p.z).toBeGreaterThan(b.minZ)
      expect(p.z).toBeLessThan(b.maxZ)
    }
  })

  it('every journey interactable is within reach of a walkable road', () => {
    // The hero walks only on roads; targeting reaches 1.4 m from the hero's centre.
    for (const def of journey) {
      const p = INTERACT_POS[def.id]
      expect(roadClearance(p.x, p.z), def.id).toBeLessThan(1.0)
    }
  })

  it('the gate lamp needs the matches, and does not use them up', () => {
    const lamp = INTERACTABLES.find((i) => i.id === 'j7_lamp')!
    const flags: Flags = { j7_gate: true }
    expect(resolveInteraction(lamp, flags, []).ok).toBe(false)
    expect(resolveInteraction(lamp, flags, []).text).toBeTruthy()
    const r = resolveInteraction(lamp, flags, ['matches'])
    expect(r.ok).toBe(true)
    expect(r.consume).toBeUndefined()
  })

  it('the hollow can only be searched after the knock, the photograph after the note', () => {
    const hollow = INTERACTABLES.find((i) => i.id === 'j3_hollow')!
    const photo = INTERACTABLES.find((i) => i.id === 'j4_photo')!
    expect(resolveInteraction(hollow, {}, []).ok).toBe(false)
    expect(resolveInteraction(hollow, { j3_knock: true }, []).ok).toBe(true)
    expect(resolveInteraction(photo, {}, []).ok).toBe(false)
    expect(resolveInteraction(photo, { j4_note: true }, []).give).toBe('photo')
  })
})

describe('sub-objectives and zone requirements (N3)', () => {
  it('the seven journey steps and their flags are unchanged', () => {
    expect(journeyTask.steps.map((s) => s.flag)).toEqual([
      'j_leave', 'j_village1', 'j_forest', 'j_village2', 'j_river', 'j_hill', 'j_arrive',
    ])
    expect(COMPOSITES.task4_done).toEqual(journeyTask.steps.map((s) => s.flag))
  })

  it('every sub-objective flag can be produced and is unique', () => {
    const seen = new Set<string>()
    for (const s of allSubs) {
      expect(produced.has(s.flag), s.flag).toBe(true)
      expect(seen.has(s.flag), s.flag).toBe(false)
      seen.add(s.flag)
    }
  })

  it('every mandatory sub-objective has a world reaction', () => {
    for (const s of allSubs.filter((x) => !x.optional)) expect(REACTIONS[s.flag]?.length, s.flag).toBeGreaterThan(0)
  })

  it("a step's zone requires exactly its mandatory sub-objectives", () => {
    for (const step of journeyTask.steps) {
      const zone = ZONES.find((z) => z.flag === step.flag)!
      const want = (step.subs ?? []).filter((x) => !x.optional).map((x) => x.flag)
      expect(zone.requires ?? [], step.flag).toEqual(want)
      expect(requiredSubs(step.flag)).toEqual(want)
    }
  })

  it('every gated journey step can be completed: each required flag is produced by something', () => {
    // Slice 1 left the bridge and the hill ungated until their mechanics existed; slice 6 gated them.
    const produced = new Set([...INTERACTABLES.flatMap((i) => (i.setFlag ? [i.setFlag] : [])), ...Object.keys(COMPOSITES), ...UI_FLAGS])
    for (const z of ZONES.filter((q) => q.scene === 'journey' && q.requires)) {
      for (const f of z.requires!) expect(produced.has(f), `${z.flag} needs ${f}`).toBe(true)
    }
    for (const f of ['j_river', 'j_hill']) expect(ZONES.find((z) => z.flag === f)!.requires?.length).toBe(3)
  })

  it('a zone never fires early: only when every required flag is set, in any order', () => {
    for (const zone of ZONES.filter((z) => z.requires)) {
      fc.assert(
        fc.property(fc.shuffledSubarray(zone.requires!, { minLength: 0 }), (subset) => {
          let flags: Flags = {}
          for (const f of subset) flags = applyFlag(flags, f).flags
          expect(zoneReady(zone, flags)).toBe(subset.length === zone.requires!.length)
        }),
      )
    }
  })

  it('a zone does not fire twice', () => {
    const zone = ZONES.find((z) => z.flag === 'j_leave')!
    let flags: Flags = {}
    for (const f of zone.requires!) flags = applyFlag(flags, f).flags
    expect(zoneReady(zone, flags)).toBe(true)
    flags = applyFlag(flags, 'j_leave').flags
    expect(zoneReady(zone, flags)).toBe(false)
  })

  it('the missing-objective caption names the first unfinished mandatory sub-objective', () => {
    expect(missingSubText('j_leave', {})).toBe('Shut the garden gate')
    expect(missingSubText('j_leave', { j1_door: true })).toBe('Look at the small footprints')
    expect(missingSubText('j_leave', { j1_door: true, j1_prints: true, j1_map: true })).toBeNull()
    // Since slice 6 the bridge has sub-objectives too.
    expect(missingSubText('j_river', {})).toBe('Examine the gap in the bridge')
  })

  it('P6 (journey): the journey can be completed by playing its sub-objectives, then its zones', () => {
    let flags: Flags = {}
    const inventory: string[] = ['letter', 'map']
    for (const f of ['task1_done', 'task2_done', 'task3_done']) for (const p of COMPOSITES[f]) flags = applyFlag(flags, p).flags
    const run = (id: string) => {
      const def = INTERACTABLES.find((i) => i.id === id)!
      const r = resolveInteraction(def, flags, inventory)
      expect(r.ok, id).toBe(true)
      if (r.give && !inventory.includes(r.give)) inventory.push(r.give)
      if (r.consume) inventory.splice(inventory.indexOf(r.consume), 1)
      if (r.setFlag) flags = applyFlag(flags, r.setFlag).flags
    }
    const zone = (flag: string) => {
      const z = ZONES.find((q) => q.flag === flag)!
      expect(zoneReady(z, flags), flag).toBe(true)
      flags = applyFlag(flags, flag).flags
    }
    run('j1_door'); run('j1_prints'); flags = applyFlag(flags, 'j1_map').flags; zone('j_leave')
    run('j2_board'); run('j2_matches'); zone('j_village1')
    run('j3_lamp'); zone('j3_trail'); run('j3_tree'); zone('j_forest')
    // Sections 4 to 6 gained their sub-objectives in slice 6 (the watcher, the planks, the hill's bell).
    run('j4_window'); flags = applyFlag(flags, 'j4_seen').flags; zone('j_village2')
    run('j5_gap'); for (let n = 1; n <= 6; n++) run(`j5_plank_${n}`); run('j5_lay'); zone('j_river')
    run('j6_post'); flags = applyFlag(flags, 'j6_hush').flags; run('j6_view'); zone('j_hill')
    run('j7_gate'); run('j7_lamp'); zone('j_arrive')
    expect(flags.task4_done).toBe(true)
    expect(activeTaskIndex(flags)).toBe(4)
  })

  it('task6_done still has a world reaction (its end card moved to task7_done in slice 2, owner-approved)', () => {
    expect(REACTIONS.task6_done.length).toBeGreaterThan(0)
  })
})
