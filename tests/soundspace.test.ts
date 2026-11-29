import fc from 'fast-check'
import { describe, expect, it } from 'vitest'
import { CUE_SOUNDS, INTERACTABLES, WORLD, type SceneId } from '../src/core/content'
import { LAMPS } from '../src/core/journey'
import {
  ACOUSTICS,
  BEHIND_M,
  FALLOFF,
  FALLOFF_DEFAULT,
  MAX_SOURCE_DISTANCE,
  PLACEMENT,
  WELL,
  bearing,
  distanceGain,
  forwardOf,
  lampSource,
  phoneSource,
  placeSound,
  soundSourceFor,
  type Falloff,
  type SoundName,
} from '../src/core/soundspace'
import { SOUND_NAMES } from '../src/audio/synth'

const out = { x: 0, y: 0, z: 0 }

describe('how far sounds fade (distanceGain)', () => {
  const placed = Object.entries(FALLOFF) as [string, Falloff][]

  it('is full inside the reference distance and falls the further she goes', () => {
    for (const f of [FALLOFF_DEFAULT, ...placed.map(([, v]) => v)]) {
      expect(distanceGain(0, f)).toBe(1)
      expect(distanceGain(f.ref, f)).toBe(1)
      expect(distanceGain(f.ref * 0.5, f)).toBe(1)
      if (f.rolloff > 0) expect(distanceGain(f.ref * 10, f)).toBeLessThan(distanceGain(f.ref * 2, f))
    }
  })

  it('never rises with distance, stays within 0..1, and a steeper rolloff is never louder', () => {
    fc.assert(
      fc.property(
        fc.double({ min: 0.5, max: 10, noNaN: true }),
        fc.double({ min: 0, max: 2, noNaN: true }),
        fc.double({ min: 0, max: 200, noNaN: true }),
        fc.double({ min: 0, max: 200, noNaN: true }),
        (ref, rolloff, a, b) => {
          const f = { ref, rolloff }
          const [near, far] = a <= b ? [a, b] : [b, a]
          expect(distanceGain(far, f)).toBeLessThanOrEqual(distanceGain(near, f) + 1e-12)
          expect(distanceGain(far, f)).toBeGreaterThan(0)
          expect(distanceGain(far, f)).toBeLessThanOrEqual(1)
          expect(distanceGain(far, { ref, rolloff: rolloff + 0.5 })).toBeLessThanOrEqual(distanceGain(far, f) + 1e-12)
        },
      ),
    )
  })

  it('the phone is quieter at the far end of a room than the well hum is across the square', () => {
    const ph = FALLOFF.phone!
    const well = FALLOFF.wellHum!
    expect(distanceGain(20, ph)).toBeLessThan(distanceGain(20, well))
    expect(distanceGain(MAX_SOURCE_DISTANCE, well)).toBeGreaterThan(0.1) // the hum still reaches the whole square
  })
})

describe('which side a sound is heard on (bearing)', () => {
  it('a sound on her right pans right, on her left pans left, whichever way the camera faces', () => {
    for (const yaw of [0, 0.7, Math.PI / 2, Math.PI, -2.4]) {
      const f = forwardOf(yaw, { x: 0, z: 0 })
      const r = { x: -f.z, z: f.x } // her right, from forward x up
      const l = { x: 3, z: -4, yaw }
      const right = bearing(l, l.x + r.x * 5, l.z + r.z * 5)
      const left = bearing(l, l.x - r.x * 5, l.z - r.z * 5)
      expect(right.pan).toBeCloseTo(1)
      expect(left.pan).toBeCloseTo(-1)
      expect(right.front).toBeCloseTo(0)
      expect(right.dist).toBeCloseTo(5)
    }
  })

  it('at yaw 0 (north), the east is on her right and the west on her left', () => {
    expect(bearing({ x: 0, z: 0, yaw: 0 }, 5, 0).pan).toBeCloseTo(1)
    expect(bearing({ x: 0, z: 0, yaw: 0 }, -5, 0).pan).toBeCloseTo(-1)
  })

  it('turning the camera to face a sound brings it to the middle, and away puts it behind', () => {
    // A sound due north (-z): she faces it at yaw 0, has her back to it at yaw PI.
    const ahead = bearing({ x: 0, z: 0, yaw: 0 }, 0, -8)
    expect(ahead.front).toBeCloseTo(1)
    expect(Math.abs(ahead.pan)).toBeLessThan(1e-9)
    const behind = bearing({ x: 0, z: 0, yaw: Math.PI }, 0, -8)
    expect(behind.front).toBeCloseTo(-1)
    expect(Math.abs(behind.pan)).toBeLessThan(1e-9)
    // The late steps fall behind her, whichever way she faces.
    for (const heading of [0, 1, -2, Math.PI]) {
      placeSound('lateStep', { scene: 'journey', x: 1, z: 1, heading }, null, out)
      expect(bearing({ x: 1, z: 1, yaw: heading }, out.x, out.z).front).toBeCloseTo(-1)
    }
  })

  it('a sound on top of her has no side and no front', () => {
    expect(bearing({ x: 2, z: 2, yaw: 1 }, 2, 2)).toEqual({ dist: 0, pan: 0, front: 0 })
  })

  it('walking past the well leaves it behind her, and walking away lowers its gain', () => {
    // Facing north (-z), walking from the south (z 20) past the well (0, 1) to the north (z -10).
    const f = FALLOFF.wellHum!
    const at = (z: number) => ({ b: bearing({ x: 2, z, yaw: 0 }, WELL.x, WELL.z), g: distanceGain(Math.hypot(WELL.x - 2, WELL.z - z), f) })
    expect(at(20).b.pan).toBeLessThan(0) // the well is to her left (she is east of it)
    expect(at(20).b.front).toBeGreaterThan(0) // and ahead
    expect(at(-10).b.front).toBeLessThan(0) // behind her after she has passed it
    expect(at(-10).b.pan).toBeLessThan(0)
    expect(at(1).g).toBe(1)
    expect(at(20).g).toBeLessThan(at(10).g)
  })
})

