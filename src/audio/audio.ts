import { Howl, Howler } from 'howler'
import { isInterior, type SceneId } from '../core/content'
import { admitVoice, type VoiceSlot } from '../core/voices'
import { groupGain, groupVolume, mixGroupOf, type MixGroup } from '../core/mix'
import type { CueSound } from '../core/content' // journey slice 10
import {
  ACOUSTICS,
  EAR_Y,
  FALLOFF,
  FALLOFF_DEFAULT,
  WELL,
  forwardOf,
  phoneSource,
  placeSound,
  type FxName,
  type SoundName,
  type SoundSource,
  type StageName,
} from '../core/soundspace'
import { live } from '../state/live'
import { SOUND_NAMES, impulse, render, wavDataUri } from './synth'

export { LAMP_SONG } from './synth'

/**
 * Audio service on Howler. All sounds are generated in code (src/audio/synth.ts), so there
 * is no third-party audio to license.
 *
 * Sounds come from where they happen (src/core/soundspace.ts): the listener is the hero, facing
 * the way the camera looks, and a placed sound is panned in 3D (HRTF) and fades with distance.
 * Everything then passes one reverb tuned to the place, and a gentle limiter so stacked
 * sounds never clip.
 *
 * The sounds are made ahead of time, a few at a time while the browser is idle, so the first
 * click does not freeze the game while they are built.
 */

/** Default loudness of each journey sound. */
const CUE_VOL: Record<CueSound, number> = {
  latch: 0.7,
  creak: 0.6,
  chime: 0.5,
  falseHum: 0.55,
  bark: 0.5,
  pageScrape: 0.6,
  tap: 0.55,
  breath: 0.5,
  lateStep2: 0.45,
  shrineVoice: 0.16, // faint (B10)
  bats: 0.38, // a soft flutter overhead, never loud
}

const FX_VOL: Record<FxName, number> = {
  bell: 0.55,
  knock: 0.8,
  phone: 0.5,
  voice: 0.7,
  snuff: 0.6,
  swell: 0.55,
  match: 0.5,
  tune: 0.6,
  tam: 0.45,
  ring: 0.6,
  thud: 0.7,
  echo1: 0.5,
  echo2: 0.5,
  echo3: 0.5,
  underKnock: 0.6,
  lateStep: 0.45,
}

const STAGE_VOL: Record<StageName, number> = {
  hiss: 0.35,
  slam: 0.8,
  scrape: 0.45,
  bolt: 0.6,
  scratch: 0.5,
  grind: 0.7,
  humTrue: 0.32, // quiet (B12)
  humFalse: 0.32,
  shift: 0.6,
  count: 0.3,
  water: 0.7,
}

type PlayName = Exclude<FxName, 'phone'>

/** A point in the current scene, in metres. */
export interface At {
  x: number
  y?: number
  z: number
}

const uris = new Map<SoundName, string>()

/** The data URI of a sound, made now if the idle builder has not reached it yet. */
function uriOf(name: SoundName): string {
  let u = uris.get(name)
  if (!u) {
    u = wavDataUri(render(name))
    uris.set(name, u)
  }
  return u
}

class AudioService {
  private rain?: Howl
  private drone?: Howl
  private stingSound?: Howl
  private fx: Partial<Record<FxName, Howl>> = {}
  private ready = false
  private scene: SceneId = 'room'

  constructor() {
    this.prepare()
  }

  /** Build the sounds in the background, one per idle moment, before the first click needs them. */
  private prepare() {
    if (typeof window === 'undefined' || typeof window.requestIdleCallback !== 'function') return
    let i = 0
    const step = (dl: IdleDeadline) => {
      while (i < SOUND_NAMES.length && (dl.timeRemaining() > 8 || dl.didTimeout)) {
        if (this.ready) return
        uriOf(SOUND_NAMES[i++])
        if (dl.didTimeout) break
      }
      if (i < SOUND_NAMES.length && !this.ready) window.requestIdleCallback(step, { timeout: 2000 })
    }
    window.requestIdleCallback(step, { timeout: 2000 })
  }

