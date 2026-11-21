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
 * Keyboard: Alt+1 room, Alt+2 journey, Alt+3 village, Alt+4 house, Alt+5 the night,
 * Alt+6 the investigation, Alt+7 the underground, Alt+8 the hollow
 * (works while the mouse is captured).
 */
import { useEffect, useState } from 'react'
import { COMPOSITES, TASKS, WORLD, type SceneId } from '../core/content'
import { audio } from '../audio/audio'
import { resetLive } from '../state/live'
import { useGame } from '../state/store'
import { resetChorusState, resetGalleryState, resetJourneyEvents, stopEncounter } from '../state/encounter'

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
  // Stage 6 starts in the house: read the torn page from the belongings (Tab) to begin.
  { scene: 'house', label: 'The Night', tasksDone: 6, inventory: ['letter', 'map', 'matches', 'hoodlamp', 'clue'] },
  // Stage 7 starts in the village after the night (the Lamplighter is not placed by a jump).
  { scene: 'village', label: 'The Investigation', tasksDone: 7, inventory: ['letter', 'map', 'matches', 'hoodlamp', 'clue'] },
  // Stage 8 starts at the foot of the stair under the hearth.
  { scene: 'way', label: 'The Underground', tasksDone: 8, inventory: ['letter', 'map', 'matches', 'hoodlamp', 'clue'] },
  // Stage 9 starts at the chamber door, with the shoe and the iron key from Stage 8.
  { scene: 'hollow', label: 'The Hollow', tasksDone: 9, inventory: ['letter', 'map', 'matches', 'hoodlamp', 'clue', 'ckey', 'shoe'] },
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
  // Also set every composite that is now complete (task1_done ...). Otherwise the first flag set
  // after a jump completes them all at once and replays old reactions (task4_done's arrive).
  let changed = true
  while (changed) {
    changed = false
    for (const [c, parts] of Object.entries(COMPOSITES)) {
      if (!out[c] && parts.every((p) => out[p])) {
        out[c] = true
        changed = true
      }
    }
  }
  return out
}

function jump(t: Target) {
  const spawn = WORLD[t.scene].spawn
  resetLive(spawn.x, spawn.z)
  stopEncounter()
  resetGalleryState()
  resetChorusState()
  resetJourneyEvents()
  audio.unlock()
  audio.setScene(t.scene)
  // A jump leaves the pause menu (clicking DEV frees the mouse, which pauses). The mouse lock is
  // kept as it is: releasing it here would open the pause menu again.
  useGame.getState().resume()
  useGame.setState((s) => ({
    // Re-read the spawn even when jumping into the scene already shown.
    spawnOverride: null,
    spawnNonce: s.spawnNonce + 1,
    phase: 'playing',
    scene: t.scene,
    flags: flagsForTasks(t.tasksDone),
    inventory: t.inventory,
    modal: 'none',
    target: null,
    caption: null,
    fade: false,
    // Story lights that a jump skipped: Silas's lamp went out when the village was explored.
    fx: {
      ...s.fx,
      flickerUntil: 0,
      lanternOut: false,
      // All three houses searched by Stage 8: six sitters (B12). None before.
      sitters: t.tasksDone >= 8 ? 6 : 0,
      windowFlashUntil: 0,
      nightSitters: 0,
      lightsOut:
        t.tasksDone >= 7
          ? ['lit_house_b', 'lit_house_a', 'post_1', 'post_2', 'post_3'] // as if Dorrit's lamp was lost
          : t.tasksDone >= 5
            ? ['lit_house_b']
            : [],
    },
    hush: { live: 0, step: 0 },
    hushHinted: false,
    hushHold: false,
    ending: null,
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
              key={t.label}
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
