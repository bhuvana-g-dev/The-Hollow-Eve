import { Howl, Howler } from 'howler'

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

class AudioService {
  private rain?: Howl
  private drone?: Howl
  private stingSound?: Howl
  private ready = false
  private scene: 'room' | 'village' | 'journey' | 'house' = 'room'

  unlock() {
    if (this.ready) return
    try {
      const mk = (samples: Float32Array, loop: boolean, volume: number) =>
        new Howl({ src: [wavDataUri(samples)], format: ['wav'], loop, volume })
      this.rain = mk(makeRain(), true, 0)
      this.drone = mk(makeDrone(), true, 0)
      this.stingSound = mk(makeSting(), false, 0.7)
      this.rain.play()
      this.drone.play()
      this.ready = true
      this.setScene(this.scene)
    } catch (e) {
      // Audio must never stop the game.
      console.warn('Audio unavailable', e)
    }
  }

  setScene(scene: 'room' | 'village' | 'journey' | 'house') {
    this.scene = scene
    if (!this.ready) return
    // On the journey the rain volume follows the weather (setRain), so only the drone is set here.
    if (scene !== 'journey') this.rain?.fade(this.rain.volume(), scene === 'room' ? 0.28 : scene === 'house' ? 0.12 : 0.45, 1200)
    this.drone?.fade(this.drone.volume(), scene === 'room' ? 0.1 : scene === 'house' ? 0.3 : 0.22, 1500)
  }

  /** Rain loudness for the place the player stands in: 0 is dry, 1 is heavy. */
  setRain(level: number) {
    if (!this.ready || this.scene !== 'journey') return
    this.rain?.volume(0.02 + 0.5 * level)
  }

  sting() {
    this.stingSound?.play()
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
