/**
 * Every sound in the game, generated in code (no audio files, so nothing to license).
 * Pure TypeScript: no Howler, no DOM, so it can be tested and built ahead of time.
 *
 * `render(name)` makes a sound and finishes it for playback (`finish`): one-shots get a short
 * fade at each end so they never click, and peaks are soft-limited so they never clip harshly.
 */
import type { SoundName } from '../core/soundspace'

/** Sample rate of every generated sound. The sounds sit below 11 kHz by design, so this is enough. */
export const RATE = 22050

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

/**
 * A swarm of bats crossing overhead: many fast wing-beats (a soft flutter of filtered noise, about
 * 15 to 22 beats a second) that swell in, pass and fade, with a few thin squeaks. Atmosphere only.
 */
function makeBats(): Float32Array {
  const dur = 5
  const n = Math.floor(RATE * dur)
  const out = new Float32Array(n)
  const band = resonator(1700, 1500)
  // Many wings at slightly different rates, so it reads as a crowd and not one machine.
  const rates = [15.5, 17.3, 19, 21.4, 16.2, 20.1]
  const phases = rates.map(() => Math.random() * 6.28)
  for (let i = 0; i < n; i++) {
    const t = i / RATE
    let beat = 0
    for (let k = 0; k < rates.length; k++) beat += Math.max(0, Math.sin(2 * Math.PI * rates[k] * t + phases[k]))
    beat /= rates.length
    const swell = Math.pow(Math.sin((Math.PI * t) / dur), 1.6)
    out[i] = band(Math.random() * 2 - 1) * (0.05 + 0.2 * beat) * swell
  }
  // thin squeaks: a short fast sweep, quiet, at uneven times
  const squeaks = 9
  for (let s = 0; s < squeaks; s++) {
    const at = Math.floor(RATE * (0.5 + Math.random() * (dur - 1.2)))
    const len = Math.floor(RATE * (0.03 + Math.random() * 0.04))
    const f0 = 4200 + Math.random() * 1800
    for (let i = 0; i < len && at + i < n; i++) {
      const t = i / RATE
      out[at + i] += Math.sin(2 * Math.PI * (f0 - 9000 * t) * t) * Math.sin((Math.PI * i) / len) * 0.07
    }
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

// ---------------------------------------------------- registry and finishing

const MAKERS: Record<SoundName, () => Float32Array> = {
  rain: () => makeRain(),
  drone: () => makeDrone(),
  sting: makeSting,
  wellHum: () => makeWellHum(),
  drips: () => makeDrips(),
  bell: makeBell,
  knock: makeKnockBack,
  phone: makePhone,
  voice: makeVoice,
  snuff: makeSnuff,
  swell: makeSwell,
  match: makeMatch,
  tune: makeTune,
  tam: makeTam,
  ring: makeRing,
  thud: makeThud,
  echo1: () => makeEcho(1),
  echo2: () => makeEcho(2),
  echo3: () => makeEcho(3),
  underKnock: makeUnderKnock,
  lateStep: makeLateStep,
  latch: makeLatch,
  creak: makeCreak,
  chime: makeChime,
  falseHum: () => makeHum(LAMP_SONG.false),
  bark: makeBark,
  pageScrape: makePageScrape,
  bats: makeBats,
  tap: makeTap,
  breath: makeBreath,
  lateStep2: makeLateStep2,
  shrineVoice: makeVoice,
  hiss: makeHiss,
  slam: makeSlam,
  scrape: makeScrape,
  bolt: makeBolt,
  scratch: makeScratch,
  grind: makeGrind,
  humTrue: () => makeHum(LAMP_SONG_TRUE),
  humFalse: () => makeHum(LAMP_SONG_FALSE),
  shift: makeShift,
  count: makeCount,
  water: makeWater,
}

export const SOUND_NAMES = Object.keys(MAKERS) as SoundName[]

/** Sounds that loop. Their ends must meet, so they get no fades (their makers make them seamless). */
export const LOOPS: ReadonlySet<SoundName> = new Set<SoundName>(['rain', 'drone', 'phone', 'wellHum', 'drips'])

/** Fade-in and fade-out of a one-shot, in seconds: short enough not to soften the attack. */
export const FADE_IN_S = 0.002
export const FADE_OUT_S = 0.02

/** Above this level, peaks are bent smoothly toward 1 instead of being cut flat. */
export const SOFT_KNEE = 0.85

/** Soft-limit one sample: unchanged up to the knee, then a smooth curve that never reaches 1. */
export function softClip(x: number): number {
  const a = Math.abs(x)
  if (a <= SOFT_KNEE) return x
  const room = 1 - SOFT_KNEE
  return Math.sign(x) * (SOFT_KNEE + room * Math.tanh((a - SOFT_KNEE) / room))
}

/** Ready a sound for playback, in place: soft-limit it and, for a one-shot, fade both ends. */
export function finish(s: Float32Array, loop: boolean): Float32Array {
  const n = s.length
  for (let i = 0; i < n; i++) s[i] = softClip(s[i])
  if (loop) return s
  const fi = Math.min(n, Math.ceil(RATE * FADE_IN_S))
  for (let i = 0; i < fi; i++) s[i] *= i / fi
  const fo = Math.min(n, Math.ceil(RATE * FADE_OUT_S))
  for (let i = 0; i < fo; i++) s[n - 1 - i] *= i / fo
  return s
}

/** Make one sound, finished for playback. */
export function render(name: SoundName): Float32Array {
  return finish(MAKERS[name](), LOOPS.has(name))
}

/**
 * 16-bit mono WAV. Quantising uses triangular dither (about one step of noise), which keeps
 * quiet tails, like the bell's, smooth instead of turning gritty as they fade.
 */
export function encodeWav(samples: Float32Array, rand: () => number = Math.random): Uint8Array {
  const n = samples.length
  const buf = new ArrayBuffer(44 + n * 2)
  const v = new DataView(buf)
  const w = (o: number, s: string) => {
    for (let i = 0; i < s.length; i++) v.setUint8(o + i, s.charCodeAt(i))
  }
  w(0, 'RIFF')
  v.setUint32(4, 36 + n * 2, true)
  w(8, 'WAVE')
  w(12, 'fmt ')
  v.setUint32(16, 16, true)
  v.setUint16(20, 1, true) // PCM
  v.setUint16(22, 1, true) // mono
  v.setUint32(24, RATE, true)
  v.setUint32(28, RATE * 2, true)
  v.setUint16(32, 2, true)
  v.setUint16(34, 16, true)
  w(36, 'data')
  v.setUint32(40, n * 2, true)
  for (let i = 0; i < n; i++) {
    const q = Math.round(samples[i] * 32767 + (rand() - rand()))
    v.setInt16(44 + i * 2, Math.max(-32768, Math.min(32767, q)), true)
  }
  return new Uint8Array(buf)
}

/** A WAV as a data: URI, which Howler can load without a file. */
export function wavDataUri(samples: Float32Array): string {
  const bytes = encodeWav(samples)
  let bin = ''
  for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000))
  return 'data:audio/wav;base64,' + btoa(bin)
}

/**
 * A place's reverb: two decorrelated noise tails (left, right) that die away by 60 dB over
 * `decay` seconds and grow darker as they fade, as real rooms absorb the highs first.
 * Seeded, so a place always sounds the same.
 */
export function impulse(rate: number, decay: number, seed = 7): [Float32Array, Float32Array] {
  const n = Math.max(1, Math.floor(rate * decay))
  let a = seed >>> 0
  const rand = () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
  const out: [Float32Array, Float32Array] = [new Float32Array(n), new Float32Array(n)]
  const k60 = Math.log(1000) / n // amplitude falls by 1000x (60 dB) over the tail
  for (const ch of out) {
    let lp = 0
    for (let i = 0; i < n; i++) {
      const env = Math.exp(-k60 * i) * Math.min(1, i / (rate * 0.004))
      const bright = 0.85 - 0.7 * (i / n) // the filter closes as the tail fades
      lp += ((rand() * 2 - 1) - lp) * bright
      ch[i] = lp * env
    }
  }
  return out
}