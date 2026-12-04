import { create } from 'zustand'
import {
  BELLS_WRONG, COMPOSITES, ITEMS, REACTIONS, SAFE_POINTS, STONE_WRONG, WORLD, checkStone, checkTune,
  type Fx, type SceneId, type SoftFailPoint,
} from '../core/content'
import { findDocument } from '../core/documents'
import { EPILOGUES, endingOf, type EndingId } from '../core/dialogue'
import { applyFlag, findInteractable, resolveInteraction, type Flags } from '../core/flags'
import { SAVE_VERSION, effectiveReduceFlicker, resumePlan, type SaveData, type SaveStatus } from '../core/save'
import { shouldPause } from '../core/pause'
import { GESTURES, GESTURE_OF, type GestureId } from '../core/gestures'
import { WATCHER_SPOTS } from '../core/watcher'
import { startForest } from '../core/forest'
import { cues, curtainKey, flareLight, flickerLight, quietRain, resetCues } from './cues'
import { audio } from '../audio/audio'
import { lampSource, soundSourceFor, type SoundSource } from '../core/soundspace'
import { live, resetLive } from './live'
import {
  chorus, encounter, gallery, journeyEvents, resetChorusState, resetGalleryState, resetJourneyEvents, restartEncounter,
  startEncounter, stopEncounter,
} from './encounter'
import { clearSave, readSave, readSaveStatus, readSettings, writeSave, writeSettings } from './save'
import { useSystem } from './system'
import { createScheduler } from '../core/scheduler'
import { conditionalFx, thunderMayFlash } from '../core/fxlogic'
import { captionWait, enqueueCaption, logHeard } from '../core/captions'
import { diaryLineCount } from '../core/diary'

/** Where the hero stands after leaving the house at night, facing the street (stage 6). */
const HOUSE_STEP = { x: 0, z: -21.5, yaw: Math.PI }

export type Phase = 'loading' | 'title' | 'warning' | 'start' | 'playing' | 'ended'
export type Modal =
  | 'none' | 'inventory' | 'letter' | 'map' | 'doc' | 'combo' | 'bells' | 'talk' | 'choice'
  // Slice 11: the hero's diary, and the opening page of a new game.
  | 'diary' | 'intro'
export type Hero = 'girl' | 'boy'

interface FxState {
  flickerUntil: number
  shadowNonce: number
  lightsOut: string[]
  doorOpen: boolean
  thunderAt: number
  /** The hero's lantern is out until relit with a match (slice 2). */
  lanternOut: boolean
  /** The fog is held close until this time (performance.now ms), from a fogPulse (slice 6). */
  fogUntil: number
  /** How many dark windows show a seated Quiet One (slice 9). */
  sitters: number
  /** Every dark window shows one until this time (performance.now ms). */
  windowFlashUntil: number
  /** Stage 6: how many night silhouettes have appeared so far. Shown only until n_survive. */
  nightSitters: number
  /** Stages 6-9 (slice 10): named doors that have swung open (the green door). */
  doorsOpen: string[]
  /** Stages 6-9 (slice 10): lasting scene states from `mark` (Marta lies down, dawn). */
  marks: string[]
  /** Journey slice 10: lamps or lamp groups lit by `lightOn` (src/core/lamps.ts). */
  lightsOn: string[]
}

/** The "Hush." line and its strike ticks (story.md B14). Changes only on a strike or a recovery step. */
export interface HushHud {
  live: number
  /** How far the oldest tick has faded, 0..4. */
  step: number
}

interface GameState {
  phase: Phase
  scene: SceneId
  flags: Flags
  inventory: string[]
  modal: Modal
  /** Document shown by the reader when modal is 'doc' (src/core/documents.ts). */
  docId: string | null
  /**
   * "Follow the route": the hero is walking herself out. 'room' is the walk to the door and out,
   * 'street' is the first steps up the road. Input is off while it runs.
   */
  leaving: 'room' | 'street' | null
  /**
   * A staged moment is playing (src/core/gestures.ts): she is at the hollow oak or looking out over
   * the valley. Input is off until it ends, like `leaving`. `target` is the interactable that began it.
   */
  acting: { id: GestureId; target: string } | null
  locked: boolean
  target: string | null
  caption: { id: number; text: string } | null
  fade: boolean
  panelOpen: boolean
  muted: boolean
  reduceMotion: boolean
  /** Requirement 9.6: light flicker is slow and low-contrast. Read by every flickering light. */
  reduceFlicker: boolean
  fx: FxState
  hero: Hero
  /** Where the hero appears on the next scene entry or respawn, instead of the scene's spawn. */
  spawnOverride: { x: number; z: number; yaw: number } | null
  /** Bumped to make the player re-read its spawn in the same scene (soft fail). */
  spawnNonce: number
  hush: HushHud
  /** Show the "Hush." line with no strikes (the hill's listening window, B14). */
  hushHold: boolean
  /** The first-strike hint has been shown in this stage. */
  hushHinted: boolean
  /** The stage named on the "To be continued" card. */
  endNext: string
  /** Which of the three endings was reached (Stage 9), for the epilogue card. */
  ending: EndingId | null
  /** A saved game exists that "Continue" can resume. */
  hasSave: boolean
  /** What is in storage: lets the start screen say a save could not be read (task 2.7). */
  saveStatus: SaveStatus
  /** Slice 11: every caption worth keeping, oldest first, for the diary's "Voices in the dark". */
  heard: string[]
  /** Slice 11: how many diary lines the player has seen (the sticker stirs when more are written). */
  diarySeen: number
  /** Slice 11: the panel a paper or the letter returns to when put down (the diary or belongings). */
  modalBack: Modal | null

