import { describe, expect, it } from 'vitest'
import { boxFromCentre, move } from '../src/core/collision'
import { INTERACT_POS, TASKS, WORLD, ZONES, blockingProps } from '../src/core/content'
import { missingSubText } from '../src/core/flags'
import { HILL } from '../src/core/hill'
import { LEG_GATES, ROADS, distanceToGoal, nearestRoad, newNearest, routeAhead } from '../src/core/journey'

const R = 0.3 // the hero's radius (Player.tsx)
const journey = WORLD.journey

/** Walk the marked route from (x, z) for `metres`, the way a player holding forward would. */
function walk(x: number, z: number, flags: Record<string, true>, metres: number) {
  const boxes = blockingProps(journey, flags).map((p) => boxFromCentre(p.x, p.z, p.w, p.d))
  let p = { x, z }
  const ahead = { x: 0, z: 0 }
  for (let i = 0; i < metres / 0.2; i++) {
    routeAhead(p.x, p.z, 3, ahead)
    const dx = ahead.x - p.x
    const dz = ahead.z - p.z
    const len = Math.hypot(dx, dz) || 1
    p = move(p, (dx / len) * 0.2, (dz / len) * 0.2, R, boxes, journey.bounds)
  }
  return p
}

describe('leg gates: the hero cannot walk past a leg that is not done', () => {
  it('every gate stands on the marked route', () => {
    for (const g of LEG_GATES) {
      const n = nearestRoad(g.x, g.z, newNearest())
      expect(ROADS[n.road].correct, g.id).toBe(true)
      expect(n.dist, g.id).toBeLessThan(1)
    }
  })

  it('every gate names a step that has mandatory sub-objectives to say', () => {
    for (const g of LEG_GATES) expect(missingSubText(g.step, {}), g.id).not.toBeNull()
  })

  it('a gate is solid until its flag is set', () => {
    for (const g of LEG_GATES) {
      expect(blockingProps(journey, {}).some((p) => p.id === g.id), g.id).toBe(true)
      expect(blockingProps(journey, { [g.until]: true }).some((p) => p.id === g.id), g.id).toBe(false)
    }
  })

  it('a step gate is near enough to its step zone for the "Not yet" caption to show', () => {
    for (const g of LEG_GATES) {
      // The gate of Hollowdene has no step zone beside it (the Player says what is missing there itself).
      if (g.until !== g.step) continue
      const z = ZONES.find((q) => q.scene === 'journey' && q.flag === g.step)!
      // The hero touches the gate's near face; she must still be inside the zone.
      expect(Math.hypot(g.x - z.x, g.z - z.z) - g.size / 2, g.id).toBeLessThan(z.r)
    }
  })

  it('she is held at the gate, and walks on once the flag is set', () => {
    for (const g of LEG_GATES) {
      const before = routeAhead(g.x, g.z, -(g.size / 2 + 6), { x: 0, z: 0 })
      const held = walk(before.x, before.z, {}, 40)
      expect(distanceToGoal(held.x, held.z), `${g.id} held`).toBeGreaterThan(distanceToGoal(g.x, g.z))
      const open = walk(before.x, before.z, { [g.until]: true }, 40)
      expect(distanceToGoal(open.x, open.z), `${g.id} open`).toBeLessThan(distanceToGoal(g.x, g.z) - 3)
    }
  })

  it('everything a leg needs lies before its gate, so no leg can lock the player out', () => {
    // Where each mandatory sub-objective happens: an interactable, a zone, or the hill's bell.
    const where = (flag: string) => {
      if (flag === 'j6_hush') return { x: HILL.bellX, z: HILL.bellZ }
      const i = INTERACT_POS[flag]
      if (i) return { x: i.x, z: i.z }
      const z = ZONES.find((q) => q.scene === 'journey' && q.flag === flag)
      return z ? { x: z.x, z: z.z } : null
    }
    let checked = 0
    for (const g of LEG_GATES) {
      const step = TASKS.flatMap((t) => t.steps).find((s) => s.flag === g.step)!
      for (const sub of (step.subs ?? []).filter((s) => !s.optional)) {
        const at = where(sub.flag)
        if (!at) continue // set by looking or by the map, not at a place
        // The gate of Hollowdene only waits for the board and the lamp (j7_gate, j7_lamp).
        if (g.until === 'j7_lamp' && sub.flag !== 'j7_gate' && sub.flag !== 'j7_lamp') continue
        expect(distanceToGoal(at.x, at.z), `${g.id}: ${sub.flag}`).toBeGreaterThan(distanceToGoal(g.x, g.z))
        checked++
      }
    }
    expect(checked).toBeGreaterThan(8)
  })
})
