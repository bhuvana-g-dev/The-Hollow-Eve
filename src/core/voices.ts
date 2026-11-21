/**
 * How many one-shot sounds may play at once (requirement 10.9). Pure TypeScript.
 *
 * Given the voices already playing, decide whether a new one may start, and which old one
 * to stop to make room. The oldest voice is stolen: first within the same group (so a run
 * of the same sound never piles up), then overall.
 */

export interface VoiceSlot {
  group: string
  /** When it started, on any increasing clock. */
  startedAt: number
}

export interface VoiceCaps {
  /** Most voices playing at once, across all groups. */
  total: number
  /** Most voices of one group playing at once. */
  perGroup: number
}

export interface VoiceDecision {
  play: boolean
  /** Index in `active` of the voice to stop first, or -1 for none. */
  steal: number
}

export const VOICE_CAPS: VoiceCaps = { total: 8, perGroup: 2 }

function oldest(active: readonly VoiceSlot[], group: string | null): number {
  let best = -1
  for (let i = 0; i < active.length; i++) {
    const v = active[i]
    if (group !== null && v.group !== group) continue
    if (best < 0 || v.startedAt < active[best].startedAt) best = i
  }
  return best
}

export function admitVoice(active: readonly VoiceSlot[], group: string, caps: VoiceCaps = VOICE_CAPS): VoiceDecision {
  if (caps.total < 1 || caps.perGroup < 1) return { play: false, steal: -1 }
  let inGroup = 0
  for (const v of active) if (v.group === group) inGroup++
  if (inGroup >= caps.perGroup) return { play: true, steal: oldest(active, group) }
  if (active.length >= caps.total) return { play: true, steal: oldest(active, null) }
  return { play: true, steal: -1 }
}
