import { Howl, Howler } from 'howler'
import { isInterior, type SceneId } from '../core/content'

/**
 * Audio service on Howler. All sounds are generated in code (no audio files),
 * so there is no third-party audio to license. Sounds are built lazily after
 * the first user gesture (browser autoplay rule).
 */

const RATE = 22050

function wavDataUri(samples: Float32Array): string {
  const n = samples.length
  const buf = new ArrayBuffer(44 + n * 2)
  const v = new DataView(buf)
  const w = (o: number, s: string) => [...s].forEach((c, i) => v.setUint8(o + i, c.charCodeAt(0)))
  w(0, 'RIFF')
  v.setUint32(4, 36 + n * 2, true)
  w(8, 'WAVE')
  w(12, 'fmt ')
  v.setUint32(16, 16, true)
  v.setUint16(20, 1, true)
  v.setUint16(22, 1, true)
  v.setUint32(24, RATE, true)
  v.setUint32(28, RATE * 2, true)
  v.setUint16(32, 2, true)
  v.setUint16(34, 16, true)
  w(36, 'data')
  v.setUint32(40, n * 2, true)
  for (let i = 0; i < n; i++) {
    const s = Math.max(-1, Math.min(1, samples[i]))
    v.setInt16(44 + i * 2, s * 32767, true)
  }
  const bytes = new Uint8Array(buf)
  let bin = ''
  for (let i = 0; i < bytes.length; i += 0x8000) {
    bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000))
  }
  return 'data:audio/wav;base64,' + btoa(bin)
}

/** Looping rain: filtered noise with the loop seam cross-faded. */
function makeRain(seconds = 4): Float32Array {
  const n = RATE * seconds
  const fade = RATE / 2
  const raw = new Float32Array(n + fade)
  let lp = 0
  let lp2 = 0
  for (let i = 0; i < raw.length; i++) {
    const white = Math.random() * 2 - 1
    lp += (white - lp) * 0.45
    lp2 += (lp - lp2) * 0.5
    raw[i] = lp2 * 0.9
  }
  const out = raw.slice(0, n)
  for (let i = 0; i < fade; i++) {
    const t = i / fade
    out[i] = out[i] * t + raw[n + i] * (1 - t)
  }
  return out
}

/** Looping low drone. Frequencies are chosen so a whole number of cycles fit the loop. */
function makeDrone(seconds = 4): Float32Array {
  const n = RATE * seconds
  const out = new Float32Array(n)
  const parts = [
    { cycles: 55 * seconds, a: 0.5 },
    { cycles: 55.5 * seconds, a: 0.4 },
    { cycles: 82 * seconds, a: 0.15 },
  ]
  for (let i = 0; i < n; i++) {
    let s = 0
    for (const p of parts) s += Math.sin((2 * Math.PI * p.cycles * i) / n) * p.a
    out[i] = s * 0.5
  }
  return out
}

/** One-shot low hit with noise tail. */
function makeSting(): Float32Array {
  const n = Math.floor(RATE * 1.6)
  const out = new Float32Array(n)
  let lp = 0
  for (let i = 0; i < n; i++) {
    const t = i / RATE
    const env = Math.exp(-t * 3)
    lp += (Math.random() * 2 - 1 - lp) * 0.08
    out[i] = (Math.sin(2 * Math.PI * 48 * t) * 0.8 + lp * 1.2) * env * Math.min(1, t * 80)
  }
  return out
}

/** A far bell: inharmonic partials with a long decay. */
function makeBell(): Float32Array {
  const n = Math.floor(RATE * 4.5)
  const out = new Float32Array(n)
  const partials = [
    { f: 196, a: 0.5, d: 0.9 },
    { f: 392.5, a: 0.3, d: 1.3 },
    { f: 469, a: 0.25, d: 1.6 },
    { f: 588, a: 0.15, d: 2.2 },
    { f: 784, a: 0.1, d: 2.8 },
  ]
  for (let i = 0; i < n; i++) {
    const t = i / RATE
    let s = 0
    for (const p of partials) s += Math.sin(2 * Math.PI * p.f * t) * p.a * Math.exp(-t * p.d)
    out[i] = s * Math.min(1, t * 400) * 0.55
  }
  return out
}

