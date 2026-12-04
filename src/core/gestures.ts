/**
 * Staged moments: short things the hero does by herself while the player watches, before the
 * result of an interaction happens. Pure TypeScript: no react, three or DOM.
 *
 * - `hollow`: she steps up to the hollow oak, crouches and leans her head into the dark,
 *   puts a hand in, draws the slate out and holds it up. Then the reader opens.
 * - `overlook`: she turns to face the lit valley and the camera swings over her shoulder to
 *   look at it (the valley is about 200 m away, beyond the normal draw distance).
 *
 * Nothing here is story: it is staging for interactions the story already has
 * (`j3_hollow`, `j6_view`). With reduce-motion on, no gesture runs and the result is instant.
 */

import { INTERACT_POS } from './content'
import { nearestRoad, newNearest } from './journey'

export type GestureId = 'hollow' | 'overlook'

export interface GestureDef {
  readonly id: GestureId
  /** Seconds the hero is held in the gesture (input is off). */
  readonly totalS: number
  /** Seconds in when the interaction's flag and world reaction happen. */
  readonly applyAtS: number
  /** Seconds in when its panel (the reader or the map) opens. Never before `applyAtS`. */
  readonly openAtS: number
}

export const GESTURES: Readonly<Record<GestureId, GestureDef>> = {
  hollow: { id: 'hollow', totalS: 4.2, applyAtS: 4.2, openAtS: 4.2 },
  overlook: { id: 'overlook', totalS: 6, applyAtS: 1.2, openAtS: 6 },
}

/** Which interactable starts which gesture. */
export const GESTURE_OF: Readonly<Record<string, GestureId>> = {
  j3_hollow: 'hollow',
  j6_view: 'overlook',
}

/** Where the lit valley is (the festival glow's centre, `FestivalGlow` in JourneyEvents.tsx). */
export const VALLEY = { x: 608, z: -1125 }

/** The pose written by `gesturePose`. One object is reused every frame. */
export interface GesturePose {
  /** 0..1: how far she has stepped in toward what she is reaching for. */
  step: number
  /** 0..1: how low she crouches. */
  crouch: number
  /** 0..1: how far she leans forward, head first. */
  lean: number
  /** 0..1: her hand is reaching in (the built-in figure's arm). */
  reach: number
  /** 0..1: the slate has come out of the hollow and is held up in front of her. */
  hold: number
  /** 0..1: the camera looks out over her shoulder at the valley. */
  look: number
  /** True once the whole gesture has played. */
  done: boolean
}

export const newGesturePose = (): GesturePose => ({ step: 0, crouch: 0, lean: 0, reach: 0, hold: 0, look: 0, done: false })

const clamp01 = (n: number) => (n < 0 ? 0 : n > 1 ? 1 : n)
const smooth = (n: number) => n * n * (3 - 2 * n)
/** A smooth rise from 0 at `a` to 1 at `b`. */
const rise = (t: number, a: number, b: number) => smooth(clamp01((t - a) / (b - a)))
/** A smooth up and down: 0 before `a`, 1 from `b` to `c`, 0 again at `d`. */
const pulse = (t: number, a: number, b: number, c: number, d: number) => rise(t, a, b) * (1 - rise(t, c, d))

const nearScratch = newNearest()

/**
 * The way she faces at the hollow oak. The trunk stands behind the prompt, on the side away from
 * the road, so she faces directly away from the nearest road (the oak is turned the same way in
 * JourneyDressing.tsx, `faceRoad`). Reuses one scratch object, so it allocates nothing.
 */
export function hollowHeading(): number {
  const p = INTERACT_POS.j3_tree
  const n = nearestRoad(p.x, p.z, nearScratch)
  return Math.atan2(n.x - p.x, n.z - p.z)
}

/** The heading (0 faces north, negative z, like the player) that faces from (ax, az) to (bx, bz). */
export function headingTo(ax: number, az: number, bx: number, bz: number): number {
  return Math.atan2(-(bx - ax), -(bz - az))
}

/**
 * The pose of gesture `id` at `t` seconds. Writes into `out` and returns it.
 *
 * hollow: 0 to 0.6 s she steps in, 0.5 to 1.5 s she crouches and leans her head into the hollow,
 * 1 to 1.6 s the hand goes in, 2.3 to 3.4 s the slate rises into her hands, 2.4 to 3.2 s she
 * straightens, 3.0 to 3.8 s she steps back, and she holds the slate up until 4.2 s.
 */
export function gesturePose(id: GestureId, t: number, out: GesturePose): GesturePose {
  const total = GESTURES[id].totalS
  out.done = t >= total
  out.step = 0
  out.crouch = 0
  out.lean = 0
  out.reach = 0
  out.hold = 0
  out.look = 0
  if (id === 'hollow') {
    out.step = pulse(t, 0, 0.6, 3.0, 3.8)
    out.crouch = pulse(t, 0.5, 1.5, 2.4, 3.2)
    out.lean = pulse(t, 0.5, 1.5, 2.4, 3.2)
    out.reach = pulse(t, 1.0, 1.6, 2.6, 3.2)
    out.hold = rise(t, 2.3, 3.4)
  } else {
    out.look = pulse(t, 0.2, 1.4, 4.6, total)
  }
  return out
}
