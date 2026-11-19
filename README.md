# Kiroween Village

A first-person browser horror adventure for the Kiroween 2026 Costume Contest. The player completes tasks on a torn, blood-written note to move the story forward, and every completed task changes the world.

Status: all nine stages playable, from the bedroom to the three endings. Progress is saved automatically in the browser; "Continue" on the start screen resumes it. Sound and flicker/motion can be switched off on the start screen or the pause line. Story source: `.kiro/specs/horror-village-adventure/story.md`.

## Run

Requires Node 20+ and a desktop browser with WebGL2 (Chrome, Edge, Firefox).

```
npm install
npm run dev      # http://localhost:5173
npm run check    # type check + tests (including property-based tests)
npm run build    # production build in dist/
```

On Windows PowerShell with script execution disabled, use `npm.cmd` instead of `npm`.

## Controls

| Key | Action |
| --- | --- |
| W A S D / arrows | Walk (third person; pick a girl or boy on the start screen) |
| Mouse | Turn the camera (click the scene to capture the mouse) |
| Shift | Run |
| C (hold) | Creep: slow and quiet |
| Q (hold) | Hood the lamp: dim and quieter (after you find the hooded lamp) |
| R (hold) | Strike a match to relight your lantern |
| E | Interact |
| Tab | Belongings (read the letter, open the map) |
| M | Map (after you find it) |
| J | Show or hide objectives |
| Esc | Release the mouse / close a panel |

## Structure

- `src/core/` pure game logic and content data (no React, three or DOM)
- `src/state/` Zustand store, applies world reactions
- `src/scene/` React Three Fiber scenes (room, village, player, rain, shadow)
- `src/hud/` DOM UI: torn-paper task panel, letter, map, ghost cursor
- `src/audio/` Howler audio service; all sounds are generated in code
- `tests/` Vitest + fast-check
- `.kiro/` specs, steering and hooks used to build this with Kiro

## Assets

See `ASSETS.md`.
