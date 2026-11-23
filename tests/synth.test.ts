import { describe, expect, it } from 'vitest'
import { LOOPS, RATE, SOFT_KNEE, SOUND_NAMES, encodeWav, finish, impulse, render, softClip } from '../src/audio/synth'

describe('generated sounds', () => {
  const sounds = new Map(SOUND_NAMES.map((n) => [n, render(n)]))

  it('every sound is real audio that never clips', () => {
    for (const [name, s] of sounds) {
      expect(s.length, name).toBeGreaterThan(RATE * 0.05)
      let peak = 0
      for (let i = 0; i < s.length; i++) {
        if (!Number.isFinite(s[i])) throw new Error(`${name}: not finite at ${i}`)
        peak = Math.max(peak, Math.abs(s[i]))
      }
      expect(peak, name).toBeLessThan(1)
      expect(peak, name).toBeGreaterThan(0.01)
    }
  })

  it('one-shots start and end at silence, so they never click', () => {
    for (const [name, s] of sounds) {
      if (LOOPS.has(name)) continue
      expect(Math.abs(s[0]), name).toBeLessThan(1e-6)
      expect(Math.abs(s[s.length - 1]), name).toBeLessThan(1e-3)
    }
  })

  it('loops meet themselves smoothly', () => {
    for (const name of LOOPS) {
      const s = sounds.get(name)!
      let step = 0
      for (let i = 1; i < s.length; i++) step = Math.max(step, Math.abs(s[i] - s[i - 1]))
      // The seam is no bigger a jump than the sound makes anywhere else.
      expect(Math.abs(s[0] - s[s.length - 1]), name).toBeLessThanOrEqual(step + 1e-6)
    }
  })

  it('soft clipping leaves quiet sound alone and bends peaks below full scale', () => {
    expect(softClip(0.5)).toBe(0.5)
    expect(softClip(-SOFT_KNEE)).toBe(-SOFT_KNEE)
    expect(softClip(3)).toBeLessThan(1)
    expect(softClip(3)).toBeGreaterThan(SOFT_KNEE)
    expect(softClip(-3)).toBeCloseTo(-softClip(3))
    expect(softClip(0.9)).toBeLessThan(softClip(0.95))
    const s = finish(Float32Array.from([1, 1, 1, 1, 1, 1, 1, 1]), true)
    expect(Math.max(...s)).toBeLessThan(1)
  })

  it('writes a valid 16-bit mono WAV', () => {
    const s = Float32Array.from([0, 0.5, -0.5, 1, -1])
    const b = encodeWav(s, () => 0.5) // no dither, exact values
    const v = new DataView(b.buffer)
    expect(String.fromCharCode(...b.subarray(0, 4))).toBe('RIFF')
    expect(String.fromCharCode(...b.subarray(8, 12))).toBe('WAVE')
    expect(v.getUint32(24, true)).toBe(RATE)
    expect(v.getUint32(40, true)).toBe(s.length * 2)
    expect(b.length).toBe(44 + s.length * 2)
    expect([0, 1, 2, 3, 4].map((i) => v.getInt16(44 + i * 2, true))).toEqual([0, 16384, -16383, 32767, -32767]) // 0.5 * 32767 rounds half up
  })

  it('a reverb tail dies away and stays the same for a place', () => {
    const [l, r] = impulse(8000, 1)
    expect(l.length).toBe(8000)
    const rms = (a: Float32Array, from: number, to: number) => {
      let e = 0
      for (let i = from; i < to; i++) e += a[i] * a[i]
      return Math.sqrt(e / (to - from))
    }
    expect(rms(l, 7000, 8000)).toBeLessThan(rms(l, 100, 1100) / 100)
    expect(l).not.toEqual(r) // left and right differ: the room is around her, not in one point
    expect(impulse(8000, 1)[0]).toEqual(l)
  })
})
