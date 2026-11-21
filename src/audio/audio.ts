import { Howl, Howler } from 'howler'
import { isInterior, type SceneId } from '../core/content'
import { admitVoice, type VoiceSlot } from '../core/voices'
import type { CueSound } from '../core/content' // journey slice 10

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

// ---- journey slice 10: generated sounds for the journey and Stages 1 to 5 (all in code, no files)

/**
 * The Lamp Song (story.md B14) in hertz, around middle C: E E G E D, then C (true: it returns
 * home) or B below it (false: "a 7th, it sounds like a question and never resolves").
 */
export const LAMP_SONG = {
  true: [329.63, 329.63, 392.0, 329.63, 293.66, 261.63],
  false: [329.63, 329.63, 392.0, 329.63, 293.66, 246.94],
} as const
// The Dunmere hum (j4_hum) reuses the stages 6-9 hum generator, `makeHum`, with LAMP_SONG.false.

/** The Tallow Green wind chime: the six notes of the Lamp Song, true version, struck on tubes. */
function makeChime(): Float32Array {
  const onsets = [0, 0.6, 1.25, 1.85, 2.5, 3.1] // uneven, as the wind strikes them
  const n = Math.floor(RATE * 5.4)
  const out = new Float32Array(n)
  LAMP_SONG.true.forEach((f0, k) => {
    const f = f0 * 2
    const start = Math.floor(RATE * onsets[k])
    for (let i = 0; start + i < n; i++) {
      const t = i / RATE
      const s =
        Math.sin(2 * Math.PI * f * t) * 0.5 * Math.exp(-t * 1.2) +
        Math.sin(2 * Math.PI * f * 2.76 * t) * 0.22 * Math.exp(-t * 2.4) +
        Math.sin(2 * Math.PI * f * 5.4 * t) * 0.08 * Math.exp(-t * 4)
      out[start + i] += s * Math.min(1, t * 600) * 0.45
    }
  })
  return out
}

/** A two-pole resonator, for wood and metal. Returns a stepping function. */
function resonator(freq: number, decay: number) {
  const r = Math.exp(-decay / RATE)
  const c = 2 * r * Math.cos((2 * Math.PI * freq) / RATE)
  let y1 = 0
  let y2 = 0
  return (x: number) => {
    const y = c * y1 - r * r * y2 + x
    y2 = y1
    y1 = y
    return y
  }
}

/** A gate latch dropping: two metal clicks and a low thunk. */
function makeLatch(): Float32Array {
  const n = Math.floor(RATE * 0.6)
  const out = new Float32Array(n)
  const hi = resonator(2400, 70)
  const hi2 = resonator(3700, 90)
  for (let i = 0; i < n; i++) {
    const t = i / RATE
    const hit = i === 0 ? 1 : i === Math.floor(RATE * 0.09) ? 0.6 : 0
    const thunk = Math.sin(2 * Math.PI * 160 * t) * Math.exp(-t * 30) * 0.4
    out[i] = hi(hit) * 0.35 + hi2(hit) * 0.22 + thunk
  }
  return out
}

/** Old wood under strain: stick-slip pulses through a woody resonance. A plank, or a gate swinging. */
function makeCreak(): Float32Array {
  const dur = 1.3
  const n = Math.floor(RATE * dur)
  const out = new Float32Array(n)
  const body = resonator(520, 140)
  const body2 = resonator(1310, 200)
  let p = 0
  for (let i = 0; i < n; i++) {
    const t = i / RATE
    const rate = 32 + 26 * Math.sin((Math.PI * t) / dur) + (Math.random() - 0.5) * 18
    p += rate / RATE
    let x = 0
    if (p >= 1) {
      p -= 1
      x = 0.6 + Math.random() * 0.4
    }
    out[i] = (body(x) * 0.06 + body2(x) * 0.04) * Math.sin((Math.PI * t) / dur)
  }
  return out
}

