import { describe, expect, it } from 'vitest'
import fc from 'fast-check'
import { COMPOSITES, NIGHT_SITTER_MS, REACTIONS, WORLD, type Fx } from '../src/core/content'
import { SILAS_WINDOW, SITTERS, SITTER_WINDOWS, headLean, sitterShown } from '../src/core/sitters'

/** Slice 9: the seated Quiet Ones in the dark windows (story.md B12 Stages 6 and 7). */

const sitterFx = (flag: string) => REACTIONS[flag].filter((f): f is Extract<Fx, { kind: 'sitters' }> => f.kind === 'sitters')

describe('the seated Quiet Ones', () => {
  it('sit in the six front windows of the three dark houses, and Silas in his own', () => {
    expect(SITTER_WINDOWS).toHaveLength(6)
    expect(new Set(SITTER_WINDOWS.map((w) => w.house))).toEqual(new Set(['dark_house_a', 'dark_house_b', 'dark_house_c']))
    expect(SILAS_WINDOW.house).toBe('lit_house_b')
    for (const w of [...SITTER_WINDOWS, SILAS_WINDOW]) {
      const p = WORLD.village.props.find((q) => q.id === w.house)!
      // On the street side of the house, at its front face, facing the street (x = 0).
      expect(Math.sign(-p.x)).toBe(w.face)
      expect(Math.abs(w.x - p.x)).toBeLessThan(p.w / 2)
      expect(Math.abs(w.z - p.z)).toBeLessThan(p.d / 2)
    }
  })

  it('Stage 7: each house searched adds two, in any order of the houses (2, 4, 6)', () => {
    let count = 0
    const seen: number[] = []
    for (const f of ['i_reeve', 'i_hallam', 'i_school']) {
      for (const fx of sitterFx(f)) count = Math.min(SITTERS.max, count + fx.add)
      seen.push(count)
    }
    expect(seen).toEqual([2, 4, 6])
    expect(COMPOSITES.task8_done).toContain('i_school')
  })

  it('show the first `count` windows, or every window during the flash after the night', () => {
    fc.assert(
      fc.property(fc.integer({ min: 0, max: 10 }), fc.boolean(), (count, flash) => {
        const shown = SITTER_WINDOWS.map((_, i) => sitterShown(i, count, flash)).filter(Boolean).length
        expect(shown).toBe(flash ? 6 : Math.min(6, count))
      }),
    )
    expect(REACTIONS.n_survive.some((f) => f.kind === 'windowFlash')).toBe(true)
  })

  it('Stage 6: during the night they appear one by one, then all flash and go dark after the night', () => {
    // Six appearances, one at a time, starting when the Lamplighter walks (n_windows).
    const night = REACTIONS.n_windows.filter((f): f is Extract<Fx, { kind: 'after' }> => f.kind === 'after' && f.fx.some((g) => g.kind === 'nightSitter'))
    expect(night).toHaveLength(6)
    expect(night.map((f) => f.afterMs)).toEqual([...NIGHT_SITTER_MS])
    for (let i = 1; i < NIGHT_SITTER_MS.length; i++) expect(NIGHT_SITTER_MS[i]).toBeGreaterThan(NIGHT_SITTER_MS[i - 1])
    // k appearances so far: exactly the first k windows show, while the night lasts.
    for (let k = 0; k <= 6; k++) {
      const shown = SITTER_WINDOWS.map((_, i) => sitterShown(i, 0, false, k, false)).filter(Boolean).length
      expect(shown).toBe(k)
    }
    // After the night: the flash shows all, and then the night's silhouettes are gone.
    expect(SITTER_WINDOWS.every((_, i) => sitterShown(i, 0, true, 6, true))).toBe(true)
    expect(SITTER_WINDOWS.some((_, i) => sitterShown(i, 0, false, 6, true))).toBe(false)
  })

  it('Stage 7 is unchanged: the permanent sitters show whether or not the night is over', () => {
    for (let c = 0; c <= 6; c += 2) {
      expect(SITTER_WINDOWS.filter((_, i) => sitterShown(i, c, false, 0, true)).length).toBe(c)
    }
  })

  it('lean after the hero, a little, never further than the window allows', () => {
    fc.assert(
      fc.property(fc.double({ min: -30, max: 30, noNaN: true }), fc.double({ min: -30, max: 30, noNaN: true }), (wz, hz) => {
        const d = headLean(wz, hz)
        expect(Math.abs(d)).toBeLessThanOrEqual(SITTERS.lean)
        if (hz !== wz && Math.abs(d) > 0) expect(Math.sign(d)).toBe(Math.sign(hz - wz))
      }),
    )
  })

  it('are never Listeners: no hearing or strike effect is attached to them', () => {
    for (const f of ['i_school', 'i_reeve', 'i_hallam', 'n_survive']) {
      expect(REACTIONS[f].some((fx) => fx.kind === 'spawnWalker' || fx.kind === 'softFail')).toBe(false)
    }
  })
})
