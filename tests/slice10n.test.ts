import { describe, expect, it } from 'vitest'
import {
  BELLS_WRONG, BELL_HUM, INTERACTABLES, INTERACT_POS, LAMP_SONG_ECHO_MS, MEMORY_CALL, REACTIONS, STONE_WRONG, WORLD,
  lampSongBoth, type Fx,
} from '../src/core/content'
import { boxFromCentre } from '../src/core/collision'
import { CHORUS_HOMES, MARTA, laneDistance, stepToward } from '../src/core/chorus'
import { EPILOGUES, ORIEL_TALK, SILAS_LINE, SMEAR, VOICES, splitSmear } from '../src/core/dialogue'
import { conditionalFx, flattenFx } from '../src/core/fxlogic'
import { newGallery, returnHome, wallYaw } from '../src/core/gallery'
import { LIT_WINDOWS, KEEPER_Z, breathScale, handReach, leanTargetZ } from '../src/core/sitters'
import {
  LAMPLIGHTER, houseAt, patrolSegments, segmentBoxDistance, turnToward,
} from '../src/core/walker'

/** Slice 10 (n): Stages 6 to 9 story reactions, endings and the patrol clearance (story.md B12 to B15). */

const village = WORLD.village.props
const cover = village.filter((p) => p.id === 'cart' || p.id.startsWith('deadtree_') || p.id.startsWith('fence_'))
const all = (list: readonly Fx[]) => flattenFx(list)

describe('the Lamplighter keeps clear of every hiding place (B12: at least 3 m)', () => {
  it('the cover props are the cart, four dead trees and four fences', () => {
    expect(cover.map((p) => p.id).sort()).toEqual(
      ['cart', 'deadtree_1', 'deadtree_2', 'deadtree_3', 'deadtree_4', 'fence_1', 'fence_2', 'fence_3', 'fence_4'],
    )
  })

  it('every patrol segment (both starts, the path and the loop) is >= 3 m from every cover footprint', () => {
    const segs = patrolSegments(LAMPLIGHTER)
    expect(segs.length).toBe(LAMPLIGHTER.path.length + 2)
    for (const [a, b] of segs) {
      for (const p of cover) {
        const d = segmentBoxDistance(a, b, boxFromCentre(p.x, p.z, p.w, p.d))
        expect(d, `${JSON.stringify(a)}->${JSON.stringify(b)} vs ${p.id}`).toBeGreaterThanOrEqual(3)
      }
    }
  })

  it('the distance check finds the old path that passed the cart', () => {
    const cart = cover.find((p) => p.id === 'cart')!
    expect(segmentBoxDistance({ x: 0, z: 24 }, { x: -5, z: 12 }, boxFromCentre(cart.x, cart.z, cart.w, cart.d))).toBeLessThan(1)
  })

  it('segment-to-box distance: crossing is 0, and corners and faces are measured exactly', () => {
    const box = boxFromCentre(0, 0, 2, 2)
    expect(segmentBoxDistance({ x: -5, z: 0 }, { x: 5, z: 0 }, box)).toBe(0)
    expect(segmentBoxDistance({ x: -5, z: 3 }, { x: 5, z: 3 }, box)).toBeCloseTo(2)
    expect(segmentBoxDistance({ x: 4, z: 4 }, { x: 5, z: 5 }, box)).toBeCloseTo(Math.hypot(3, 3))
    expect(segmentBoxDistance({ x: 2, z: 2 }, { x: 2, z: 2 }, box)).toBeCloseTo(Math.hypot(1, 1))
  })

  it('she still snuffs at the schoolhouse and listens at the green door; the answered start is nearer A', () => {
    const snuff = LAMPLIGHTER.path[LAMPLIGHTER.snuffAt]
    const door = LAMPLIGHTER.path[LAMPLIGHTER.doorAt]
    expect(Math.hypot(snuff.x - INTERACT_POS.school_door.x, snuff.z - INTERACT_POS.school_door.z)).toBeLessThan(3)
    expect(Math.hypot(door.x - INTERACT_POS.hallam_door.x, door.z - INTERACT_POS.hallam_door.z)).toBeLessThan(3)
    const walk = (from: { x: number; z: number }, i0: number) => {
      let d = 0
      let p = from
      for (let i = i0; i <= LAMPLIGHTER.snuffAt; i++) {
        const q = LAMPLIGHTER.path[i]
        d += Math.hypot(q.x - p.x, q.z - p.z)
        p = q
      }
      return d
    }
    expect(walk(LAMPLIGHTER.startNear, LAMPLIGHTER.nearFrom)).toBeLessThan(walk(LAMPLIGHTER.start, 0))
  })
})

