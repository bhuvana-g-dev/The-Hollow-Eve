/**
 * The hill's bell (story.md B10 Section 6, B14 "The hill"). Pure TypeScript, allocation-free.
 *
 * The first hush. It is the B14 rule with exactly four stated differences:
 * 1. A bell tolls at (468, -850) when the hero reaches it.
 * 2. Grace: the first 3 s after a toll are never heard.
 * 3. A 10 s listening window then opens. The Tall One hears walking and sprinting at any
 *    distance (the whole scene), and never standing still or creeping.
 * 4. No strikes. If it hears, it approaches (5 m nearer along the path, never within 12 m),
 *    the lantern gutters for 2 s, and a fresh bell tolls after 5 s. It repeats until a full
 *    10 s window passes unheard. Nothing can fail the hero.
 */
import type { Noise } from './hush'

export const HILL = {
  bellX: 468,
  bellZ: -850,
  /** The bell tolls when the hero comes this close to it. */
  startR: 10,
  /** Walking this far away from the bell before it is passed abandons the round (it starts again on return). */
  leaveR: 60,
  graceS: 3,
  windowS: 10,
  retollS: 5,
  gutterMs: 2000,
  /** The Tall One stands this far up the path at the first toll. */
  startAhead: 30,
  approach: 5,
  /** Its stopping distance (B14 table 7). */
  stop: 12,
}

export type HillPhase = 'idle' | 'grace' | 'window' | 'wait' | 'done'

export interface Hill {
  phase: HillPhase
  /** Seconds in the current phase. */
  t: number
  /** How far up the path the Tall One stands. */
  ahead: number
  /** How many times it has heard the hero. */
  heard: number
}

export const newHill = (): Hill => ({ phase: 'idle', t: 0, ahead: HILL.startAhead, heard: 0 })

export function resetHill(h: Hill): void {
  h.phase = 'idle'
  h.t = 0
  h.ahead = HILL.startAhead
  h.heard = 0
}

/** What happened this frame, for the scene to show. */
export type HillEvent = 'none' | 'toll' | 'heard' | 'hushed' | 'left'

/**
 * B10: "Behind the hero steps begin, one beat late." A scripted cue while the bell is listening,
 * not detection: the steps follow any movement and stop when the hero stands still.
 */
export function stepsBehind(h: Hill, noise: Noise): boolean {
  return (h.phase === 'grace' || h.phase === 'window' || h.phase === 'wait') && noise !== 'still'
}

/** One beat late: how long after the hero's step the copy follows, and how often while moving. */
export const BEAT = { lateMs: 450, everyS: 0.9 }

/** Heard during the window: only walking and sprinting (B14: "the same hierarchy as everywhere else"). */
export const loud = (n: Noise) => n === 'walk' || n === 'sprint'

export function stepHill(h: Hill, dt: number, heroX: number, heroZ: number, noise: Noise): HillEvent {
  if (h.phase === 'done') return 'none'
  const d = Math.hypot(heroX - HILL.bellX, heroZ - HILL.bellZ)
  if (h.phase === 'idle') {
    if (d >= HILL.startR) return 'none'
    h.phase = 'grace'
    h.t = 0
    h.ahead = HILL.startAhead
    return 'toll'
  }
  if (d > HILL.leaveR) {
    resetHill(h)
    return 'left'
  }
  h.t += dt
  switch (h.phase) {
    case 'grace':
      if (h.t >= HILL.graceS) {
        h.phase = 'window'
        h.t = 0
      }
      return 'none'
    case 'window':
      if (loud(noise)) {
        h.ahead = Math.max(HILL.stop, h.ahead - HILL.approach)
        h.heard++
        h.phase = 'wait'
        h.t = 0
        return 'heard'
      }
      if (h.t >= HILL.windowS) {
        h.phase = 'done'
        h.t = 0
        return 'hushed'
      }
      return 'none'
    case 'wait':
      if (h.t >= HILL.retollS) {
        h.phase = 'grace'
        h.t = 0
        return 'toll'
      }
      return 'none'
  }
  return 'none'
}