/** One far bark, cut off short (B10 Section 4). Then nothing. */
function makeBark(): Float32Array {
  const n = Math.floor(RATE * 0.4)
  const cut = Math.floor(RATE * 0.13)
  const out = new Float32Array(n)
  const throat = resonator(620, 260)
  let lp = 0
  for (let i = 0; i < cut; i++) {
    const t = i / RATE
    const f = 390 - 500 * t
    const src = Math.sin(2 * Math.PI * f * t) * 0.6 + (Math.random() * 2 - 1) * 0.5
    const y = throat(src) * 0.03 * Math.min(1, t * 120)
    lp += (y - lp) * 0.35 // far away: the top is gone
    out[i] = lp
  }
  return out
}

/** Paper drawn across stone: a dry rasp that swells and fades (B9 Stage 5). */
function makePageScrape(): Float32Array {
  const dur = 1.1
  const n = Math.floor(RATE * dur)
  const out = new Float32Array(n)
  const band = resonator(2600, 2400)
  for (let i = 0; i < n; i++) {
    const t = i / RATE
    const grain = 0.6 + 0.4 * Math.abs(Math.sin(2 * Math.PI * 31 * t + Math.sin(t * 9)))
    out[i] = band(Math.random() * 2 - 1) * 0.1 * grain * Math.sin((Math.PI * t) / dur)
  }
  return out
}

/** Three soft knocks and a pause (B9 Stage 1, B10 Section 3). */
function makeTap(): Float32Array {
  const out = new Float32Array(Math.floor(RATE * 1.6))
  for (let j = 0; j < 3; j++) knockAt(out, Math.floor(RATE * 0.34 * j), 0.45)
  return out
}

/** Eight seconds of the hero's own slow breathing (the silent wood, B10 Section 3). */
function makeBreath(): Float32Array {
  const n = Math.floor(RATE * 8)
  const out = new Float32Array(n)
  let lp = 0
  for (let i = 0; i < n; i++) {
    const t = i / RATE
    const c = t % 2.6
    const env = c < 1.1 ? Math.sin((Math.PI * c) / 1.1) * 0.16 : Math.sin((Math.PI * (c - 1.1)) / 1.5) * 0.22
    lp += (Math.random() * 2 - 1 - lp) * (c < 1.1 ? 0.09 : 0.06)
    out[i] = lp * env * 1.6
  }
  return out
}

/** Two footsteps behind the hero, one and two beats late (Dunmere, B10 Section 4). */
function makeLateStep2(): Float32Array {
  const lead = Math.floor(RATE * 0.45)
  const n = lead * 2 + Math.floor(RATE * 0.25)
  const out = new Float32Array(n)
  for (const [at, g] of [[lead, 1], [lead * 2, 0.7]] as const) {
    for (let i = at; i < at + Math.floor(RATE * 0.25) && i < n; i++) {
      const t = (i - at) / RATE
      out[i] += ((Math.random() * 2 - 1) * Math.exp(-t * 28) * 0.55 + Math.sin(2 * Math.PI * 75 * t) * Math.exp(-t * 40) * 0.3) * g
    }
  }
  return out
}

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
}

function buildCues(mk: (samples: Float32Array, loop: boolean, volume: number) => Howl): Record<CueSound, Howl> {
  return {
    latch: mk(makeLatch(), false, CUE_VOL.latch),
    creak: mk(makeCreak(), false, CUE_VOL.creak),
    chime: mk(makeChime(), false, CUE_VOL.chime),
    falseHum: mk(makeHum(LAMP_SONG.false), false, CUE_VOL.falseHum),
    bark: mk(makeBark(), false, CUE_VOL.bark),
    pageScrape: mk(makePageScrape(), false, CUE_VOL.pageScrape),
    tap: mk(makeTap(), false, CUE_VOL.tap),
    breath: mk(makeBreath(), false, CUE_VOL.breath),
    lateStep2: mk(makeLateStep2(), false, CUE_VOL.lateStep2),
    shrineVoice: mk(makeVoice(), false, CUE_VOL.shrineVoice),
  }
}

// ---------------------------------------------------- stages 6-9 sounds (slice 10)
// All generated here. Nothing is sampled, so there is nothing to license (ASSETS.md not needed).

/** The Lamp Song (B14): E E G E D C. The false version ends on B, a 7th: a question that never resolves. */
const LAMP_SONG_TRUE = [329.63, 329.63, 392.0, 329.63, 293.66, 261.63]
const LAMP_SONG_FALSE = [329.63, 329.63, 392.0, 329.63, 293.66, 246.94]