describe('Stage 6 reactions (B12)', () => {
  it('n_phone: dead-line hiss, flicker and sting; n_out: the door slams once the hero is outside', () => {
    const phone = all(REACTIONS.n_phone)
    expect(phone.some((f) => f.kind === 'sound' && f.name === 'hiss')).toBe(true)
    expect(phone.some((f) => f.kind === 'sting')).toBe(true)
    expect(phone.some((f) => f.kind === 'flicker')).toBe(true)
    const out = REACTIONS.n_out
    const exit = out.find((f): f is Extract<Fx, { kind: 'exitHouse' }> => f.kind === 'exitHouse')!
    const slam = out.find((f): f is Extract<Fx, { kind: 'after' }> => f.kind === 'after' && f.fx.some((g) => g.kind === 'sound' && g.name === 'slam'))!
    expect(slam.afterMs).toBeGreaterThan(exit.afterMs)
  })

  it('the street lamps die one by one from the south, each a real lamp post, and none is an `after` (a resumed night does not replay them)', () => {
    const outs = REACTIONS.n_windows.filter((f): f is Extract<Fx, { kind: 'lampOut' }> => f.kind === 'lampOut')
    expect(outs.map((f) => f.id)).toEqual(['post_1', 'post_2', 'post_3'])
    for (let i = 1; i < outs.length; i++) {
      expect(outs[i].afterMs).toBeGreaterThan(outs[i - 1].afterMs)
      const prev = village.find((p) => p.id === outs[i - 1].id)!
      const cur = village.find((p) => p.id === outs[i].id)!
      expect(cur.z).toBeLessThan(prev.z) // south is +z: each one is further north
    }
    expect(REACTIONS.n_windows.some((f) => f.kind === 'lightOut' && f.id.startsWith('post_'))).toBe(false)
  })

  it('lamp A: the snuffer scrapes, the lamp goes out, then the exhale', () => {
    const r = REACTIONS.n_lamp_a_out
    expect(r[0]).toEqual({ kind: 'sound', name: 'scrape' })
    expect(r.some((f) => f.kind === 'lightOut' && f.id === 'lit_house_a')).toBe(true)
    expect(all(r).some((f) => f.kind === 'snuff')).toBe(true)
  })

  it('window C hums the tune once (true version); the bell and the end of the night wake the well', () => {
    expect(all(REACTIONS.n_win_c).some((f) => f.kind === 'sound' && f.name === 'humTrue')).toBe(true)
    // B14 table: Ines's window hears the Lamp Song true and false, true first.
    const order = all(REACTIONS.n_win_c).filter((f) => f.kind === 'sound').map((f) => (f as { name: string }).name)
    expect(order).toEqual(['humTrue', 'humFalse'])
    const bell = INTERACTABLES.find((i) => i.id === 'well_bell')!
    expect(bell.fx!.some((f) => f.kind === 'sound' && f.name === 'wellWake')).toBe(true)
    expect(REACTIONS.n_survive.some((f) => f.kind === 'sound' && f.name === 'wellWake')).toBe(true)
  })

  it('task7_done opens the green door by name, after the bolt, and the old no-id door is untouched', () => {
    const open = all(REACTIONS.task7_done).filter((f): f is Extract<Fx, { kind: 'openDoor' }> => f.kind === 'openDoor')
    expect(open).toEqual([{ kind: 'openDoor', id: 'lit_house_c' }])
    expect(village.some((p) => p.id === 'lit_house_c')).toBe(true)
    expect(REACTIONS.task5_done.find((f) => f.kind === 'openDoor')).toEqual({ kind: 'openDoor' })
  })

  it('n_answered: the window sitters lean toward the Keeper\u2019s House for the rest of the night', () => {
    expect(KEEPER_Z).toBe(village.find((p) => p.id === 'abandoned')!.z)
    expect(leanTargetZ(10, true, false)).toBe(KEEPER_Z)
    expect(leanTargetZ(10, false, false)).toBe(10)
    expect(leanTargetZ(10, true, true)).toBe(10)
  })

  it('the lit windows of A and C show their seated person beside the window prompts', () => {
    expect(LIT_WINDOWS.map((w) => w.house)).toEqual(['lit_house_a', 'lit_house_c'])
    const prompts = [INTERACT_POS.n_win_a, INTERACT_POS.n_win_c]
    LIT_WINDOWS.forEach((w, i) => expect(Math.abs(w.z - prompts[i].z)).toBeLessThan(0.3))
  })

  it('breathing and the reaching hand move only with motion on, and stay in range', () => {
    for (let t = 0; t < 20; t += 0.1) {
      const h = handReach(t, false)
      expect(h).toBeGreaterThanOrEqual(0)
      expect(h).toBeLessThanOrEqual(1)
      expect(handReach(t, true)).toBe(0)
      expect(breathScale(t, true)).toBe(1)
      expect(Math.abs(breathScale(t, false) - 1)).toBeLessThanOrEqual(0.02)
    }
    // It does reach the lamp every few seconds.
    let max = 0
    for (let t = 0; t < 6; t += 0.05) max = Math.max(max, handReach(t, false))
    expect(max).toBe(1)
  })
})

