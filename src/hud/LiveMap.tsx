import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties, type KeyboardEvent, type RefObject } from 'react'
import {
  BRIDGE,
  FULL_MAP_VIEW,
  HOUSES,
  LAMPS,
  PLACES,
  RAIN_ZONES,
  RIVER_HALF_WIDTH,
  RIVER_PTS,
  ROADS,
  ROUTE_LENGTH,
  distanceToGoal,
  generateTrees,
  newNearest,
  nearestRoad,
  roadPath,
  woodlandHalfWidth,
  type Place,
} from '../core/journey'
import { newNextLeg, nextLeg } from '../core/nextleg'
import { clampCamera, easeCamera, fitCamera, panBy, scaleBar, viewBoxOf, zoomAt, type Camera } from '../core/mapview'
import { cullCentre, hillMarks, marksNear, treeMarks, wildWoods, type HillMark, type TreeMark, type WildMark } from '../core/mapart'
import { lampLit } from '../core/lamps'
import type { Flags } from '../core/flags'
import { PARCHMENT_RECT, parchmentUrl } from './parchment'
import { cues } from '../state/cues'
import { live } from '../state/live'
import { useGame } from '../state/store'
import { Paper } from './Paper'
import { useFocusTrap } from './focus'

/** The marked route is red, every other road is green. Swap here if the colours should change. */
const ROUTE_COLOR = '#c4161c'
const OTHER_COLOR = '#2f9a45'

/** Metres shown across the corner map. */
const MINI_SPAN = 140
/** Size of pins, labels and the dot on the corner map (map units per pixel of the drawing). */
const MINI_PIN = 0.6

// DRAFT UI wording (not story).
const TEXT_ON = 'On the route'
const TEXT_OFF = 'Off the route'
const TEXT_NEXT = 'Next:' // DRAFT
const TEXT_THROUGH = 'Through:' // DRAFT: she is past the place's pin, and this is the way left to the end of it
const TEXT_ARRIVED = 'You are there' // DRAFT
const TEXT_LOCATE = 'Show where I am' // DRAFT
const TEXT_FIT = 'Whole route' // DRAFT
const TEXT_ZOOM_IN = 'Zoom in' // DRAFT
const TEXT_ZOOM_OUT = 'Zoom out' // DRAFT
const TEXT_HELP = 'Map. Drag to move, scroll to zoom. Arrow keys move it, plus and minus zoom.' // DRAFT

/**
 * Drawn widths on the full map, in screen pixels, and the real widths in metres. A line is
 * never thinner than its pixel width (readable far out) or than the real thing (true close in).
 */
const PX = { route: 5, routeCase: 3.5, road: 3.4, roadCase: 2.6, river: 7, riverBank: 2.4, riverHalo: 12, trail: 2.4, treeMin: 5.5, hillMin: 11, houseMin: 8, lampMin: 13 }
/** Zoom (metres per pixel) below which the fine tree and hill marks are shown too. */
const FINE_MARKS_BELOW_U = 0.8
const REAL = { route: 5, road: 3.6, river: RIVER_HALF_WIDTH * 2 }

/** The corner map has one fixed scale, so its widths are fixed (map units). */
const MINI_WIDTHS = {
  '--route': 3.9,
  '--route-c': 6,
  '--road': 3.4,
  '--road-c': 5.2,
  '--river': 9,
  '--river-c': 10.4,
  '--trail': 1.4,
  '--river-h': 16,
  // smallest tree, hill and house marks (map metres); about 0.68 m per pixel here
  '--tmin': 2.6,
  '--hmin': 5.5,
  '--bmin': 5.5,
  '--lmin': 9,
} as CSSProperties

