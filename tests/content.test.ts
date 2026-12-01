import { describe, expect, it } from 'vitest'
import {
  COMPOSITES, INTERACTABLES, INTERACT_POS, ITEMS, REACTIONS, SAFE_POINTS, TASKS, UI_FLAGS, WORLD, ZONES,
  type Fx,
} from '../src/core/content'
import { DOCUMENTS } from '../src/core/documents'
import { applyFlag, type Flags } from '../src/core/flags'
import { flattenFx } from '../src/core/fxlogic'

/**
 * Content validation (requirements 14.3, 14.4): IDs unique and resolvable, no cycles, no empty
 * required text. Checks already in core.test.ts and slice1.test.ts (step flags produced,
 * interactable IDs unique, item references, document references) are not repeated here.
 */

const SCENES = new Set(Object.keys(WORLD))

/** Every flag something can set: interactables, zones, documents, reactions, composites, the UI. */
function producedFlags(): Set<string> {
  const out = new Set<string>([...Object.keys(COMPOSITES), ...UI_FLAGS])
  for (const i of INTERACTABLES) if (i.setFlag) out.add(i.setFlag)
  for (const z of ZONES) out.add(z.flag)
  for (const d of Object.values(DOCUMENTS)) if (d.readFlag) out.add(d.readFlag)
  forEachFx((fx) => {
    if (fx.kind === 'setFlag') out.add(fx.flag)
  })
  return out
}

/** Visit every effect in the reactions and on interactables, including nested `after` lists. */
function forEachFx(visit: (fx: Fx, where: string) => void) {
  const walk = (list: Fx[], where: string) => {
    for (const fx of list) {
      visit(fx, where)
      if (fx.kind === 'after') walk(fx.fx, `${where} > after`)
    }
  }
  for (const [flag, list] of Object.entries(REACTIONS)) walk(list, `REACTIONS.${flag}`)
  for (const i of INTERACTABLES) if (i.fx) walk(i.fx, `interactable ${i.id}`)
}

describe('content IDs (req 14.3)', () => {
  it('task ids are unique, and item ids match their keys and are unique', () => {
    const tasks = TASKS.map((t) => t.id)
    expect(new Set(tasks).size, 'duplicate task id').toBe(tasks.length)
    for (const [key, item] of Object.entries(ITEMS)) expect(item.id, `ITEMS.${key}.id`).toBe(key)
  })

  it('no id is shared between a task, an item and an interactable', () => {
    const owner = new Map<string, string>()
    const add = (id: string, kind: string) => {
      const prev = owner.get(id)
      expect(prev === undefined || prev === kind, `id "${id}" is used by a ${prev} and a ${kind}`).toBe(true)
      owner.set(id, kind)
    }
    for (const t of TASKS) add(t.id, 'task')
    for (const id of Object.keys(ITEMS)) add(id, 'item')
    for (const i of INTERACTABLES) add(i.id, 'interactable')
  })

  it('step and sub-objective flags are never reused across tasks', () => {
    const seen = new Map<string, string>()
    for (const t of TASKS) {
      for (const s of t.steps) {
        for (const f of [s.flag, ...(s.subs ?? []).map((x) => x.flag)]) {
          expect(seen.has(f), `flag "${f}" in ${t.id} is also in ${seen.get(f)}`).toBe(false)
          seen.set(f, t.id)
        }
      }
    }
  })
})