describe('Stage 7 (B12)', () => {
  it('the Lamplighter faces the door the hero is at, turning the short way round', () => {
    const doors = [
      { x: -6.9, z: 12 },
      { x: 6.9, z: -16 },
    ]
    expect(houseAt(-5.6, 12, doors, 4)).toBe(0)
    expect(houseAt(5.6, -16, doors, 4)).toBe(1)
    expect(houseAt(0, 0, doors, 4)).toBe(-1)
    expect(turnToward(0, 1, 0.1)).toBeCloseTo(0.1)
    expect(turnToward(3, -3, 0.1)).toBeCloseTo(3.1) // across the +/-pi seam, the short way
    expect(turnToward(0.95, 1, 0.1)).toBe(1)
  })

  it('the hearth stone in the wrong order: it shudders and the lamp dies for 6 s', () => {
    expect(STONE_WRONG).toContainEqual({ kind: 'lanternDie', ms: 6000 })
    expect(STONE_WRONG.some((f) => f.kind === 'sound' && f.name === 'grind')).toBe(true)
  })

  it('s_slate scratches; i_stone: the stone grinds and a child counts far below', () => {
    expect(REACTIONS.s_slate.some((f) => f.kind === 'sound' && f.name === 'scratch')).toBe(true)
    const stone = all(REACTIONS.i_stone)
    expect(stone.some((f) => f.kind === 'sound' && f.name === 'grind')).toBe(true)
    expect(stone.some((f) => f.kind === 'sound' && f.name === 'count')).toBe(true)
  })
})

describe('Stage 8 (B12)', () => {
  it('the memory room: mother\u2019s false voice calls "Come to bed, come to bed." with the smear, then the false tune', () => {
    const say = MEMORY_CALL.find((f): f is Extract<Fx, { kind: 'say' }> => f.kind === 'say')!
    expect(say.text).toContain('Come to bed, come to bed.')
    expect(say.text).toContain(SMEAR)
    expect(MEMORY_CALL.some((f) => f.kind === 'softFail')).toBe(false) // being called costs nothing
    expect(all(MEMORY_CALL).some((f) => f.kind === 'sound' && f.name === 'humFalse')).toBe(true)
    // B14 table: the memory room hears the Lamp Song true and false, true first.
    const order = all(MEMORY_CALL).filter((f) => f.kind === 'sound').map((f) => (f as { name: string }).name)
    expect(order).toEqual(['humTrue', 'humFalse'])
  })

  it('lampSongBoth: the false hum starts only after the true one has finished', () => {
    const [t, f] = lampSongBoth(1000) as Extract<Fx, { kind: 'after' }>[]
    expect(t.fx).toEqual([{ kind: 'sound', name: 'humTrue' }])
    expect(f.fx).toEqual([{ kind: 'sound', name: 'humFalse' }])
    // six 0.62 s notes plus the held last note: about 4.5 s
    expect(f.afterMs - t.afterMs).toBe(LAMP_SONG_ECHO_MS)
    expect(LAMP_SONG_ECHO_MS).toBeGreaterThan(6 * 620 + 800)
  })

  it('the Bell Gallery: the false hum behind the door; a wrong tune makes the Quiet Ones shift', () => {
    expect(BELL_HUM[0]).toEqual({ kind: 'sound', name: 'humFalse' })
    expect(all(BELLS_WRONG).some((f) => f.kind === 'sound' && f.name === 'shift')).toBe(true)
  })

  it('the counting, the rushing water and the last jars going out', () => {
    expect(REACTIONS.u_count.some((f) => f.kind === 'sound' && f.name === 'count')).toBe(true)
    expect(REACTIONS.u_bells.some((f) => f.kind === 'sound' && f.name === 'water')).toBe(true)
    expect(REACTIONS.u_door).toContainEqual({ kind: 'lightOut', id: 'way_jars' })
  })

  it('u_gallery: the Quiet Ones step back into their niches and face the wall', () => {
    const fs = newGallery()
    fs[0].x += 0.6
    fs[3].z -= 0.4
    let home = false
    for (let i = 0; i < 100 && !home; i++) home = returnHome(fs, 0.05, 0.5)
    expect(home).toBe(true)
    for (const f of fs) {
      expect(f.x).toBe(f.homeX)
      expect(f.z).toBe(f.homeZ)
      expect(Math.abs(wallYaw(f))).toBeCloseTo(Math.PI / 2)
    }
  })
})

