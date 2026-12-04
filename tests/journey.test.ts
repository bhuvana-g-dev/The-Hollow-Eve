import { describe, expect, it } from 'vitest'
import fc from 'fast-check'
import { boxFromCentre, circleOverlapsBox, move } from '../src/core/collision'
import { WORLD, ZONES } from '../src/core/content'
import {
  BRIDGE,
  HOUSES,
  PLACES,
  RAIN_ZONES,
  ROADS,
  ROUTE_LENGTH,
  SPAWN,
  STEP_ZONES,
  baseHeight,
  constrainToRoads,
  distanceToGoal,
  fogFarAt,
  generateRailings,
  generateTrees,
  generateUnderbrush,
  groundY,
  LAMPS,
  newNearest,
  nearestRoad,
  onMarkedRoute,
  rainAt,
  roadClearance,
  TREE_MIN_CLEARANCE,
} from '../src/core/journey'

const R = 0.3

describe('road network', () => {
  const main = ROADS.filter((r) => r.correct)
  const wrong = ROADS.filter((r) => !r.correct)

  it('the marked route is one continuous line from the house to the village', () => {
    for (let i = 1; i < main.length; i++) {
      const a = main[i - 1].pts[main[i - 1].pts.length - 1]
      const b = main[i].pts[0]
      expect(Math.hypot(a.x - b.x, a.z - b.z), main[i].id).toBeLessThan(0.01)
    }
    expect(ROUTE_LENGTH).toBeGreaterThan(1000)
  })

  it('every wrong branch starts on the route and ends in a dead end', () => {
    for (const w of wrong) {
      const s = w.pts[0]
      expect(onMarkedRoute(s.x, s.z) || roadClearance(s.x, s.z) <= 0, w.id).toBe(true)
      const e = w.pts[w.pts.length - 1]
      for (const other of ROADS) {
        if (other === w) continue
        for (const p of other.pts) expect(Math.hypot(p.x - e.x, p.z - e.z), `${w.id} end vs ${other.id}`).toBeGreaterThan(20)
      }
    }
  })

  it('the spawn is on the road and every step zone lies on the marked route', () => {
    expect(roadClearance(SPAWN.x, SPAWN.z)).toBeLessThanOrEqual(0)
    for (const z of STEP_ZONES) {
      expect(roadClearance(z.x, z.z), z.flag).toBeLessThanOrEqual(0)
      expect(onMarkedRoute(z.x, z.z), z.flag).toBe(true)
    }
  })

  it('step zones are ordered along the route', () => {
    const d = STEP_ZONES.map((z) => distanceToGoal(z.x, z.z))
    for (let i = 1; i < d.length; i++) expect(d[i]).toBeLessThan(d[i - 1])
  })

  it('journey zones are registered as game zones and the places are named from the outline', () => {
    for (const z of STEP_ZONES) expect(ZONES.some((q) => q.flag === z.flag && q.scene === 'journey')).toBe(true)
    expect(PLACES.map((p) => p.name)).toEqual([
      'Her house',
      'First village',
      'Forest road',
      'Second village',
      'River crossing',
      'Hill path',
      'Final destination',
    ])
  })

  it('P7: a random walk stays on a road, outside every house', () => {
    const w = WORLD.journey
    const boxes = w.props.map((p) => boxFromCentre(p.x, p.z, p.w, p.d))
    const fix = { x: 0, z: 0 }
    fc.assert(
      fc.property(
        fc.array(
          fc.record({
            dx: fc.double({ min: -0.4, max: 0.4, noNaN: true }),
            dz: fc.double({ min: -0.4, max: 0.4, noNaN: true }),
          }),
          { minLength: 1, maxLength: 200 },
        ),
        (steps) => {
          let p = { x: SPAWN.x, z: SPAWN.z }
          for (const s of steps) {
            p = move(p, s.dx, s.dz, R, boxes, w.bounds)
            if (constrainToRoads(p.x, p.z, fix)) p = { x: fix.x, z: fix.z }
            expect(roadClearance(p.x, p.z)).toBeLessThanOrEqual(1e-6)
            for (const b of boxes) expect(circleOverlapsBox(p.x, p.z, R * 0.999, b)).toBe(false)
          }
        },
      ),
    )
  })

  it('a point pushed back lands on the nearest road edge', () => {
    const out = { x: 0, z: 0 }
    expect(constrainToRoads(0, 0, out)).toBe(false)
    expect(constrainToRoads(40, -20, out)).toBe(true)
    expect(roadClearance(out.x, out.z)).toBeLessThanOrEqual(0)
  })

  it('nearestRoad reports the wrong road when standing on a branch', () => {
    const b = ROADS.find((r) => r.id === 'w_forest_west')!
    const mid = b.pts[Math.floor(b.pts.length / 2)]
    const n = nearestRoad(mid.x, mid.z, newNearest())
    expect(ROADS[n.road].correct).toBe(false)
  })
})

