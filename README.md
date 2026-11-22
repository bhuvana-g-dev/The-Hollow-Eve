# Kiroween Village

A first-person browser horror adventure for the Kiroween 2026 Costume Contest. The player completes tasks on a torn, blood-written note to move the story forward, and every completed task changes the world.

Status: all nine stages playable, from the bedroom to the three endings. Progress is saved automatically in the browser; "Continue" on the start screen resumes it. Story source: `.kiro/specs/horror-village-adventure/story.md`.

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
| W A S D / arrows | Move (third person; pick a girl or boy on the start screen) |
| Mouse | Turn the camera (click the scene to capture the mouse) |
| Shift | Run |
| C (hold) | Creep: slow and quiet |
| Q (hold) | Hood the lamp: dim and quieter (after you find the hooded lamp) |
| R (hold) | Strike a match to relight your lantern |
| E | Interact |
| Tab | Open your belongings (read the letter, open the map). Inside a panel, Tab moves between its buttons |
| M | Map (after you find it) |
| J | Show or hide objectives |
| Esc | Close the open panel; otherwise pause |

Pause: Esc, losing the mouse (for example switching windows) or hiding the tab opens the pause menu: Resume, Settings, Controls, Quit to title. While paused the hero, the creatures, story timers and sound all stop. Click **Resume** to capture the mouse again. The same key list is on the start screen and under Controls in the pause menu.

## Settings

Open **Settings** on the start screen or in the pause menu. Settings are kept in the browser between visits.

| Setting | Range |
| --- | --- |
| Sound | on / off |
| Volume | 0 to 100% (master volume for all sounds) |
| Subtitles | on (default) / off. Off hides the caption line |
| Mouse sensitivity | x0.3 to x2.5 |
| Invert camera up/down | on / off |
| Motion | on / off. Off stops drips, the hero's bob, swaying and animated turns (reduce-motion). It follows the system "reduce motion" setting until you change it |
| Light flicker | on / off. Off makes every flickering light and lightning flash a slow, soft change (reduce-flicker). It follows Motion until you change it |
| Text size | 85% to 140% |
| Quality | Low (pixel ratio 1, no edge smoothing) / High (pixel ratio up to 1.5, edge smoothing). Edge smoothing changes the next time the game view opens |

## Save

The game saves itself every few seconds while you play, when you pause, and when the tab is hidden or closed. The save is kept in `localStorage` (key `hollow-eve-save`, schema version in the `v` field). **Continue** on the start screen resumes it; **New game** asks before erasing it. **Quit to title** keeps the save. A save from another version, or a damaged one, is ignored and a new game starts. Reaching an ending clears the save.

If the browser has no WebGL2 the game shows a notice instead of starting. If the graphics card drops the WebGL context, or an error stops the game, a screen offers a reload; the last save is kept.

## Structure

- `src/core/` pure game logic and content data (no React, three or DOM)
- `src/state/` Zustand store, applies world reactions
- `src/scene/` React Three Fiber scenes (room, village, player, rain, shadow)
- `src/hud/` DOM UI: torn-paper task panel, letter, map, ghost cursor
- `src/audio/` Howler audio service; all sounds are generated in code
- `tests/` Vitest + fast-check
- `src/dev/` development-only tools (not in production builds): the backquote key (`` ` ``) toggles a performance overlay (FPS, draw calls, triangles); Alt+1 to Alt+8 jump between stages
- `.kiro/` specs, steering and hooks used to build this with Kiro

## Assets

See `ASSETS.md`.
