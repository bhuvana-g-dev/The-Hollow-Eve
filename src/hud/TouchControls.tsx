import { useEffect, useRef, useState, type MouseEvent as RMouseEvent, type PointerEvent as RPointerEvent } from 'react'
import { useGame } from '../state/store'
import { goLandscape, pad, resetPad, useTouch } from '../state/touch'
import { Paper } from './Paper'

/** Stick travel below this (of the radius) counts as centred. */
const DEAD = 0.18
/** How far the knob may leave the centre, as a share of the base radius. */
const KNOB_TRAVEL = 0.62

/**
 * Tap handlers for a touch button. A finger acts on pointerdown, so a second finger works while
 * the thumb holds the stick. A click with no pointer behind it (detail 0: a screen reader or a
 * keyboard) still works.
 */
function tap(fn: () => void) {
  return {
    onPointerDown: (e: RPointerEvent) => {
      e.preventDefault()
      fn()
    },
    onClick: (e: RMouseEvent) => {
      if (e.detail === 0) fn()
    },
  }
}

/** The movement stick: a ring with four arrows and a knob. Left thumb. */
function Stick() {
  const base = useRef<HTMLDivElement>(null)
  const knob = useRef<HTMLDivElement>(null)
  const st = useRef({ id: -1, cx: 0, cy: 0, r: 1 })

  const place = (dx: number, dy: number) => {
    const k = knob.current
    if (k) k.style.transform = `translate(-50%, -50%) translate(${dx}px, ${dy}px)`
  }
  const release = () => {
    st.current.id = -1
    pad.x = 0
    pad.y = 0
    place(0, 0)
    base.current?.classList.remove('held')
  }
  const update = (x: number, y: number) => {
    const s = st.current
    let nx = (x - s.cx) / s.r
    let ny = (y - s.cy) / s.r
    const len = Math.hypot(nx, ny)
    if (len > 1) {
      nx /= len
      ny /= len
    }
    place(nx * s.r * KNOB_TRAVEL, ny * s.r * KNOB_TRAVEL)
    const dead = len < DEAD
    pad.x = dead ? 0 : nx
    pad.y = dead ? 0 : -ny
  }
  useEffect(() => release, [])

  return (
    <div
      ref={base}
      className="stick"
      role="img"
      aria-label="Movement stick: drag to walk"
      onPointerDown={(e) => {
        e.preventDefault()
        if (st.current.id !== -1) return
        const el = base.current!
        el.setPointerCapture(e.pointerId)
        const r = el.getBoundingClientRect()
        st.current = { id: e.pointerId, cx: r.left + r.width / 2, cy: r.top + r.height / 2, r: r.width / 2 }
        el.classList.add('held')
        update(e.clientX, e.clientY)
      }}
      onPointerMove={(e) => {
        if (e.pointerId === st.current.id) update(e.clientX, e.clientY)
      }}
      onPointerUp={(e) => e.pointerId === st.current.id && release()}
      onPointerCancel={(e) => e.pointerId === st.current.id && release()}
      onLostPointerCapture={(e) => e.pointerId === st.current.id && release()}
    >
      <svg className="stick-ring" viewBox="0 0 100 100" aria-hidden="true">
        <circle cx="50" cy="50" r="47" />
        <path d="M50 11 L57 23 L43 23 Z" />
        <path d="M50 89 L57 77 L43 77 Z" />
        <path d="M11 50 L23 43 L23 57 Z" />
        <path d="M89 50 L77 43 L77 57 Z" />
      </svg>
      <div ref={knob} className="stick-knob" aria-hidden="true" />
    </div>
  )
}

/** Drag anywhere free on the screen to turn the camera. */
function LookPad() {
  const st = useRef({ id: -1, x: 0, y: 0 })
  const end = (e: RPointerEvent) => {
    if (e.pointerId === st.current.id) st.current.id = -1
  }
  return (
    <div
      className="look-pad"
      aria-hidden="true"
      onPointerDown={(e) => {
        if (st.current.id !== -1) return
        e.currentTarget.setPointerCapture(e.pointerId)
        st.current.id = e.pointerId
        st.current.x = e.clientX
        st.current.y = e.clientY
      }}
      onPointerMove={(e) => {
        const s = st.current
        if (e.pointerId !== s.id) return
        pad.lookX += e.clientX - s.x
        pad.lookY += e.clientY - s.y
        s.x = e.clientX
        s.y = e.clientY
      }}
      onPointerUp={end}
      onPointerCancel={end}
      onLostPointerCapture={end}
    />
  )
}