/** One knock: a short damped thud on wood. */
function knockAt(out: Float32Array, start: number, gain: number) {
  const len = Math.floor(RATE * 0.18)
  let lp = 0
  for (let i = 0; i < len && start + i < out.length; i++) {
    const t = i / RATE
    lp += (Math.random() * 2 - 1 - lp) * 0.3
    out[start + i] += (Math.sin(2 * Math.PI * 110 * t) * 0.7 + lp * 0.6) * Math.exp(-t * 40) * gain
  }
}

/** Three knocks and a pause, then the same knocks coming back, fainter, from all around. */
function makeKnockBack(): Float32Array {
  const out = new Float32Array(Math.floor(RATE * 5))
  const beat = Math.floor(RATE * 0.32)
  const echoes = [0, 1.5, 2.3, 3.1, 3.7]
  echoes.forEach((sec, k) => {
    const g = k === 0 ? 0.9 : 0.55 - k * 0.08
    for (let j = 0; j < 3; j++) knockAt(out, Math.floor(RATE * sec) + j * beat, g)
  })
  return out
}

/** An old telephone bell: two short bursts of a rapid two-tone ring, then silence. Loops. */
function makePhone(): Float32Array {
  const n = RATE * 3
  const out = new Float32Array(n)
  for (let i = 0; i < n; i++) {
    const t = i / RATE
    const on = (t < 0.4) || (t > 0.6 && t < 1.0)
    if (!on) continue
    const clapper = Math.sin(2 * Math.PI * 20 * t) > 0 ? 1 : 0.6
    out[i] = (Math.sin(2 * Math.PI * 920 * t) * 0.35 + Math.sin(2 * Math.PI * 1230 * t) * 0.25) * clapper * 0.6
  }
  return out
}

/** A borrowed voice: breath shaped by two moving formants. No words, no samples. */
function makeVoice(): Float32Array {
  const n = Math.floor(RATE * 1.8)
  const out = new Float32Array(n)
  let a1 = 0, b1 = 0, a2 = 0, b2 = 0
  for (let i = 0; i < n; i++) {
    const t = i / RATE
    const src = (Math.random() * 2 - 1) * 0.5 + Math.sin(2 * Math.PI * 140 * t) * 0.4
    // two resonators (simple state-variable style), formants drifting like slurred vowels
    const f1 = 500 + 200 * Math.sin(t * 5.1)
    const f2 = 1400 + 500 * Math.sin(t * 3.3 + 1)
    const k1 = (2 * Math.PI * f1) / RATE
    const k2 = (2 * Math.PI * f2) / RATE
    a1 += k1 * b1; b1 += k1 * (src - a1) - 0.08 * b1
    a2 += k2 * b2; b2 += k2 * (src - a2) - 0.1 * b2
    const syll = 0.55 + 0.45 * Math.sin(2 * Math.PI * 3.2 * t)
    const env = Math.min(1, t * 6) * Math.min(1, (1.8 - t) * 4)
    out[i] = (a1 * 0.6 + a2 * 0.3) * syll * env * 0.5
  }
  return out
}

/** A small exhale: a lamp snuffed. */
function makeSnuff(): Float32Array {
  const n = Math.floor(RATE * 0.9)
  const out = new Float32Array(n)
  let lp = 0
  for (let i = 0; i < n; i++) {
    const t = i / RATE
    lp += (Math.random() * 2 - 1 - lp) * 0.12
    out[i] = lp * Math.sin(Math.PI * Math.min(1, t / 0.9)) * 0.9
  }
  return out
}

/** The low swell when a Listener hears the hero. */
function makeSwell(): Float32Array {
  const n = Math.floor(RATE * 1.8)
  const out = new Float32Array(n)
  for (let i = 0; i < n; i++) {
    const t = i / RATE
    const env = Math.sin(Math.PI * (t / 1.8))
    out[i] = (Math.sin(2 * Math.PI * 41 * t) * 0.6 + Math.sin(2 * Math.PI * 61.5 * t) * 0.3) * env * env * 0.7
  }
  return out
}

/** Tam's voice (B12): a single unprocessed tone. A plain sine with a soft start and end. */
function makeTam(): Float32Array {
  const n = Math.floor(RATE * 1.6)
  const out = new Float32Array(n)
  for (let i = 0; i < n; i++) {
    const t = i / RATE
    const env = Math.min(1, t / 0.25) * Math.min(1, (1.6 - t) / 0.6)
    out[i] = Math.sin(2 * Math.PI * 523.25 * t) * env * 0.35
  }
  return out
}

