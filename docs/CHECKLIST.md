# Manual playthrough checklist

One pass of this file covers requirements 1 to 16 (`.kiro/specs/horror-village-adventure/requirements.md`). It is the manual part of requirement 15.5 and the script for the final pass in task 5.3. Everything here is something `npm.cmd run check` cannot see: a real browser, a real mouse, real sound, real frame rate.

Each row has three empty boxes (Chrome, Edge, Firefox). Tick a box when the expected result happened in that browser. Write what you saw in Notes when it did not.

## How to run

| What | How |
| --- | --- |
| Live build (the one to judge) | https://the-hollow-eve.vercel.app/ |
| Local dev build | `npm.cmd install`, then `npm.cmd run dev`, then open http://localhost:5173 |
| Local production build | `npm.cmd run build`, then `npm.cmd run preview` |
| Browsers | Desktop Chrome, Edge and Firefox, current versions, with hardware acceleration on. Use a clean profile or a private window, and one browser at a time |
| Machine | The reference low-end laptop for the performance rows (integrated graphics, 8 GB RAM, 1080p, plugged in) |

Rows tagged **[dev]** need `npm.cmd run dev`, because they use tools that only exist in the dev build. Task 5.1 deletes those tools, so finish every **[dev]** row before 5.1. All other rows are for the deployed URL.

## Dev-only tools (not in the live build)