describe('content references (req 14.3)', () => {
  const produced = producedFlags()

  it('every interactable, zone and safe point is in a known scene', () => {
    for (const i of INTERACTABLES) expect(SCENES.has(i.scene), `interactable ${i.id}: scene ${i.scene}`).toBe(true)
    for (const z of ZONES) expect(SCENES.has(z.scene), `zone ${z.flag}: scene ${z.scene}`).toBe(true)
    for (const [k, p] of Object.entries(SAFE_POINTS)) expect(SCENES.has(p.scene), `safe point ${k}`).toBe(true)
  })

  it('flags an interactable or zone waits for can be produced', () => {
    for (const i of INTERACTABLES) {
      if (i.shownWhen) expect(produced.has(i.shownWhen), `${i.id}.shownWhen ${i.shownWhen}`).toBe(true)
      if (i.hiddenWhen) expect(produced.has(i.hiddenWhen), `${i.id}.hiddenWhen ${i.hiddenWhen}`).toBe(true)
    }
    for (const z of ZONES) {
      for (const f of z.requires ?? []) expect(produced.has(f), `zone ${z.flag} requires ${f}`).toBe(true)
    }
  })

  it('props point at real interactables and producible flags', () => {
    const ids = new Set(INTERACTABLES.map((i) => i.id))
    for (const [scene, w] of Object.entries(WORLD)) {
      for (const p of w.props) {
        if (p.interact) expect(ids.has(p.interact), `${scene} prop ${p.id}.interact ${p.interact}`).toBe(true)
        if (p.until) expect(produced.has(p.until), `${scene} prop ${p.id}.until ${p.until}`).toBe(true)
        if (p.after) expect(produced.has(p.after), `${scene} prop ${p.id}.after ${p.after}`).toBe(true)
      }
    }
  })

  it('interactable positions belong to interactables', () => {
    const ids = new Set(INTERACTABLES.map((i) => i.id))
    for (const id of Object.keys(INTERACT_POS)) expect(ids.has(id), `INTERACT_POS.${id}`).toBe(true)
  })

  it('every effect names a known scene, a producible flag, and non-empty text', () => {
    forEachFx((fx, where) => {
      if (fx.kind === 'enterScene') expect(SCENES.has(fx.scene), `${where}: scene ${fx.scene}`).toBe(true)
      if (fx.kind === 'setFlag') expect(produced.has(fx.flag), `${where}: flag ${fx.flag}`).toBe(true)
      if (fx.kind === 'say') expect(fx.text.trim().length, `${where}: empty caption`).toBeGreaterThan(0)
      if (fx.kind === 'softFail') expect(SAFE_POINTS[fx.at], `${where}: safe point ${fx.at}`).toBeDefined()
    })
  })

  it('every composite part is a flag something can produce', () => {
    for (const [c, parts] of Object.entries(COMPOSITES)) {
      expect(parts.length, `composite ${c} is empty`).toBeGreaterThan(0)
      for (const p of parts) expect(produced.has(p), `${c} part ${p}`).toBe(true)
    }
  })
})

describe('composite flags (req 6.6, 14.3)', () => {
  it('have no cycles', () => {
    const state = new Map<string, 'open' | 'done'>()
    const visit = (flag: string, path: string[]) => {
      const s = state.get(flag)
      if (s === 'done') return
      expect(s, `cycle: ${[...path, flag].join(' > ')}`).not.toBe('open')
      state.set(flag, 'open')
      for (const p of COMPOSITES[flag] ?? []) visit(p, [...path, flag])
      state.set(flag, 'done')
    }
    for (const c of Object.keys(COMPOSITES)) visit(c, [])
  })

  it('every task step has a world reaction, its own or through a composite that contains it', () => {
    const parents = new Map<string, string[]>()
    for (const [c, parts] of Object.entries(COMPOSITES)) {
      for (const p of parts) parents.set(p, [...(parents.get(p) ?? []), c])
    }
    const reacts = (flag: string, seen = new Set<string>()): boolean => {
      if (REACTIONS[flag]?.length) return true
      if (seen.has(flag)) return false
      seen.add(flag)
      return (parents.get(flag) ?? []).some((c) => reacts(c, seen))
    }
    for (const t of TASKS) for (const s of t.steps) expect(reacts(s.flag), `${t.id} step ${s.flag}`).toBe(true)
  })
})

