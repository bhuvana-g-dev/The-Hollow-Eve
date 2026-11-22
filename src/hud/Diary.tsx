/**
 * The hero's diary (story clarity pass, slice 11).
 *
 * - DiarySticker: a pinned note in the corner. When the diary gains a line it stirs, bleeds
 *   and the newest line writes itself across it for a moment.
 * - DiaryModal: "The story so far" (one chapter per task: what happened, what was done, what
 *   is left), "Papers" (everything read, to read again), "Voices in the dark" (every caption).
 * - IntroModal: the first page of a new game.
 * - PapersList: the papers read so far, shared by the diary and Belongings.
 *
 * Text comes from src/core/diary.ts (DRAFT, retold from story.md). Animations are CSS and
 * stop under reduce-motion (`.calm` on the HUD, and the system setting).
 */
import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react'
import { ITEMS } from '../core/content'
import { OPENING, diaryChapters, diaryLineCount, papersRead } from '../core/diary'
import { useGame, type Modal } from '../state/store'
import { useFocusTrap } from './focus'
import { Paper } from './Paper'
import { SmearText } from './Screens'

/** How long the newest line shows on the sticker after it is written. */
const PEEK_MS = 6500

/** The newest diary line, for the sticker's peek. */
function newestLine(flags: Readonly<Record<string, true>>): string | null {
  const chapters = diaryChapters(flags)
  for (let i = chapters.length - 1; i >= 0; i--) {
    const s = chapters[i].story
    if (s.length) return s[s.length - 1]
  }
  return null
}

export function DiarySticker({ hidden }: { hidden: boolean }) {
  const flags = useGame((s) => s.flags)
  const seen = useGame((s) => s.diarySeen)
  const openModal = useGame((s) => s.openModal)
  const count = useMemo(() => diaryLineCount(flags), [flags])
  const fresh = count > seen
  const [peek, setPeek] = useState<string | null>(null)
  const prev = useRef<number | null>(null)
  // A line written while a panel is open waits, and stirs the note once the panel closes.
  const pending = useRef(false)

  useEffect(() => {
    const before = prev.current
    prev.current = count
    // Only a line written while playing stirs the note (not the lines already there on load).
    if (before !== null && count > before) pending.current = true
  }, [count])

  const peekTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  useEffect(() => {
    if (hidden || !pending.current) return
    pending.current = false
    // Read with the diary open: nothing new to announce.
    if (useGame.getState().diarySeen >= count) return
    setPeek(newestLine(flags))
    if (peekTimer.current) clearTimeout(peekTimer.current)
    peekTimer.current = setTimeout(() => setPeek(null), PEEK_MS)
  }, [hidden, count, flags])
  useEffect(() => () => clearTimeout(peekTimer.current), [])

  return (
    <button
      className={`diary-sticker ${fresh ? 'fresh' : ''} ${peek && !hidden ? 'stir' : ''} ${hidden ? 'away' : ''}`}
      onClick={() => openModal('diary')}
      data-hot
      tabIndex={hidden ? -1 : 0}
      aria-hidden={hidden || undefined}
      aria-label={fresh ? 'Open the diary (new lines)' : 'Open the diary'}
    >
      <span className="pin" aria-hidden="true" />
      <span className="blood sticker-title">Diary</span> <kbd className="blood">N</kbd>
      {fresh && <span className="scrap-new" aria-hidden="true" />}
      {peek && (
        <span className="diary-peek blood" key={count} aria-hidden="true">
          {peek.length > 110 ? `${peek.slice(0, 107)}...` : peek}
        </span>
      )}
      {peek && <span className="sr-only" role="status">{`New in your diary: ${peek}`}</span>}
    </button>
  )
}

/** Papers read so far, each with "Read". `back` is the panel a paper returns to. */
export function PapersList({ back }: { back: Modal }) {
  const flags = useGame((s) => s.flags)
  const inventory = useGame((s) => s.inventory)
  const openModal = useGame((s) => s.openModal)
  const openDoc = useGame((s) => s.openDoc)
  const papers = useMemo(() => papersRead(flags, inventory), [flags, inventory])
  const hasLetter = inventory.includes('letter')
  if (!hasLetter && papers.length === 0) return <p className="blood small-note">Nothing read yet.</p>
  return (
    <ul className="inv papers">
      {hasLetter && (
        <li className="blood">
          <strong>{ITEMS.letter.name}</strong>
          <button className="btn small-btn" onClick={() => openModal('letter', back)}>Read</button>
        </li>
      )}
      {papers.map((p) => (
        <li key={p.id} className="blood">
          <strong>{p.title}</strong>
          <button className="btn small-btn" onClick={() => openDoc(p.id, back)}>Read</button>
        </li>
      ))}
    </ul>
  )
}

type Tab = 'story' | 'papers' | 'voices'

