import { describe, expect, it } from 'vitest'
import { CUE_SOUNDS, INTERACTABLES, WORLD, type SceneId } from '../src/core/content'
import { LAMPS } from '../src/core/journey'
import {
  ACOUSTICS,
  BEHIND_M,
  MAX_SOURCE_DISTANCE,
  PLACEMENT,
  WELL,
  forwardOf,
  lampSource,
  phoneSource,
  placeSound,
  soundSourceFor,
  type SoundName,
} from '../src/core/soundspace'
import { SOUND_NAMES } from '../src/audio/synth'

const out = { x: 0, y: 0, z: 0 }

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

  it('a sound named in PLACEMENT is a SoundName', () => {
    const n: SoundName = 'water'
    expect(PLACEMENT[n]).toEqual({ anchor: 'u_sluice' })
  })
})
