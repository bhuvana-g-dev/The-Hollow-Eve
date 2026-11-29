import { describe, expect, it } from 'vitest'
import fc from 'fast-check'
import { boxFromCentre, circleOverlapsBox, type Box } from '../src/core/collision'
import { COMPOSITES, INTERACTABLES, REACTIONS, TASKS, WORLD, ZONES, blockingProps } from '../src/core/content'
import { activeTaskIndex, applyFlag, findInteractable, isAvailable, resolveInteraction, type Flags } from '../src/core/flags'
import { SHADOW, shadowGone, shadowSpot } from '../src/core/shadow'
import { candidatesFor, pickTarget } from '../src/core/targeting'

/** Task 2.1: Stage 5, the Keeper's House, checked by rules instead of by eye. */

const R = 0.3 // the hero's radius (Player.tsx)
const house = WORLD.house
const solids: Box[] = blockingProps(house, {}).map((p) => boxFromCentre(p.x, p.z, p.w, p.d))
const SEARCHES = ['house_cabinet', 'house_table', 'house_hearth']
const def = (id: string) => INTERACTABLES.find((i) => i.id === id)!

/** The flags the hero arrives with: stages 1 to 4 done, standing inside the door. */
function arrival(): Flags {
  let f: Flags = {}
  for (const t of TASKS.slice(0, 5)) for (const s of t.steps) f = applyFlag(f, s.flag).flags
  return applyFlag(f, 'entered_house').flags
}

describe('Stage 5: the searches and the torn page', () => {
  it('the three searches can be done in any order, and the lamp-out reaction is set off once, by the last', () => {
    fc.assert(
      fc.property(fc.shuffledSubarray(SEARCHES, { minLength: 3, maxLength: 3 }), (order) => {
        let flags = arrival()
        const fired: string[] = []
        for (const [i, id] of order.entries()) {
          const r = resolveInteraction(def(id), flags, [])
          expect(r.ok).toBe(true)
          const res = applyFlag(flags, r.setFlag!)
          flags = res.flags
          fired.push(...res.added)
          // The page is not offered before the third search.
          expect(isAvailable(def('clue_pick'), flags)).toBe(i === 2)
        }
        expect(fired.filter((f) => f === 'searched_house')).toEqual(['searched_house'])
        expect(fired[fired.length - 1]).toBe('searched_house')
      }),
    )
  })

  it('a search cannot be repeated, and the page cannot be taken twice', () => {
    let flags = arrival()
    for (const id of SEARCHES) flags = applyFlag(flags, def(id).setFlag!).flags
    for (const id of SEARCHES) expect(resolveInteraction(def(id), flags, []).ok).toBe(false)
    const take = resolveInteraction(def('clue_pick'), flags, [])
    expect(take.ok).toBe(true)
    expect(take.give).toBe('clue')
    expect(take.doc).toBe('torn_page')
    flags = applyFlag(flags, 'found_clue').flags
    expect(resolveInteraction(def('clue_pick'), flags, []).ok).toBe(false)
  })

  it('taking the page completes the task, and the next task (the night) takes over', () => {
    let flags = arrival()
    for (const id of SEARCHES) flags = applyFlag(flags, def(id).setFlag!).flags
    expect(flags.task6_done).toBeUndefined()
    const res = applyFlag(flags, 'found_clue')
    expect(res.added).toContain('task6_done')
    expect(REACTIONS.task6_done?.length).toBeGreaterThan(0)
    expect(TASKS[activeTaskIndex(res.flags)].id).toBe('task7')
    // Putting the page down starts the night: the phone becomes answerable only then.
    expect(isAvailable(def('h_phone'), res.flags)).toBe(false)
    const read = applyFlag(res.flags, 'n_read')
    expect(isAvailable(def('h_phone'), read.flags)).toBe(true)
    expect(REACTIONS.n_read?.some((fx) => fx.kind === 'phone')).toBe(true)
    // The way out opens when the telephone has rung out.
    expect(isAvailable(def('house_exit'), read.flags)).toBe(false)
    expect(isAvailable(def('house_exit'), applyFlag(read.flags, 'n_phone').flags)).toBe(true)
  })

  it('every search, the searched_house step and task completion each have a world reaction', () => {
    expect(COMPOSITES.searched_house).toEqual(['h_cabinet', 'h_table', 'h_hearth'])
    expect(REACTIONS.searched_house?.some((fx) => fx.kind === 'lightOut' && fx.id === 'house_lamp')).toBe(true)
    expect(REACTIONS.searched_house?.some((fx) => fx.kind === 'shadow')).toBe(true)
    expect(REACTIONS.task6_done?.length).toBeGreaterThan(0)
  })
})

