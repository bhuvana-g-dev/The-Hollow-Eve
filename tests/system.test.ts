import { describe, expect, it } from 'vitest'
import fc from 'fast-check'
import { createScheduler, type TimerHost } from '../src/core/scheduler'
import { admitVoice, type VoiceCaps, type VoiceSlot } from '../src/core/voices'

/** A fake clock and timer host the tests move by hand. */
function fakeHost() {
  let now = 0
  let next = 1
  const timers = new Map<number, { at: number; fn: () => void }>()
  const host: TimerHost = {
    now: () => now,
    set: (fn, ms) => {
      const h = next++
      timers.set(h, { at: now + ms, fn })
      return h
    },
    clear: (h) => {
      timers.delete(h as number)
    },
  }
  const advance = (ms: number) => {
    const end = now + ms
    for (;;) {
      let first: [number, { at: number; fn: () => void }] | null = null
      for (const e of timers) if (e[1].at <= end && (!first || e[1].at < first[1].at)) first = e
      if (!first) break
      timers.delete(first[0])
      now = first[1].at
      first[1].fn()
    }
    now = end
  }
  return { host, advance }
}

describe('pausable story timers (src/core/scheduler.ts)', () => {
  it('fires after its delay', () => {
    const { host, advance } = fakeHost()
    const s = createScheduler(host)
    const fired: string[] = []
    s.later(1000, () => fired.push('a'))
    advance(999)
    expect(fired).toEqual([])
    advance(1)
    expect(fired).toEqual(['a'])
    expect(s.size).toBe(0)
  })

  it('a pause holds the remaining time, and resume continues from there', () => {
    const { host, advance } = fakeHost()
    const s = createScheduler(host)
    const fired: number[] = []
    s.later(1000, () => fired.push(1))
    advance(400)
    s.pause()
    advance(60_000)
    expect(fired).toEqual([])
    s.resume()
    advance(599)
    expect(fired).toEqual([])
    advance(1)
    expect(fired).toEqual([1])
  })

  it('a call scheduled while paused waits for resume', () => {
    const { host, advance } = fakeHost()
    const s = createScheduler(host)
    let fired = false
    s.pause()
    s.later(100, () => (fired = true))
    advance(1000)
    expect(fired).toBe(false)
    s.resume()
    advance(100)
    expect(fired).toBe(true)
  })

  it('clear drops everything, paused or not', () => {
    const { host, advance } = fakeHost()
    const s = createScheduler(host)
    let n = 0
    s.later(10, () => n++)
    s.pause()
    s.later(10, () => n++)
    s.clear()
    s.resume()
    advance(1000)
    expect(n).toBe(0)
  })

  it('total unpaused time before a call fires equals its delay, however it is paused', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 1, max: 5000 }),
        fc.array(fc.tuple(fc.integer({ min: 0, max: 800 }), fc.integer({ min: 0, max: 3000 })), { maxLength: 8 }),
        (delay, gaps) => {
          const { host, advance } = fakeHost()
          const s = createScheduler(host)
          let firedAfter = -1
          let running = 0
          s.later(delay, () => (firedAfter = running))
          for (const [run, stop] of gaps) {
            if (firedAfter >= 0) break
            // Advance in 1 ms steps only while running so `running` counts unpaused time exactly.
            for (let i = 0; i < run && firedAfter < 0; i++) {
              running++
              advance(1)
            }
            s.pause()
            advance(stop)
            s.resume()
          }
          while (firedAfter < 0) {
            running++
            advance(1)
          }
          expect(firedAfter).toBe(delay)
        },
      ),
      { numRuns: 60 },
    )
  })
})

describe('one-shot voice limit (src/core/voices.ts)', () => {
  const caps: VoiceCaps = { total: 4, perGroup: 2 }

  it('plays freely under the caps', () => {
    expect(admitVoice([], 'bell', caps)).toEqual({ play: true, steal: -1 })
    expect(admitVoice([{ group: 'bell', startedAt: 0 }], 'bell', caps)).toEqual({ play: true, steal: -1 })
  })

  it('steals the oldest of the same group when that group is full', () => {
    const active: VoiceSlot[] = [
      { group: 'knock', startedAt: 1 },
      { group: 'bell', startedAt: 5 },
      { group: 'bell', startedAt: 3 },
    ]
    expect(admitVoice(active, 'bell', caps)).toEqual({ play: true, steal: 2 })
  })

  it('steals the oldest overall when every slot is taken', () => {
    const active: VoiceSlot[] = [
      { group: 'a', startedAt: 4 },
      { group: 'b', startedAt: 2 },
      { group: 'c', startedAt: 9 },
      { group: 'd', startedAt: 7 },
    ]
    expect(admitVoice(active, 'e', caps)).toEqual({ play: true, steal: 1 })
  })

  it('never plays with a zero cap', () => {
    expect(admitVoice([], 'a', { total: 0, perGroup: 2 }).play).toBe(false)
    expect(admitVoice([], 'a', { total: 3, perGroup: 0 }).play).toBe(false)
  })

  it('applying the decisions never goes over either cap', () => {
    fc.assert(
      fc.property(fc.array(fc.constantFrom('bell', 'knock', 'voice', 'swell', 'ring', 'thud'), { maxLength: 60 }), (plays) => {
        const active: VoiceSlot[] = []
        plays.forEach((g, t) => {
          const d = admitVoice(active, g, caps)
          if (!d.play) return
          if (d.steal >= 0) active.splice(d.steal, 1)
          active.push({ group: g, startedAt: t })
          expect(active.length).toBeLessThanOrEqual(caps.total)
          expect(active.filter((v) => v.group === g).length).toBeLessThanOrEqual(caps.perGroup)
        })
      }),
    )
  })
})
