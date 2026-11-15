import { useEffect, useRef } from 'react'
import { useGame } from '../state/store'

function Ghost() {
  return (
    <svg viewBox="0 0 24 24" width="100%" height="100%" aria-hidden="true">
      <path
        d="M12 2C6.6 2 3.2 6.2 3.2 11.6V22l3-2.4 2.9 2.4L12 19.6l2.9 2.4 2.9-2.4 3 2.4V11.6C20.8 6.2 17.4 2 12 2z"
        fill="#e9eeff"
      />
      <ellipse cx="9" cy="10.5" rx="1.5" ry="2.1" fill="#0b0d14" />
      <ellipse cx="15" cy="10.5" rx="1.5" ry="2.1" fill="#0b0d14" />
      <ellipse cx="12" cy="15" rx="1.1" ry="1.5" fill="#0b0d14" />
    </svg>
  )
}

/**
 * A mini ghost replaces the mouse pointer. While the mouse is captured for
 * looking around, it sits in the centre of the screen and works as the crosshair.
 */
export function GhostCursor() {
  const locked = useGame((s) => s.locked)
  const target = useGame((s) => s.target)
  const modal = useGame((s) => s.modal)
  const phase = useGame((s) => s.phase)
  const el = useRef<HTMLDivElement>(null)
  const lockedRef = useRef(locked)
  lockedRef.current = locked

  useEffect(() => {
    const node = el.current!
    let x = window.innerWidth / 2
    let y = window.innerHeight / 2
    let tx = x
    let ty = y
    let seen = false
    let raf = 0
    const reduce = useGame.getState().reduceMotion

    const onMove = (e: MouseEvent) => {
      seen = true
      if (!lockedRef.current) {
        tx = e.clientX
        ty = e.clientY
      }
      const t = e.target as Element | null
      node.classList.toggle('hot', !!t?.closest?.('button, [data-hot]'))
    }
    const loop = (time: number) => {
      if (lockedRef.current) {
        tx = window.innerWidth / 2
        ty = window.innerHeight / 2
      }
      const ease = reduce ? 1 : 0.32
      const vx = (tx - x) * ease
      x += vx
      y += (ty - y) * ease
      const tilt = reduce ? 0 : Math.max(-22, Math.min(22, vx * 1.4))
      const bob = reduce || lockedRef.current ? 0 : Math.sin(time / 380) * 2
      node.style.transform = `translate3d(${x}px, ${y + bob}px, 0) translate(-50%, -50%) rotate(${tilt}deg)`
      node.style.opacity = seen || lockedRef.current ? '1' : '0'
      raf = requestAnimationFrame(loop)
    }
    window.addEventListener('mousemove', onMove)
    raf = requestAnimationFrame(loop)
    return () => {
      window.removeEventListener('mousemove', onMove)
      cancelAnimationFrame(raf)
    }
  }, [])

  const mode = locked && modal === 'none' && phase === 'playing' ? 'aim' : 'free'
  return (
    <div ref={el} className={`ghost ${mode} ${target ? 'target' : ''}`} aria-hidden="true">
      <Ghost />
    </div>
  )
}