  unlock() {
    if (this.ready) return
    try {
      this.mixed.clear()
      const mk = (name: SoundName, loop: boolean, volume: number) => this.make(name, loop, volume)
      this.rain = mk('rain', true, 0)
      this.drone = mk('drone', true, 0)
      this.stingSound = mk('sting', false, 0.7)
      const fx: Partial<Record<FxName, Howl>> = {}
      for (const name of Object.keys(FX_VOL) as FxName[]) fx[name] = mk(name, name === 'phone', FX_VOL[name])
      this.fx = fx
      this.unlockStage(mk) // stages 6-9 (slice 10)
      const cues: Partial<Record<CueSound, Howl>> = {}
      for (const name of Object.keys(CUE_VOL) as CueSound[]) cues[name] = mk(name, false, CUE_VOL[name])
      this.cues = cues
      this.rain.play()
      this.drone.play()
      this.setupOutput()
      this.ready = true
      this.setScene(this.scene)
      this.startListener()
    } catch (e) {
      // Audio must never stop the game.
      console.warn('Audio unavailable', e)
    }
  }

  setScene(scene: SceneId) {
    this.scene = scene
    if (!this.ready) return
    const indoors = isInterior(scene)
    // On the journey the rain volume follows the weather (setRain), so only the drone is set here.
    // The village (outdoors in Hollowdene) is dry: B11 "dark and dry", B12 "dry air" (journey slice 10).
    if (scene !== 'journey') this.fadeTo(this.rain, scene === 'room' ? 0.28 : scene === 'hollow' ? 0.3 : indoors ? 0.12 : scene === 'village' ? 0 : 0.45, 1200)
    this.fadeTo(this.drone, scene === 'room' ? 0.1 : indoors ? 0.3 : 0.22, 1500)
    this.applyAcoustics(scene)
  }

  /** Rain loudness for the place the player stands in: 0 is dry, 1 is heavy. */
  setRain(level: number) {
    if (!this.ready || this.scene !== 'journey') return
    this.setLevel(this.rain, (0.02 + 0.5 * level) * this.quietK()) // a `silence` holds it down (journey slice 10)
  }

  // ---- where sounds come from (src/core/soundspace.ts)

  /** The thing the hero is using right now: reactions to it sound from it. */
  private source: SoundSource | null = null
  private readonly placed = { x: 0, y: 0, z: 0 }

  /** Run `fn` with sounds it plays coming from `src` (the interactable used, or a lamp). */
  withSource(src: SoundSource | null, fn: () => void) {
    const prev = this.source
    this.source = src
    try {
      fn()
    } finally {
      this.source = prev
    }
  }

  /** The current source, so a delayed reaction can keep it (`after`). */
  currentSource(): SoundSource | null {
    return this.source
  }

  /** Pan a sound that has just started to where it comes from, or to the middle of her head. */
  private place(howl: Howl, id: number, name: SoundName, at?: At | null) {
    if (!Howler.usingWebAudio) return
    try {
      const ctx: SoundSource | null = at ? { scene: this.scene, x: at.x, y: at.y ?? 1, z: at.z } : this.source
      const listener = { scene: this.scene, x: live.x, z: live.z, heading: live.heading }
      if (placeSound(name, listener, ctx, this.placed)) {
        const f = FALLOFF[name] ?? FALLOFF_DEFAULT
        howl.pos(this.placed.x, this.placed.y, this.placed.z, id)
        howl.pannerAttr(
          {
            panningModel: 'HRTF',
            distanceModel: 'inverse',
            refDistance: f.ref,
            rolloffFactor: f.rolloff,
            maxDistance: 10000,
            coneInnerAngle: 360,
            coneOuterAngle: 360,
            coneOuterGain: 0,
          },
          id,
        )
      } else {
        howl.stereo(0, id) // a sound played placed before is centred again
      }
    } catch {
      /* audio must never stop the game */
    }
  }

  // The listener follows the hero (position) and the camera (direction). Written straight to
  // the AudioListener's parameters, smoothed, only when they change: no per-frame allocation.
  private raf = 0
  private lx = NaN
  private lz = NaN
  private lyaw = NaN
  private readonly fwd = { x: 0, z: -1 }

