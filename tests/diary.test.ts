import { describe, expect, it } from 'vitest'
import fc from 'fast-check'
import { COMPOSITES, INTERACTABLES, REACTIONS, TASKS, UI_FLAGS, ZONES, type Fx } from '../src/core/content'
import { DOCUMENTS } from '../src/core/documents'
import {
  CAPTION_MAX_MS, CAPTION_MIN_MS, CAPTION_QUEUE_MAX, HEARD_MAX, captionMinMs, captionMs, captionWait, enqueueCaption,
  isWorthKeeping, logHeard,
} from '../src/core/captions'
import {
  DIARY_LINES, HERO_WORDS, OPENING, PAPER_ORDER, RECAP, diaryChapters, diaryLineCount, fates, papersRead,
} from '../src/core/diary'
import { ORIEL_TALK, canLetHerFinish, type EndingId } from '../src/core/dialogue'
import { applyFlag, type Flags } from '../src/core/flags'
import { SAVE_VERSION, parseSave, type SaveData } from '../src/core/save'

/** Slice 11: the diary, the papers, caption timing, the Oriel gate and the closing recap. */

const flagsOf = (...names: string[]): Flags => {
  let f: Flags = {}
  for (const n of names) f = applyFlag(f, n).flags
  return f
}

/** Every flag something in the game can set. */
function producedFlags(): Set<string> {
  const out = new Set<string>([...Object.keys(COMPOSITES), ...UI_FLAGS])
  for (const i of INTERACTABLES) if (i.setFlag) out.add(i.setFlag)
  for (const z of ZONES) out.add(z.flag)
  for (const d of Object.values(DOCUMENTS)) if (d.readFlag) out.add(d.readFlag)
  const walk = (list: Fx[]) => {
    for (const fx of list) {
      if (fx.kind === 'setFlag') out.add(fx.flag)
      if (fx.kind === 'after') walk(fx.fx)
    }
  }
  for (const list of Object.values(REACTIONS)) walk(list)
  return out
}

/** Every step and sub-step flag, in story order: a straight walk through the game. */
const storyOrder = (): string[] =>
  TASKS.flatMap((t) => t.steps.flatMap((s) => [...(s.subs ?? []).map((x) => x.flag), s.flag]))

describe('captions stay long enough to read, and queue instead of overwriting', () => {
  it('a caption stays longer the longer it is, within the limits', () => {
    expect(captionMs('Hush.')).toBe(CAPTION_MIN_MS)
    expect(captionMs('x'.repeat(400))).toBe(CAPTION_MAX_MS)
    const boats = 'Paper boats drift against the current. On their prows: D. PELL, S. VARLEY, I. HALLAM.'
    expect(captionMs(boats)).toBeGreaterThan(3200)
    fc.assert(
      fc.property(fc.string(), fc.string(), (a, b) => {
        if (a.length <= b.length) expect(captionMs(a)).toBeLessThanOrEqual(captionMs(b))
      }),
    )
  })

  it('gives way sooner when a line is waiting, but never before its shortest reading time', () => {
    const t = 'The stone grinds aside. A stair goes down. Far below, a child is counting.'
    expect(captionWait(t, 0, 0)).toBe(captionMs(t))
    expect(captionWait(t, 0, 1)).toBe(captionMinMs(t))
    expect(captionMinMs(t)).toBeLessThan(captionMs(t))
    expect(captionWait(t, 99999, 1)).toBe(0)
  })

  it('does not queue a line twice, and drops the oldest waiting line past the limit', () => {
    expect(enqueueCaption(['a'], 'b', 'a')).toEqual(['a'])
    expect(enqueueCaption([], 'b', 'b')).toEqual([])
    let q: string[] = []
    for (let i = 0; i < CAPTION_QUEUE_MAX + 3; i++) q = enqueueCaption(q, 'now', `line ${i}`)
    expect(q.length).toBe(CAPTION_QUEUE_MAX)
    expect(q[q.length - 1]).toBe(`line ${CAPTION_QUEUE_MAX + 2}`)
  })

  it('the diary log keeps story lines, skips nags and pickups, and stays bounded', () => {
    expect(isWorthKeeping('Not yet: take the matches.')).toBe(false)
    expect(isWorthKeeping('Matches added')).toBe(false)
  expect(isWorthKeeping('Old map added (press M)')).toBe(false) // a pickup notice with a key hint is still not story
    expect(isWorthKeeping('The river goes still.')).toBe(true)
    expect(logHeard(['a'], 'a')).toEqual(['a'])
    let log: string[] = []
    for (let i = 0; i < HEARD_MAX + 10; i++) log = logHeard(log, `line ${i}`)
    expect(log.length).toBe(HEARD_MAX)
    expect(log[0]).toBe('line 10')
  })
})

