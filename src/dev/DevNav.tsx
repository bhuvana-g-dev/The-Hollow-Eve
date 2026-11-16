/**
 * TEMPORARY DEV-ONLY scene jump menu. REMOVE BEFORE SUBMISSION.
 *
 * To remove: delete the `src/dev/` folder and the two `DevNav` lines in `src/App.tsx`.
 * Nothing else depends on it. It only reads and writes the store through its public
 * `setState`, and is gated on `import.meta.env.DEV`, so it is never part of a
 * production build.
 *
 * Jumps skip the story: earlier tasks are marked done and the items the story would
 * have given you are added, so the target scene behaves as if you walked there.
 * Keyboard: Alt+1 room, Alt+2 journey, Alt+3 village, Alt+4 house (works while the
 * mouse is captured).
 */
import { useEffect, useState } from 'react'
import { COMPOSITES, TASKS, WORLD, type SceneId } from '../core/content'
import { audio } from '../audio/audio'
import { resetLive } from '../state/live'
import { useGame } from '../state/store'

interface Target {
  scene: SceneId
  label: string
  /** How many tasks (from the first) count as finished when you arrive. */
  tasksDone: number
  inventory: string[]
}

const TARGETS: Target[] = [
  { scene: 'room', label: 'Room', tasksDone: 0, inventory: [] },
  { scene: 'journey', label: 'Journey', tasksDone: 3, inventory: ['letter', 'map'] },
  { scene: 'village', label: 'Hollow village', tasksDone: 4, inventory: ['letter', 'map'] },
  { scene: 'house', label: 'House', tasksDone: 5, inventory: ['letter', 'map'] },
]

/** Every flag a finished task implies, following composite flags down to their parts. */
function flagsForTasks(count: number): Record<string, true> {
  const out: Record<string, true> = {}
  const add = (flag: string) => {
    if (out[flag]) return
    out[flag] = true
    for (const part of COMPOSITES[flag] ?? []) add(part)
  }
  for (const t of TASKS.slice(0, count)) {
    for (const step of t.steps) add(step.flag)
  }
  return out
}

function jump(t: Target) {
  const spawn = WORLD[t.scene].spawn
  resetLive(spawn.x, spawn.z)
  audio.unlock()
  audio.setScene(t.scene)
  document.exitPointerLock?.()
  useGame.setState((s) => ({
    phase: 'playing',
    scene: t.scene,
    flags: flagsForTasks(t.tasksDone),
    inventory: t.inventory,
    modal: 'none',
    target: null,
    caption: null,
    fade: false,
    fx: { ...s.fx, flickerUntil: 0 },
  }))
}

export function DevNav() {
  const [open, setOpen] = useState(false)
  const scene = useGame((s) => s.scene)

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!e.altKey) return
      const t = TARGETS[Number(e.key) - 1]
      if (!t) return
      e.preventDefault()
      jump(t)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  return (
    <div
      style={{
        position: 'fixed',
        left: 8,
        bottom: 8,
        zIndex: 10000,
        font: '12px monospace',
        color: '#ddd',
        pointerEvents: 'auto',
      }}
    >
      {open && (
        <div style={{ background: '#000c', border: '1px solid #555', padding: 6, marginBottom: 4 }}>
          {TARGETS.map((t, i) => (
            <button
              key={t.scene}
              onClick={() => jump(t)}
              style={{
                display: 'block',
                width: '100%',
                textAlign: 'left',
                margin: '2px 0',
                padding: '2px 6px',
                font: 'inherit',
                color: t.scene === scene ? '#fff' : '#bbb',
                background: t.scene === scene ? '#633' : '#222',
                border: '1px solid #555',
                cursor: 'pointer',
              }}
            >
              {i + 1}. {t.label}
            </button>
          ))}
        </div>
      )}
      <button
        onClick={() => setOpen((v) => !v)}
        style={{ font: 'inherit', color: '#ddd', background: '#222', border: '1px solid #555', cursor: 'pointer' }}
      >
        DEV {open ? '▾' : '▸'}
      </button>
    </div>
  )
}