describe('Stage 5: the room', () => {
  const walkable = (x: number, z: number) =>
    x >= house.bounds.minX + R &&
    x <= house.bounds.maxX - R &&
    z >= house.bounds.minZ + R &&
    z <= house.bounds.maxZ - R &&
    !solids.some((b) => circleOverlapsBox(x, z, R, b))

  it('the arrival spot is walkable and triggers "Enter the house"', () => {
    expect(walkable(house.spawn.x, house.spawn.z)).toBe(true)
    const z = ZONES.find((zn) => zn.flag === 'entered_house')!
    expect(z.scene).toBe('house')
    expect(Math.hypot(house.spawn.x - z.x, house.spawn.z - z.z)).toBeLessThan(z.r)
  })

  it('every interactable in the house can be targeted from some walkable spot, facing it', () => {
    const cands = candidatesFor('house')
    const ids = INTERACTABLES.filter((i) => i.scene === 'house').map((i) => i.id)
    expect(ids).toEqual(expect.arrayContaining([...SEARCHES, 'clue_pick', 'h_phone', 'house_exit']))
    for (const id of ids) {
      const c = cands.find((k) => k.id === id)!
      expect(c, id).toBeDefined()
      let reachable = false
      for (let x = house.bounds.minX; x <= house.bounds.maxX && !reachable; x += 0.1) {
        for (let z = house.bounds.minZ; z <= house.bounds.maxZ && !reachable; z += 0.1) {
          if (!walkable(x, z)) continue
          const dx = c.x - x
          const dz = c.z - z
          const d = Math.hypot(dx, dz) || 1
          if (pickTarget(x, z, dx / d, dz / d, cands.filter((k) => k.id === id), () => true) === id) reachable = true
        }
      }
      expect(reachable, `${id} is out of reach`).toBe(true)
    }
  })

  it('no two search targets compete: from the middle of each one the right prompt wins', () => {
    const cands = candidatesFor('house')
    for (const id of SEARCHES) {
      const c = cands.find((k) => k.id === id)!
      // The nearest walkable point in front of the prop, facing it.
      let best: { x: number; z: number } | null = null
      let bd = Infinity
      for (let x = house.bounds.minX; x <= house.bounds.maxX; x += 0.1) {
        for (let z = house.bounds.minZ; z <= house.bounds.maxZ; z += 0.1) {
          if (!walkable(x, z)) continue
          const d = Math.hypot(x - c.x, z - c.z)
          if (d < bd) {
            bd = d
            best = { x, z }
          }
        }
      }
      const dx = c.x - best!.x
      const dz = c.z - best!.z
      const d = Math.hypot(dx, dz) || 1
      expect(pickTarget(best!.x, best!.z, dx / d, dz / d, cands, (cid) => !!findInteractable(cid) && isAvailable(findInteractable(cid)!, arrival()))).toBe(id)
    }
  })
})