describe('the diary', () => {
  const produced = producedFlags()

  it('every line waits for a flag the game can set, and belongs to a real task', () => {
    const tasks = new Set(TASKS.map((t) => t.id))
    for (const l of DIARY_LINES) {
      expect(tasks.has(l.task), `line task ${l.task}`).toBe(true)
      if (l.after) expect(produced.has(l.after), `after ${l.after}`).toBe(true)
      if (l.unless) expect(produced.has(l.unless), `unless ${l.unless}`).toBe(true)
      expect(l.text.trim().length).toBeGreaterThan(0)
    }
  })

  it('every task gets at least one diary line', () => {
    for (const t of TASKS) expect(DIARY_LINES.some((l) => l.task === t.id), t.id).toBe(true)
  })

  it('opens on chapter I with the night and the knocks, and nothing yet done', () => {
    const ch = diaryChapters({})
    expect(ch.length).toBe(1)
    expect(ch[0]).toMatchObject({ numeral: 'I', taskId: 'task1', current: true, done: [] })
    expect(ch[0].story.length).toBe(2)
    expect(ch[0].todo).toEqual(TASKS[0].steps.map((s) => s.text))
  })

  it('writes a chapter per finished task, with what was done crossed out', () => {
    const f = flagsOf(...COMPOSITES.task1_done.flatMap((p) => COMPOSITES[p] ?? [p]), 'found_map')
    const ch = diaryChapters(f)
    expect(ch.map((c) => c.taskId)).toEqual(['task1', 'task2'])
    expect(ch[0].current).toBe(false)
    expect(ch[0].done).toEqual(TASKS[0].steps.map((s) => s.text))
    expect(ch[1].current).toBe(true)
    expect(ch[1].done).toEqual(['Find the old map in the trunk'])
    expect(ch[1].story[0]).toContain('Her old map')
  })

  it('only grows while the hero plays straight through, and ends with all ten chapters', () => {
    let f: Flags = {}
    let last = diaryLineCount(f)
    for (const flag of [...storyOrder(), 'ending_truth']) {
      f = applyFlag(f, flag).flags
      const n = diaryLineCount(f)
      expect(n, `after ${flag}`).toBeGreaterThanOrEqual(last)
      last = n
    }
    expect(diaryChapters(f).length).toBe(TASKS.length)
    expect(diaryChapters(f).every((c) => !c.current)).toBe(true)
    // The count and the chapters agree line for line.
    expect(diaryChapters(f).reduce((n, c) => n + c.story.length, 0)).toBe(last)
  })

  it('tells the telephone the way it went', () => {
    const before = storyOrder().slice(0, storyOrder().indexOf('n_read'))
    const rang = diaryChapters(flagsOf(...before, 'n_read', 'n_phone')).flatMap((c) => c.story).join(' ')
    const answered = diaryChapters(flagsOf(...before, 'n_read', 'n_answered', 'n_phone')).flatMap((c) => c.story).join(' ')
    expect(rang).toContain('I let it ring out')
    expect(answered).toContain('and I answered')
    expect(answered).not.toContain('I let it ring out')
  })

  it('writes only the ending that was chosen', () => {
    const all = (e: string) => diaryChapters(flagsOf(...storyOrder().slice(0, -1), e)).flatMap((c) => c.story).join(' ')
    expect(all('ending_truth')).toContain('I told Tam the truth')
    expect(all('ending_truth')).not.toContain('The old lie')
    expect(all('ending_lie')).toContain('The old lie')
    expect(all('ending_leave')).toContain('told him nothing')
  })

  it('the opening page has a title, lines and a way in', () => {
    expect(OPENING.title.trim()).not.toBe('')
    expect(OPENING.lines.length).toBeGreaterThan(0)
    expect(OPENING.button.trim()).not.toBe('')
  })
})

