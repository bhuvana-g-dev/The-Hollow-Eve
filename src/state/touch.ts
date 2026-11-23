import { create } from 'zustand'

/**
 * Touch input for phones and tablets. The on-screen controls (src/hud/TouchControls.tsx) write
 * here; the Player reads it every frame. Plain mutable fields, never React state.
 * x, y: the stick, -1..1, y up is forward (0 inside the dead zone).
 * lookX, lookY: drag pixels since the last frame, consumed (zeroed) by the Player.
 */
export const pad = {
  x: 0,
  y: 0,
  lookX: 0,
  lookY: 0,
  run: false,
  creep: false,
  hood: false,
  match: false,
}

export function resetPad() {
  pad.x = 0
  pad.y = 0
  pad.lookX = 0
  pad.lookY = 0
  pad.run = false
  pad.creep = false
  pad.hood = false
  pad.match = false
}

interface TouchState {
  /** Show the on-screen controls (a phone or tablet, or the last pointer was a finger). */
  on: boolean
  /** A touch screen held upright: the game asks to be turned sideways. */
  portrait: boolean
}

const hasWindow = typeof window !== 'undefined'
const coarse = hasWindow && !!window.matchMedia?.('(pointer: coarse)').matches
const portraitQuery = hasWindow ? window.matchMedia?.('(orientation: portrait)') : undefined

export const useTouch = create<TouchState>(() => ({
  on: coarse,
  portrait: !!portraitQuery?.matches,
}))

/** True while the touch controls are in use. Safe to call from event handlers and frame loops. */
export const isTouch = () => useTouch.getState().on

type Lockable = { lock?: (o: string) => Promise<void> }

/**
 * Full screen, then hold the screen sideways. Works on Android browsers; iPhones refuse both,
 * so the "turn your phone" notice covers them. Must run inside a tap (a user activation).
 */
export function goLandscape() {
  if (!hasWindow) return
  const lock = () => {
    const o = screen.orientation as unknown as Lockable | undefined
    o?.lock?.('landscape')?.catch?.(() => {})
  }
  const el = document.documentElement
  if (!document.fullscreenElement && el.requestFullscreen) {
    el.requestFullscreen({ navigationUI: 'hide' }).then(lock, () => {})
  } else {
    lock()
  }
}

if (hasWindow) {
  const mark = (on: boolean) => document.documentElement.classList.toggle('touch', on)
  mark(coarse)
  // A finger turns the touch controls on; a mouse click turns them off (touch-screen laptops).
  window.addEventListener(
    'pointerdown',
    (e) => {
      const on = e.pointerType === 'touch' ? true : e.pointerType === 'mouse' ? false : useTouch.getState().on
      if (on === useTouch.getState().on) return
      if (!on) resetPad()
      useTouch.setState({ on })
      mark(on)
    },
    { capture: true, passive: true },
  )
  // The first finger tap (pointerup is the user activation for touch) asks for full screen sideways.
  let asked = false
  window.addEventListener(
    'pointerup',
    (e) => {
      if (asked || e.pointerType !== 'touch') return
      asked = true
      goLandscape()
    },
    { capture: true, passive: true },
  )
  portraitQuery?.addEventListener?.('change', (e) => useTouch.setState({ portrait: e.matches }))
}
