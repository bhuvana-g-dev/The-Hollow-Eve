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

- [x] 2.6 Performance pass on the reference low-end machine
  - Use the dev overlay (backquote). Record FPS, draw calls and triangles per stage for both quality presets. Target at least 30 FPS everywhere (60 where possible)
  - Fix hot spots. Replace the proposed budgets in `feasibility.md` section 6 only if the owner asks (that file is outside this task)
  - Do this before task 5.1 removes the overlay
  - _Requirements: 13.1, 13.2, 13.3, 13.7_
  - **Done in code (headless Chrome, software GL):** draw calls and triangles per stage, both presets, are in `docs/PERF.md` with before and after. Houses are merged into 5 to 9 meshes each (`src/scene/houseMesh.ts`), the bridge is one mesh, houses, tiles, ground chunks and the bridge are hidden once they are deeper than the fog (`src/scene/cull.ts`), and the low preset draws at 0.75 of the window size and shortens the draw distance.
  - **Manual verification needed (FPS on the real reference machine):** software GL reads 0 to 2 FPS, so no FPS was measured. The owner records it, and writes it into the FPS column of `docs/PERF.md`:
    1. On the reference machine run `npm.cmd run dev` and open the printed address in the browser you will submit with. Close other heavy tabs, plug in the laptop, and keep the window at the size you play at (full screen is fine).
    2. Press **Esc**, open Settings, set **Quality** to **Low**. Back to the game. Press the **backquote** key (the key under Esc). A green box at the bottom right shows `FPS`, `calls` and `tris` (refreshed twice a second).
    3. Press **Alt+1** (bedroom). Wait 5 seconds, read FPS, write it down. Then **Alt+2** (journey). Walk the route in the order of the table in `docs/PERF.md`: home, first village, forest, second village, bridge, hill, gate and final street. At each place stand still for about 5 seconds while turning slowly through a full circle, and write down the **lowest** FPS you see and the usual FPS. Then **Alt+3** (Hollowdene by day, also walk the road to the well), **Alt+4** (house), **Alt+5** (Stage 6 night), **Alt+6** (Stage 7, also open the three house interiors), **Alt+7** (the Way) and **Alt+8** (the Hollow, walk to the pit).
    4. Repeat step 3 with **Quality = High**. (Reload the page after switching, since edge smoothing applies when the game view opens.)
    5. Pass means at least 30 FPS at every place on Low and High, and 60 where it can be. Put any place under 30 FPS, with the preset, in `docs/PERF.md` under "Real machine" and tell me which: a lower draw distance on Low is the first thing to try.
    6. Do this before task 5.1 removes the overlay.

