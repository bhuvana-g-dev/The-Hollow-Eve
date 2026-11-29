import { describe, expect, it } from 'vitest'
import fc from 'fast-check'
import { escapeAction, resumeAction, shouldPause, type PauseCause, type PauseView } from '../src/core/pause'

// Task 2.4: when the pause menu opens and what Resume does (requirements 2.1, 2.7, 13.4).
const playing: PauseView = { phase: 'playing', paused: false, modal: 'none' }
const causes: PauseCause[] = ['lock-lost', 'hidden', 'blur', 'escape']

const view = fc.record({
  phase: fc.constantFrom('loading', 'title', 'warning', 'start', 'playing', 'ended'),
  paused: fc.boolean(),
  modal: fc.constantFrom('none', 'inventory', 'letter', 'map', 'diary', 'intro'),
})

describe('shouldPause', () => {
  it('every cause pauses a running game with no panel open', () => {
    for (const c of causes) expect(shouldPause(c, playing), c).toBe(true)
  })

  it('losing the mouse because a panel opened is not a pause', () => {
    expect(shouldPause('lock-lost', { ...playing, modal: 'letter' })).toBe(false)
  })

  it('a hidden tab or a lost window pauses even with a panel open', () => {
    expect(shouldPause('hidden', { ...playing, modal: 'inventory' })).toBe(true)
    expect(shouldPause('blur', { ...playing, modal: 'diary' })).toBe(true)
  })

  it('never pauses twice, and never outside play (title, start screen, end card)', () => {
    for (const c of causes) {
      expect(shouldPause(c, { ...playing, paused: true }), `${c} while paused`).toBe(false)
      for (const phase of ['loading', 'title', 'warning', 'start', 'ended']) {
        expect(shouldPause(c, { ...playing, phase }), `${c} in ${phase}`).toBe(false)
      }
    }
  })

  it('property: a pause needs a running, unpaused game; the panel only blocks lock loss and Esc', () => {
    fc.assert(
      fc.property(view, fc.constantFrom(...causes), (v, c) => {
        const r = shouldPause(c, v)
        if (v.phase !== 'playing' || v.paused) return r === false
        if (c === 'hidden' || c === 'blur') return r === true
        return r === (v.modal === 'none')
      }),
    )
  })
})

describe('escapeAction', () => {
  it('Esc pauses with no panel and closes the panel when one is open', () => {
    expect(escapeAction(playing)).toBe('pause')
    expect(escapeAction({ ...playing, modal: 'map' })).toBe('close-panel')
  })

  it('Esc does nothing while paused or outside play', () => {
    expect(escapeAction({ ...playing, paused: true })).toBe('none')
    expect(escapeAction({ ...playing, phase: 'start' })).toBe('none')
  })

  it('property: Esc and the lock-loss rule agree on when the pause menu opens', () => {
    fc.assert(
      fc.property(view, (v) => (escapeAction(v) === 'pause') === shouldPause('escape', v)),
    )
  })
})

describe('resumeAction', () => {
  it('asks for the mouse again on a desktop with no panel open', () => {
    expect(resumeAction(playing, false).relock).toBe(true)
  })

  it('leaves the mouse free when a panel was open when the game paused', () => {
    expect(resumeAction({ ...playing, paused: true, modal: 'inventory' }, false).relock).toBe(false)
  })

  it('never asks for the mouse on a touch screen', () => {
    expect(resumeAction(playing, true).relock).toBe(false)
  })
})
