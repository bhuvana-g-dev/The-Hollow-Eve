import { useTouch } from '../state/touch'

/**
 * The key bindings, as handled in src/scene/Player.tsx (requirement 12.8).
 * One list, shown on the start screen and in the pause menu. Keep it in step with the code.
 */
export const CONTROLS: ReadonlyArray<{ keys: string; action: string }> = [
  { keys: 'W A S D / arrows', action: 'move' },
  { keys: 'Mouse', action: 'camera (click the scene to capture it)' },
  { keys: 'Shift', action: 'run' },
  { keys: 'C', action: 'creep (hold)' },
  { keys: 'Q', action: 'hood the lamp (hold)' },
  { keys: 'R', action: 'strike a match (hold)' },
  { keys: 'E', action: 'interact' },
  { keys: 'Tab', action: 'belongings' },
  { keys: 'M', action: 'map' },
  { keys: 'J', action: 'objectives' },
  { keys: 'N', action: 'diary' },
  { keys: 'Esc', action: 'pause / close a panel' },
]

/** The on-screen controls, as built in src/hud/TouchControls.tsx. Shown instead on touch screens. */
export const TOUCH_CONTROLS: ReadonlyArray<{ keys: string; action: string }> = [
  { keys: 'Stick (left)', action: 'move' },
  { keys: 'Drag the screen', action: 'camera' },
  { keys: 'Run', action: 'run (tap to switch on or off)' },
  { keys: 'Creep', action: 'creep (tap to switch on or off)' },
  { keys: 'Hood', action: 'hood the lamp (tap to switch on or off)' },
  { keys: 'Match', action: 'strike a match (hold)' },
  { keys: 'Use', action: 'interact' },
  { keys: 'Belongings', action: 'belongings' },
  { keys: 'Map', action: 'map' },
  { keys: 'Objectives', action: 'objectives' },
  { keys: 'Diary', action: 'diary' },
  { keys: 'Pause', action: 'pause' },
]

export function ControlsList() {
  const touch = useTouch((s) => s.on)
  const list = touch ? TOUCH_CONTROLS : CONTROLS
  return (
    <ul className="keys blood" aria-label="Controls">
      {list.map((c) => (
        <li key={c.keys}>
          <kbd className="keep">{c.keys}</kbd> {c.action}
        </li>
      ))}
    </ul>
  )
}
