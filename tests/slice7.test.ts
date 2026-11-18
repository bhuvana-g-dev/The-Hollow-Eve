import { describe, expect, it } from 'vitest'
import fc from 'fast-check'
import { INTERACTABLES, INTERACT_POS, WORLD } from '../src/core/content'
import { isAvailable } from '../src/core/flags'
import { ECHO, GALLERY_JARS, JAR_PASS, echoCount, jarLit } from '../src/core/gallery'
import { candidatesFor, pickTarget } from '../src/core/targeting'

/** Slice 7: the deferred Stage 8 details (story.md B12 8.2, 8.3). */

const def = (id: string) => INTERACTABLES.find((i) => i.id === id)!

describe('the Gallery jars die one by one as the hero passes (B12 8.3)', () => {
  it('all eight are lit before the hero enters, and they stand along the corridor in order', () => {
    expect(GALLERY_JARS).toHaveLength(8)
    for (let i = 1; i < GALLERY_JARS.length; i++) expect(GALLERY_JARS[i]).toBeLessThan(GALLERY_JARS[i - 1])
    for (const z of GALLERY_JARS) {
      expect(jarLit(z, Infinity)).toBe(true)
      expect(z).toBeLessThan(-1) // inside the corridor (z -1 .. -33)
      expect(z).toBeGreaterThan(-33)
    }
  })

  it('a jar goes out once the hero is 1 m past it, and the ones ahead stay lit', () => {
    fc.assert(
      fc.property(fc.double({ min: -34, max: 0, noNaN: true }), (furthest) => {
        for (const z of GALLERY_JARS) expect(jarLit(z, furthest)).toBe(furthest > z - JAR_PASS)
      }),
    )
  })

  it('there is no retreat: walking back never relights a jar (the farthest point only moves north)', () => {
    fc.assert(
      fc.property(fc.array(fc.double({ min: -33, max: -1, noNaN: true }), { minLength: 1, maxLength: 60 }), (path) => {
        let furthest = Infinity
        let out = 0
        for (const z of path) {
          furthest = Math.min(furthest, z)
          const now = GALLERY_JARS.filter((j) => !jarLit(j, furthest)).length
          expect(now).toBeGreaterThanOrEqual(out)
          out = now
        }
      }),
    )
  })
})

describe('the tunnel echo (B12 8.3): a cue, not detection', () => {
  it('first one echo, then two, then three, and never more', () => {
    expect([0, 1, 2, 3, 4, 10].map(echoCount)).toEqual([1, 2, 3, 3, 3, 3])
    expect(ECHO.max).toBe(3)
  })

  it('it is only a sound: it is not an interactable and sets no flag', () => {
    expect(INTERACTABLES.some((i) => /echo/.test(i.id))).toBe(false)
  })
})

describe('the second photograph in the memory room (B12 8.2)', () => {
  it('hangs on the memory room wall, inside the room and out of the furniture', () => {
    const p = INTERACT_POS.u_photo
    expect(p.z).toBeGreaterThan(-1)
    expect(p.z).toBeLessThan(9)
    expect(p.x).toBeGreaterThanOrEqual(WORLD.way.bounds.minX)
  })

  it('can be looked at from the room once the cellar is done, and gates nothing', () => {
    const photo = def('u_photo')
    expect(photo.setFlag).toBeUndefined()
    expect(isAvailable(photo, {})).toBe(false)
    expect(isAvailable(photo, { u_cellar: true })).toBe(true)
    const cands = candidatesFor('way')
    // Standing against the west wall beside it, facing west.
    const id = pickTarget(-4.2, INTERACT_POS.u_photo.z, -1, 0, cands, (c) => isAvailable(def(c), { u_cellar: true }))
    expect(id).toBe('u_photo')
  })
})
