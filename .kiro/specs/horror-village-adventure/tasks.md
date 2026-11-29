# Implementation Plan

Status as of **Nov 26, 2026**. Submission deadline: **Dec 4, 2026, 2:00 PM PT** on Devpost. Target: submit by **Dec 3, 2:00 PM PT** (24 hours early).

All nine stages, the journey and the three endings are built. What is left is verification in a real browser, a few requirement gaps, owner-only items, cleanup and the submission itself.

Ground rules for every task:

- Story content comes only from `story.md`. Mark any filler text `// DRAFT` and list it in `story.md`. Do not invent story, characters, dialogue or puzzle solutions.
- Keep `src/core/` pure TypeScript (no react, three, howler or DOM). Game rules are tested in `tests/`.
- Every task completion has an entry in `REACTIONS` (`src/core/content.ts`).
- All UI text uses the `Paper` component and the `.blood` class. HUD stays in the DOM.
- Per-frame values live in refs or `src/state/live.ts`. No allocation in `useFrame` hot paths.
- Honor reduce-motion and reduce-flicker: no drips, flicker or bob when they are on.
- Audio is generated in code, or logged in `ASSETS.md` with its license. Update `ASSETS.md` whenever an asset is added.
- Never add `.kiro` to `.gitignore`. On Windows use `npm.cmd` / `npx.cmd`.
- Tasks marked `*` are optional and cuttable (see Cut List). Tasks marked **[OWNER]** can only be done by the project owner.

## Done (verified against the code)

- [x] Story flow in `story.md` (owner outline, Part B proposal, DRAFT additions and B21 implementation log)
- [x] Scaffold: Vite, React 19, R3F 9, drei 10, Zustand, Howler, Vitest, fast-check; LICENSE (MIT); `.kiro` not ignored; deployed on Vercel _(Requirements 1.1, 1.2, 1.5, 1.6)_
- [x] Core logic in `src/core/` (flags, content, collision, targeting, save, scheduler, journey, hush, gallery, chorus, hill, river, voices, soundspace and more), kept pure by `tests/purity.test.ts` _(Requirements 6, 9, 11, 15.1)_
- [x] 23 test files in `tests/` including fast-check property tests (content validation, save round trip, collision, tasks, scheduler, voices) _(Requirements 14.3, 14.4, 15.2)_
- [x] Presentation: first-person-style hero controller with pointer lock and lock-loss pause, interaction prompt, inventory/belongings panel, torn blood-paper task panel, live map, letter, diary, content-warning letter, start screen, loading screen, ghost cursor _(Requirements 2, 4, 5, 7, 8, 12.1, 12.2)_
- [x] All nine stages and three endings playable; Stage 5 content is DRAFT; the world reaction for every task completion exists _(Requirements 6, 9)_
- [x] Audio: generated in code (`src/audio/synth.ts`), single Howler service, unlock on first click, voice cap, pause/resume, captions, placed (HRTF) sounds with listener updates and per-place reverb in `src/audio/audio.ts` and `src/core/soundspace.ts` _(Requirements 10.1 to 10.4, 10.6 to 10.10)_
- [x] Settings: master volume, sensitivity, invert-Y, subtitles, text size, quality (two presets), sound, motion and flicker switches, persisted; default from `prefers-reduced-motion`; controls screen; pause menu; new-game confirmation _(Requirements 12.3 to 12.8, 13.3)_
- [x] Autosave every 3 s and on hide, Continue / New game, version check, corrupt save discarded _(Requirement 11)_
- [x] WebGL2 check, lost-context screen, error boundary screen, tab-hidden pause, dev-only overlay (`src/dev/PerfOverlay.tsx`) _(Requirements 3.1, 3.8, 13.4, 13.8)_
- [x] Steering (`project.md`, `product.md`, `scene-and-hud.md`) and hooks (`core-check-on-save`, `story-boundary-guard`, `asset-ledger-reminder`, `kironomics`) _(Requirement 1.2)_
- [x] Docs: `README.md`, `KIRO.md`, `docs/DEMO.md` (video plan), `ASSETS.md` with fonts and hero models _(Requirements 1.3, 1.4, 1.7)_

## Phase 1: Submission blockers that need no new code (Never-cut)

- [x] 1.1 **[OWNER]** Confirm the source and license of `public/models/terrifying_hooded_horror_woman.glb`
  - `ASSETS.md` lists it as unknown, and it is used in gameplay (loading ghost, Lamplighter)
  - If CC-BY, add credit. If the license cannot be confirmed, replace it with a CC0 model or a code-built shape, then update `ASSETS.md`
  - _Requirements: 1.4, 10.10_

- [x] 1.2 **[OWNER]** Move the unused originals `public/models/lady_doc.glb` and `public/models/mr_man_walking.glb` (17.5 MB) to `assets-src/models/`
  - Keep the CC-BY credit rows for the shipped `hero_girl.glb` and `hero_boy.glb`; change the two original rows to say they are not shipped
  - Expected download drops from about 44 MB to about 27 MB
  - _Requirements: 1.4, 13.2, 16.4_

