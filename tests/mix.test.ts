import { describe, expect, it } from 'vitest'
import fc from 'fast-check'
import { groupGain, groupVolume, mixGroupOf } from '../src/core/mix'
import { PLACEMENT, SUSTAINED, type SoundName } from '../src/core/soundspace'

/** Music and effects groups (task 3.2, requirements 10.5 and 12.3). */
describe('mix groups', () => {
  it('the rain, the drone and the dripping are music; the telephone and the well hum are effects', () => {
    expect(['rain', 'drone', 'drips'].map((n) => mixGroupOf(n as SoundName))).toEqual(['music', 'music', 'music'])
    for (const n of SUSTAINED) expect(mixGroupOf(n)).toBe('effects')
    for (const n of ['sting', 'knock', 'voice', 'phone', 'wellHum', 'latch', 'chime', 'water', 'humTrue'] as SoundName[]) {
      expect(mixGroupOf(n)).toBe('effects')
    }
  })

  it('every generated sound has a group, and only the three beds are music', () => {
    const music = (Object.keys(PLACEMENT) as SoundName[]).filter((n) => mixGroupOf(n) === 'music')
    expect(music.sort()).toEqual(['drips', 'drone', 'rain'])
  })

  it('full group volume leaves a sound at its own level, so the current mix is unchanged', () => {
    expect(groupGain(0.55, 1)).toBe(0.55)
    expect(groupGain(0, 1)).toBe(0)
  })

  it('a group at zero silences its sounds, and a half group halves them', () => {
    expect(groupGain(0.8, 0)).toBe(0)
    expect(groupGain(0.8, 0.5)).toBeCloseTo(0.4, 12)
  })

  it('bad group volumes count as full, and out-of-range ones are clamped', () => {
    expect(groupVolume(Number.NaN)).toBe(1)
    expect(groupVolume(Number.POSITIVE_INFINITY)).toBe(1)
    expect(groupVolume(-2)).toBe(0)
    expect(groupVolume(9)).toBe(1)
  })

  it('the gain is always within 0..1 and never louder than the sound itself or the group allows', () => {
    fc.assert(
      fc.property(fc.double({ min: -2, max: 3, noNaN: true }), fc.double({ min: -2, max: 3, noNaN: true }), (base, group) => {
        const g = groupGain(base, group)
        expect(g).toBeGreaterThanOrEqual(0)
        expect(g).toBeLessThanOrEqual(1)
        expect(g).toBeLessThanOrEqual(Math.max(0, Math.min(1, base)) + 1e-12)
        expect(g).toBeLessThanOrEqual(groupVolume(group) + 1e-12)
      }),
    )
  })
})