/** A dead telephone line: thin hiss with a faint mains hum. */
function makeHiss(): Float32Array {
  const n = Math.floor(RATE * 2.2)
  const out = new Float32Array(n)
  let hp = 0
  let prev = 0
  for (let i = 0; i < n; i++) {
    const t = i / RATE
    const w = Math.random() * 2 - 1
    hp = 0.92 * (hp + w - prev)
    prev = w
    const env = Math.min(1, t * 8) * Math.min(1, (2.2 - t) * 2)
    out[i] = (hp * 0.22 + Math.sin(2 * Math.PI * 50 * t) * 0.05) * env
  }
  return out
}

/** A heavy wooden door slamming: a low thump and a short rattle. */
function makeSlam(): Float32Array {
  const n = Math.floor(RATE * 1.1)
  const out = new Float32Array(n)
  let lp = 0
  for (let i = 0; i < n; i++) {
    const t = i / RATE
    lp += ((Math.random() * 2 - 1) - lp) * 0.2
    const thump = Math.sin(2 * Math.PI * (62 - 20 * t) * t) * Math.exp(-t * 9)
    const rattle = t > 0.05 && t < 0.35 ? lp * Math.exp(-(t - 0.05) * 14) * (Math.sin(2 * Math.PI * 30 * t) > 0 ? 1 : 0.4) : 0
    out[i] = (thump * 0.9 + lp * Math.exp(-t * 30) * 0.8 + rattle * 0.5) * Math.min(1, t * 2000)
  }
  return out
}

/** Brass on brass: the long snuffer's cap scraping down over a wick. */
function makeScrape(): Float32Array {
  const n = Math.floor(RATE * 0.7)
  const out = new Float32Array(n)
  let bp = 0
  let bv = 0
  for (let i = 0; i < n; i++) {
    const t = i / RATE
    const w = Math.random() * 2 - 1
    const f = 2600 - 1400 * (t / 0.7)
    const k = (2 * Math.PI * f) / RATE
    bp += k * bv
    bv += k * (w - bp) - 0.15 * bv
    const ring = Math.sin(2 * Math.PI * 1870 * t) * 0.15 + Math.sin(2 * Math.PI * 3140 * t) * 0.07
    out[i] = (bp * 0.35 + ring) * Math.sin(Math.PI * (t / 0.7)) * 0.8
  }
  return out
}

/** An iron bolt drawn back: a short slide, then a clack. */
function makeBolt(): Float32Array {
  const n = Math.floor(RATE * 0.9)
  const out = new Float32Array(n)
  let lp = 0
  for (let i = 0; i < n; i++) {
    const t = i / RATE
    lp += ((Math.random() * 2 - 1) - lp) * 0.35
    const slide = t < 0.5 ? lp * 0.25 * Math.sin(Math.PI * (t / 0.5)) : 0
    const c = t - 0.55
    const clack = c > 0 ? (Math.sin(2 * Math.PI * 820 * c) * 0.5 + (Math.random() * 2 - 1) * 0.4) * Math.exp(-c * 45) : 0
    out[i] = slide + clack
  }
  return out
}

/** Chalk scratched across a slate: three short gritty strokes. */
function makeScratch(): Float32Array {
  const n = Math.floor(RATE * 1.4)
  const out = new Float32Array(n)
  const strokes = [0, 0.42, 0.86]
  let hp = 0
  let prev = 0
  for (let i = 0; i < n; i++) {
    const t = i / RATE
    const w = Math.random() * 2 - 1
    hp = 0.8 * (hp + w - prev)
    prev = w
    let env = 0
    for (const s of strokes) if (t >= s && t < s + 0.3) env = Math.sin(Math.PI * ((t - s) / 0.3))
    const grit = 0.6 + 0.4 * Math.sin(2 * Math.PI * 70 * t)
    out[i] = hp * env * grit * 0.35
  }
  return out
}

