import { useEffect, useState } from 'react'
import { useGame } from '../state/store'
import { Paper } from './Paper'

/** Total time on screen, and the length of the closing fade. */
const SHOW_MS = 8200
const SHOW_MS_REDUCED = 3600
const OUT_MS = 700

/** Shared ghost silhouette (viewBox 0 0 100 110). */
const GHOST_PATH =
  'M50 4C25 4 9 23 9 50v50c0 4 4 6 7 3l9-8 9 8c2 2 5 2 7 0l9-8 9 8c2 2 5 2 7 0l9-8 9 8c3 3 7 1 7-3V50C91 23 75 4 50 4z'

/**
 * First screen. A violet Kiro-style ghost logo approaches from a distance and
 * blows a white ghost out of its mouth, then "Built with Kiro IDE" is written.
 * Animation is pure CSS; nothing here runs per frame.
 */
export function LoadingScreen() {
  const finish = useGame((s) => s.finishLoading)
  const reduce = useGame((s) => s.reduceMotion)
  const [out, setOut] = useState(false)

  useEffect(() => {
    const total = reduce ? SHOW_MS_REDUCED : SHOW_MS
    const t1 = setTimeout(() => setOut(true), total - OUT_MS)
    const t2 = setTimeout(finish, total)
    return () => {
      clearTimeout(t1)
      clearTimeout(t2)
    }
  }, [finish, reduce])

  return (
    <div
      className={`screen dark loading ${out ? 'out' : ''} ${reduce ? 'calm' : ''}`}
      role="status"
      aria-label="Loading. Built with Kiro IDE. Kiroween 2026."
      onClick={finish}
    >
      <div className="loading-stage" aria-hidden="true">
        <div className="logo-approach">
          <svg className="kiro-logo" viewBox="0 0 100 110">
            <defs>
              <linearGradient id="kiroViolet" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#b48bff" />
                <stop offset="1" stopColor="#7b3fe4" />
              </linearGradient>
            </defs>
            <path d={GHOST_PATH} fill="url(#kiroViolet)" />
            <ellipse cx="37" cy="40" rx="5" ry="8" fill="#14091f" />
            <ellipse cx="63" cy="40" rx="5" ry="8" fill="#14091f" />
            <ellipse className="mouth" cx="50" cy="66" rx="9" ry="9" fill="#14091f" />
          </svg>
          <svg className="blown-ghost" viewBox="0 0 100 110">
            <g className="blown-ghost-sway">
              <path d={GHOST_PATH} fill="#f4f6ff" />
              <ellipse cx="38" cy="44" rx="5" ry="8" fill="#0b0b14" />
              <ellipse cx="62" cy="44" rx="5" ry="8" fill="#0b0b14" />
              <ellipse cx="50" cy="66" rx="6" ry="8" fill="#0b0b14" />
            </g>
          </svg>
        </div>
      </div>
      <Paper seed={31} className="sheet narrow loading-paper" label="Credits">
        <p className="blood title big">Built with Kiro IDE</p>
        <p className="blood small loading-year">Kiroween 2026</p>
      </Paper>
    </div>
  )
}
