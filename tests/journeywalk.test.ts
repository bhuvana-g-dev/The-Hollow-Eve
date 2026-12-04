import { describe, expect, it } from 'vitest'
import { boxFromCentre, circleOverlapsBox, move, type Box } from '../src/core/collision'
import { GAP, INTERACTABLES, WORLD, blockingProps } from '../src/core/content'
import {
  BOUNDS,
  FOG_BASE,
  FULL_MAP_VIEW,
  HOUSES,
  LAMPS,
  LEG_GATES,
  PLACES,
  RIVER_PTS,
  ROADS,
  SPAWN,
  STEP_ZONES,
  constrainToRoads,
  distanceToGoal,
  fogFarAt,
  newWeather,
  onMarkedRoute,
  roadClearance,
  weatherAt,
  type Pt,
} from '../src/core/journey'
import { PARCHMENT_RECT } from '../src/hud/parchment'
import { newNextLeg, nextLeg } from '../src/core/nextleg'
import { candidatesFor, pickTarget } from '../src/core/targeting'

/**
 * Task 2.2 (journey walk), rule level. These walk the real movement code (`move` against the
 * blocking props, then `constrainToRoads`, as Player.tsx does every frame) along every road,
 * so a prop, a junction or a dead end that traps the hero shows up here without a browser.
 */

const R = 0.3
const STEP = 0.18 // about one frame of running (3.6 m/s at the 0.05 s step cap)
const fix = { x: 0, z: 0 }

const boxesFor = (flags: Record<string, true>): Box[] => blockingProps(WORLD.journey, flags).map((p) => boxFromCentre(p.x, p.z, p.w, p.d))

/** One frame of walking toward (tx, tz). Mutates and returns `p`. */
function stepToward(p: Pt, tx: number, tz: number, boxes: readonly Box[]): Pt {
  const d = Math.hypot(tx - p.x, tz - p.z)
  const k = Math.min(1, STEP / (d || 1))
  const q = move(p, (tx - p.x) * k, (tz - p.z) * k, R, boxes, WORLD.journey.bounds)
  p.x = q.x
  p.z = q.z
  if (constrainToRoads(p.x, p.z, fix)) {
    p.x = fix.x
    p.z = fix.z
  }
  return p
}

/** Walk the points in order. Returns how many were reached, within `tol` metres, and the final position. */
function walkPath(start: Pt, path: readonly Pt[], boxes: readonly Box[], tol = 1.2, onStep?: (p: Pt) => void) {
  const p = { x: start.x, z: start.z }
  let reached = 0
  for (const t of path) {
    let n = 0
    // a leg is about 4 m; allow plenty of frames for sliding round a corner
    while (Math.hypot(t.x - p.x, t.z - p.z) > tol && n++ < 400) {
      stepToward(p, t.x, t.z, boxes)
      onStep?.(p)
    }
    if (Math.hypot(t.x - p.x, t.z - p.z) > tol) break
    reached++
  }
  return { reached, p }
}

/** The centre line moved sideways by `off` metres (positive is to the left of the travel direction). */
function lane(pts: readonly Pt[], off: number): Pt[] {
  return pts.map((p, i) => {
    const a = pts[Math.max(0, i - 1)]
    const b = pts[Math.min(pts.length - 1, i + 1)]
    const len = Math.hypot(b.x - a.x, b.z - a.z) || 1
    return { x: p.x - ((b.z - a.z) / len) * off, z: p.z + ((b.x - a.x) / len) * off }
  })
}

// The blockers on the route that hold the hero until a task is done: the planks, and the soft gate at the end of each leg.
const GATES_OPEN: Record<string, true> = Object.fromEntries(LEG_GATES.map((g) => [g.until, true]))
// Planks laid and every leg done: nothing holds her.
const OPEN: Record<string, true> = { j5_bridge: true, ...GATES_OPEN }