/** Stone grinding on stone: low rumbling noise with a slow judder. */
function makeGrind(): Float32Array {
  const n = Math.floor(RATE * 1.8)
  const out = new Float32Array(n)
  let lp = 0
  let lp2 = 0
  for (let i = 0; i < n; i++) {
    const t = i / RATE
    lp += ((Math.random() * 2 - 1) - lp) * 0.05
    lp2 += (lp - lp2) * 0.1
    const judder = 0.6 + 0.4 * Math.sin(2 * Math.PI * 7 * t)
    out[i] = (lp2 * 3 + Math.sin(2 * Math.PI * 38 * t) * 0.2) * judder * Math.sin(Math.PI * (t / 1.8))
  }
  return out
}

/**
 * A woman humming the six notes: a soft voiced tone with slow vibrato and a closed-mouth
 * formant (B14: the Lamp Song). `notes` decides true or false.
 */
function makeHum(notes: readonly number[]): Float32Array {
  const beat = 0.62
  const n = Math.floor(RATE * (beat * notes.length + 0.8))
  const out = new Float32Array(n)
  let a = 0
  let b = 0
  notes.forEach((f, k) => {
    const start = Math.floor(RATE * k * beat)
    const len = Math.floor(RATE * (k === notes.length - 1 ? beat + 0.7 : beat))
    let phase = 0
    for (let i = 0; i < len && start + i < n; i++) {
      const t = i / RATE
      const vib = 1 + 0.006 * Math.sin(2 * Math.PI * 5 * t)
      phase += (2 * Math.PI * f * vib) / RATE
      const src = Math.sin(phase) * 0.7 + Math.sin(phase * 2) * 0.2 + Math.sin(phase * 3) * 0.08
      const env = Math.min(1, t / 0.08) * Math.min(1, (len / RATE - t) / 0.12)
      out[start + i] += src * env
    }
  })
  // a gentle low-pass, like a hum behind a closed mouth (and a door)
  const k = (2 * Math.PI * 900) / RATE
  for (let i = 0; i < n; i++) {
    a += k * b
    b += k * (out[i] - a) - 0.3 * b
    out[i] = a * 0.35
  }
  return out
}

/** Many feet shifting on stone, and cloth: the Quiet Ones in the corridor. */
function makeShift(): Float32Array {
  const n = Math.floor(RATE * 2.4)
  const out = new Float32Array(n)
  let lp = 0
  const scuffs = [0.1, 0.35, 0.5, 0.8, 1.05, 1.3, 1.6, 1.9]
  for (let i = 0; i < n; i++) {
    const t = i / RATE
    lp += ((Math.random() * 2 - 1) - lp) * 0.15
    let s = 0
    for (const at of scuffs) {
      const d = t - at
      if (d > 0 && d < 0.18) s += Math.sin(Math.PI * (d / 0.18))
    }
    out[i] = lp * (0.15 + s * 0.6) * Math.sin(Math.PI * (t / 2.4))
  }
  return out
}

/** A child counting, far off: a small high voice in two-syllable beats, no words (the caption has them). */
function makeCount(): Float32Array {
  const n = Math.floor(RATE * 3.2)
  const out = new Float32Array(n)
  let a1 = 0
  let b1 = 0
  const beats = [0, 0.75, 1.5, 2.25]
  for (let i = 0; i < n; i++) {
    const t = i / RATE
    let env = 0
    let pitch = 300
    for (let k = 0; k < beats.length; k++) {
      const d = t - beats[k]
      if (d >= 0 && d < 0.55) {
        // two syllables per number, the second a little lower
        const syl = d < 0.25 ? Math.sin(Math.PI * (d / 0.25)) : Math.sin(Math.PI * ((d - 0.28) / 0.27)) * (d > 0.28 ? 1 : 0)
        env = Math.max(0, syl)
        pitch = (d < 0.25 ? 330 : 290) - k * 4
      }
    }
    const src = (Math.random() * 2 - 1) * 0.3 + Math.sin(2 * Math.PI * pitch * t) * 0.6
    const f1 = 800 + 250 * Math.sin(t * 9)
    const k1 = (2 * Math.PI * f1) / RATE
    a1 += k1 * b1
    b1 += k1 * (src - a1) - 0.12 * b1
    out[i] = a1 * env * 0.4
  }
  return out
}

