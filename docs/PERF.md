# Performance pass (task 2.6)

Budgets (`feasibility.md` section 6): 60 FPS target and never below 30; at most **150 draw calls**,
**300k visible triangles**, 4 dynamic lights, 1 shadow caster. Cells over budget are marked **!!**.

## How the numbers were taken

- Headless Chrome with software GL (SwiftShader), 944x445 canvas, the dev build. The probe reads
  `window.__perf` (renderer, scene, camera; set by `src/dev/PerfOverlay.tsx`), renders the scene once from the
  live camera and reads `renderer.info` (draw calls, triangles). The player is put at each place with the
  same state the Alt+1 to Alt+8 jumps use, and faces the direction listed in the probe.
- **FPS was not measured.** Software GL runs at 0 to 2 FPS, so an FPS taken there says nothing about a real
  machine. Draw calls and triangles do not depend on the GPU, so those are valid.
- FPS per place on the reference machine is still to be recorded by the owner (steps are under task 2.6 in
  `tasks.md`; table at the end of this file).
- The probe is a throw-away script (`.smoke/perf26.mjs`, ignored by git, not part of the game).
- Dynamic lights: at most 4 point lights are on at any place (1 to 4 measured). No light has a shadow map (the Shadow figure is drawn in code, not by the renderer).

## Before and after

Draw calls / thousand triangles. "Before" is the tree at the start of 2.6 (identical for both presets in the
scene; the presets only differed in antialiasing). "After" is the tree at the end of 2.6.

| Place | Before (both presets) | After, High | After, Low |
| --- | --- | --- | --- |
| Bedroom (Alt+1) | 102 / 3k | 102 / 3k | 102 / 3k |
| Journey: home | 76 / 134k | 51 / 33k | 49 / 33k |
| Journey: first village | **!! 303** / 259k | 145 / 83k | 138 / 58k |
| Journey: forest (pin) | 108 / **!! 380k** | 63 / 159k | 63 / 157k |
| Journey: forest deep | **!! 245** / 284k | 73 / 169k | 69 / 159k |
| Journey: second village | **!! 339** / 252k | 126 / 79k | 112 / 49k |
| Journey: bridge | 149 / **!! 335k** | 70 / 174k | 61 / 138k |
| Journey: hill middle | 119 / **!! 352k** | 76 / 151k | 71 / 146k |
| Journey: hill top | **!! 245** / 157k | 93 / 61k | 80 / 59k |
| Journey: final street | **!! 241** / 128k | 72 / 35k | 71 / 34k |
| Journey: dead end, town west | 27 / 120k | 34 / 33k | 29 / 27k |
| Journey: dead end, forest west | 34 / 155k | 38 / 64k | 37 / 63k |
| Journey: dead end, hill east | 47 / 183k | 38 / 64k | 37 / 55k |
| Hollowdene by day: spawn | **!! 338** / 56k | 144 / 56k | 144 / 56k |
| Hollowdene: mid road | **!! 248** / 55k | 104 / 55k | 104 / 55k |
| Hollowdene: square | **!! 167** / 53k | 75 / 53k | 75 / 53k |
| Hollowdene: north end | **!! 274** / 56k | 134 / 56k | 134 / 56k |
| House by day (Alt+4) | 53 / 19k | 51 / 18k | 51 / 18k |
| Stage 6, in the house at night (Alt+5) | 53 / 18k | 53 / 18k | 53 / 18k |
| Stage 7 Hollowdene: spawn | **!! 349** / 57k | 149 / 57k | 149 / 57k |
| Stage 7: square | **!! 167** / 53k | 75 / 53k | 75 / 53k |
| Stage 7: north end | **!! 283** / 56k | 139 / 57k | 139 / 57k |
| Interior: school | 27 / 18k | 27 / 18k | 27 / 18k |
| Interior: Reeve | 26 / 18k | 26 / 18k | 26 / 18k |
| Interior: Hallam | 27 / 18k | 27 / 18k | 27 / 18k |
| The Way (stage 8): spawn | 94 / 21k | 94 / 21k | 94 / 21k |
| The Way: middle | 57 / 20k | 57 / 20k | 57 / 20k |
| The Way: far end | 28 / 18k | 28 / 18k | 28 / 18k |
| The Hollow: spawn | 18 / 18k | 18 / 18k | 18 / 18k |
| The Hollow: pit | 106 / 30k | 106 / 30k | 106 / 30k |
| Ending A end state (chorus down, dawn) | 92 / 28k | 92 / 28k | 92 / 28k |