  setHero: (h: Hero) => void
  begin: () => void
  /** Resume the saved game (src/core/save.ts decides where). */
  continueGame: () => void
  toggleReduceMotion: () => void
  toggleReduceFlicker: () => void
  acceptWarning: () => void
  finishLoading: () => void
  leaveTitle: () => void
  setLocked: (v: boolean) => void
  setTarget: (id: string | null) => void
  say: (text: string) => void
  setFlag: (flag: string) => void
  interact: (id: string) => void
  /** Open a panel. `back` is the panel to return to when it is closed (slice 11). */
  openModal: (m: Modal, back?: Modal) => void
  openDoc: (id: string, back?: Modal) => void
  closeModal: () => void
  /** The diary has been read up to this many lines (slice 11). */
  markDiarySeen: (n: number) => void
  /** Task 3, "Follow the route": the hero opens the door and walks out (src/core/departure.ts). */
  leaveHome: () => void
  /** The hero has finished her first steps up the street: the player has control again. */
  endLeaving: () => void
  travel: () => void
  enterVillage: () => void
  enterHouse: () => void
  /** Leave the house for the village at night (stage 6). */
  exitHouse: () => void
  /** A Listener heard the hero: update the HUD, play the swell, show the hint once. */
  onStrike: (live: number) => void
  setHushHud: (h: HushHud) => void
  setHushHold: (on: boolean) => void
  /** Run world effects from a scripted moment in a scene (the hill, the watcher). */
  runEffects: (list: Fx[]) => void
  /** Three live strikes, or "Answer" in stages 8 and 9: lantern out, back to a safe point, round restarts. */
  softFail: (at?: SoftFailPoint) => void
  /** The Bell Gallery: try a sequence of six bells (stage 8). */
  tryBells: (seq: readonly string[]) => void
  /** Strike a match (R held for 3 s). */
  relight: () => void
  /** Fade into another scene, standing at `spawn` if given. */
  enterScene: (scene: SceneId, spawn?: { x: number; z: number; yaw: number }) => void
  /** The hearth stone: try three names in order (stage 7). */
  tryStone: (order: readonly string[]) => void
  /** Oriel has finished speaking (stage 9). */
  finishTalk: () => void
  /** One of the three things said to Tam, chosen on the panel at the pit (stage 9). */
  choose: (id: string) => void
  togglePanel: () => void
  toggleMute: () => void
  restart: () => void

  // ---- system: pause (requirements 2.7, 11.2, 13.4)
  /** The pause menu is open: no movement, no frame updates, story timers and audio held. */
  paused: boolean
  /** Pause during play (Esc, pointer lock lost, tab hidden). Saves first. */
  pause: () => void
  /** Leave the pause menu. The caller re-requests pointer lock from the player's click. */
  resume: () => void
  /** Back to the start screen. The save is kept, so "Continue" resumes it. */
  quitToTitle: () => void
}

const prefersReduced =
  typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

/** Settings kept between visits. `motionSetting` null follows the system's setting. */
const settings = readSettings()
let motionSetting = settings.reduceMotion
/** null: light flicker follows reduce-motion (requirement 9.6 has its own switch). */
let flickerSetting = settings.reduceFlicker

const initialFx = (): FxState => ({
  flickerUntil: 0,
  shadowNonce: 0,
  lightsOut: [],
  doorOpen: false,
  thunderAt: 0,
  lanternOut: false,
  fogUntil: 0,
  sitters: 0,
  windowFlashUntil: 0,
  nightSitters: 0,
  doorsOpen: [],
  marks: [],
  lightsOn: [],
})

let captionId = 0
let captionTimer: ReturnType<typeof setTimeout> | undefined
/** Slice 11: lines waiting behind the caption on screen, and when that caption appeared. */
let captionQueue: string[] = []
let captionShownAt = 0
function clearCaptions() {
  captionQueue = []
  if (captionTimer) clearTimeout(captionTimer)
  captionTimer = undefined
}

/**
 * Delayed story effects. Cleared on restart so nothing from an old run fires in a new one.
 * Held while the game is paused, and resumed with the time they had left (src/core/scheduler.ts).
 */
