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

  if (!open) {
    return (
      <button className="scrap" onClick={toggle} data-hot aria-label="Show objectives">
        <span className="blood">Objectives</span> <kbd>J</kbd>
      </button>
    )
  }

  return (
    <aside className={`task-panel ${pulse ? 'fresh' : ''}`} aria-label="Objectives">
      <Paper seed={11 + idx * 7} label="Objectives">
        <header className="task-head">
          <span className="blood small">OBJECTIVES</span>
          <span className="blood small count" aria-label={`${view.doneCount} of ${task.steps.length} done`}>
            {view.doneCount} / {task.steps.length}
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
            <p className="blood">{task.hint}</p>
          </div>
        )}
        <button className="close-x blood" onClick={toggle} data-hot aria-label="Hide objectives">
          J
        </button>
      </Paper>
    </aside>
  )
}