- **Performance overlay.** Start the game (past the start screen), then press the **backquote** key (`` ` ``, under Esc). A green box at the bottom right shows `FPS`, `calls` and `tris`, refreshed twice a second. Press it again to hide it. In the browser console, `__perf.gl.info.memory` shows live geometry and texture counts. Dev build only; task 5.1 removes it.
- **Stage jumps.** Alt+1 bedroom, Alt+2 journey, Alt+3 village, Alt+4 house, Alt+5 the night, Alt+6 the investigation, Alt+7 the underground, Alt+8 the hollow. A **DEV** button at the bottom left lists the same jumps if a browser keeps the Alt shortcut for itself. A jump skips the story: earlier tasks count as done and the items they give are added. `begin()` does not reset the in-memory state, so reload the page between scenarios.

## How to reset the save

- **From the game:** on the start screen choose **New game**, then **Erase and begin**. Finishing an ending clears the save too.
- **From the browser:** open DevTools, Application tab (Firefox: Storage tab), Local Storage, and delete `hollow-eve-save` (progress) and `hollow-eve-settings` (settings). Or run `localStorage.clear()` in the console and reload.
- To make a damaged save for requirement 11.5, set `hollow-eve-save` to `{` and reload. For a wrong version, set it to `{"v":2}`.
- The content warning and the title card show on every page load. Nothing needs resetting for them.

## Controls reference (from the in-game Controls screen)

W A S D or arrows move, Mouse turns the camera, Shift runs, C (hold) creeps, Q (hold) hoods the lamp, R (hold) strikes a match, E interacts, Tab opens Belongings, M map, J objectives, N diary, Esc closes a panel or pauses. The same list is on the start screen and under Controls in the pause menu.

---

## Requirement 1: Submission compliance and project foundation

| Req | Action | Expected result | Chrome | Edge | Firefox | Notes |
| --- | --- | --- | --- | --- | --- | --- |
| 1.1 | Open the GitHub repository page. | A license (MIT) shows in the sidebar, detected from `LICENSE` at the root. | ☐ | ☐ | ☐ | Check once; the browser does not matter. |
| 1.2 | In the repo root run `git check-ignore -v .kiro .kiro/specs .kiro/hooks .kiro/steering`. Open `.kiro/` on GitHub. | The command prints nothing. `.gitignore` has no `.kiro` line. GitHub shows `specs`, `hooks` and `steering`. | ☐ | ☐ | ☐ | The hooks folder holds four hooks. |
| 1.3 | Fresh clone into an empty folder. Run `npm.cmd install`, then `npm.cmd run build`, then `npm.cmd run dev`. | Install and build finish with no error. The dev address starts the game. | ☐ | ☐ | ☐ | Build runs `tsc --noEmit` first. |
| 1.4 | Read `ASSETS.md`. List the files in `public/` and `src/assets/`. On the start screen open **Credits**. | Every model file has a row with author, source and license. Credits names the three CC-BY models. Fonts and "every sound is made in code" are stated. | ☐ | ☐ | ☐ | The two original models are under `assets-src/` and not shipped. |
| 1.5 | Open the live URL in a clean profile. Compare the Vercel deployment's commit with the repository's default branch. | The page loads without sign-in. The deployed commit hash equals the default branch head. | ☐ | ☐ | ☐ | Also task 5.4. |
| 1.6 | Look for `.gitattributes` and run `git lfs ls-files`. | No LFS rules and no LFS files. | ☐ | ☐ | ☐ | |
| 1.7 | Read `README.md`: browsers line, Controls table, Run and build commands. Compare its Controls table with the in-game Controls screen. | Browsers (Chrome, Edge, Firefox), run and build steps are present. The two key lists match. | ☐ | ☐ | ☐ | Seen while writing this file: the README table has no **N** (diary) row, but the Controls screen does. See Known open items. |

## Requirement 2: Movement and camera

The hero is shown in third person with a follow camera. The requirement text says first person; see Known open items.

| Req | Action | Expected result | Chrome | Edge | Firefox | Notes |
| --- | --- | --- | --- | --- | --- | --- |
| 2.1 | On the start screen click **Begin** (or **Continue**). Close the first page if it appears. Click the scene. | The mouse is captured. The small hint "Click the scene to turn the camera with the mouse" disappears. | ☐ | ☐ | ☐ | Firefox shows its own "press Esc to exit pointer lock" banner. If Firefox refuses the first lock, the hint must stay and a second click must work. |
| 2.2 | Move the mouse in every direction. Push it fully up, then fully down. Turn on **Invert camera up/down** in Settings and repeat. | The camera follows the mouse. It stops before it flips over. Invert swaps up and down. | ☐ | ☐ | ☐ | Task 2.1 open item: with real mouse look, check the camera in corners and at the cabinet and hearth in the house (it can look steeply down at her head when she stands within about 1.5 m of a wall). |
| 2.3 | Hold W, then A, S, D, then the arrow keys. Move diagonally. | The hero walks relative to the camera heading. Diagonal is not faster than straight. | ☐ | ☐ | ☐ | Frame-rate independence is covered by the pure movement tests. |
| 2.4 | Hold Shift while walking. Hold C while walking. | Shift is clearly faster. C is slower and quieter. | ☐ | ☐ | ☐ | |
| 2.5 | Walk into a wall, a piece of furniture and a house wall at an angle. | She slides along the surface. She never enters it and does not stick. | ☐ | ☐ | ☐ | |
| 2.6 | Try to leave the room, then the village road area, then the journey road. Walk toward the river and the bridge gap. | She stays inside the walkable area. She never falls. Off the roads the forest holds her. Without the planks she is held at the bridge gap. | ☐ | ☐ | ☐ | |
| 2.7 | Press Esc with no panel open. Then Alt+Tab away and back. Then minimise and restore. Then open a second tab for 10 s and return. | Each time the pause menu appears (**Resume**, **Settings**, **Controls**, **Quit to title**). Position, items and tasks are unchanged. | ☐ | ☐ | ☐ | See "Pointer lock and pause" below for the full set from task 2.4. |
| 2.8 | Walk toward a wall. Switch to another tab for 10 s. Come back and click **Resume**. | The game was paused for the whole time. She is on the right side of the wall. | ☐ | ☐ | ☐ | Step is capped per frame in `src/core/`; this is the browser proof. |
| 2.9 | Turn **Motion** off in Settings. Walk, run and stand still in the bedroom and on the journey. | No head or body bob, no sway, no animated door or drawer ease. There is no camera shake anywhere, with Motion on or off. | ☐ | ☐ | ☐ | Rain keeps falling by design. |

### Pointer lock and pause (task 2.4 manual steps)

Not run in a real window by anyone yet; Firefox was not run at all.

| Req | Action | Expected result | Chrome | Edge | Firefox | Notes |
| --- | --- | --- | --- | --- | --- | --- |
| 2.1, 2.7 | Click **Begin**, close the first page. Press Esc. Click **Resume** at once (within 1 to 2 s). | The pause menu appears. After Resume the mouse is captured straight away or about 1.4 s later. If the browser refuses, the hint "The browser kept the mouse back. Click the scene to try again" shows and one click captures it. | ☐ | ☐ | ☐ | If Resume right after Esc never captures the mouse, raise `RETRY_MS` in `src/state/lock.ts` (now 1400). |
| 2.7 | Walk, pick up or open something, press Alt+Tab to another window and back. | Pause menu on return, same position and inventory. **Resume** works. | ☐ | ☐ | ☐ | |
| 2.7 | With the mouse captured press Win+D (or minimise), then restore. | Pause menu. **Resume** works. | ☐ | ☐ | ☐ | |
| 2.7, 13.4 | Open a second tab, stay 10 s, return. | Pause menu. Captions and story timers did not advance. | ☐ | ☐ | ☐ | |
| 2.7 | Open Belongings (Tab), Alt+Tab away and back. | Pause menu. After **Resume** the Belongings panel is still open. | ☐ | ☐ | ☐ | |
| 2.7 | Click the scene, press Esc, then press **Resume** several times quickly. | No stuck state. At most the hint shows, never a frozen menu. | ☐ | ☐ | ☐ | |
| 2.7 | Press Esc with Belongings or the map open. | The panel closes, not the pause menu. The mouse comes back. | ☐ | ☐ | ☐ | |
| 2.1 | Deny the lock: in Chrome or Edge, click the scene, press Esc, click the scene again at once. | The game keeps running, the hint shows, Esc pauses, **Resume** then locks. | ☐ | ☐ | ☐ | |

## Requirement 3: World loading

| Req | Action | Expected result | Chrome | Edge | Firefox | Notes |
| --- | --- | --- | --- | --- | --- | --- |
| 3.1 | Turn WebGL2 off (Chrome and Edge: Settings, System, turn "Use graphics acceleration" off, and disable "WebGL 2.0" in `chrome://flags` or `edge://flags`. Firefox: `about:config`, `webgl.enable-webgl2` = false). Open the game. | After the loading screen the paper screen "This browser cannot draw the game" appears with **Try again**. No black page, no canvas. | ☐ | ☐ | ☐ | Not tried on a real machine; only simulated in headless Chrome and Edge (task 2.7). Restore the setting afterwards. |
| 3.2 | DevTools, Network, throttle to Slow 3G, tick Disable cache, reload. | The loading screen shows a progress bar that moves to 100% (it is a `progressbar` named "Loading"), then the title card "Press any key to begin". | ☐ | ☐ | ☐ | Record whether the bar tracks the real downloads or just fills over time. |
| 3.3 | **[dev]** Network request blocking: block the hero model (`hero_girl` or `hero_boy`). Choose that hero, click **Begin**. | Requirement says: an error naming the asset category and a retry. As built: the built-in figure is used silently and the game plays on. | ☐ | ☐ | ☐ | Known open item (3.3 question). Record what you see. |
| 3.4 to 3.7 | Network tab, filter "glb", play the bedroom, village and journey. | As built: only the character models load (`hero_girl`, `hero_boy`, `terrifying_hooded_horror_woman`). The world is built in code. No Blender world GLB, no `COL_` / `INT_` / `TRG_` / `SPN_` nodes. | ☐ | ☐ | ☐ | Requirements 3.4 to 3.7 assume a Blender-exported world. See Known open items. Content ID checks (3.7) run in `npm.cmd run check`. |
| 3.8 | While playing, run in the console: `document.querySelector('canvas').getContext('webgl2').getExtension('WEBGL_lose_context').loseContext()`. | The game autosaves and pauses. The screen "The picture was lost" appears with **Reload**. After reload the start screen offers **Continue**. | ☐ | ☐ | ☐ | A real GPU reset (`chrome://gpucrash`) and a context that restores by itself were not tried. |

## Requirement 4: Interaction

| Req | Action | Expected result | Chrome | Edge | Firefox | Notes |
| --- | --- | --- | --- | --- | --- | --- |
| 4.1 | In the bedroom walk up to the wardrobe and look at it. | A prompt shows the key and the action label (`E` and the label) near the middle of the screen. | ☐ | ☐ | ☐ | |
| 4.2 | Turn away, or walk back out of range. | The prompt disappears. | ☐ | ☐ | ☐ | |
| 4.3 | Press E on the wardrobe, then on other bedroom objects. | Each runs its configured action: a caption or reader opens, an item is added, or something opens. | ☐ | ☐ | ☐ | |
| 4.4 | Across the game use at least one of each: examine (text), pick up (item), toggle (drawer or door), use item (a lock or the bridge gap), trigger event (an object whose use starts a reaction, such as ringing the bell at the well). | Each kind works. Examine shows text. Pick up adds an item. | ☐ | ☐ | ☐ | Items are used automatically: E on the target while holding the item. There is no "select item then target" step. |
| 4.5 | Press E on the locked door of the last house in the village before you have the key. | The refusal "It is locked." shows. The door and your items are unchanged. With the key: "The lock gives way." and the key leaves Belongings. | ☐ | ☐ | ☐ | The bridge gap without planks says "You have nothing to cross it with." (DRAFT). |
| 4.6 | Use a single-use object (pick up an item, then look where it was). | The prompt and action are gone. | ☐ | ☐ | ☐ | |
| 4.7 | **[dev]** With the overlay on, walk the village for 2 minutes, turning the camera. | No periodic hitch from garbage collection. | ☐ | ☐ | ☐ | The no-allocation rule is a code rule; this is only a feel check. |
| 4.8 | Stand outside a house and aim at an object inside through the wall. Stand in a room and aim at an object behind furniture. | No prompt while a solid thing is in the way. The prompt appears when you step to a spot with a clear view. | ☐ | ☐ | ☐ | |

## Requirement 5: Inventory (Belongings)

| Req | Action | Expected result | Chrome | Edge | Firefox | Notes |
| --- | --- | --- | --- | --- | --- | --- |
| 5.1, 5.8 | Pick up the first item in the bedroom. | A short, non-blocking notice shows. The object disappears from the world. | ☐ | ☐ | ☐ | |
| 5.2 | Press Tab. | The **Belongings** panel opens and the mouse is released. Esc closes it and the mouse returns. | ☐ | ☐ | ☐ | |
| 5.3 | Read each entry. | Each shows a name and a description. Some have **Read** or **Open** buttons. Papers read so far are listed under "Papers you have read". | ☐ | ☐ | ☐ | The requirement also asks for an icon or image. The entries are text only; record whether you notice one. |
| 5.4 | Try to pick up the same item twice. Save, reload, **Continue**. | One entry only, before and after the reload. | ☐ | ☐ | ☐ | |
| 5.5, 5.6 | Walk to a target that needs an item you hold (the locked house door with the key). Press E. | The item is applied and the world changes. The item leaves Belongings exactly once. | ☐ | ☐ | ☐ | |
| 5.7 | With Belongings open, use only the keyboard: Tab, Shift+Tab, Enter, Esc. | Every button can be reached. A visible dark ring shows the focus. Tab does not leave the panel. | ☐ | ☐ | ☐ | Task 2.8 open item: keyboard feel for inventory and the "Papers" list was not seen in a browser. |

## Requirement 6: Puzzles

| Req | Action | Expected result | Chrome | Edge | Firefox | Notes |
| --- | --- | --- | --- | --- | --- | --- |
| 6.1, 6.6 | Run `npm.cmd run check`. | `tsc --noEmit` and `vitest run` pass, including the content validation tests. | ☐ | ☐ | ☐ | All three steps pass (budget: 26.37 MB of 35 MB). Run once; the browser does not matter. |
| 6.2, 6.4 | Do an item gate (planks at the bridge gap, key at the door). Try it before and after you hold the item. | Before: refusal, nothing changes. After: it happens once and the prompt is gone. | ☐ | ☐ | ☐ | |
| 6.3 | Use the hearth stone (choose three names, **Turn the stone**) and the bells (strike six, **Start again** to reset). Give a wrong answer first. | A wrong order on the stone only makes it shudder. Nothing opens. The panel can be tried again. The right order sets the task step. | ☐ | ☐ | ☐ | Do not look up the answers; find them in the game. |
| 6.5 | Half-solve a puzzle, pause (the game saves), **Quit to title**, **Continue**. | The half-solved state is still there. A solved puzzle stays solved and does not fire its effects again. | ☐ | ☐ | ☐ | |
| 6.7 | In the house searches (cabinet, table, hearth) and the three investigation houses, do the searches in different orders. | Every order completes. The step finishes on the last search, once. | ☐ | ☐ | ☐ | The house searches were checked in any order by script (task 2.1), not in a browser. |

## Requirement 7: Objectives (the torn, blood-written Task List)

| Req | Action | Expected result | Chrome | Edge | Firefox | Notes |
| --- | --- | --- | --- | --- | --- | --- |
| 7.1 | Press J. Look at the paper. | Torn paper with irregular ripped edges. The tasks are in a handwriting style in blood red. | ☐ | ☐ | ☐ | |
| 7.2 | **[dev]** With the overlay on, open and close the panel. | FPS does not drop while it is open. The effect is CSS and SVG only. | ☐ | ☐ | ☐ | |
| 7.3 | Press J twice. | It hides and shows. | ☐ | ☐ | ☐ | |
| 7.4 | Complete a step or task (in the bedroom: search, find the letter, read it). Open the panel. | The step is marked in text and with a strike-through and tick. It is not removed. | ☐ | ☐ | ☐ | |
| 7.5 | Hide the panel (J). Complete a step. | A brief indicator shows (the scrap pulses or a "fresh" glow) without blocking play. With Motion off it does not animate. | ☐ | ☐ | ☐ | |
| 7.6 | Compare the list at the start of the game with the list after a few tasks. | Only revealed tasks show. Later tasks are not listed in advance. | ☐ | ☐ | ☐ | |
| 7.7 | With the DevTools colour picker, check the blood ink against the paper at default settings. Repeat at Text size 85% and 140%. | At least 4.5:1. | ☐ | ☐ | ☐ | Task 2.8: modelled 4.85:1, measured 4.76:1 at the 5th percentile, so the margin is about 0.3. Pairs are unit-tested; this is the check on real pixels. Button contrast values of 1.9 to 3.5 in an old probe were never explained. |
| 7.8 | With a screen reader (NVDA or VoiceOver) read the panel. | It reads as a list. Each step says whether it is done in words. | ☐ | ☐ | ☐ | Not run by anyone. Also check the live regions (caption, objectives, diary, Hush) and the radio groups. |
| 7.9 | Turn **Motion** off. Look at the panel title and the title card. | No drips and no flicker. | ☐ | ☐ | ☐ | Task 2.8 open: with Motion off, run `document.getAnimations()` in the console and look for anything still running. |
| 7.10 | DevTools Network, reload the live page. Search for fonts. | The handwriting font (Reenie Beanie) and the other fonts load from the site's own files. No request to `fonts.googleapis.com` or `fonts.gstatic.com`. | ☐ | ☐ | ☐ | |
| 7.11 | Read the task wording against `story.md`. | Wording comes from `story.md` or is marked DRAFT there. | ☐ | ☐ | ☐ | The owner owns this check; see task 4.1. |

## Requirement 8: Map

| Req | Action | Expected result | Chrome | Edge | Firefox | Notes |
| --- | --- | --- | --- | --- | --- | --- |
| 8.1 | Find the map in the trunk, then press M. Press M again. | The map shows and hides. Before you have the map, M does nothing. | ☐ | ☐ | ☐ | |
| 8.2 | On the journey, open the map (M) and move. | Your position and facing show, and the "n m to go" text updates while the map is open. | ☐ | ☐ | ☐ | Record whether the hero can still walk while the map is open. |
| 8.3 | Read the pins and labels on the journey map. | Seven pins in travel order with names from the Content Pack. A legend shows. Labels crowd at "Second village", "River crossing" and "Hill path" in a small window; note if they overlap. | ☐ | ☐ | ☐ | Task 2.2: legibility was not judged by eye. |
| 8.4 | Read the transform in `src/core/mapview.ts`. | World units are metres, x east and z south, and the map camera maps them to the screen. | ☐ | ☐ | ☐ | The requirement asks for a documented transform. Only code comments exist. See Known open items. |
| 8.5 | Look at the old map before and after the step "Find the mark on the route". | A hidden marked location appears only after its reveal condition. Record what you see before. | ☐ | ☐ | ☐ | |
| 8.6 | Compare the map's look with the objectives panel. | Same torn-paper style, same ink. The red route reads against the green roads, the walked trail is visible. | ☐ | ☐ | ☐ | Task 2.2 open: colours for deuteranopia and protanopia (task 2.8 item 7). The **On the route** / **Off the route** switch and the "Through:" wording were not judged by eye. |
| 8.7 | Zoom out and pan the full map to every edge. | Every road, place and the river stays inside the map. Panning stops a little past the world edge. | ☐ | ☐ | ☐ | The pure tests cover this; this is the browser proof. |

## Requirement 9: Encounters and atmosphere

| Req | Action | Expected result | Chrome | Edge | Firefox | Notes |
| --- | --- | --- | --- | --- | --- | --- |
| 9.1 | Walk into the first step zone on the journey, and walk to the house door in the village. | Events fire on entering the zone: the task step completes and the reaction plays. Looking toward the watcher at the second village's lit window sets "Notice who is watching". | ☐ | ☐ | ☐ | |
| 9.2 | Trigger a task completion in each stage. | Each causes a visible or audible change: a flicker, rain pause, lamps and curtains going out, fog, a figure appearing. | ☐ | ☐ | ☐ | Every task completion has an entry in `REACTIONS`; task 3.7 tests that. |
| 9.3 | Cause a once-only event, then pause, **Quit to title**, **Continue**. | It does not play again. Lights that a reaction put out stay out. | ☐ | ☐ | ☐ | Task 2.3 fix: pause then Quit during the 8 s lamps-out reaction must keep the lamps and curtains out. Test it. |
| 9.4 | During a reaction, move and look around. | You keep control, unless the step is meant to hold you. | ☐ | ☐ | ☐ | |
| 9.5 | **[dev]** With the overlay on, stand at the darkest places (the journey forest and the house at night). | The scene is dark and foggy. Visible triangles stay at or under 300k and calls at or under 150. | ☐ | ☐ | ☐ | See `docs/PERF.md`. |
| 9.6 | Turn **Light flicker** off. Watch thunder in the bedroom and on the journey, the title card, the first page's lightning, the diary candle and the house lamp. | Flashes become one slow soft change. Never more than three flashes in a second. | ☐ | ☐ | ☐ | Task 2.8: the CSS flash rate was measured from the keyframes, not seen. Watch a thunder with Light flicker off. |
| 9.7 | Look at the entities that move (the Shadow, the Lamplighter, the sitters, the window figures). | They move in simple scripted ways. Pursuit is not part of the first milestone. | ☐ | ☐ | ☐ | The Shadow in the house: is it visible and frightening once the lamp is out? The owner judges by eye. |
| 9.8 | Look for a debug mode that can fire an Encounter by ID. | The requirement says one exists in dev. As built: only the stage jumps (Alt+1 to Alt+8) and `window.__game`. There is no "fire Encounter by ID" tool. | ☐ | ☐ | ☐ | See Known open items. |
| 9.9 | **[dev]** Alt+5 (the night) and Alt+7 (the underground). Make noise on purpose: run (Shift) near the Lamplighter, or in the Gallery of the Quiet Ones. Collect three strikes. | The "Hush." line shows one tick per strike. After the third, the round restarts nearby. Progress, items and tasks are kept. No game-over screen. | ☐ | ☐ | ☐ | Requirement 9.9 says "fail screen and restart from the last checkpoint". The game uses a soft restart. Note what text, if any, shows. |

## Requirement 10: Audio

Use headphones. Tasks 2.5 and 3.2 were never heard by anyone.

| Req | Action | Expected result | Chrome | Edge | Firefox | Notes |
| --- | --- | --- | --- | --- | --- | --- |
| 10.1 | Search the source: `src/audio/audio.ts` is the only file that imports `howler`. | One audio service. | ☐ | ☐ | ☐ | Check once. |
| 10.2 | Reload. Do nothing, then click **Begin**. | Rain and the drone start on that click with no page refresh. | ☐ | ☐ | ☐ | Safari is out of scope. |
| 10.3 | Bedroom: stand next to the trunk, wait for the three knocks (about 3 s after start, then every 22 s). Then go to the far north-west corner. | Knocks are loud and come from the trunk. In the corner they are fainter (never below 0.35 of the volume) but easy to hear. Rain and drone are steady loops. | ☐ | ☐ | ☐ | If the corner is too faint, raise `KNOCK_FLOOR` in `src/scene/Room.tsx` (now 0.35). |
| 10.3, 10.4 | **[dev]** Alt+6, stand by the well in the village. Walk 25 m away turning round, then circle the well at 3 m. | The hum is steady beside the well, gets about 10 dB quieter at the edge of the square and never goes silent. It sits on the well's side. It swings smoothly with no click and is not stuck in the middle of the head. | ☐ | ☐ | ☐ | |
| 10.3, 10.4 | **[dev]** Alt+5, open Belongings (Tab), read the torn page. The telephone rings for about 12 s. Face it, turn away, walk to the far east wall. | The ring comes from the cabinet by the west wall, moves behind you when you turn, and is much fainter at the far wall. It stops at once when it ends. | ☐ | ☐ | ☐ | |
| 10.4 | Firefox: turn on the spot quickly with the phone or well hum sounding. | The sound follows the camera with no crackle or jump. | ☐ | ☐ | ☐ | Firefox uses the older `setPosition` listener path. Measured by script only. |
| 10.5 | In Settings drag **Music volume** to 0, then back to 100%. Then **Effects volume** to 0. Then **Volume** (master) to 0. Reload. | Music (rain, drone, dripping bed) goes quiet live while knocks, voices, the telephone and the well hum stay. Effects 0 silences those and leaves rain and drone. Volume scales everything. All three persist after reload and work from the pause-menu Settings. | ☐ | ☐ | ☐ | Task 3.2 by ear: check Bell Gallery notes follow Effects, and a slider move during a rain fade sounds smooth. Consider renaming "Volume" to "Master volume". |
| 10.5 | Loud scene (several sounds at once) at Volume 100% and Music and Effects 100%. | No clipping or harsh distortion. | ☐ | ☐ | ☐ | |
| 10.6 | With the well hum or telephone going press Esc. Wait 10 s. Click **Resume**. Do it twice quickly. | Everything stops dead with no long tail. After Resume it carries on from the same place. | ☐ | ☐ | ☐ | |
| 10.7 | Network tab, filter Media and "mp3 ogg wav", play a few minutes. Read the console. | No audio file is requested, because every sound is generated. No audio warnings. | ☐ | ☐ | ☐ | A failed audio file cannot be simulated by blocking. The skip-and-warn rule was not tested in a browser. |
| 10.8 | Turn **Subtitles** on. Play through knocks, the phone, the bell, the latch, a voice. Then turn them off. | A caption line shows for the story sounds. Off hides it and Settings says every line is still in the diary (N, "Voices in the dark"). | ☐ | ☐ | ☐ | Task 2.8 open: no table ties every sound to a caption. Listen for captions on the phone ring and dead-line hiss, door slam, bark, plank creak, late steps, breath, trunk and oak taps, wind chime, snuffer scrape, bolt, slate scratch, page scrape and the roadside shrine voice. Report each missing one; adding text needs the owner. |
| 10.8 | Open a panel while a caption arrives, and watch a caption during a lightning flash. | The caption is readable. | ☐ | ☐ | ☐ | A panel can draw over the caption (task 2.8, left as is). The line stays in the diary. |
| 10.9 | Trigger many sounds at once (the gallery or a thunderstorm in the village). | The mix stays clear. At most 8 voices play together. | ☐ | ☐ | ☐ | |
| 10.10 | Open `ASSETS.md`. | Sounds are stated as generated in code. No file-based sound is shipped. | ☐ | ☐ | ☐ | |
| 10.3 | Judge the mix: well hum under rain, phone ring startling but not painful, knock easy to place. | Acceptable at default volume. | ☐ | ☐ | ☐ | By ear only. |

## Requirement 11: State, pause and saving

| Req | Action | Expected result | Chrome | Edge | Firefox | Notes |
| --- | --- | --- | --- | --- | --- | --- |
| 11.1, 11.7 | Play to a checkpoint (pick things up, complete a task). Reload the page. **Continue**. | Position, scene, items, tasks, flags and opened things are as you left them. | ☐ | ☐ | ☐ | |
| 11.2 | Press Esc, then **Resume**. | The hero, creatures, story timers and sound all stop while paused and continue after. A 2 to 3 s story timer does not fire while paused. | ☐ | ☐ | ☐ | |
| 11.3 | DevTools, Local Storage. Watch `hollow-eve-save` while playing, while paused and after hiding the tab. | It is written about every 3 s, on pause and on hide. | ☐ | ☐ | ☐ | |
| 11.4 | Reload with a save present. | The start screen shows **Continue** and **New game**. With no save it shows **Begin**. | ☐ | ☐ | ☐ | |
| 11.5 | Set `hollow-eve-save` to `{`. Reload. Then set it to `{"v":2}` and reload. | The start screen shows a note that the save is damaged (or from another version) and offers **Begin**. No crash. The stored value stays until you begin. | ☐ | ☐ | ☐ | Wording is DRAFT. Read it at Text size 85% and 140% and with a screen reader (task 2.7 item 5). |
| 11.6 | With a save, click **New game**. | A confirmation "Start a new game?" with **Keep my save** and **Erase and begin**. Nothing is erased before you confirm. | ☐ | ☐ | ☐ | |
| 11.8 | Read the stored save in DevTools. | It contains a version field `v`. | ☐ | ☐ | ☐ | Currently 1. |

## Requirement 12: Menus, settings and accessibility

| Req | Action | Expected result | Chrome | Edge | Firefox | Notes |
| --- | --- | --- | --- | --- | --- | --- |
| 12.1 | Reload and pass the title card (press any key). | The letter "Before you begin" mentions horror themes, loud sounds and brief flashes of light, and you must press **I understand**. | ☐ | ☐ | ☐ | It shows on every load, not only the first. |
| 12.2 | Look at the start screen. | **Begin** or **Continue** (and **New game**), **Settings**, **Credits**, the hero choice (Girl, Boy) and the Controls list. | ☐ | ☐ | ☐ | |
| 12.3 | Open **Settings** from the start screen and from the pause menu. Use every control. | Sound, Volume, Music volume, Effects volume, Subtitles, Mouse sensitivity (x0.3 to x2.5), Field of view (60 to 100 degrees), Invert camera up/down, Motion, Light flicker, Text size (85% to 140%) and Quality (Low, High). All work. | ☐ | ☐ | ☐ | Task 3.1 open: the Field of view slider changes the view live from both Settings (the held frame redraws when paused). Check 100 degrees for edge stretch, hero framing and prompts. |
| 12.4 | Change several settings. Reload. | They are all still set, in the panel and in effect. | ☐ | ☐ | ☐ | |
| 12.5 | Set Text size to 85% and 140%, at 1280x720 and 1024x600. Visit every screen: start (new game, continue, damaged save, settings, credits, confirm), warning, first page, torn page and other documents, letter, Belongings, old map, journey map, diary (three tabs), hearth stone, bells, the talk, the choice, pause (menu, settings, controls), the three ending pages, "To be continued", and the journey HUD. | Nothing is cut off. No button falls below the fold. Nothing overlaps. HUD text is at least the minimum readable size at 1080p. | ☐ | ☐ | ☐ | Task 2.8 open: the last probe still showed clipping at 140% and 1024x600 on the start screen, torn page, ending recap and journey HUD. Also check the Field of view row and the two volume rows at 85% and 140%. |
| 12.6 | Go through every panel with the keyboard only. Include the map's zoom buttons and chips, the diary tabs, the "To be continued" card (Tab must stay on it), the sliders (arrow keys) and Enter on **Resume**. | Everything works. A visible ring shows the focus (dark on paper, pale on the HUD). Esc goes back one step. | ☐ | ☐ | ☐ | Task 2.8 open list: inventory contents, letter, torn page, old map, journey map, diary tabs, hearth stone, loading screen, title card, fault screens. In Firefox check focus on the old map's SVG places and marks. |
| 12.7 | Turn on the system "reduce motion" setting (or DevTools, Rendering, emulate `prefers-reduced-motion: reduce`) and delete `hollow-eve-settings`. Reload. | **Motion** and **Light flicker** start off. The setting is read once at load. | ☐ | ☐ | ☐ | |
| 12.8 | Open Controls in the pause menu and read the start screen list. | The same 12 keys: W A S D or arrows, Mouse, Shift, C, Q, R, E, Tab, M, J, N, Esc. | ☐ | ☐ | ☐ | Compare with the real key behaviour. |

## Requirement 13: Performance and compatibility

Do the **[dev]** rows before task 5.1. Record numbers in `docs/PERF.md` ("Real machine" table).

| Req | Action | Expected result | Chrome | Edge | Firefox | Notes |
| --- | --- | --- | --- | --- | --- | --- |
| 13.1 | **[dev]** On the reference machine run `npm.cmd run dev`. Close other heavy tabs. In Settings set **Quality** to **Low**. Press backquote. Press Alt+1 and wait 5 s. Alt+2, then walk the route: home, first village, forest, second village, bridge, hill, gate and final street. At each place stand about 5 s and turn a full circle. Then Alt+3 (also walk to the well), Alt+4, Alt+5, Alt+6 (open the three house interiors), Alt+7, Alt+8 (walk to the pit). Write the lowest and the usual FPS. | At least 30 FPS everywhere, 60 where possible. | ☐ | ☐ | ☐ | Nobody has measured FPS yet (headless runs were 0 to 2 FPS). Judge at the default quality as well. Put any place under 30, with the preset, in `docs/PERF.md`; a lower draw distance on Low is the first thing to try. |
| 13.1 | **[dev]** Repeat with **Quality** = **High**. Reload the page after switching. | Same targets. | ☐ | ☐ | ☐ | Edge smoothing changes the next time the game view opens. |
| 13.1 | **[dev]** Task 2.2 questions: forest, bridge and hill FPS with the 40 m tiles (`TILE` in `src/scene/Journey.tsx`). Does the forest or hill fog at 20 m look right? | Smooth, with no pop-in. | ☐ | ☐ | ☐ | Also first village (145 calls) and Hollowdene spawn (144 to 150) are at the budget. |
| 13.2 | **[dev]** At each place read `calls` and `tris` on both presets. | At most 150 calls, 300k triangles, 4 dynamic lights. | ☐ | ☐ | ☐ | `docs/PERF.md` measured these in software GL; they are not GPU dependent. Not measured: the village at midnight outdoors, endings B and C. |
| 13.3 | Switch Low and High in Settings and compare. | Low is lighter (0.75 pixel ratio, no edge smoothing, half the rain, shorter draw distance). | ☐ | ☐ | ☐ | README says Low is "pixel ratio 1"; see Known open items. |
| 13.4 | Hide the tab (or switch tab) while playing, then return. | Rendering and simulation stop. The pause menu is up on return. | ☐ | ☐ | ☐ | |
| 13.5 | **[dev]** In the console run `__perf.gl.info.memory`. Jump Alt+1, Alt+2, Alt+3, Alt+4, Alt+1 and run it again after each. | `geometries` and `textures` fall back when you leave a scene. They do not grow without limit. | ☐ | ☐ | ☐ | Houses and the bridge dispose their geometry on unmount; materials are shared. |
| 13.6 | Play the first minutes, the journey to the second village, the house and one ending on the live URL in all three browsers. | No console errors from the game (a THREE.Clock deprecation warning is known). | ☐ | ☐ | ☐ | |
| 13.7 | **[dev]** Walk and turn for 2 minutes with the overlay on. | No periodic stutter. | ☐ | ☐ | ☐ | A feel check; the rule is checked in code. |
| 13.8 | **[dev]** Press backquote. Then open the live URL and press backquote. | Dev: FPS, calls and tris show. Live: nothing shows. | ☐ | ☐ | ☐ | After task 5.1 the overlay is gone from dev too. |

## Requirement 14: Content separation and validation

| Req | Action | Expected result | Chrome | Edge | Firefox | Notes |
| --- | --- | --- | --- | --- | --- | --- |
| 14.1, 14.2 | Open `src/core/content.ts`. Find items, tasks, interactables, reactions, map locations. | They are data. Marked `// DRAFT` text is listed in `story.md`. | ☐ | ☐ | ☐ | Check once. |
| 14.3, 14.4 | Run `npm.cmd run check`. | `tests/` (content validation) pass: no missing, duplicate or cyclic ID, no empty required text. | ☐ | ☐ | ☐ | Check once. |
| 14.5 | Change one task title in `src/core/content.ts`, run `npm.cmd run dev`, press J. | The new text shows with no other code change. Undo the edit. | ☐ | ☐ | ☐ | Check once. |

## Requirement 15: Quality and testing

| Req | Action | Expected result | Chrome | Edge | Firefox | Notes |
| --- | --- | --- | --- | --- | --- | --- |
| 15.1 | Run `npm.cmd run test`. | The tests run in Node with no browser. `tests/purity.test.ts` passes. | ☐ | ☐ | ☐ | Check once. |
| 15.2 | Read the vitest output for the fast-check tests. | The property tests listed in `design.md` section 10 pass. | ☐ | ☐ | ☐ | |
| 15.3 | Introduce a type error, run `npm.cmd run typecheck`, undo it. | It fails with the error. | ☐ | ☐ | ☐ | |
| 15.4 | Run `npm.cmd run check`. | One command runs the type check, the tests and the asset budget. No lint step: this is documented in the README. | ☐ | ☐ | ☐ | Passes: budget 26.37 MB of 35 MB total, 12 MB per file. |
| 15.5 | Open this file from the README. | The link works. | ☐ | ☐ | ☐ | |

## Requirement 16: Asset pipeline

| Req | Action | Expected result | Chrome | Edge | Firefox | Notes |
| --- | --- | --- | --- | --- | --- | --- |
| 16.1 | Read `src/assets/models/README.md` and `design.md` section 7. | Export steps from Blender (glTF Binary, +Y Up, apply modifiers) are written down. The naming prefixes are in `design.md` only. | ☐ | ☐ | ☐ | Units and the prefix table are not in the repo docs. See Known open items. |
| 16.2 | Look for `scripts/optimize`. | Requirement says an optimize step writes to the served folder. As built: `scripts/` holds only the budget check. Compression was done by hand for the hero models. | ☐ | ☐ | ☐ | See Known open items. |
| 16.3 | Run `npm.cmd run budget`. | It prints the largest files and fails when a file or the total is over its limit. | ☐ | ☐ | ☐ | It fails now by owner decision (below). |
| 16.4 | List `assets-src/` and `public/`. | The original models are in `assets-src/models/`, not in `public/`. No file is over GitHub's 100 MB limit. | ☐ | ☐ | ☐ | `assets-src/` is not part of the build. |

## Full playthrough on the live URL (task 5.3 and 5.4)

Play from a clean profile with no dev tools, in each browser. A single complete run proves the stages join up.

| Req | Action | Expected result | Chrome | Edge | Firefox | Notes |
| --- | --- | --- | --- | --- | --- | --- |
| All | Loading, title card, warning, start. Choose a hero and **Begin**. Play the bedroom (task 1 and 2), the journey (task 3 and 4, seven sections including one wrong turn and its dead end), the village and house (5, 6), the night (7), the investigation (8), the underground (9) and the hollow (10). | Every task step completes. Each completion has a visible or audible reaction. No soft lock. | ☐ | ☐ | ☐ | |
| 9.9, 11 | At least once pause, **Quit to title**, **Continue** mid-stage. Let one soft restart happen. | State is kept. | ☐ | ☐ | ☐ | |
| All | Reach each ending once (you can use Continue from the pit's choice, or play again). | The epilogue card shows after that ending's delay, then the history page and "What became of them", then **Play again** starts a clean game, and no save remains. | ☐ | ☐ | ☐ | The three ending reactions (dawn, jars burning, lamps going out) were only seen in headless software GL. |

---

## Known open items

These are known before the final pass. Do not report them again as new defects.

1. **Budget limits changed by the owner (resolved in task 3.8; one part still provisional).** The owner raised the initial-download limit from 25 MB to 35 MB and left the 3D models unchanged. The per-file limit is now 12 MB. That value is provisional: no requirement defines a per-file limit, and 12 MB is the smallest round value that lets the shipped `hero_boy.glb` (11.32 MB) pass. Current size: 26.37 MB of 35 MB, so `npm.cmd run check` passes and so does the `core-check-on-save` hook. Both limits are in `feasibility.md` section 6. The owner may still confirm or replace the 12 MB value.
2. **Test counts (updated in task 3.8).** `KIRO.md`, `docs/DEMO.md`, `social/blog-post.md` and the README "For the judges" table now say 566 tests with 47 fast-check properties (30 test files), taken from the task 3.8 `check` run. They will be stale again if tests are added.
3. **Requirement 3.3 question.** A hero model that fails to load silently falls back to the built-in figure. The requirement asks for an error that names the asset category and offers a retry. Nothing else is downloaded (sound is generated, textures are drawn in code, fonts fall back to system fonts). The owner has not said whether to add a small Paper notice with a retry.

Seen while writing this checklist, from reading the repository (not decisions, and not tested in a browser):

4. **No world GLB pipeline.** The world, houses, forest and bridge are built in code. Only the two hero models and the hooded figure are GLB files. Requirements 3.4 to 3.7 (collision, interactable, trigger and spawn nodes from a Blender export) and 16.2 (an optimize step) describe a pipeline the code does not have. `design.md` section 7 lists `COL_`, `INT_`, `TRG_` and `SPN_` prefixes, and no code or script uses them.
5. **Requirement 9.8.** There is no debug tool that fires an Encounter by ID. The dev tools only jump between stages.
6. **README lag.** The Controls table lacks **N** (diary). The Quality row says Low is "pixel ratio 1"; `docs/PERF.md` and task 2.6 say Low draws at 0.75.
7. **Camera.** The hero is seen from behind with a follow camera. Requirement 2 and the Introduction say first person.
8. **Requirement 5.3.** Belongings show a name and a description. No icon or image.
9. **Requirement 12.1.** The content warning shows on every load, not only the first launch.
10. **Cleanup before commit (task 5.2).** Scratch files at the repo root (`.audit_*`, `.check_*`, `.q_*`, `.chrome_tmp`, `.smoke`, `shots`) are ignored by `.gitignore`; ask the owner before deleting anything.
