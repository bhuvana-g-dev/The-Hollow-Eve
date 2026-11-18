/**
 * Per-frame state of the Stage 6 encounter (the Lamplighter). Plain mutable objects on
 * purpose: they change every frame, so they must never live in React state. The store
 * only hears about rare events (a strike, a soft fail, the lamp, the well).
 */
import { newHush, resetHush } from '../core/hush'
import { newGallery, resetGallery } from '../core/gallery'
import { newChorus } from '../core/chorus'
import { newHill, resetHill } from '../core/hill'
import { newWatcher } from '../core/watcher'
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

/** Stage 8: the Gallery of the Quiet Ones. Its own strike count, separate from the street's. */
export const gallery = {
  hush: newHush(),
  figures: newGallery(),
  output: { strike: 0 as 0 | 1 | 2, inside: false },
  /** Set by the store when the hero interacts with anything in the Keeper's Way. */
  burst: false,
  /** The farthest north the hero has reached in the corridor this round (the jars, B12 8.3). */
  furthestZ: Infinity,
  /** The tunnel echo: how many walks so far, and when the last echo played (seconds). */
  walks: 0,
  echoAt: -Infinity,
}

/** A new round of the Gallery (entering the Way, or a soft fail): the jars relight, the echo starts over. */
export function resetGalleryState() {
  resetHush(gallery.hush)
  resetGallery(gallery.figures)
  gallery.burst = false
  gallery.furthestZ = Infinity
  gallery.walks = 0
  gallery.echoAt = -Infinity
}

/** Stage 9: the forty Quiet Ones of the Chorus, each its own Listener. Its own strike count. */
export const chorus = {
  hush: newHush(),
  figures: newChorus(),
  output: { strike: 0 as 0 | 1 | 2, inside: false },
  /** Set by the store when the hero interacts with anything in the chamber. */
  burst: false,
}

/** The journey's two scripted events (slice 6): the watcher in Dunmere and the hill's bell. */
export const journeyEvents = {
  watcher: newWatcher(),
  hill: newHill(),
}

export function resetJourneyEvents() {
  journeyEvents.watcher.index = 0
  journeyEvents.watcher.looked = 0
  resetHill(journeyEvents.hill)
}

export function resetChorusState() {
  resetHush(chorus.hush)
  resetGallery(chorus.figures)
  chorus.burst = false
}
