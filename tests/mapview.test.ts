import { describe, expect, it } from 'vitest'
import fc from 'fast-check'
import { BOUNDS, FULL_MAP_VIEW, ROADS, generateTrees, nearestRoad, newNearest, woodlandHalfWidth } from '../src/core/journey'
import { MIN_U, clampCamera, easeCamera, fitCamera, maxU, panBy, scaleBar, viewBoxOf, zoomAt, type Camera } from '../src/core/mapview'

const W = 860
const H = 540
const cam = (): Camera => fitCamera(FULL_MAP_VIEW, W, H, { cx: 0, cz: 0, u: 1 })

describe('full map camera', () => {
  it('fits the whole journey in the window', () => {
    const c = cam()
    const [x, z, w, h] = viewBoxOf(c, W, H).split(' ').map(Number)
    expect(x).toBeLessThanOrEqual(FULL_MAP_VIEW.x + 0.01)
    expect(z).toBeLessThanOrEqual(FULL_MAP_VIEW.z + 0.01)
    expect(x + w).toBeGreaterThanOrEqual(FULL_MAP_VIEW.x + FULL_MAP_VIEW.w - 0.01)
    expect(z + h).toBeGreaterThanOrEqual(FULL_MAP_VIEW.z + FULL_MAP_VIEW.h - 0.01)
    // The viewBox keeps the window's shape, so the map is never stretched.
    expect(w / h).toBeCloseTo(W / H, 4)
  })

  it('keeps the world point under the pointer still while zooming', () => {
    fc.assert(
      fc.property(fc.double({ min: 0, max: W, noNaN: true }), fc.double({ min: 0, max: H, noNaN: true }), fc.double({ min: 0.3, max: 0.95, noNaN: true }), (px, py, f) => {
        const c = cam()
        const wx = c.cx + (px - W / 2) * c.u
        const wz = c.cz + (py - H / 2) * c.u
        zoomAt(c, f, px, py, W, H)
        // Clamping the centre to the world can move it; within the world the point stays put.
        const inside = c.cx > BOUNDS.minX - 60 && c.cx < BOUNDS.maxX + 60 && c.cz > BOUNDS.minZ - 60 && c.cz < BOUNDS.maxZ + 60
        if (inside) {
          expect(c.cx + (px - W / 2) * c.u).toBeCloseTo(wx, 6)
          expect(c.cz + (py - H / 2) * c.u).toBeCloseTo(wz, 6)
        }
      }),
    )
  })

  it('never zooms past its limits or drifts off the world', () => {
    fc.assert(
      fc.property(fc.array(fc.tuple(fc.double({ min: -2000, max: 2000, noNaN: true }), fc.double({ min: -2000, max: 2000, noNaN: true }), fc.double({ min: 0.05, max: 20, noNaN: true }))), (moves) => {
        const c = cam()
        for (const [dx, dy, f] of moves) {
          panBy(c, dx, dy, W, H)
          zoomAt(c, f, W / 2, H / 2, W, H)
        }
        expect(c.u).toBeGreaterThanOrEqual(MIN_U)
        expect(c.u).toBeLessThanOrEqual(maxU(W, H) + 1e-9)
        expect(c.cx).toBeGreaterThanOrEqual(BOUNDS.minX - 60)
        expect(c.cx).toBeLessThanOrEqual(BOUNDS.maxX + 60)
        expect(c.cz).toBeGreaterThanOrEqual(BOUNDS.minZ - 60)
        expect(c.cz).toBeLessThanOrEqual(BOUNDS.maxZ + 60)
      }),
    )
  })

  it('a drag moves the map with the pointer', () => {
    const c = clampCamera({ cx: 300, cz: -600, u: 0.5 }, W, H)
    panBy(c, 100, -40, W, H)
    expect(c.cx).toBeCloseTo(250)
    expect(c.cz).toBeCloseTo(-580)
  })

  it('easing arrives exactly at the target', () => {
    const c: Camera = { cx: 0, cz: 0, u: 2 }
    const to: Camera = { cx: 400, cz: -700, u: 0.3 }
    let done = false
    for (let i = 0; i < 400 && !done; i++) done = easeCamera(c, to, 0.15)
    expect(done).toBe(true)
    expect(c).toEqual(to)
    expect(easeCamera({ cx: 1, cz: 1, u: 1 }, to, 1)).toBe(true)
  })

  it('the scale bar is a round length that fits', () => {
    for (const u of [0.12, 0.33, 0.9, 1.7, 3.4]) {
      const b = scaleBar(u, 110)
      expect(b.px).toBeLessThanOrEqual(110 + 1e-9)
      expect(b.px).toBeGreaterThan(110 / 5)
      const lead = b.metres / Math.pow(10, Math.floor(Math.log10(b.metres)))
      expect([1, 2, 5]).toContain(Math.round(lead))
    }
  })
})

describe('map woodland', () => {
  it('the drawn woods cover the trees the scene plants', () => {
    const trees = generateTrees()
    const n = newNearest()
    let outside = 0
    let counted = 0
    for (const t of trees) {
      const road = ROADS[nearestRoad(t.x, t.z, n).road]
      const half = woodlandHalfWidth(road)
      if (half === 0) continue
      counted++
      if (n.dist > half + 0.01) outside++
    }
    expect(counted).toBeGreaterThan(1000)
    // Trees between two roads may sit nearest a road with a narrower band; allow a few.
    expect(outside / counted).toBeLessThan(0.02)
  })

  it('villages with a single row of trees are not drawn as woods', () => {
    for (const r of ROADS.filter((q) => q.area === 'village1' || q.area === 'village2')) expect(woodlandHalfWidth(r)).toBe(0)
    expect(woodlandHalfWidth(ROADS.find((r) => r.id === 'forest_road')!)).toBeGreaterThan(20)
  })
})