After the pass, no measured place is over 150 draw calls or 300k triangles on either preset. Notes:

- The Hollowdene spawn read 150 on one High run and 144 on the next: the number moves a little with
  the camera's exact angle and what is animating, so treat these places as "at the budget".
  The highest remaining places are the first village (145), Hollowdene spawn (144 to 150) and Stage 7 spawn (149).
- Not measured: the Stage 6 village at midnight (outdoors, after the player leaves the house), endings B and C
  end states (only A was set up), and the other starting angles at each place. Hollowdene at night uses the
  same props with a shorter fog (34 m instead of 50 m), so it should not be dearer than the day readings, but
  that was not measured.
- Screenshots (`shots/perf26_before_high_*.png`, `shots/perf26_after3_high_*.png`, ignored by git) were
  compared for Hollowdene spawn and the bridge: no visible difference.

## What was changed

| Change | Where | Effect |
| --- | --- | --- |
| Each house merged from about 28 meshes into 5 to 9. One shared material per texture; tints in vertex colours, texture repeats in the UVs. A lit window swaps only its glass mesh. | `src/scene/houseMesh.ts`, `House` and `AbandonedHouse` in `src/scene/Village.tsx` | Hollowdene 167 to 349 calls became 75 to 150. Journey villages 303 and 339 became 145 and 126 |
| The old wooden bridge merged from about 60 meshes into 1 | `Bridge` in `src/scene/Journey.tsx` | Second village (where it was drawn from 140 m away) lost about 50 calls |
| Distance culling: houses, forest and rail tiles, terrain chunks and the bridge are hidden once their nearest point is deeper than the fog (+3 m). The camera's far plane is 120 m but the fog ends at 20 to 55 m, so these were drawn as fog colour | `src/scene/cull.ts`, used by `Journey.tsx` | Calls and triangles at the forest, hill and bridge dropped below the 300k budget |
| Low preset: 0.75 pixel ratio (it was 1, the same as High on a 1x screen), no antialiasing, rain halved, draws only the first 80% of the fog distance | `src/scene/GameCanvas.tsx`, `Journey.tsx` | See "Low against High" |
| Journey trees and rails in 40 m tiles that are culled as a whole (from task 2.2) | `src/scene/Journey.tsx` | Kept |
| Geometry of a house and of the bridge is disposed when it unmounts; materials are shared for the session | `Village.tsx`, `Journey.tsx` | No leak when moving between scenes |

Nothing was removed from the scenes and no gameplay changed. Collision, interaction and the walk tests still
pass (`npm.cmd run check`).

## Low against High

- **Pixels drawn:** Low renders at a pixel ratio of 0.75, High at 1 on a normal screen (up to 1.5 on a sharp
  one). On a 1x screen Low therefore draws 56% of the pixels of High, and on a screen that gets High's 1.5 ratio
  it draws 25%. Low also has no multisample antialiasing. On an integrated GPU the pixel work is usually the
  larger cost, and this is where Low is cheaper.
- **Journey places:** Low draws fewer calls and triangles (first village 138 / 58k against 145 / 83k, second
  village 112 / 49k against 126 / 79k, bridge 138k against 174k triangles), and half the rain streaks.
- **Hollowdene, the house, the Way, the Hollow:** calls and triangles are the same on both presets. Low is
  cheaper there only through pixels and antialiasing. This is a known limit: the scene counts were already
  under budget, so no further cuts were made for Low.
- Whether Low reaches 30 FPS where High does not can only be checked on the reference machine.

## Real machine (to be filled in by the owner)

Record the lowest FPS and the usual FPS shown by the overlay (backquote key) at each place, for each preset.
The target is at least 30 everywhere and 60 where possible. Steps are listed under task 2.6 in `tasks.md`.

| Place | Low: lowest / usual | High: lowest / usual |
| --- | --- | --- |
| Bedroom | | |
| Journey: home | | |
| Journey: first village | | |
| Journey: forest | | |
| Journey: second village | | |
| Journey: bridge | | |
| Journey: hill | | |
| Journey: gate and final street | | |
| Hollowdene by day (spawn, road, square) | | |
| House by day | | |
| Stage 6 night (house, then the village) | | |
| Stage 7 Hollowdene and the three interiors | | |
| The Way | | |
| The Hollow and the endings | | |