const timers = createScheduler({
  now: () => performance.now(),
  set: (fn, ms) => setTimeout(fn, ms),
  clear: (h) => clearTimeout(h as ReturnType<typeof setTimeout>),
})
function later(ms: number, fn: () => void) {
  timers.later(ms, fn)
}
function clearPending() {
  timers.clear()
}

export const useGame = create<GameState>((set, get) => {
  /** Run the world reactions for a Fx list. */
  const runFx = (list: Fx[]) => {
    /** The street lamp this list last put out: its snuff is heard from it (src/core/soundspace.ts). */
    let lamp: SoundSource | null = null
    for (const fx of list) {
      switch (fx.kind) {
        case 'flicker':
          // Journey slice 10: a flicker with an id only flickers that light (src/state/cues.ts).
          if (fx.id) flickerLight(fx.id, fx.ms)
          else set((s) => ({ fx: { ...s.fx, flickerUntil: performance.now() + fx.ms } }))
          break
        case 'shadow':
          set((s) => ({ fx: { ...s.fx, shadowNonce: s.fx.shadowNonce + 1 } }))
          break
        case 'lightOut':
          set((s) => ({ fx: { ...s.fx, lightsOut: [...s.fx.lightsOut, fx.id] } }))
          lamp = lampSource(fx.id) ?? lamp // a snuff after it in this list comes from that lamp
          break
        case 'openDoor': {
          // No id: the abandoned house's door (stage 4). With an id: that house's door (slice 10).
          const id = fx.id
          if (id) set((s) => (s.fx.doorsOpen.includes(id) ? s : { fx: { ...s.fx, doorsOpen: [...s.fx.doorsOpen, id] } }))
          else set((s) => ({ fx: { ...s.fx, doorOpen: true } }))
          break
        }
        case 'sting':
          audio.sting()
          break
        case 'thunder':
          // Not twice inside a second: at most three flashes per second (requirement 9.6).
          set((s) => (thunderMayFlash(performance.now(), s.fx.thunderAt) ? { fx: { ...s.fx, thunderAt: performance.now() } } : s))
          break
        case 'arrive':
          later(fx.afterMs, () => get().enterVillage())
          break
        case 'enterHouse':
          later(fx.afterMs, () => get().enterHouse())
          break
        case 'end':
          later(fx.afterMs, () => {
            stopEncounter()
            set({ phase: 'ended', endNext: fx.next })
            document.exitPointerLock?.()
          })
          break
        // ---- slice 2
        case 'bell':
        case 'knock':
        case 'voice':
          audio.play(fx.kind)
          break
        case 'snuff': {
          const kind = fx.kind
          audio.withSource(lamp, () => audio.play(kind))
          break
        }
        case 'phone':
          audio.phone(true)
          later(fx.ms, () => {
            const f = get().flags
            // Answered in time: the answer's own reaction finishes the step.
            if (f.n_phone || f.n_answered) return
            audio.phone(false)
            get().say('The line goes dead. The cord is not plugged in.') // B12
            get().setFlag('n_phone')
          })
          break
        case 'phoneStop':
          audio.phone(false)
          break
        case 'say':
          if (fx.afterMs) later(fx.afterMs, () => get().say(fx.text))
          else get().say(fx.text)
          break
        case 'setFlag':
          if (fx.afterMs) later(fx.afterMs, () => get().setFlag(fx.flag))
          else get().setFlag(fx.flag)
          break
        case 'lanternOut':
          set((s) => ({ fx: { ...s.fx, lanternOut: true } }))
          break
        case 'exitHouse':
          later(fx.afterMs, () => get().exitHouse())
          break
        case 'spawnWalker':
          startEncounter(!!get().flags.n_answered)
          set({ hush: { live: 0, step: 0 }, hushHinted: false })
          break
        case 'enterScene':
          later(fx.afterMs, () => get().enterScene(fx.scene, fx.spawn))
          break
        case 'tune':
          audio.play('tune')
          break
        case 'softFail':
          get().softFail(fx.at)
          break
        case 'decoy':
          if (encounter.active) {
            encounter.decoy = true
            encounter.decoyX = fx.x
            encounter.decoyZ = fx.z
          }
          break
        // ---- slice 5
        case 'after': {
          const list = fx.fx
          // A delayed reaction still sounds from the thing that caused it.
          const src = audio.currentSource()
          later(fx.afterMs, () => audio.withSource(src, () => runFx(list)))
          break
        }
        case 'talk':
          later(fx.afterMs, () => {
            const s = get()
            if (s.flags.f_oriel || s.modal !== 'none' || s.fade || s.scene !== 'hollow') return
            s.openModal('talk')
          })
          break
        case 'tam':
        case 'ring':
        case 'thud':
        case 'underKnock':
          audio.play(fx.kind)
          break
        case 'fogPulse':
          set((s) => ({ fx: { ...s.fx, fogUntil: performance.now() + fx.ms } }))
          break
        case 'sitters':
          set((s) => ({ fx: { ...s.fx, sitters: Math.min(6, s.fx.sitters + fx.add) } }))
          break
        case 'windowFlash':
          set((s) => ({ fx: { ...s.fx, windowFlashUntil: performance.now() + fx.ms } }))
          break
        case 'nightSitter':
          // A delayed appearance after the night has ended changes nothing (the windows have gone dark).
          if (!get().flags.n_survive) set((s) => ({ fx: { ...s.fx, nightSitters: Math.min(6, s.fx.nightSitters + 1) } }))
          break
        case 'ending': {
          const e = endingOf(get().flags)
          if (!e) break
          later(EPILOGUES[e].afterMs, () => {
            stopEncounter()
            // The story is over: there is nothing left to continue.
            clearSave()
            set({ phase: 'ended', ending: e, hasSave: false, saveStatus: 'none' })
            document.exitPointerLock?.()
          })
          break
        }
        // ---- journey slice 10
        case 'lightOn': {
          const id = fx.id
          set((s) => ({
            fx: {
              ...s.fx,
              lightsOn: s.fx.lightsOn.includes(id) ? s.fx.lightsOn : [...s.fx.lightsOn, id],
              lightsOut: s.fx.lightsOut.filter((o) => o !== id),
            },
          }))
          break
        }
        case 'curtain': {
          const id = fx.id
          set((s) => ({ fx: { ...s.fx, lightsOut: [...s.fx.lightsOut, id, curtainKey(id)] } }))
          break
        }
        case 'silence':
          audio.silence(fx.ms, fx.to ?? 0)
          if (fx.rain) quietRain(fx.ms, fx.to ?? 0)
          break
        case 'cue':
          audio.cue(fx.name)
          break
        case 'chime':
          audio.cue('chime')
          cues.chimeOn = true
          break
        case 'drawRoute':
          cues.routeDrawAt = performance.now()
          break
        case 'flare':
          flareLight(fx.id, fx.ms)
          break
        case 'forest':
          startForest(cues.forest)
          break
        case 'lanternWarm':
          cues.warmAt = performance.now()
          break
        // ---- stages 6-9 slice 10
        case 'sound':
          audio.stage(fx.name)
          break
        case 'lampOut': {
          const id = fx.id
          later(fx.afterMs, () => {
            if (get().fx.lightsOut.includes(id)) return
            set((s) => ({ fx: { ...s.fx, lightsOut: [...s.fx.lightsOut, id] } }))
            audio.withSource(lampSource(id), () => audio.play('snuff'))
          })
          break
        }
        case 'ifFlag':
          runFx(conditionalFx(fx, get().flags))
          break
        case 'mark': {
          const id = fx.id
          set((s) => (s.fx.marks.includes(id) ? s : { fx: { ...s.fx, marks: [...s.fx.marks, id] } }))
          break
        }
        case 'lanternDie': {
          // Only a burning lantern can die; it burns again after `ms` unless it was relit meanwhile.
          if (get().fx.lanternOut) break
          const token = ++lanternDieToken
          set((s) => ({ fx: { ...s.fx, lanternOut: true } }))
          later(fx.ms, () => {
            if (token === lanternDieToken && get().fx.lanternOut) set((s) => ({ fx: { ...s.fx, lanternOut: false } }))
          })
          break
        }
      }
    }
  }
  /** Stage 7 hearth stone (slice 10): which lantern death may relight on its own. */
  let lanternDieToken = 0

  /** What an interaction does in the world: the pickup, its caption, the flag and the reaction. */
  const applyInteraction = (id: string, r: ReturnType<typeof resolveInteraction>) => {
    if (r.give) {
      set((s) => (s.inventory.includes(r.give!) ? s : { inventory: [...s.inventory, r.give!] }))
      // A pickup with its own words says them (the planks, slice 6); otherwise it names the item.
      get().say(r.text ?? `${ITEMS[r.give].name} added`)
    } else if (r.text) {
      get().say(r.text)
    }
    if (r.consume) set((s) => ({ inventory: s.inventory.filter((i) => i !== r.consume) }))
    // Any interaction is a one-off noise a nearby Listener can hear (story.md B14).
    if (encounter.active) encounter.burst = true
    if (get().scene === 'way') gallery.burst = true
    if (get().scene === 'hollow') chorus.burst = true
    // What this action sets off is heard from the thing she used (src/core/soundspace.ts).
    audio.withSource(soundSourceFor(id), () => {
      if (r.setFlag) get().setFlag(r.setFlag)
      if (r.fx) runFx(r.fx)
    })
  }
  /** The panel an interaction opens, if any (a document, the map). */
  const openInteraction = (r: ReturnType<typeof resolveInteraction>) => {
    if (r.opens) get().openModal(r.opens)
    else if (r.doc) get().openDoc(r.doc)
  }

  /** Slice 11: put a caption on screen, log it for the diary, and time how long it stays. */
  const showCaption = (text: string) => {
    const id = ++captionId
    captionShownAt = performance.now()
    set((s) => ({ caption: { id, text }, heard: logHeard(s.heard, text) }))
    scheduleCaption()
  }
  /** Long lines stay longer; a waiting line takes over once the current one has been readable (src/core/captions.ts). */
  const scheduleCaption = () => {
    if (captionTimer) clearTimeout(captionTimer)
    const cur = get().caption
    if (!cur) return
    const id = cur.id
    const wait = captionWait(cur.text, performance.now() - captionShownAt, captionQueue.length)
    captionTimer = setTimeout(() => {
      if (get().caption?.id !== id) return
      const next = captionQueue.shift()
      if (next !== undefined) showCaption(next)
      else set({ caption: null })
    }, wait)
  }

  const persistSettings = () => {
    const s = get()
    writeSettings({ muted: s.muted, reduceMotion: motionSetting, reduceFlicker: flickerSetting, hero: s.hero })
  }

  return {
    phase: 'loading',
    scene: 'room',
    flags: {},
    inventory: [],
    modal: 'none',
    docId: null,
    leaving: null,
    acting: null,
    locked: false,
    target: null,
    caption: null,
    fade: false,
    panelOpen: true,
    muted: settings.muted,
    reduceMotion: motionSetting ?? !!prefersReduced,
    reduceFlicker: effectiveReduceFlicker(flickerSetting, motionSetting ?? !!prefersReduced),
    fx: initialFx(),
    hero: settings.hero,
    spawnOverride: null,
    spawnNonce: 0,
    hush: { live: 0, step: 0 },
    hushHold: false,
    hushHinted: false,
    endNext: '',
    ending: null,
    hasSave: !!readSave(),
    saveStatus: readSaveStatus(),
    heard: [],
    diarySeen: 0,
    modalBack: null,

    setHero: (h) => {
      set({ hero: h })
      persistSettings()
    },
    acceptWarning: () => set({ phase: 'start' }),
    finishLoading: () => set((s) => (s.phase === 'loading' ? { phase: 'title' } : s)),
    leaveTitle: () => set((s) => (s.phase === 'title' ? { phase: 'warning' } : s)),

    begin: () => {
      // A new game replaces any saved one.
      clearSave()
      audio.unlock()
      audio.setMuted(get().muted)
      audio.setScene('room')
      clearCaptions()
      // Slice 11: a new game opens on its first page (who you are, and why you start searching).
      set({ phase: 'playing', scene: 'room', hasSave: false, saveStatus: 'none', modal: 'intro', modalBack: null, leaving: null, acting: null, heard: [], diarySeen: 0, caption: null })
    },

    continueGame: () => {
      const save = readSave()
      if (!save) {
        set({ hasSave: false, saveStatus: readSaveStatus() })
        return
      }
      const plan = resumePlan(save)
      clearPending()
      clearCaptions()
      stopEncounter()
      resetGalleryState()
      resetChorusState()
      resetJourneyEvents()
      resetCues() // journey slice 10
      // The watcher in Dunmere has already been noticed: it does not stand in the street again.
      if (save.flags.j4_seen) journeyEvents.watcher.index = WATCHER_SPOTS.length
      audio.unlock()
      audio.setMuted(get().muted)
      audio.setScene(plan.scene)
      const sp = plan.spawn ?? WORLD[plan.scene].spawn
      resetLive(sp.x, sp.z)
      set((s) => ({
        phase: plan.ending ? 'ended' : 'playing',
        ending: plan.ending,
        endNext: '',
        scene: plan.scene,
        flags: save.flags,
        inventory: save.inventory,
        // The Girl/Boy pick on the start screen wins over the hero stored in the save.
        hero: s.hero,
        modal: 'none',
        modalBack: null,
        leaving: null,
        acting: null,
        docId: null,
        target: null,
        caption: null,
        // Slice 11: the diary keeps its voices; what was already written does not stir the sticker again.
        heard: save.heard ?? [],
        diarySeen: diaryLineCount(save.flags),
        fade: false,
        spawnOverride: plan.spawn,
        spawnNonce: s.spawnNonce + 1,
        hush: { live: 0, step: 0 },
        hushHold: false,
        hushHinted: false,
        fx: {
          ...initialFx(),
          lightsOut: plan.lightsOut,
          doorOpen: save.doorOpen,
          lanternOut: save.lanternOut,
          sitters: save.sitters,
        },
      }))
      if (plan.ending) {
        clearSave()
        set({ hasSave: false, saveStatus: 'none' })
        return
      }
      if (plan.night) {
        // The Lamplighter's round starts over, and the dark windows fill again one by one.
        startEncounter(!!save.flags.n_answered)
        runFx(REACTIONS.n_windows.filter((fx) => fx.kind === 'after'))
      }
      if (plan.ringPhone) runFx(REACTIONS.n_read)
      for (const f of plan.finish) get().setFlag(f)
    },

    toggleReduceMotion: () => {
      motionSetting = !get().reduceMotion
      set({ reduceMotion: motionSetting, reduceFlicker: effectiveReduceFlicker(flickerSetting, motionSetting) })
      persistSettings()
    },

    toggleReduceFlicker: () => {
      flickerSetting = !get().reduceFlicker
      set({ reduceFlicker: flickerSetting })
      persistSettings()
    },

    setLocked: (v) => set({ locked: v }),
    setTarget: (id) => set({ target: id }),

    say: (text) => {
      const cur = get().caption
      if (!cur) {
        showCaption(text)
        return
      }
      // The same line again keeps it on screen a little longer instead of queueing a copy.
      if (cur.text === text) captionShownAt = performance.now()
      else captionQueue = enqueueCaption(captionQueue, cur.text, text)
      scheduleCaption()
    },

    setFlag: (flag) => {
      const { flags } = get()
      const res = applyFlag(flags, flag)
      if (res.added.length === 0) return
      set({ flags: res.flags })
      for (const f of res.added) {
        const reaction = REACTIONS[f]
        if (reaction) runFx(reaction)
      }
    },

    interact: (id) => {
      const def = findInteractable(id)
      if (!def) return
      const { flags, inventory } = get()
      const r = resolveInteraction(def, flags, inventory)
      if (!r.ok) {
        if (r.text) get().say(r.text) // e.g. "It is locked."
        return
      }
      // A staged moment (src/core/gestures.ts): she does it by herself first, and the result
      // follows. Not while she is already doing one, and never with reduce-motion on.
      const gid = GESTURE_OF[id]
      if (gid && !get().acting && !get().reduceMotion && get().phase === 'playing' && !get().paused) {
        const def = GESTURES[gid]
        let applied = false
        const apply = () => {
          if (applied || get().acting?.target !== id) return
          applied = true
          applyInteraction(id, r)
        }
        set({ acting: { id: gid, target: id }, target: null })
        later(def.applyAtS * 1000, apply)
        later(def.openAtS * 1000, () => {
          apply()
          if (get().acting?.target === id) openInteraction(r)
        })
        later(def.totalS * 1000, () => {
          if (get().acting?.target === id) set({ acting: null })
        })
        return
      }
      applyInteraction(id, r)
      openInteraction(r)
    },

    openModal: (m, back) => {
      if (get().leaving) return // she is walking herself out; no panels until she stops
      document.exitPointerLock?.()
      set({ modal: m, modalBack: back ?? null })
      if (m === 'letter') get().setFlag('read_letter')
      // Journey Section 1: checking the route outdoors (story.md B10).
      if (m === 'map' && get().scene === 'journey') get().setFlag('j1_map')
      // Slice 11: the diary opens with the sound of a page.
      if (m === 'diary') audio.cue('pageScrape')
    },

    openDoc: (id, back) => {
      document.exitPointerLock?.()
      set({ modal: 'doc', docId: id, modalBack: back ?? null })
    },
    closeModal: () => {
      const { modal, docId, modalBack } = get()
      // Slice 11: a paper opened from the diary or belongings goes back there when put down.
      set({ modal: modalBack ?? 'none', modalBack: null })
      // A document can mark itself read when it is put down (the torn page sets n_read).
      if (modal === 'doc' && docId) {
        const flag = findDocument(docId)?.readFlag
        if (flag) get().setFlag(flag)
      }
    },

    markDiarySeen: (n) => {
      if (n > get().diarySeen) set({ diarySeen: n })
    },

    leaveHome: () => {
      // Reduce-motion: no walking animation. Fade straight to the street, as before.
      if (get().reduceMotion) {
        get().travel()
        return
      }
      document.exitPointerLock?.()
      set({ modal: 'none', modalBack: null, leaving: 'room', target: null })
    },

    endLeaving: () => {
      if (get().leaving) set({ leaving: null })
    },

    travel: () => {
      set({ fade: true, modal: 'none' })
      later(1400, () => {
        // The journey starts outside her house (the owner's stage 1).
        resetLive(WORLD.journey.spawn.x, WORLD.journey.spawn.z)
        // After the walk out of the door she carries on up the street by herself.
        set({ scene: 'journey', target: null, leaving: get().leaving ? 'street' : null, fx: { ...get().fx, flickerUntil: 0 } })
        audio.setScene('journey')
        get().setFlag('traveled')
        later(400, () => set({ fade: false }))
      })
    },

    // End of the journey: fade out and walk into the village (stage 4).
    enterVillage: () => {
      set({ fade: true, modal: 'none' })
      later(1400, () => {
        live.fogCap = Infinity
        set({ scene: 'village', target: null, hushHold: false, fx: { ...get().fx, flickerUntil: 0 } })
        audio.setScene('village')
        later(400, () => set({ fade: false }))
      })
    },

    // End of the village: fade out and step through the opened door (stage 5).
    enterHouse: () => {
      set({ fade: true, modal: 'none' })
      later(1400, () => {
        set({ scene: 'house', target: null, fx: { ...get().fx, flickerUntil: 0 } })
        audio.setScene('house')
        later(400, () => set({ fade: false }))
      })
    },

    // Stage 6: out through the front door into the village at night.
    exitHouse: () => {
      set({ fade: true, modal: 'none' })
      later(1400, () => {
        resetLive(HOUSE_STEP.x, HOUSE_STEP.z)
        set({ scene: 'village', target: null, spawnOverride: HOUSE_STEP, fx: { ...get().fx, flickerUntil: 0 } })
        audio.setScene('village')
        later(400, () => set({ fade: false }))
      })
    },

    onStrike: (live) => {
      audio.play('swell')
      set({ hush: { live, step: 0 } })
      if (!get().hushHinted) {
        set({ hushHinted: true })
        get().say('Stand still. Or hold C to creep.') // B14 hint, shown at the first strike
      }
    },

    setHushHud: (h) => {
      const cur = get().hush
      if (cur.live !== h.live || cur.step !== h.step) set({ hush: h })
    },

    setHushHold: (on) => {
      if (get().hushHold !== on) set({ hushHold: on })
    },

    runEffects: (list) => runFx(list),

    softFail: (at = 'street') => {
      // B14: lantern out, back to a safe point, the round restarts. Nothing is lost: flags and items stay.
      if (get().fade) return
      const p = SAFE_POINTS[at]
      set({ fade: true })
      later(900, () => {
        if (at === 'street') restartEncounter()
        else if (at === 'chamber') resetChorusState()
        else resetGalleryState()
        audio.phone(false)
        resetLive(p.x, p.z)
        set((s) => ({
          spawnOverride: { x: p.x, z: p.z, yaw: p.yaw },
          spawnNonce: s.spawnNonce + 1,
          hush: { live: 0, step: 0 },
          fx: { ...s.fx, lanternOut: true },
        }))
        // B12: "the street walks you home"; "the corridor walks you in circles".
        const back: Record<SoftFailPoint, string> = {
          street: 'The street walks you home.',
          gallery: 'The corridor walks you in circles.',
          stair: 'You are at the foot of the stair again.', // DRAFT
          chamber: 'You are at the chamber door again.', // DRAFT
        }
        get().say(back[at])
        later(400, () => set({ fade: false }))
      })
    },

    tryBells: (seq) => {
      if (checkTune(seq)) {
        set({ modal: 'none' })
        get().setFlag('u_bells')
      } else {
        runFx(BELLS_WRONG)
      }
    },

    enterScene: (scene, spawn) => {
      if (get().fade) return // already on the way somewhere
      set({ fade: true, modal: 'none' })
      later(1100, () => {
        const sp = spawn ?? WORLD[scene].spawn
        resetLive(sp.x, sp.z)
        set({ scene, target: null, spawnOverride: spawn ?? null, fx: { ...get().fx, flickerUntil: 0 } })
        // A new stage with Listeners: fresh strike count, and the first strike shows the hint again (B14).
        if (scene === 'way' || scene === 'hollow') {
          if (scene === 'way') resetGalleryState()
          else resetChorusState()
          set({ hush: { live: 0, step: 0 }, hushHinted: false })
        }
        audio.setScene(scene)
        later(400, () => set({ fade: false }))
      })
    },

    tryStone: (order) => {
      if (checkStone(order)) {
        set({ modal: 'none' })
        get().setFlag('i_stone')
      } else {
        runFx(STONE_WRONG)
      }
    },

    finishTalk: () => {
      set({ modal: 'none' })
      get().setFlag('f_oriel')
    },

    choose: (id) => {
      set({ modal: 'none' })
      get().interact(id)
    },

    relight: () => {
      if (!get().fx.lanternOut) return
      if (!get().inventory.includes('matches')) return
      audio.play('match')
      set((s) => ({ fx: { ...s.fx, lanternOut: false } }))
    },

    togglePanel: () => set((s) => ({ panelOpen: !s.panelOpen })),

    toggleMute: () => {
      const muted = !get().muted
      audio.setMuted(muted)
      set({ muted })
      persistSettings()
    },

    restart: () => {
      clearSave()
      clearPending()
      clearCaptions()
      stopEncounter()
      resetGalleryState()
      resetChorusState()
      resetJourneyEvents()
      resetCues() // journey slice 10
      audio.phone(false)
      audio.setScene('room')
      resetLive()
      set({
        hasSave: false,
        saveStatus: 'none',
        hushHold: false,
        ending: null,
        endNext: '',
        spawnOverride: null,
        hush: { live: 0, step: 0 },
        hushHinted: false,
        phase: 'playing',
        scene: 'room',
        flags: {},
        inventory: [],
        // Slice 11: "Play again" opens on the first page, with an empty diary.
        modal: 'intro',
        modalBack: null,
        heard: [],
        diarySeen: 0,
        docId: null,
        target: null,
        caption: null,
        fade: false,
        fx: initialFx(),
      })
    },

    // ---- system: pause (requirements 2.7, 11.2, 11.3, 13.4). Kept apart from the story actions.
    paused: false,

    pause: () => {
      const s = get()
      if (s.phase !== 'playing' || s.paused) return
      autosave()
      timers.pause()
      audio.suspend()
      set({ paused: true, target: null })
      document.exitPointerLock?.()
    },

    resume: () => {
      if (!get().paused) return
      timers.resume()
      audio.resumeAll()
      set({ paused: false })
    },

    quitToTitle: () => {
      // The save is kept: "Continue" on the start screen resumes it.
      autosave()
      clearPending()
      clearCaptions()
      timers.resume()
      stopEncounter()
      resetGalleryState()
      resetChorusState()
      resetJourneyEvents()
      resetCues() // journey slice 10
      audio.phone(false)
      audio.resumeAll()
      audio.setScene('room')
      resetLive()
      document.exitPointerLock?.()
      set((s) => ({
        paused: false,
        phase: 'start',
        hasSave: !!readSave(),
        saveStatus: readSaveStatus(),
        hushHold: false,
        ending: null,
        endNext: '',
        spawnOverride: null,
        spawnNonce: s.spawnNonce + 1,
        hush: { live: 0, step: 0 },
        hushHinted: false,
        scene: 'room',
        flags: {},
        inventory: [],
        modal: 'none',
        modalBack: null,
        acting: null,
        heard: [],
        diarySeen: 0,
        docId: null,
        target: null,
        caption: null,
        fade: false,
        locked: false,
        fx: initialFx(),
      }))
    },
  }
})