describe('Stage 9 and the endings (B13, B15)', () => {
  it('Oriel\u2019s line is B15 word for word (no comma after "the same thing")', () => {
    const lie = ORIEL_TALK.topics.find((t) => t.ask === 'Why did you lie?')!
    expect(lie.answer).toEqual(['I did not lie. I left it out.', 'It is the same thing and I have told myself otherwise for twelve years.'])
  })

  it('ending A: Silas\u2019s one breath, the release, the Quiet Ones and Marta lie down, then dawn; the card waits for it', () => {
    expect(SILAS_LINE).toBe('"It was only meant to be one night."')
    expect(VOICES.find((v) => v.who === 'Silas')!.line).toBe(SILAS_LINE)
    const at = (pred: (f: Fx) => boolean) =>
      REACTIONS.ending_truth.find((f): f is Extract<Fx, { kind: 'after' }> => f.kind === 'after' && f.fx.some(pred))!.afterMs
    const silas = at((f) => f.kind === 'say' && f.text === SILAS_LINE)
    const wake = at((f) => f.kind === 'mark' && f.id === 'wake')
    const rest = at((f) => f.kind === 'mark' && f.id === 'marta_rest')
    const lie = at((f) => f.kind === 'lightOut' && f.id === 'chorus')
    const dawn = at((f) => f.kind === 'mark' && f.id === 'dawn')
    const oriel = at((f) => f.kind === 'lightOut' && f.id === 'oriel_lamp')
    expect(oriel).toBeLessThan(wake)
    expect(wake).toBeLessThan(silas)
    expect(silas).toBeLessThan(rest)
    expect(rest).toBe(lie)
    expect(rest).toBeLessThan(dawn)
    expect(EPILOGUES.truth.afterMs).toBeGreaterThan(dawn)
  })

  it('ending B: the lamps burn on and Marta walks to the front of the ring', () => {
    const marks = all(REACTIONS.ending_lie).filter((f): f is Extract<Fx, { kind: 'mark' }> => f.kind === 'mark').map((f) => f.id)
    expect(marks).toEqual(['keep', 'marta_front'])
  })

  it('ending C: Dorrit\u2019s jar is only snuffed if she was saved', () => {
    const top = REACTIONS.ending_leave.flatMap((f) => (f.kind === 'after' ? f.fx : [f]))
    expect(top.some((f) => f.kind === 'lightOut' && f.id === 'jar_dorrit')).toBe(false)
    const cond = top.find((f): f is Extract<Fx, { kind: 'ifFlag' }> => f.kind === 'ifFlag')!
    expect(cond.flag).toBe('dorrit_saved')
    expect(conditionalFx(cond, {})).toEqual([])
    expect(conditionalFx(cond, { dorrit_saved: true }).map((f) => f.kind)).toEqual(['lightOut', 'snuff'])
    // Ines's jar and Oriel's lamp still go out either way.
    expect(top.some((f) => f.kind === 'lightOut' && f.id === 'jar_ines')).toBe(true)
    expect(top.some((f) => f.kind === 'lightOut' && f.id === 'oriel_lamp')).toBe(true)
  })

  it('Marta stands off the lane and clear of the Chorus, and walks to the front at walking pace', () => {
    for (const p of [MARTA.home, MARTA.front]) {
      expect(laneDistance(p.x, p.z)).toBeGreaterThan(1.8)
      for (const [x, z] of CHORUS_HOMES) expect(Math.hypot(x - p.x, z - p.z)).toBeGreaterThan(0.6)
    }
    const p = { ...MARTA.home }
    let steps = 0
    while (!stepToward(p, MARTA.front.x, MARTA.front.z, MARTA.speed * 0.05)) steps++
    expect(p).toEqual(MARTA.front)
    expect(steps * 0.05).toBeGreaterThan(2) // walking, not a jump
  })
})

describe('the false name is a smear (B14)', () => {
  it('splitSmear turns each marker into a smear and leaves no block characters in the text', () => {
    expect(splitSmear('plain')).toEqual(['plain'])
    expect(splitSmear(`"${SMEAR}. Come here."`)).toEqual(['"', null, '. Come here."'])
    expect(splitSmear(`${SMEAR}`)).toEqual([null])
    for (const v of VOICES) {
      for (const part of splitSmear(v.line)) if (part !== null) expect(part).not.toContain('\u2592')
    }
  })
})
