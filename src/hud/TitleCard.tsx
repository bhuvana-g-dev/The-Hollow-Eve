import { useEffect, useState } from 'react'
import { useGame } from '../state/store'
import { Paper } from './Paper'

/** Ignore input for a moment so a click that skipped the loading screen cannot also skip this one. */
const INPUT_DELAY_MS = 900
const OUT_MS = 900

/** Fixed dust motes. Positions are deterministic so render stays pure. */
const DUST = Array.from({ length: 22 }, (_, i) => ({
  left: (i * 37 + 11) % 100,
  size: 2 + ((i * 5) % 4),
  dur: 14 + ((i * 7) % 12),
  delay: -((i * 3) % 14),
  drift: ((i * 13) % 40) - 20,
}))

/** Drips under EVE: x position (%), length (em of the title size), width, start delay (s). */
const DRIPS = [
  { x: 8, len: 0.55, w: 0.03, d: 0 },
  { x: 19, len: 0.9, w: 0.035, d: 0.5 },
  { x: 31, len: 0.4, w: 0.025, d: 1.1 },
  { x: 47, len: 1.1, w: 0.04, d: 0.3 },
  { x: 58, len: 0.6, w: 0.03, d: 0.9 },
  { x: 71, len: 0.85, w: 0.035, d: 0.2 },
  { x: 86, len: 0.5, w: 0.03, d: 1.3 },
]

const HOLLOW = ['H', 'O', 'L', 'L', 'O', 'W']

/** Red roots creeping out from behind EVE. Drawn once, animated by stroke-dashoffset. */
const ROOTS = [
  'M500 190 C430 170 380 200 330 170 S230 150 150 190 S60 170 0 150',
  'M470 210 C400 240 340 230 290 260 S180 250 110 285',
  'M520 170 C470 130 400 130 350 100 S250 90 190 50',
  'M500 190 C570 170 620 200 670 170 S770 150 850 190 S940 170 1000 150',
  'M530 210 C600 240 660 230 710 260 S820 250 890 285',
  'M480 170 C530 130 600 130 650 100 S750 90 810 50',
]

/**
 * Title card: "The Hollow Eve". The scene is drawn in code (SVG + CSS) with a moon, a church,
 * a swinging lantern, a crow, fog, dust, lightning and a bleeding title.
 * Nothing runs per frame in JS; all motion is CSS animation.
 */