/** True while the pause menu is open. Frame loops can return early on it (no React state per frame). */
export const isPaused = () => useGame.getState().paused

export const worldFor = (scene: SceneId) => WORLD[scene]

/** The saved form of the game right now, or null when there is nothing worth saving yet. */
function snapshot(): SaveData | null {
  const s = useGame.getState()
  // Not mid-fade: the scene and the hero's position may not agree yet.
  if (s.phase !== 'playing' || s.fade) return null
  // After a crash the state may be broken: keep the last good save rather than write a bad one.
  if (useSystem.getState().fault?.kind === 'crash') return null
  if (Object.keys(s.flags).length === 0) return null
  return {
    v: SAVE_VERSION,
    scene: s.scene,
    flags: { ...s.flags },
    inventory: [...s.inventory],
    hero: s.hero,
    pos: { x: live.x, z: live.z, yaw: live.heading },
    lightsOut: [...s.fx.lightsOut],
    doorOpen: s.fx.doorOpen,
    lanternOut: s.fx.lanternOut,
    sitters: s.fx.sitters,
    ...(s.heard.length ? { heard: [...s.heard] } : {}),
  }
}

export function autosave() {
  const data = snapshot()
  if (!data) return
  writeSave(data)
  if (!useGame.getState().hasSave) useGame.setState({ hasSave: true, saveStatus: 'ok' })
}

