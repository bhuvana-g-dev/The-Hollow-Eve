/**
 * A pausable queue of delayed calls, for story timers (captions, delayed flags, scene changes).
 * Pure TypeScript: the clock and the timer functions are passed in, so tests can drive it.
 *
 * While paused, no call fires. On resume each call fires after the time it had left.
 */

export interface TimerHost {
  now(): number
  set(fn: () => void, ms: number): unknown
  clear(handle: unknown): void
}

interface Job {
  fn: () => void
  /** Milliseconds left when the job was last paused (or its full delay before it first runs). */
  left: number
  /** When it is due, on the host clock. Only meaningful while armed. */
  due: number
  handle: unknown
  armed: boolean
}

export interface Scheduler {
  /** Run `fn` after `ms` milliseconds of unpaused time. */
  later(ms: number, fn: () => void): void
  /** Drop every waiting call. */
  clear(): void
  pause(): void
  resume(): void
  readonly paused: boolean
  /** How many calls are waiting. */
  readonly size: number
}

export function createScheduler(host: TimerHost): Scheduler {
  const jobs = new Set<Job>()
  let paused = false

  const arm = (j: Job) => {
    j.due = host.now() + j.left
    j.armed = true
    j.handle = host.set(() => {
      if (!jobs.has(j)) return
      jobs.delete(j)
      j.fn()
    }, j.left)
  }

  return {
    later(ms, fn) {
      const j: Job = { fn, left: Math.max(0, ms), due: 0, handle: undefined, armed: false }
      jobs.add(j)
      if (!paused) arm(j)
    },
    clear() {
      for (const j of jobs) if (j.armed) host.clear(j.handle)
      jobs.clear()
    },
    pause() {
      if (paused) return
      paused = true
      const now = host.now()
      for (const j of jobs) {
        if (!j.armed) continue
        host.clear(j.handle)
        j.armed = false
        j.left = Math.max(0, j.due - now)
      }
    },
    resume() {
      if (!paused) return
      paused = false
      // Copy first: a job that fires synchronously (a host with 0 ms) may add new ones.
      for (const j of [...jobs]) if (!j.armed) arm(j)
    },
    get paused() {
      return paused
    },
    get size() {
      return jobs.size
    },
  }
}