export function TitleCard() {
  const leave = useGame((s) => s.leaveTitle)
  const reduce = useGame((s) => s.reduceMotion)
  const [out, setOut] = useState(false)

  useEffect(() => {
    let ready = false
    let closing: ReturnType<typeof setTimeout> | undefined
    const unlock = setTimeout(() => (ready = true), INPUT_DELAY_MS)
    const go = () => {
      if (!ready || closing) return
      setOut(true)
      closing = setTimeout(leave, OUT_MS)
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'F5' || e.key === 'F12' || e.ctrlKey || e.metaKey || e.altKey) return
      go()
    }
    window.addEventListener('keydown', onKey)
    window.addEventListener('pointerdown', go)
    return () => {
      clearTimeout(unlock)
      if (closing) clearTimeout(closing)
      window.removeEventListener('keydown', onKey)
      window.removeEventListener('pointerdown', go)
    }
  }, [leave])

  return (
    <div
      className={`screen dark tc ${out ? 'out' : ''} ${reduce ? 'calm' : ''}`}
      role="region"
      aria-label="The Hollow Eve. Press any key to begin."
    >
      <div className="tc-camera" aria-hidden="true">
        <svg className="tc-scene" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice">
          <defs>
            <linearGradient id="tcSky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#0a0c12" />
              <stop offset="0.55" stopColor="#1c2330" />
              <stop offset="1" stopColor="#0c0f15" />
            </linearGradient>
            <radialGradient id="tcMoon" cx="0.4" cy="0.38" r="0.7">
              <stop offset="0" stopColor="#f2f0e6" />
              <stop offset="1" stopColor="#a4a399" />
            </radialGradient>
            <radialGradient id="tcHalo">
              <stop offset="0" stopColor="#dfe6ff" stopOpacity="0.38" />
              <stop offset="1" stopColor="#dfe6ff" stopOpacity="0" />
            </radialGradient>
            <radialGradient id="tcLamp">
              <stop offset="0" stopColor="#ffb347" stopOpacity="0.85" />
              <stop offset="0.35" stopColor="#ff8a1f" stopOpacity="0.35" />
              <stop offset="1" stopColor="#ff6a00" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="tcGround" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#0b0d10" />
              <stop offset="1" stopColor="#030304" />
            </linearGradient>
          </defs>

          <rect width="1600" height="900" fill="url(#tcSky)" />
          <circle cx="1010" cy="200" r="300" fill="url(#tcHalo)" className="tc-halo" />
          <circle cx="1010" cy="200" r="128" fill="url(#tcMoon)" />
          <g fill="#6d6c66" opacity="0.28">
            <circle cx="970" cy="160" r="22" />
            <circle cx="1050" cy="230" r="30" />
            <circle cx="1030" cy="150" r="12" />
            <circle cx="955" cy="245" r="14" />
            <circle cx="1085" cy="170" r="10" />
          </g>

          {/* far dead trees */}
          <g stroke="#0b0d12" strokeWidth="5" fill="none" strokeLinecap="round" opacity="0.8">
            <path d="M1450 640 C1455 520 1440 450 1470 360 M1458 500 C1500 460 1530 440 1560 380 M1452 540 C1410 500 1390 470 1380 420" />
            <path d="M140 760 C150 660 120 600 160 520 M150 640 C190 600 210 570 220 520" />
          </g>

          {/* church */}
          <g fill="#07090d">
            <path d="M1170 460 L1170 200 L1215 62 L1260 200 L1260 460 Z" />
            <path d="M1040 480 L1180 340 L1520 340 L1570 480 L1570 790 L1040 790 Z" />
            <path d="M1020 482 L1182 322 L1530 322 L1590 482 L1560 482 L1515 360 L1185 360 L1050 482 Z" fill="#0d1016" />
            <rect x="1203" y="40" width="4" height="30" />
            <rect x="1195" y="48" width="20" height="3" />
          </g>
          <path d="M1195 230 h40 v70 a20 20 0 0 1 -40 0 z" fill="#020304" />
          <g className="tc-wins" fill="#ff9d2e">
            <rect className="tc-win" x="1078" y="520" width="24" height="54" rx="11" style={{ animationDelay: '0s' }} />
            <rect className="tc-win" x="1330" y="560" width="22" height="50" rx="10" style={{ animationDelay: '-2.1s' }} />
            <rect className="tc-win" x="1415" y="660" width="22" height="46" rx="10" style={{ animationDelay: '-4.7s' }} />
            <rect className="tc-win" x="1440" y="520" width="22" height="46" rx="10" style={{ animationDelay: '-1.3s' }} />
          </g>
          <g stroke="#2a2c31" strokeWidth="3" opacity="0.55" fill="none">
            <path d="M1260 800 h150 M1250 820 h170 M1240 840 h190 M1230 860 h210" />
          </g>

          {/* lantern tree, left */}
          <g stroke="#0a0705" strokeLinecap="round" fill="none">
            <path d="M-20 130 C60 90 140 40 230 82 S330 140 380 128" strokeWidth="26" />
            <path d="M80 80 C60 30 90 -10 130 -30" strokeWidth="12" />
            <path d="M330 118 C370 90 430 100 470 60" strokeWidth="8" />
            <path d="M-20 250 C20 300 30 380 0 460" strokeWidth="38" />
            <path d="M200 70 C230 20 290 20 330 -10" strokeWidth="9" />
            <path d="M380 125 C420 150 450 190 500 200" strokeWidth="6" />
          </g>
          <g className="tc-lantern">
            <circle cx="270" cy="250" r="190" fill="url(#tcLamp)" className="tc-lamp-glow" />
            <line x1="270" y1="112" x2="270" y2="178" stroke="#2b2118" strokeWidth="3" />
            <circle cx="270" cy="182" r="9" fill="none" stroke="#1d160f" strokeWidth="4" />
            <path d="M246 204 L294 204 L300 216 L240 216 Z" fill="#1a130d" />
            <path d="M242 216 L298 216 L292 306 L248 306 Z" fill="#ff9124" />
            <path d="M254 226 L286 226 L282 296 L258 296 Z" fill="#ffd27a" className="tc-flame" />
            <path d="M242 216 v90 M270 216 v90 M298 216 v-0 M298 216 l-6 90" stroke="#1a130d" strokeWidth="4" />
            <path d="M242 306 h56 v10 h-56 z" fill="#1a130d" />
          </g>

          {/* girl behind the title */}
          <g className="tc-girl" fill="#07080b">
            <g className="tc-hair">
              <path d="M742 120 C700 150 690 230 668 300 C700 280 720 250 740 200 Z" />
              <path d="M798 120 C850 160 870 240 900 320 C860 290 830 250 800 200 Z" />
              <path d="M750 108 C770 90 790 92 800 112 L798 190 L744 190 Z" />
            </g>
            <path d="M752 188 L792 188 L830 330 L900 520 L690 520 L740 330 Z" />
            <circle cx="772" cy="150" r="24" fill="#1a1c22" />
          </g>

          {/* fence, crow, ground props */}
          <g fill="#050608">
            <path d="M1380 560 l14 -22 l14 22 v260 h-28 z" />
            <path d="M1450 520 l16 -26 l16 26 v300 h-32 z" />
            <path d="M1530 570 l14 -22 l14 22 v250 h-28 z" />
            <rect x="1380" y="620" width="220" height="12" />
            <rect x="1380" y="700" width="220" height="12" />
            <g className="tc-crow">
              <ellipse cx="1460" cy="488" rx="26" ry="14" />
              <circle cx="1440" cy="474" r="9" />
              <path d="M1432 472 l-18 5 l18 3 z" fill="#1c1c20" />
              <path d="M1482 492 l32 14 l-36 -4 z" />
              <circle cx="1438" cy="472" r="1.6" fill="#c9c9c9" />
            </g>
          </g>
          <path d="M0 780 C200 740 420 770 640 790 S1100 770 1300 800 S1500 790 1600 780 V900 H0 Z" fill="url(#tcGround)" />
          <g stroke="#030304" strokeWidth="3" fill="none" strokeLinecap="round" className="tc-grass">
            <path d="M40 800 l-6 -50 M60 802 l4 -62 M90 800 l-2 -44 M110 806 l10 -56 M180 800 l-8 -40 M600 800 l-4 -42 M640 802 l6 -56 M1000 800 l-6 -48 M1040 804 l8 -44" />
          </g>
          {/* doll */}
          <g transform="translate(250 805) rotate(-12)">
            <ellipse cx="0" cy="0" rx="62" ry="30" fill="#5a3b2e" />
            <circle cx="-52" cy="-16" r="26" fill="#a98a6a" />
            <circle cx="-60" cy="-22" r="4" fill="#120a08" />
            <circle cx="-44" cy="-22" r="4" fill="#120a08" />
            <path d="M-60 -6 q8 6 16 0" stroke="#3a1612" strokeWidth="2.5" fill="none" />
            <path d="M-20 -10 l14 14 l-8 8 z" fill="#7a0a0a" opacity="0.8" />
          </g>
          {/* skull */}
          <g transform="translate(1500 835)">
            <ellipse cx="0" cy="0" rx="34" ry="30" fill="#8a8575" />
            <rect x="-14" y="18" width="28" height="16" rx="4" fill="#79745f" />
            <ellipse cx="-12" cy="-2" rx="9" ry="10" fill="#08080a" />
            <ellipse cx="12" cy="-2" rx="9" ry="10" fill="#08080a" />
            <path d="M-3 12 l3 -7 l3 7 z" fill="#08080a" />
          </g>
        </svg>

        <div className="tc-fog tc-fog-1" />
        <div className="tc-fog tc-fog-2" />
        <div className="tc-fog tc-fog-3" />
        <div className="tc-dust">
          {DUST.map((d, i) => (
            <i
              key={i}
              style={{
                left: `${d.left}%`,
                width: d.size,
                height: d.size,
                animationDuration: `${d.dur}s`,
                animationDelay: `${d.delay}s`,
                ['--dx' as string]: `${d.drift}vw`,
              }}
            />
          ))}
        </div>
      </div>

      <div className="tc-title">
        <div className="tc-the">The</div>
        <h1 className="tc-hollow" aria-label="The Hollow Eve">
          {HOLLOW.map((ch, i) => (
            <span
              key={i}
              className={`tc-letter ${i === 4 ? 'tc-key' : ''}`}
              style={{ animationDelay: `${2.0 + i * 0.12}s` }}
            >
              {ch}
            </span>
          ))}
        </h1>
        <div className="tc-eve-wrap">
          <svg className="tc-roots" viewBox="0 0 1000 300" preserveAspectRatio="none" aria-hidden="true">
            {ROOTS.map((d, i) => (
              <path key={i} d={d} pathLength={1} style={{ animationDelay: `${3.6 + i * 0.15}s` }} />
            ))}
          </svg>
          <div className="tc-eve" aria-hidden="true">
            EVE
            <div className="tc-drips">
              {DRIPS.map((d, i) => (
                <i
                  key={i}
                  style={{
                    left: `${d.x}%`,
                    width: `${d.w}em`,
                    height: `${d.len}em`,
                    animationDelay: `${4.4 + d.d}s`,
                  }}
                />
              ))}
            </div>
          </div>
        </div>
      </div>

      <Paper seed={52} className="tc-prompt" label="Begin">
        <p className="blood">Press any key to begin</p>
      </Paper>

      <div className="tc-flash" aria-hidden="true" />
      <div className="tc-black" aria-hidden="true" />
    </div>
  )
}