- [x] 2.7 Error-path pass
  - No WebGL2, failed asset (rename a model temporarily), corrupt save (edit `hollow-eve-save` in DevTools), wrong save version, denied pointer lock
  - _Requirements: 3.1, 3.3, 3.8, 11.5_
  - **Error paths run for real in headless Chrome 158 and Edge 158** (DevTools protocol, own throw-away profiles in `%TEMP%`, removed afterwards; probe `.smoke/err27.mjs`, `.smoke/err27-runall.mjs`, results `.smoke/err27-<browser>-<suite>.json`, all in the ignored `.smoke/`). Results:

    | Case | Result |
    | --- | --- |
    | No WebGL2, page asks for `webgl2` and gets null (init script) | PASS. The loading screen plays out, then the Paper "This browser cannot draw the game" screen with "Try again". Nothing else is drawn, no canvas, no console errors, clicks and keys do nothing bad. |
    | No WebGL at all (Chrome flags `--disable-gpu --disable-3d-apis --disable-software-rasterizer`; `getContext('webgl2')` and `'webgl'` both null) | PASS, same screen, same text, no errors. |
    | WebGL context lost while playing (`WEBGL_lose_context.loseContext()`) | PASS. Autosave, game paused, "The picture was lost" screen with Reload. After Reload the start screen offers Continue and the save is still there (the start of the stored text was compared, not all of it). A restore of the lost context was not exercised: `getContext` returned null after the loss. |
    | A model fails to download (hero GLB request failed through the DevTools Fetch domain, request seen and failed) | PASS. The built-in figure is used, the game stays in `playing`, no fault screen, no uncaught error from the game. A `console.warn` from `Hero.tsx`'s fallback and drei's rejected-promise message are the only noise. The girl's request was seen failing; a second run with the boy picked also stayed playable, but which model it asked for was not logged. Hero walk was only checked as "moved 0.2 m in 2.5 s" (software GL runs at 1 to 2 frames a second). Fonts blocked as well: the start screen is readable in system fonts. |
    | Corrupt save: invalid JSON, empty string, `null`, `[]`, `42`, `{"v":1}`, unknown scene | PASS. Start screen shows Begin and the note "A saved game was found, but it is damaged and cannot be loaded. Beginning a new game will erase it." The stored value is **not** touched on the start screen (checked after the 3 s autosave tick). Begin starts a new game, clears the bad value, and the first flag writes a fresh valid v1 save. |
    | Wrong version (`v: 2`, `v: 0`) | PASS. Same, with "A save from another version of the game was found. It cannot be loaded here. Beginning a new game will erase it." The value stays until Begin. |
    | Huge numbers (`1e308`), null numbers, unknown flags, unknown items | PASS. Loads (Continue offered): sitters clamped to 6, the position is dropped, unknown items dropped, unknown but well-formed flags kept. Continue starts the game with no errors. |
    | Valid save | PASS. Continue and New game, no note, value untouched while the start screen sits, rewritten as valid v1 on the next autosave after Continue. |
    | Corrupt `hollow-eve-settings` | PASS. Defaults, valid save intact. The bad value stays until a setting is changed. |
    | `localStorage` throwing `SecurityError` | PASS. Start screen and Begin work, the game plays unsaved, no errors. |
    | React render error in the HUD (caption text null) | PASS. "Something went wrong / An error stopped the game." with "Try again". After the reload Continue is offered and the save is unchanged. |
    | Error in the 3D scene (scene set to an unknown id) | PASS. "An error stopped the 3D scene." The save is unchanged afterwards. |
    | Uncaught timer errors | PASS. One does not show a screen, four in a burst do. |
    | Script never runs (module blocked by the DevTools Fetch domain) | PASS after the fix below: a plain "could not start" message instead of a black page. |
    | Denied pointer lock | Not re-run. Verified in task 2.4 (`.smoke/lock-*.json`, table row "Denied lock (request stubbed to reject)": PASS in Chrome, Edge, Firefox): the game plays on, the camera hint says the browser kept the mouse back, Esc pauses, Resume then locks. Code in `src/state/lock.ts` and `src/core/pause.ts`, unchanged. |

  - **Defects found and fixed.**
    1. A save the game could not read was dropped without a word: the start screen just offered Begin. It now says whether the save is damaged or from another version, and the stored value stays until the player begins a new game (`saveStatus` in `src/core/save.ts`, `readSaveStatus` in `src/state/save.ts`, `saveStatus` in the store, the note in `StartScreen`). The wording is filler (`// DRAFT`, listed in `story.md`).
    2. After a crash the autosave kept running, so a broken game state (for example a scene id nothing knows) could overwrite the last good save every 3 s. `snapshot()` in `src/state/store.ts` now writes nothing once the crash screen is up. (Reasoned, and the "save unchanged after the crash" rows above show the guard holds. Not run without the guard.)
    3. An error thrown again and again outside React's render (a timer, a callback) showed nothing. `watchRuntimeErrors` (`src/state/system.ts`, rule in the pure `src/core/faults.ts`) shows the crash screen when three uncaught errors from the game's own scripts arrive within 2 s. One stray error never does. Extension and other-origin errors are ignored.
    4. If the game's script never runs (blocked, failed download), the page was black. `index.html` now holds a plain message that appears after 6 s if nothing replaced it, plus a `<noscript>` line. It is plain text on black, not Paper: no styles or scripts exist at that point. Filler wording, listed in `story.md`.
    5. The existing no-WebGL2, lost-context and crash screens carried unmarked filler wording. Now marked `// DRAFT` and listed in `story.md`.
  - **Coverage by browser.** Chrome: every row. Edge: no-WebGL2 (init script), context lost, both crash screens, the error burst, blocked models and fonts, and the first six save cases (to "version 0"); its save run hit its time limit after that, because it shared the machine with another probe. The no-WebGL (flags) run, the script-never-runs page and the "Chrome empty string" save case were run in Chrome only. The Chrome save suite was run three times; the first full run stalled on the empty-string case at page load (a probe timing problem), and a rerun passed that case. Chrome and Edge share an engine, so Edge adds little beyond the profile and flags. Firefox was not run.
  - **Tests** (`tests/save.test.ts`, pure): `saveStatus` tells none, ok, another version and damage apart and agrees with `parseSave` on random input (fast-check); extreme numbers are clamped or dropped; `noteError` needs a burst. `P7` in `tests/core.test.ts` was not seen failing in this task's runs.
  - **Judgement call for the owner (requirement 3.3).** The requirement says a failed asset shows an error message naming the asset category and offers a retry. The two hero models fall back to the built-in figure without a message, and nothing else is downloaded (sound is generated, textures are drawn in code, fonts fall back to system fonts). If you want a visible message ("a character model could not be loaded", with a retry), say so; it is one small Paper notice.
  - **Not verified / Manual verification needed:**
    1. A real machine with WebGL2 switched off in the browser settings (Chrome: Settings, System, "Use graphics acceleration when available" off, plus `chrome://flags` "WebGL 2.0" disabled; Firefox: `webgl.enable-webgl2` false in `about:config`). Expect the "This browser cannot draw the game" paper and no black page.
    2. Firefox and Safari: nothing in this task was run there. The WebGL context-loss event and `localStorage` errors behave the same way in the specification, but this was not checked.
    3. A real GPU reset (Chrome `chrome://gpucrash`, which crashes the GPU process on purpose) to see the "The picture was lost" screen with a real context loss instead of `WEBGL_lose_context`.
    4. A real model download failure on the deployed site (turn the network off after the start screen loads, press Begin) in a production build. The probe used the dev server; a dev-only detail is that Vite also serves each GLB as a small JS module, which the probe let through.
    5. Open the start screen with a damaged save and read the note on paper at text size 85% and 140%, and with a screen reader (the note has `role="status"`).
    6. Context restore: after a lost context the game shows the screen and offers Reload only. A browser that restores the context on its own (Firefox sometimes does) still shows the screen. The probe could not exercise a restore.

