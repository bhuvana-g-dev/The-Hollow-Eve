import { useEffect, useMemo, useRef, type RefObject } from 'react'
import {
  FULL_MAP_VIEW,
  PLACES,
  RAIN_ZONES,
  RIVER_PTS,
  ROADS,
  ROUTE_LENGTH,
  distanceToGoal,
  newNearest,
  nearestRoad,
  roadPath,
} from '../core/journey'
import type { Flags } from '../core/flags'
import { live } from '../state/live'
import { useGame } from '../state/store'
import { Paper } from './Paper'

/** The marked route is red, every other road is green. Swap here if the colours should change. */
const ROUTE_COLOR = '#c4161c'
const OTHER_COLOR = '#2f9a45'

/** Metres shown across the corner map. */
const MINI_SPAN = 140

// DRAFT status wording (UI text, not story).
const TEXT_ON = 'On the route'
const TEXT_OFF = 'Off the route'

// Static drawing data, built once.
const WRONG_PATHS = ROADS.filter((r) => !r.correct).map((r) => ({ id: r.id, d: roadPath(r) }))
const ROUTE_PATHS = ROADS.filter((r) => r.correct).map((r) => ({ id: r.id, d: roadPath(r) }))
const RIVER_D = RIVER_PTS.map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x.toFixed(1)} ${p.z.toFixed(1)}`).join('')

function trailPath(t: number[]): string {
  let d = ''
  for (let i = 0; i < t.length; i += 2) d += `${i === 0 ? 'M' : 'L'}${t[i].toFixed(0)} ${t[i + 1].toFixed(0)}`
  return d
}

interface LayersProps {
  /** Width of the roads in map units. */
  road: number
  /** Size of the place labels and markers. */
  label: number
  flags: Flags
  showRain: boolean
  trail: RefObject<SVGPathElement | null>
  labels: RefObject<(SVGGElement | null)[]>
}

/** Roads, river, places and the walked trail, in world metres (x east, z south). */
function MapLayers({ road, label, flags, showRain, trail, labels }: LayersProps) {
  return (
    <>
      <rect x={-400} y={-1400} width={1400} height={1700} fill="#cdbd96" />

      {showRain && (
        <g fill="rgba(60,100,165,0.13)">
          {RAIN_ZONES.map((z, i) => (
            <circle key={i} cx={z.x} cy={z.z} r={z.r + z.fade * 0.35} />
          ))}
        </g>
      )}

      <path d={RIVER_D} fill="none" stroke="#5b87a3" strokeWidth={road * 2.6} strokeLinecap="round" opacity={0.85} />

      {/* wrong roads first so the marked route lies on top */}
      <g fill="none" strokeLinecap="round" strokeLinejoin="round">
        {WRONG_PATHS.map((r) => (
          <path key={`c-${r.id}`} d={r.d} stroke="#2a2a1e" strokeOpacity={0.5} strokeWidth={road * 1.45} />
        ))}
        {WRONG_PATHS.map((r) => (
          <path key={r.id} d={r.d} stroke={OTHER_COLOR} strokeWidth={road} />
        ))}
        {ROUTE_PATHS.map((r) => (
          <path key={`c-${r.id}`} d={r.d} stroke="#2a1010" strokeOpacity={0.55} strokeWidth={road * 1.6} />
        ))}
        {ROUTE_PATHS.map((r) => (
          <path key={r.id} d={r.d} stroke={ROUTE_COLOR} strokeWidth={road * 1.15} />
        ))}
      </g>

      {/* where she has walked */}
      <path ref={trail} fill="none" stroke="#1f2f7a" strokeWidth={road * 0.4} strokeDasharray={`${road * 0.6} ${road * 0.8}`} strokeLinecap="round" />

      {PLACES.map((p, i) => {
        const done = p.flag === null || !!flags[p.flag]
        return (
          <g key={p.id} transform={`translate(${p.x} ${p.z})`}>
            {/* inner group is counter-rotated so labels stay upright when the map turns */}
            <g
              ref={(el) => {
                labels.current[i] = el
              }}
            >
              <circle r={label * 0.5} fill={done ? '#55090a' : '#e8dcc8'} stroke="#2a1010" strokeWidth={label * 0.12} />
              <text x={label * 0.75} y={label * 0.35} className="map-text blood" style={{ fontSize: label }}>
                {p.name}
              </text>
            </g>
          </g>
        )
      })}
    </>
  )
}

interface LoopRefs {
  svg: RefObject<SVGSVGElement | null>
  /** Group that pans and turns the map. */
  world: RefObject<SVGGElement | null>
  dot: RefObject<SVGGElement | null>
  trail: RefObject<SVGPathElement | null>
  labels: RefObject<(SVGGElement | null)[]>
  compass: RefObject<HTMLElement | null>
  status: RefObject<HTMLElement | null>
  dist: RefObject<HTMLElement | null>
}

const deg = (rad: number) => (rad * 180) / Math.PI

/**
 * Moves the map in the DOM every animation frame, from the per-frame `live`
 * values. Nothing here is React state, so the map never causes a re-render.
 *
 * Heading 0 faces north (up on the map) and grows when she turns left.
 * `heading-up` mode (the corner map) turns the whole map by +heading around her,
 * so the way she faces is always up. The full map stays north-up and turns the dot instead.
 */
function useLiveMap(refs: LoopRefs, headingUp: boolean) {
  useEffect(() => {
    let raf = 0
    let lx = NaN
    let lz = NaN
    let lh = NaN
    let trailVersion = -1
    let off: boolean | null = null
    let metres = -1
    const near = newNearest()

    const tick = () => {
      raf = requestAnimationFrame(tick)
      const { x, z, heading } = live
      if (x !== lx || z !== lz || heading !== lh) {
        const turned = heading !== lh
        lx = x
        lz = z
        lh = heading
        const h = deg(heading)
        if (headingUp) {
          refs.world.current?.setAttribute('transform', `rotate(${h.toFixed(1)}) translate(${(-x).toFixed(1)} ${(-z).toFixed(1)})`)
          if (turned) {
            const back = `rotate(${(-h).toFixed(1)})`
            for (const el of refs.labels.current) el?.setAttribute('transform', back)
            if (refs.compass.current) refs.compass.current.style.transform = `rotate(${h.toFixed(1)}deg)`
          }
        } else {
          refs.dot.current?.setAttribute('transform', `translate(${x.toFixed(1)} ${z.toFixed(1)}) rotate(${(-h).toFixed(0)})`)
        }
        const isOff = !ROADS[nearestRoad(x, z, near).road].correct
        const m = Math.round(distanceToGoal(x, z) / 10) * 10
        if (isOff !== off && refs.status.current) {
          off = isOff
          refs.status.current.textContent = isOff ? TEXT_OFF : TEXT_ON
          refs.status.current.dataset.off = isOff ? '1' : '0'
        }
        if (m !== metres && refs.dist.current) {
          metres = m
          refs.dist.current.textContent = `${m} m to go`
        }
      }
      if (live.trailVersion !== trailVersion) {
        trailVersion = live.trailVersion
        refs.trail.current?.setAttribute('d', trailPath(live.trail))
      }
    }
    tick()
    return () => cancelAnimationFrame(raf)
  }, [refs, headingUp])
}

function useRefs(): LoopRefs {
  const svg = useRef<SVGSVGElement>(null)
  const world = useRef<SVGGElement>(null)
  const dot = useRef<SVGGElement>(null)
  const trail = useRef<SVGPathElement>(null)
  const labels = useRef<(SVGGElement | null)[]>([])
  const compass = useRef<HTMLElement>(null)
  const status = useRef<HTMLElement>(null)
  const dist = useRef<HTMLElement>(null)
  return useMemo(() => ({ svg, world, dot, trail, labels, compass, status, dist }), [])
}

/** "You" marker: a blue dot with a cone showing which way she faces. */
function YouDot({ size, dotRef }: { size: number; dotRef?: RefObject<SVGGElement | null> }) {
  return (
    <g ref={dotRef}>
      <path d={`M0 0 L${-size * 1.1} ${-size * 2.6} A${size * 2.8} ${size * 2.8} 0 0 1 ${size * 1.1} ${-size * 2.6} Z`} fill="rgba(42,108,240,0.3)" />
      <circle r={size} fill="#2a6cf0" stroke="#fff" strokeWidth={size * 0.35} />
    </g>
  )
}

/** Small navigation map in the top-left corner. It is centred on her and turns as she turns. */
export function MiniMap() {
  const flags = useGame((s) => s.flags)
  const refs = useRefs()
  useLiveMap(refs, true)
  const half = MINI_SPAN / 2
  return (
    <div className="minimap" aria-label="Live map">
      <Paper seed={404} label="Map">
        <div className="mini-window">
          <svg
            ref={refs.svg}
            className="live-map mini"
            viewBox={`${-half} ${-half} ${MINI_SPAN} ${MINI_SPAN}`}
            role="img"
            aria-label="Map around you. Red is the marked route, green are other roads."
          >
            <g ref={refs.world}>
              <MapLayers road={3.4} label={8} flags={flags} showRain={false} trail={refs.trail} labels={refs.labels} />
            </g>
            <YouDot size={3.2} />
          </svg>
          <span className="compass blood" ref={refs.compass} aria-hidden="true">
            N
          </span>
        </div>
        <div className="map-status">
          <span className="blood" ref={refs.status} data-off="0" aria-live="polite" />
          <span className="blood" ref={refs.dist} />
        </div>
        <div className="map-hint blood">
          <kbd>M</kbd> whole map
        </div>
      </Paper>
    </div>
  )
}

/** The whole route on one sheet, north up. The dot keeps moving behind it. */
export function JourneyMapModal() {
  const flags = useGame((s) => s.flags)
  const close = useGame((s) => s.closeModal)
  const refs = useRefs()
  const box = useRef<HTMLDivElement>(null)
  useLiveMap(refs, false)
  useEffect(() => box.current?.focus(), [])
  const v = FULL_MAP_VIEW
  return (
    <div className="modal" ref={box} tabIndex={-1} role="dialog" aria-label="Map">
      <Paper seed={505} className="sheet map-sheet journey-sheet">
        <svg
          ref={refs.svg}
          className="live-map full"
          viewBox={`${v.x} ${v.z} ${v.w} ${v.h}`}
          role="img"
          aria-label="The whole journey. Red is the marked route, green are other roads."
        >
          <MapLayers road={9} label={24} flags={flags} showRain trail={refs.trail} labels={refs.labels} />
          <YouDot size={9} dotRef={refs.dot} />
        </svg>
        <div className="legend blood">
          <span><i className="swatch" style={{ background: ROUTE_COLOR }} /> Marked route</span>
          <span><i className="swatch" style={{ background: OTHER_COLOR }} /> Other roads</span>
          <span><i className="swatch you" /> You</span>
          <span><i className="swatch rain" /> Rain</span>
        </div>
        <div className="map-status">
          <span className="blood" ref={refs.status} data-off="0" />
          <span className="blood" ref={refs.dist} />
          <span className="blood small">Route: {Math.round(ROUTE_LENGTH)} m</span>
        </div>
        <div className="row">
          <button className="btn" onClick={close}>Fold it up <kbd>Esc</kbd></button>
        </div>
      </Paper>
    </div>
  )
}
