# Demo video plan (under 3 minutes)

Judges want the problem, a working solution, and how Kiro was used. The video must be **under 3:00**, public on YouTube, and filmed from a live run of **https://the-hollow-eve.vercel.app/**. This plan totals **2:36**, which leaves 24 seconds of margin. Do not let the edit grow past 2:50.

## Rules the video has to meet

- Under 3 minutes, **Public** on YouTube (not Unlisted), and it shows the project working in a browser.
- No copyrighted music. Every game sound is generated in code, so the game audio is safe. Add no background track unless it is your own or CC0. Record the voice-over yourself.
- Put the YouTube link at the top of `README.md` (the "Demo video" line) and in the Devpost form.
- Deadline: Devpost, Dec 4, 2026, 2:00 PM PT. Aim for Dec 3. Recording target: Dec 2 (task 6.1).

## Before recording

1. Use the live URL in a clean browser profile (Chrome or Edge, 1920x1080, sound on). The deployed build has no DEV badge, no performance overlay and no stage jumps.
2. **Do not rely on dev shortcuts.** The backquote performance overlay, Alt+1 to Alt+8 stage jumps, the DEV button and `window.__game` exist only in `npm.cmd run dev`, and task 5.1 deletes them. Every beat below is filmed by playing.
3. Progress autosaves. **Quit to title** keeps the save and **Continue** resumes it, so you can record one beat, stop, and pick up later. Lamps and curtains that a reaction put out stay out after Continue. Keep one take per beat and cut them together.
4. Rehearse once from the start before the real takes. Pick the **Quality** preset (Low or High) that plays smoothly on the recording machine. Real frame rate has not been measured on hardware (task 2.6 is still waiting for the owner's numbers).
5. Turn **Subtitles** on for the recording so muted viewers can follow. Some story sounds have no caption (task 2.8 item 5), so do not rely on captions alone to explain a sound.
6. Pointer lock: click the scene to capture the mouse. Esc or switching windows opens the pause menu; **Resume** captures the mouse again. Capture with a screen recorder that does not steal focus.

## Beats that cannot be reached without playing for real

Nothing in the plan needs a dev shortcut. Two beats cost a long play-through, and I have **not** confirmed the route end to end in a real browser by hand (the stages were walked in tests and with scripted headless runs, and task 5.4 is the first full human run):

- **Beat 6, the Gallery of the Quiet Ones, and the ending choice** sit in Stages 8 and 9, after the house, the night and the investigation. There is no quick way in the deployed build. Play through once to rehearse, and use Quit to title and Continue to split the long run into takes.
- **Beat 5, the night** needs Stage 5 (the house) finished first.

If the full run turns out to be too long to film, cut beat 5 before anything else (see "If it runs long"). Do not use Alt+1 to Alt+8 and do not crop a DEV badge: task 5.1 removes them and the video must match the deployed game.

## Script

| Time | On screen (live run) | Voice-over (suggested, about 2.5 words a second) |
| --- | --- | --- |
| 0:00 to 0:12 | Title card "Press any key to begin", then the content-warning letter "Before you begin" (**I understand**), then the start screen: Girl or Boy, the controls list, "Your progress is saved as you play" | "The Hollow Eve is a horror story for people who like the dread but not the combat, the game overs or the strobing lights. It runs in a browser. And the interface is the haunting: torn paper, written in blood." |
| 0:12 to 0:30 | Start screen **Settings**: toggle **Motion** off and **Light flicker** off, **Subtitles** on, drag **Text size**, drag **Field of view**, drag **Music volume** and **Effects volume**. Optional: Esc in game shows the same panel in the pause menu | "Comfort comes first. Reduce motion, reduce flicker, subtitles, text size, field of view, and separate music and effects volume. A mistake only sends you back a few steps." |
| 0:30 to 0:53 | **Begin**, close the first page. Bedroom: **J** objectives, search, take the letter from the trunk, **Tab** belongings, read the letter. The step is struck through in blood and the world reacts (the three knocks, a flicker) | "Every objective is on the paper. Every task you finish changes the world around you." |
| 0:53 to 1:16 | Journey: **M** opens the live map. Red marked route, green other roads, the walked trail, "Next: place, n m" then "Through: place, n m". Rain and fog change from place to place. Take one wrong turn if it is short, then walk back | "The map is part of the haunting. It follows you, and a wrong turn is a dead end, not a punishment." |
| 1:16 to 1:34 | Night in the village: hold **C** to creep past the Lamplighter. The "Hush." line fills one tick per strike. Show a soft restart only if it happens naturally | "Danger is about being heard. There is no combat. Three strikes only restart the round nearby, and your progress is kept." |
| 1:34 to 2:00 | The Keeper's Way: the Gallery of the Quiet Ones, creeping past. Then the choice at the pit, then one ending (see below), cut to the epilogue card | "Nine stages, from a bedroom to the Hollow, and three endings." |
| 2:00 to 2:30 | `.kiro/specs` (five documents), `.kiro/steering` (three files), `.kiro/hooks` (four files), then a terminal running `npm.cmd run check` and the result | "Built with Kiro from a spec: 16 requirements in EARS form and 15 correctness properties. A story file that is the owner's alone, guarded by steering and a hook. 566 tests, 47 of them property-based." |
| 2:30 to 2:36 | Title card with the play URL and the repository URL | "Play it now at the link below." |

Total 2:36.

### Notes per beat

- **Controls to show or mention** (the in-game list, as of now): W A S D or arrows move, Mouse looks, Shift runs, C creeps (hold), Q hoods the lamp (hold, after you find it), R strikes a match (hold), E interacts, **Tab belongings, M map, J objectives, N diary**, Esc pauses or closes a panel. The hero is in third person, so do not say "first person".
- **Beat 2:** the settings are saved in the browser. Light flicker follows Motion until you set it by hand, so toggle Motion first, then Light flicker, and show both rows. Drag **Field of view** and **Music volume** once each, slowly. Two things were never checked by eye or ear: the live field-of-view change, and the music and effects split by ear (tasks 3.1 and 3.2). Rehearse both. If either looks or sounds wrong, show only the toggles and Text size.
- **Beat 3:** the diary (**N**) is worth one second on screen: every caption is kept in "Voices in the dark", even with subtitles off.
- **Beat 4:** read the map in a normal window size. Labels crowd at "Second village", "River crossing" and "Hill path" in a small window (task 2.2), so film the map large or zoomed in. The marked-route colours (red on green) were not checked for colour-blind viewers.
- **Beat 5:** a Listener hears noise inside a radius, and creeping (C) or a hooded lamp (Q) shrinks it. Film the creep, not the run. A soft restart has no game-over screen.
- **Beat 6, which ending:** the choice offers "Tell him the truth.", "Tell him you are here." and "Turn away." For length, film **"Tell him you are here."** (the epilogue card appears 13.5 s after the choice) or **"Turn away."** (15 s). "Tell him the truth." needs extra items from the Way and waits 35 s for the card, so use it only if you cut the wait in the edit. Do not show more than the choice, the world reaction and the epilogue card: the plan adds no story beyond that.
- **Not in the plan, if you want to film the house (Stage 5):** the follow camera can look steeply down at her head when she stands within about 1.5 m of a wall (task 2.1 open item), so stay in the middle of the room. The Shadow may be hard to see after the lamp goes out.

### If it runs long

Cut in this order: the optional pause-menu Settings, the wrong turn in beat 4, then beat 5. Keep the opening, one task reaction, the map, one ending and the Kiro slot.

## What to say about Kiro (accurate as of now)

- **Specs** (`.kiro/specs/horror-village-adventure/`): `feasibility.md` (read the Kiroween rules and turned them into constraints), `requirements.md` (16 EARS requirements), `design.md` (15 correctness properties), `tasks.md`, and `story.md`, the owner's story and the log of every DRAFT line.
- **Steering** (`.kiro/steering/`, three files): `project.md` and `product.md` always on, `scene-and-hud.md` only when editing scene, HUD, styles or audio.
- **Hooks** (`.kiro/hooks/`, four): run `npm.cmd run check` when a `.ts` file in `src/core/` or `tests/` is saved (not on every save of every file); remind that story text comes from `story.md` or is marked DRAFT; remind to log new assets in `ASSETS.md`; and Kironomics usage counts.
- **Property-based testing:** 30 test files, 566 tests, 47 fast-check properties. `npm.cmd run check` runs the type check, the tests and the asset budget (26.37 MB of 35 MB). Re-run it just before filming the terminal shot and read the numbers off the screen: if they changed, say the new ones. The tests alone take about 5 seconds and the type check comes first, so speed up that clip or record it earlier.
- **Real-browser checks:** headless Chrome and Edge runs drove the real build (stage jumps, save and resume, pause and pointer lock, error paths). Say this only as development testing. The video itself must not show the dev tools.
- **Hand-off line for the owner's own words:** the "Kiro surprised me" sentence is in `KIRO.md` section 6.

## After recording

- Upload to YouTube as **Public**, not Unlisted.
- Put the YouTube link and the live URL at the top of `README.md` and in the Devpost form.
- Check the final length is under 3:00 in YouTube Studio, with sound.
- Watch it once on a phone with the sound off: the subtitles and the on-paper text should still tell the story.
