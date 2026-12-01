/**
 * The mix groups (task 3.2, requirements 10.5 and 12.3). Pure: no Howler, no DOM.
 *
 * Which sounds are music and which are effects is a judgement, not something the story decides:
 *  - music: the beds that fill a place and carry its mood. The rain, the drone, and the dripping in
 *    the Keeper's Way (a loop that is only there to make the tunnel feel like one).
 *  - effects: everything else. One-shots, journey cues, stage sounds, the stinger, voices, knocks,
 *    the telephone and the well's hum. The telephone and the well hum are loops, but they are
 *    things in the world that the player can place and walk toward, so they follow the effects
 *    slider, not the music one.
 *
 * A sound's loudness is its own base level times its group's volume. The master volume and the
 * limiter come after, in src/audio/audio.ts, and are not part of this math.
 */
import type { SoundName } from './soundspace'

export type MixGroup = 'music' | 'effects'

const MUSIC: ReadonlySet<SoundName> = new Set<SoundName>(['rain', 'drone', 'drips'])

/** The group a generated sound belongs to. */
export function mixGroupOf(name: SoundName): MixGroup {
  return MUSIC.has(name) ? 'music' : 'effects'
}

/** A group volume as a safe number: 0..1, with anything that is not a finite number counting as full. */
export function groupVolume(v: number): number {
  return typeof v === 'number' && Number.isFinite(v) ? Math.min(1, Math.max(0, v)) : 1
}

/** The volume to give a sound whose own level is `base`, in a group set to `group`. Always 0..1. */
export function groupGain(base: number, group: number): number {
  const b = typeof base === 'number' && Number.isFinite(base) ? Math.min(1, Math.max(0, base)) : 0
  return b * groupVolume(group)
}