/** Water rushing through an opened sluice: a broad roar that swells and settles. */
function makeWater(): Float32Array {
  const n = Math.floor(RATE * 4)
  const out = new Float32Array(n)
  let lp = 0
  let lp2 = 0
  for (let i = 0; i < n; i++) {
    const t = i / RATE
    lp += ((Math.random() * 2 - 1) - lp) * 0.3
    lp2 += (lp - lp2) * 0.25
    const env = Math.min(1, t / 0.6) * (0.55 + 0.45 * Math.exp(-t * 0.8)) * Math.min(1, (4 - t) / 1.2)
    out[i] = (lp2 * 1.3 + lp * 0.3) * env * (0.85 + 0.15 * Math.sin(2 * Math.PI * 1.7 * t))
  }
  return out
}

/** The well's hum (B12): a low steady tone with a slow beat. Loops seamlessly (whole cycles). */
function makeWellHum(seconds = 4): Float32Array {
  const n = RATE * seconds
  const out = new Float32Array(n)
  const parts = [
    { cycles: 73 * seconds, a: 0.5 },
    { cycles: 73.5 * seconds, a: 0.35 },
    { cycles: 146 * seconds, a: 0.12 },
  ]
  for (let i = 0; i < n; i++) {
    let s = 0
    for (const p of parts) s += Math.sin((2 * Math.PI * p.cycles * i) / n) * p.a
    out[i] = s * 0.5
  }
  return out
}

/** Dripping in a tunnel: a few drops at uneven times. Loops. */
function makeDrips(seconds = 6): Float32Array {
  const n = RATE * seconds
  const out = new Float32Array(n)
  const drops = [0.4, 1.9, 2.6, 4.1, 5.3]
  for (const at of drops) {
    const start = Math.floor(RATE * at)
    const len = Math.floor(RATE * 0.25)
    const f0 = 900 + Math.random() * 500
    for (let i = 0; i < len && start + i < n; i++) {
      const t = i / RATE
      out[start + i] += Math.sin(2 * Math.PI * (f0 + 900 * t) * t) * Math.exp(-t * 30) * 0.4
    }
  }
  return out
}