describe('walking every road with the real movement code', () => {
  const boxes = boxesFor({ ...OPEN })

  it.each(ROADS.map((r) => [r.id, r] as const))('%s can be walked end to end, and back, in three lanes', (_id, road) => {
    const pts = road.pts
    for (const off of [0, road.halfWidth * 0.6, -road.halfWidth * 0.6]) {
      const path = lane(pts, off)
      const fwd = walkPath(path[0], path.slice(1), boxes)
      expect(fwd.reached, `${road.id} lane ${off.toFixed(1)} forward stopped at ${fwd.p.x.toFixed(1)},${fwd.p.z.toFixed(1)}`).toBe(path.length - 1)
      const back = [...path].reverse()
      const rev = walkPath(back[0], back.slice(1), boxes)
      expect(rev.reached, `${road.id} lane ${off.toFixed(1)} back stopped at ${rev.p.x.toFixed(1)},${rev.p.z.toFixed(1)}`).toBe(back.length - 1)
    }
  })

  it('from the end of every dead end the hero walks back onto the marked route', () => {
    for (const w of ROADS.filter((r) => !r.correct)) {
      const back = [...w.pts].reverse()
      const out = walkPath(back[0], back.slice(1), boxes)
      expect(out.reached, w.id).toBe(back.length - 1)
      // The junction is on a marked road (so she is on the route again).
      expect(onMarkedRoute(out.p.x, out.p.z) || roadClearance(out.p.x, out.p.z) <= 0, w.id).toBe(true)
      // And from there, the rest of the route is still ahead of her.
      expect(distanceToGoal(out.p.x, out.p.z), w.id).toBeLessThan(distanceToGoal(back[0].x, back[0].z))
    }
  })

  it('"m to go" at the end of a dead end counts the walk back to the route, not a shortcut through the forest', () => {
    for (const w of ROADS.filter((r) => !r.correct)) {
      let len = 0
      for (let i = 1; i < w.pts.length; i++) len += Math.hypot(w.pts[i].x - w.pts[i - 1].x, w.pts[i].z - w.pts[i - 1].z)
      const end = w.pts[w.pts.length - 1]
      const junction = distanceToGoal(w.pts[0].x, w.pts[0].z)
      expect(distanceToGoal(end.x, end.z) - junction, w.id).toBeGreaterThan(len - 3)
      expect(distanceToGoal(end.x, end.z) - junction, w.id).toBeLessThan(len + 3)
    }
  })

  it('the whole marked route can be walked from the spawn, through every step zone, to the end', () => {
    const path: Pt[] = []
    for (const r of ROADS.filter((q) => q.correct)) path.push(...r.pts.slice(path.length ? 1 : 0))
    const hit = new Set<string>()
    const out = walkPath({ x: SPAWN.x, z: SPAWN.z }, path, boxes, 1.2, (p) => {
      for (const z of STEP_ZONES) if (Math.hypot(p.x - z.x, p.z - z.z) < z.r) hit.add(z.flag)
    })
    expect(out.reached).toBe(path.length)
    expect([...hit].sort()).toEqual(STEP_ZONES.map((z) => z.flag).sort())
  })

  it('without the planks the hero is held at the gap, with all the road before it open', () => {
    const shut = boxesFor({ ...GATES_OPEN })
    const path: Pt[] = []
    for (const r of ROADS.filter((q) => q.correct)) path.push(...r.pts.slice(path.length ? 1 : 0))
    const out = walkPath({ x: SPAWN.x, z: SPAWN.z }, path, shut)
    expect(out.reached).toBeLessThan(path.length)
    expect(out.p.x).toBeLessThan(GAP.x - GAP.w / 2)
    expect(out.p.x).toBeGreaterThan(GAP.x - GAP.w / 2 - 1.2)
    // Everything west of the bridge, every wrong branch included, is still reachable.
    for (const w of ROADS.filter((r) => !r.correct && Math.max(...r.pts.map((p) => p.x)) < 320)) {
      const r = walkPath(w.pts[0], w.pts.slice(1), shut)
      expect(r.reached, w.id).toBe(w.pts.length - 1)
    }
  })
})