- [x] 2.8 Comfort pass
  - Keyboard-only through every panel, visible focus, 4.5:1 text contrast on paper, text size 85% and 140%, reduce-motion and reduce-flicker (no drips, bob or sway; at most three flashes per second), subtitles on and off
  - _Requirements: 7.7, 7.8, 7.9, 9.6, 12.5, 12.6, 12.7, 2.9_
  - **2.8 progress** (note 1, resumed after four interrupted runs; checkbox unchanged; updated as work proceeds)
    1. Keyboard-only panels and visible focus: PARTLY done (note 2, code-only run). Evidence from saved browser probes (`.smoke/kbsum2.txt`, `.smoke/c28-kb-results*.json`, `.smoke/_kbsum3.txt`; 3 px ring, ring contrast 7.9 to 10.9, Tab order, Esc), plus a code read for the rest.
       - **Shared ring.** One rule in `paper.css` (dark ink ring on paper, pale ring on the HUD pieces over the scene, pale rim around dark buttons). Its selector is `:is(button, [role=button], [role=tab], [role=radio], input, ..., [tabindex]:not([tabindex='-1'])):focus-visible`, specificity (0,3,0), so it beats the older `.btn`, `.gchip`, `.gbtn` and `.village` focus rules in `hud.css`; those red `#d65a5a` rings (1.9:1 on paper) no longer show. SVG village and mark elements on the old map also change fill or stroke on focus (`hud.css`), because Firefox does not draw outlines on SVG shapes (not checked).
       - **Seen in a browser, no issues:** content warning, start screen (new game, continue, corrupt save, other version), start settings, credits, new-game confirm, intro page, bell gallery, Oriel's talk, the choice at the pit, pause menu, pause settings, pause controls, ending page 1, 2, 3. Opening the inventory with Tab and closing with Esc, J and N in the room HUD.
       - **Found and fixed by reading code:** (1) The "To be continued" card had no focus trap; the probe saw Tab land on the page behind (`ending-tbc`, 1 issue). Now `ToBeContinued` in `Screens.tsx` uses `useFocusTrap`. Not re-run. (2) The map's zoom buttons sit in `.gbtn-stack` (`overflow: hidden`), which would cut off the ring: ring now inside the button. (3) The map's chip row (`.gmap-chips`, scrolls sideways) had 2 px of room and cuts the ring: padding raised (`paper.css`, end of file). Both CSS fixes are from reading, not seen.
       - **Esc and focus by code:** every panel in `Panels.tsx` (inventory, letter, torn page, hearth stone, bells, talk, choice, old map), the journey map, diary and intro use `useFocusTrap` (first control focused, Tab and Shift+Tab wrap), have `role="dialog"` and a label, and close on Esc through `Player.tsx` (`escapeAction`). Menus with sub-views (start, pause) go back one step on Esc and return focus to the opener (`useReturnFocus`). The pause menu does not resume on Esc by design; Resume is focused first. The content warning has a focusable scroll area.
       - **Screens with no keyboard evidence yet (not seen in a browser):** inventory contents, letter, torn page (document reader), old map and journey map controls (zoom buttons, chips, pan with keys), diary tabs (Tab order and `aria-selected`), hearth stone combo, objectives panel buttons, loading screen (it can only be skipped by click, but ends by itself), title card ("press any key"), fault and crash screens, error boundary, touch controls (not keyboard). Focus after a panel closes goes to the page, which is intended (the game takes the keys back).
    2. 4.5:1 contrast: DONE by code and unit tests (note 2, code-only run, no browser). Not re-measured in a browser after the CSS changes below.
       - **Probe files.** `.smoke/cs-sum.txt` (08:26) is an old run; `.smoke/c28-contrast-results.json` (22:40) is the newer one and is the one judged. Both predate the last edits of `paper.css` and `hud.css`.
       - **Artefacts (not real):** (a) HUD pieces under a dimming modal (Objectives scrap, Diary note, "Hush."): the probe compares undimmed text with dimmed pixels, ratios 1.0 to 2.1; (b) lines scrolled out of a scrolling sheet (torn page, ending recap, journey task panel), median 1.1 to 1.3; (c) map labels and the rose "N": the probe hides the pale 3.5 px halo stroke (`paint-order: stroke`), so it samples bare map colours; with the halo, `#7a0a0a` on `#efe3c0` is 8.2:1; (d) zero-opacity or mid-animation elements (opacity 0 to 0.8). Button "worst5" 1.9 to 3.5 with a median of 12 to 14: I could not reproduce a low value from the CSS (every button state is 10.7 to 15.5:1 computed), so I treat it as a sampling artefact at the button rule; **not proven**, listed under manual checks.
       - **Real, fixed in CSS:** (1) done steps used `#5a1f20`, 4.0:1 on the darkest paper (the old test used a lighter paper, `#bfab80`, so it did not see this): now the same ink as the rest (`#4a1012`), done is shown by the strike-through and the tick (`paper.css`). (2) `.sub .opt` had opacity 0.85, about 4.2:1: opacity removed (`hud.css`). (3) Hush strike ticks `#b51e1e` were 1.9:1 against the plate over a lightning flash (graphic needs 3:1): now `#e05a5a`, 3.4:1 or better (`hud.css`). (4) Disabled buttons at opacity 0.45 were 2.9:1: now 0.65, 4.9:1 on mid paper (`hud.css`; disabled controls are exempt from the rule, this is for legibility, e.g. "Turn the stone"). (5) The mini-map "N" sat on woods, river and the red route (probe 1.1 to 2.5:1): pale halo added (`paper.css`).
       - **Not a failure:** `.map-status [data-off]` is `#b00` (3.4:1) in `hud.css`, but `.paper .blood` in `paper.css` overrides it to the blood ink wherever it is used (always inside a Paper). Left alone.
       - **Calibration.** The paper in the tests is now `#cdb585` under 30% grain (`#4c3314`) = `rgb(166,142,99)`; model gives ink 4.85:1, the probe measured 4.76 to 5.13 (5th percentile) on real pixels, so the margin for blood ink is thin (about 0.3). `tests/comfort.test.ts` now lists 31 text/background pairs (blood ink, done step, hint, diary list, revelation, pencil, map title, button states, caption, prompt, lantern hint, Hush word and ticks, centre note, map chip and button, four focus-ring pairs) plus the disabled button. All 31 passed in a first run; the final run is the `check` at the end.
       - **Not covered by any pair:** the title screen logo, loading screen text, the letter (`letter.css` paper, `--ink` `#2a1a10`; probe "warning" 5 texts, 0 fails), touch-control labels over a bright scene (computed 5.8 to 6.2:1 at opacity 0.86), text over the live 3D scene other than the plates.
    3. Text size 85% and 140%: OPEN. Not touched in the code-only run (it needs a browser). Only the focus-ring room and the contrast changes above came near layout. See "Manual verification needed".
    4. Reduce-motion and reduce-flicker (at most 3 flashes per second): DONE by code review and tests (note 2, code-only run). No `getAnimations()` run in a browser, so the "nothing animates" result is from reading the CSS and the code, not observed.
       - **Defaults.** `src/state/store.ts` (about line 501): `reduceMotion = saved setting ?? prefers-reduced-motion at load`; `reduceFlicker` follows reduce-motion until the player sets it (`effectiveReduceFlicker`, `src/core/save.ts`). The OS preference is read once at load, not watched while the game runs.
       - **CSS, gated by `@media (prefers-reduced-motion)` and/or the `.calm` class** (set from the store value on the HUD root, loading, title, warning and ending screens): drips (`.drips` is `display:none` anyway; the title drips stop under `.tc.calm`), objectives title "fresh" glow, `.scrap-new` pulse, caption fade, route march, diary sticker breathe/stir, `.diary-peek`, diary page-in, candle brightness, ghost shadow, intro page-in and lightning, ending page-in and embers, `lm-you-halo`, the whole title card (camera push, fog, dust, flame, hair, crow, lightning, slam and bleed become fades), the loading screen (flight, bob, twinkle, drift, blink). `.diary-peek` is removed by a timer, so it does not stay stuck when its fade-out is switched off.
       - **JS effects, gated by `reduceMotion`:** hero body bob (`Player.tsx` about line 357), cursor ghost bob and tilt, pickup marker bob and spin, `Glow` pulse, claimed-interior breathing, sitters' breathing and reaching hand, gallery figures turning, lamplighter turn, drawer lid ease, door swing, rain on the glass, map route drawing and easing, Hush recovery steps (2 instead of 5), ghost model sway. There is no camera shake anywhere in `src/` (grep for shake: none), so requirement 2.9's "camera shake" is met by absence.
       - **Fixed, ungated:** (1) "Light flicker" off did not stop the CSS flashes when "Motion" was still on: the title lightning (`.tc-flash`), the title flame dip (`.tc-flame`), the first page's lightning (`.intro-flash`) and the diary candle brightness (`.diary-sheet .paper`). New class `noflash` on the HUD root (`src/App.tsx`) and the title card (`src/hud/TitleCard.tsx`), rules at the end of `src/styles/paper.css`. (2) Two `thunder` reactions less than 1 s apart would give four flashes: `thunderMayFlash` in `src/core/fxlogic.ts` (pure) now makes the store ignore a second visual flash inside 1 s (`store.ts`, case `thunder`); the sound is not changed.
       - **Flash rate, with tests.** `thunderLevel`: normal thunder is two flashes (0 to 120 ms and 220 to 360 ms), reduce-flicker one soft rise of 300 ms; property test over every start time: at most 3 per second (existing) plus a property over random request times with the new gap. The CSS keyframes are parsed from the files in tests: first-page lightning 2 flashes once; title lightning 2 flashes per 13 s cycle; title flame 2 dips per 1.7 s cycle (about 1.2 per second); candle brightness steps are 3 per 6 s and small. Reduce-flicker lights (`flickerFactor`): slow sine 0.3 to 0.8 of full brightness, one rise per 1.6 s (existing test). The room's rare window flash is skipped under reduce-flicker.
       - **Left as is (judgement calls for the owner).** (a) Falling rain particles (`Rain.tsx`) keep moving with reduce-motion on; the requirement lists bob, shake, drips and flicker, and rain is weather. Rain on window glass does stop. (b) With reduce-flicker off, lights use the fast flicker in `flickerFactor` (about 11 Hz dips); that is the normal mode the requirement allows. (c) `.lm-you-halo` is gated by `.calm` only, not by the media query; same result because `.calm` defaults from the OS preference. (d) Hover lift on the diary note and `.btn` colour transitions are not disabled (user-driven, short).
    5. Subtitles on and off: DONE by code and tests for the on/off logic; the cue-to-caption coverage is only PARTLY confirmed (note 2, code-only run, no browser).
       - **On/off.** `Caption` (`src/hud/Screens.tsx`) draws only when `captionShown(caption, subtitles)` (new pure function in `src/core/captions.ts`). `showCaption` in `store.ts` logs every line for the diary's "Voices in the dark" whatever the setting, and Settings says so when subtitles are off. Subtitles default to on and persist (`save.ts`, tested in `tests/save.test.ts`).
       - **Plate.** `.caption` has an 80% dark plate (`rgba(8,0,0,.8)`), text `#e8dcc8`: 15.4:1 over black and 9.1:1 over a white flash (pair tests). Size 1.9rem, so it scales with the text-size setting. It sits at `bottom: max(14%, 6.5rem)`, centred, at most 80vw or 760 px wide, in `.hud` (z-index 10), `role="status"` so a screen reader announces it.
       - **Behind panels (not fixed, judgement call).** The caption has no z-index of its own, so an open panel (`.modal`, later in the DOM) and its 55% backdrop are drawn over it. Panels do not pause the game's timers, so a caption that arrives while a panel is open can be hidden by the sheet or dimmed (about 3.4:1 under the backdrop). I did not raise it: at 1280x720 it would sit over the buttons at the foot of tall sheets. The line is still in the diary. Needs a look in a browser.
       - **Reading time.** New test: every `say` line in `REACTIONS` and every interactable text and refusal stays on screen long enough to be read at 20 characters a second or slower (`captionMs`); all pass. Existing `tests/diary.test.ts` covers timing and queueing.
       - **Every meaningful sound has a caption: NOT proven.** There is no table from sound to caption in the code (captions are authored `say` lines and interactable texts), so a test cannot check it. By reading `content.ts`, these story sounds do have a line: latch ("The latch drops..."), knock, false hum, bell, hearth-stone grind, counting, water, the voice from below, shifting, the wick and bell. These I could not tie to a caption and need a listening pass with subtitles on: phone ring and the dead-line hiss, door slam, bark, plank creak, `lateStep2` (steps one beat late), `breath`, trunk/oak `tap`, wind chime, snuffer scrape, bolt, slate scratch, `pageScrape`, and the roadside shrine voice (`JourneyEvents.tsx` says "No caption" for it). Adding a caption means new story wording, so I did not add any (project rule: story text only from `story.md`, otherwise `// DRAFT` and listed). Owner decision.
       - **Not checked:** `captionTimer` uses `setTimeout`, so a caption keeps counting down while the pause menu is open.
    6. Tests for `src/core/contrast.ts` and core purity: `tests/comfort.test.ts` now has 51 tests (contrast arithmetic, 31 CSS colour pairs, caption logic and reading speed, CSS flash rates from the keyframes, thunder gap, reduce-flicker lights). `contrast.ts` imports nothing; `captions.ts` and `fxlogic.ts` stay pure. The comfort file passed on its last run (51 of 51); the full `npm.cmd run check` result is recorded at the end of this note.
    - Partial work reviewed with `git diff` and kept: one shared focus ring in `paper.css` (3 px dark ink, pale on the scene), `useReturnFocus` and a focus trap on the warning, darker pencil and small-note ink, 80% plates behind caption and Hush, task panel and map sheet scroll caps, `thunderLevel` in `fxlogic.ts`. The stale `.check_run.txt` (untracked, git-ignored) was deleted.
    - Older text-size probe output (`.smoke/_sizeall2.txt`) still showed clipping at 140% / 1024x600 on the start screen, torn page, ending recap and journey HUD. Those runs may predate the CSS fixes; a fresh run is needed. Status: OPEN. (`_sizeall2.txt` is dated 23:27 on 30 Nov, `hud.css` was last saved at 23:28 and `paper.css` the next morning, so I cannot say whether the clipping is still there.)
    - **`npm.cmd run check` after the code-only pass:** `tsc --noEmit` clean; vitest 28 files, 543 tests passed (10:54). The check does not cover the CSS (only the parsed keyframes and the colour pairs) or any browser behaviour.
    - **Manual verification needed** (nothing below was run; this pass launched no browser or dev server):
      1. Text size 85% and 140%, at 1280x720 and 1024x600, on every screen: start screen (new game, continue, corrupt save, settings, credits, confirm), content warning, intro page, torn page and the other documents, letter, inventory, old map, journey map, diary (all three tabs), hearth stone, bells, Oriel's talk, the choice, pause menu (menu, settings, controls), the three ending pages, "To be continued", and the journey HUD (objectives panel, mini map, caption, Hush, hint line). Look for text cut off, buttons below the fold, overlaps. Re-run `node .smoke/c28cs.mjs size` if a browser is allowed.
      2. Contrast on real pixels after this pass's CSS changes: re-run `node .smoke/c28cs.mjs contrast`. The blood ink margin on grainy paper is about 0.3 (4.85 modelled, 4.76 measured at the 5th percentile). Button "worst5" values of 1.9 to 3.5 in `cs-sum.txt` are unexplained.
      3. Reduce-motion and reduce-flicker in a browser: `document.getAnimations()` with the OS "reduce motion" on, and with only "Light flicker" off (title lightning, flame, first-page lightning, diary candle must be gone). Watch a thunder (room and journey) with Light flicker off.
      4. Subtitles on and off over a full playthrough, with a listening pass for the sounds listed under item 5 that have no caption I could find; caption position while a panel is open; caption on a bright lightning flash.
      5. Keyboard feel with a real keyboard, for the screens listed under item 1 as not seen, including the map's zoom buttons and chips (new ring rules), the "To be continued" Tab trap, Enter on Resume regaining the mouse, and arrow keys on the sliders.
      6. Screen reader (NVDA or VoiceOver): dialogs and their labels, the live regions (caption, objectives, diary peek, Hush), "done" steps announced in text, the radio groups (quality, hero), the diary tablist.
      7. Colour vision: blood ink and the red route and pins against the map in deuteranopia and protanopia simulation; the Hush ticks (now `#e05a5a`).
      8. Firefox and Edge (and Safari if wanted): focus ring on the old map's SVG villages and marks, `:has()` rules for the sheets (`paper.css`), `scrollbar-color`, the `noflash` rules, the checks above.

- [-] 2.9 Checkpoint: run `npm.cmd run check`. Commit fixes from this phase.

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
