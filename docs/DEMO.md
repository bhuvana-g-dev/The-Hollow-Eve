# Demo video plan (under 3 minutes)

Judges want three things from the video: the problem, a working solution, and how Kiro was used. This plan gives each part a time slot. Keep the total under 2:50 to leave a margin.

## Before recording

1. Prefer the **production build** (the live GitHub Pages URL, or `npm.cmd run build` then `npm.cmd run preview`), so the DEV badge does not show. Progress saves as you play, so you can record one stage, stop, and continue later.
2. To reach late stages quickly, use the dev build (`npm.cmd run dev`) and press Alt+1 to Alt+8 to jump between stages. Crop out the small DEV badge in the bottom-left corner when you edit.
3. Use a desktop browser at 1920x1080 with sound on. All game audio is generated in code, so the video has no copyright problems. **Do not add background music** unless it is your own or CC0.
4. Record voice-over separately and keep it short. Turn subtitles on in the game for viewers who watch muted.

## Script

| Time | On screen | Voice-over (suggested) |
| --- | --- | --- |
| 0:00 to 0:15 | Title card, then the torn-paper start screen (`docs/screenshots/01-start.png`) | "The Hollow Eve is a horror story you play in a browser. No install, no combat, no game over." |
| 0:15 to 0:35 | Settings panel: Motion off, Light flicker off, Subtitles, Text size | "Most horror shuts people out with strobing lights, motion and punishing deaths. Here, comfort settings come first, and a mistake only sends you back a few steps." |
| 0:35 to 1:00 | Bedroom: search, find the letter, read it. The task list strikes the task through in blood and the world reacts | "Every objective is written in blood on torn paper, and every task you finish changes the world." |
| 1:00 to 1:25 | Journey with the live map and objectives (`02-journey-map.png`); the hill bell and hushing | "The map is part of the haunting too. When the bell rings, you stand still or creep." |
| 1:25 to 1:50 | Stage 6 night: creep past the Lamplighter, the "Hush." line with strike ticks | "Danger is about being heard. Three strikes and the round restarts, with your progress kept." |
| 1:50 to 2:10 | The Gallery of the Quiet Ones (`03-quiet-ones.png`), then the ending choice (`04-ending-choice.png`) | "Nine stages, from a bedroom to the Hollow, and three endings." |
| 2:10 to 2:45 | Kiro: the `.kiro/specs` folder, a steering file, the hooks folder, then a terminal running `npm.cmd run check` with 361 tests passing | "Built with Kiro from a spec: EARS requirements, 15 correctness properties, steering rules that keep the story the owner's own, and hooks that run 361 tests, including property-based tests, on every save." |
| 2:45 to 2:50 | Title card with the play URL | "Play it now at the link below." |

## After recording

- Upload to YouTube as **Public**, not Unlisted.
- Put the YouTube link and the live URL at the top of `README.md` and in the Devpost form.
- Check the final length is under 3:00.