describe('every journey interactable can be targeted from a spot the hero can stand on', () => {
  const cands = candidatesFor('journey')
  // Strictest state first (blockers up), and the state after the gate has shut behind her.
  const states = [boxesFor({}), boxesFor({ ...OPEN, j7_through: true })]

  it.each(cands.map((c) => [c.id, c] as const))('%s', (_id, c) => {
    let found = false
    for (const boxes of states) {
      for (let x = c.x - 1.6; x <= c.x + 1.6 && !found; x += 0.1) {
        for (let z = c.z - 1.6; z <= c.z + 1.6 && !found; z += 0.1) {
          // Where Player.tsx can leave her: on a road (constrainToRoads keeps 0.02 m inside the edge), not in a prop.
          if (roadClearance(x, z) > -0.02) continue
          if (boxes.some((b) => circleOverlapsBox(x, z, R, b))) continue
          const dx = c.x - x
          const dz = c.z - z
          const d = Math.hypot(dx, dz) || 1
          if (pickTarget(x, z, dx / d, dz / d, [c], () => true) === c.id) found = true
        }
      }
    }
    expect(found, `${c.id} at ${c.x.toFixed(1)}, ${c.z.toFixed(1)} has no standing place within reach`).toBe(true)
  })

  it('every journey interactable has a candidate', () => {
    const ids = new Set(cands.map((c) => c.id))
    for (const d of INTERACTABLES.filter((i) => i.scene === 'journey' && !i.panel)) expect(ids.has(d.id), d.id).toBe(true)
  })
})

describe('the map covers the world it draws', () => {
  it('the whole-journey view holds every road, place, house, lamp and the river, with a margin', () => {
    const v = FULL_MAP_VIEW
    const inside = (x: number, z: number, m: number) => x >= v.x + m && x <= v.x + v.w - m && z >= v.z + m && z <= v.z + v.h - m
    for (const r of ROADS) for (const p of r.pts) expect(inside(p.x, p.z, 20), `${r.id} ${p.x},${p.z}`).toBe(true)
    for (const p of PLACES) expect(inside(p.x, p.z, 40), p.id).toBe(true)
    for (const h of HOUSES) expect(inside(h.x, h.z, 10), h.id).toBe(true)
    for (const l of LAMPS) expect(inside(l.x, l.z, 10), l.id).toBe(true)
    for (const p of RIVER_PTS) expect(inside(p.x, p.z, 10)).toBe(true)
  })

  it('the parchment under the map covers the whole view and the world bounds', () => {
    const P = PARCHMENT_RECT
    for (const r of [FULL_MAP_VIEW, { x: BOUNDS.minX, z: BOUNDS.minZ, w: BOUNDS.maxX - BOUNDS.minX, h: BOUNDS.maxZ - BOUNDS.minZ }]) {
      expect(r.x).toBeGreaterThanOrEqual(P.x)
      expect(r.z).toBeGreaterThanOrEqual(P.z)
      expect(r.x + r.w).toBeLessThanOrEqual(P.x + P.w)
      expect(r.z + r.h).toBeLessThanOrEqual(P.z + P.h)
    }
  })

  it('every pin is on the marked route, and the pins run in travel order', () => {
    let last = Infinity
    for (const p of PLACES) {
      expect(roadClearance(p.x, p.z), p.id).toBeLessThanOrEqual(0)
      expect(onMarkedRoute(p.x, p.z), p.id).toBe(true)
      const d = distanceToGoal(p.x, p.z)
      expect(d, p.id).toBeLessThan(last)
      last = d
    }
  })
})

describe('"Next: place - n m" on the full map', () => {
  const leg = newNextLeg()
  const FLAG_OF = (i: number) => PLACES[i].flag!

  it('each step completes at or beyond its place pin, so the way left to the end never grows past it', () => {
    for (const z of STEP_ZONES.filter((q) => PLACES.some((p) => p.flag === q.flag))) {
      const pin = PLACES.find((p) => p.flag === z.flag)!
      // (within a metre: the number is measured from route points four metres apart)
      expect(distanceToGoal(z.x, z.z), z.flag).toBeLessThanOrEqual(distanceToGoal(pin.x, pin.z) + 1)
    }
  })

  it('counts down to the pin, then switches to the way left to the end of the place', () => {
    const forest = PLACES.findIndex((p) => p.id === 'forest')
    const flags: Record<string, true> = { j_leave: true, j_village1: true }
    // A hundred metres before the pin: the number is the distance to the pin.
    const before = nextLeg(75, -318, flags, leg)
    expect(before.index).toBe(forest)
    expect(before.inside).toBe(false)
    expect(before.metres).toBeGreaterThan(50)
    // Past the pin, midway to the zone that completes the step: still a real number, not 0 m.
    const mid = nextLeg(150, -450, flags, leg)
    expect(mid.index).toBe(forest)
    expect(mid.inside).toBe(true)
    expect(mid.metres).toBeGreaterThan(50)
    // At the zone: nothing left.
    const z = STEP_ZONES.find((q) => q.flag === FLAG_OF(forest))!
    expect(nextLeg(z.x, z.z, flags, leg).metres).toBeLessThan(1)
  })

  it('never grows while walking the route, within one place; and moves on when the flag is set', () => {
    const main = ROADS.filter((r) => r.correct)
    for (let i = 1; i < PLACES.length; i++) {
      const flags: Record<string, true> = {}
      for (let j = 1; j < i; j++) flags[FLAG_OF(j)] = true
      let last = Infinity
      // Walk the whole route; only count the stretch where this place is the next one.
      for (const r of main) {
        for (const p of r.pts) {
          const out = nextLeg(p.x, p.z, flags, leg)
          if (out.index !== i) continue
          if (out.inside) last = Infinity // the number is allowed to restart once, at the pin
          expect(out.metres, `${PLACES[i].id} at ${p.x},${p.z}`).toBeLessThanOrEqual(last + 1e-6)
          last = out.metres
        }
      }
      flags[FLAG_OF(i)] = true
      expect(nextLeg(0, 0, flags, leg).index).not.toBe(i)
    }
    const all: Record<string, true> = {}
    for (let j = 1; j < PLACES.length; j++) all[FLAG_OF(j)] = true
    expect(nextLeg(608, -1070, all, leg).index).toBe(-1)
  })
})

