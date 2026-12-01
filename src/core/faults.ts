/**
 * When do uncaught errors mean the game has stopped working? Pure TypeScript.
 * React error boundaries catch a crash while drawing, but not one inside the 3D frame loop
 * (which throws again on every frame) or in a timer. One stray error is not a crash;
 * a burst of them is (task 2.7, requirement 3.3).
 */

/** This many uncaught errors inside `BURST_WINDOW_MS` count as a crash. */
export const BURST_LIMIT = 3
export const BURST_WINDOW_MS = 2000

/**
 * Record an error at `now` (ms). Returns the recent error times to keep, and whether they
 * add up to a crash. `history` is not changed.
 */
export function noteError(history: readonly number[], now: number): { history: number[]; crashed: boolean } {
  const recent = history.filter((t) => now - t <= BURST_WINDOW_MS)
  recent.push(now)
  return { history: recent, crashed: recent.length >= BURST_LIMIT }
}