type StageName = 'hiss' | 'slam' | 'scrape' | 'bolt' | 'scratch' | 'grind' | 'humTrue' | 'humFalse' | 'shift' | 'count' | 'water'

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
      this.unlockStage(mk) // stages 6-9 (slice 10)
      this.cues = buildCues(mk) // journey slice 10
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
    // The village (outdoors in Hollowdene) is dry: B11 "dark and dry", B12 "dry air" (journey slice 10).
    if (scene !== 'journey') this.rain?.fade(this.rain.volume(), scene === 'room' ? 0.28 : scene === 'hollow' ? 0.3 : indoors ? 0.12 : scene === 'village' ? 0 : 0.45, 1200)
    this.drone?.fade(this.drone.volume(), scene === 'room' ? 0.1 : indoors ? 0.3 : 0.22, 1500)
  }

  /** Rain loudness for the place the player stands in: 0 is dry, 1 is heavy. */
  setRain(level: number) {
    if (!this.ready || this.scene !== 'journey') return
    this.rain?.volume((0.02 + 0.5 * level) * this.quietK()) // a `silence` holds it down (journey slice 10)
  }

  // ---- journey slice 10: generated journey sounds and the silence beat
  private cues: Partial<Record<CueSound, Howl>> = {}
  private quietUntil = 0
  private quietTo = 1

  private quietK(): number {
    return performance.now() < this.quietUntil ? this.quietTo : 1
  }

  /** Play a journey sound. `volume` (0..1) scales its default loudness, e.g. by distance. */
  cue(name: CueSound, volume?: number) {
    const h = this.cues[name]
    if (!h) return
    try {
      if (volume !== undefined) h.volume(Math.max(0, Math.min(1, volume)) * CUE_VOL[name])
      this.shot(name, h)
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
      this.rain?.volume(this.rain.volume() * to)
      this.drone?.volume(this.drone.volume() * to)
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
    this.shot('sting', this.stingSound)
  }

  /** One-shot story sounds (slice 2). Missing or failed sounds are skipped silently. */
  play(name: 'bell' | 'knock' | 'voice' | 'snuff' | 'swell' | 'match' | 'tune' | 'tam' | 'ring' | 'thud' | 'echo1' | 'echo2' | 'echo3' | 'underKnock' | 'lateStep') {
    try {
      this.shot(name, this.fx[name])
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

  // ---- stages 6-9 sounds (slice 10)
  private sx: Partial<Record<StageName, Howl>> = {}
  private wellHumLoop?: Howl
  private dripLoop?: Howl
  /** The well has been woken by its bell (B12): it hums louder from then on. */
  private wellAwake = false
  private wellOn = false
  /** 1 normally; lower after each house searched in Stage 7 (B12: the village grows quieter). */
  private villageK = 1

  private unlockStage(mk: (samples: Float32Array, loop: boolean, volume: number) => Howl) {
    this.sx = {
      hiss: mk(makeHiss(), false, 0.35),
      slam: mk(makeSlam(), false, 0.8),
      scrape: mk(makeScrape(), false, 0.45),
      bolt: mk(makeBolt(), false, 0.6),
      scratch: mk(makeScratch(), false, 0.5),
      grind: mk(makeGrind(), false, 0.7),
      humTrue: mk(makeHum(LAMP_SONG_TRUE), false, 0.32), // quiet (B12)
      humFalse: mk(makeHum(LAMP_SONG_FALSE), false, 0.32),
      shift: mk(makeShift(), false, 0.6),
      count: mk(makeCount(), false, 0.3),
      water: mk(makeWater(), false, 0.7),
    }
    this.wellHumLoop = mk(makeWellHum(), true, 0)
    this.dripLoop = mk(makeDrips(), true, 0)
    this.wellHumLoop.play()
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
      this.shot(name, this.sx[name])
    } catch {
      /* audio must never stop the game */
    }
  }

  /** The well hums while the hero is in the village at night (B12 Stages 6 and 7). */
  wellHum(on: boolean, awake?: boolean) {
    this.wellOn = on
    if (awake !== undefined) this.wellAwake = awake
    this.applyWell()
  }

  /** Stage 7 (B12): "The village outside grows quieter with each" house. `houses` searched so far, 0..3. */
  villageQuiet(houses: number) {
    this.villageK = Math.max(0.25, 1 - 0.25 * Math.max(0, Math.min(3, houses)))
    this.applyWell()
    if (this.ready && this.scene === 'village') this.drone?.fade(this.drone.volume(), 0.22 * this.villageK, 1500)
  }

  private applyWell() {
    const h = this.wellHumLoop
    if (!h) return
    const v = this.wellOn ? (this.wellAwake ? 0.3 : 0.13) * this.villageK : 0
    h.fade(h.volume(), v, 1200)
  }

  /** Dripping in the Keeper's Way (B12 Stage 8). */
  drips(on: boolean) {
    const d = this.dripLoop
    if (d) d.fade(d.volume(), on ? 0.35 : 0, 1000)
  }

  /** The column of rain in the chamber stops at dawn (B13 ending A). */
  rainStop() {
    if (this.ready) this.rain?.fade(this.rain.volume(), 0, 3000)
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

  // ---- system: master volume, pause, and the one-shot voice limit (requirements 10.5, 10.6, 10.9)
  private master = 1
  private toneGain?: GainNode
  /** One-shots still playing, oldest first. Only touched when a one-shot starts (not per frame). */
  private voices: (VoiceSlot & { howl: Howl; id: number })[] = []

  /** Every generated tone goes through one gain node so the master volume applies to it too. */
  private toneOut(cx: AudioContext): AudioNode {
    if (!this.toneGain) {
      this.toneGain = cx.createGain()
      this.toneGain.gain.value = this.master
      this.toneGain.connect(cx.destination)
    }
    return this.toneGain
  }

  /** Start a one-shot within the voice limit (src/core/voices.ts): the oldest voice makes room. */
  private shot(group: string, howl: Howl | undefined) {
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
    this.voices.push({ group, startedAt: now, howl, id })
  }

  /** Master volume, 0 to 1, for Howler and the generated tones. */
  setMasterVolume(v: number) {
    this.master = Math.max(0, Math.min(1, v))
    try {
      Howler.volume(this.master)
      if (this.toneGain) this.toneGain.gain.value = this.master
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
