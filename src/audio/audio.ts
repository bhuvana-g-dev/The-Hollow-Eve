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
  private scene: 'room' | 'village' = 'room'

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

  setScene(scene: 'room' | 'village') {
    this.scene = scene
    if (!this.ready) return
    this.rain?.fade(this.rain.volume(), scene === 'room' ? 0.28 : 0.45, 1200)
    this.drone?.fade(this.drone.volume(), scene === 'room' ? 0.1 : 0.22, 1500)
  }

  sting() {
    this.stingSound?.play()
  }

  setMuted(m: boolean) {
    Howler.mute(m)
  }
}

export const audio = new AudioService()