/** Held down for as long as the finger stays on it (striking a match takes 3 s). */
function HoldButton({ label, className, onHold }: { label: string; className: string; onHold: (on: boolean) => void }) {
  const [down, setDown] = useState(false)
  const set = (on: boolean) => {
    setDown(on)
    onHold(on)
  }
  useEffect(() => () => onHold(false), [onHold])
  return (
    <button
      className={`tbtn ${className} ${down ? 'down' : ''}`}
      aria-pressed={down}
      onPointerDown={(e) => {
        e.preventDefault()
        e.currentTarget.setPointerCapture(e.pointerId)
        set(true)
      }}
      onPointerUp={() => set(false)}
      onPointerCancel={() => set(false)}
      onLostPointerCapture={() => set(false)}
      onClick={(e) => {
        // A screen reader's activation: a short strike is not enough, so it is held until tapped again.
        if (e.detail === 0) set(!down)
      }}
      onContextMenu={(e) => e.preventDefault()}
    >
      <span className="blood">{label}</span>
    </button>
  )
}

const holdMatch = (on: boolean) => {
  pad.match = on
}

/**
 * On-screen controls for phones and tablets, in landscape. Left: the stick. Right: Use, and
 * the Run, Creep, hooded lamp and match buttons. Top: pause, belongings and the map. Dragging
 * any free part of the screen turns the camera. Movement values go to `pad`, not React state.
 */
export function TouchControls() {
  const on = useTouch((s) => s.on)
  const modal = useGame((s) => s.modal)
  const paused = useGame((s) => s.paused)
  const target = useGame((s) => s.target)
  const hasMap = useGame((s) => s.inventory.includes('map'))
  const hasHood = useGame((s) => s.inventory.includes('hoodlamp'))
  const canStrike = useGame((s) => s.fx.lanternOut && s.inventory.includes('matches'))
  const [run, setRun] = useState(false)
  const [creep, setCreep] = useState(false)
  const [hood, setHood] = useState(false)
  const active = on && modal === 'none' && !paused

  // The toggles live in `pad` for the frame loop; React state only draws them.
  useEffect(() => {
    pad.run = run
    pad.creep = creep
    pad.hood = hood && hasHood
  }, [run, creep, hood, hasHood])
  // A panel or the pause menu takes the screen: let go of the stick and the camera.
  useEffect(() => {
    if (active) return
    pad.x = 0
    pad.y = 0
    pad.lookX = 0
    pad.lookY = 0
    pad.match = false
  }, [active])
  useEffect(() => resetPad, [])

  if (!on) return null
  const g = useGame.getState
  return (
    <div className={`touch-layer ${active ? '' : 'away'}`}>
      <LookPad />
      <Stick />
      <div className="touch-top">
        <button className="tbtn small" aria-label="Pause" {...tap(() => g().pause())}>
          <span className="blood">Pause</span>
        </button>
        <button className="tbtn small" {...tap(() => g().modal === 'none' && g().openModal('inventory'))}>
          <span className="blood">Belongings</span>
        </button>
        {hasMap && (
          <button className="tbtn small" {...tap(() => g().modal === 'none' && g().openModal('map'))}>
            <span className="blood">Map</span>
          </button>
        )}
      </div>
      <div className="touch-actions">
        <button
          className={`tbtn use ${target ? 'ready' : ''}`}
          aria-disabled={!target}
          aria-label="Use"
          {...tap(() => {
            const s = g()
            if (s.modal === 'none' && s.target) s.interact(s.target)
          })}
        >
          <span className="blood">Use</span>
        </button>
        <button
          className="tbtn run"
          aria-pressed={run}
          {...tap(() => {
            setRun((v) => !v)
            setCreep(false)
          })}
        >
          <span className="blood">Run</span>
        </button>
        <button
          className="tbtn creep"
          aria-pressed={creep}
          {...tap(() => {
            setCreep((v) => !v)
            setRun(false)
          })}
        >
          <span className="blood">Creep</span>
        </button>
        {hasHood && (
          <button className="tbtn hood" aria-pressed={hood} aria-label="Hood the lamp" {...tap(() => setHood((v) => !v))}>
            <span className="blood">Hood</span>
          </button>
        )}
        {canStrike && <HoldButton label="Match" className="match" onHold={holdMatch} />}
      </div>
    </div>
  )
}

/** A touch screen held upright: the game asks to be turned sideways, and waits paused. */
export function RotateNotice() {
  const on = useTouch((s) => s.on)
  const portrait = useTouch((s) => s.portrait)
  const phase = useGame((s) => s.phase)
  const show = on && portrait && phase !== 'loading'
  useEffect(() => {
    if (show) useGame.getState().pause()
  }, [show])
  if (!show) return null
  const canFull = typeof document !== 'undefined' && !!document.documentElement.requestFullscreen
  return (
    <div className="screen dark rotate-notice" role="alertdialog" aria-label="Turn your phone sideways">
      <Paper seed={91} className="sheet narrow">
        <div className="rotate-phone" aria-hidden="true" />
        {/* DRAFT UI text (listed in story.md, slice 13) */}
        <p className="blood rotate-text">Turn your phone sideways to play.</p>
        {canFull && (
          <div className="row">
            <button className="btn" onClick={goLandscape}>Full screen</button>
          </div>
        )}
      </Paper>
    </div>
  )
}
