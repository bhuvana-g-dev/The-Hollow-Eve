import { describe, expect, it } from 'vitest'
import { HOUSES, RIVER_HALF_WIDTH, RIVER_PTS, ROADS, generateTrees, nearestRoad, newNearest, roadClearance, woodlandHalfWidth } from '../src/core/journey'
import {
  HILL_CLEAR,
  HILL_SLOPE,
  PEAK_SLOPE,
  WILD_HOUSE_CLEAR,
  WILD_RIVER_CLEAR,
  cullCentre,
  hillMarks,
  marksNear,
  slopeAt,
  treeMarks,
  wildWoods,
} from '../src/core/mapart'

describe('inked map marks', () => {
  const trees = generateTrees()
  const marks = treeMarks(trees)

  it('every tree mark is a real tree from the scene', () => {
    const at = new Set(trees.map((t) => `${t.x},${t.z}`))
    for (const m of marks) expect(at.has(`${m.x},${m.z}`)).toBe(true)
  })

  it('thins the woods to one mark per cell, but keeps every patch of trees', () => {
    expect(marks.length).toBeLessThan(trees.length / 3)
    expect(marks.length).toBeGreaterThan(200)
    const cell = 8
    const cells = new Set(trees.map((t) => `${Math.floor((t.x + 4000) / cell)},${Math.floor((t.z + 4000) / cell)}`))
    expect(marks.length).toBe(cells.size)
  })

  it('hill marks sit on real slopes, clear of roads, houses and the river', () => {
    const hills = hillMarks()
    expect(hills.length).toBeGreaterThan(20)
    for (const h of hills) {
      const s = slopeAt(h.x, h.z)
      expect(s).toBeGreaterThanOrEqual(HILL_SLOPE)
      expect(h.peak).toBe(s >= PEAK_SLOPE)
      expect(roadClearance(h.x, h.z)).toBeGreaterThanOrEqual(HILL_CLEAR + h.r)
      for (const house of HOUSES) expect(Math.hypot(house.x - h.x, house.z - h.z)).toBeGreaterThanOrEqual(HILL_CLEAR + h.r)
      for (const p of RIVER_PTS) expect(Math.hypot(p.x - h.x, p.z - h.z)).toBeGreaterThanOrEqual(HILL_CLEAR + h.r)
    }
    // The steep ring of hills round the hidden village shows as peaks.
    expect(hills.some((h) => h.peak && Math.hypot(h.x - 606, h.z + 1030) < 160)).toBe(true)
  })

  it('keeps a sparse layer for zoomed out: one tree mark per coarse cell', () => {
    const coarse = marks.filter((m) => !m.fine)
    expect(coarse.length).toBeGreaterThan(50)
    expect(coarse.length).toBeLessThan(marks.length / 3)
    const cells = new Set(coarse.map((m) => `${Math.floor((m.x + 4000) / 24)},${Math.floor((m.z + 4000) / 24)}`))
    expect(cells.size).toBe(coarse.length)
    const hills = hillMarks()
    expect(hills.some((h) => !h.fine)).toBe(true)
    expect(hills.some((h) => h.fine)).toBe(true)
  })

  it('the corner map keeps every mark it could show while she stays in one cell', () => {
    // Corner map: 140 m across, so 70 m out to the corner of the view (~99 m). Cells are 40 m.
    const cell = 40
    const reach = 140 // MINI_REACH in LiveMap.tsx
    for (const [x, z] of [[0, 0], [33, -207], [140, -420], [330, -650], [600, -1040]]) {
      const c = cullCentre(x, z, cell)
      expect(Math.abs(c.x - x)).toBeLessThanOrEqual(cell / 2)
      expect(Math.abs(c.z - z)).toBeLessThanOrEqual(cell / 2)
      const kept = new Set(marksNear(marks, c.x, c.z, reach))
      // Everything inside the visible circle around her is kept.
      for (const m of marksNear(marks, x, z, 99)) expect(kept.has(m)).toBe(true)
      expect(kept.size).toBeLessThan(marks.length / 2)
    }
  })

  it('the deep woods fill the land off the roads, but never a road, village, river or peak', () => {
    const wild = wildWoods()
    expect(wild.length).toBeGreaterThan(2000)
    const n = newNearest()
    const bad: string[] = []
    for (const w of wild) {
      nearestRoad(w.x, w.z, n)
      const road = ROADS[n.road]
      if (n.dist < Math.max(woodlandHalfWidth(road), road.halfWidth + 6) + w.r) bad.push(`road ${w.x},${w.z}`)
      if (slopeAt(w.x, w.z) >= PEAK_SLOPE) bad.push(`peak ${w.x},${w.z}`)
      if (HOUSES.some((h) => Math.hypot(h.x - w.x, h.z - w.z) < WILD_HOUSE_CLEAR + w.r)) bad.push(`house ${w.x},${w.z}`)
      if (RIVER_PTS.some((p) => Math.hypot(p.x - w.x, p.z - w.z) < RIVER_HALF_WIDTH + WILD_RIVER_CLEAR + w.r)) bad.push(`river ${w.x},${w.z}`)
    }
    expect(bad).toEqual([])
    // Around the forest road there is land to fill; the corner map sees a few hundred at most.
    const around = marksNear(wild, 140, -420, 140)
    expect(around.length).toBeGreaterThan(50)
    expect(around.length).toBeLessThan(700)
    expect(wildWoods()).toEqual(wild)
  })

  it('is the same every time', () => {
    expect(hillMarks()).toEqual(hillMarks())
  })
})