  private startListener() {
    if (this.raf || typeof requestAnimationFrame !== 'function' || !Howler.ctx) return
    const tick = () => {
      this.raf = requestAnimationFrame(tick)
      const cx = Howler.ctx
      if (!cx || cx.state !== 'running') return
      const { x, z, yaw } = live
      if (Math.abs(x - this.lx) < 0.01 && Math.abs(z - this.lz) < 0.01 && Math.abs(yaw - this.lyaw) < 0.005) return
      this.lx = x
      this.lz = z
      this.lyaw = yaw
      forwardOf(yaw, this.fwd)
      const l = cx.listener
      const t = cx.currentTime
      try {
        if (l.positionX) {
          l.positionX.setTargetAtTime(x, t, 0.03)
          l.positionY.setTargetAtTime(EAR_Y, t, 0.03)
          l.positionZ.setTargetAtTime(z, t, 0.03)
          l.forwardX.setTargetAtTime(this.fwd.x, t, 0.03)
          l.forwardY.setTargetAtTime(0, t, 0.03)
          l.forwardZ.setTargetAtTime(this.fwd.z, t, 0.03)
          l.upX.setTargetAtTime(0, t, 0.03)
          l.upY.setTargetAtTime(1, t, 0.03)
          l.upZ.setTargetAtTime(0, t, 0.03)
        } else {
          l.setPosition(x, EAR_Y, z)
          l.setOrientation(this.fwd.x, 0, this.fwd.z, 0, 1, 0)
        }
      } catch {
        /* audio must never stop the game */
      }
    }
    this.raf = requestAnimationFrame(tick)
  }

  // ---- output: the place's reverb and a limiter, after Howler's master volume

  private comp?: DynamicsCompressorNode
  private verb?: ConvolverNode
  private wet?: GainNode
  private verbDecay = -1
  private verbTimer?: ReturnType<typeof setTimeout>
  private readonly impulses = new Map<number, AudioBuffer>()

  private setupOutput() {
    const cx = Howler.ctx
    const master = Howler.masterGain
    if (!Howler.usingWebAudio || !cx || !master || this.comp) return
    try {
      const comp = cx.createDynamicsCompressor()
      comp.threshold.value = -12
      comp.knee.value = 8
      comp.ratio.value = 3.5
      comp.attack.value = 0.004
      comp.release.value = 0.25
      const verb = cx.createConvolver()
      const wet = cx.createGain()
      wet.gain.value = 0
      master.disconnect()
      master.connect(comp) // dry
      master.connect(verb)
      verb.connect(wet)
      wet.connect(comp)
      comp.connect(cx.destination)
      this.comp = comp
      this.verb = verb
      this.wet = wet
    } catch {
      /* without it the sounds still play, dry */
    }
  }

  private impulseFor(decay: number): AudioBuffer | undefined {
    const cx = Howler.ctx
    if (!cx) return undefined
    let b = this.impulses.get(decay)
    if (!b) {
      const [l, r] = impulse(cx.sampleRate, decay)
      b = cx.createBuffer(2, l.length, cx.sampleRate)
      b.getChannelData(0).set(l)
      b.getChannelData(1).set(r)
      this.impulses.set(decay, b)
    }
    return b
  }

  /** Fade to the new place's reverb. Swapping the room is done while the reverb is silent. */
  private applyAcoustics(scene: SceneId) {
    const cx = Howler.ctx
    const verb = this.verb
    const wet = this.wet
    if (!cx || !verb || !wet) return
    const a = ACOUSTICS[scene]
    try {
      const t = cx.currentTime
      if (a.decay === this.verbDecay) {
        wet.gain.setTargetAtTime(a.wet, t, 0.3)
        return
      }
      wet.gain.setTargetAtTime(0, t, 0.06)
      if (this.verbTimer) clearTimeout(this.verbTimer)
      this.verbTimer = setTimeout(() => {
        try {
          verb.buffer = this.impulseFor(a.decay) ?? null
          this.verbDecay = a.decay
          wet.gain.setTargetAtTime(a.wet, cx.currentTime, 0.3)
        } catch {
          /* audio must never stop the game */
        }
      }, 300)
    } catch {
      /* audio must never stop the game */
    }
  }

  // ---- journey slice 10: generated journey sounds and the silence beat
  private cues: Partial<Record<CueSound, Howl>> = {}
  private quietUntil = 0
  private quietTo = 1

  private quietK(): number {
    return performance.now() < this.quietUntil ? this.quietTo : 1
  }

