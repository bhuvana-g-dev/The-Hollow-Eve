import { describe, expect, it } from 'vitest'
import fc from 'fast-check'
import { boxFromCentre, move } from '../src/core/collision'
import {
  BELLS, COMPOSITES, INTERACTABLES, REACTIONS, SAFE_POINTS, TASKS, WORLD, ZONES, blockingProps, checkTune, type Fx,
} from '../src/core/content'
import { DOCUMENTS } from '../src/core/documents'
import { activeTaskIndex, applyFlag, resolveInteraction, type Flags } from '../src/core/flags'
import { GALLERY, newGallery, stepGallery } from '../src/core/gallery'
import { BURST_RADIUS, heardRadius, newHush, tickClock, tickQuiet, type Noise } from '../src/core/hush'

/** Slice 4 (story.md B16 build order item 4): Stage 8, the Keeper's Way. */

const DT = 1 / 60
const R = 0.3 // the hero's radius (Player.tsx)
const def = (id: string) => INTERACTABLES.find((i) => i.id === id)!
const way = WORLD.way

/** Walk the corridor from its start to its end at `speed`, making `noise`, at lane offset `x`. */
function corridor(noise: Noise, hooded: boolean, x: number, speed: number) {
  const fs = newGallery()
  const h = newHush()
  const out = { strike: 0 as 0 | 1 | 2, inside: false }
  let strikes = 0
  let fails = 0
  let minDist = Infinity
  for (let z = -1.5; z > -32; z -= speed * DT) {
    tickClock(h, DT)
    stepGallery(fs, h, x, z, heardRadius(noise, hooded, GALLERY.scale), false, BURST_RADIUS * GALLERY.scale, DT, out)
    tickQuiet(h, DT, out.inside)
    if (out.strike === 1) strikes++
    if (out.strike === 2) fails++
    for (const f of fs) minDist = Math.min(minDist, Math.hypot(f.x - x, f.z - z))
  }
  return { strikes, fails, minDist }
}

describe('the Gallery of the Quiet Ones (B14 at scale x0.4)', () => {
  it('the stopping distance is larger than the still radius', () => {
    expect(GALLERY.stop).toBeGreaterThan(heardRadius('still', false, GALLERY.scale))
  })

  it('the kerbs keep the hero on the lane, so every figure is at least 1.5 m away', () => {
    const kerbs = way.props.filter((p) => p.id.startsWith('g_kerb')).map((p) => boxFromCentre(p.x, p.z, p.w, p.d))
    const p = move({ x: 0, z: -15 }, 3, 0, R, kerbs, way.bounds)
    expect(p.x).toBeLessThanOrEqual(GALLERY.laneHalf - R + 1e-6)
    expect(GALLERY.nicheX - (GALLERY.laneHalf - R)).toBeGreaterThanOrEqual(1.5)
  })

  it('creeping (C) or walking with the lamp hooded (Q) is never heard, anywhere on the lane', () => {
    fc.assert(
      fc.property(fc.double({ min: -0.3, max: 0.3, noNaN: true }), (x) => {
        expect(corridor('creep', false, x, 0.8).strikes).toBe(0)
        expect(corridor('walk', true, x, 2.0).strikes).toBe(0)
      }),
      { numRuns: 20 },
    )
  })

  it('walking with the lamp open is heard; sprinting ends in a soft fail', () => {
    const walk = corridor('walk', false, 0, 2.0)
    expect(walk.strikes + walk.fails).toBeGreaterThan(0)
    expect(corridor('sprint', false, 0, 3.6).fails).toBeGreaterThan(0)
  })

  it('a figure that hears steps at most 0.6 m, and never ends closer than 1.2 m to the heard spot', () => {
    const fs = newGallery()
    const h = newHush()
    const out = { strike: 0 as 0 | 1 | 2, inside: false }
    for (let t = 0; t < 1; t += DT) {
      tickClock(h, DT)
      stepGallery(fs, h, 0.3, -6, 5, false, 0, DT, out)
    }
    const f = fs[0]
    expect(Math.hypot(f.x - f.homeX, f.z - f.homeZ)).toBeLessThanOrEqual(GALLERY.step + 1e-9)
    expect(Math.hypot(f.x - 0.3, f.z + 6)).toBeGreaterThanOrEqual(GALLERY.stop - 1e-9)
  })

  it('the soft fail returns the hero to the start of the corridor, inside the lane', () => {
    const p = SAFE_POINTS.gallery
    expect(p.scene).toBe('way')
    expect(Math.abs(p.x)).toBeLessThanOrEqual(GALLERY.laneHalf - R)
  })
})

