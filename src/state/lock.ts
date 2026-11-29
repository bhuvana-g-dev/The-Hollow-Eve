/**
 * Asking the browser for the mouse (requirements 2.1, 2.7). DOM only; the rules for when the
 * game pauses live in `src/core/pause.ts`.
 *
 * Browser differences this hides:
 * - Chrome and Edge return a promise from `requestPointerLock()`; Firefox may return nothing.
 * - After the player leaves the lock with Esc, Chrome and Edge refuse a new lock for about a
 *   second, even from a click (Pointer Lock 2.0: "SecurityError"). The click on Resume can
 *   land inside that window, so one retry is made after the window has passed.
 * - A refusal never throws into the game: `pointerlockerror` fires, and the HUD hint asks
 *   the player to click the scene.
 */
import { useGame } from './store'
import { isTouch } from './touch'

/** Chrome's wait is about 1.25 s; a click's activation lasts 5 s, so one retry fits inside it. */
const RETRY_MS = 1400

let retry = 0

/** True while the game still wants the mouse: playing, not paused, no panel open, not yet locked. */
function wanted(): boolean {
  const s = useGame.getState()
  return s.phase === 'playing' && !s.paused && s.modal === 'none' && !s.locked && !document.pointerLockElement
}

function attempt(el: Element, mayRetry: boolean) {
  const refused = (e: unknown) => {
    const name = (e as { name?: string } | null)?.name
    if (!mayRetry || name !== 'SecurityError') return
    retry = window.setTimeout(() => {
      if (el.isConnected && wanted()) attempt(el, false)
    }, RETRY_MS)
  }
  try {
    const r = el.requestPointerLock() as unknown as Promise<void> | undefined
    r?.catch?.(refused) // Firefox: no promise, only the pointerlockerror event
  } catch (e) {
    refused(e)
  }
}

/** Capture the mouse for the camera. Call it from the player's click, or when a panel closes. */
export function requestGameLock(el?: Element | null) {
  // On a touch screen the camera follows finger drags; there is no mouse to capture.
  if (isTouch()) return
  const target = el ?? document.querySelector('.game-canvas canvas')
  if (!target) return
  window.clearTimeout(retry)
  attempt(target, true)
}
