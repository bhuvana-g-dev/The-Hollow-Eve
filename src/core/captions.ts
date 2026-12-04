/**
 * Caption timing and the caption log (story clarity pass, slice 11). Pure TypeScript.
 *
 * A caption stays long enough to be read: its time grows with its length. When another
 * caption is waiting, the one on screen may give way sooner, but never before its
 * shortest reading time, so a burst of lines is queued instead of overwritten.
 */

/** Longest a caption stays when nothing is waiting behind it. */
export const CAPTION_MAX_MS = 9000
/** Shortest full time, for very short lines. */
export const CAPTION_MIN_MS = 3200
/** How many lines may wait behind the one on screen; older waiting lines are dropped first. */
export const CAPTION_QUEUE_MAX = 4
/** How many lines the diary keeps in "Voices in the dark". */
export const HEARD_MAX = 80

const clamp = (n: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, n))

/** How long a caption stays when nothing is queued behind it. */
export function captionMs(text: string): number {
  return clamp(1600 + 62 * text.length, CAPTION_MIN_MS, CAPTION_MAX_MS)
}

/** The shortest time a caption stays before a queued one may replace it. */
export function captionMinMs(text: string): number {
  return clamp(1200 + 34 * text.length, 1800, 4500)
}

/**
 * Whether a caption is drawn: only while the subtitles setting is on (requirement 10.8). The line is
 * logged for the diary either way (`logHeard`), so turning subtitles off loses nothing.
 */
export function captionShown(caption: { text: string } | null, subtitles: boolean): boolean {
  return subtitles && caption !== null && caption.text.trim().length > 0
}

/** Milliseconds until the caption on screen should give way (0 = now). */
export function captionWait(text: string, elapsedMs: number, queued: number): number {
  const total = queued > 0 ? captionMinMs(text) : captionMs(text)
  return Math.max(0, total - elapsedMs)
}

/**
 * Add a line to the waiting queue. A line already on screen or already waiting is not
 * queued twice; past the limit the oldest waiting line is dropped.
 */
export function enqueueCaption(queue: readonly string[], current: string | null, text: string): string[] {
  if (text === current || queue.includes(text)) return [...queue]
  const next = [...queue, text]
  while (next.length > CAPTION_QUEUE_MAX) next.shift()
  return next
}

/**
 * Whether a caption belongs in the diary's log. Prompts about what is still missing and
 * plain pickup notices are not story.
 */
export function isWorthKeeping(text: string): boolean {
  const t = text.trim()
  if (!t) return false
  if (t.startsWith('Not yet:')) return false
  // A pickup notice, with or without a key hint after it ("Old map added (press M)").
  if (/ added( \([^)]*\))?$/.test(t)) return false
  return true
}

/** Append a line to the log: no immediate repeats, and only the newest HEARD_MAX are kept. */
export function logHeard(log: readonly string[], text: string): string[] {
  if (!isWorthKeeping(text) || log[log.length - 1] === text) return [...log]
  const next = [...log, text]
  return next.length > HEARD_MAX ? next.slice(next.length - HEARD_MAX) : next
}
