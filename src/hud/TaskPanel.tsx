import { useEffect, useMemo, useRef, useState } from 'react'
import { TASKS } from '../core/content'
import { activeTaskIndex, taskView } from '../core/flags'
import { useGame } from '../state/store'
import { Paper } from './Paper'
import { dripSpecs } from './torn'

/** Torn-paper objectives list. Every line is written in blood. */
export function TaskPanel() {
  const flags = useGame((s) => s.flags)
  const open = useGame((s) => s.panelOpen)
  const toggle = useGame((s) => s.togglePanel)
  const idx = activeTaskIndex(flags)
  const finished = idx >= TASKS.length
  const task = TASKS[Math.min(idx, TASKS.length - 1)]
  const view = taskView(task, flags)
  const drips = useMemo(() => dripSpecs(idx + 3), [idx])

  // Announce a new objective sheet with a short "fresh blood" pulse.
  const [pulse, setPulse] = useState(false)
  const prev = useRef(idx)
  useEffect(() => {
    if (prev.current !== idx) {
      prev.current = idx
      setPulse(true)
      const t = setTimeout(() => setPulse(false), 1800)
      return () => clearTimeout(t)
    }
  }, [idx])

  // Requirement 7.5: while hidden, the scrap shows a mark when a step or task changed since.
  const sig = `${idx}:${view.doneCount}`
  const [seen, setSeen] = useState(sig)
  useEffect(() => {
    if (open) setSeen(sig)
  }, [open, sig])
  const changed = !open && seen !== sig

  // Requirement 7.8: a polite announcement of a new task title or a step just done.
  const [said, setSaid] = useState('')
  const prevView = useRef({ idx, done: view.doneSteps })
  useEffect(() => {
    const p = prevView.current
    prevView.current = { idx, done: view.doneSteps }
    if (idx !== p.idx) {
      if (!finished) setSaid(`New objective: ${task.title}`)
      return
    }
    const i = view.doneSteps.findIndex((d, k) => d && !p.done[k])
    if (i >= 0) setSaid(`Done: ${task.steps[i].text}`)
  })
  const live = (
    <div className="sr-only" role="status" aria-live="polite">
      {said}
    </div>
  )

  if (!open) {
    return (
      <>
        {live}
        <button
          className={`scrap ${changed ? 'changed' : ''}`}
          onClick={toggle}
          data-hot
          aria-label={changed ? 'Show objectives (updated)' : 'Show objectives'}
        >
          <span className="blood">Objectives</span> <kbd>J</kbd>
          {changed && <span className="scrap-new" aria-hidden="true" />}
        </button>
      </>
    )
  }

  return (
    <>
    {live}
    <aside className={`task-panel ${pulse ? 'fresh' : ''}`} aria-label="Objectives">
      <Paper seed={11 + idx * 7}>
        <header className="task-head">
          <span className="blood small">OBJECTIVES</span>
          <span className="blood small count">
            <span aria-hidden="true">{view.doneCount} / {task.steps.length}</span>
            <span className="sr-only">{`${view.doneCount} of ${task.steps.length} steps done`}</span>
          </span>
        </header>

        <h2 className="blood title">
          {task.title}
          <span className="drips" aria-hidden="true">
            {drips.map((d, i) => (
              <i key={`${idx}-${i}`} style={{ left: `${d.left}%`, height: d.height, animationDelay: `${d.delay}s` }} />
            ))}
          </span>
        </h2>
        <p className="blood brief">{task.brief}</p>

        <ul className="steps">
          {task.steps.map((s, i) => {
            const done = view.doneSteps[i]
            // Sub-objectives are shown only under the first step that is not done (story.md B10).
            const showSubs = !done && s.subs && i === view.doneSteps.indexOf(false)
            return (
              <li key={s.flag} className={`blood step-wrap`}>
                <div className={`step ${done ? 'done' : ''}`}>
                  <span className="box" aria-hidden="true">{done ? '✕' : ''}</span>
                  <span className="text">{s.text}</span>
                  <span className="sr-only">{done ? ' (done)' : ' (not done)'}</span>
                </div>
                {showSubs && (
                  <ul className="subs">
                    {s.subs!.map((sub) => {
                      const subDone = !!flags[sub.flag]
                      return (
                        <li key={sub.flag} className={`sub ${subDone ? 'done' : ''} ${sub.optional ? 'optional' : ''}`}>
                          <span className="text">{sub.text}</span>
                          {sub.optional && <span className="opt"> (if you wish)</span>}
                          <span className="sr-only">{subDone ? ' (done)' : ' (not done)'}</span>
                        </li>
                      )
                    })}
                  </ul>
                )}
              </li>
            )
          })}
        </ul>

        {!finished && (
          <div className="hint">
            <span className="blood small">HINT</span>
            <p className="blood">{task.steps[view.doneSteps.indexOf(false)]?.hint ?? task.hint}</p>
          </div>
        )}
        <button className="close-x blood" onClick={toggle} data-hot aria-label="Hide objectives">
          J
        </button>
      </Paper>
    </aside>
    </>
  )
}