describe('the world-reaction rule: every task completion changes the world (req 6.7, 7.4, 14.3)', () => {
  /** The flag the game sets when a task is complete (the composite of its steps). */
  const doneFlag = (id: string) => `${id}_done`
  /** A caption, a flag change or the end card alone is not something the player sees or hears happen. */
  const isWorld = (fx: Fx) => fx.kind !== 'say' && fx.kind !== 'setFlag' && fx.kind !== 'ending' && fx.kind !== 'after' && fx.kind !== 'ifFlag'

  it('every task id has a done flag made of exactly its steps, and a REACTIONS entry for it', () => {
    expect(TASKS.length).toBeGreaterThan(0)
    for (const t of TASKS) {
      const done = doneFlag(t.id)
      expect(COMPOSITES[done], `${done} is not a composite`).toEqual(t.steps.map((s) => s.flag))
      expect(REACTIONS[done], `${done} has no REACTIONS entry`).toBeDefined()
      expect(REACTIONS[done].length, `${done} reaction is empty`).toBeGreaterThan(0)
    }
  })

  it('each task reaction is a real reaction: it holds an effect that is not only a caption', () => {
    for (const t of TASKS) {
      const fx = flattenFx(REACTIONS[doneFlag(t.id)] ?? [])
      expect(fx.some((f) => f.kind !== 'say'), `${doneFlag(t.id)} is captions only`).toBe(true)
    }
  })

  it('no task_done key in REACTIONS or COMPOSITES points at a task that does not exist', () => {
    const known = new Set(TASKS.map((t) => doneFlag(t.id)))
    for (const key of [...Object.keys(REACTIONS), ...Object.keys(COMPOSITES)]) {
      if (/^task\d+_done$/.test(key)) expect(known.has(key), `orphan ${key}`).toBe(true)
    }
  })

  it('finishing the last step through applyFlag completes the task, and the game then finds a world reaction', () => {
    const produced = producedFlags()
    for (const t of TASKS) {
      const done = doneFlag(t.id)
      let flags: Flags = {}
      let completedBy = ''
      let path: Fx[] = []
      t.steps.forEach((s, i) => {
        const res = applyFlag(flags, s.flag)
        flags = res.flags
        if (res.added.includes(done)) {
          completedBy = s.flag
          // The store runs REACTIONS[f] for every flag added; this is that lookup, on the real result.
          path = res.added.flatMap((f) => flattenFx(REACTIONS[f] ?? []))
          expect(i, `${done} completed before its last step`).toBe(t.steps.length - 1)
        }
      })
      const last = t.steps[t.steps.length - 1].flag
      expect(completedBy, `${done} was not completed by its last step`).toBe(last)
      expect(produced.has(last), `${t.id}: nothing sets the completing flag ${last}`).toBe(true)
      expect(path.filter(isWorld).length, `${t.id}: completing it shows or sounds nothing`).toBeGreaterThan(0)
      expect(flags[done], done).toBe(true)
    }
  })
})

describe('required text (req 14.4)', () => {
  const filled = (s: string | undefined) => typeof s === 'string' && s.trim().length > 0

  it('tasks, steps and sub-objectives have text', () => {
    for (const t of TASKS) {
      for (const s of t.steps) {
        for (const sub of s.subs ?? []) expect(filled(sub.text), `${t.id} sub ${sub.flag}`).toBe(true)
      }
    }
  })

  it('items have a name and a description', () => {
    for (const [id, item] of Object.entries(ITEMS)) {
      expect(filled(item.name), `ITEMS.${id}.name`).toBe(true)
      expect(filled(item.description), `ITEMS.${id}.description`).toBe(true)
    }
  })

  it('interactables have a label, and any text or refusal they define is not empty', () => {
    for (const i of INTERACTABLES) {
      expect(filled(i.label), `${i.id}.label`).toBe(true)
      if (i.text !== undefined) expect(filled(i.text), `${i.id}.text`).toBe(true)
      if (i.requires) expect(filled(i.requires.refusal), `${i.id}.requires.refusal`).toBe(true)
    }
  })

  it('documents have a title and at least one written line', () => {
    for (const [id, d] of Object.entries(DOCUMENTS)) {
      expect(filled(d.title), `DOCUMENTS.${id}.title`).toBe(true)
      expect(d.lines.some(filled), `DOCUMENTS.${id} has no text`).toBe(true)
    }
  })
})