- [x] 1.3 Fix `README.md` links to match the real deployment
  - The "Play" line still points to the GitHub Pages URL, but the game is hosted on Vercel. Put the live Vercel URL there
  - Confirm the test and property counts in the "For the judges" table against the output of `npm.cmd run check`
  - Add a Browsers line (Chrome, Edge, Firefox on desktop) if missing
  - _Requirements: 1.5, 1.7_

- [x] 1.4 Early repository audit (repeat in 5.2)
  - LICENSE at root, `.kiro/` committed with specs, hooks and steering and not listed in any ignore file, no Git LFS, no file over 100 MB, `npm.cmd install` then `npm.cmd run build` works from a fresh clone
  - _Requirements: 1.1, 1.2, 1.3, 1.6_

- [x] 1.5 Checkpoint: run `npm.cmd run check`. Fix anything failing before moving on.

## Phase 2: Real-browser verification (Never-cut: pointer-lock, save validation, performance)

Do these on the deployed Vercel URL and with `npm.cmd run dev`. Record each finding as a fix task or a note here. Fixes must respect the ground rules above.

- [x] 2.1 Walk Stage 5 (the House) in a real browser
  - Check indoor lighting, camera indoors, the shadow figure, the three searches, the torn page and the task-6 hand-off
  - _Requirements: 2.5, 4, 9.5, 13.1_
  - **Code and headless-Chrome pass done (no human at the controls).** Reviewed the Stage 5 code paths against `story.md` B9 and the requirements, added `tests/house.test.ts`, and drove the dev build in headless Chrome (software GL) through arrival, the three searches, the torn page, the telephone and the exit to the village, with screenshots and console capture. Findings:
    - Fixed: the Shadow figure was pushed to the front of the room when the camera stood near a wall (the 9 m point was clamped per axis), and could stand inside furniture. Placement now lives in pure `src/core/shadow.ts` (`shadowSpot`, `shadowGone`): it stays on the line behind the camera, stops at walls and props, and falls back to the sides only when the wall is right behind the camera. `src/scene/Shadow.tsx` uses it. Outdoor placement is unchanged (exactly 9 m behind).
    - Fixed: on arrival the follow camera was squeezed against the south wall 0.65 m behind her and looked straight down at her head. The house spawn moved from z 3.2 to z 2.4 (`WORLD.house.spawn`). The "Enter the house" zone still fires on arrival.
    - Fixed: the torn page (and every other paper reader) showed the browser's white scrollbar. `.letter-text` now uses a thin blood-coloured scrollbar.
    - Verified by script: searches work in any order and fire the lamp-out reaction once, on the third; the page is offered only after the third search and only once; picking it up completes task 6 and opens the reader; closing the reader sets `n_read` (task 7 becomes active, 0/5); the phone rings out after 12 s with "The line goes dead. The cord is not plugged in."; "Leave the house" is offered only after that and leads to the village at (0, -21.5). Every house interactable can be targeted from a walkable spot. No console errors from the game (only the THREE.Clock deprecation warning).
    - **Fix task (needs eyes, not done):** the follow camera still looks steeply down at her head whenever she stands within about 1.5 m of a wall with her back to it (checked at the south-west corner). Suggested approach: when the camera is pulled in by a wall, look ahead of her by the lost distance and keep the hero in frame. Tune by playing.
    - **Note:** the camera can enter the hearth box (height 1.2 m, not counted as a camera blocker because the rule is `h > 1.2`) only when she faces south at the hearth with the mouse pushed up; cosmetic.
    - **Note:** the Shadow is a pure black figure with no light on it. After the lamp goes out the room is nearly black, so it may be hard to see at all. The owner should judge this by eye.
    - **Note:** the Shadow's 6 s timer keeps running while a panel or the pause menu is open. A long pause removes it.
    - **Note:** "30° cone" is read as 30° either side of the look direction (60° wide).
  - **Manual verification needed (MANUAL for owner):** how the lighting looks and feels on a real screen (lamp, window glow, lantern after the lamp dies, the boarded window's blue); whether the Shadow is visible and frightening; the camera in corners and at the cabinet and hearth with real mouse look (pointer lock, pitch); whether the arrival frame now reads well; frame rate on real hardware (headless software GL gave about 2 fps and says nothing about speed); the phone ring, page scrape, bell, sting and thunder by ear and their captions; reduce-motion and reduce-flicker behaviour of the lamp and flicker in the house; the diary sticker's write-in animation.

- [x] 2.2 Walk the journey from the house to the village in a real browser
  - Check frame rate, scene look, map readability (red route, green roads, trail, distance), per-place rain and fog, wrong-turn dead ends
  - _Requirements: 8.2, 8.3, 13.1_
  - **Code and headless-Chrome pass done (no human at the controls).** Reviewed the journey code (`journey.ts`, the `Journey*.tsx` scenes, `Player.tsx`, `LiveMap.tsx`, `mapart`, `mapview`) against `story.md` and the requirements, added `tests/journeywalk.test.ts` (60 tests) and `src/core/nextleg.ts`, and drove the dev build in headless Chrome (software GL) through every place, three dead ends and the full map. Findings:
    - Fixed: "Next: <place> · n m" sat at 0 m for the whole stretch between a place's pin and the zone that completes its step (forest: about 165 m, hill: about 250 m). `nextleg.ts` (pure) now counts to the pin, then shows "Through: <place> · n m" to the zone. "Through:" is DRAFT and listed in `story.md`. Verified in the browser: "Next: Forest road · 90 m", then "Through: Forest road · 70 m", then 0 m at the zone.
    - Fixed: "m to go" on a wrong branch cut straight back to the junction, so a dead end read nearer than its own junction. `distanceToGoal` now adds the walk back along the branch (`along`, `SEG_CUM`), so a dead end always reads farther than its junction. Verified in the browser: end of the east hill branch 560 m, its junction 410 m.
    - Fixed (measured, see manual note): the forest was grouped in 80 m tiles, and a tile is drawn whole when any part is in view. Tiles are now 40 m. In headless Chrome the overlay went from 351k to 244k triangles at the first village, 478k to 259k in the deep forest and 464k to 335k at the bridge. The budget is 300k.
    - Verified by test: every road can be walked end to end and back in three lanes with the real `move` and `constrainToRoads`; every dead end leads back onto the marked route; the whole route can be walked from the spawn through all seven step zones; without the planks the hero is held at the gap with all western roads open; every journey interactable can be targeted from a spot she can stand on; the full-map view and the parchment cover every road, place, house, lamp and the river and the world bounds (requirement 8.7); pins run in travel order on the route; rain and fog per place and gentle gradients along every road.
    - Verified in headless Chrome: route red `#c4161c` (8 paths), other roads green `#2f9a45` (8 paths), seven pins with Content Pack names, legend, "On the route" / "Off the route" switch, "n m to go", rain and fog at each place match the tests (home 0.65 / 38 m, villages dry / 55 m, forest 1.0 / 30 m, bridge 0.92 / 55 m, hill 0 / 20 m, gate 0.5 / 31 m then dry / 26 m).
    - No soft restart exists on the journey: nothing there can fail (no strikes or walkers, no `softFail` effect), and a dead end is walked back. Nothing to fix.
    - **Open for 2.6 (not fixed):** draw calls read 220 to 310 in the villages and forest in headless Chrome (budget 150). The houses are the likely cause: each `House` in `Village.tsx` is about 25 to 30 separate meshes (counted in the source, not measured per object), so ten houses in view are 250 to 300 calls. Merging a house's meshes into a few batches, or instancing the pickets and posts, is a larger change and was not attempted. Trees now cost more calls than before for fewer triangles (40 m tiles). Judge both on the reference machine; `TILE` in `Journey.tsx` is the one-line knob. The camera `far` is 120 m but the fog is 20 to 55 m, so geometry beyond the fog is still drawn; shortening it could hide the fog-free glows (festival, windows), so it needs eyes.
    - **Note:** the overlay in software GL reads 0 to 2 FPS and sometimes repeats the previous reading, so the call and triangle counts are approximate. They say nothing about speed on real hardware.
    - **Note:** `.chrome_tmp/` at the repo root is untracked and not in `.gitignore`. The owner should delete it or ignore it before committing. Scratch files `.smoke/` and `shots/` are already ignored.
  - **Manual verification needed (MANUAL for owner):** real frame rate on the reference machine in the forest, at the bridge and on the hill, for both quality presets (does 40 m tiling help or hurt there); how the scene looks (teal night light, fog colour, rain streaks, lamps, trees, hill fog at 20 m); whether the full map reads well by eye: red route against green roads, the walked trail line, pin labels (they crowd at "Second village", "River crossing" and "Hill path" in a small window) and the "Next/Through" and distance text; the on-route / off-route switch and the "Through:" wording; whether wrong-turn dead ends feel like dead ends (shrine, voice, caption); rain by ear and the hard stop at the dry line before the gate; mouse look and the follow camera on bends, at the bridge and on the hill.

- [x] 2.3 Walk slice 10 in a real browser
  - Journey lamps and curtains, forest event, gate and dry line, pause menu, Settings panel, Stage 6 window figures, all three endings
  - _Requirements: 9, 11.2, 12_
  - **Code, test and headless-Chrome pass done (no human at the controls).** "Slice 10" is B21 slice 10 in `story.md`: the completion pass for the journey lamps, curtains, forest, gate, Stages 6 to 9, the three endings and the system requirements (pause, Settings, save). Reviewed those code paths against `story.md` and requirements 9, 11 and 12, added `tests/slice10walk.test.ts` (22 tests), and drove the dev build in headless Chrome (software GL, own throw-away profile, scripted through `window.__game`; script in the ignored `.smoke/slice10.mjs`). Findings:
    - Fixed: a game saved or quit while a reaction was still running on timers came back with the rest of it never happening. `j2_board` puts three street lamps and six pairs of curtains out over about 8 s; the same holds for the gate street (`j7_lamp`, 4.7 s) and the night's street lamps (`n_windows`, 5 s). Pausing saves, so pause then Quit then Continue inside that window left them lit for good, because the flag is already set and never replays. New pure `settledLightsOut(flags)` in `src/core/fxlogic.ts` lists every light a set flag's reaction puts out (`lightOut`, `lampOut`, `curtain`; endings excluded). `resumePlan` returns it merged with the saved ids (`lightsOut`) and `continueGame` uses it. `curtainKey` moved to `fxlogic.ts` (re-exported from `src/state/cues.ts`). Reproduced in Chrome before the fix (0 lights out after Continue) and checked after it (15 out: 3 lamps, 6 houses, 6 curtain keys).
    - Verified in Chrome: pause (Esc path through the store) opens the menu with Resume, Settings, Controls and Quit; progress is written to `localStorage` on pause; Settings and Controls open inside the menu and Esc goes back one step, not out; a 2.5 s story timer does not fire during a 3 s pause and does fire after Resume; flags, belongings and scene are identical after Resume; Quit to title keeps the save and Continue restores it. Settings panel: every control present; sound, subtitles, invert-Y, motion, volume, sensitivity, text size and quality are written, survive a reload, show in the panel again, and `--ui-scale` is reapplied; subtitles off hides the caption and the diary still keeps the line; a corrupt settings record gives defaults. Journey: the lamps ahead of the notice board go out and every curtain closes; the knock at the hollow tree starts the forest timeline and causes no strike. Stage 6: the first window figure appears after about 4 s, none appears while paused, the next appears after Resume, Continue in the night returns to the street with the three posts still out and the figures fill again, `n_survive` flashes every window and the flash ends. All three endings from the pit (truth, lie, leave): the choice reacts at once, the epilogue card comes up after that ending's own delay (35 s, 13.5 s, 15 s) with the right title and lines, the history and "What became of them" pages show, Play again starts a clean game, and the finished game leaves no save. Pausing during ending C holds the card back until Resume. Saving during each ending and reloading offers Continue and shows that ending's card, then clears the save. No console errors from the game in any run.
    - Verified by test (`tests/slice10walk.test.ts`): each ending is offered at the pit, its flag completes task 10 and the `ending` effect resolves to the ending chosen (also with Dorrit saved); the world reaction is more than captions; nothing the ending schedules is later than its card; once one ending is chosen the other two and the pit are gone; "Tell him the truth" is offered only with the shoe and the lid; a save taken while each ending plays resumes on that ending's card; a save at the pit resumes in the chamber with the choice open; every point of a straight playthrough saves, parses and resumes in a real scene inside its bounds; the lights above survive the save format; settings and the save round trip through the real `src/state/save.ts` with an in-memory storage, each change keeping the earlier ones. Earlier tests already cover the forest timeline (`slice10j`), rain and the dry line before the gate (`journey`, `journeywalk`, `slice10j`), the Stage 6 window figures (`slice9`, `slice10n`), the scheduler pause (`system`).
    - **Note:** `begin()` does not reset in-memory flags and lights. Only a reload or Quit to title does. It is not reachable in play (the start screen follows Quit or a fresh load), but a scripted run must reload between scenarios.
    - **Note:** a caption on screen when the game is paused runs on a plain timer and can expire during the pause, and `audio.silence` uses a plain timer too. Both are harmless (the diary keeps every caption; a silence beat ends early at worst) and were left alone.
    - **Note:** "Light flicker" follows "Motion" until it is set by hand, so the Light flicker row flips when Motion is toggled first. This is by design (story.md B21 slice 10).
  - **Manual verification needed (MANUAL for owner):** the real pointer-lock path (click to lock, Esc, alt-tab) into the pause menu and back with Resume, in Chrome, Edge and Firefox (task 2.4); how everything looks and sounds: lamps going out one by one, the curtains, the forest silence, breathing and late steps with the trail lamps failing ahead of the hero, the hard stop of the rain at the dry line, the gate shutting, the festival dying house by house; Stage 6 window figures (readable against the glass, the leaning heads, whether six appearing every 8 s feels right); the three endings by eye and ear (Marta lying down, dawn and the rain stopping, the jars burning bright, the lamps going out; the generated sounds and their captions); timing of the three epilogue cards against the captions; Settings by hand (slider feel, focus ring, keyboard only, text size at 85% and 140%); real frame rate (headless software GL ran at about 2 fps, so the forest timeline, which advances by frame time, was started but not played through; its timing is covered by the pure tests only).

- [x] 2.4 Pointer-lock and pause pass in Chrome, Edge and Firefox
  - Click to lock, Esc, alt-tab, hidden tab, denied lock; each must reach the pause menu with state kept and Resume must work
  - _Requirements: 2.1, 2.7, 13.4_
  - **Code and automated pass done (Chrome 158 and Edge 158, DevTools protocol, own throw-away profiles; scripts and results in the ignored `.smoke/`: `lock.mjs`, `lock-chrome.json`, `lock-edge.json`, `lock-chrome-headed.json`).** The pause rules are pure in `src/core/pause.ts` (`shouldPause`, `escapeAction`, `resumeAction`, tested in `tests/pause.test.ts`); the browser side is `src/state/lock.ts` (`requestGameLock`: one retry after 1.4 s when the browser refuses a lock right after Esc; no throw into the game). `Player.tsx` pauses on lock loss, Esc without a lock, and window blur (alt-tab while the mouse is already free); `store.ts` pauses on a hidden tab; `Screens.tsx` Resume re-locks inside its click and the camera hint says so when the browser refuses (`pointerlockerror`).
    - **Results (PASS = reached the pause menu, state kept, Resume worked):**

      | Step | Chrome headless | Edge headless | Chrome headed |
      | --- | --- | --- | --- |
      | Click Begin, mouse locks | PASS | PASS | PASS |
      | Esc key event while locked, then Resume | PASS | PASS | PASS |
      | Lock lost by script (the event real Esc sends), Resume re-locks, flags and scene unchanged | PASS | PASS | PASS |
      | Window blur while locked / with the mouse already free | PASS | PASS | PASS |
      | Hidden tab, with a panel open; Resume keeps the panel | PASS | PASS | PASS |
      | A real second tab in front (blur, then hidden, pause held on return) | PASS | PASS | PASS |
      | Denied lock (request stubbed to reject): game plays on, hint shown, Esc pauses, Resume then locks | PASS | PASS | PASS |
      | Esc closes a panel, lock comes back | PASS | PASS | PASS |
      | Resume inside a 1.2 s "SecurityError" window (stubbed): the retry gets the lock | PASS | PASS | PASS |
      | A scene click inside that window, then pausing again: no stray retry | PASS | PASS | PASS |
      | Firefox | not run | not run | not run |
    - **The `WrongDocumentError` seen in the first headed Chrome run is a harness artefact, not a game defect.** A bare page (`.smoke/pl.html`, no game code) fails the same way when the browser starts on `about:blank` and is sent there with `Page.navigate` (`pl-chrome-headed-navigate.txt`), and locks fine when the URL is given on the command line (`pl-chrome-headed-direct.txt`). `lock.mjs` now opens the URL directly; the headed game run then passed every step (`lock-chrome-headed.json`).
    - **No defect found in the pause or lock code, so nothing was changed in it.** The earlier run's source changes (`pause.ts`, `lock.ts`, `Player.tsx`, `Screens.tsx`, `store.ts`, `tests/pause.test.ts`) were reviewed and kept.
    - **Not verified:** a real Esc key press with the mouse captured, a real alt-tab, the real browser wait after Esc (Chrome and Edge refuse a new lock for about a second; the scripts stub that error), anything in Firefox. `.smoke/ff.mjs` (WebDriver BiDi) never produced a result, so Firefox was not attempted further.
  - **Manual verification needed (MANUAL for owner).** Use a normal window, `npm.cmd run dev`, a fresh start (click Begin on the intro). Pass means the pause menu appears, nothing in the world has moved or been lost, and Resume brings the game back with the mouse captured (or, if the browser refuses, the camera hint appears and a click on the scene captures it).
    - **Chrome and Edge (same steps):**
      1. Click Begin, close the intro. The mouse is captured; the "click the scene" hint is gone.
      2. Press Esc. Expect the pause menu. Click Resume at once (inside the first second or two). Expect the game back and the mouse captured, either straight away or about 1.4 s later. If not, the hint "The browser kept the mouse back" must show and one click on the scene must capture it.
      3. Walk somewhere, pick up or open something, then press Alt+Tab to another window and back. Expect the pause menu on return, same position and inventory. Click Resume.
      4. With the mouse captured, press Win+D or minimise, then restore. Expect the pause menu. Click Resume.
      5. Open a second tab, stay there 10 s, return. Expect the pause menu and any caption timers not advanced. Click Resume.
      6. Open the inventory (I), Alt+Tab away and back. Expect the pause menu; Resume leaves the inventory open.
      7. Block the lock: click the scene, press Esc, then press Resume repeatedly and quickly. Expect no stuck state: at most the hint, never a frozen menu.
      8. Press Esc with the inventory or map open. Expect the panel to close, not the pause menu, and the mouse to come back.
    - **Firefox (not run at all):** repeat steps 1 to 8. Extra checks: Firefox shows its own "press Esc to exit pointer lock" banner and may refuse the lock the first time; the hint must appear and a second click must work. Alt+Tab releases the lock; the pause menu must be there on return.
    - **Re-lock wait after Esc:** matters. Step 2 is the check. If Resume right after Esc never captures the mouse in a real Chrome or Edge, raise `RETRY_MS` in `src/state/lock.ts` (currently 1400) and tell the agent.

- [x] 2.5 Positional audio pass
  - The code already places sounds (HRTF, listener follows hero and camera). Confirm by ear in Chrome, Edge and Firefox that the phone, well hum and knocks pan and fade with distance, and that pause and resume work
  - _Requirements: 10.3, 10.4, 10.6_
  - **Code, test and headless-browser pass done (nobody listened).** Reviewed `src/audio/audio.ts`, `src/audio/synth.ts`, `src/core/soundspace.ts` and Howler's spatial plugin. Findings:
    - Already right, and read back from the real graph (Chrome 158 and Edge 158, headless, DevTools protocol, own throw-away profiles; probes `.smoke/audio25.mjs`, `.smoke/audio25ff.mjs`, results `.smoke/audio25-*.json`, all in the ignored `.smoke/`): every placed sound gets a `PannerNode` with `HRTF`, `inverse` distance model, its own `refDistance` and `rolloffFactor`, `maxDistance` 10000 (the inverse model ignores it), 360° cones. The trunk knock panner sits at (0.4, 0.275, 2.1), the well hum at (0, 0.6, 1), the house telephone at (-3.2, 1.85, -2.42). The listener is written through AudioParams (`positionX..Z`, `forwardX..Z`, `upX..Z`; `setPosition`/`setOrientation` when a browser lacks them), only when the hero or camera moved, with no allocation. Six poses in the room and five in the village: position and forward vector reached `(x, 1.6, z)` and `(-sin yaw, 0, -cos yaw)` within 0.01. The camera yaw and the forward vector use the same convention as the camera (`Player.tsx` looks along `-(sin yaw, cos yaw)`), so right is +x at yaw 0.
    - Gain with distance, measured by rendering a tone through a fresh `PannerNode` built from the live node's attributes and position, with the listener pose read back from the live listener: well hum (ref 5, rolloff 0.6) 10 m 0.626 of the level inside the ref distance (formula 0.625), 27 m 0.276 (0.275); telephone (ref 2.5, rolloff 1) 4 m 0.627 (0.625), 7.5 m 0.335 (0.333). Same numbers in Chrome and Edge (one engine).
    - Pan, same method: the telephone on her left is 5.97 dB louder in the left ear, on her right 5.97 dB louder in the right, ahead and to the left 3.26 dB, straight behind 0 dB (HRTF tells front from back by timbre, not level; that is the part that needs ears).
    - Pause and resume (store `pause`/`resume`): both audio contexts go `suspended`, `currentTime` stops (53.92 s held in Chrome), the listener does not move while suspended; after Resume both are `running`, the listener catches up with a pose set during the pause, the master output has signal again (RMS 0.089 in Chrome, 0.112 in Edge), the well panner keeps its position, and a double pause or double resume ends suspended or running. Resume took 1.3 to 1.8 s to reach `running` in headless software GL.
    - Unlock on the first click: with no autoplay flag both contexts are `suspended` on the start screen; one real mouse click on Begin leaves Howler's context `running` and `phase: playing` (requirement 10.2).
    - Voice cap: 36 one-shots across 12 sounds at once leave 8 voices (`VOICE_CAPS.total`).
    - **Firefox 157 (headless, WebDriver BiDi, autoplay allowed by a profile preference; `.smoke/audio25ff.mjs`):** `AudioListener.positionX` does not exist there (`PannerNode.positionX` does), so the listener uses the `setPosition`/`setOrientation` fallback in `audio.ts`. That path cannot be read back, so the stereo balance of the real master output was measured instead, with the rain and drone silenced: telephone on her left +6.05 dB louder in the left channel, on her right -5.95 dB, silence with the phone off. This matches Chrome's +5.97 and -5.97 dB, so the fallback follows position and facing. Pause suspends the context and freezes `currentTime` (27.744 s held), Resume returns it to `running`, no errors on the page. Distance fade was not measured in Firefox (the panner and its distance model are the same Web Audio code path as in Chrome).
    - Fixed: the three-knock sound in the bedroom (`tap`, from the trunk) has rolloff 0 because the forest sets its own loudness by distance, so the trunk knock panned but did not fade as she crossed the room. `Room.tsx` now scales it by `distanceGain` of her distance to the trunk, never below 0.35 (about 5.7 m away in the far corner). Read back in Chrome and Edge: after the first real knock the sound's volume was 0.5146 from the spawn point, as computed.
    - Fixed (defensive, not reachable today): the well hum and the telephone are loops placed once, when they start. A loop that started more than 45 m from its source fell back to the middle of her head for as long as it ran, with no distance or pan, even if she walked up to it. New `SUSTAINED` set in `src/core/soundspace.ts`: those two are never moved to her head for distance. The village is at most about 30 m across from the well, so this did not occur in play.
    - Tests (`tests/soundspace.test.ts`, pure): `distanceGain` is 1 inside the ref distance, never rises with distance and never gets louder with a steeper rolloff (fast-check); `bearing` puts a sound on her right at pan +1 and on her left at -1 for any camera yaw, ahead at front +1, behind at -1 (including the late steps); walking past the well leaves it behind her; the well hum and telephone stay placed from far off while a one-shot does not. The suspend/resume of the audio contexts is not a pure rule, so it is covered by the browser probe above, and the scheduler and voice-cap rules were already tested in `tests/system.test.ts`.
    - Not a defect, noted: in headless software GL the game ran at about 1 to 2 frames a second, so the listener (which follows once per frame) took 0.1 to 3 s to catch up after a teleport. At a normal frame rate it follows within a frame.
    - Note for scripted runs: after any source edit the dev server serves the audio module as `audio.ts?t=...`; `import('/src/audio/audio.ts')` from a script then loads a second, never-unlocked copy. The probe reads the real URL from `performance.getEntriesByType('resource')`.
  - **Manual verification needed (MANUAL for owner).** Use headphones, a normal window, `npm.cmd run dev`, Chrome, Edge and Firefox in turn, a fresh start. Pass means the sound is clearly in the right place and gets quieter with distance, nothing jumps, and Pause stops everything and Resume continues from the same point.
    1. **Knocks (bedroom):** click Begin, close the intro, do not touch the trunk. Wait for the three knocks (about 3 s, then every 22 s). Stand next to the trunk (south wall, near the bottom of the screen): clearly loud and from the trunk. Walk to the far north-west corner and turn the camera so the trunk is on your right, then on your left, then behind you: the knocks move to that ear or behind you and are fainter but still easy to hear. If they are too faint in the corner, raise `KNOCK_FLOOR` in `src/scene/Room.tsx` (now 0.35).
    2. **Well hum (village at night):** press Alt+6 (dev jump to the investigation). Stand beside the well: the hum fills your head and is steady. Walk straight away (south, then north) for 25 m, turning round now and then: it gets quieter by about 10 dB at the edge of the square but never goes silent, and it sits on the side the well is on. Circle the well at 3 m: the hum should swing round you smoothly with no click. Check that it is not stuck in the middle of your head.
    3. **Telephone (the house at night):** press Alt+5 (the night), open the belongings (Tab) and read the torn page: the telephone rings for about 12 s (`n_read`). The ring should come from the cabinet by the west wall. If 12 s is too short to walk around, answering it is not needed: repeat by reloading. Face it, then turn away: it moves behind you. Walk to the far east wall: much fainter. Answer or let it ring out: the ring must stop at once.
    4. **Pause and resume:** with the well hum or the telephone going, press Esc. Everything stops dead, with no tail and no reverb tail beyond a few hundred ms. Wait 10 s. Click Resume (or Alt+Tab away and back, then Resume). The sound carries on and is still at the same place; the captions and timers continue. Do it twice quickly.
    5. **First click:** reload, do nothing, then click Begin. The rain and drone start on that click with no refresh of the page, in every browser. Safari is out of scope.
    6. **Firefox only:** Firefox uses the old `setPosition` and `setOrientation` path for the listener (no smoothing). Repeat 1 to 4 and listen especially for the pan following the camera when you turn on the spot: a fast mouse turn must not crackle or jump.
    7. **Mix and loudness (needs ears):** is the well hum audible under the rain and drone but never loud; is the telephone ring startling but not painful at the default volume; is the knock easy to place; do the subtitles for these sounds appear at the right moment.

- [-] 2.6 Performance pass on the reference low-end machine
  - Use the dev overlay (backquote). Record FPS, draw calls and triangles per stage for both quality presets. Target at least 30 FPS everywhere (60 where possible)
  - Fix hot spots. Replace the proposed budgets in `feasibility.md` section 6 only if the owner asks (that file is outside this task)
  - Do this before task 5.1 removes the overlay
  - _Requirements: 13.1, 13.2, 13.3, 13.7_

- [~] 2.7 Error-path pass
  - No WebGL2, failed asset (rename a model temporarily), corrupt save (edit `hollow-eve-save` in DevTools), wrong save version, denied pointer lock
  - _Requirements: 3.1, 3.3, 3.8, 11.5_

- [~] 2.8 Comfort pass
  - Keyboard-only through every panel, visible focus, 4.5:1 text contrast on paper, text size 85% and 140%, reduce-motion and reduce-flicker (no drips, bob or sway; at most three flashes per second), subtitles on and off
  - _Requirements: 7.7, 7.8, 7.9, 9.6, 12.5, 12.6, 12.7, 2.9_

- [~] 2.9 Checkpoint: run `npm.cmd run check`. Commit fixes from this phase.

## Phase 3: Requirement gaps in code

- [~] 3.1 Add a field-of-view setting
  - Not present today (`GameCanvas.tsx` uses a fixed `fov: 60`). Add `fov` to the settings record with a safe range, clamp it in `src/core/save.ts` (pure, tested), persist it, and apply it without per-frame allocation
  - Add a slider in the Settings panel using `Paper` and `.blood`
  - Extend `tests/save.test.ts` for the clamp and the default for older saves
  - _Requirements: 12.3, 12.4_

- [~] 3.2 Add separate music and effects volume
  - Only the master volume exists. Add `musicVolume` and `effectsVolume` to the settings record (clamped in `src/core/save.ts`, persisted). Route the rain and drone loops through the music group and one-shots, cues and stage sounds through the effects group in `src/audio/audio.ts`
  - Keep the master volume and the limiter. Add Settings sliders and a test for the clamps
  - _Requirements: 10.5, 12.3_

- [~] 3.3 Add the asset-budget check script and wire it into `check`
  - Create `scripts/check-budget.mjs`: fail when any file under `public/` or `src/assets/` exceeds the per-asset limit, or when the total exceeds the initial-download limit (limits from `design.md` section 6)
  - Print sizes of the largest files. No new runtime dependency
  - _Requirements: 15.4, 16.3_

- [~] 3.4 Make `npm.cmd run check` the single quality command
  - Today it runs `tsc --noEmit && vitest run`. Add the budget check and a lint step (add ESLint with the TypeScript and react-hooks rules; ask the owner before installing packages), or document in README why lint is skipped
  - _Requirements: 15.3, 15.4_

- [~] 3.5 Update the hooks for the budget check
  - Add a hook that runs the budget script when files under `public/` change (confirm with the owner before adding). Keep `asset-ledger-reminder`
  - _Requirements: 15.4, 16.3_

- [~] 3.6 Write the manual playthrough checklist `docs/CHECKLIST.md`
  - One row per requirement 1 to 16 with the exact action to perform and the expected result. Link it from README
  - Use it for the final pass in task 5.3
  - _Requirements: 15.5_

- [~] 3.7 Verify the world-reaction rule
  - Add or extend a test that every task ID in the content has a `REACTIONS` entry. Report the result; fix any gap using only `story.md` text, otherwise mark it `// DRAFT` and list it
  - _Requirements: 6.7, 7.4, 14.3_

- [~] 3.8 Checkpoint: run `npm.cmd run check`. All tests and the budget check pass.

## Phase 4: Owner content and write-ups (owner-only; not code)

- [~] 4.1 **[OWNER]** Replace the DRAFT text in `story.md` and the content files
  - Stage 5 wording and the contents of the torn page, journey task wording, map control labels, and the layout choices listed under B21 slice 10
  - Replacement text goes into `story.md` first. The implementation then copies it into `src/core/content.ts` and removes the `// DRAFT` marker
  - _Requirements: 14.5_

- [~] 4.2 **[OWNER]** Add one personal "Kiro surprised me" sentence in `KIRO.md` section 6
  - _Requirements: Kiroween rules_

- [~] 4.3 Refresh `docs/DEMO.md` so the plan matches the build after Phase 2 and 3 fixes
  - Open with who it is for and why the UI is the haunting. Show the task panel, belongings, live map, the Quiet Ones gallery and an ending, all on a real run. Under 3 minutes. Original or licensed audio only
  - _Requirements: Kiroween rules_

- [~] 4.4 Checkpoint: run `npm.cmd run check`. Ask the owner whether DRAFT text is final.

## Phase 5: Pre-submission cleanup and audit (Never-cut)

- [~] 5.1 Remove dev-only tools after task 2.6 is done
  - Delete `src/dev/` (`DevNav.tsx`, `PerfOverlay.tsx`), the two `DevNav` lines in `src/App.tsx` and the `PerfOverlay` import and use in `src/scene/GameCanvas.tsx`
  - Update the README Structure section (it mentions Alt+1 to Alt+8 and the overlay) and `scene-and-hud.md` references only if the owner agrees
  - Run `npm.cmd run build` and confirm the dev tools are not in the bundle
  - _Requirements: 9.8, 13.8_

- [~] 5.2 Final repository audit
  - Repeat task 1.4. Also: `ASSETS.md` complete, every file in `public/` and `src/assets/` has a row, no secrets or `.env` files committed, scratch files at the repo root (`.audit_*`, `.check_*`, `.q_*`, `.chrome_tmp`, `.smoke`, `shots`) are not committed (ask the owner before deleting anything)
  - _Requirements: 1.1 to 1.7_

- [~] 5.3 Run `docs/CHECKLIST.md` end to end on the deployed URL in Chrome, Edge and Firefox; fix defects
  - _Requirements: 13.6, 15.5_

- [~] 5.4 Final deploy and live-URL check
  - The Vercel build must be the same commit as the repository default branch; load the live URL in a clean browser profile and play from the start to an ending
  - _Requirements: 1.5_

- [~] 5.5 Checkpoint: run `npm.cmd run check` and `npm.cmd run build`. Both must pass on the final commit.

## Phase 6: Submission (Never-cut)

- [~] 6.1 **[OWNER]** Record the demo video (under 3 minutes) from a live run of the deployed game, using `docs/DEMO.md`
  - Upload to YouTube as public; add the link to `README.md`
  - Target: **Dec 2**
  - _Requirements: Kiroween rules_

- [~] 6.2 **[OWNER]** Submit on Devpost before **Dec 4, 2026, 2:00 PM PT** (aim for Dec 3, 2:00 PM PT)
  - Include repo URL, live URL, video link, `KIRO.md` write-up, and the category answers
  - _Requirements: Kiroween rules_

- [ ]* 6.3 **[OWNER]** Optional bonus items: public blog post, #KiroweenHackathon26 social post
  - _Requirements: Kiroween rules_

- [~] 6.4 Final checkpoint: run `npm.cmd run check` once more after any last change, and confirm the live URL still loads.

## Deferred (optional, only if everything above is done)

- [ ]* 7.1 GLB world pipeline (the world is built from code shapes today, not from Blender GLB files)
  - Document the Blender export (units, `COL_`, `INT_`, `TRG_`, `SPN_`, `LGT_`, `SND_` prefixes) in `docs/PIPELINE.md`, add a gltf-transform optimize script, and a loader that registers prefixed nodes, hides `COL_` meshes and validates IDs against the content. Test with one small room
  - If cut, record in `README.md` that the world is generated in code. Do not start this before Phases 1 to 6 are finished
  - _Requirements: 3.4, 3.5, 3.6, 3.7, 16.1, 16.2_

- [ ]* 7.2 Map image from world data with a documented transform (the live map is drawn from `src/core/mapart.ts` and `mapview.ts`; document the transform in README if the owner wants requirement 8.4 stated explicitly)
  - _Requirements: 8.4, 8.7_

## Cut List (drop in this order if time runs short)

1. Optional bonus posts (6.3)
2. GLB world pipeline (7.1) and map-transform documentation (7.2)
3. Lint step in `check` (keep the type check, tests and budget script)
4. Separate music and effects volume (3.2; keep master volume)
5. Budget-check hook (3.5)
6. Gradual map reveal (keep the static reveal rules)
7. Quality presets beyond two
8. Post-processing of any kind (keep fog, lights and CSS overlays)

## Never-cut

LICENSE, `.kiro` committed and not ignored, deployed URL, demo video, Kiro write-up, content-warning screen, pointer-lock pause handling, save validation, the asset ledger (including the hooded-woman model license), removal of `src/dev/` and `DevNav` before submission, and the Devpost submission by Dec 4, 2026, 2:00 PM PT.