/**
 * Two footsteps in a stone tunnel, then the same two coming back `n` times, each later and
 * fainter (B12 8.3: first one echo, then two, then three).
 */
function makeEcho(n: number): Float32Array {
  const step = (out: Float32Array, at: number, gain: number) => {
    let lp = 0
    const len = Math.floor(RATE * 0.12)
    for (let i = 0; i < len && at + i < out.length; i++) {
      const t = i / RATE
      lp += ((Math.random() * 2 - 1) - lp) * 0.25
      out[at + i] += (lp * 0.8 + Math.sin(2 * Math.PI * 90 * t) * 0.5) * Math.exp(-t * 45) * gain
    }
  }
  const pair = 0.42
  const delay = 0.55
  const out = new Float32Array(Math.floor(RATE * (pair + delay * n + 0.6)))
  for (let k = 0; k <= n; k++) {
    const g = k === 0 ? 0.7 : 0.4 * Math.pow(0.6, k - 1)
    const at = k === 0 ? 0 : RATE * (delay * k)
    step(out, Math.floor(at), g)
    step(out, Math.floor(at + RATE * pair), g * 0.9)
  }
  return out
}

/** A footstep on gravel behind the hero, after 0.45 s of silence: one beat late (B10 Section 6). */
function makeLateStep(): Float32Array {
  const lead = Math.floor(RATE * 0.45)
  const n = lead + Math.floor(RATE * 0.25)
  const out = new Float32Array(n)
  for (let i = lead; i < n; i++) {
    const t = (i - lead) / RATE
    out[i] = (Math.random() * 2 - 1) * Math.exp(-t * 28) * 0.55 + Math.sin(2 * Math.PI * 75 * t) * Math.exp(-t * 40) * 0.3
  }
  return out
}

/** One knock heard through water: low, muffled, with a slow wobble (B10 Section 5). */
function makeUnderKnock(): Float32Array {
  const n = Math.floor(RATE * 1.2)
  const out = new Float32Array(n)
  let lp = 0
  for (let i = 0; i < n; i++) {
    const t = i / RATE
    lp += ((Math.random() * 2 - 1) - lp) * 0.03
    const body = Math.sin(2 * Math.PI * (58 + 6 * Math.sin(2 * Math.PI * 3 * t)) * t) * Math.exp(-t * 7)
    out[i] = (body * 0.6 + lp * Math.exp(-t * 4) * 1.4) * 0.8
  }
  return out
}

/** A sound plank knocked: a short woody knock with a clear ring after it (slice 6). */
function makeRing(): Float32Array {
  const n = Math.floor(RATE * 0.9)
  const out = new Float32Array(n)
  for (let i = 0; i < n; i++) {
    const t = i / RATE
    const knock = (Math.random() * 2 - 1) * Math.exp(-t * 60) * 0.5
    const ring = (Math.sin(2 * Math.PI * 410 * t) + 0.4 * Math.sin(2 * Math.PI * 1130 * t)) * Math.exp(-t * 5) * 0.3
    out[i] = knock + ring
  }
  return out
}

/** A rotten plank knocked: a dull low thud and a dry crumble. */
function makeThud(): Float32Array {
  const n = Math.floor(RATE * 0.8)
  const out = new Float32Array(n)
  let lp = 0
  for (let i = 0; i < n; i++) {
    const t = i / RATE
    lp += ((Math.random() * 2 - 1) - lp) * 0.08
    const thud = Math.sin(2 * Math.PI * 70 * t) * Math.exp(-t * 18) * 0.7
    const crumble = t > 0.12 ? lp * Math.exp(-(t - 0.12) * 6) * 0.9 : 0
    out[i] = thud + crumble
  }
  return out
}

/** Striking a match. */
function makeMatch(): Float32Array {
  const n = Math.floor(RATE * 0.7)
  const out = new Float32Array(n)
  for (let i = 0; i < n; i++) {
    const t = i / RATE
    const scratch = t < 0.12 ? (Math.random() * 2 - 1) * 0.7 : 0
    const flare = t > 0.1 ? (Math.random() * 2 - 1) * 0.25 * Math.exp(-(t - 0.1) * 5) : 0
    out[i] = scratch + flare
  }
  return out
}