  /**
   * Play a journey sound. `volume` (0..1) scales its default loudness, e.g. by distance.
   * `at` is where it comes from, when the caller knows (the shrine, the trunk, the oak).
   */
  cue(name: CueSound, volume?: number, at?: At) {
    const h = this.cues[name]
    if (!h) return
    try {
      if (volume !== undefined) this.setLevel(h, Math.max(0, Math.min(1, volume)) * CUE_VOL[name])
      this.shot(name, h, name, at)
    } catch {
      /* audio must never stop the game */
    }
  }

  /** Stop a journey sound at once (the chime stops mid-note). */
  stopCue(name: CueSound) {
    try {
      this.cues[name]?.stop()
    } catch {
      /* audio must never stop the game */
    }
  }

  /** The rain and the drone drop to `to` (0: silence) for `ms`, then come back (B9, B10). */
  silence(ms: number, to = 0) {
    if (!this.ready) return
    this.quietUntil = Math.max(this.quietUntil, performance.now() + ms)
    this.quietTo = to
    try {
      // Scales the level each loop is holding (or fading to), then applies it with the music volume.
      this.scaleLevel(this.rain, to)
      this.scaleLevel(this.drone, to)
    } catch {
      /* audio must never stop the game */
    }
    setTimeout(() => {
      if (performance.now() < this.quietUntil - 20) return // a longer silence is still running
      this.quietTo = 1
      this.setScene(this.scene) // fades the drone (and, off the journey, the rain) back in
    }, ms)
  }

  sting() {
    this.shot('sting', this.stingSound, 'sting')
  }

  /** One-shot story sounds (slice 2). Missing or failed sounds are skipped silently. */
  play(name: PlayName, at?: At) {
    try {
      this.shot(name, this.fx[name], name, at)
    } catch {
      /* audio must never stop the game */
    }
  }

  /** The telephone loops until stopped. It rings from the telephone in the hero's scene. */
  phone(on: boolean) {
    const p = this.fx.phone
    if (!p) return
    try {
      if (on && !p.playing()) {
        const id = p.play()
        this.withSource(phoneSource(this.scene), () => this.place(p, id, 'phone'))
      }
      if (!on) p.stop()
    } catch {
      /* audio must never stop the game */
    }
  }

  setMuted(m: boolean) {
    Howler.mute(m)
    this.cuteMuted = m
  }

  // ---- stages 6-9 sounds (slice 10)
  private sx: Partial<Record<StageName, Howl>> = {}
  private wellHumLoop?: Howl
  private wellHumId = -1
  private dripLoop?: Howl
  /** The well has been woken by its bell (B12): it hums louder from then on. */
  private wellAwake = false
  private wellOn = false
  /** 1 normally; lower after each house searched in Stage 7 (B12: the village grows quieter). */
  private villageK = 1

  private unlockStage(mk: (name: SoundName, loop: boolean, volume: number) => Howl) {
    const sx: Partial<Record<StageName, Howl>> = {}
    for (const name of Object.keys(STAGE_VOL) as StageName[]) sx[name] = mk(name, false, STAGE_VOL[name])
    this.sx = sx
    this.wellHumLoop = mk('wellHum', true, 0)
    this.dripLoop = mk('drips', true, 0)
    this.wellHumId = this.wellHumLoop.play()
    this.dripLoop.play()
  }

  /** A Stages 6-9 sound (Fx `sound`). 'wellWake' raises the well's hum instead of playing a one-shot. */
  stage(name: StageName | 'wellWake') {
    try {
      if (name === 'wellWake') {
        this.wellAwake = true
        this.applyWell()
        return
      }
      this.shot(name, this.sx[name], name)
    } catch {
      /* audio must never stop the game */
    }
  }

  /** The well hums while the hero is in the village at night (B12 Stages 6 and 7). */
  wellHum(on: boolean, awake?: boolean) {
    this.wellOn = on
    if (awake !== undefined) this.wellAwake = awake
    const h = this.wellHumLoop
    if (on && h && this.wellHumId >= 0) this.withSource(WELL, () => this.place(h, this.wellHumId, 'wellHum'))
    this.applyWell()
  }

  /** Stage 7 (B12): "The village outside grows quieter with each" house. `houses` searched so far, 0..3. */
  villageQuiet(houses: number) {
    this.villageK = Math.max(0.25, 1 - 0.25 * Math.max(0, Math.min(3, houses)))
    this.applyWell()
    if (this.ready && this.scene === 'village') this.fadeTo(this.drone, 0.22 * this.villageK, 1500)
  }

