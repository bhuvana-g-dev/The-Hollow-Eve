import { describe, expect, it } from 'vitest'
import * as fc from 'fast-check'
import {
  BATS_CAPTION, BAT_COUNT, FIRST_AFTER_S, GLIMPSE_GAP_S, SWARM_GAP_S, SWARM_S, batAt, batsAllowed, gapIn, glimpseAllowed,
  glimpseFlagsOk, hash01, newBatPose, newSwarm, planSwarm, type AtmosphereContext,
} from '../src/core/atmosphere'
import { CUE_SOUNDS } from '../src/core/content'
import { isWorthKeeping } from '../src/core/captions'

const ok: AtmosphereContext = { scene: 'journey', playing: true, paused: false, reduceMotion: false, busy: false, sinceStartS: FIRST_AFTER_S + 1 }

/** A repeatable 0..1 sequence for a property run. */
function seq(seed: number) {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

describe('the bat swarm', () => {
  it('every bat flies finite, bounded values and flaps between -1 and 1 (property)', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 0, max: BAT_COUNT - 1 }),
        fc.double({ min: 0, max: SWARM_S, noNaN: true }),
        fc.integer({ min: 1, max: 1e6 }),
        fc.double({ min: -3, max: 3, noNaN: true }),
        (i, t, seed, yaw) => {
          const s = planSwarm(100, -200, yaw, seq(seed), newSwarm())
          const p = batAt(i, t, s, newBatPose())
          for (const v of [p.x, p.y, p.z, p.heading, p.flap]) expect(Number.isFinite(v)).toBe(true)
          expect(Math.abs(p.flap)).toBeLessThanOrEqual(1)
          if (p.active) {
            expect(p.y).toBeGreaterThan(1.5)
            expect(p.y).toBeLessThan(14)
          }
        },
      ),
    )
  })

  it('no bat is flying before the swarm starts or after it has crossed', () => {
    const s = planSwarm(0, 0, 0.4, seq(5), newSwarm())
    for (let i = 0; i < BAT_COUNT; i++) {
      expect(batAt(i, -0.5, s, newBatPose()).active).toBe(false)
      expect(batAt(i, SWARM_S + 0.5, s, newBatPose()).active).toBe(false)
    }
  })

  it('the whole swarm is in the air at some moment, and it crosses in front of her (property)', () => {
    fc.assert(
      fc.property(fc.integer({ min: 1, max: 1e6 }), fc.double({ min: -3, max: 3, noNaN: true }), (seed, yaw) => {
        const cam = { x: 40, z: -90 }
        const s = planSwarm(cam.x, cam.z, yaw, seq(seed), newSwarm())
        // unit direction vectors
        expect(Math.hypot(s.dirX, s.dirZ)).toBeCloseTo(1, 5)
        expect(Math.hypot(s.sideX, s.sideZ)).toBeCloseTo(1, 5)
        // The path's midpoint passes 16 to 28 m ahead of the camera, along the way she faces.
        const mx = s.x + s.dirX * 46
        const mz = s.z + s.dirZ * 46
        const ahead = (mx - cam.x) * -Math.sin(yaw) + (mz - cam.z) * -Math.cos(yaw)
        expect(ahead).toBeGreaterThan(15.9)
        expect(ahead).toBeLessThan(28.1)
        // At some moment every bat is flying.
        let all = false
        for (let t = 0; t <= SWARM_S && !all; t += 0.1) {
          all = Array.from({ length: BAT_COUNT }, (_, i) => batAt(i, t, s, newBatPose()).active).every(Boolean)
        }
        expect(all).toBe(true)
      }),
    )
  })

  it('a bat flies the same way every time (the same seed gives the same flight)', () => {
    const s = planSwarm(0, 0, 0, seq(9), newSwarm())
    expect(batAt(3, 2.5, s, newBatPose())).toEqual(batAt(3, 2.5, s, newBatPose()))
    expect(hash01(4, 2, 77)).toBe(hash01(4, 2, 77))
    expect(hash01(4, 2, 77)).not.toBe(hash01(5, 2, 77))
  })
})

describe('when the dread may happen', () => {
  it('gaps are long and stay in their range (property)', () => {
    fc.assert(
      fc.property(fc.double({ min: 0, max: 1, noNaN: true }), (r) => {
        const a = gapIn(SWARM_GAP_S, () => r)
        const b = gapIn(GLIMPSE_GAP_S, () => r)
        expect(a).toBeGreaterThanOrEqual(SWARM_GAP_S.min)
        expect(a).toBeLessThanOrEqual(SWARM_GAP_S.max)
        expect(b).toBeGreaterThanOrEqual(GLIMPSE_GAP_S.min)
        expect(b).toBeLessThanOrEqual(GLIMPSE_GAP_S.max)
      }),
    )
    expect(SWARM_GAP_S.min).toBeGreaterThan(SWARM_S) // never two swarms at once
  })

  it('bats fly only on the road, in play, with reduce-motion off, in no panel or staged moment, after a quiet start', () => {
    expect(batsAllowed(ok)).toBe(true)
    expect(batsAllowed({ ...ok, scene: 'village' })).toBe(false)
    expect(batsAllowed({ ...ok, playing: false })).toBe(false)
    expect(batsAllowed({ ...ok, paused: true })).toBe(false)
    expect(batsAllowed({ ...ok, reduceMotion: true })).toBe(false)
    expect(batsAllowed({ ...ok, busy: true })).toBe(false)
    expect(batsAllowed({ ...ok, sinceStartS: FIRST_AFTER_S - 1 })).toBe(false)
  })

  it('the Tall One is glimpsed only after Wynne\'s note and until the gate is passed', () => {
    expect(glimpseFlagsOk({})).toBe(false)
    expect(glimpseFlagsOk({ j4_note: true })).toBe(true)
    expect(glimpseFlagsOk({ j4_note: true, j7_through: true })).toBe(false)
    expect(glimpseAllowed(ok, { j4_note: true })).toBe(true)
    expect(glimpseAllowed({ ...ok, reduceMotion: true }, { j4_note: true })).toBe(false)
    expect(glimpseAllowed({ ...ok, busy: true }, { j4_note: true })).toBe(false)
    expect(glimpseAllowed(ok, {})).toBe(false)
  })

  it('the swarm has a generated sound, and a short caption that the diary keeps as a sound heard', () => {
    expect(CUE_SOUNDS).toContain('bats')
    expect(BATS_CAPTION.length).toBeGreaterThan(0)
    expect(BATS_CAPTION.length).toBeLessThan(60)
    expect(isWorthKeeping(BATS_CAPTION)).toBe(true)
  })
})
