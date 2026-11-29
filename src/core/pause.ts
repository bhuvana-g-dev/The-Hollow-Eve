/**
 * When the game pauses, and what Resume does (requirements 2.1, 2.7, 13.4).
 * Pure rules: the store and the controller read the browser's events and ask here.
 */

/** Why the game might pause. */
export type PauseCause =
  /** pointerlockchange: the mouse was released (Esc, alt-tab, the browser's own rules). */
  | 'lock-lost'
  /** visibilitychange to hidden: another tab, a minimised window. */
  | 'hidden'
  /** The window lost focus (alt-tab with the mouse not captured, a click into another window). */
  | 'blur'
  /** The Esc key reached the page (the browser keeps Esc for itself while the mouse is captured). */
  | 'escape'

/** The part of the game state the pause rules read. */
export interface PauseView {
  phase: string
  paused: boolean
  /** The open panel, or 'none'. */
  modal: string
}

/**
 * True when this event must open the pause menu.
 * - Only while playing, and never twice.
 * - Opening a panel releases the mouse on purpose, so a lock loss with a panel open is not a pause.
 * - A hidden tab and a lost window focus pause even with a panel open: the player has left.
 * - Esc with a panel open closes the panel instead (see `escapeAction`).
 */
export function shouldPause(cause: PauseCause, v: PauseView): boolean {
  if (v.phase !== 'playing' || v.paused) return false
  switch (cause) {
    case 'hidden':
    case 'blur':
      return true
    case 'lock-lost':
    case 'escape':
      return v.modal === 'none'
  }
}

/** What the Esc key does while the game runs: close the open panel, or pause. */
export function escapeAction(v: PauseView): 'close-panel' | 'pause' | 'none' {
  if (v.phase !== 'playing' || v.paused) return 'none'
  return v.modal === 'none' ? 'pause' : 'close-panel'
}

/** What the Resume button does. `touch` is a touch screen: there is no mouse to capture. */
export interface ResumeAction {
  /** Ask the browser for the mouse again. Only valid inside the click that pressed Resume. */
  relock: boolean
}

export function resumeAction(v: PauseView, touch: boolean): ResumeAction {
  // A panel that was open when the game paused keeps the mouse free, as it did before.
  return { relock: !touch && v.modal === 'none' }
}