describe('where sounds come from', () => {
  it('every sound has a placement, and every placement a sound', () => {
    expect(new Set(Object.keys(PLACEMENT))).toEqual(new Set(SOUND_NAMES))
    for (const c of CUE_SOUNDS) expect(SOUND_NAMES).toContain(c)
  })

  it('anchored sounds resolve to a real place', () => {
    for (const [name, p] of Object.entries(PLACEMENT)) {
      if (typeof p !== 'object') continue
      expect(soundSourceFor(p.anchor), `${name} -> ${p.anchor}`).not.toBeNull()
    }
    expect(soundSourceFor('j2_chime')?.scene).toBe('journey')
    expect(soundSourceFor('u_sluice')?.scene).toBe('way')
    expect(soundSourceFor('f_pit')?.scene).toBe('hollow')
  })

  it('an interactable sounds from its own scene and place', () => {
    const trunk = soundSourceFor('trunk')!
    const prop = WORLD.room.props.find((p) => p.interact === 'trunk')!
    expect(trunk).toEqual({ scene: 'room', x: prop.x, y: prop.h / 2, z: prop.z })
    for (const d of INTERACTABLES) {
      const s = soundSourceFor(d.id)
      if (s) expect(s.scene).toBe(d.scene)
    }
    expect(soundSourceFor('no_such_thing')).toBeNull()
  })

  it('a lamp sounds from the lamp, the phone from the phone of the scene', () => {
    const l = LAMPS[3]
    expect(lampSource(l.id)).toMatchObject({ scene: 'journey', x: l.x, z: l.z })
    expect(lampSource('oriel_lamp')).toBeNull()
    expect(phoneSource('way')?.scene).toBe('way')
    expect(phoneSource('journey')).toBeNull()
    expect(WELL.scene).toBe('village')
  })

  it('a placed sound plays from its source in her scene', () => {
    const src = { scene: 'room' as SceneId, x: 1, y: 0.3, z: 2 }
    expect(placeSound('latch', { scene: 'room', x: 0, z: 0, heading: 0 }, src, out)).toBe(true)
    expect(out).toEqual({ x: 1, y: 0.3, z: 2 })
  })

  it('falls back to her head in another scene, far away, or with no source', () => {
    const listener = { scene: 'journey' as SceneId, x: 0, z: 0, heading: 0 }
    expect(placeSound('latch', listener, { scene: 'room', x: 1, y: 0, z: 1 }, out)).toBe(false)
    expect(placeSound('latch', listener, { scene: 'journey', x: MAX_SOURCE_DISTANCE + 1, y: 0, z: 0 }, out)).toBe(false)
    expect(placeSound('latch', listener, null, out)).toBe(false)
    // Head sounds ignore any source.
    expect(placeSound('sting', listener, { scene: 'journey', x: 1, y: 0, z: 0 }, out)).toBe(false)
  })

  it('late steps fall behind her back, whichever way she faces', () => {
    for (const heading of [0, Math.PI / 2, -2.1, Math.PI]) {
      expect(placeSound('lateStep', { scene: 'journey', x: 10, z: -5, heading }, null, out)).toBe(true)
      const f = forwardOf(heading, { x: 0, z: 0 })
      const dx = out.x - 10
      const dz = out.z + 5
      expect(Math.hypot(dx, dz)).toBeCloseTo(BEHIND_M)
      expect(dx * f.x + dz * f.z).toBeCloseTo(-BEHIND_M) // straight behind
    }
  })

  it('the camera at yaw 0 looks north', () => {
    const f = forwardOf(0, { x: 1, z: 1 })
    expect(f.x).toBeCloseTo(0)
    expect(f.z).toBeCloseTo(-1)
  })

  it('every place has its acoustics', () => {
    for (const scene of Object.keys(WORLD) as SceneId[]) {
      const a = ACOUSTICS[scene]
      expect(a.decay).toBeGreaterThan(0)
      expect(a.wet).toBeGreaterThanOrEqual(0)
      expect(a.wet).toBeLessThan(0.5)
    }
    // Stone rings longer than the open forest.
    expect(ACOUSTICS.way.decay).toBeGreaterThan(ACOUSTICS.journey.decay)
  })

  it('the well hum and the phone stay placed however far she starts from them', () => {
    const far = { scene: 'village' as SceneId, x: 0, z: 1 + MAX_SOURCE_DISTANCE * 2, heading: 0 }
    expect(placeSound('wellHum', far, WELL, out)).toBe(true)
    expect(out).toEqual({ x: WELL.x, y: WELL.y, z: WELL.z })
    const way = phoneSource('way')!
    expect(placeSound('phone', { scene: 'way', x: 0, z: way.z - MAX_SOURCE_DISTANCE * 2, heading: 0 }, way, out)).toBe(true)
    // A one-shot that far off still plays in her head.
    expect(placeSound('latch', far, { scene: 'village', x: 0, y: 1, z: 1 }, out)).toBe(false)
  })

  it('a sound named in PLACEMENT is a SoundName', () => {
    const n: SoundName = 'water'
    expect(PLACEMENT[n]).toEqual({ anchor: 'u_sluice' })
  })
})