describe('papers can be read again', () => {
  it('lists every paper whose reading flag is set, in the order they are found', () => {
    expect(papersRead({}, [])).toEqual([])
    const f = flagsOf('s_register', 'j2_board', 'u_daybook')
    expect(papersRead(f, []).map((p) => p.id)).toEqual(['board', 'register', 'daybook'])
    expect(papersRead(f, [])[0].title).toBe(DOCUMENTS.board.title)
  })

  it('counts the carried torn page and photograph', () => {
    expect(papersRead({}, ['clue', 'photo']).map((p) => p.id)).toEqual(['photo_back', 'torn_page'])
  })

  it('every document an interactable opens is in the reading order', () => {
    for (const i of INTERACTABLES) if (i.doc) expect(PAPER_ORDER, i.doc).toContain(i.doc)
    for (const id of PAPER_ORDER) expect(DOCUMENTS[id], id).toBeDefined()
  })

  it('reading everything lists every paper once', () => {
    const f = flagsOf(...INTERACTABLES.filter((i) => i.doc && i.setFlag).map((i) => i.setFlag!))
    const ids = papersRead(f, ['clue', 'photo']).map((p) => p.id)
    expect(new Set(ids).size).toBe(ids.length)
    expect(ids.length).toBe(PAPER_ORDER.length)
  })
})

describe('Oriel cannot be cut short before she speaks of the mother', () => {
  const mother = ORIEL_TALK.topics.findIndex((t) => t.ask === 'Where is my mother?')

  it('"Let her finish" waits for the mother question, whatever else is asked', () => {
    expect(mother).toBeGreaterThanOrEqual(0)
    expect(canLetHerFinish([])).toBe(false)
    const others = ORIEL_TALK.topics.map((_, i) => i).filter((i) => i !== mother)
    expect(canLetHerFinish(others)).toBe(false)
    expect(canLetHerFinish([mother])).toBe(true)
  })
})

describe('the closing recap', () => {
  const endings: EndingId[] = ['truth', 'lie', 'leave']

  it('has the history and the final revelation (B13, word for word)', () => {
    expect(RECAP.lines.length).toBeGreaterThan(3)
    expect(RECAP.revelation[0]).toBe('Everything the village believed was a kindness was a lie told to a dying child.')
  })

  it('says what the hero said and what became of everyone, for every ending', () => {
    for (const e of endings) {
      expect(HERO_WORDS[e].trim()).not.toBe('')
      const list = fates(e, {})
      expect(list.length).toBeGreaterThan(3)
      for (const f of list) expect(f.who && f.what).toBeTruthy()
      expect(list.some((f) => f.who === 'Tam')).toBe(true)
    }
  })

  it("follows Dorrit's lamp from the night", () => {
    for (const e of endings) {
      const saved = fates(e, { dorrit_saved: true }).find((f) => f.who === 'Dorrit')!
      const lost = fates(e, {}).find((f) => f.who === 'Dorrit')!
      expect(saved.what).not.toBe(lost.what)
    }
  })
})

describe('the save keeps the diary voices', () => {
  const base: SaveData = {
    v: SAVE_VERSION, scene: 'room', flags: {}, inventory: [], hero: 'girl', pos: null,
    lightsOut: [], doorOpen: false, lanternOut: false, sitters: 0,
  }

  it('round-trips the log, and a save without one has none', () => {
    const s = { ...base, heard: ['The river goes still.', '"...forty-one. Forty-two..."'] }
    expect(parseSave(JSON.stringify(s))).toEqual(s)
    expect(parseSave(JSON.stringify(base))).toEqual(base)
  })

  it('drops anything in the log that is not a line of text', () => {
    const raw = JSON.stringify({ ...base, heard: ['ok', 7, '', null, 'x'.repeat(5000)] })
    expect(parseSave(raw)!.heard).toEqual(['ok'])
  })
})
