import { describe, expect, it } from 'vitest'
import fc from 'fast-check'
import { INTERACTABLES, REACTIONS, SOUND_PLANKS, type Fx } from '../src/core/content'
import { newHill, stepHill, stepsBehind, HILL } from '../src/core/hill'
import type { Noise } from '../src/core/hush'
import { BRIDGE, RIVER_HALF_WIDTH } from '../src/core/journey'
import { BOATS, RIVER_LENGTH, boatS, riverAt, riverS } from '../src/core/river'
import { WATCHER_PRINTS, WATCHER_SPOTS } from '../src/core/watcher'

/** Slice 8: deferred journey details (story.md B10 sections 4 to 6). */

const def = (id: string) => INTERACTABLES.find((i) => i.id === id)!

describe('the hill: steps one beat late (B10 Section 6)', () => {
  it('follow the hero only while the bell is listening, and stop when the hero stands still', () => {
    const h = newHill()
    expect(stepsBehind(h, 'walk')).toBe(false) // before the toll
    stepHill(h, 1 / 60, HILL.bellX, HILL.bellZ, 'still')
    for (const n of ['creep', 'walk', 'sprint'] as Noise[]) expect(stepsBehind(h, n)).toBe(true)
    expect(stepsBehind(h, 'still')).toBe(false)
    for (let t = 0; t < HILL.graceS + HILL.windowS + 0.5; t += 1 / 60) stepHill(h, 1 / 60, HILL.bellX, HILL.bellZ, 'still')
    expect(h.phase).toBe('done')
    expect(stepsBehind(h, 'walk')).toBe(false) // hushed: the steps stop for good
  })
})

describe('Dunmere: the wet prints and the curtain (B10 Section 4)', () => {
  it('each spot leaves a trail of prints leading on toward where it stands next', () => {
    for (let i = 0; i < WATCHER_SPOTS.length; i++) {
      const trail = WATCHER_PRINTS.filter((p) => p.spot === i)
      expect(trail.length).toBeGreaterThan(3)
      const s = WATCHER_SPOTS[i]
      const next = WATCHER_SPOTS[i + 1] ?? { x: s.x, z: s.z - 10 }
      const d0 = Math.hypot(next.x - s.x, next.z - s.z)
      // Every print is nearer the next spot than the one it left.
      for (const p of trail) expect(Math.hypot(next.x - p.x, next.z - p.z)).toBeLessThan(d0)
    }
  })

  it('the note and the photograph keep their reactions', () => {
    expect(REACTIONS.j4_note?.length).toBeGreaterThan(0)
    expect(REACTIONS.j4_photo?.length).toBeGreaterThan(0)
  })
})

describe('Aske Bridge: the knock under the water and the boats (B10 Section 5)', () => {
  it('every plank knock is answered, once, from under the water, after the knock', () => {
    for (let n = 1; n <= 6; n++) {
      const fx = def(`j5_plank_${n}`).fx!
      expect(fx[0].kind).toBe(SOUND_PLANKS.includes(n) ? 'ring' : 'thud')
      const answers = fx.filter((f): f is Extract<Fx, { kind: 'after' }> => f.kind === 'after')
      expect(answers).toHaveLength(1)
      expect(answers[0].afterMs).toBeGreaterThan(0)
      expect(answers[0].fx.map((f) => f.kind)).toEqual(['underKnock'])
    }
  })

  it('the boats drift upstream on the river, under the bridge, and loop', () => {
    expect(BOATS.names).toEqual(['D. PELL', 'S. VARLEY', 'I. HALLAM'])
    const at = { x: 0, z: 0 }
    fc.assert(
      fc.property(fc.integer({ min: 0, max: 2 }), fc.double({ min: 0, max: 600, noNaN: true }), (i, t) => {
        const s = boatS(i, t)
        expect(s).toBeGreaterThanOrEqual(0)
        expect(s).toBeLessThanOrEqual(RIVER_LENGTH)
        expect(s).toBeLessThanOrEqual(BOATS.bridgeS + BOATS.from + 1e-9)
        expect(s).toBeGreaterThan(BOATS.bridgeS - BOATS.to - 1e-9)
        riverAt(s, at)
        // The boat is on the river: its own position maps back to the same place along it.
        expect(Math.abs(riverS(at.x, at.z) - s)).toBeLessThan(0.5)
      }),
    )
    // Over a short time, a boat moves toward the start of the river (upstream).
    expect(boatS(0, 10)).toBeLessThan(boatS(0, 0))
    // The bridge is on the river's line.
    const b = riverAt(BOATS.bridgeS, { x: 0, z: 0 })
    expect(Math.hypot(b.x - (BRIDGE.x0 + BRIDGE.x1) / 2, b.z - BRIDGE.z)).toBeLessThan(RIVER_HALF_WIDTH)
  })

  it('the bridge names the boats, and finishing the crossing puts their lights out', () => {
    expect(REACTIONS.j5_bridge.some((f) => f.kind === 'say' && f.text.includes('I. HALLAM'))).toBe(true)
    expect(REACTIONS.j_river.some((f) => f.kind === 'lightOut' && f.id === 'river_boats')).toBe(true)
  })
})
