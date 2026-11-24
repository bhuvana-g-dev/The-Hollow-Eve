import { useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { paintLetter } from './letterpaper'

/** Px between the wrapper edge and the paper's straight edge: room for the torn edge and shadow. */
const EDGE = 28

interface Props {
  /** Same seed, same size: the same sheet. */
  seed: number
  className?: string
  /** Heading id, so the region is named by it. */
  labelledBy?: string
  children: ReactNode
}

/**
 * A realistic antique letter: the paper is painted on a canvas behind the text (see
 * src/hud/letterpaper.ts), sized to the text and redrawn when the window changes. The DOM text is
 * real text, so it stays selectable, scalable and readable by screen readers. Unlike `Paper`
 * (torn polygon, handwriting) this has no animation at all.
 */
export function Letter({ seed, className = '', labelledBy, children }: Props) {
  const wrap = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const [state, setState] = useState<'pending' | 'ready' | 'plain'>('pending')

  useLayoutEffect(() => {
    const el = wrap.current
    const cv = canvas.current
    if (!el || !cv) return
    let raf = 0
    let last = ''
    const draw = () => {
      raf = 0
      const r = el.getBoundingClientRect()
      const w = Math.round(r.width)
      const h = Math.round(r.height)
      const dpr = window.devicePixelRatio || 1
      const key = `${w}x${h}@${dpr}`
      if (key === last) return
      last = key
      setState(paintLetter(cv, w, h, dpr, seed, EDGE) ? 'ready' : 'plain')
    }
    draw() // before the first paint, so the text never shows on black
    const ro = new ResizeObserver(() => {
      if (!raf) raf = requestAnimationFrame(draw)
    })
    ro.observe(el)
    return () => {
      ro.disconnect()
      if (raf) cancelAnimationFrame(raf)
    }
  }, [seed])

  return (
    <div
      ref={wrap}
      className={`letter ${state} ${className}`}
      style={{ ['--edge' as string]: `${EDGE}px` }}
      role="region"
      aria-labelledby={labelledBy}
    >
      <canvas ref={canvas} className="letter-paper" aria-hidden="true" />
      <div className="letter-body">{children}</div>
    </div>
  )
}
