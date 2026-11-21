import { useEffect, useState } from 'react'
import { useProgress } from '@react-three/drei'
import { useGame } from '../state/store'
import { audio } from '../audio/audio'
import { Paper } from './Paper'

/** Total time on screen, and the length of the closing fade. */
const SHOW_MS = 9600
const SHOW_MS_REDUCED = 3600
const OUT_MS = 700
/** Milliseconds after mount: flight starts at 300 and lasts 5000, so keyframe % x 50 + 300. */
const SQUEAK_AT = [800, 1400, 2100, 2800, 3500, 4200, 4800]
const ARRIVE_MS = 5300
/** Longest the screen waits for assets after its minimum time. */
const MAX_WAIT_MS = 20000

/** Fixed sparkles around the ghost (deterministic, so render stays pure). */
const SPARKS = Array.from({ length: 16 }, (_, i) => ({
  left: 8 + ((i * 53) % 84),
  top: 10 + ((i * 29) % 70),
  size: 3 + ((i * 7) % 4),
  delay: -((i * 5) % 9),
  dur: 5 + ((i * 3) % 5),
}))

/**
 * First screen. A small friendly ghost floats in a purple haze, a ring draws
 * around it, then the credit text is written underneath.
 * Animation is pure CSS; nothing here runs per frame.
 */
export function LoadingScreen() {
  const finish = useGame((s) => s.finishLoading)
  const reduce = useGame((s) => s.reduceMotion)

  // Squeaks timed to the turns of the flight (see ld-fly in loading.css), then a chime on arrival.
  useEffect(() => {
    if (reduce) return
    const wake = () => audio.wake()
    window.addEventListener('pointerdown', wake)
    window.addEventListener('keydown', wake)
    const timers = SQUEAK_AT.map((ms, i) => setTimeout(() => audio.squeak(i), ms))
    timers.push(setTimeout(() => audio.arrive(), ARRIVE_MS))
    return () => {
      timers.forEach(clearTimeout)
      window.removeEventListener('pointerdown', wake)
      window.removeEventListener('keydown', wake)
    }
  }, [reduce])

  // Real progress (requirement 3.2): the models preloaded at start (the title ghost) go through
  // three's loading manager. The screen stays for its minimum time and until they are in,
  // but never longer than MAX_WAIT_MS: a model that fails has a built-in fallback.
  const { active, progress, total } = useProgress()
  const assetsDone = !active && (total === 0 || progress >= 100)
  const [minDone, setMinDone] = useState(false)
  const [gaveUp, setGaveUp] = useState(false)
  useEffect(() => {
    const t = setTimeout(() => setMinDone(true), (reduce ? SHOW_MS_REDUCED : SHOW_MS) - OUT_MS)
    return () => clearTimeout(t)
  }, [reduce])
  useEffect(() => {
    const t = setTimeout(() => setGaveUp(true), MAX_WAIT_MS)
    return () => clearTimeout(t)
  }, [])
  const out = minDone && (assetsDone || gaveUp)
  useEffect(() => {
    if (!out) return
    const t = setTimeout(finish, OUT_MS)
    return () => clearTimeout(t)
  }, [out, finish])
  const shown = assetsDone ? 100 : Math.round(progress)

  return (
    <div
      className={`screen loading ${out ? 'out' : ''} ${reduce ? 'calm' : ''}`}
      role="status"
      aria-label="Loading. Built with Kiro IDE. Kiroween 2026."
      onClick={finish}
    >
      <div className="ld-haze ld-haze-1" aria-hidden="true" />
      <div className="ld-haze ld-haze-2" aria-hidden="true" />
      <div className="ld-sparks" aria-hidden="true">
        {SPARKS.map((s, i) => (
          <i
            key={i}
            style={{
              left: `${s.left}%`,
              top: `${s.top}%`,
              width: s.size,
              height: s.size,
              animationDelay: `${s.delay}s`,
              animationDuration: `${s.dur}s`,
            }}
          />
        ))}
      </div>

      <div className="ld-center" aria-hidden="true">
        <div className="ld-ring-box">
          <div className="ld-fly">
            <div className="ld-ghost">
              {/* Everything is mirrored around x = 60 so the body is symmetric. */}
              <svg viewBox="0 0 120 150" className="ld-ghost-svg">
                <defs>
                  <linearGradient id="ldBody" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0" stopColor="#ffffff" />
                    <stop offset="0.55" stopColor="#f3dcff" />
                    <stop offset="1" stopColor="#c99af0" />
                  </linearGradient>
                  <radialGradient id="ldCheek">
                    <stop offset="0" stopColor="#ff9fd0" stopOpacity="0.85" />
                    <stop offset="1" stopColor="#ff9fd0" stopOpacity="0" />
                  </radialGradient>
                </defs>
                <ellipse className="ld-shadow" cx="60" cy="142" rx="34" ry="6" fill="#7d3cd6" opacity="0.7" />
                <path
                  d="M18 58C18 30 33 8 60 8s42 22 42 50v54Q88 132 74 112Q60 132 46 112Q32 132 18 112Z"
                  fill="url(#ldBody)"
                />
                <ellipse cx="17" cy="84" rx="9" ry="6" transform="rotate(-24 17 84)" fill="#f0d6ff" />
                <ellipse cx="103" cy="84" rx="9" ry="6" transform="rotate(24 103 84)" fill="#f0d6ff" />
                <ellipse className="ld-eye" cx="45" cy="58" rx="6" ry="9.5" fill="#0d0714" />
                <ellipse className="ld-eye" cx="75" cy="58" rx="6" ry="9.5" fill="#0d0714" />
                <circle cx="43" cy="54" r="2" fill="#fff" />
                <circle cx="73" cy="54" r="2" fill="#fff" />
                <circle cx="33" cy="74" r="9" fill="url(#ldCheek)" />
                <circle cx="87" cy="74" r="9" fill="url(#ldCheek)" />
                <path d="M54 78q6 5 12 0" stroke="#0d0714" strokeWidth="2" fill="none" strokeLinecap="round" />
              </svg>
            </div>
          </div>
        </div>
      </div>

      <Paper seed={31} className="sheet narrow ld-paper" label="Credits">
        <p className="blood title big ld-line1">Build with Kiro IDE</p>
        <p className="blood small ld-line2">Kiroween 2026</p>
      </Paper>
      <div className="ld-progress" role="progressbar" aria-label="Loading" aria-valuemin={0} aria-valuemax={100} aria-valuenow={shown}>
        <i style={{ width: `${shown}%` }} />
      </div>
    </div>
  )
}