// Autosave every few seconds while playing, and when the tab is hidden or closed.
if (typeof window !== 'undefined') {
  setInterval(autosave, 3000)
  window.addEventListener('pagehide', autosave)
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') autosave()
  })
}

// ---- system: a hidden tab pauses the game (requirement 13.4). Only the player's click resumes it.
if (typeof document !== 'undefined') {
  document.addEventListener('visibilitychange', () => {
    const s = useGame.getState()
    if (document.visibilityState === 'hidden' && shouldPause('hidden', s)) s.pause()
  })
}

// Dev-only handle for debugging and automated smoke checks. Not present in production builds.
if (import.meta.env.DEV) (window as unknown as { __game: typeof useGame }).__game = useGame

// Dev-only: ?journey=x,z[,yaw] opens the journey at that spot, for screenshots and manual checks.
if (import.meta.env.DEV && typeof location !== 'undefined') {
  const q = new URLSearchParams(location.search).get('journey')
  if (q) {
    const [x, z] = q.split(',').map(Number)
    resetLive(x || 0, z || 0)
    useGame.setState({ phase: 'playing', scene: 'journey', inventory: ['letter', 'map'], flags: { traveled: true } })
    // Mark the first three tasks done so the panel shows the journey task.
    for (const f of ['task1_done', 'task2_done', 'task3_done']) {
      for (const part of COMPOSITES[f]) useGame.getState().setFlag(part)
    }
    useGame.getState().setHero('girl')
    window.__journeyStart = { x: x || 0, z: z || 0 }
  }
}
