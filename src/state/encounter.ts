/**
 * Per-frame state of the Stage 6 encounter (the Lamplighter). Plain mutable objects on
 * purpose: they change every frame, so they must never live in React state. The store
 * only hears about rare events (a strike, a soft fail, the lamp, the well).
 */
import { newHush, resetHush } from '../core/hush'
import { LAMPLIGHTER, newWalker, newWalkerInput, newWalkerOutput, resetWalker } from '../core/walker'

export const encounter = {
  active: false,
  walker: newWalker(),
  hush: newHush(),
  input: newWalkerInput(),
  output: newWalkerOutput(),
  /** Set by the store when the hero interacts with anything (a one-off noise). */
  burst: false,
  /** Set by the store when the well bell is rung. */
  decoy: false,
  decoyX: 0,
  decoyZ: 0,
  /** The hero answered the telephone: the round starts nearer the schoolhouse. */
  near: false,
}

export function startEncounter(near: boolean) {
  encounter.near = near
  resetWalker(encounter.walker, LAMPLIGHTER, near)
  resetHush(encounter.hush)
  encounter.burst = false
  encounter.decoy = false
  encounter.active = true
}

/** Soft fail: the round restarts from the Lamplighter's start, with no strikes. */
export function restartEncounter() {
  if (!encounter.active) return
  startEncounter(encounter.near)
}

export function stopEncounter() {
  encounter.active = false
}
