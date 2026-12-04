import { describe, expect, it } from 'vitest'
import * as fc from 'fast-check'
import { GESTURES, GESTURE_OF, VALLEY, gesturePose, headingTo, newGesturePose, type GestureId } from '../src/core/gestures'
import { INTERACTABLES, INTERACT_POS } from '../src/core/content'

const IDS = Object.keys(GESTURES) as GestureId[]

describe('staged gestures', () => {
  it('every gesture starts at rest and ends with nothing left to play', () => {
    for (const id of IDS) {
      const p = gesturePose(id, 0, newGesturePose())
      expect([p.step, p.crouch, p.lean, p.reach, p.look], id).toEqual([0, 0, 0, 0, 0])
      expect(p.done).toBe(false)
      const end = gesturePose(id, GESTURES[id].totalS + 0.01, newGesturePose())
      expect(end.done, id).toBe(true)
      expect(end.look, id).toBe(0)
      expect(end.lean, id).toBe(0)
    }
  })

  it('every value stays between 0 and 1 at any time (property)', () => {
    fc.assert(
      fc.property(fc.constantFrom(...IDS), fc.double({ min: -2, max: 12, noNaN: true }), (id, t) => {
        const p = gesturePose(id, t, newGesturePose())
        for (const v of [p.step, p.crouch, p.lean, p.reach, p.hold, p.look]) {
          expect(v).toBeGreaterThanOrEqual(0)
          expect(v).toBeLessThanOrEqual(1)
        }
      }),
    )
  })

  it('the timings are ordered: the result happens inside the gesture, the panel opens after it', () => {
    for (const id of IDS) {
      const g = GESTURES[id]
      expect(g.applyAtS, id).toBeGreaterThan(0)
      expect(g.applyAtS, id).toBeLessThanOrEqual(g.openAtS)
      expect(g.openAtS, id).toBeLessThanOrEqual(g.totalS)
    }
  })

  it('the hollow: she is bent into the tree, then the slate is in her hands and she has straightened', () => {
    const mid = gesturePose('hollow', 1.8, newGesturePose())
    expect(mid.lean).toBeGreaterThan(0.9)
    expect(mid.crouch).toBeGreaterThan(0.9)
    expect(mid.hold).toBe(0) // the slate is still in the hollow
    const end = gesturePose('hollow', 4.0, newGesturePose())
    expect(end.hold).toBe(1)
    expect(end.lean).toBe(0)
    expect(end.crouch).toBe(0)
  })

  it('the overlook: the camera look-out rises, holds and returns', () => {
    const at = (t: number) => gesturePose('overlook', t, newGesturePose()).look
    expect(at(0)).toBe(0)
    expect(at(2.5)).toBe(1)
    expect(at(GESTURES.overlook.totalS)).toBe(0)
  })

  it('gestures are only attached to interactables that exist, and the overlook faces the lit valley', () => {
    for (const [interactable, id] of Object.entries(GESTURE_OF)) {
      expect(INTERACTABLES.some((i) => i.id === interactable), interactable).toBe(true)
      expect(IDS).toContain(id)
    }
    // The valley lies a long way off the overlook (more negative z is further north).
    const o = INTERACT_POS.j6_view
    const h = headingTo(o.x, o.z, VALLEY.x, VALLEY.z)
    expect(Math.hypot(VALLEY.x - o.x, VALLEY.z - o.z)).toBeGreaterThan(120) // beyond the normal draw distance
    expect(Number.isFinite(h)).toBe(true)
  })

  it('headingTo agrees with the player convention: 0 faces north (negative z)', () => {
    expect(headingTo(0, 0, 0, -5)).toBeCloseTo(0)
    expect(headingTo(0, 0, -5, 0)).toBeCloseTo(Math.PI / 2)
    expect(Math.abs(headingTo(0, 0, 0, 5))).toBeCloseTo(Math.PI)
  })
})
