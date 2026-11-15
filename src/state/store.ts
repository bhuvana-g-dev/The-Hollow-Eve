import { create } from 'zustand'
import { ITEMS, REACTIONS, WORLD, type Fx, type SceneId } from '../core/content'
import { applyFlag, findInteractable, resolveInteraction, type Flags } from '../core/flags'
import { audio } from '../audio/audio'

export type Phase = 'loading' | 'title' | 'warning' | 'start' | 'playing' | 'ended'
export type Modal = 'none' | 'inventory' | 'letter' | 'map'
export type Hero = 'girl' | 'boy'

interface FxState {
  flickerUntil: number
  shadowNonce: number
  lightsOut: string[]
  doorOpen: boolean
  thunderAt: number
}

interface GameState {
  phase: Phase
  scene: SceneId
  flags: Flags
  inventory: string[]
  modal: Modal
  letterSide: 'front' | 'back'
  locked: boolean
  target: string | null
  caption: { id: number; text: string } | null
  fade: boolean
  panelOpen: boolean
  muted: boolean
  reduceMotion: boolean
  fx: FxState
  hero: Hero

  setHero: (h: Hero) => void
  begin: () => void
  acceptWarning: () => void
  finishLoading: () => void
  leaveTitle: () => void
  setLocked: (v: boolean) => void
  setTarget: (id: string | null) => void
  say: (text: string) => void
  setFlag: (flag: string) => void
  interact: (id: string) => void
  openModal: (m: Modal) => void
  closeModal: () => void
  flipLetter: () => void
  travel: () => void
  togglePanel: () => void
  toggleMute: () => void
  restart: () => void
}

const prefersReduced =
  typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

const initialFx = (): FxState => ({ flickerUntil: 0, shadowNonce: 0, lightsOut: [], doorOpen: false, thunderAt: 0 })

let captionId = 0
let captionTimer: ReturnType<typeof setTimeout> | undefined

export const useGame = create<GameState>((set, get) => {
  /** Run the world reactions for a Fx list. */
  const runFx = (list: Fx[]) => {
    for (const fx of list) {
      switch (fx.kind) {
        case 'flicker':
          set((s) => ({ fx: { ...s.fx, flickerUntil: performance.now() + fx.ms } }))
          break
        case 'shadow':
          set((s) => ({ fx: { ...s.fx, shadowNonce: s.fx.shadowNonce + 1 } }))
          break
        case 'lightOut':
          set((s) => ({ fx: { ...s.fx, lightsOut: [...s.fx.lightsOut, fx.id] } }))
          break
        case 'openDoor':
          set((s) => ({ fx: { ...s.fx, doorOpen: true } }))
          break
        case 'sting':
          audio.sting()
          break
        case 'thunder':
          set((s) => ({ fx: { ...s.fx, thunderAt: performance.now() } }))
          break
        case 'end':
          setTimeout(() => {
            set({ phase: 'ended' })
            document.exitPointerLock?.()
          }, fx.afterMs)
          break
      }
    }
  }

  return {
    phase: 'loading',
    scene: 'room',
    flags: {},
    inventory: [],
    modal: 'none',
    letterSide: 'front',
    locked: false,
    target: null,
    caption: null,
    fade: false,
    panelOpen: true,
    muted: false,
    reduceMotion: !!prefersReduced,
    fx: initialFx(),
    hero: 'girl',

    setHero: (h) => set({ hero: h }),
    acceptWarning: () => set({ phase: 'start' }),
    finishLoading: () => set((s) => (s.phase === 'loading' ? { phase: 'title' } : s)),
    leaveTitle: () => set((s) => (s.phase === 'title' ? { phase: 'warning' } : s)),

    begin: () => {
      audio.unlock()
      audio.setScene('room')
      set({ phase: 'playing', scene: 'room' })
    },

    setLocked: (v) => set({ locked: v }),
    setTarget: (id) => set({ target: id }),

    say: (text) => {
      const id = ++captionId
      set({ caption: { id, text } })
      if (captionTimer) clearTimeout(captionTimer)
      captionTimer = setTimeout(() => {
        if (get().caption?.id === id) set({ caption: null })
      }, 3200)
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
      if (r.give) {
        set((s) => (s.inventory.includes(r.give!) ? s : { inventory: [...s.inventory, r.give!] }))
        get().say(`${ITEMS[r.give].name} added`)
      } else if (r.text) {
        get().say(r.text)
      }
      if (r.consume) set((s) => ({ inventory: s.inventory.filter((i) => i !== r.consume) }))
      if (r.setFlag) get().setFlag(r.setFlag)
      if (r.opens) get().openModal(r.opens)
    },

    openModal: (m) => {
      document.exitPointerLock?.()
      set({ modal: m, letterSide: 'front' })
      if (m === 'letter') get().setFlag('read_letter')
    },
    closeModal: () => set({ modal: 'none' }),

    flipLetter: () => {
      const side = get().letterSide === 'front' ? 'back' : 'front'
      set({ letterSide: side })
      if (side === 'back') get().setFlag('inspected_letter')
    },

    travel: () => {
      set({ fade: true, modal: 'none' })
      setTimeout(() => {
        set({ scene: 'village', target: null, fx: { ...get().fx, flickerUntil: 0 } })
        audio.setScene('village')
        get().setFlag('traveled')
        setTimeout(() => set({ fade: false }), 400)
      }, 1400)
    },

    togglePanel: () => set((s) => ({ panelOpen: !s.panelOpen })),

    toggleMute: () => {
      const muted = !get().muted
      audio.setMuted(muted)
      set({ muted })
    },

    restart: () => {
      audio.setScene('room')
      set({
        phase: 'playing',
        scene: 'room',
        flags: {},
        inventory: [],
        modal: 'none',
        target: null,
        caption: null,
        fade: false,
        fx: initialFx(),
      })
    },
  }
})

export const worldFor = (scene: SceneId) => WORLD[scene]

// Dev-only handle for debugging and automated smoke checks. Not present in production builds.
if (import.meta.env.DEV) (window as unknown as { __game: typeof useGame }).__game = useGame