describe('houses and trees', () => {
  it('houses are clear of roads and of each other', () => {
    for (const h of HOUSES) expect(roadClearance(h.x, h.z), h.id).toBeGreaterThanOrEqual(3.6)
    for (let i = 0; i < HOUSES.length; i++) {
      for (let j = i + 1; j < HOUSES.length; j++) {
        const a = HOUSES[i]
        const b = HOUSES[j]
        const apart = Math.abs(a.x - b.x) >= (a.w + b.w) / 2 || Math.abs(a.z - b.z) >= (a.d + b.d) / 2
        expect(apart, `${a.id} / ${b.id}`).toBe(true)
      }
    }
  })

  it('house ids are unique', () => {
    expect(new Set(HOUSES.map((h) => h.id)).size).toBe(HOUSES.length)
  })

  it('no tree stands on a road or in a house', () => {
    const trees = generateTrees()
    expect(trees.length).toBeGreaterThan(1000)
    for (const t of trees) {
      expect(roadClearance(t.x, t.z)).toBeGreaterThanOrEqual(TREE_MIN_CLEARANCE - 1e-9)
      for (const h of HOUSES) {
        expect(Math.abs(t.x - h.x) < h.w / 2 && Math.abs(t.z - h.z) < h.d / 2).toBe(false)
      }
    }
  })

  it('bushes line the paths but never stand on one', () => {
    const bushes = generateUnderbrush()
    expect(bushes.length).toBeGreaterThan(500)
    for (const b of bushes) expect(roadClearance(b.x, b.z)).toBeGreaterThanOrEqual(0.35 - 1e-9)
  })

  it('railings sit just off the road and leave every side road open', () => {
    const { posts, rails } = generateRailings()
    expect(posts.length).toBeGreaterThan(100)
    expect(rails.length).toBeGreaterThan(50)
    for (const p of posts) expect(roadClearance(p.x, p.z)).toBeGreaterThan(0)
    // No post near the start of a wrong branch.
    for (const w of ROADS.filter((r) => !r.correct)) {
      const s = w.pts[0]
      for (const p of posts) expect(Math.hypot(p.x - s.x, p.z - s.z), w.id).toBeGreaterThan(5)
    }
  })

  it('lamps stand beside the road, not on it', () => {
    for (const l of LAMPS) expect(roadClearance(l.x, l.z), l.id).toBeGreaterThan(0)
    expect(new Set(LAMPS.map((l) => l.id)).size).toBe(LAMPS.length)
  })

  it('trees are the same every time', () => {
    expect(generateTrees(7).slice(0, 20)).toEqual(generateTrees(7).slice(0, 20))
  })
})

describe('weather', () => {
  it('it rains in some places and not in others', () => {
    expect(rainAt(0, -20)).toBeGreaterThan(0.3) // home
    expect(rainAt(140, -420)).toBeGreaterThan(0.9) // deep forest
    expect(rainAt(330, -650)).toBeGreaterThan(0.9) // bridge
    expect(rainAt(34, -208)).toBe(0) // first village
    expect(rainAt(204, -580)).toBe(0) // second village
    expect(rainAt(418, -832)).toBe(0) // hill path
  })

  it('rain is always between 0 and 1 and changes gently with distance', () => {
    fc.assert(
      fc.property(
        fc.double({ min: -260, max: 860, noNaN: true }),
        fc.double({ min: -1240, max: 120, noNaN: true }),
        fc.double({ min: -1, max: 1, noNaN: true }),
        (x, z, a) => {
          const r = rainAt(x, z)
          expect(r).toBeGreaterThanOrEqual(0)
          expect(r).toBeLessThanOrEqual(1)
          expect(Math.abs(rainAt(x + Math.cos(a), z + Math.sin(a)) - r)).toBeLessThan(0.05)
        },
      ),
    )
    expect(RAIN_ZONES.length).toBeGreaterThan(1)
  })

  it('fog closes in on the hill path', () => {
    expect(fogFarAt(418, -832)).toBeLessThan(fogFarAt(34, -208))
  })
})

describe('terrain', () => {
  it('the route is walkable: no steep step between points along it', () => {
    for (const r of ROADS.filter((q) => q.correct)) {
      for (let i = 1; i < r.pts.length; i++) {
        const a = r.pts[i - 1]
        const b = r.pts[i]
        const rise = Math.abs(groundY(b.x, b.z) - groundY(a.x, a.z))
        expect(rise / Math.hypot(b.x - a.x, b.z - a.z), r.id).toBeLessThan(0.2)
      }
    }
  })

  it('the road climbs toward the hidden village', () => {
    expect(groundY(0, 0)).toBeLessThan(2)
    expect(groundY(608, -1070)).toBeGreaterThan(25)
  })

  it('the deck meets the banks without a step, and the river bed is below it', () => {
    const z = BRIDGE.z
    expect(Math.abs(groundY(BRIDGE.x0 - 0.3, z) - groundY(BRIDGE.x0 + 0.3, z))).toBeLessThan(0.1)
    expect(Math.abs(groundY(BRIDGE.x1 - 0.3, z) - groundY(BRIDGE.x1 + 0.3, z))).toBeLessThan(0.1)
    expect(groundY(330, z)).toBe(baseHeight(330, z))
  })
})

describe('distance to go', () => {
  it('starts at the full route and ends near zero', () => {
    expect(distanceToGoal(SPAWN.x, SPAWN.z)).toBeGreaterThan(ROUTE_LENGTH - 5)
    expect(distanceToGoal(608, -1152)).toBeLessThan(5)
  })

  it('never grows while walking forward along the route', () => {
    let last = Infinity
    for (const r of ROADS.filter((q) => q.correct)) {
      for (const p of r.pts) {
        const d = distanceToGoal(p.x, p.z)
        expect(d).toBeLessThanOrEqual(last + 1e-6)
        last = d
      }
    }
  })

  it('adds the way back when off the route', () => {
    const b = ROADS.find((r) => r.id === 'w_forest_east')!
    const end = b.pts[b.pts.length - 1]
    const junction = b.pts[0]
    expect(distanceToGoal(end.x, end.z)).toBeGreaterThan(distanceToGoal(junction.x, junction.z))
  })
})