// Static drawing data, built once.
const WRONG_PATHS = ROADS.filter((r) => !r.correct).map((r) => ({ id: r.id, d: roadPath(r) }))
const ROUTE_PATHS = ROADS.filter((r) => r.correct).map((r) => ({ id: r.id, d: roadPath(r), len: pathLength(r.pts) }))
const WOOD_PATHS = ROADS.map((r) => ({ id: r.id, d: roadPath(r), w: woodlandHalfWidth(r) * 2 })).filter((r) => r.w > 0)
const RIVER_D = RIVER_PTS.map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x.toFixed(1)} ${p.z.toFixed(1)}`).join('')
/** Map pin, tip at (0, 0), head centred at (0, -17), in pixels. */
const PIN_D = 'M0 0C-2.5 -6 -9 -10.5 -9 -17A9 9 0 1 1 9 -17C9 -10.5 2.5 -6 0 0Z'

function pathLength(pts: readonly { x: number; z: number }[]): number {
  let m = 0
  for (let i = 1; i < pts.length; i++) m += Math.hypot(pts[i].x - pts[i - 1].x, pts[i].z - pts[i - 1].z)
  return m
}

/** B10 Section 1 (j1_map): "the route on the map draws once in red from the house". */
const ROUTE_DRAW_MS = 3200

/**
 * Draw the red route from the house to the end, section by section, once (journey slice 10).
 * Only when the map has just been opened for j1_map; static with reduce-motion.
 * `route` holds each section's red line, then (offset by the section count) its dark edge.
 */
function useRouteDraw(route: RefObject<(SVGPathElement | null)[]>) {
  useEffect(() => {
    if (useGame.getState().reduceMotion) return
    // Only in the moment j1_map is set (the flag is set once, so this happens once).
    if (performance.now() - cues.routeDrawAt > 1000) return
    const total = ROUTE_PATHS.reduce((m, r) => m + r.len, 0)
    let delay = 0
    const anims: Animation[] = []
    ROUTE_PATHS.forEach((r, i) => {
      const duration = (ROUTE_DRAW_MS * r.len) / total
      for (const el of [route.current[i], route.current[i + ROUTE_PATHS.length]]) {
        if (!el || typeof el.animate !== 'function') continue
        el.setAttribute('pathLength', '1')
        el.setAttribute('stroke-dasharray', '1 1')
        const a = el.animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { duration, delay, fill: 'both', easing: 'linear' })
        a.onfinish = () => {
          el.removeAttribute('stroke-dasharray')
          el.removeAttribute('pathLength')
          a.cancel()
        }
        anims.push(a)
      }
      delay += duration
    })
    return () => anims.forEach((a) => a.cancel())
  }, [route])
}

function trailPath(t: number[]): string {
  let d = ''
  for (let i = 0; i < t.length; i += 2) d += `${i === 0 ? 'M' : 'L'}${t[i].toFixed(0)} ${t[i + 1].toFixed(0)}`
  return d
}

const isDone = (p: Place, flags: Flags) => p.flag === null || !!flags[p.flag]

interface LayersProps {
  flags: Flags
  showRain: boolean
  trail: RefObject<SVGPathElement | null>
  /** Pin groups. Their transform keeps them upright and at a fixed screen size. */
  labels: RefObject<(SVGGElement | null)[]>
  /** The red route's paths, in travel order, for drawing it once (journey slice 10). */
  route?: RefObject<(SVGPathElement | null)[]>
  /**
   * Draw it as an old inked map: parchment, tree and hill marks, little houses.
   */
  art?: boolean
  /**
   * Only draw the tree and hill marks within MINI_REACH of this point (the corner map, which
   * shows a small window and redraws as she walks). Omit to draw them all (the full map).
   */
  near?: { x: number; z: number }
  /**
   * Fill the land off the roads with these deep woods (`wildWoods`). Only used with `near`:
   * across the whole map it would be thousands of marks.
   */
  wild?: readonly WildMark[] | null
  /** Which street lights burn (the store's fx.lightsOut / fx.lightsOn), to draw them lit or dark. */
  lamps: { out: readonly string[]; on: readonly string[] }
}

/** Corner map culling: grid the centre snaps to, and how far out marks are kept (see the test). */
const MINI_CULL_CELL = 40
const MINI_REACH = 140

interface MapArt {
  trees: TreeMark[]
  hills: HillMark[]
  parchment: string | null
}

let artCache: MapArt | null = null

/** Built the first time a map needs it (it walks every tree once), then kept. */
function mapArt(): MapArt {
  artCache ??= { trees: treeMarks(generateTrees()), hills: hillMarks(), parchment: parchmentUrl() }
  return artCache
}

let wildCache: WildMark[] | null = null

/**
 * The deep woods for the corner map. Building them takes about 200 ms, so it waits for an
 * idle moment instead of holding up the frame the journey starts in. Null until then.
 */
function useWildWoods(): WildMark[] | null {
  const [wild, setWild] = useState(wildCache)
  useEffect(() => {
    if (wild) return
    const run = () => {
      wildCache ??= wildWoods()
      setWild(wildCache)
    }
    if (typeof window.requestIdleCallback === 'function') {
      const id = window.requestIdleCallback(run, { timeout: 4000 })
      return () => window.cancelIdleCallback(id)
    }
    const id = window.setTimeout(run, 1000)
    return () => window.clearTimeout(id)
  }, [wild])
  return wild
}

/**
 * A mark at a world point, sized in metres but never smaller than a few pixels (`--tmin`,
 * `--hmin`, `--bmin`, set for the zoom), so the woods and hills still read when zoomed out.
 * CSS transforms keep this to one variable change per zoom instead of touching every mark.
 */
const markStyle = (x: number, z: number, size: number, min: string): CSSProperties => ({
  transform: `translate(${x.toFixed(1)}px, ${z.toFixed(1)}px) scale(max(var(${min}), ${size.toFixed(2)}))`,
})

/**
 * Inked mark colours. Set as attributes, not CSS: the copies a <use> makes do not match
 * descendant selectors such as `.live-map.full .x`, so CSS colours would not reach them.
 */
const INK = '#3e2d1c'
const MARK = {
  crown: '#e7d6a2',
  hill: 'rgba(236, 219, 172, 0.92)',
  wall: '#d9c08e',
  roof: '#6e3524',
  window: INK,
  lit: '#f4c14a',
  far: '#d8c48e',
  farInk: '#6e5a3c',
  lampOff: '#4a3a28',
}

/** Inked marks in a unit box, drawn once and reused. Strokes stay 1 px at any zoom. */
function ArtDefs() {
  const ink = {
    vectorEffect: 'non-scaling-stroke' as const,
    stroke: INK,
    strokeWidth: 1,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
  }
  return (
    <defs>
      <g id="lm-g-tree">
        <path
          {...ink}
          fill={MARK.crown}
          d="M-0.95 0.15C-1.25 -0.15 -1.05 -0.65 -0.65 -0.7C-0.6 -1.1 -0.05 -1.25 0.25 -0.9C0.65 -1.1 1.15 -0.7 0.95 -0.25C1.25 0 1.05 0.45 0.6 0.42C0.35 0.62 -0.25 0.62 -0.45 0.42C-0.75 0.5 -1.05 0.4 -0.95 0.15Z"
        />
        <path {...ink} fill="none" d="M0.45 -0.55L0.75 -0.3M0.35 -0.2L0.7 0.08M0.15 0.15L0.45 0.38M0.02 0.5L0 0.95" />
      </g>
      <g id="lm-g-dead">
        <path {...ink} fill="none" d="M0 0.95L0 -0.6M0 0.1L-0.5 -0.45M0 -0.2L0.45 -0.75M0 0.4L0.38 0.12M-0.28 -0.17L-0.45 -0.6" />
      </g>
      <g id="lm-g-hill">
        <path fill={MARK.hill} d="M-1 0C-0.7 -0.35 -0.4 -0.95 0 -0.95C0.4 -0.95 0.7 -0.35 1 0Z" />
        <path {...ink} fill="none" d="M-1 0C-0.7 -0.35 -0.4 -0.95 0 -0.95C0.4 -0.95 0.7 -0.35 1 0M0.2 -0.85L0.45 -0.15M0.45 -0.72L0.68 -0.12M0.68 -0.48L0.85 -0.08" />
      </g>
      <g id="lm-g-peak">
        <path fill={MARK.hill} d="M-1 0L-0.25 -1.15L0 -0.9L0.2 -1.25L1 0Z" />
        <path {...ink} fill="none" d="M-1 0L-0.25 -1.15L0 -0.9L0.2 -1.25L1 0M0.2 -1.25L0.15 -0.4L0.35 0M0.45 -0.85L0.5 -0.1M0.68 -0.5L0.72 -0.05" />
      </g>
      {[false, true].map((lit) => (
        <g key={String(lit)} id={lit ? 'lm-g-house-lit' : 'lm-g-house'}>
          <path {...ink} fill={MARK.wall} d="M-0.45 -0.5H0.45V0H-0.45Z" />
          <path {...ink} fill={MARK.roof} d="M-0.58 -0.45L0 -1L0.58 -0.45Z" />
          <path {...ink} fill={lit ? MARK.lit : MARK.window} d="M0.12 -0.36H0.3V-0.18H0.12Z" />
          <path {...ink} fill="none" d="M-0.25 0V-0.24H-0.08V0" />
        </g>
      ))}
      {/* deep woods: a fainter, simpler tree, so the roadside trees still stand out */}
      <g id="lm-g-far">
        <path
          {...ink}
          stroke={MARK.farInk}
          fill={MARK.far}
          d="M-0.9 0.25C-1.2 -0.1 -0.95 -0.6 -0.55 -0.6C-0.45 -1 0.2 -1.05 0.4 -0.7C0.85 -0.8 1.15 -0.3 0.9 0.05C1.05 0.4 0.6 0.55 0.3 0.4C0 0.6 -0.55 0.55 -0.9 0.25Z"
        />
      </g>
      {/* street lights: a post with a lamp head, and a warm glow when it burns */}
      <radialGradient id="lm-glow">
        <stop offset="0" stopColor="rgba(255, 214, 110, 0.85)" />
        <stop offset="0.45" stopColor="rgba(255, 190, 80, 0.35)" />
        <stop offset="1" stopColor="rgba(255, 190, 80, 0)" />
      </radialGradient>
      {[true, false].map((on) => (
        <g key={String(on)} id={on ? 'lm-g-lamp-on' : 'lm-g-lamp-off'}>
          {on && <circle cy={-0.9} r={1.25} fill="url(#lm-glow)" />}
          <path {...ink} fill="none" d="M0 0V-0.72M-0.2 0H0.2" />
          <path {...ink} fill={on ? MARK.lit : MARK.lampOff} d="M-0.22 -0.72H0.22L0.17 -1.08H-0.17Z" />
        </g>
      ))}
      {/* rain: a light wash with slanting strokes */}
      <pattern id="lm-rain-p" width={9} height={9} patternUnits="userSpaceOnUse">
        <rect width={9} height={9} fill="rgba(90, 100, 120, 0.1)" />
        <path d="M1 1L3 4.5M5.5 3.5L7.5 7" fill="none" stroke="rgba(55, 62, 80, 0.42)" strokeWidth={0.8} strokeLinecap="round" />
      </pattern>
    </defs>
  )
}

/**
 * Woods, hills, river, houses, roads, places and the walked trail, in world metres (x east, z south).
 * Everything is drawn from the same data the 3D scene is built from. Line widths come from
 * CSS variables on the <svg>, so zooming changes them without a React render.
 */
function MapLayers({ flags, showRain, trail, labels, route, art = false, near, wild = null, lamps }: LayersProps) {
  const n = ROUTE_PATHS.length
  const nx = near?.x
  const nz = near?.z
  const a = useMemo(() => {
    if (!art) return null
    const all = mapArt()
    if (nx === undefined || nz === undefined) return { ...all, wild: [] }
    return {
      ...all,
      trees: marksNear(all.trees, nx, nz, MINI_REACH),
      hills: marksNear(all.hills, nx, nz, MINI_REACH),
      wild: wild ? marksNear(wild, nx, nz, MINI_REACH) : [],
    }
  }, [art, nx, nz, wild])
  const R = PARCHMENT_RECT
  return (
    <>
      {a && <ArtDefs />}
      <rect x={R.x} y={R.z} width={R.w} height={R.h} className="lm-land" />
      {a?.parchment && <image href={a.parchment} x={R.x} y={R.z} width={R.w} height={R.h} preserveAspectRatio="none" />}

      {/* the woods' extent: one group opacity, so overlapping bands do not darken */}
      <g className="lm-wood" opacity={a ? 0.2 : 0.42} fill="none" strokeLinecap="round" strokeLinejoin="round">
        {WOOD_PATHS.map((r) => (
          <path key={r.id} d={r.d} strokeWidth={r.w} />
        ))}
      </g>

      {a && a.wild.length > 0 && (
        <g className="lm-wild">
          {a.wild.map((t, i) => (
            <use key={i} href="#lm-g-far" style={markStyle(t.x, t.z, t.r, '--tmin')} />
          ))}
        </g>
      )}

      {a && (
        <g className="lm-hills">
          {a.hills.map((h, i) => (
            <use
              key={i}
              href={h.peak ? '#lm-g-peak' : '#lm-g-hill'}
              className={h.fine ? 'lm-fine' : undefined}
              style={markStyle(h.x, h.z, h.r, '--hmin')}
            />
          ))}
        </g>
      )}

      {showRain && (
        <g className="lm-rain">
          {RAIN_ZONES.map((z, i) => (
            <circle key={i} cx={z.x} cy={z.z} r={z.r + z.fade * 0.35} fill={a ? 'url(#lm-rain-p)' : undefined} />
          ))}
        </g>
      )}

      {a && <path d={RIVER_D} className="lm-river-h" />}
      <path d={RIVER_D} className="lm-river-c" />
      <path d={RIVER_D} className="lm-river" />
      {a && <path d={RIVER_D} className="lm-river-ripple" />}

      {a && (
        <g className="lm-trees">
          {a.trees.map((t, i) => (
            <use
              key={i}
              href={t.dead ? '#lm-g-dead' : '#lm-g-tree'}
              className={t.fine ? 'lm-fine' : undefined}
              style={markStyle(t.x, t.z, t.r, '--tmin')}
            />
          ))}
        </g>
      )}

      {a ? (
        <g className="lm-house-marks">
          {HOUSES.map((h) => (
            <use key={h.id} href={h.lit ? '#lm-g-house-lit' : '#lm-g-house'} style={markStyle(h.x, h.z + h.d / 2, h.w * 1.15, '--bmin')} />
          ))}
        </g>
      ) : (
        <g className="lm-houses">
          {HOUSES.map((h) => (
            <rect key={h.id} x={h.x - h.w / 2} y={h.z - h.d / 2} width={h.w} height={h.d} rx={0.6} data-lit={h.lit ? '1' : '0'} />
          ))}
        </g>
      )}

      {/* wrong roads first so the marked route lies on top */}
      <g fill="none" strokeLinecap="round" strokeLinejoin="round">
        {WRONG_PATHS.map((r) => (
          <path key={`c-${r.id}`} d={r.d} className="lm-road-c" />
        ))}
        {WRONG_PATHS.map((r) => (
          <path key={r.id} d={r.d} className="lm-road" stroke={OTHER_COLOR} />
        ))}
        {ROUTE_PATHS.map((r, i) => (
          <path
            key={`c-${r.id}`}
            ref={(el) => {
              if (route) route.current[i + n] = el
            }}
            d={r.d}
            className="lm-route-c"
          />
        ))}
        {ROUTE_PATHS.map((r, i) => (
          <path
            key={r.id}
            ref={(el) => {
              if (route) route.current[i] = el
            }}
            d={r.d}
            className="lm-route"
            stroke={ROUTE_COLOR}
          />
        ))}
      </g>

      {/* street lights, lit or dark as they are in the world right now */}
      <g className="lm-lamps">
        {LAMPS.map((l) =>
          a ? (
            <use
              key={l.id}
              href={lampLit(l, flags, lamps.out, lamps.on) ? '#lm-g-lamp-on' : '#lm-g-lamp-off'}
              style={markStyle(l.x, l.z, 3.2, '--lmin')}
            />
          ) : (
            <circle key={l.id} cx={l.x} cy={l.z} r={1.4} data-lit={lampLit(l, flags, lamps.out, lamps.on) ? '1' : '0'} />
          ),
        )}
      </g>

      <rect className="lm-bridge" x={BRIDGE.x0} y={BRIDGE.z - BRIDGE.halfWidth} width={BRIDGE.x1 - BRIDGE.x0} height={BRIDGE.halfWidth * 2} />

      {/* where she has walked */}
      <path ref={trail} className="lm-trail" />

      {PLACES.map((p, i) => {
        const done = isDone(p, flags)
        return (
          <g key={p.id} transform={`translate(${p.x} ${p.z})`}>
            <g
              ref={(el) => {
                labels.current[i] = el
              }}
              className={`lm-pin${done ? ' done' : ''}${p.id === 'final' ? ' goal' : ''}`}
            >
              <path d={PIN_D} />
              <circle cy={-17} r={3.4} className="lm-pin-eye" />
              <text x={12} y={-11} className="map-text blood lm-label">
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
  /** Group that pans and turns the corner map. */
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
 * Every animation frame, updates the parts both maps share from the per-frame `live` values:
 * the on/off-route status, metres to go and the walked trail. Nothing here is React state,
 * so the map never causes a re-render.
 *
 * Heading 0 faces north (up on the map) and grows when she turns left.
 * `follow` (the corner map) also keeps the map centred on her. Both maps stay north up;
 * only her dot's cone turns, so turning the camera never spins the map.
 */
function useLiveMap(refs: LoopRefs, follow: boolean) {
  useEffect(() => {
    let raf = 0
    let lx = NaN
    let lz = NaN
    let lh = NaN
    let trailVersion = -1
    let off: boolean | null = null
    let metres = -1
    const near = newNearest()
    if (follow) for (const el of refs.labels.current) el?.setAttribute('transform', `scale(${MINI_PIN})`)

    const tick = () => {
      raf = requestAnimationFrame(tick)
      const { x, z, heading } = live
      if (x !== lx || z !== lz || heading !== lh) {
        const moved = x !== lx || z !== lz
        const turned = heading !== lh
        lx = x
        lz = z
        lh = heading
        if (follow) {
          if (moved) refs.world.current?.setAttribute('transform', `translate(${(-x).toFixed(1)} ${(-z).toFixed(1)})`)
          if (turned) refs.dot.current?.setAttribute('transform', `rotate(${(-deg(heading)).toFixed(0)}) scale(${MINI_PIN})`)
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
  }, [refs, follow])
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

/** "You" marker, in pixels: a blue dot in a soft halo, with a cone showing which way she faces. */
function YouDot({ dotRef, transform }: { dotRef?: RefObject<SVGGElement | null>; transform?: string }) {
  return (
    <g ref={dotRef} transform={transform} className="lm-you">
      <circle r={20} className="lm-you-halo" />
      <path d="M0 0L-10 -27A29 29 0 0 1 10 -27Z" className="lm-you-cone" />
      <circle r={7.5} className="lm-you-dot" />
    </g>
  )
}

/** The street lights' state from the store. It changes only when a reaction puts lights out or on. */
function useLampState() {
  const out = useGame((s) => s.fx.lightsOut)
  const on = useGame((s) => s.fx.lightsOn)
  return useMemo(() => ({ out, on }), [out, on])
}

/**
 * Her position snapped to MINI_CULL_CELL, as React state. It changes only when she crosses
 * into another cell (every 40 m or so), so the corner map re-renders rarely, never per frame.
 */
function useCullCentre() {
  const [c, setC] = useState(() => cullCentre(live.x, live.z, MINI_CULL_CELL))
  useEffect(() => {
    let raf = 0
    let cx = c.x
    let cz = c.z
    const tick = () => {
      raf = requestAnimationFrame(tick)
      const x = Math.round(live.x / MINI_CULL_CELL) * MINI_CULL_CELL
      const z = Math.round(live.z / MINI_CULL_CELL) * MINI_CULL_CELL
      if (x !== cx || z !== cz) {
        cx = x
        cz = z
        setC({ x, z })
      }
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
    // Runs once: the loop keeps its own copy of the cell; the first value only seeds it.
  }, []) // eslint-disable-line react-hooks/exhaustive-deps
  return c
}

/** Small navigation map in the top-left corner. It is centred on her and stays north up. */
export function MiniMap() {
  const flags = useGame((s) => s.flags)
  const refs = useRefs()
  const lamps = useLampState()
  const wild = useWildWoods()
  useLiveMap(refs, true)
  const near = useCullCentre()
  const half = MINI_SPAN / 2
  return (
    <div className="minimap" aria-label="Live map">
      <Paper seed={404} label="Map">
        <div className="mini-window">
          <svg
            ref={refs.svg}
            className="live-map mini art"
            style={MINI_WIDTHS}
            viewBox={`${-half} ${-half} ${MINI_SPAN} ${MINI_SPAN}`}
            role="img"
            aria-label="Map around you. Red is the marked route, green are other roads."
          >
            <g ref={refs.world}>
              <MapLayers flags={flags} showRain={false} art near={near} wild={wild} lamps={lamps} trail={refs.trail} labels={refs.labels} />
            </g>
            <YouDot dotRef={refs.dot} transform={`scale(${MINI_PIN})`} />
          </svg>
          {/* the map is north up, so N sits fixed at the top */}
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

// ------------------------------------------------------------ full map camera

interface CamUi {
  scaleBar: RefObject<HTMLElement | null>
  scaleText: RefObject<HTMLElement | null>
  next: RefObject<HTMLElement | null>
}

interface CamState {
  w: number
  h: number
  cam: Camera
  to: Camera
  /** Easing toward `to` (a button press, double-click or following her). */
  moving: boolean
  follow: boolean
  dirty: boolean
  lastU: number
  flags: Flags
}

const copyCam = (from: Camera, to: Camera) => {
  to.cx = from.cx
  to.cz = from.cz
  to.u = from.u
}

/** Widths for the current zoom, as CSS variables on the map's <svg>. */
function applyWidths(svg: SVGSVGElement, u: number) {
  const route = Math.max(PX.route * u, REAL.route)
  const road = Math.max(PX.road * u, REAL.road)
  const river = Math.max(PX.river * u, REAL.river)
  const s = svg.style
  s.setProperty('--route', route.toFixed(2))
  s.setProperty('--route-c', (route + PX.routeCase * u).toFixed(2))
  s.setProperty('--road', road.toFixed(2))
  s.setProperty('--road-c', (road + PX.roadCase * u).toFixed(2))
  s.setProperty('--river', river.toFixed(2))
  s.setProperty('--river-c', (river + PX.riverBank * u).toFixed(2))
  s.setProperty('--trail', (PX.trail * u).toFixed(2))
  s.setProperty('--river-h', (river + PX.riverHalo * u).toFixed(2))
  // Smallest drawn size of tree, hill and house marks (map metres), so they read far out.
  s.setProperty('--tmin', (PX.treeMin * u).toFixed(2))
  s.setProperty('--hmin', (PX.hillMin * u).toFixed(2))
  s.setProperty('--bmin', (PX.houseMin * u).toFixed(2))
  s.setProperty('--lmin', (PX.lampMin * u).toFixed(2))
  // Far out, only the sparse marks show, so the woods and hills do not clot together.
  svg.dataset.detail = u > FINE_MARKS_BELOW_U ? 'far' : 'near'
}

/**
 * Pan and zoom for the full map, like a phone map: drag to move, wheel or pinch to zoom about
 * the pointer, double-click to zoom in, buttons to zoom, find her and show the whole route.
 * Camera values live in a ref and reach the DOM in one animation-frame loop.
 */
function useMapCamera(refs: LoopRefs, ui: CamUi, flags: Flags, follow: boolean, setFollow: (on: boolean) => void) {
  const st = useRef<CamState>({
    w: 0,
    h: 0,
    cam: { cx: 0, cz: 0, u: 1 },
    to: { cx: 0, cz: 0, u: 1 },
    moving: false,
    follow: false,
    dirty: true,
    lastU: -1,
    flags,
  })

  useEffect(() => {
    st.current.flags = flags
  }, [flags])

  useEffect(() => {
    const s = st.current
    s.follow = follow
    if (follow) {
      s.to.u = Math.min(s.cam.u, 0.45)
      s.moving = true
    }
  }, [follow])

  // Size, frame loop and pointer input.
  useEffect(() => {
    const svg = refs.svg.current
    if (!svg) return
    const s = st.current

    const resize = () => {
      const w = svg.clientWidth
      const h = svg.clientHeight
      if (w === 0 || h === 0) return
      const first = s.w === 0
      s.w = w
      s.h = h
      if (first) {
        fitCamera(FULL_MAP_VIEW, w, h, s.cam)
        copyCam(s.cam, s.to)
      }
      clampCamera(s.cam, w, h)
      clampCamera(s.to, w, h)
      s.lastU = -1
      s.dirty = true
    }
    const ro = new ResizeObserver(resize)
    ro.observe(svg)
    resize()

    let raf = 0
    let last = performance.now()
    let lx = NaN
    let lz = NaN
    let lh = NaN
    let nextIdx = -2
    let nextM = -1
    let nextInside = false
    let nextFlags: Flags | null = null
    const legScratch = newNextLeg()

    const tick = (now: number) => {
      raf = requestAnimationFrame(tick)
      const dt = Math.min(0.1, (now - last) / 1000)
      last = now
      if (s.w === 0) return
      const { x, z, heading } = live

      if (s.follow) {
        s.to.cx = x
        s.to.cz = z
        s.moving = true
      }
      if (s.moving) {
        const k = useGame.getState().reduceMotion ? 1 : 1 - Math.exp(-dt * 9)
        if (easeCamera(s.cam, s.to, k)) s.moving = false
        s.dirty = true
      }

      let dotDirty = x !== lx || z !== lz || heading !== lh
      if (s.dirty) {
        s.dirty = false
        svg.setAttribute('viewBox', viewBoxOf(s.cam, s.w, s.h))
        if (s.cam.u !== s.lastU) {
          s.lastU = s.cam.u
          applyWidths(svg, s.cam.u)
          const pin = `scale(${s.cam.u.toFixed(3)})`
          for (const el of refs.labels.current) el?.setAttribute('transform', pin)
          const bar = scaleBar(s.cam.u, 110)
          if (ui.scaleBar.current) ui.scaleBar.current.style.width = `${bar.px.toFixed(0)}px`
          if (ui.scaleText.current) ui.scaleText.current.textContent = bar.metres >= 1000 ? `${bar.metres / 1000} km` : `${bar.metres} m`
          dotDirty = true
        }
      }

      if (dotDirty) {
        lx = x
        lz = z
        lh = heading
        refs.dot.current?.setAttribute(
          'transform',
          `translate(${x.toFixed(1)} ${z.toFixed(1)}) rotate(${(-deg(heading)).toFixed(0)}) scale(${s.cam.u.toFixed(3)})`,
        )
        // The next place still to get past, and how far on the route it is (see core/nextleg.ts).
        const leg = nextLeg(x, z, s.flags, legScratch)
        const idx = leg.index
        const m = Math.round(leg.metres / 10) * 10
        if ((idx !== nextIdx || m !== nextM || leg.inside !== nextInside || s.flags !== nextFlags) && ui.next.current) {
          nextIdx = idx
          nextM = m
          nextInside = leg.inside
          nextFlags = s.flags
          ui.next.current.textContent =
            idx < 0 ? TEXT_ARRIVED : `${leg.inside ? TEXT_THROUGH : TEXT_NEXT} ${PLACES[idx].name} · ${m} m`
        }
      }
    }
    raf = requestAnimationFrame(tick)

    // ---- pointer input
    const pts = new Map<number, { x: number; y: number }>()
    let pinch = 0
    const local = (e: { clientX: number; clientY: number }, out: { x: number; y: number }) => {
      const r = svg.getBoundingClientRect()
      out.x = e.clientX - r.left
      out.y = e.clientY - r.top
      return out
    }
    const tmp = { x: 0, y: 0 }
    const stopFlying = () => {
      s.moving = false
      copyCam(s.cam, s.to)
    }
    const stopFollowing = () => {
      if (s.follow) {
        s.follow = false
        setFollow(false)
      }
    }
    const pinchSpan = () => {
      let i = 0
      let ax = 0
      let ay = 0
      let bx = 0
      let by = 0
      for (const p of pts.values()) {
        if (i === 0) {
          ax = p.x
          ay = p.y
        } else if (i === 1) {
          bx = p.x
          by = p.y
        }
        i++
      }
      tmp.x = (ax + bx) / 2
      tmp.y = (ay + by) / 2
      return Math.hypot(bx - ax, by - ay)
    }

    const onDown = (e: PointerEvent) => {
      if (e.button !== 0) return
      svg.setPointerCapture(e.pointerId)
      pts.set(e.pointerId, local(e, { x: 0, y: 0 }))
      pinch = pts.size === 2 ? pinchSpan() : 0
      stopFlying()
      svg.classList.add('grabbing')
    }
    const onMove = (e: PointerEvent) => {
      const p = pts.get(e.pointerId)
      if (!p) return
      local(e, tmp)
      const nx = tmp.x
      const ny = tmp.y
      if (pts.size === 1) {
        if (nx === p.x && ny === p.y) return
        stopFollowing()
        panBy(s.cam, nx - p.x, ny - p.y, s.w, s.h)
        p.x = nx
        p.y = ny
      } else if (pts.size === 2) {
        p.x = nx
        p.y = ny
        const span = pinchSpan()
        if (pinch > 0 && span > 0) zoomAt(s.cam, pinch / span, tmp.x, tmp.y, s.w, s.h)
        pinch = span
      }
      copyCam(s.cam, s.to)
      s.dirty = true
    }
    const onUp = (e: PointerEvent) => {
      pts.delete(e.pointerId)
      pinch = pts.size === 2 ? pinchSpan() : 0
      if (pts.size === 0) svg.classList.remove('grabbing')
    }
    const onWheel = (e: WheelEvent) => {
      e.preventDefault()
      const step = e.deltaMode === 1 ? 0.06 : e.deltaMode === 2 ? 1 : 0.0018
      const f = Math.exp(Math.max(-1, Math.min(1, e.deltaY * step)))
      stopFlying()
      // While following her, zoom about her (the centre) so she stays in view.
      if (s.follow) zoomAt(s.cam, f, s.w / 2, s.h / 2, s.w, s.h)
      else {
        local(e, tmp)
        zoomAt(s.cam, f, tmp.x, tmp.y, s.w, s.h)
      }
      copyCam(s.cam, s.to)
      s.dirty = true
    }
    const onDbl = (e: MouseEvent) => {
      local(e, tmp)
      copyCam(s.cam, s.to)
      zoomAt(s.to, 0.5, tmp.x, tmp.y, s.w, s.h)
      s.moving = true
    }

    svg.addEventListener('pointerdown', onDown)
    svg.addEventListener('pointermove', onMove)
    svg.addEventListener('pointerup', onUp)
    svg.addEventListener('pointercancel', onUp)
    svg.addEventListener('wheel', onWheel, { passive: false })
    svg.addEventListener('dblclick', onDbl)
    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
      svg.removeEventListener('pointerdown', onDown)
      svg.removeEventListener('pointermove', onMove)
      svg.removeEventListener('pointerup', onUp)
      svg.removeEventListener('pointercancel', onUp)
      svg.removeEventListener('wheel', onWheel)
      svg.removeEventListener('dblclick', onDbl)
    }
  }, [refs, ui, setFollow])

  /** Ease to a new view (or jump with reduce-motion, in the frame loop). */
  const flyTo = useCallback((cx: number, cz: number, u: number) => {
    const s = st.current
    s.to.cx = cx
    s.to.cz = cz
    s.to.u = u
    clampCamera(s.to, s.w, s.h)
    s.moving = true
  }, [])

  return useMemo(
    () => ({
      zoom(f: number) {
        const s = st.current
        copyCam(s.moving ? s.to : s.cam, s.to)
        zoomAt(s.to, f, s.w / 2, s.h / 2, s.w, s.h)
        s.moving = true
      },
      pan(dx: number, dy: number) {
        const s = st.current
        if (s.follow) {
          s.follow = false
          setFollow(false)
        }
        copyCam(s.moving ? s.to : s.cam, s.to)
        panBy(s.to, dx, dy, s.w, s.h)
        s.moving = true
      },
      fit() {
        const s = st.current
        if (s.follow) setFollow(false)
        s.follow = false
        const c = fitCamera(FULL_MAP_VIEW, s.w, s.h, { cx: 0, cz: 0, u: 1 })
        flyTo(c.cx, c.cz, c.u)
      },
      place(p: Place) {
        const s = st.current
        if (s.follow) setFollow(false)
        s.follow = false
        flyTo(p.x, p.z - 30 * Math.min(s.cam.u, 0.4), Math.min(s.cam.u, 0.4))
      },
    }),
    [flyTo, setFollow],
  )
}

/** The whole route on one sheet, north up, with pan and zoom. The dot keeps moving behind it. */
export function JourneyMapModal() {
  const flags = useGame((s) => s.flags)
  const close = useGame((s) => s.closeModal)
  const lamps = useLampState()
  const refs = useRefs()
  const box = useRef<HTMLDivElement>(null)
  const route = useRef<(SVGPathElement | null)[]>([])
  const scaleBarRef = useRef<HTMLElement>(null)
  const scaleText = useRef<HTMLElement>(null)
  const next = useRef<HTMLDivElement>(null)
  const ui = useMemo(() => ({ scaleBar: scaleBarRef, scaleText, next }), [])
  const [follow, setFollow] = useState(false)
  const nav = useMapCamera(refs, ui, flags, follow, setFollow)
  useLiveMap(refs, false)
  useRouteDraw(route)
  useFocusTrap(box)

  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const step = 90
    switch (e.key) {
      case 'ArrowLeft':
        nav.pan(step, 0)
        break
      case 'ArrowRight':
        nav.pan(-step, 0)
        break
      case 'ArrowUp':
        nav.pan(0, step)
        break
      case 'ArrowDown':
        nav.pan(0, -step)
        break
      case '+':
      case '=':
        nav.zoom(0.5)
        break
      case '-':
      case '_':
        nav.zoom(2)
        break
      default:
        return
    }
    e.preventDefault()
  }

  return (
    <div className="modal" ref={box} tabIndex={-1} role="dialog" aria-label="Map">
      <Paper seed={505} className="sheet map-sheet journey-sheet">
        <div className="gmap">
          <div className="gmap-chips" role="toolbar" aria-label="Places">
            {PLACES.map((p) => (
              <button key={p.id} className="gchip blood" data-done={isDone(p, flags) ? '1' : '0'} onClick={() => nav.place(p)}>
                {p.name}
              </button>
            ))}
          </div>

          <div className="gmap-view" tabIndex={0} role="group" aria-label={TEXT_HELP} onKeyDown={onKey}>
            <svg ref={refs.svg} className="live-map full art" role="img" aria-label="The whole journey. Red is the marked route, green are other roads.">
              <MapLayers flags={flags} showRain art lamps={lamps} trail={refs.trail} labels={refs.labels} route={route} />
              <YouDot dotRef={refs.dot} />
            </svg>

            {/* compass rose; the map is always north up */}
            <svg className="gmap-compass" viewBox="-40 -46 80 86" width="68" height="74" aria-hidden="true">
              <circle r={25} className="rose-ring" />
              <circle r={20} className="rose-ring thin" />
              <path d="M0 -30L5 -5L30 0L5 5L0 30L-5 5L-30 0L-5 -5Z" className="rose-back" />
              <path d="M-14 -14L0 -4L14 -14L4 0L14 14L0 4L-14 14L-4 0Z" className="rose-back thin" />
              <path d="M0 -32L6 0H-6Z" className="rose-north" />
              <path d="M0 32L6 0H-6Z" className="rose-south" />
              <circle r={2.4} className="rose-pin" />
              <text y={-35} className="rose-n">N</text>
            </svg>

            <div className="gmap-ctrls">
              <button className={`gbtn${follow ? ' on' : ''}`} aria-pressed={follow} aria-label={TEXT_LOCATE} title={TEXT_LOCATE} onClick={() => setFollow(!follow)}>
                <svg viewBox="-12 -12 24 24" width="22" height="22" aria-hidden="true">
                  <circle r={6} fill="none" stroke="currentColor" strokeWidth={2.2} />
                  <circle r={2.6} fill="currentColor" />
                  <path d="M0 -11V-7M0 7V11M-11 0H-7M7 0H11" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" />
                </svg>
              </button>
              <button className="gbtn" aria-label={TEXT_FIT} title={TEXT_FIT} onClick={nav.fit}>
                <svg viewBox="-12 -12 24 24" width="22" height="22" aria-hidden="true">
                  <path d="M-9 -3V-9H-3M3 -9H9V-3M9 3V9H3M-3 9H-9V3" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </button>
              <div className="gbtn-stack">
                {/* drawn icons: the hand font has no minus sign */}
                <button className="gbtn" aria-label={TEXT_ZOOM_IN} title={TEXT_ZOOM_IN} onClick={() => nav.zoom(0.5)}>
                  <svg viewBox="-12 -12 24 24" width="20" height="20" aria-hidden="true">
                    <path d="M-8 0H8M0 -8V8" stroke="currentColor" strokeWidth={2.6} strokeLinecap="round" />
                  </svg>
                </button>
                <button className="gbtn" aria-label={TEXT_ZOOM_OUT} title={TEXT_ZOOM_OUT} onClick={() => nav.zoom(2)}>
                  <svg viewBox="-12 -12 24 24" width="20" height="20" aria-hidden="true">
                    <path d="M-8 0H8" stroke="currentColor" strokeWidth={2.6} strokeLinecap="round" />
                  </svg>
                </button>
              </div>
            </div>

            <div className="gmap-scale blood" aria-hidden="true">
              <span ref={scaleText} />
              <i ref={scaleBarRef} />
            </div>
          </div>
        </div>

        <div className="gmap-card">
          <div className="gmap-next blood" ref={next} />
          <div className="map-status">
            <span className="blood" ref={refs.status} data-off="0" />
            <span className="blood" ref={refs.dist} />
            <span className="blood small">Route: {Math.round(ROUTE_LENGTH)} m</span>
          </div>
        </div>
        <div className="legend blood">
          <span><i className="swatch" style={{ background: ROUTE_COLOR }} /> Marked route</span>
          <span><i className="swatch" style={{ background: OTHER_COLOR }} /> Other roads</span>
          <span><i className="swatch you" /> You</span>
          <span><i className="swatch rain" /> Rain</span>
          <span><i className="swatch wood" /> Woods</span>
          <span><i className="swatch house" /> Houses</span>
          <span><i className="swatch lamp" /> Street lights</span>
        </div>
        <div className="row">
          <button className="btn" onClick={close}>Fold it up <kbd>Esc</kbd></button>
        </div>
      </Paper>
    </div>
  )
}
