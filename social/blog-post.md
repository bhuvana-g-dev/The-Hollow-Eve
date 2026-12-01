# I built a horror game you can't lose, and Kiro kept it on the rails

*This post is written as part of the Kiroween 2026 hackathon.* #KiroweenHackathon26

![The Hollow Eve banner](ADD: upload social/banner.png or your purple image)

I made **The Hollow Eve**, a horror adventure that runs in your browser. You follow a torn, blood-written note from your bedroom, along a rain-soaked journey to a hidden village, and down into a place called the Hollow. At the end you choose one of three endings.

- **Play it:** https://the-hollow-eve.vercel.app/
- **Code:** [ADD GITHUB LINK]
- **Demo video:** [ADD YOUTUBE LINK]

This post covers two things: why I made the game this way, and how Kiro's specs, steering files, hooks and tests let me build a fairly large project without it falling apart.

---

## Why a horror game with no way to lose

Horror games are usually built on combat, reflexes, flashing light and a game-over screen. That locks out a lot of people: players with photosensitivity or motion sickness, players who dislike action games, and players who only have a few minutes and a browser.

I wanted the dread without those barriers, so I wrote five design pillars and used them to settle every trade-off:

1. **The UI is the haunting.** Objectives, letters, maps and menus are torn paper written in blood. A spooky effect must also make the game easier to read, never harder.
2. **Quiet, not combat.** Danger comes from being heard. There are no attacks and no game over. A failure restarts you a short way back with your progress kept.
3. **Every action changes the world.** Each finished task triggers something you can see or hear.
4. **Comfort is built in.** Reduce-motion, reduce-flicker, subtitles, text size, volume and invert-Y are real settings from day one.
5. **Small and finished beats big and broken.**

![The journey with a live map](ADD: upload docs/screenshots/02-journey-map.png)

The game has nine stages. Sound is the threat: creeping, hooding your lamp or standing still keeps you unheard. In the Gallery of the Quiet Ones, you have to pass listening figures without being heard.

![The Gallery of the Quiet Ones](ADD: upload docs/screenshots/03-quiet-ones.png)

---

## How I used Kiro

Here is the short version, then the detail.

| Kiro feature | What I used it for |
| --- | --- |
| Specs | Feasibility study, requirements, design, task plan |
| Steering | Rules Kiro follows on every change |
| Hooks | Run the tests on save, guard the story, keep the asset ledger honest |
| Property-based tests | Prove the game rules hold for any input |
| Headless browser runs | Check the real build, not just the code |
| Voiceover | [ADD: how you made the demo voiceover with Kiro] |

### 1. Specs: plan first, then build in slices

The `.kiro/specs/horror-village-adventure/` folder holds five documents:

- **`feasibility.md`** came first. Kiro read the Kiroween rules and turned each one into a build constraint: an open-source license, `.kiro` never ignored, no copyrighted music, a public URL. It also listed risks and set performance budgets (at most 150 draw calls, 300k triangles and 4 dynamic lights).
- **`requirements.md`** has 16 requirements written in EARS form ("WHEN ... THE Game SHALL ..."). It also sets a **content boundary**: the spec defines systems only, and all story comes from me.
- **`design.md`** fixes the architecture: pure game rules in the middle, with the 3D scene, HTML interface and audio reading from them. It lists 15 correctness properties that the tests have to prove.
- **`tasks.md`** is the plan, with a cut list for what to drop if time ran out.
- **`story.md`** is my story, about 1,800 lines. At the bottom is an implementation log where Kiro records what it built in each slice and every place it deviated from my story.

**The plan did not survive contact with the game, and that was fine.** My first plan had nine phases. As soon as I wanted to play something, I switched to vertical slices: stages 1 to 4 first, then one stage or system at a time. The specs stayed useful in a new role. `requirements.md` and `design.md` became the contract each slice had to meet, and `story.md` became the one source of truth for the story.

### 2. Steering: rules that apply on every change

I wrote my rules down once, in three steering files:

| File | When it applies | What it says |
| --- | --- | --- |
| `project.md` | Always | Story comes only from `story.md`. Game rules stay in a pure TypeScript folder. Every finished task needs a world reaction. All UI is blood on torn paper. Respect reduce-motion. Audio is generated or logged. Run the checks before finishing. |
| `product.md` | Always | Who the game is for, and the five pillars above. |
| `scene-and-hud.md` | Only when editing scene, interface, style or audio files | Frame budgets, no allocation in per-frame code, text contrast, keyboard focus, flicker limits, captions. |

