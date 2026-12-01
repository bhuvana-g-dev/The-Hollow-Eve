# The Hollow Eve (Kiroween Village)

A browser horror adventure for the **Kiroween 2026 Costume Contest**. You follow a torn, blood-written note from your bedroom along a rain-soaked journey to a hidden village, then down into the Hollow. Every task you finish changes the world around you.

**Play:** [https://the-hollow-eve.vercel.app/](https://the-hollow-eve.vercel.app/)
**Browsers:** desktop Chrome, Edge and Firefox (WebGL2 required)
**Demo video:** _add the YouTube link here_
**How Kiro built it:** [KIRO.md](KIRO.md)

![The torn-paper start screen](docs/screenshots/01-start.png)

## The problem it solves

Horror games often lock people out. They rely on combat and reflexes, punish mistakes with a game over, and use strobing light and camera shake. Players with photosensitivity, motion sickness or little time are left out, and many games also need a download and an account.

The Hollow Eve keeps the dread and removes those barriers:

- **No combat and no game over.** Danger comes from being heard. Creep, hood your lamp or stand still. Three strikes only restart the current round nearby, and your progress is kept.
- **Comfort settings first.** Motion off stops the bob, sway and drips. Light flicker off turns every flash into a slow change. Both follow the system "reduce motion" setting. Subtitles, text size from 85% to 140%, volume and invert-Y are also included.
- **The UI is the costume, and it works.** Objectives, letters, maps and menus are torn paper written in blood, built in the DOM so the text stays sharp, readable to screen readers and usable with the keyboard.
- **Open a link and play.** No install, no account. Progress saves itself in the browser.

| | |
| --- | --- |
| ![Journey with the live map and objectives](docs/screenshots/02-journey-map.png) | ![The Gallery of the Quiet Ones](docs/screenshots/03-quiet-ones.png) |
| The journey: a live inked map and a blood-written task list | The Underground: pass the Quiet Ones without being heard |

![Choosing an ending](docs/screenshots/04-ending-choice.png)

Status: all nine stages are playable, from the bedroom to the three endings. Story source: `.kiro/specs/horror-village-adventure/story.md`.

## For the judges

| Criterion | Where to look |
| --- | --- |
| Potential impact | [The problem it solves](#the-problem-it-solves); [Settings](#settings) |
| Technological implementation | [KIRO.md](KIRO.md): specs, steering, hooks, 566 tests with 47 fast-check properties, headless browser runs |
| Design | The screenshots above; torn paper and blood text in `src/hud/` and `src/styles/hud.css`; sound generated in `src/audio/` |
| Innovation | A stealth horror game where sound is the threat, the HUD is the haunting, and the rules are tested like a library (`src/core/` is pure TypeScript) |
| Presentation | [Demo video plan](docs/DEMO.md) |
| Manual testing | [Manual playthrough checklist](docs/CHECKLIST.md): one row per requirement, for Chrome, Edge and Firefox |

## Run

Requires Node 20+ and a desktop browser with WebGL2 (Chrome, Edge, Firefox).

```
npm install
npm run dev      # http://localhost:5173
npm run check    # type check + tests (including property-based tests) + asset budget
npm run budget   # asset budget alone: fails if a file in public/ or src/assets/ is over 12 MB, or the total is over 35 MB
npm run build    # production build in dist/
```

The budget check (`scripts/check-budget.mjs`, limits in `scripts/budget-core.mjs`) prints the largest files and exits 1 when a limit is exceeded. The limits are 35 MB in total and 12 MB per file, both written in `feasibility.md` section 6. The owner raised the total from 25 MB to 35 MB so the approved 3D models pass unchanged. The 12 MB per-file limit is provisional: no requirement defines one, and it is the smallest round value that lets the shipped models pass. The current size is 26.37 MB (largest file `hero_boy.glb`, 11.32 MB).

**`npm run check` is the one quality command.** It runs, in order, and stops at the first failure:

1. `tsc --noEmit`: strict type check (`strict`, `noUnusedLocals`, `noUnusedParameters`, `noFallthroughCasesInSwitch` are on in `tsconfig.json`; it covers `src/`, `tests/` and `vite.config.ts`).
2. `vitest run`: all tests, including the property-based tests and `tests/purity.test.ts`, which fails if a file in `src/core/` imports anything except its sibling core modules (so no react, three or howler). It checks imports only; it does not catch a use of a DOM global such as `window`.
3. `npm run budget`: the asset budget above.

**Current state: all three steps pass** (30 test files, 566 tests, assets 26.37 MB of 35 MB). The 3D models are unchanged; the limits were raised instead (task 3.8).

**There is no lint step.** ESLint is not installed, to keep the dependency set small. The strict `tsc` flags and the purity test already cover the rules that matter most here (unused code, fallthrough, and keeping `src/core/` free of React, three and howler imports). What it does not cover is the `react-hooks` rules (`rules-of-hooks`, `exhaustive-deps`) and general style rules. A future owner who wants them would install `eslint`, `typescript-eslint` and `eslint-plugin-react-hooks`, add an `eslint.config.js`, add a `"lint": "eslint src tests"` script, and put `npm run lint &&` after `tsc --noEmit` in the `check` script (and update this section).

On Windows PowerShell with script execution disabled, use `npm.cmd` instead of `npm`.

Deploy: the game is hosted on Vercel, which builds `npm run build` and serves `dist/`.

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
| Music volume | 0 to 100%, default 100%. The rain, the drone and the dripping in the tunnel. Applies on top of Volume |
| Effects volume | 0 to 100%, default 100%. Every other sound: voices, knocks, the telephone, the well's hum, bells and cues. Applies on top of Volume |
| Subtitles | on (default) / off. Off hides the caption line |
| Mouse sensitivity | x0.3 to x2.5 |
| Field of view | 60 to 100 degrees, default 60 (the original view) |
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
- `.kiro/` specs, steering and hooks used to build this with Kiro (see [KIRO.md](KIRO.md))

## Assets and license

Code is MIT licensed ([LICENSE](LICENSE)). Third-party models and fonts keep their own licenses; see [ASSETS.md](ASSETS.md) for authors and credits.
