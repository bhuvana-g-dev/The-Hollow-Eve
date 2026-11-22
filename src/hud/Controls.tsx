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

export function ControlsList() {
  return (
    <ul className="keys blood" aria-label="Controls">
      {CONTROLS.map((c) => (
        <li key={c.keys}>
          <kbd>{c.keys}</kbd> {c.action}
        </li>
      ))}
    </ul>
  )
}