/**
 * The Lamp Song, true version (story.md B14): E E G E D C, ending home.
 * A music-box voice: bright partials with a quick decay.
 */
function makeTune(): Float32Array {
  const notes = [329.63, 329.63, 392.0, 329.63, 293.66, 261.63]
  const beat = 0.42
  const n = Math.floor(RATE * (beat * notes.length + 1.6))
  const out = new Float32Array(n)
  notes.forEach((f, k) => {
    const start = Math.floor(RATE * k * beat)
    const len = Math.floor(RATE * 1.6)
    for (let i = 0; i < len && start + i < n; i++) {
      const t = i / RATE
      const env = Math.exp(-t * 3.2) * Math.min(1, t * 300)
      out[start + i] += (Math.sin(2 * Math.PI * f * 2 * t) * 0.5 + Math.sin(2 * Math.PI * f * 4 * t) * 0.18 + Math.sin(2 * Math.PI * f * 6.3 * t) * 0.06) * env * 0.5
    }
  })
  return out
}

class AudioService {
  private rain?: Howl
  private drone?: Howl
  private stingSound?: Howl
  private fx: Partial<Record<'bell' | 'knock' | 'phone' | 'voice' | 'snuff' | 'swell' | 'match' | 'tune' | 'tam' | 'ring' | 'thud' | 'echo1' | 'echo2' | 'echo3' | 'underKnock' | 'lateStep', Howl>> = {}
  private ready = false
  private scene: SceneId = 'room'

  unlock() {
    if (this.ready) return
    try {
      const mk = (samples: Float32Array, loop: boolean, volume: number) =>
        new Howl({ src: [wavDataUri(samples)], format: ['wav'], loop, volume })
      this.rain = mk(makeRain(), true, 0)
      this.drone = mk(makeDrone(), true, 0)
      this.stingSound = mk(makeSting(), false, 0.7)
      this.fx = {
        bell: mk(makeBell(), false, 0.55),
        knock: mk(makeKnockBack(), false, 0.8),
        phone: mk(makePhone(), true, 0.5),
        voice: mk(makeVoice(), false, 0.7),
        snuff: mk(makeSnuff(), false, 0.6),
        swell: mk(makeSwell(), false, 0.55),
        match: mk(makeMatch(), false, 0.5),
        tune: mk(makeTune(), false, 0.6),
        tam: mk(makeTam(), false, 0.45),
        ring: mk(makeRing(), false, 0.6),
        thud: mk(makeThud(), false, 0.7),
        echo1: mk(makeEcho(1), false, 0.5),
        echo2: mk(makeEcho(2), false, 0.5),
        echo3: mk(makeEcho(3), false, 0.5),
        underKnock: mk(makeUnderKnock(), false, 0.6),
        lateStep: mk(makeLateStep(), false, 0.45),
      }
      this.rain.play()
      this.drone.play()
      this.ready = true
      this.setScene(this.scene)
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
    if (scene !== 'journey') this.rain?.fade(this.rain.volume(), scene === 'room' ? 0.28 : scene === 'hollow' ? 0.3 : indoors ? 0.12 : 0.45, 1200)
    this.drone?.fade(this.drone.volume(), scene === 'room' ? 0.1 : indoors ? 0.3 : 0.22, 1500)
  }

  /** Rain loudness for the place the player stands in: 0 is dry, 1 is heavy. */
  setRain(level: number) {
    if (!this.ready || this.scene !== 'journey') return
    this.rain?.volume(0.02 + 0.5 * level)
  }

  sting() {
    this.stingSound?.play()
  }

  /** One-shot story sounds (slice 2). Missing or failed sounds are skipped silently. */
  play(name: 'bell' | 'knock' | 'voice' | 'snuff' | 'swell' | 'match' | 'tune' | 'tam' | 'ring' | 'thud' | 'echo1' | 'echo2' | 'echo3' | 'underKnock' | 'lateStep') {
    try {
      this.fx[name]?.play()
    } catch {
      /* audio must never stop the game */
    }
  }

  /** The telephone loops until stopped. */
  phone(on: boolean) {
    const p = this.fx.phone
    if (!p) return
    if (on && !p.playing()) p.play()
    if (!on) p.stop()
  }

  setMuted(m: boolean) {
    Howler.mute(m)
    this.cuteMuted = m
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
    osc.connect(gain).connect(cx.destination)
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
}

export const audio = new AudioService()