The third file is the useful trick. It loads only when Kiro touches rendering code, so the rendering rules don't clutter its context while it works on game logic.

The "pure core" rule is also a test. `tests/purity.test.ts` fails if any file in `src/core/` imports React, three.js, Howler or the DOM. A rule that a test enforces is a rule that doesn't drift.

### 3. Hooks: guardrails for things I would forget

| Hook | Trigger | What it does |
| --- | --- | --- |
| Check game rules on save | A `.ts` file in `src/core/` or `tests/` is saved | Runs the type check and the whole test suite |
| Keep story text owner-supplied | A file with player-facing text is saved | Reminds Kiro that new text must come from `story.md` or be marked DRAFT and logged |
| Log new assets | A model, texture, font or sound is added | Reminds Kiro to record the author, source and license in `ASSETS.md` |

The story hook mattered most to me. Several times a stage needed a line I had not written. Kiro wrote a short placeholder, marked it `// DRAFT`, and listed it for my approval instead of quietly inventing story. [ADD ONE REAL MOMENT WHERE A HOOK OR RULE CAUGHT SOMETHING.]

### 4. Property-based tests: rules proven, not hoped for

The game rules are plain TypeScript, so they run in Vitest without a browser. There are more than 360 tests, 32 of them property-based tests written with fast-check. A property test generates many random inputs and checks that a rule always holds. Examples:

- A completed task never goes back to active, whatever order the actions arrive in.
- Every stage can be finished from start to end, in every allowed order, including each of the three endings.
- For any position and movement, the player never ends up inside a wall or a prop.
- Saving and then loading gives back the same state, and a damaged save falls back to a new game.
- **Stealth geometry:** random walks use the same collision code as the player. They check that a listening figure can never hear a creeping player, wherever the player goes.

The whole suite runs in about 8 seconds, so running it on every save of a core file costs nothing.

### 5. Testing in a real browser: the shadow bug

Unit tests can't tell you whether a scene looks right, so I had Kiro drive the real build in headless Chrome. It started the dev build, stepped through each stage, took screenshots and captured console errors.

That found real problems that no unit test would have caught. In the house stage, a Shadow figure is supposed to appear behind you. When the camera stood near a wall, the figure was pushed to the front of the room and could even end up inside furniture. Kiro moved the placement into a small pure function (`src/core/shadow.ts`) that keeps the figure on the line behind the camera, stops it at walls and props, and has tests of its own. The same pass fixed a camera that looked straight down at the player's head on arrival, and a white browser scrollbar on the torn-paper letters.

Kiro also wrote down what it could not check. Headless Chrome ran at about 2 frames per second on software rendering, so it says nothing about real speed, and it can't judge whether something is frightening. It listed those items for me to check by eye on a real screen. I trust a tool more when it says what it didn't verify.

### 6. Other things Kiro did for me

- **Git and GitHub:** commits, branches and pushes without leaving the editor.
- **Sessions:** I could stop and come back to a long project, with the specs and the implementation log as shared memory.
- **Trying different models:** I tried different models, including Claude, and compared how each handled the same problem. [ADD ONE EXAMPLE: which model you liked for what.]
- **Voiceover:** [ADD: I used Kiro to create the voiceover for my demo video. Say what you did, what tool, and how much time it saved.]

---

## What went wrong

- **My phase plan was bypassed.** The checkboxes in `tasks.md` don't match the real progress, because I switched to slices. Next time I would write the slice plan from the start.
- **The hooks came late.** The test-on-save hook would have saved many manual test runs if I had added it on day one.
- [ADD ONE OR TWO HONEST THINGS THAT KIRO GOT WRONG OR THAT WERE HARD FOR YOU.]

## What I would tell another builder

1. Write your rules in steering files once. Kiro follows them in every session, so you stop repeating yourself.
2. Turn important rules into tests or hooks, so they are checked by a machine.
3. Keep one source of truth for anything that must not be invented. For me it was the story.
4. Make the agent log its deviations. A short implementation log kept me in control of a large project.
5. Verify in the real product, not just in the code.

Before Kiro, my approach was "prompt and hope". Now it is "decide the rules, write them down, then build." That change made the project smaller to think about, and it let me spend my time on the game itself.

## Try it

Play **The Hollow Eve**: https://the-hollow-eve.vercel.app/
Source, with the full Kiro setup (specs, steering, hooks, tests): [ADD GITHUB LINK]

Headphones help. Happy Kiroween. 👻

*#KiroweenHackathon26*
