import { describe, expect, it } from 'vitest'
import {
  LEAVE_WALK, OUTSIDE_Z, ROOM_DOOR, STOOP, STREET_LEN, newPose, roomLeave, roomLeaveS, streetWalk,
} from '../src/core/departure'
import { SPAWN } from '../src/core/journey'
import { WORLD } from '../src/core/content'

const at = (t: number, fx = 0, fz = 0) => ({ ...roomLeave(t, fx, fz, newPose()) })

describe('leaving home: she opens the bedroom door and walks out ("Follow the route")', () => {
  it('starts where she stands, with the door shut', () => {
    const p = at(0, 1.2, -0.5)
    expect(p.x).toBeCloseTo(1.2)
    expect(p.z).toBeCloseTo(-0.5)
    expect(p.door).toBe(0)
    expect(p.walking).toBe(true)
  })

  it('reaches the stoop, opens the door while standing still, then walks through', () => {
    const total = roomLeaveS(0, 0)
    let sawDoorOpening = false
    let last = at(0)
    for (let t = 0; t <= total + 0.5; t += 1 / 30) {
      const p = at(t)
      if (p.door > 0.05 && p.door < 0.95) {
        sawDoorOpening = true
        expect(p.walking).toBe(false) // she stands to open it
        expect(p.x).toBeCloseTo(STOOP.x)
        expect(p.z).toBeCloseTo(STOOP.z)
      }
      expect(p.door).toBeGreaterThanOrEqual(last.door) // never closes again
      if (p.z > STOOP.z + 1e-6) expect(p.door).toBe(1) // she only steps out through an open door
      last = p
    }
    expect(sawDoorOpening).toBe(true)
    expect(last.done).toBe(true)
    expect(last.z).toBeCloseTo(OUTSIDE_Z)
  })

  it('never goes faster than her walk, and fades only once she is through the door', () => {
    const total = roomLeaveS(-2.5, -2)
    let prev = at(0, -2.5, -2)
    for (let t = 1 / 60; t <= total; t += 1 / 60) {
      const p = at(t, -2.5, -2)
      expect(Math.hypot(p.x - prev.x, p.z - prev.z)).toBeLessThanOrEqual((LEAVE_WALK / 60) * 1.01)
      if (p.fade) expect(p.z).toBeGreaterThan(ROOM_DOOR.z)
      prev = p
    }
  })

  it('the door is in the room wall and the stoop is inside the room', () => {
    const b = WORLD.room.bounds
    expect(STOOP.z).toBeLessThan(b.maxZ)
    expect(ROOM_DOOR.z).toBeGreaterThan(b.maxZ - 0.2)
    expect(ROOM_DOOR.x).toBeGreaterThan(b.minX)
    expect(ROOM_DOOR.x).toBeLessThan(b.maxX)
  })

  it('on the street she waits on the step, then walks north up the road and stops', () => {
    const s = (t: number) => ({ ...streetWalk(t, newPose()) })
    expect(s(0)).toMatchObject({ x: SPAWN.x, z: SPAWN.z, walking: false, done: false })
    const mid = s(0.6 + 1.5)
    expect(mid.z).toBeLessThan(SPAWN.z)
    expect(mid.walking).toBe(true)
    const end = s(30)
    expect(end.done).toBe(true)
    expect(end.z).toBeCloseTo(SPAWN.z - STREET_LEN)
    expect(end.heading).toBe(0) // north, along the road
  })
})