export function DiaryModal() {
  const flags = useGame((s) => s.flags)
  const heard = useGame((s) => s.heard)
  const seen = useGame((s) => s.diarySeen)
  const markSeen = useGame((s) => s.markDiarySeen)
  const close = useGame((s) => s.closeModal)
  const [tab, setTab] = useState<Tab>('story')
  const ref = useRef<HTMLDivElement>(null)
  const pages = useRef<HTMLDivElement>(null)
  useFocusTrap(ref, tab)

  const chapters = useMemo(() => diaryChapters(flags), [flags])
  const total = useMemo(() => diaryLineCount(flags), [flags])
  // Lines past what was seen when the diary opened write themselves in.
  const [seenAtOpen] = useState(seen)
  useEffect(() => {
    markSeen(total)
  }, [total, markSeen])

  // Open on the newest page.
  useEffect(() => {
    const el = pages.current
    if (el) el.scrollTop = el.scrollHeight
  }, [tab])

  let lineNo = 0
  let fresh = 0
  return (
    <div className="modal" ref={ref} tabIndex={-1} role="dialog" aria-label="Diary">
      <Paper seed={909} className="sheet diary-sheet">
        <div className="diary-ghost" aria-hidden="true" />
        <h2 className="blood title small-title diary-title">My diary</h2>
        <div className="diary-tabs" role="tablist" aria-label="Diary pages">
          {(
            [
              ['story', 'The story so far'],
              ['papers', 'Papers'],
              ['voices', 'Voices in the dark'],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              role="tab"
              aria-selected={tab === id}
              className={`btn small-btn diary-tab ${tab === id ? 'danger' : ''}`}
              onClick={() => setTab(id)}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="diary-pages" ref={pages} role="tabpanel" aria-label={tab}>
          {tab === 'story' &&
            chapters.map((c) => (
              <section key={c.taskId} className={`chapter ${c.current ? 'current' : ''}`}>
                <h3 className="blood chapter-title">
                  <span className="numeral">{c.numeral}.</span> {c.title}
                  {c.current && <span className="small-note"> (still being written)</span>}
                </h3>
                {c.story.map((line) => {
                  const isNew = lineNo++ >= seenAtOpen
                  const delay = isNew ? fresh++ : 0
                  return (
                    <p
                      key={line}
                      className={`blood ink ${isNew ? 'ink-new' : ''}`}
                      style={isNew ? ({ '--i': delay } as CSSProperties) : undefined}
                    >
                      {line}
                    </p>
                  )
                })}
                {c.done.length > 0 && (
                  <ul className="diary-done blood" aria-label="Done">
                    {c.done.map((d) => (
                      <li key={d}>{d}</li>
                    ))}
                  </ul>
                )}
                {c.current && c.todo.length > 0 && (
                  <div className="diary-todo blood">
                    <span className="small">NOW</span> {c.brief}
                    <ul aria-label="Still to do">
                      {c.todo.map((d) => (
                        <li key={d}>{d}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </section>
            ))}

          {tab === 'papers' && (
            <>
              <p className="blood small-note">Everything you have read. Read it again whenever you like.</p>
              <PapersList back="diary" />
            </>
          )}

          {tab === 'voices' &&
            (heard.length === 0 ? (
              <p className="blood small-note">Nothing yet. Every line you hear is written here.</p>
            ) : (
              <ol className="heard">
                {heard.map((h, i) => (
                  <li key={`${i}-${h}`} className="blood">
                    <SmearText text={h} />
                  </li>
                ))}
              </ol>
            ))}
        </div>

        <div className="row">
          <button className="btn" onClick={close}>Close <kbd>N</kbd> <kbd>Esc</kbd></button>
        </div>
      </Paper>
    </div>
  )
}

/** The first page of a new game (B9 Stage 1 "Opening"). Lines write themselves in, one by one. */
export function IntroModal() {
  const close = useGame((s) => s.closeModal)
  const ref = useRef<HTMLDivElement>(null)
  useFocusTrap(ref)
  return (
    <div className="modal intro" ref={ref} tabIndex={-1} role="dialog" aria-label={OPENING.title}>
      <div className="intro-flash" aria-hidden="true" />
      <Paper seed={1031} className="sheet narrow intro-sheet">
        <h1 className="blood title big intro-title">{OPENING.title}</h1>
        <div className="intro-lines">
          {OPENING.lines.map((l, i) => (
            <p key={l} className="blood ink ink-new" style={{ '--i': i } as CSSProperties}>
              {l}
            </p>
          ))}
        </div>
        <div className="row intro-go">
          <button className="btn danger" onClick={close} autoFocus>
            {OPENING.button}
          </button>
        </div>
        <p className="blood small-note intro-keys">Your diary keeps everything that happens. Open it with <kbd>N</kbd>.</p>
      </Paper>
    </div>
  )
}