describe('the Shadow figure (Stage 5 and the journey)', () => {
  it('uses the story numbers: 9 m behind, 6 s, 30 degrees', () => {
    expect(SHADOW.distance).toBe(9)
    expect(SHADOW.lifetimeMs).toBe(6000)
    expect(SHADOW.coneDeg).toBe(30)
  })

  it('is exactly 9 m behind the camera outdoors', () => {
    const out = { x: 0, z: 0 }
    shadowSpot(10, -4, 0, -1, null, [], out)
    expect(out.x).toBeCloseTo(10)
    expect(out.z).toBeCloseTo(5)
  })

  it('vanishes after 6 s, or when looked at inside 30 degrees (not before the grace time)', () => {
    // The camera at the origin looks along -z; the figure stands behind, then to the side, then ahead.
    expect(shadowGone(100, 0, 0, 0, -1, 0, 9)).toBe(false) // behind
    expect(shadowGone(5900, 0, 0, 0, -1, 0, 9)).toBe(false)
    expect(shadowGone(6001, 0, 0, 0, -1, 0, 9)).toBe(true) // time is up
    expect(shadowGone(1000, 0, 0, 0, -1, 0, -9)).toBe(true) // dead ahead
    expect(shadowGone(100, 0, 0, 0, -1, 0, -9)).toBe(false) // inside the grace time
    const at = (deg: number) => [9 * Math.sin((deg * Math.PI) / 180), -9 * Math.cos((deg * Math.PI) / 180)]
    expect(shadowGone(1000, 0, 0, 0, -1, at(29)[0], at(29)[1])).toBe(true)
    expect(shadowGone(1000, 0, 0, 0, -1, at(31)[0], at(31)[1])).toBe(false)
  })

  it('in the house it stays inside the walls and outside the furniture, whichever way she faces', () => {
    const room = house.bounds
    fc.assert(
      fc.property(
        fc.double({ min: room.minX + 0.15, max: room.maxX - 0.15, noNaN: true }),
        fc.double({ min: room.minZ + 0.15, max: room.maxZ - 0.15, noNaN: true }),
        fc.double({ min: 0, max: Math.PI * 2, noNaN: true }),
        (cx, cz, yaw) => {
          const out = { x: 0, z: 0 }
          shadowSpot(cx, cz, -Math.sin(yaw), -Math.cos(yaw), room, solids, out)
          expect(out.x).toBeGreaterThanOrEqual(room.minX + SHADOW.wallMargin - 1e-6)
          expect(out.x).toBeLessThanOrEqual(room.maxX - SHADOW.wallMargin + 1e-6)
          expect(out.z).toBeGreaterThanOrEqual(room.minZ + SHADOW.wallMargin - 1e-6)
          expect(out.z).toBeLessThanOrEqual(room.maxZ - SHADOW.wallMargin + 1e-6)
          expect(Math.hypot(out.x - cx, out.z - cz)).toBeLessThanOrEqual(SHADOW.distance + 1e-6)
          for (const b of solids) {
            const inside = out.x > b.minX && out.x < b.maxX && out.z > b.minZ && out.z < b.maxZ
            // Not inside a prop, unless the camera itself was already against it.
            const camInside = cx > b.minX - SHADOW.propMargin && cx < b.maxX + SHADOW.propMargin && cz > b.minZ - SHADOW.propMargin && cz < b.maxZ + SHADOW.propMargin
            if (!camInside) expect(inside).toBe(false)
          }
        },
      ),
    )
  })

  it('in the house it is not put in front of a camera that is against the wall behind it', () => {
    // Camera against the west wall, facing east: the old code clamped the 9 m point (beyond the
    // wall) to x = -3.9, a metre in front of the camera and inside her look cone.
    const out = { x: 0, z: 0 }
    shadowSpot(-4.35, 1.5, 1, 0, house.bounds, solids, out)
    const dist = Math.hypot(out.x + 4.35, out.z - 1.5)
    expect(dist).toBeGreaterThanOrEqual(SHADOW.minDistance)
    // It is not inside the camera's look cone, so it does not vanish the moment it appears.
    expect(shadowGone(1000, -4.35, 1.5, 1, 0, out.x, out.z)).toBe(false)
  })

  it('with room behind, indoors it is straight behind the camera, as far as the room allows', () => {
    // Camera in the middle of the room facing north (-z): straight behind is south.
    const out = { x: 0, z: 0 }
    shadowSpot(2.2, 0.3, 0, -1, house.bounds, [], out)
    expect(out.x).toBeCloseTo(2.2)
    expect(out.z).toBeCloseTo(house.bounds.maxZ - SHADOW.wallMargin)
  })
})