describe('doors that open by flag (N4)', () => {
  const walkThrough = (flags: Flags, fromZ: number, toZ: number) => {
    const boxes = blockingProps(way, flags).map((p) => boxFromCentre(p.x, p.z, p.w, p.d))
    let p = { x: 0, z: fromZ }
    const step = (toZ - fromZ) / 200
    for (let i = 0; i < 200; i++) p = move(p, 0, step, R, boxes, way.bounds)
    return p.z
  }

  it('each room is closed until its objective is done, then open', () => {
    // [opening flag, start z, target z, the door's z]
    const doors: [string, number, number, number][] = [
      ['u_cellar', 10, 8, 9],
      ['u_memory', 0.5, -2, -0.75],
      ['u_bells', -38, -41, -40],
      ['u_door', -50, -53, -52],
    ]
    for (const [flag, from, to, doorZ] of doors) {
      // Closed: the hero stays on the near side of the door.
      expect(walkThrough({}, from, to), `${flag} closed`).toBeGreaterThan(doorZ)
      expect(walkThrough({ [flag]: true }, from, to), `${flag} open`).toBeLessThan(to + 0.1)
    }
  })

  it('the Keeper\u2019s Way has no way back up (B12: the stone seals)', () => {
    expect(INTERACTABLES.some((i) => i.scene === 'way' && i.fx?.some((f) => f.kind === 'enterScene'))).toBe(false)
  })
})

describe('the bells (B12 8.4)', () => {
  it('only the true tune, E E G E D C, opens the sluice', () => {
    expect(checkTune(['E', 'E', 'G', 'E', 'D', 'C'])).toBe(true)
    expect(checkTune(['E', 'E', 'G', 'E', 'D', 'B'])).toBe(false) // the false version ends on the 7th (B14)
    fc.assert(
      fc.property(fc.array(fc.constantFrom(...BELLS.notes), { minLength: 0, maxLength: 7 }), (seq) => {
        const right = seq.join('') === 'EEGEDC'
        expect(checkTune(seq)).toBe(right)
      }),
    )
  })

  it('every note of the tune is one of the six bells, and the tune ends home on C', () => {
    for (const n of BELLS.answer) expect(BELLS.notes).toContain(n)
    expect(BELLS.answer[BELLS.answer.length - 1]).toBe('C')
  })
})

describe('Stage 8 content and progression', () => {
  it('the memory-room telephone is the harsher case: "Answer" sends the hero back to the stair', () => {
    const phone = def('u_phone')
    expect(phone.label.startsWith('Answer')).toBe(true)
    expect(phone.setFlag).toBeUndefined()
    expect(phone.fx?.some((f) => f.kind === 'softFail' && f.at === 'stair')).toBe(true)
    expect(SAFE_POINTS.stair).toMatchObject({ scene: 'way', x: way.spawn.x, z: way.spawn.z })
  })

  it('the cellar holds the Daybook with all seven rules, and the shaft wall holds the lid words', () => {
    expect(DOCUMENTS.daybook.lines.filter((l) => /^\d\. /.test(l))).toHaveLength(7)
    expect(DOCUMENTS.lid.lines).toContain('THE CHILD IS NOT TO BE SOUGHT.')
  })

  it('the iron door needs the iron key from the cellar', () => {
    const door = def('u_irondoor')
    const flags: Flags = { u_truth: true }
    expect(resolveInteraction(door, flags, []).ok).toBe(false)
    expect(resolveInteraction(door, flags, ['ckey']).setFlag).toBe('u_door')
  })

  it('every Stage 8 step and clue has a world reaction', () => {
    for (const f of [...TASKS[8].steps.map((s) => s.flag), ...COMPOSITES.u_cellar, ...COMPOSITES.u_truth]) {
      expect(REACTIONS[f]?.length, f).toBeGreaterThan(0)
    }
  })

  it('P6 (Stage 8): from the foot of the stair to the end card', () => {
    let flags: Flags = {}
    const inv: string[] = []
    for (let i = 0; i < 8; i++) for (const p of COMPOSITES[`task${i + 1}_done`]) flags = applyFlag(flags, p).flags
    expect(activeTaskIndex(flags)).toBe(8)
    const use = (id: string) => {
      const r = resolveInteraction(def(id), flags, inv)
      expect(r.ok, id).toBe(true)
      if (r.give) inv.push(r.give)
      if (r.setFlag) flags = applyFlag(flags, r.setFlag).flags
    }
    const zone = (flag: string) => {
      expect(ZONES.some((z) => z.scene === 'way' && z.flag === flag), flag).toBe(true)
      flags = applyFlag(flags, flag).flags
    }
    zone('u_descend')
    use('u_daybook'); use('u_ckey'); use('u_jars')
    expect(flags.u_cellar).toBe(true)
    use('u_wardrobe')
    zone('u_gallery')
    expect(resolveInteraction(def('u_sluice'), flags, inv).opens).toBe('bells')
    flags = applyFlag(flags, 'u_bells').flags // tryBells sets it on the true tune
    zone('u_count')
    use('u_lid'); use('u_shoe')
    expect(flags.u_truth).toBe(true)
    use('u_irondoor')
    expect(flags.task9_done).toBe(true)
    expect(activeTaskIndex(flags)).toBe(9) // Stage 9 follows since slice 5
  })

  it('the last door leads on into the well chamber (Stage 9), with no end card', () => {
    expect(REACTIONS.task9_done.some((fx) => fx.kind === 'end')).toBe(false)
    const enter = REACTIONS.task9_done.find((fx): fx is Extract<Fx, { kind: 'enterScene' }> => fx.kind === 'enterScene')!
    expect(enter.scene).toBe('hollow')
  })
})