describe('rain and fog in each place of the journey', () => {
  const w = newWeather()
  const at = (id: string) => {
    const p = PLACES.find((q) => q.id === id)!
    return weatherAt(p.x, p.z, w)
  }

  it('it rains at home, in the forest and at the river, and not in the villages or on the hill path', () => {
    expect(at('home').rain).toBeGreaterThan(0.3)
    expect(at('forest').rain).toBeGreaterThan(0.95)
    expect(at('river').rain).toBeGreaterThan(0.85)
    expect(at('village1').rain).toBe(0)
    expect(at('village2').rain).toBe(0)
    expect(at('hill').rain).toBe(0)
  })

  it('the forest is the wettest place and it is dry past the line before the gate', () => {
    const rain = PLACES.map((p) => weatherAt(p.x, p.z, w).rain)
    expect(Math.max(...rain)).toBe(at('forest').rain)
    expect(weatherAt(608, -1040, w).rain).toBe(0)
    expect(weatherAt(608, -1070, w).rain).toBe(0)
  })

  it('the fog is thin in the first village and thickest on the hill path, closing in along the forest road', () => {
    expect(at('village1').fogFar).toBeGreaterThan(FOG_BASE - 5)
    expect(at('forest').fogFar).toBeLessThan(at('village1').fogFar)
    expect(at('hill').fogFar).toBeLessThan(at('forest').fogFar)
    const hillFog = Math.min(...ROADS.filter((r) => r.id === 'hill_path').flatMap((r) => r.pts.map((p) => fogFarAt(p.x, p.z))))
    expect(hillFog).toBeLessThanOrEqual(25)
    // Far enough to see the next lamp post on the trail (they stand 70 to 85 m apart) is not the aim; a
    // few metres of road must always be visible, and the camera's near plane (3 m, Journey.tsx) stays clear.
    for (const r of ROADS) for (const p of r.pts) expect(fogFarAt(p.x, p.z), `${r.id} ${p.x},${p.z}`).toBeGreaterThan(12)
  })

  it('rain and fog change gently along every road (no pop when she walks)', () => {
    for (const r of ROADS) {
      for (let i = 1; i < r.pts.length; i++) {
        const a = r.pts[i - 1]
        const b = r.pts[i]
        const d = Math.hypot(b.x - a.x, b.z - a.z)
        const ra = weatherAt(a.x, a.z, w).rain
        const rb = weatherAt(b.x, b.z, w).rain
        const fa = fogFarAt(a.x, a.z)
        const fb = fogFarAt(b.x, b.z)
        const dry = (a.z + 993) * (b.z + 993) <= 0 // the one hard edge, by design (B10 Section 7)
        if (!dry) expect(Math.abs(ra - rb) / d, `${r.id} rain`).toBeLessThan(0.05)
        // the steepest fog edge is the hill's: 35 m of view over a 90 m fade, at most 0.6 m per m (smoothstep)
        expect(Math.abs(fa - fb) / d, `${r.id} fog`).toBeLessThan(0.7)
      }
    }
  })
})