  private applyWell() {
    const h = this.wellHumLoop
    if (!h) return
    const v = this.wellOn ? (this.wellAwake ? 0.3 : 0.13) * this.villageK : 0
    this.fadeTo(h, v, 1200)
  }

  /** Dripping in the Keeper's Way (B12 Stage 8). */
  drips(on: boolean) {
    this.fadeTo(this.dripLoop, on ? 0.35 : 0, 1000)
  }

  /** The column of rain in the chamber stops at dawn (B13 ending A). */
  rainStop() {
    if (this.ready) this.fadeTo(this.rain, 0, 3000)
  }

  // ---- cute loading-screen sounds, synthesised with Web Audio (no files, nothing to license)
  private ctx?: AudioContext
  private cuteMuted = false

  private cx(): AudioContext | undefined {
    try {
      if (!this.ctx) {
        const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
        if (!Ctor) return undefined
        this.ctx = new Ctor()
      }
      return this.ctx
    } catch {
      return undefined
    }
  }

  /** Browsers keep audio suspended until a gesture. Call on the first click or key. */
  wake() {
    void this.cx()?.resume()
  }

  private tone(freq: number, freqEnd: number, start: number, dur: number, vol: number, type: OscillatorType = 'sine') {
    const cx = this.ctx
    if (!cx || this.cuteMuted || cx.state !== 'running') return
    const t0 = cx.currentTime + start
    const osc = cx.createOscillator()
    const gain = cx.createGain()
    osc.type = type
    osc.frequency.setValueAtTime(freq, t0)
    osc.frequency.exponentialRampToValueAtTime(freqEnd, t0 + dur)
    gain.gain.setValueAtTime(0.0001, t0)
    gain.gain.exponentialRampToValueAtTime(vol, t0 + 0.02)
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur)
    osc.connect(gain).connect(this.toneOut(cx))
    osc.start(t0)
    osc.stop(t0 + dur + 0.02)
  }

  /** One struck bell in the Bell Gallery (stage 8): a bright partial over the fundamental. */
  bellNote(freq: number) {
    this.cx()
    this.tone(freq, freq * 0.998, 0, 1.4, 0.16)
    this.tone(freq * 2.76, freq * 2.75, 0, 0.6, 0.04)
  }

  /** A tiny rising "pip". `i` varies the pitch a little so a run of them does not sound mechanical. */
  squeak(i: number) {
    this.cx()
    const base = 620 + (i % 4) * 90
    this.tone(base, base * 1.55, 0, 0.14, 0.09)
    this.tone(base * 2, base * 2.6, 0.05, 0.1, 0.03)
  }

  /** Landing: a soft pop, then a sparkling major arpeggio. */
  arrive() {
    this.cx()
    this.tone(420, 190, 0, 0.12, 0.12)
    ;[784, 988, 1175, 1568].forEach((f, k) => {
      this.tone(f, f * 1.01, 0.1 + k * 0.09, 0.5, 0.07)
      this.tone(f * 2, f * 2.02, 0.1 + k * 0.09, 0.3, 0.02)
    })
  }

  // ---- mix groups (task 3.2, requirements 10.5 and 12.3)
  // Music: the rain, the drone and the dripping bed (src/core/mix.ts says why). Effects: all the rest,
  // including the telephone and the well's hum, which are loops but things in the world, and the
  // generated tones (Bell Gallery notes, loading-screen pips).
  // Each sound keeps its own level (`base`); what Howler is given is `groupGain(base, group volume)`.
  // The master volume (Howler.volume) and the limiter come after, unchanged.
  private musicK = 1
  private effectsK = 1
  private readonly mixed = new Map<Howl, { group: MixGroup; base: number; loop: boolean }>()

  private kOf(group: MixGroup): number {
    return group === 'music' ? this.musicK : this.effectsK
  }

  /** Make a sound at its own level, scaled by its group. Remembers it so a slider can reach it later. */
  private make(name: SoundName, loop: boolean, volume: number): Howl {
    const group = mixGroupOf(name)
    const h = new Howl({ src: [uriOf(name)], format: ['wav'], loop, volume: groupGain(volume, this.kOf(group)) })
    this.mixed.set(h, { group, base: volume, loop })
    return h
  }

  /** Set a sound's own level now. */
  private setLevel(h: Howl | undefined, base: number) {
    const m = h && this.mixed.get(h)
    if (!h || !m) return
    m.base = base
    h.volume(groupGain(base, this.kOf(m.group)))
  }

  /** Scale a sound's own level now (a silence). */
  private scaleLevel(h: Howl | undefined, factor: number) {
    const m = h && this.mixed.get(h)
    if (m) this.setLevel(h, m.base * factor)
  }

  /** Fade a sound to its new own level. A later slider move re-aims the fade at the same level. */
  private fadeTo(h: Howl | undefined, base: number, ms: number) {
    const m = h && this.mixed.get(h)
    if (!h || !m) return
    m.base = base
    h.fade(h.volume(), groupGain(base, this.kOf(m.group)), ms)
  }

  /** A group slider moved: bring every sound of the group, playing or not, to its level under the new volume. */
  private applyGroup(group: MixGroup) {
    const k = this.kOf(group)
    for (const [h, m] of this.mixed) {
      if (m.group !== group) continue
      // A loop eases over a few frames so the slider does not click. A one-shot is set outright.
      if (m.loop) h.fade(h.volume(), groupGain(m.base, k), 80)
      else h.volume(groupGain(m.base, k))
    }
    if (group === 'effects' && this.toneGain) this.toneGain.gain.value = this.master * this.effectsK
  }

  /** Music volume, 0 to 1: the rain, the drone and the dripping. Applies to sounds already playing. */
  setMusicVolume(v: number) {
    this.musicK = groupVolume(v)
    try {
      this.applyGroup('music')
    } catch {
      /* audio must never stop the game */
    }
  }

  /** Effects volume, 0 to 1: every sound that is not music. Applies to sounds already playing. */
  setEffectsVolume(v: number) {
    this.effectsK = groupVolume(v)
    try {
      this.applyGroup('effects')
    } catch {
      /* audio must never stop the game */
    }
  }

  // ---- system: master volume, pause, and the one-shot voice limit (requirements 10.5, 10.6, 10.9)
  private master = 1
  private toneGain?: GainNode
  /** One-shots still playing, oldest first. Only touched when a one-shot starts (not per frame). */
  private voices: (VoiceSlot & { howl: Howl; id: number })[] = []

  /** Every generated tone goes through one gain node so the master volume applies to it too. */
  private toneOut(cx: AudioContext): AudioNode {
    if (!this.toneGain) {
      this.toneGain = cx.createGain()
      this.toneGain.gain.value = this.master * this.effectsK
      this.toneGain.connect(cx.destination)
    }
    return this.toneGain
  }

  /** Start a one-shot within the voice limit (src/core/voices.ts): the oldest voice makes room. */
  private shot(group: string, howl: Howl | undefined, name: SoundName, at?: At) {
    if (!howl) return
    const now = performance.now()
    // A sound still decoding is not "playing" yet, so a just-started voice counts for a moment.
    this.voices = this.voices.filter((v) => v.howl.playing(v.id) || now - v.startedAt < 250)
    const d = admitVoice(this.voices, group)
    if (!d.play) return
    if (d.steal >= 0) {
      const old = this.voices[d.steal]
      old.howl.stop(old.id)
      this.voices.splice(d.steal, 1)
    }
    const id = howl.play()
    this.place(howl, id, name, at)
    this.voices.push({ group, startedAt: now, howl, id })
  }

  /** Master volume, 0 to 1, for Howler and the generated tones. */
  setMasterVolume(v: number) {
    this.master = Math.max(0, Math.min(1, v))
    try {
      Howler.volume(this.master)
      if (this.toneGain) this.toneGain.gain.value = this.master * this.effectsK
    } catch {
      /* audio must never stop the game */
    }
  }

  /** Pause: every sound holds where it is. */
  suspend() {
    try {
      void Howler.ctx?.suspend()
      void this.ctx?.suspend()
    } catch {
      /* audio must never stop the game */
    }
  }

  /** Resume after a pause. Call from the player's click so the browser allows it. */
  resumeAll() {
    try {
      void Howler.ctx?.resume()
      void this.ctx?.resume()
    } catch {
      /* audio must never stop the game */
    }
  }
}

export const audio = new AudioService()
